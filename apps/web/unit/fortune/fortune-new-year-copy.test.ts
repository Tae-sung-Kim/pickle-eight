import {
  FORTUNE_COPY_ALLOWED_SENTENCES,
  FORTUNE_FORBIDDEN_PATTERNS,
  FORTUNE_FORBIDDEN_TERMS,
  FORTUNE_HEALTH_TERMS,
  FORTUNE_NEW_YEAR_FORBIDDEN_TERMS,
  FORTUNE_SAJU_REDUNDANT_TERMS,
} from '@pickle-eight/core/fortune/constants/fortune-copy-rule.constant';
import {
  FORTUNE_NEW_YEAR_CATEGORY_NAMES,
  FORTUNE_NEW_YEAR_COMING_SOON,
  FORTUNE_NEW_YEAR_MENU_TEXTS,
  FORTUNE_NEW_YEAR_NOTICE_TEXTS,
} from '@pickle-eight/core/fortune/constants/fortune-new-year.constant';
import { FORTUNE_STAR_SIGNS } from '@pickle-eight/core/fortune/constants/fortune-star-sign.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import { FORTUNE_NEW_YEAR_COPY } from '@pickle-eight/core/fortune/constants/new-year/fortune-new-year-copy.constant';
import { describe, expect, test } from 'vitest';
import { FORTUNE_NEW_YEAR_FAQ } from '@/features/fortune/constants/fortune-new-year-faq.constant';
import {
  FORTUNE_NEW_YEAR_SEO,
  FORTUNE_NEW_YEAR_VIEW,
} from '@/features/fortune/constants/fortune-new-year-seo.constant';
import {
  checkHabnidaStyle,
  collectTexts,
  findForbidden,
  type NamedTextType,
} from '../helpers/copy-check.util';

const RULE = {
  forbiddenTerms: [
    ...FORTUNE_FORBIDDEN_TERMS,
    ...FORTUNE_SAJU_REDUNDANT_TERMS,
    ...FORTUNE_NEW_YEAR_FORBIDDEN_TERMS,
  ],
  forbiddenPatterns: FORTUNE_FORBIDDEN_PATTERNS,
  allowedSentences: FORTUNE_COPY_ALLOWED_SENTENCES,
};
const HEALTH_RULE = {
  forbiddenTerms: FORTUNE_HEALTH_TERMS,
  forbiddenPatterns: [],
};
const YEAR = 2028;
const SUMMARY = '요약입니다.';

/** 등록부의 모든 문구. 비어 있는 칸은 건너뛴다(빈 요약·총운은 화면에서 숨김) */
const copyTexts: NamedTextType[] = collectTexts([
  ['copy', FORTUNE_NEW_YEAR_COPY],
]).filter((t) => t.text.trim() !== '');

/** 템플릿 함수를 12띠·12별자리 이름으로 펼친 문구 */
function templateTexts(): NamedTextType[] {
  const out: NamedTextType[] = [];
  const add = (where: string, text: string) => out.push({ where, text });
  const seo = FORTUNE_NEW_YEAR_SEO;
  const v = FORTUNE_NEW_YEAR_VIEW;
  add('seo.hub.title', seo.hub.title(YEAR));
  add('seo.hub.description', seo.hub.description(YEAR, '무신', '원숭이띠'));
  add('seo.hub.headerDescription', seo.hub.headerDescription(YEAR));
  add('view.intro.first', v.intro.first(YEAR, '무신(戊申)', '원숭이띠'));
  for (const z of FORTUNE_ZODIAC) {
    add(`seo.tti.title.${z.key}`, seo.tti.title(YEAR, '무신', z.name));
    add(
      `seo.tti.description.${z.key}`,
      seo.tti.description(YEAR, z.name, SUMMARY)
    );
    add(`seo.tti.header.${z.key}`, seo.tti.headerDescription('무신', z.name));
    add(`view.ttiIntro.${z.key}`, v.ttiIntro.title(z.name));
    add(`view.ttiIntro.years.${z.key}`, v.ttiIntro.years([1991, 2003], z.name));
    for (const f of FORTUNE_NEW_YEAR_FAQ.tti(z.name)) {
      add(`faq.tti.${z.key}.q`, f.question);
      add(`faq.tti.${z.key}.a`, f.answer);
    }
  }
  for (const s of FORTUNE_STAR_SIGNS) {
    add(`seo.starSign.title.${s.key}`, seo.starSign.title(YEAR, s.name));
    add(
      `seo.starSign.description.${s.key}`,
      seo.starSign.description(YEAR, s.name, SUMMARY)
    );
    add(
      `seo.starSign.header.${s.key}`,
      seo.starSign.headerDescription(YEAR, s.name)
    );
    add(`view.starSignIntro.${s.key}`, v.starSignIntro.title(s.name));
    add(
      `view.starSignIntro.range.${s.key}`,
      v.starSignIntro.range('3월 21일~4월 19일', s.name)
    );
    for (const f of FORTUNE_NEW_YEAR_FAQ.starSign(
      s.name,
      '3월 21일~4월 19일'
    )) {
      add(`faq.starSign.${s.key}.q`, f.question);
      add(`faq.starSign.${s.key}.a`, f.answer);
    }
  }
  for (const f of FORTUNE_NEW_YEAR_FAQ.hub(YEAR)) {
    add('faq.hub.q', f.question);
    add('faq.hub.a', f.answer);
  }
  add('view.ipchun', v.intro.ipchun('2월 4일'));
  add(
    'view.seollal',
    v.intro.seollalBefore('2월 6일') + v.intro.calcLabel + v.intro.seollalAfter
  );
  add(
    'view.ttiBasis',
    v.ttiIntro.basisBefore + v.ttiIntro.calcLabel + v.ttiIntro.basisAfter
  );
  add(
    'view.starBoundary',
    v.starSignIntro.boundaryBefore +
      v.starSignIntro.calcLabel +
      v.starSignIntro.boundaryAfter
  );
  add(
    'view.existingLink',
    v.existingLink.intro +
      v.existingLink.compatibilityIntro +
      v.existingLink.label(YEAR)
  );
  return out;
}

