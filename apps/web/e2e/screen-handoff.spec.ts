import { FORTUNE_COMPATIBILITY_CONSENT_TEXTS } from '@pickle-eight/core/fortune/constants/fortune-compatibility-notice.constant';
import {
  FORTUNE_CALC_BASIS_TTI,
  FORTUNE_CONSENT_TEXTS,
} from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { expect as baseExpect, type Page, test } from '@playwright/test';
import { DAILY_LUCK_TEXTS } from '@/features/daily-luck/constants/daily-luck.constant';
import { DATE_TOOLS_DATE } from '@/features/date-tools/constants/date-tools-copy.constant';
import {
  declineCookies,
  recordRequests,
  storageSnapshot,
  waitForHydration,
  watchPageErrors,
} from './helpers/common.util';

const expect = baseExpect.configure({ timeout: 10_000 });

test.describe.configure({ timeout: 120_000 });

/** 2026-11-05 09:00 KST(아침). 날짜가 바뀌어도 결과가 흔들리지 않게 고정한다 */
const NOW = '2026-11-05T09:00:00+09:00';
const EVENING = '2026-11-05T19:00:00+09:00';

const V = DATE_TOOLS_DATE.view;
const FIRST_STEP = '첫 번째 사람의 생년월일';
const SECOND_STEP = '두 번째 사람의 생년월일';

async function open(page: Page, path: string, now: string = NOW) {
  await page.clock.setFixedTime(new Date(now));
  const res = await page.goto(path);
  expect(res?.status(), `${path} 응답`).toBeLessThan(400);
  await declineCookies(page);
  await waitForHydration(page);
}

const main = (page: Page) => page.getByRole('main');
const h2 = (page: Page, name: string) =>
  page.getByRole('heading', { level: 2, name, exact: true });

/** 동의 화면이 뜨면 모든 항목을 체크하고 동의한다. 이미 동의한 탭이면 지나간다 */
async function passGate(
  page: Page,
  texts: Readonly<{
    title: string;
    items: readonly string[];
    grantButton: string;
  }>
) {
  const title = h2(page, texts.title);
  const isAsked = await title.waitFor({ state: 'visible', timeout: 3000 }).then(
    () => true,
    () => false
  );
  if (!isAsked) return;
  for (const item of texts.items) {
    await page.getByRole('checkbox', { name: item, exact: true }).check();
  }
  await page
    .getByRole('button', { name: texts.grantButton, exact: true })
    .click();
  await expect(title).toHaveCount(0);
}

const passFortuneGate = (page: Page) => passGate(page, FORTUNE_CONSENT_TEXTS);
const passCompatGate = (page: Page) =>
  passGate(page, FORTUNE_COMPATIBILITY_CONSENT_TEXTS);

async function calculate(
  page: Page,
  path: string,
  birth: string,
  submit: string
) {
  await open(page, path);
  await page.getByLabel('생년월일(양력)', { exact: true }).fill(birth);
  await page.getByRole('button', { name: submit, exact: true }).click();
}

async function enterBirth(page: Page, ymd: [number, number, number]) {
  await page.getByRole('radio', { name: '양력', exact: true }).check({
    force: true,
  });
  await page.getByLabel('연도', { exact: true }).fill(String(ymd[0]));
  await page.getByLabel('월', { exact: true }).fill(String(ymd[1]));
  await page.getByLabel('일', { exact: true }).fill(String(ymd[2]));
}

const pressedChips = (page: Page) =>
  main(page).locator('button[aria-pressed="true"]');

