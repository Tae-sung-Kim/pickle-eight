import { readFileSync } from 'node:fs';
import { FORTUNE_CONSENT_TEXTS } from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import { expect as baseExpect, type Page, test } from '@playwright/test';
import {
  DAILY_LUCK_GUIDE,
  DAILY_LUCK_NOTICE,
  DAILY_LUCK_SEO,
  DAILY_LUCK_TEXTS,
} from '@/features/daily-luck/constants/daily-luck.constant';
import {
  getDailyLuckUpcomingNoSon,
  pickDailyLuckMeals,
} from '@/features/daily-luck/utils/daily-luck.util';
import { NO_SON_DAYS_VIEW } from '@/features/no-son-days/constants/no-son-days-view.constant';
import {
  declineCookies,
  storageSnapshot,
  waitForHydration,
  watchPageErrors,
} from './helpers/common.util';

// 개발 서버(첫 컴파일 포함)와 이미지 생성을 감안해 기본 대기를 늘린다
const expect = baseExpect.configure({ timeout: 10_000 });

test.beforeEach(() => test.setTimeout(120_000));

const PATH = '/daily-luck';
const NOON = '2026-11-30T12:00:00+09:00';
const TTI = FORTUNE_ZODIAC[0].name;
const FORTUNE = DAILY_LUCK_TEXTS.fortune;
const LUNCH_NAMES = pickDailyLuckMeals('2026-11-30', 'lunch').map(
  (m) => m.name
);

const overflow = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  );

async function open(page: Page, path: string, now: string = NOON) {
  await page.clock.setFixedTime(new Date(now));
  const res = await page.goto(path);
  expect(res?.status(), path).toBeLessThan(400);
  await declineCookies(page);
  await waitForHydration(page);
}

/** /tarot/daily에서 실제로 카드를 뽑아 당일 저장 키를 만든다 */
async function drawTarot(page: Page) {
  await open(page, '/tarot/daily');
  await page.getByRole('button', { name: '카드 뽑기', exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          Object.keys(localStorage).filter((k) => k.endsWith('_tarot_daily_v1'))
            .length
      )
    )
    .toBe(1);
}

const sharePanel = (page: Page) => page.locator('[data-share-panel]');
const shareGroup = (page: Page) =>
  page.getByRole('group', { name: '결과 공유' });

