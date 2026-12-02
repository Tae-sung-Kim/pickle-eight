import {
  FORTUNE_CALCULATOR,
  FORTUNE_CALCULATOR_COMMON,
} from '@pickle-eight/core/fortune/constants/fortune-calculator.constant';
import { FORTUNE_BIRTH_ERROR_MESSAGES } from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { expect, type Page, test } from '@playwright/test';
import {
  DATE_TOOLS_AGE,
  DATE_TOOLS_DATE,
  DATE_TOOLS_LUNAR,
} from '@/features/date-tools/constants/date-tools-copy.constant';
import {
  declineCookies,
  recordRequests,
  waitForHydration,
  watchPageErrors,
} from './helpers/common.util';

const AGE = DATE_TOOLS_AGE;
const LUNAR = DATE_TOOLS_LUNAR;
const DATE = DATE_TOOLS_DATE;
const TTI = FORTUNE_CALCULATOR.tti;
const STAR = FORTUNE_CALCULATOR['star-sign'];

async function open(page: Page, path: string) {
  const res = await page.goto(path);
  expect(res?.status()).toBeLessThan(400);
  await declineCookies(page);
  await waitForHydration(page);
}

async function expectNoHorizontalScroll(page: Page) {
  await page.setViewportSize({ width: 320, height: 800 });
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test(
  'AC-1, 4, 5, 6: 만 나이 계산, 오류 안내, 새로고침 초기화, 요청 없음, 헤더 메뉴, 320px',
  {
    tag: '@smoke',
  },
  async ({ page }, testInfo) => {
    const errors = watchPageErrors(page);
    const requests = recordRequests(page);
    await open(page, '/age-calculator');

    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(
      page.getByRole('heading', { level: 1, name: '만 나이 계산기' })
    ).toBeVisible();

    const birth = page.getByLabel('생년월일');
    const base = page.getByLabel('기준일');
    const submit = page.getByRole('button', { name: '계산하기' });
    const live = page.getByText(AGE.view.idle);

    // AC-5: 입력 전 안내, 기준일 기본값은 오늘 날짜 형식
    await expect(live).toBeVisible();
    await expect(base).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);

    // AC-1: 생일 전후
    await birth.fill('2000-06-15');
    await base.fill('2026-06-14');
    await submit.click();
    await expect(page.getByText('25세', { exact: true })).toBeVisible();
    await base.fill('2026-06-15');
    await submit.click();
    await expect(page.getByText('26세', { exact: true })).toBeVisible();
    await expect(page.getByText(/^연 나이는 \d+세입니다\.$/)).toBeVisible();

    // AC-4, 6: 오류 안내와 면책
    await base.fill('1999-01-01');
    await submit.click();
    await expect(page.getByText(AGE.errors['base-before-birth'])).toBeVisible();
    await birth.fill('');
    await submit.click();
    await expect(page.getByText(AGE.errors.empty)).toBeVisible();
    // 미래 생년월일은 noValidate라 브라우저 말풍선 대신 사이트 안내문이 나온다
    await birth.fill('2999-01-01');
    await submit.click();
    await expect(page.getByText(AGE.errors['future-birth'])).toBeVisible();
    await expect(page.getByText(AGE.disclaimer)).toBeVisible();

    // AC-7: 입력값이 요청이나 저장소로 나가지 않는다
    for (const r of requests) {
      expect.soft(r.url + r.body).not.toContain('2000-06-15');
    }
    // 동의 배너 선택값은 저장되므로 입력값만 없는지 본다
    expect(
      await page.evaluate(() =>
        JSON.stringify([{ ...localStorage }, { ...sessionStorage }])
      )
    ).not.toContain('2000-06-15');

    // AC-5: 새로고침하면 생년월일이 남지 않는다
    await page.reload();
    await waitForHydration(page);
    await expect(page.getByLabel('생년월일')).toHaveValue('');
    await expect(page.getByText(AGE.view.idle)).toBeVisible();

    // 헤더 그룹 "날짜·달력" 항목(모바일은 햄버거 메뉴라 hover가 없어 PC에서만 본다)
    if (testInfo.project.name === 'desktop') {
      await page.getByRole('banner').getByText('날짜·달력').first().hover();
      for (const name of [
        '손 없는 날 달력',
        '이사 날짜',
        '만 나이 계산기',
        '음력 양력 변환기',
      ]) {
        await expect
          .soft(
            page
              .getByRole('banner')
              .getByRole('link', { name: new RegExp(name) })
          )
          .toBeVisible();
      }
    }

    await expectNoHorizontalScroll(page);
    expect(errors.pageErrors).toEqual([]);
    expect(errors.hydration).toEqual([]);
  }
);

