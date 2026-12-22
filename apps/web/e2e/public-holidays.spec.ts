import { expect, test } from '@playwright/test';
import { CALENDAR_HOLIDAY_NOTICES } from '@/features/calendar/constants/calendar-view.constant';
import { watchPageErrors } from './helpers/common.util';

const SUBSTITUTES_2027 = [
  '2월 9일',
  '5월 3일',
  '7월 19일',
  '8월 16일',
  '10월 4일',
  '10월 11일',
  '12월 27일',
];

test('AC-1, 5 @smoke: 2027 공휴일 표가 설날과 입춘 다음에 있고 대체공휴일 7일이 구분되며 고지 4문구가 보인다', async ({
  page,
}) => {
  const { pageErrors } = watchPageErrors(page);
  const res = await page.goto('/calendar/2027');
  expect(res?.status()).toBeLessThan(400);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);

  const dates = page.getByRole('heading', { level: 2, name: '설날과 입춘' });
  const holidays = page.getByRole('heading', {
    level: 2,
    name: '2027년 공휴일',
  });
  await expect(holidays).toBeVisible();
  const datesY = (await dates.boundingBox())?.y ?? 0;
  const holidaysY = (await holidays.boundingBox())?.y ?? 0;
  expect(holidaysY).toBeGreaterThan(datesY);

  const table = page.getByRole('table', { name: /공휴일과 대체공휴일/ });
  for (const date of ['2월 6일', '2월 7일', '2월 8일', '3월 1일', '5월 1일']) {
    await expect(table.getByRole('rowheader', { name: date })).toBeVisible();
  }
  for (const date of ['9월 14일', '9월 15일', '9월 16일', '12월 25일']) {
    await expect(table.getByRole('rowheader', { name: date })).toBeVisible();
  }

  const substituteRows = table.getByRole('row').filter({
    has: page.getByRole('cell', { name: '대체공휴일', exact: true }),
  });
  await expect(substituteRows).toHaveCount(SUBSTITUTES_2027.length);
  for (const [i, date] of SUBSTITUTES_2027.entries()) {
    await expect(substituteRows.nth(i).getByRole('rowheader')).toHaveText(date);
  }

  for (const notice of CALENDAR_HOLIDAY_NOTICES) {
    await expect(page.getByText(notice, { exact: true })).toBeVisible();
  }
  expect(pageErrors).toEqual([]);
});

test('요약 3칸: 2027은 24/17/7일, 2028은 18/17/1일이고 2028에 선거일과 추석 대체공휴일이 있다', async ({
  page,
}) => {
  const summary = (label: string) =>
    page.getByText(label, { exact: true }).first().locator('..');

  await page.goto('/calendar/2027');
  await expect(summary('총 공휴일')).toContainText('24일');
  await expect(summary('공휴일')).toContainText('17일');
  await expect(summary('대체공휴일')).toContainText('7일');

  await page.goto('/calendar/2028');
  await expect(summary('총 공휴일')).toContainText('18일');
  await expect(summary('공휴일')).toContainText('17일');
  await expect(summary('대체공휴일')).toContainText('1일');
  const table = page.getByRole('table', { name: /공휴일과 대체공휴일/ });
  await expect(
    table
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: '4월 12일' }) })
      .getByText(/국회의원선거/)
  ).toBeVisible();
  await expect(
    table
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: '10월 5일' }) })
      .getByRole('cell', { name: '대체공휴일', exact: true })
  ).toBeVisible();
});

test('320px에서는 페이지 가로 스크롤이 없고 표 컨테이너 안에서만 생기며, 메타 description에 공휴일이 있다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/calendar/2027');
  const table = page.getByRole('table', { name: /공휴일과 대체공휴일/ });
  await expect(table).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /공휴일/
  );
});