test('AC-1, 2: 카드 화면 대표 흐름(타로 미뽑기 -> 뽑은 뒤 복원 -> 운세 게이트 -> 이미지 저장 -> 320px)', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  const before = await (async () => {
    await open(page, PATH);
    return storageSnapshot(page);
  })();
  expect(before.local).not.toContain('_tarot_daily_v1');

  // 공통: 하나뿐인 h1, 메타
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    DAILY_LUCK_SEO.heading
  );
  await expect(page).toHaveTitle(new RegExp(`^${DAILY_LUCK_SEO.title}`));
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    DAILY_LUCK_SEO.description
  );

  // AC-2: 타로를 뽑기 전에는 뽑기 링크 한 줄과 공유 막힘
  await expect(page.getByText(DAILY_LUCK_TEXTS.tarot.empty)).toBeVisible();
  await expect(
    page.getByRole('link', { name: DAILY_LUCK_TEXTS.tarot.drawLink })
  ).toHaveAttribute('href', '/tarot/daily');
  await expect(shareGroup(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: '이미지 저장' })).toHaveCount(
    0
  );
  // 운세는 선택 전 입력 안내만
  await expect(page.getByText(FORTUNE.emptyNotice)).toBeVisible();

  // 타로를 뽑고 카드 화면으로 온다
  await drawTarot(page);
  await open(page, PATH);
  const tarotBlock = page.getByRole('region', {
    name: DAILY_LUCK_TEXTS.tarot.title,
  });
  const tarotName = tarotBlock.locator('p').first();
  await expect(tarotName).toContainText(/정방향|역방향/);
  const drawnName = (await tarotName.textContent()) ?? '';
  await page.reload();
  await waitForHydration(page);
  await expect(
    page
      .getByRole('region', { name: DAILY_LUCK_TEXTS.tarot.title })
      .locator('p')
      .first()
  ).toHaveText(drawnName);

  // 날짜, 끼니 메뉴, 안내 문구
  await expect(
    page.getByText('2026년 11월 30일 (한국 시간 기준)', { exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: DAILY_LUCK_TEXTS.meal.titles.lunch })
  ).toBeVisible();
  // AC-2: 블록에 대표 1개와 대안 2개
  const [main, ...alts] = LUNCH_NAMES;
  const mealBlock = page.getByRole('region', {
    name: DAILY_LUCK_TEXTS.meal.titles.lunch,
  });
  await expect(
    mealBlock.getByText(`${DAILY_LUCK_TEXTS.meal.primary}${main}`, {
      exact: true,
    })
  ).toBeVisible();
  await expect(
    mealBlock.getByText(
      `${DAILY_LUCK_TEXTS.meal.alternative}${alts.join(DAILY_LUCK_TEXTS.meal.separator)}`,
      { exact: true }
    )
  ).toBeVisible();
  await expect(page.getByText(DAILY_LUCK_TEXTS.meal.note)).toBeVisible();
  await expect(
    page.getByRole('link', { name: DAILY_LUCK_TEXTS.meal.link })
  ).toHaveAttribute('href', '/meal');
  // 화면 밖 공유 카드에도 같은 고지가 있어 화면 쪽 첫 번째만 본다
  await expect(page.getByText(DAILY_LUCK_NOTICE).first()).toBeVisible();

  // 운세: 선택 -> 동의 전에는 결과 없음 -> 동의 후 결과와 행운 값
  await page.getByLabel(FORTUNE.selectLabel).click();
  await page.getByRole('option', { name: TTI, exact: true }).click();
  await expect(
    page.getByRole('heading', {
      level: 2,
      name: FORTUNE_CONSENT_TEXTS.title,
      exact: true,
    })
  ).toBeVisible();
  await expect(page.getByText(FORTUNE.luckyColor)).toHaveCount(0);
  for (const item of FORTUNE_CONSENT_TEXTS.items) {
    await page.getByRole('checkbox', { name: item, exact: true }).check();
  }
  await page
    .getByRole('button', {
      name: FORTUNE_CONSENT_TEXTS.grantButton,
      exact: true,
    })
    .click();
  await expect(
    page.getByText(FORTUNE.luckyColor, { exact: true })
  ).toBeVisible();
  const numbers = (
    (await page
      .locator('dt', { hasText: FORTUNE.luckyNumbers })
      .locator('xpath=following-sibling::dd')
      .textContent()) ?? ''
  )
    .split(',')
    .map((s) => Number(s.trim()));
  expect(numbers.length).toBeGreaterThanOrEqual(1);
  expect(numbers.length).toBeLessThanOrEqual(2);
  for (const n of numbers) {
    expect(n).toBeGreaterThanOrEqual(1);
    expect(n).toBeLessThanOrEqual(10);
  }

  // 이미지 저장: PNG가 내려받아지고 크기가 0이 아니다
  await expect(sharePanel(page)).toHaveAttribute('data-share-status', 'ready', {
    timeout: 30_000,
  });
  const download = page.waitForEvent('download');
  await shareGroup(page)
    .getByRole('button', { name: '이미지 저장', exact: true })
    .click();
  const buf = readFileSync((await (await download).path()) as string);
  expect(buf.length).toBeGreaterThan(0);
  expect(buf.subarray(1, 4).toString('ascii')).toBe('PNG');
  // 이미지 메뉴 영역: 칩 3개(화면 밖 카드)
  for (const name of LUNCH_NAMES) {
    await expect(
      page.locator('li').filter({ hasText: new RegExp(`^${name}$`) })
    ).toHaveCount(1);
  }

  // 선택값은 저장하지 않는다: 새 키는 타로 키 하나와 기존 동의 키뿐
  const after = await storageSnapshot(page);
  expect(after.local).not.toContain(TTI);
  expect(after.session).not.toContain('rat');

  // 320px 가로 스크롤 없음
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await overflow(page)).toBeLessThanOrEqual(0);

  expect(errors.pageErrors).toEqual([]);
  expect(errors.hydration).toEqual([]);
});

test('AC-1: "값 기준 안내"는 접혀 있어도 서버 HTML에 본문이 있고, 끼니 라벨이 시각을 따른다', async ({
  page,
  request,
}) => {
  const res = await request.get(PATH);
  expect(res.status()).toBeLessThan(400);
  const html = await res.text();
  expect(html).toContain(DAILY_LUCK_GUIDE.title);
  for (const item of DAILY_LUCK_GUIDE.items) {
    expect(html).toContain(item.body);
  }
  // 운세 결과·타로·메뉴 값은 서버 HTML에 없다
  expect(html).not.toContain(FORTUNE.luckyColor);

  // 접힘: 열기 전에는 본문이 보이지 않고, 열면 보인다
  await open(page, PATH);
  const first = DAILY_LUCK_GUIDE.items[0];
  await expect(page.getByText(first.body)).toBeHidden();
  await page.getByText(DAILY_LUCK_GUIDE.title, { exact: true }).click();
  await expect(page.getByText(first.body)).toBeVisible();

  for (const [time, title] of [
    ['2026-11-30T07:00:00+09:00', DAILY_LUCK_TEXTS.meal.titles.breakfast],
    ['2026-11-30T18:00:00+09:00', DAILY_LUCK_TEXTS.meal.titles.dinner],
    [NOON, DAILY_LUCK_TEXTS.meal.titles.lunch],
  ] as const) {
    await open(page, PATH, time);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  }
});