test('AC-4, 6: 음력 양력 변환 두 방향, 윤달, 범위 밖·없는 윤달 안내, 출처, 320px', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  const requests = recordRequests(page);
  await open(page, '/lunar-converter');

  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(
    page.getByRole('heading', { level: 1, name: '음력 양력 변환기' })
  ).toBeVisible();
  await expect(page.getByText(LUNAR.view.idle)).toBeVisible();

  const submit = page.getByRole('button', { name: '변환하기' });

  // 양력 → 음력
  await page.getByLabel('양력 날짜').fill('2025-01-29');
  await submit.click();
  await expect(page.getByText('음력 2025년 1월 1일')).toBeVisible();
  // 양력 범위 밖은 브라우저 말풍선 대신 사이트 안내문이 나온다
  await page.getByLabel('양력 날짜').fill('1919-01-31');
  await submit.click();
  await expect(
    page.getByText(LUNAR.errors['out-of-table']).first()
  ).toBeVisible();
  await page.getByLabel('양력 날짜').fill('2025-01-29');
  await submit.click();

  // 음력 → 양력
  await page.getByRole('button', { name: '음력 → 양력' }).click();
  const year = page.getByLabel('연도');
  const month = page.getByLabel('월', { exact: true });
  const day = page.getByLabel('일', { exact: true });
  const leap = page.getByLabel('윤달');
  await year.fill('2025');
  await month.fill('1');
  await day.fill('1');
  await submit.click();
  await expect(page.getByText(/^양력 2025년 1월 29일 \(수\)$/)).toBeVisible();

  // 윤달 2025 윤6월 1일
  await month.fill('6');
  await leap.check();
  await submit.click();
  await expect(page.getByText(/^양력 2025년 7월 25일 \(금\)$/)).toBeVisible();

  // 없는 윤달, 범위 밖, 없는 날짜
  await month.fill('1');
  await submit.click();
  await expect(page.getByText(LUNAR.errors['lunar-no-leap'])).toBeVisible();
  await leap.uncheck();
  await year.fill('2050');
  await submit.click();
  await expect(
    page.getByText(LUNAR.errors['out-of-table']).first()
  ).toBeVisible();
  await year.fill('2025');
  await month.fill('13');
  await submit.click();
  await expect(page.getByText(LUNAR.errors['invalid-date'])).toBeVisible();

  // 면책·출처
  await expect(page.getByText(LUNAR.disclaimer)).toBeVisible();
  await expect(page.getByText(LUNAR.source)).toBeVisible();

  for (const r of requests) {
    expect.soft(r.url + r.body).not.toContain('2025-01-29');
  }

  await expectNoHorizontalScroll(page);
  expect(errors.pageErrors).toEqual([]);
  expect(errors.hydration).toEqual([]);
});

test('AC-8, 9: 서버 HTML의 메타·canonical·h1·설명·FAQ와 sitemap', async ({
  request,
}) => {
  const pages = [
    { path: '/age-calculator', copy: AGE },
    { path: '/lunar-converter', copy: LUNAR },
    { path: '/tti-calculator', copy: TTI },
    { path: '/star-sign-calculator', copy: STAR },
    { path: '/date-calculator', copy: DATE },
  ] as const;
  for (const { path, copy } of pages) {
    const res = await request.get(path);
    expect.soft(res.status()).toBeLessThan(400);
    const html = await res.text();
    const body = html
      .replace(/<style[\s\S]*?<\/style>/g, '')
      .replace(/<script[\s\S]*?<\/script>/g, '');
    expect.soft(html).toContain(`<title>${copy.seo.title}`.slice(0, 20));
    expect.soft(html).toMatch(/<meta name="description" content="[^"]+"/);
    const canonical =
      /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1] ?? '';
    expect.soft(new URL(canonical || 'http://x/').pathname).toBe(path);
    expect.soft(body.match(/<h1[\s>]/g)).toHaveLength(1);
    expect.soft(html).toContain('"@type":"BreadcrumbList"');
    expect.soft(body).toContain(copy.guide.heading);
    for (const item of copy.faq.items) {
      expect.soft(body).toContain(item.question);
    }
  }

  const xml = await (await request.get('/sitemap.xml')).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1]).pathname
  );
  expect.soft(paths).toContain('/age-calculator');
  expect.soft(paths).toContain('/lunar-converter');
  for (const { path } of pages) expect.soft(paths).toContain(path);
});

