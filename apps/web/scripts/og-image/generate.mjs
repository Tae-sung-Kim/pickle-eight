// 그룹별 OG PNG 생성(일회성). 실행: pnpm --filter @pickle-eight/web og:generate
// Pretendard CDN을 쓰므로 인터넷이 필요하다. 결과(public/og/*.png)는 커밋한다.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import {
  OG_IMAGE_DEFAULT_GROUP,
  OG_IMAGE_GROUPS,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_SITE_NAME,
  OG_IMAGE_WIDTH,
} from '../../src/constants/og-image.constant.ts';

const outDir = fileURLToPath(new URL('../../public/og/', import.meta.url));
const FONT_CSS =
  'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
const BG = '#eef0e6';
const FG = '#1b3328';
const MUTED = '#5a6a5f';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const html = (g) => `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link rel="stylesheet" href="${FONT_CSS}">
<style>
*{margin:0;box-sizing:border-box}
body{width:${OG_IMAGE_WIDTH}px;height:${OG_IMAGE_HEIGHT}px;background:${BG};color:${FG};
font-family:'Pretendard Variable',Pretendard,sans-serif;display:flex;position:relative;overflow:hidden}
.bar{width:48px;background:${g.color}}
.main{flex:1;padding:96px 88px 72px;display:flex;flex-direction:column}
h1{font-size:112px;font-weight:800;letter-spacing:-0.02em;line-height:1.15;color:${g.color}}
.desc{margin-top:32px;font-size:44px;font-weight:600;line-height:1.4}
.notice{margin-top:auto;font-size:30px;font-weight:500;color:${MUTED}}
.site{position:absolute;right:88px;bottom:72px;font-size:32px;font-weight:700;color:${FG}}
</style></head><body>
<div class="bar"></div>
<div class="main"><h1>${esc(g.title)}</h1><p class="desc">${esc(g.description)}</p>
${g.notice ? `<p class="notice">${esc(g.notice)}</p>` : ''}</div>
<div class="site">${esc(OG_IMAGE_SITE_NAME)}</div></body></html>`;

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({
  viewport: { width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT },
});
for (const g of [OG_IMAGE_DEFAULT_GROUP, ...OG_IMAGE_GROUPS]) {
  await page.setContent(html(g), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${outDir}${g.key}.png` });
  console.log(`${g.key}.png`);
}
await browser.close();