const configTexts = collectTexts([
  ['menu', FORTUNE_NEW_YEAR_MENU_TEXTS],
  ['notice', FORTUNE_NEW_YEAR_NOTICE_TEXTS],
  ['categories', FORTUNE_NEW_YEAR_CATEGORY_NAMES],
  ['seo.fixed', [FORTUNE_NEW_YEAR_SEO.breadcrumbName]],
  [
    'view.fixed',
    [
      FORTUNE_NEW_YEAR_VIEW.previewNotice,
      FORTUNE_NEW_YEAR_VIEW.empty,
      FORTUNE_NEW_YEAR_VIEW.ttiListTitle,
      FORTUNE_NEW_YEAR_VIEW.starSignListTitle,
      FORTUNE_NEW_YEAR_VIEW.pastTitle,
      FORTUNE_NEW_YEAR_VIEW.detailSectionTitle,
      FORTUNE_NEW_YEAR_VIEW.totalTitle,
    ],
  ],
]);

const allTexts = [...copyTexts, ...templateTexts(), ...configTexts];

describe('신년운세 문구 규칙 (AC-7)', () => {
  test('검사 대상이 비어 있지 않다(템플릿·안내)', () => {
    expect(allTexts.length).toBeGreaterThan(100);
  });

  test('금지 표현·확정 어미·"확률"·"사주"가 없다', () => {
    const violations = allTexts.flatMap((t) => findForbidden(t, RULE));
    expect(violations).toEqual([]);
  });

  test('건강 항목에 병명·약 표현이 없다', () => {
    const health = copyTexts.filter((t) => t.where.endsWith('.health'));
    const violations = health.flatMap((t) => findForbidden(t, HEALTH_RULE));
    expect(violations).toEqual([]);
  });

  test('명백한 해요체가 없다(합니다체)', () => {
    // 승인된 안내 문구("확인해 보세요")와 항목 조언의 권유형 "~세요"(보세요·두세요 등)는 허용한다. 예요·에요·네요·군요·죠는 실패
    const hard = checkHabnidaStyle(allTexts).hard.filter(
      (line) => !/세요[.!]?$/.test(line)
    );
    expect(hard).toEqual([]);
  });

  test('24개 문구: 채워진 항목은 모두 요약·총운이 함께 있다', () => {
    for (const [year, bundle] of Object.entries(FORTUNE_NEW_YEAR_COPY)) {
      const groups = [
        [FORTUNE_ZODIAC, bundle.tti],
        [FORTUNE_STAR_SIGNS, bundle.starSign],
      ] as const;
      for (const [items, group] of groups) {
        for (const item of items) {
          const entry = (
            group as Record<
              string,
              { summary: string; total: string } | undefined
            >
          )[item.key];
          if (!entry) continue;
          const filled = [entry.summary, entry.total].map(
            (s) => s.trim() !== ''
          );
          expect(new Set(filled).size, `${year} ${item.key}`).toBe(1);
        }
      }
    }
  });

  test.skipIf(FORTUNE_NEW_YEAR_COMING_SOON)(
    '공개 상태면 연도마다 띠 12개·별자리 12개가 모두 채워졌다',
    () => {
      for (const [year, bundle] of Object.entries(FORTUNE_NEW_YEAR_COPY)) {
        for (const z of FORTUNE_ZODIAC) {
          expect(
            bundle.tti[z.key]?.total.trim(),
            `${year} ${z.key}`
          ).toBeTruthy();
        }
        for (const s of FORTUNE_STAR_SIGNS) {
          expect(
            bundle.starSign[s.key]?.total.trim(),
            `${year} ${s.key}`
          ).toBeTruthy();
        }
      }
    }
  );
});
