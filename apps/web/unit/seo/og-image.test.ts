import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { FORTUNE_COMPATIBILITY_FORBIDDEN_TERMS } from '@pickle-eight/core/fortune/constants/fortune-compatibility-copy-rule.constant';
import {
  FORTUNE_FORBIDDEN_PATTERNS,
  FORTUNE_FORBIDDEN_TERMS,
  FORTUNE_NEW_YEAR_FORBIDDEN_TERMS,
} from '@pickle-eight/core/fortune/constants/fortune-copy-rule.constant';
import { MEAL_FORBIDDEN_TERMS } from '@pickle-eight/core/meal/constants/meal-copy-rule.constant';
import { COPY_RULE_COMMON_FORBIDDEN_TERMS } from '@pickle-eight/core/shared/constants/copy-rule-common.constant';
import { describe, expect, it } from 'vitest';
import {
  OG_IMAGE_DEFAULT_GROUP,
  OG_IMAGE_GROUPS,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
} from '@/constants/og-image.constant';
import {
  DREAM_FORBIDDEN_TERMS,
  DREAM_LOTTO_TERMS,
} from '@/features/dream/constants/dream-copy-rule.constant';
import { LUCKY_DRAW_FORBIDDEN_WORDS } from '@/features/lucky-draw/constants/lucky-draw-copy-rule.constant';
import { NO_SON_DAYS_FORBIDDEN_TERMS } from '@/features/no-son-days/constants/no-son-days-copy-rule.constant';
import { TAROT_FORBIDDEN_TERMS } from '@/features/tarot/constants/tarot-copy-rule.constant';
import { generateOgImageUrl, getOgImageGroup } from '@/lib/seo';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');
const OG_DIR = join(ROOT, 'public', 'og');

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

const FILES = walk(SRC).map((p) => ({
  rel: relative(ROOT, p).replaceAll('\\', '/'),
  text: readFileSync(p, 'utf8'),
}));

// default 그룹으로 가는 경로(접두사 표에 없다)
const DEFAULT_PATHS = ['/', '/privacy', '/terms', '/api-docs'];

describe('AC-3: 깨진 OG 참조 없음', () => {
  it('/api/og-image 0건, og-image.svg는 JSON-LD 로고 1건', () => {
    expect(FILES.filter((f) => f.text.includes('/api/og-image'))).toEqual([]);
    const svg = FILES.filter((f) => f.text.includes('og-image.svg'));
    expect(svg.map((f) => f.rel)).toEqual(['src/lib/seo.ts']);
    expect(svg[0].text.match(/og-image\.svg/g)).toHaveLength(1);
  });
});

describe('AC-4: 모든 페이지가 그룹 PNG를 받는다', () => {
  const pagePaths = FILES.filter((f) => f.rel.endsWith('/page.tsx'))
    .filter((f) => f.rel.startsWith('src/app/'))
    .map((f) => {
      const segs = f.rel
        .slice('src/app/'.length, -'/page.tsx'.length)
        .split('/')
        .filter((s) => s && !/^\(.*\)$/.test(s))
        .map((s) => (/^\[.*\]$/.test(s) ? 'x' : s));
      return `/${segs.join('/')}`;
    });

  it('예외 4개 외 모든 페이지 경로가 그룹에 있다', () => {
    expect(pagePaths.length).toBeGreaterThan(10);
    for (const path of pagePaths) {
      if (DEFAULT_PATHS.includes(path)) continue;
      expect(getOgImageGroup(path), path).not.toBeNull();
    }
  });

  it('그룹 PNG가 public/og와 일치한다', () => {
    const keys = [...OG_IMAGE_GROUPS, OG_IMAGE_DEFAULT_GROUP].map(
      (g) => `${g.key}.png`
    );
    expect(readdirSync(OG_DIR).sort()).toEqual(keys.sort());
  });

  it('미등록 경로는 default PNG, 접두사 경계를 지킨다', () => {
    expect(generateOgImageUrl('/nowhere', 'a').url).toMatch(
      /\/og\/default\.png$/
    );
    expect(getOgImageGroup('/lottery')).toBeNull();
    expect(getOgImageGroup('/lotto/123')?.key).toBe('lotto');
    expect(getOgImageGroup('/fortune/new-year/2027')?.key).toBe('new-year');
    expect(getOgImageGroup('/fortune/compatibility/tti')?.key).toBe(
      'compatibility'
    );
    expect(getOgImageGroup('/fortune/tti')?.key).toBe('fortune');
  });
});

describe('AC-5: PNG 크기 1200x630', () => {
  for (const g of [...OG_IMAGE_GROUPS, OG_IMAGE_DEFAULT_GROUP]) {
    it(`${g.key}.png`, () => {
      const head = readFileSync(join(OG_DIR, `${g.key}.png`)).subarray(0, 24);
      expect([...head.subarray(0, 8)]).toEqual([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      ]);
      expect(head.subarray(12, 16).toString('ascii')).toBe('IHDR');
      expect(head.readUInt32BE(16)).toBe(OG_IMAGE_WIDTH);
      expect(head.readUInt32BE(20)).toBe(OG_IMAGE_HEIGHT);
    });
  }
});

describe('AC-6: 이미지 문구 금칙어', () => {
  const FORTUNE = [...FORTUNE_FORBIDDEN_TERMS];
  const TERMS: Record<string, readonly string[]> = {
    fortune: FORTUNE,
    compatibility: [...FORTUNE, ...FORTUNE_COMPATIBILITY_FORBIDDEN_TERMS],
    'new-year': [...FORTUNE, ...FORTUNE_NEW_YEAR_FORBIDDEN_TERMS],
    tarot: TAROT_FORBIDDEN_TERMS,
    dream: [...DREAM_FORBIDDEN_TERMS, ...DREAM_LOTTO_TERMS],
    meal: MEAL_FORBIDDEN_TERMS,
    'lucky-draw': LUCKY_DRAW_FORBIDDEN_WORDS,
    'no-son-days': NO_SON_DAYS_FORBIDDEN_TERMS,
  };
  for (const g of [...OG_IMAGE_GROUPS, OG_IMAGE_DEFAULT_GROUP]) {
    it(g.key, () => {
      const text = [g.title, g.description, g.notice ?? ''].join('\n');
      if (g.key === 'lotto') return;
      const terms = [
        ...COPY_RULE_COMMON_FORBIDDEN_TERMS,
        ...(TERMS[g.key] ?? []),
      ];
      for (const t of terms) expect(text, t).not.toContain(t);
      if (['fortune', 'compatibility', 'new-year'].includes(g.key))
        for (const re of FORTUNE_FORBIDDEN_PATTERNS)
          expect(text, String(re)).not.toMatch(re);
      for (const w of ['로또', '복권', '당첨'])
        expect(text, w).not.toContain(w);
    });
  }
});