test('AC-1, 4, 5, 6: 띠 계산기(1월생) -> 띠 궁합은 첫 사람을 건너뛰고 입춘 안내가 보이며, 띠 운세로 이어지고, 새로고침하면 비워진다', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  const requests = recordRequests(page);
  await calculate(page, '/tti-calculator', '1990-01-20', '내 띠 계산하기');
  await expect(main(page).getByText(/뱀띠입니다/)).toBeVisible();

  // ① 계산기 -> 띠 궁합: 첫 사람 단계 없이 두 번째 사람부터
  await main(page).getByRole('link', { name: '띠 궁합', exact: true }).click();
  await expect(page).toHaveURL(/\/fortune\/compatibility\/tti$/);
  await passCompatGate(page);
  await expect(h2(page, SECOND_STEP)).toBeVisible();
  await expect(h2(page, FIRST_STEP)).toHaveCount(0);

  // 두 번째 사람은 생년월일 입력을 그대로 받는다
  await enterBirth(page, [2000, 5, 5]);
  await page.getByRole('button', { name: '궁합 보기', exact: true }).click();
  const result = page.getByRole('region', { name: '궁합 결과', exact: true });
  await expect(result).toBeVisible();
  await expect(result.getByText(FORTUNE_CALC_BASIS_TTI)).toBeVisible();

  // ⑤ 입춘 안내 링크 -> 띠 운세에 뱀띠가 선택되어 있다
  await result.getByRole('link', { name: '띠별 운세', exact: true }).click();
  await expect(page).toHaveURL(/\/fortune\/tti$/);
  await passFortuneGate(page);
  await expect(
    page.getByRole('group', { name: '띠 고르기' }).getByRole('button', {
      name: '뱀띠',
      exact: true,
    })
  ).toHaveAttribute('aria-pressed', 'true');

  // AC-5: 생년월일은 주소·저장소·요청 어디에도 없다
  const snap = await storageSnapshot(page);
  const stored = JSON.stringify(snap);
  for (const needle of ['1990-01-20', '19900120', '2000-05-05']) {
    expect(stored).not.toContain(needle);
    expect(JSON.stringify(requests)).not.toContain(needle);
  }
  expect(page.url()).not.toContain('?');

  // AC-6: 새로고침하면 선택이 사라진다
  await page.reload();
  await waitForHydration(page);
  await passFortuneGate(page);
  await expect(h2(page, '띠 고르기')).toBeVisible();
  await expect(pressedChips(page)).toHaveCount(0);

  expect(errors.pageErrors).toEqual([]);
  expect(errors.hydration).toEqual([]);
});

test('AC-1, 4, 6: 별자리 계산기 -> 별자리 운세·궁합, 1~2월생이 아니면 입춘 안내가 없고, 뒤로 갔다 들어오면 비어 있다', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  await calculate(
    page,
    '/star-sign-calculator',
    '1990-05-15',
    '내 별자리 계산하기'
  );
  await expect(main(page).getByText(/황소자리입니다/)).toBeVisible();

  // 별자리 운세: 황소자리 선택
  await main(page)
    .getByRole('link', { name: '별자리 운세 보기', exact: true })
    .click();
  await expect(page).toHaveURL(/\/fortune\/star-sign$/);
  await passFortuneGate(page);
  await expect(pressedChips(page)).toHaveCount(1);
  await expect(pressedChips(page)).toContainText('황소자리');

  // 별자리 궁합: 첫 사람 건너뜀. 뒤로 갔다가 다시 들어오면 빈 첫 단계
  await calculate(
    page,
    '/star-sign-calculator',
    '1990-05-15',
    '내 별자리 계산하기'
  );
  await main(page)
    .getByRole('link', { name: '별자리 궁합', exact: true })
    .click();
  await expect(page).toHaveURL(/\/fortune\/compatibility\/star-sign$/);
  await passCompatGate(page);
  await expect(h2(page, SECOND_STEP)).toBeVisible();
  await page.goBack();
  await page.goForward();
  await expect(page).toHaveURL(/\/fortune\/compatibility\/star-sign$/);
  await passCompatGate(page);
  await expect(h2(page, FIRST_STEP)).toBeVisible();

  // 1~2월생이 아닌 띠 계산기 결과: 궁합 결과에 입춘 안내가 없다
  await calculate(page, '/tti-calculator', '1990-05-15', '내 띠 계산하기');
  await expect(main(page).getByText(/말띠입니다/)).toBeVisible();
  await main(page).getByRole('link', { name: '띠 궁합', exact: true }).click();
  await passCompatGate(page);
  await expect(h2(page, SECOND_STEP)).toBeVisible();
  await enterBirth(page, [2000, 5, 5]);
  await page.getByRole('button', { name: '궁합 보기', exact: true }).click();
  const result = page.getByRole('region', { name: '궁합 결과', exact: true });
  await expect(result).toBeVisible();
  await expect(result.getByText(FORTUNE_CALC_BASIS_TTI)).toHaveCount(0);

  expect(errors.pageErrors).toEqual([]);
});

