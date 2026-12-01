import { expect, type Page, test } from '@playwright/test';
import {
  DATE_TOOLS_AGE,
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

test('AC-1, 4, 5, 6: 만 나이 계산, 오류 안내, 새로고침 초기화, 요청 없음, 헤더 메뉴, 320px', {
  tag: '@smoke',
}, async ({ page }) => {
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

  // 헤더 그룹 "날짜·달력" 항목 4개
  await page.getByRole('banner').getByText('날짜·달력').first().hover();
  for (const name of [
    '손 없는 날 달력',
    '이사 날짜',
    '만 나이 계산기',
    '음력 양력 변환기',
  ]) {
    await expect
      .soft(
        page.getByRole('banner').getByRole('link', { name: new RegExp(name) })
      )
      .toBeVisible();
  }

  await expectNoHorizontalScroll(page);
  expect(errors.pageErrors).toEqual([]);
  expect(errors.hydration).toEqual([]);
});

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
});