const BIRTH = FORTUNE_CALCULATOR_COMMON.birthLabel;
const main = (page: Page) => page.getByRole('main');

test('AC-1, 4, 5, 6: 띠 계산기 입춘·설날 기준, 시각 질문, 오류 안내, 링크, 출처, 요청 없음, 새로고침, 320px', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  const requests = recordRequests(page);
  await open(page, '/tti-calculator');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(
    page.getByRole('heading', { level: 1, name: TTI.view.title })
  ).toBeVisible();
  await expect(page.getByText(TTI.view.idle)).toBeVisible();

  const birth = page.getByLabel(BIRTH);
  const submit = page.getByRole('button', { name: TTI.view.submit });

  // 2025-02-01: 입춘 전이라 용띠, 설날(1/29) 기준은 뱀띠라 병기
  await birth.fill('2025-02-01');
  await submit.click();
  await expect(page.getByText(/용띠입니다/)).toBeVisible();
  await expect(page.getByText(/설날을 기준으로 하면 뱀띠/)).toBeVisible();
  // 2025-02-05: 입춘 후 뱀띠, 두 기준이 같아 병기 없음
  await birth.fill('2025-02-05');
  await submit.click();
  await expect(page.getByText(/뱀띠입니다/)).toBeVisible();
  await expect(page.getByText(/설날을 기준으로 하면/)).toHaveCount(0);

  // 입춘 당일(2025-02-03 22:10): 시각 질문 후 하나로 정해짐
  await birth.fill('2025-02-03');
  await submit.click();
  await expect(page.getByRole('button', { name: '시각 반영' })).toBeVisible();
  await page.getByLabel('시', { exact: true }).fill('10');
  await page.getByLabel('분', { exact: true }).fill('0');
  await page.getByRole('button', { name: '시각 반영' }).click();
  await expect(page.getByText(/용띠입니다/)).toBeVisible();
  await expect(page.getByRole('button', { name: '시각 반영' })).toHaveCount(0);
  // 시각 모름이면 두 후보
  await submit.click();
  await page.getByRole('button', { name: '시각 모름' }).click();
  await expect(page.getByText(/용띠 또는 뱀띠/)).toBeVisible();

  // 오류 안내(noValidate라 사이트 안내문)
  const E = FORTUNE_BIRTH_ERROR_MESSAGES;
  await birth.fill('2999-01-01');
  await submit.click();
  await expect(
    page.getByText(E.future).or(page.getByText(E['after-max'])).first()
  ).toBeVisible();
  await birth.fill('1919-12-31');
  await submit.click();
  await expect(page.getByText(E['before-min'])).toBeVisible();
  await birth.fill('');
  await submit.click();
  await expect(page.getByText(E.empty)).toBeVisible();

  // 결과 아래 링크, 면책, 출처
  await birth.fill('2025-02-05');
  await submit.click();
  await expect(page.getByText(/뱀띠입니다/)).toBeVisible();
  await expect(page.getByText(TTI.disclaimer)).toBeVisible();
  for (const s of TTI.sources) await expect(page.getByText(s)).toBeVisible();
  await expect(
    main(page).getByRole('link', { name: /띠 궁합/ })
  ).toHaveAttribute('href', '/fortune/compatibility/tti');

  // 입력값이 요청·저장소로 나가지 않는다
  for (const r of requests) {
    expect.soft(r.url + r.body).not.toContain('2025-02-0');
  }
  expect(
    await page.evaluate(() =>
      JSON.stringify([{ ...localStorage }, { ...sessionStorage }])
    )
  ).not.toContain('2025-02-0');

  await expectNoHorizontalScroll(page);
  await page.reload();
  await waitForHydration(page);
  await expect(page.getByLabel(BIRTH)).toHaveValue('');
  await expect(page.getByText(TTI.view.idle)).toBeVisible();

  await page.getByLabel(BIRTH).fill('2025-02-05');
  await page.getByRole('button', { name: TTI.view.submit }).click();
  await main(page)
    .getByRole('link', { name: TTI.view.fortuneLinkLabel })
    .click();
  await expect(page).toHaveURL(/\/fortune\/tti/);
  expect(errors.pageErrors).toEqual([]);
  expect(errors.hydration).toEqual([]);
});