test('AC-2, 7: 운빨 카드 -> 띠·별자리 운세와 뭐 먹지, 꿈 소재 -> 띠 운세에 해당 항목이 선택되고 주소로 직접 열면 비어 있다', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  const F = DAILY_LUCK_TEXTS.fortune;

  // ③ 운빨 카드(저녁 시간대): 띠 선택 -> 자세히 보기
  await open(page, '/daily-luck', EVENING);
  await page.getByLabel(F.selectLabel).click();
  await page.getByRole('option', { name: '소띠', exact: true }).click();
  await passFortuneGate(page);
  await main(page).getByRole('link', { name: F.detailLink }).click();
  await expect(page).toHaveURL(/\/fortune\/tti$/);
  await passFortuneGate(page);
  await expect(pressedChips(page)).toHaveCount(1);
  await expect(pressedChips(page)).toHaveText('소띠');

  // 별자리 선택
  await page.goBack();
  await expect(page).toHaveURL(/\/daily-luck$/);
  await page.getByLabel(F.selectLabel).click();
  await page.getByRole('option', { name: '황소자리', exact: true }).click();
  await main(page).getByRole('link', { name: F.detailLink }).click();
  await expect(page).toHaveURL(/\/fortune\/star-sign$/);
  await passFortuneGate(page);
  await expect(pressedChips(page)).toHaveCount(1);
  await expect(pressedChips(page)).toContainText('황소자리');

  // ⑥ 메뉴 블록 -> 뭐 먹지: 저녁이 선택되어 있다(기본은 점심)
  await page.goBack();
  await expect(page).toHaveURL(/\/daily-luck$/);
  await main(page)
    .getByRole('link', { name: DAILY_LUCK_TEXTS.meal.link })
    .click();
  await expect(page).toHaveURL(/\/meal$/);
  await expect(
    page.getByRole('radio', { name: '저녁', exact: true })
  ).toBeChecked();

  // ④ 꿈 소재(소, 양): 이름이 다른 12지 key도 맞게 선택된다
  for (const [slug, name] of [
    ['cow', '소띠'],
    ['sheep', '양띠'],
  ] as const) {
    await page.goto(`/dream/${slug}`);
    await declineCookies(page);
    // 이 화면은 입력칸·버튼이 없어 링크에 클릭 처리기가 붙을 때까지 기다린다
    await page.waitForFunction(() => {
      const link = document.querySelector('main a[href="/fortune/tti"]');
      return (
        link !== null &&
        Object.keys(link).some((key) => key.startsWith('__reactProps$'))
      );
    });
    await main(page).getByRole('link', { name: '띠별 운세 보기' }).click();
    await expect(page).toHaveURL(/\/fortune\/tti$/);
    await passFortuneGate(page);
    await expect(pressedChips(page)).toHaveText(name);
  }

  // AC-7: 값 없이 주소를 직접 열면 선택이 없다
  await open(page, '/fortune/tti');
  await passFortuneGate(page);
  await expect(h2(page, '띠 고르기')).toBeVisible();
  await expect(pressedChips(page)).toHaveCount(0);
  await open(page, '/meal');
  await expect(
    page.getByRole('radio', { name: '점심', exact: true })
  ).toBeChecked();

  expect(errors.pageErrors).toEqual([]);
});

test('AC-3: 날짜 계산기 N일 후 결과의 손 없는 날 링크는 그 달 달력을 열고 그 날을 표시한다', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  await open(page, '/date-calculator');
  await page.getByLabel(V.baseLabel, { exact: true }).fill('2027-03-10');
  await page.getByLabel(V.daysLabel, { exact: true }).fill('5');
  await page.getByRole('button', { name: V.after, exact: true }).click();
  await page.getByRole('button', { name: V.shiftSubmit }).click();
  await main(page).getByRole('link', { name: V.nextLinkLabel }).first().click();

  await expect(page).toHaveURL(/\/no-son-days\?date=2027-03-15$/);
  await waitForHydration(page);
  await expect(
    page.getByRole('heading', { name: '2027년 3월', exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole('cell', { name: /^선택한 날, 3월 15일/ })
  ).toBeVisible();
  await expect(page.getByText('선택한 날', { exact: true })).toBeVisible();
  expect(errors.pageErrors).toEqual([]);
});
