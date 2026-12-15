import { expect, type Page, test } from '@playwright/test';
import {
  declineCookies,
  passLottoAgeGate,
  waitForHydration,
} from './helpers/common.util';

const SITE_NAME = '운빨연구소';
const LOTTO_PAGES = [
  '/lotto',
  '/lotto/generator',
  '/lotto/history',
  '/lotto/check',
  '/lotto/my-numbers',
  '/lotto/analysis',
  '/lotto/simulator',
] as const;

// 화면 밖 공유 카드(aria-hidden)에도 "N게임"이 있어 제외한다
const gameRows = (page: Page) =>
  page.locator('span:text-matches("^\\\\d+게임$"):not([aria-hidden="true"] *)');

async function openLotto(page: Page, path: string) {
  await page.goto(path);
  await passLottoAgeGate(page);
  await declineCookies(page);
  await waitForHydration(page);
}

const footerNotice = (page: Page) =>
  page
    .locator('footer:visible')
    .filter({ hasText: '비공식 서비스' })
    .getByText('당첨을 보장하지 않습니다');

test(
  '번호 생성: 기본 5게임, 최대 20게임, 고급 옵션, 당첨 비보장 고지, PC 헤더 준비 중 배지 없음',
  {
    tag: '@smoke',
  },
  async ({ page, request }, testInfo) => {
    // 합친 긴 흐름이라 기본 30초로는 모자란다
    test.setTimeout(90_000);
    const res = await request.get('/api/lotto/draws?latest=1');
    expect(res.ok(), `최신 회차 조회 실패 (${res.status()})`).toBe(true);
    const latest = (await res.json()).data.lastDrawNumber as number;

    await test.step('PC 헤더에 준비 중 배지 없음 (desktop만)', async () => {
      if (testInfo.project.name !== 'desktop') return;
      await page.goto('/');
      await expect.soft(page.locator('header')).toBeVisible();
      await expect
        .soft(page.locator('header').getByText('준비 중'))
        .toHaveCount(0);
      await expect.soft(page.getByText('준비 중')).toHaveCount(0);
    });

    await test.step('푸터 고지 노출', async () => {
      // 정적 페이지는 푸터가 서버 HTML에 있어 hydration을 기다리지 않는다.
      for (const path of [
        '/lotto',
        '/lotto/history',
        '/lotto/check',
        '/lotto/my-numbers',
        `/lotto/${latest}`,
      ]) {
        await page.goto(path);
        if (path === '/lotto') await passLottoAgeGate(page);
        await expect.soft(footerNotice(page), path).toBeVisible();
      }

      for (const path of [
        '/lotto/analysis',
        '/lotto/simulator',
        '/lotto/generator',
      ]) {
        await openLotto(page, path);
        await expect.soft(footerNotice(page), path).toBeVisible();
      }
    });

    await test.step('기본 5게임, 최대 20게임', async () => {
      await page.getByRole('button', { name: '번호 뽑기' }).click();
      await expect.soft(gameRows(page)).toHaveCount(5);

      await page.locator('#lotto-order-count').fill('99');
      await expect.soft(page.locator('#lotto-order-count')).toHaveValue('20');
      await page.getByRole('button', { name: '번호 뽑기' }).click();
      await expect.soft(gameRows(page)).toHaveCount(20);
    });

    await test.step('고급 옵션을 켜면 조건이 보이고 생성된다', async () => {
      await openLotto(page, '/lotto/generator');
      await expect.soft(page.getByText('합계 최소')).toHaveCount(0);
      await page.getByRole('switch', { name: '고급 옵션 사용' }).click();
      await expect.soft(page.getByText('합계 최소')).toBeVisible();
      await page.getByRole('button', { name: '번호 뽑기' }).click();
      await expect.soft(gameRows(page)).toHaveCount(5);
    });
  }
);

test('채점 후 전체 저장하면 나의 번호에 나타난다', async ({ page }) => {
  const picked = [1, 7, 13, 22, 30, 41];
  await openLotto(page, '/lotto/check');

  const inputs = page.getByPlaceholder('--');
  for (const [i, n] of picked.entries()) {
    await inputs.nth(i).fill(String(n));
  }
  await page.getByRole('button', { name: '채점하기' }).click();
  const save = page.getByRole('button', { name: '전체 저장' });
  await expect.soft(save).toBeVisible();
  await save.click();
  await expect.soft(page.getByText(/게임을 저장했습니다/)).toBeVisible();

  // localStorage는 같은 컨텍스트라 이동해도 유지된다
  await openLotto(page, '/lotto/my-numbers');
  const balls = page
    .locator('main li span.rounded-full')
    .filter({ hasText: /^\d{1,2}$/ });
  await expect.soft(balls.first()).toBeVisible();
  const shown = (await balls.allTextContents())
    .map((t) => t.trim())
    .slice(0, 6)
    .map(Number);
  expect.soft(shown).toEqual(picked);
});