test('AC-2, 4, 5, 6: 별자리 계산기 양자리, 경계일 시각 질문, 링크, 면책·출처', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  await open(page, '/star-sign-calculator');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByText(STAR.view.idle)).toBeVisible();

  const birth = page.getByLabel(BIRTH);
  const submit = page.getByRole('button', { name: STAR.view.submit });

  await birth.fill('2026-04-10');
  await submit.click();
  await expect(page.getByText('양자리입니다.')).toBeVisible();

  // 경계일(춘분 2026-03-20 23:46): 정오는 물고기자리
  await birth.fill('2026-03-20');
  await submit.click();
  await expect(page.getByRole('button', { name: '시각 반영' })).toBeVisible();
  await page.getByLabel('시', { exact: true }).fill('12');
  await page.getByLabel('분', { exact: true }).fill('0');
  await page.getByRole('button', { name: '시각 반영' }).click();
  await expect(page.getByText('물고기자리입니다.')).toBeVisible();
  await submit.click();
  await page.getByRole('button', { name: '시각 모름' }).click();
  await expect(page.getByText(/물고기자리 또는 양자리/)).toBeVisible();

  // 면책·출처(음양력 출처는 없음), 링크
  await expect(page.getByText(STAR.disclaimer)).toBeVisible();
  for (const s of STAR.sources) await expect(page.getByText(s)).toBeVisible();
  await expect(page.getByText(/음양력 정보는/)).toHaveCount(0);
  await expect(
    main(page).getByRole('link', { name: STAR.view.fortuneLinkLabel })
  ).toHaveAttribute('href', '/fortune/star-sign');
  await expectNoHorizontalScroll(page);
  await main(page)
    .getByRole('link', { name: /별자리 궁합/ })
    .click();
  await expect(page).toHaveURL(/\/fortune\/compatibility\/star-sign/);
  expect(errors.pageErrors).toEqual([]);
  expect(errors.hydration).toEqual([]);
});

