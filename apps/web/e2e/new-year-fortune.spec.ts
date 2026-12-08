import { FORTUNE_DISCLAIMER_TEXT } from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { expect as baseExpect, test } from '@playwright/test';
import { declineCookies, watchPageErrors } from './helpers/common.util';

const expect = baseExpect.configure({ timeout: 10_000 });
test.describe.configure({ timeout: 120_000 });

const HUB = '/fortune/new-year';
const TTI = `${HUB}/2027/tti/goat`;
const STAR = `${HUB}/2027/star-sign/aries`;

test('AC-1 @smoke: 허브에 띠 12개·별자리 12개 목록이 있고 항목을 누르면 상세로 간다', async ({
  page,
}) => {
  const errors = watchPageErrors(page);
  const res = await page.goto(HUB);
  expect(res?.status()).toBeLessThan(400);
  await declineCookies(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('2027');
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]')
  ).toHaveCount(0);

  const tti = page.getByRole('region', { name: '띠별 신년운세' });
  const star = page.getByRole('region', { name: '별자리별 신년운세' });
  await expect(tti.getByRole('link')).toHaveCount(12);
  await expect(star.getByRole('link')).toHaveCount(12);

  await star.getByRole('link', { name: /양자리/ }).click();
  await expect(page).toHaveURL(/\/2027\/star-sign\/aries$/);
  await page.goBack();
  await tti.getByRole('link', { name: /양띠/ }).click();
  await expect(page).toHaveURL(/\/2027\/tti\/goat$/);
  expect([...errors.pageErrors, ...errors.hydration]).toEqual([]);
});

test('AC-2: 띠 상세에 제목·면책·다른 띠 링크가 보인다', async ({ page }) => {
  await page.goto(TTI);
  await declineCookies(page);
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toContainText('2027년');
  await expect(h1).toContainText('양띠');
  await expect(page.getByText(FORTUNE_DISCLAIMER_TEXT).first()).toBeVisible();
  const others = page.getByRole('region', { name: /다른 띠의 2027년 운세/ });
  await expect(others.getByRole('link').first()).toBeVisible();
  await others.getByRole('link', { name: /쥐/ }).click();
  await expect(page).toHaveURL(/\/2027\/tti\/rat$/);
});

test('AC-3: 별자리 상세에 제목·면책·경계 안내 링크가 보인다', async ({
  page,
}) => {
  await page.goto(STAR);
  await declineCookies(page);
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toContainText('2027년');
  await expect(h1).toContainText('양자리');
  await expect(page.getByText(FORTUNE_DISCLAIMER_TEXT).first()).toBeVisible();
  await page.getByRole('link', { name: '별자리 계산기' }).click();
  await expect(page).toHaveURL(/star-sign-calculator/);
});

test('추가: 띠 화면의 신년 링크로 허브 이동, 메뉴에 신년 항목', async ({
  page,
}) => {
  await page.goto('/fortune/tti');
  await declineCookies(page);
  await page.getByRole('link', { name: '2027 신년운세 보기' }).click();
  await expect(page).toHaveURL(/\/fortune\/new-year$/);
  await page.goto('/fortune');
  await expect(page.locator(`a[href="${HUB}"]`).first()).toBeAttached();
});

test('추가: 등록 안 된 연도·slug는 404', async ({ page }) => {
  for (const path of [
    `${HUB}/2099`,
    `${HUB}/2027/tti/nope`,
    `${HUB}/2027/star-sign/nope`,
  ]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
  }
});
