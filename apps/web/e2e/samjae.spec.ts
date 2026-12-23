import {
  FORTUNE_CONSENT_TEXTS,
  FORTUNE_DISCLAIMER_TEXT,
} from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import { expect as baseExpect, type Page, test } from '@playwright/test';
import {
  declineCookies,
  waitForHydration,
  watchPageErrors,
} from './helpers/common.util';

const expect = baseExpect.configure({ timeout: 10_000 });

test.describe.configure({ timeout: 120_000 });

/** 2045-06-01 KST. 2025년생을 넣어도 만 14세 이상이 되는 기기 시계(찾기 연령 확인용) */
const LATER_NOW = '2045-06-01T09:00:00+09:00';

async function openPage(page: Page, hub: boolean) {
  await page.clock.setFixedTime(new Date(LATER_NOW));
  const res = await page.goto(hub ? FORTUNE_ROUTES.hub : FORTUNE_ROUTES.samjae);
  expect(res?.status()).toBeLessThan(400);
  await declineCookies(page);
  if (hub) {
    await page
      .getByRole('main')
      .getByRole('link', { name: /^삼재 계산기/ })
      .click();
    await expect(page).toHaveURL(new RegExp(`${FORTUNE_ROUTES.samjae}$`));
  }
  await waitForHydration(page);
}

/** 서버가 그린 표 머리글에서 기준 연도(첫 연도)를 읽는다. 연도는 오늘에 따라 바뀌어 하드코딩하지 않는다 */
async function readBaseYear(page: Page): Promise<number> {
  const first = page.getByRole('columnheader').nth(1);
  await expect(first).toHaveText(/^\d{4}$/);
  return Number(await first.textContent());
}

test('AC-1: 메뉴에서 삼재 계산기로 들어가 띠를 고르면 올해·내년 판정, 들·눌·날 단계, 12띠 표와 선택 행 강조가 보인다', {
  tag: '@smoke',
}, async ({ page }) => {
  const { pageErrors } = watchPageErrors(page);
  await openPage(page, true);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const baseYear = await readBaseYear(page);

  // 선택 전: 안내만 보이고 강조 없음
  await expect(
    page.getByText('띠를 고르면 올해와 내년의 삼재 여부를 보여 드립니다.', {
      exact: true,
    })
  ).toBeVisible();
  await expect(page.locator('[data-mine]:visible')).toHaveCount(0);

  await page
    .getByRole('radio', { name: '말띠', exact: true })
    .check({ force: true });
  await expect(
    page.getByText(`${baseYear}`, { exact: false }).first()
  ).toBeVisible();
  await expect(page.getByText('올해', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('내년', { exact: false }).first()).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 3, name: '삼재 3년 구간' })
  ).toBeVisible();
  for (const phase of ['들삼재', '눌삼재', '날삼재']) {
    await expect(
      page.getByRole('listitem').filter({ hasText: phase })
    ).toHaveCount(1);
  }
  // 올해·내년 카드는 삼재 여부 문장을 항상 낸다
  await expect(page.getByText(/삼재(가 아닙니다|)/).first()).toBeVisible();

  // 12행, 각 행에 삼재 연도 문구
  const rows = page.locator('tbody tr[data-row]');
  await expect(rows).toHaveCount(12);
  await expect(rows.first().getByRole('cell')).toHaveCount(3);

  // 선택 행 강조: data-tti와 "내 띠"
  await expect(page.locator('[data-tti="horse"]')).toHaveCount(1);
  await expect(
    page.locator('tr[data-row="horse"]').getByText('내 띠')
  ).toBeVisible();
  await expect(page.locator('[data-mine]:visible')).toHaveCount(1);

  // 다른 띠로 바꾸면 강조가 옮겨 간다
  await page
    .getByRole('radio', { name: '쥐띠', exact: true })
    .check({ force: true });
  await expect(
    page.locator('tr[data-row="rat"]').getByText('내 띠')
  ).toBeVisible();
  await expect(
    page.locator('tr[data-row="horse"]').getByText('내 띠')
  ).toBeHidden();

  await expect(
    page.getByText(FORTUNE_DISCLAIMER_TEXT, { exact: true }).first()
  ).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('AC-2: 내 띠 찾기에 입춘 전 2월 1일생을 넣으면 앞 해 띠(용)가 선택되고 결과가 나온다', {
  tag: '@smoke',
}, async ({ page }) => {
  await openPage(page, false);
  for (const item of FORTUNE_CONSENT_TEXTS.items) {
    await page.getByRole('checkbox', { name: item, exact: true }).check();
  }
  await page
    .getByRole('button', {
      name: FORTUNE_CONSENT_TEXTS.grantButton,
      exact: true,
    })
    .click();

  // 2025-02-01은 입춘(2월 3일) 전이라 앞 해(갑진, 용띠). 설날(1/29) 이후여도 결과는 같다
  await page
    .getByRole('radio', { name: '양력', exact: true })
    .check({ force: true });
  await page.getByLabel('연도', { exact: true }).fill('2025');
  await page.getByLabel('월', { exact: true }).fill('2');
  await page.getByLabel('일', { exact: true }).fill('1');
  await page.getByRole('button', { name: '내 띠 찾기', exact: true }).click();

  await expect(
    page.getByText('입춘 시각을 기준으로 용띠입니다.', { exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole('radio', { name: '용띠', exact: true })
  ).toBeChecked();
  await expect(page.locator('[data-tti="dragon"]')).toHaveCount(1);
  await expect(
    page.locator('tr[data-row="dragon"]').getByText('내 띠')
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 3, name: '삼재 3년 구간' })
  ).toBeVisible();
});
