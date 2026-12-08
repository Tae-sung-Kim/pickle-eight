import { expect as baseExpect, type Page, test } from '@playwright/test';
import { declineCookies } from './helpers/common.util';

const expect = baseExpect.configure({ timeout: 10_000 });
test.describe.configure({ timeout: 120_000 });

const meta = (page: Page, attr: string, key: string) =>
  page.locator(`meta[${attr}="${key}"]`).first().getAttribute('content');

async function ogImage(page: Page, path: string) {
  const res = await page.goto(path);
  expect(res?.status(), path).toBeLessThan(400);
  const og = await meta(page, 'property', 'og:image');
  expect(og, `${path} og:image`).toBeTruthy();
  // 호스트는 로컬 NEXT_PUBLIC_SITE_URL일 수 있어 경로만 baseURL에 붙인다
  const { pathname, search } = new URL(og as string);
  const img = await page.request.get(pathname + search);
  expect(img.status(), `${path} -> ${og}`).toBe(200);
  expect(img.headers()['content-type'], og as string).toContain('image/png');
  return og as string;
}

test('AC-1: 홈·로또·신년운세의 og:image가 200 PNG이고 og:title·twitter:image가 맞는다', async ({
  page,
}, testInfo) => {
  for (const path of ['/', '/lotto', '/fortune/new-year']) {
    const og = await ogImage(page, path);
    expect(await meta(page, 'name', 'twitter:image'), path).toBe(og);
    const ogTitle = await meta(page, 'property', 'og:title');
    expect(ogTitle, path).toBeTruthy();
    const title = await page.title();
    if (ogTitle !== title) {
      testInfo.annotations.push({
        type: 'title-mismatch',
        description: `${path}: og:title="${ogTitle}" / title="${title}"`,
      });
    }
  }
});

test('AC-2: 그 밖의 대표 경로도 og:image가 200 PNG이다', async ({ page }) => {
  for (const path of [
    '/age-calculator',
    '/fortune/tti',
    '/lucky-draw',
    '/meal',
    '/api-docs',
    '/lotto/1100',
  ]) {
    await ogImage(page, path);
  }
});

test('추가: 신년 상세에 공유 버튼이 있고 눌러 공유 패널이 열리며 기존 요소가 그대로다', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const res = await page.goto('/fortune/new-year/2027/tti/goat');
  expect(res?.status()).toBeLessThan(400);
  await declineCookies(page);

  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toContainText('2027년');
  await expect(h1).toContainText('양띠');

  const panel = page.locator('[data-share-panel]');
  await expect(panel).toHaveAttribute('data-share-status', 'ready', {
    timeout: 30_000,
  });
  const group = page.getByRole('group', { name: '결과 공유' });
  await expect(group).toBeVisible();
  // 터치+Web Share 환경(모바일)은 "공유하기" 한 버튼, 그 밖은 "링크 복사" 버튼
  if ((await panel.getAttribute('data-share-mode')) === 'mobile') {
    await expect(
      group.getByRole('button', { name: '공유하기', exact: true })
    ).toBeVisible();
  } else {
    const copy = group.getByRole('button', { name: '링크 복사', exact: true });
    await expect(copy).toBeVisible();
    await copy.click();
    await expect(page.getByText('링크를 복사했어요').first()).toBeVisible();
  }
  await expect(
    page.getByRole('region', { name: /다른 띠의 2027년 운세/ })
  ).toBeVisible();
});
