import { describe, expect, test } from 'vitest';
import {
  DAILY_LUCK_GUIDE,
  DAILY_LUCK_NOTICE,
  DAILY_LUCK_SEO,
  DAILY_LUCK_SHARE_FRAME,
  DAILY_LUCK_SHARE_TARGET,
  DAILY_LUCK_TEXTS,
} from '@/features/daily-luck/constants/daily-luck.constant';
import {
  FORTUNE_FORBIDDEN_PATTERNS,
  FORTUNE_FORBIDDEN_TERMS,
} from '@/features/fortune/constants/fortune-copy-rule.constant';
import {
  MEAL_FORBIDDEN_PATTERNS,
  MEAL_FORBIDDEN_TERMS,
} from '@/features/meal/constants/meal-copy-rule.constant';
import { NO_SON_DAYS_FORBIDDEN_TERMS } from '@/features/no-son-days/constants/no-son-days-copy-rule.constant';
import {
  TAROT_FORBIDDEN_PATTERNS,
  TAROT_FORBIDDEN_TERMS,
} from '@/features/tarot/constants/tarot-copy-rule.constant';
import { collectTexts, findForbidden } from '../helpers/copy-check.util';

const { noSon, ...otherTexts } = DAILY_LUCK_TEXTS;
const NO_SON_GUIDE_TITLE = '손 없는 날';

const general = collectTexts([
  ['TEXTS', otherTexts],
  ['NOTICE', DAILY_LUCK_NOTICE],
  ['SEO', DAILY_LUCK_SEO],
  ['SHARE_TARGET', DAILY_LUCK_SHARE_TARGET],
  ['SHARE_FRAME', DAILY_LUCK_SHARE_FRAME],
  ['GUIDE.title', DAILY_LUCK_GUIDE.title],
  ['GUIDE.note', DAILY_LUCK_GUIDE.note],
  ...DAILY_LUCK_GUIDE.items
    .filter((i) => i.title !== NO_SON_GUIDE_TITLE)
    .map((i) => [`GUIDE.${i.title}`, i] as const),
]);

const noSonTexts = collectTexts([
  ['TEXTS.noSon', noSon],
  ...DAILY_LUCK_GUIDE.items
    .filter((i) => i.title === NO_SON_GUIDE_TITLE)
    .map((i) => [`GUIDE.${i.title}`, i] as const),
]);

const RULES = [
  {
    forbiddenTerms: FORTUNE_FORBIDDEN_TERMS,
    forbiddenPatterns: FORTUNE_FORBIDDEN_PATTERNS,
  },
  {
    forbiddenTerms: TAROT_FORBIDDEN_TERMS,
    forbiddenPatterns: TAROT_FORBIDDEN_PATTERNS,
  },
  {
    forbiddenTerms: MEAL_FORBIDDEN_TERMS,
    forbiddenPatterns: MEAL_FORBIDDEN_PATTERNS,
  },
];

describe('AC-5: daily-luck 문구 검사', () => {
  test('검사 대상이 비어 있지 않다', () => {
    expect(general.length).toBeGreaterThan(30);
    expect(noSonTexts.length).toBeGreaterThan(3);
  });

  test('운세·타로·메뉴 금지어·패턴이 없다', () => {
    const hits = general.flatMap((item) =>
      RULES.flatMap((rule) => findForbidden(item, rule))
    );
    expect(hits, hits.join('\n')).toEqual([]);
  });

  test('손 없는 날 문구는 손 없는 날 금지어만 검사한다', () => {
    const hits: string[] = [];
    for (const { where, text } of noSonTexts) {
      const squeezed = text.replace(/\s+/g, '');
      for (const term of NO_SON_DAYS_FORBIDDEN_TERMS) {
        if (
          text.includes(term) ||
          squeezed.includes(term.replace(/\s+/g, ''))
        ) {
          hits.push(`${where}: "${term}"`);
        }
      }
    }
    expect(hits, hits.join('\n')).toEqual([]);
  });

  test('메뉴 제목은 "오늘의 아침·점심·저녁 메뉴" 형식이다', () => {
    expect(DAILY_LUCK_TEXTS.meal.titles).toEqual({
      breakfast: '오늘의 아침 메뉴',
      lunch: '오늘의 점심 메뉴',
      dinner: '오늘의 저녁 메뉴',
    });
  });
});
