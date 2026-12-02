import { MEAL_CATEGORIES } from '@pickle-eight/core/meal/constants/meal-category.constant';
import { expect, type Page, test } from '@playwright/test';
import { ROULETTE_PREFILL_TARGET } from '@/components/common/roulette-prefill-link.component';
import { MENU_LABEL_BY_HREF } from '@/constants/result-next-links.constant';
import { LD_LADDER, LD_ROULETTE, openTool } from './helpers/lucky-draw.util';
import { chip, main, openPage, pickMeal, spinOnce } from './helpers/meal.util';

// 뭐 먹지 결과 -> 돌림판 입력 전달. 값 단위 검사는 unit/lucky-draw/lucky-draw-prefill.test.ts

test.beforeEach(() => test.setTimeout(90_000));

const box = (page: Page) =>
  page.getByRole('textbox', { name: '항목', exact: true });
const rouletteLink = (page: Page) =>
  main(page).getByRole('link', { name: '돌림판도 볼까요?', exact: true });
const rows = async (page: Page) =>
  (await box(page).inputValue()).split('\n').filter(Boolean);

test('AC-1, 2, 3, 5, 7: 돌림판 링크로 후보 이름이 채워지고 고쳐 돌릴 수 있으며, 새로고침·뒤로가기·직접 접속은 빈 입력이다', async ({
  page,
}) => {
  await openPage(page);
  const { name } = await spinOnce(page);
  const link = rouletteLink(page);
  await expect.soft(link).toHaveAttribute('href', ROULETTE_PREFILL_TARGET);
  expect.soft(ROULETTE_PREFILL_TARGET).toBe('/lucky-draw/roulette');
  expect.soft(MENU_LABEL_BY_HREF.get(ROULETTE_PREFILL_TARGET)).toBe('돌림판');
  await link.click();
  await expect(page).toHaveURL(/\/lucky-draw\/roulette$/);
  await expect(box(page)).not.toHaveValue('');
  const got = await rows(page);
  expect.soft(got).toContain(name);
  expect.soft(got.length).toBeGreaterThanOrEqual(1);
  expect.soft(got.length).toBeLessThanOrEqual(3);
  expect.soft(new Set(got).size).toBe(got.length);
  expect.soft(new URL(page.url()).search + new URL(page.url()).hash).toBe('');
  if (got.length >= 2) {
    await expect.soft(page.getByText(`${got.length} / 28개`)).toBeVisible();
    // 칸 글자 수는 입력 줄 수(가운데 글자가 있으면 +1)
    const texts = await page.locator('main svg text').count();
    expect.soft([got.length, got.length + 1]).toContain(texts);
    // 고쳐 돌리기
    const edited = [...got, '직접추가'];
    await box(page).fill(edited.join('\n'));
    await page.getByRole('button', { name: '돌리기' }).click();
    const done = page.getByRole('status').filter({ hasText: /^돌림판 결과: / });
    await expect.soft(done).toHaveCount(1, { timeout: 10_000 });
    const picked = ((await done.textContent()) ?? '').replace(
      '돌림판 결과: ',
      ''
    );
    expect.soft(edited).toContain(picked);
  }
  // AC-2: 새로고침하면 빈 입력
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect.soft(box(page)).toHaveValue('');
  // AC-2: 뒤로 갔다 다시 와도 빈 입력
  await page.goBack();
  await expect(page).toHaveURL(/\/meal$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/lucky-draw\/roulette$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect.soft(box(page)).toHaveValue('');
  // AC-3: 직접 접속
  await openTool(page, LD_ROULETTE);
  await expect.soft(box(page)).toHaveValue('');
});

test('AC-4: 카테고리를 하나만 고르면 결과 한 줄만 채워지고 최소 2개 안내가 뜬다', async ({
  page,
}) => {
  await openPage(page);
  await pickMeal(page, 'breakfast');
  for (const c of MEAL_CATEGORIES.breakfast.filter((c) => c.key !== 'bread')) {
    await chip(page, c.label).click();
  }
  const { name } = await spinOnce(page);
  await rouletteLink(page).click();
  await expect(page).toHaveURL(/\/lucky-draw\/roulette$/);
  await expect.soft(box(page)).toHaveValue(name);
  await expect.soft(page.getByText('두 개 이상 입력하세요.')).toBeVisible();
  await expect
    .soft(page.getByRole('button', { name: '돌리기' }))
    .toHaveAttribute('aria-disabled', 'true');
});

test('AC-5: 사다리 타기 링크는 값 없이 이동한다', async ({ page }) => {
  await openPage(page);
  await spinOnce(page);
  const ladder = main(page).getByRole('link', {
    name: '사다리 타기도 볼까요?',
  });
  await expect.soft(ladder).toHaveAttribute('href', LD_LADDER);
  await ladder.click();
  await expect(page).toHaveURL(/\/lucky-draw\/ladder$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const inputs = page.getByRole('textbox');
  for (const i of await inputs.all()) await expect.soft(i).toHaveValue('');
});