test('핫/콜드 분석: 범위 조회 결과 목록이 5개씩 보인다', async ({
  page,
  request,
}) => {
  const res = await request.get('/api/lotto/draws?latest=1');
  expect(res.ok(), `최신 회차 조회 실패 (${res.status()})`).toBe(true);
  const to = (await res.json()).data.lastDrawNumber as number;
  const from = to - 99;

  await openLotto(page, '/lotto/analysis');
  await page.getByRole('button', { name: '회차 범위 모드' }).click();
  await page
    .getByText('From(회차)')
    .locator('xpath=following::input[1]')
    .fill(String(from));
  await page
    .getByText('To(회차)')
    .locator('xpath=following::input[1]')
    .fill(String(to));
  await page.getByRole('button', { name: '조회' }).click();

  for (const title of [
    '자주 나온 번호(전체 빈도)',
    '오랫동안 안 나온 번호(지연)',
  ]) {
    await expect
      .soft(page.getByText(title).locator('xpath=following-sibling::ul[1]/li'))
      .toHaveCount(5);
  }
});

test('고지·FAQ: 하단 고지 필수 문구, 헤더 설명 없음, FAQ는 성인 확인 뒤 접힌 채 보이고 JSON-LD와 같으며 고지 위에 있다', async ({
  page,
}) => {
  await test.step('FAQ (4단계)', async () => {
    await page.goto('/lotto/generator');
    await expect
      .soft(page.getByRole('heading', { name: '자주 묻는 질문' }))
      .toHaveCount(0);
    await passLottoAgeGate(page);
    await declineCookies(page);
    await waitForHydration(page);

    const items = page
      .locator('details')
      .filter({ has: page.locator('summary h3') });
    const first = items.first();
    await expect
      .soft(page.getByRole('heading', { name: '자주 묻는 질문' }))
      .toBeVisible();
    await expect.soft(first).toBeVisible();
    await expect.soft(first).toHaveJSProperty('open', false);
    await first.locator('summary').click();
    await expect.soft(first).toHaveJSProperty('open', true);

    const screen = await items.evaluateAll((els) =>
      els.map((el) => [
        el.querySelector('summary h3')?.textContent ?? '',
        el.querySelector('p:not(summary p)')?.textContent ?? '',
      ])
    );
    const raw = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const faq = raw
      .flatMap((t) => [JSON.parse(t)].flat())
      .find((n: { '@type'?: string }) => n['@type'] === 'FAQPage') as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect
      .soft(screen)
      .toEqual(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]));

    const faqBox = await first.boundingBox();
    const footerBox = await footerNotice(page).boundingBox();
    expect.soft(faqBox && footerBox && faqBox.y < footerBox.y).toBe(true);
    await expect.soft(footerNotice(page)).toBeVisible();
  });

  await test.step('text-slim 3단계: 하단 고지', async () => {
    await openLotto(page, '/lotto/history');
    const footer = page.locator('footer').filter({ hasText: '비공식 서비스' });
    await expect.soft(footer).toBeVisible();
    for (const text of [
      '비공식 서비스',
      '로또 관련 모든 기능의 결과는 참고용이며 당첨을 보장하지 않습니다.',
      '로또 관련 기능은 만 19세 이상에게만 제공됩니다.',
      '정확성·적시성·완전성을 보증하지 않습니다',
      '투자·재정·법률 자문이 아니며',
      '이용에 따른 책임은 이용자에게 있습니다',
    ]) {
      await expect.soft(footer.getByText(text), text).toBeVisible();
    }
    await expect.soft(footer.locator('li')).toHaveCount(4);
    for (const gone of ['스케줄 잡(크론)', '책임 있는 이용을 권장합니다']) {
      await expect.soft(footer.getByText(gone), gone).toHaveCount(0);
    }

    // 경고 알림은 그대로
    await expect
      .soft(page.getByText('최신 정보는 공식 채널에서 확인하세요'))
      .toBeVisible();
    await expect
      .soft(page.getByText('책임 있는 이용을 권장합니다'))
      .toBeVisible();

    await expect
      .soft(page.getByText('로또 분석실', { exact: true }).first())
      .toBeVisible();
    await expect
      .soft(page.getByText('로또의 모든 것을 만나보세요'))
      .toHaveCount(0);
  });
});

test('옛 URL 이동, SEO: 서버 HTML의 메타, h1, JSON-LD, sitemap', async ({
  page,
  request,
}) => {
  await test.step('옛 생성기 URL 2개는 /lotto/generator로 이동한다', async () => {
    for (const old of [
      '/lotto/normal-generator',
      '/lotto/advanced-generator',
    ]) {
      await page.goto(old);
      await expect.soft(page).toHaveURL(/\/lotto\/generator$/);
    }
  });

  for (const path of LOTTO_PAGES) {
    await test.step(path, async () => {
      const res = await request.get(path);
      expect.soft(res.status()).toBeLessThan(400);
      const html = await res.text();
      expect.soft(html).not.toMatch(/<meta[^>]+name="robots"[^>]+noindex/);
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
      expect.soft(title, `제목 없음: ${path}`).not.toBe('');
      expect
        .soft(title.split(SITE_NAME).length - 1, `제목: ${title}`)
        .toBeLessThanOrEqual(1);
      expect
        .soft(html)
        .toMatch(/<meta[^>]+name="description"[^>]+content="[^"]+"/);
      expect.soft(html).toMatch(/<link[^>]+rel="canonical"[^>]+href="[^"]+"/);
      expect.soft(html).toMatch(/<meta[^>]+property="og:title"/);
      expect.soft(html.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
      const ld = [
        ...html.matchAll(
          /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g
        ),
      ];
      for (const m of ld) expect.soft(() => JSON.parse(m[1])).not.toThrow();
    });
  }
  await test.step('sitemap', async () => {
    const xml = await (await request.get('/sitemap.xml')).text();
    expect.soft(xml).toContain('/lotto');
  });
});