test('AC-3, 4, 5, 6, 7: 날짜 계산기 차이·N일 후, 오류 안내, 면책, 헤더 7개 한 줄, 320px, 링크', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  await page.setViewportSize({ width: 1024, height: 800 });
  await open(page, '/date-calculator');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const V = DATE.view;

  // 헤더 그룹 한 줄, "날짜·달력" 항목 7개
  const header = page.getByRole('banner');
  await expect(header.getByRole('link', { name: '날짜·달력' })).toBeVisible();
  const tops: number[] = [];
  const links = header.getByRole('link');
  for (let i = 0; i < (await links.count()); i += 1) {
    const b = await links.nth(i).boundingBox();
    if (b && b.width > 0) tops.push(b.y);
  }
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(24);
  await header.getByText('날짜·달력').first().hover();
  for (const name of [
    '손 없는 날 달력',
    '이사 날짜',
    '만 나이 계산기',
    '음력 양력 변환기',
    '띠 계산기',
    '별자리 계산기',
    '날짜 계산기',
  ]) {
    await expect
      .soft(header.getByRole('link', { name: new RegExp(name) }))
      .toBeVisible();
  }

  // 날짜 차이
  await page.getByLabel(V.startLabel, { exact: true }).fill('2024-12-31');
  await page.getByLabel(V.endLabel, { exact: true }).fill('2025-01-01');
  await page.getByRole('button', { name: V.diffSubmit }).click();
  await expect(page.getByText(V.excludeText(1))).toBeVisible();
  await expect(page.getByText(V.includeText(1))).toBeVisible();
  // 기간 결과에는 손 없는 날 링크가 없다
  await expect(
    main(page).getByRole('link', { name: V.nextLinkLabel })
  ).toHaveCount(0);
  await page.getByLabel(V.endLabel, { exact: true }).fill('2024-12-29');
  await page.getByRole('button', { name: V.diffSubmit }).click();
  await expect(page.getByText(V.reverseText(2))).toBeVisible();
  await page.getByLabel(V.endLabel, { exact: true }).fill('2101-01-01');
  await page.getByRole('button', { name: V.diffSubmit }).click();
  await expect(page.getByText(DATE.errors.diff['out-of-range'])).toBeVisible();
  await page.getByLabel(V.endLabel, { exact: true }).fill('');
  await page.getByRole('button', { name: V.diffSubmit }).click();
  await expect(page.getByText(DATE.errors.diff.empty)).toBeVisible();

  // N일 후
  await page.getByLabel(V.baseLabel, { exact: true }).fill('2024-12-31');
  await page.getByLabel(V.daysLabel, { exact: true }).fill('1');
  await page.getByRole('button', { name: V.after, exact: true }).click();
  await page.getByRole('button', { name: V.shiftSubmit }).click();
  await expect(page.getByText('2025년 1월 1일 (수)').first()).toBeVisible();
  await page.getByLabel(V.daysLabel, { exact: true }).fill('abc');
  await page.getByRole('button', { name: V.shiftSubmit }).click();
  await expect(page.getByText(DATE.errors.shift['invalid-days'])).toBeVisible();
  await page.getByLabel(V.daysLabel, { exact: true }).fill('40000');
  await page.getByRole('button', { name: V.shiftSubmit }).click();
  await expect(page.getByText(DATE.errors.shift['invalid-days'])).toBeVisible();

  await expect(page.getByText(DATE.disclaimer)).toBeVisible();
  await expectNoHorizontalScroll(page);

  // 결과가 있어도 2026~2049 밖 날짜(2025-01-01)에는 손 없는 날 링크가 없다
  await page.getByLabel(V.daysLabel, { exact: true }).fill('1');
  await page.getByRole('button', { name: V.shiftSubmit }).click();
  await expect(
    main(page).getByRole('link', { name: V.nextLinkLabel })
  ).toHaveCount(0);

  // 범위 안 날짜 결과에는 손 없는 날 링크가 있다
  await page.getByLabel(V.baseLabel, { exact: true }).fill('2026-12-31');
  await page.getByRole('button', { name: V.shiftSubmit }).click();
  await main(page).getByRole('link', { name: V.nextLinkLabel }).first().click();
  await expect(page).toHaveURL(/\/no-son-days\?date=2027-01-01$/);
  expect(errors.pageErrors).toEqual([]);
  expect(errors.hydration).toEqual([]);
});

test('공유 링크: 쿼리로 넘긴 일반 날짜는 열자마자 조회된다(날짜 계산기·음력 변환기)', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  const V = DATE.view;

  await open(page, '/date-calculator?start=2024-12-31&end=2025-01-01');
  await expect(page.getByText(V.excludeText(1))).toBeVisible();
  await expect(page.getByLabel(V.startLabel, { exact: true })).toHaveValue(
    '2024-12-31'
  );

  await open(page, '/date-calculator?base=2024-12-31&days=1&dir=after');
  await expect(page.getByText('2025년 1월 1일').first()).toBeVisible();

  await open(page, '/lunar-converter?solar=2025-01-29');
  await expect(page.getByText('음력 2025년 1월 1일')).toBeVisible();

  await open(page, '/lunar-converter?lunar=2025-6-1&leap=1');
  await expect(page.getByText('2025년 7월 25일').first()).toBeVisible();

  // 쿼리가 없으면 예전처럼 입력 전 안내가 보인다
  await open(page, '/date-calculator');
  await expect(page.getByText(V.diffIdle)).toBeVisible();
  expect(errors.pageErrors).toEqual([]);
  expect(errors.hydration).toEqual([]);
});