const WD = NO_SON_DAYS_VIEW.weekdays;
const dayText = (d: {
  solar: { month: number; day: number };
  weekday: number;
}) => NO_SON_DAYS_VIEW.home.date(d.solar.month, d.solar.day, WD[d.weekday]);

/** 2026-12-01부터 훑어 7일 줄이 가장 긴 날과 7일 안이 빈 날, 그리고 오늘이 바뀌는 연속 이틀을 고른다 */
function pickHomeDates() {
  let many = { key: '', count: 0 };
  let empty = '';
  for (let i = 0; i < 120; i++) {
    const key = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
    const r = getDailyLuckUpcomingNoSon(key);
    if (r && r.days.length > many.count) many = { key, count: r.days.length };
    if (r && r.days.length === 0 && !empty) empty = key;
  }
  return { many: many.key, empty };
}

test('AC-10, 11 / home-no-son AC-1: 홈 요약 카드의 7일 줄·다음 줄·달력 버튼, 높이 안정, 입력·공유 없음, 320px', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  const card = page.getByRole('region', { name: '오늘의 운빨 요약 카드' });
  const { many, empty } = pickHomeDates();
  expect(many).not.toBe('');
  expect(empty).not.toBe('');

  // 날짜를 바꿔 가며(7일 줄이 길다 / 비어서 다음 줄 / 오늘 값만 다름) 값이 채워져도 높이가 같다
  for (const day of [
    NOON,
    `${many}T12:00:00+09:00`,
    `${empty}T12:00:00+09:00`,
  ]) {
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.clock.setFixedTime(new Date(day));
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await declineCookies(page);
      const heightEarly = (await card.boundingBox())?.height ?? 0;
      await expect(card.getByText(/· 손 없는 날( 아님)?$/)).toBeVisible();
      expect((await card.boundingBox())?.height, `${day} ${width}`).toBe(
        heightEarly
      );
      expect(await overflow(page), `${day} ${width}`).toBeLessThanOrEqual(0);

      const key = day.slice(0, 10);
      const r = getDailyLuckUpcomingNoSon(key);
      if (r && r.days.length > 0) {
        await expect(
          card.getByText(
            `${NO_SON_DAYS_VIEW.home.upcoming}: ${r.days.map(dayText).join(NO_SON_DAYS_VIEW.home.separator)}`,
            { exact: true }
          )
        ).toBeVisible();
        await expect(card.getByText(NO_SON_DAYS_VIEW.next.heading)).toHaveCount(
          0
        );
      } else if (r?.next) {
        await expect(
          card.getByText(
            `${NO_SON_DAYS_VIEW.next.heading}: ${dayText(r.next)}`,
            { exact: true }
          )
        ).toBeVisible();
        await expect(
          card.getByText(NO_SON_DAYS_VIEW.home.upcoming)
        ).toHaveCount(0);
      }
    }
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.clock.setFixedTime(new Date(NOON));
  await page.goto('/');
  await declineCookies(page);
  await expect(card.getByText(/^2026년 11월 30일/)).toBeVisible();
  await expect(
    card.getByText(
      `${DAILY_LUCK_TEXTS.meal.titles.lunch} ${DAILY_LUCK_TEXTS.meal.candidates}: ${LUNCH_NAMES.join(DAILY_LUCK_TEXTS.meal.separator)}`,
      { exact: true }
    )
  ).toBeVisible();

  // 입력·공유 없음
  await expect(card.getByRole('textbox')).toHaveCount(0);
  await expect(card.getByRole('combobox')).toHaveCount(0);
  await expect(card.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '이미지 저장' })).toHaveCount(
    0
  );

  await expect(card.getByRole('link')).toHaveCount(4);
  const targets = [
    ['타로 뽑으러 가기', PATH],
    ['운세 보러 가기', PATH],
    ['전체 카드 보기', PATH],
    [NO_SON_DAYS_VIEW.home.calendarButton, '/no-son-days'],
  ] as const;
  for (const [name, path] of targets) {
    await page.goto('/');
    await declineCookies(page);
    await card.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
  expect(errors.pageErrors).toEqual([]);
});
