import { expect, test } from '@playwright/test';

test('AC-1 @smoke: 2027 달력에 설날·입춘·윤달 없음이 보이고 2028로 이동하면 윤5월이 보인다', async ({
  page,
}) => {
  const res = await page.goto('/calendar/2027');
  expect(res?.status()).toBeLessThan(400);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('2027');
  await expect(page.getByText('2월 7일').first()).toBeVisible();
  await expect(page.getByText(/윤달이 없/).first()).toBeVisible();
  await page.getByRole('link', { name: /2028/ }).first().click();
  await expect(page).toHaveURL(/\/calendar\/2028$/);
  await expect(page.getByText(/윤5월|윤 5월/).first()).toBeVisible();
});

test('AC-2: 지원 범위 밖 연도는 404', async ({ page }) => {
  const res = await page.goto('/calendar/2060');
  expect(res?.status()).toBe(404);
});
