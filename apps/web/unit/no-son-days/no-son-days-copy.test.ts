import {
  MENU_GROUP_NAME_ENUM,
  MENU_LIST,
} from '@pickle-eight/core/menu/menu.constant';
import { describe, expect, test } from 'vitest';
import { NO_SON_DAYS_FORBIDDEN_TERMS } from '@/features/no-son-days/constants/no-son-days-copy-rule.constant';
import { NO_SON_DAYS_GUIDE } from '@/features/no-son-days/constants/no-son-days-guide.constant';
import { NO_SON_DAYS_MOVING } from '@/features/no-son-days/constants/no-son-days-moving.constant';
import { NO_SON_DAYS_NOTICE } from '@/features/no-son-days/constants/no-son-days-notice.constant';
import { NO_SON_DAYS_SEO } from '@/features/no-son-days/constants/no-son-days-seo.constant';
import { NO_SON_DAYS_VIEW } from '@/features/no-son-days/constants/no-son-days-view.constant';
import { collectTexts } from '../helpers/copy-check.util';

// 고지의 부정 문장 허용
const ALLOWED_SENTENCES = ['어떤 결과도 보장하지 않습니다'];
// "복"이 단어 일부에 걸리는 오탐 허용 (docs/archive/no-son-days/copy-log.md)
// 이사 페이지 title·keywords에만 검색어로 쓰는 구절(plan D-1 A)
const MOVING_SEARCH_TERMS = ['이사 길일', '이사하기 좋은 날'];
const BOK_COMPOUND_OK = /복(잡|사|원|구|수|습|귀|합)|(반|중|회|왕)복/;

function strip(text: string, where = ''): string {
  let t = text;
  if (/^MOVING.seo.(title|keywords)/.test(where)) {
    for (const term of MOVING_SEARCH_TERMS) t = t.split(term).join('');
  }
  for (const s of ALLOWED_SENTENCES) t = t.split(s).join('');
  return t.replace(/[가-힣]*복[가-힣]*/g, (w) =>
    BOK_COMPOUND_OK.test(w) ? '' : w
  );
}

const menu = MENU_LIST.filter(
  (g) => g.group === MENU_GROUP_NAME_ENUM.NO_SON_DAYS
);

const texts = collectTexts([
  ['NOTICE', NO_SON_DAYS_NOTICE],
  ['GUIDE', NO_SON_DAYS_GUIDE],
  ['SEO', NO_SON_DAYS_SEO],
  ['VIEW', NO_SON_DAYS_VIEW],
  ['MENU', menu],
  ['MOVING', NO_SON_DAYS_MOVING],
]);

describe('손 없는 날 문구 검사', () => {
  test('C-1: 검사 대상이 비어 있지 않다', () => {
    expect(menu).toHaveLength(1);
    expect(menu[0].items).toHaveLength(8);
    expect(texts.length).toBeGreaterThan(20);
  });

  test('AC-9, C-1: 금지 표현이 없다', () => {
    const hits: string[] = [];
    for (const { where, text } of texts) {
      const t = strip(text, where);
      const squeezed = t.replace(/\s+/g, '');
      for (const term of NO_SON_DAYS_FORBIDDEN_TERMS) {
        if (t.includes(term) || squeezed.includes(term.replace(/\s+/g, ''))) {
          hits.push(`${where}: "${term}" -> ${text}`);
        }
      }
    }
    expect(hits, hits.join('\n')).toEqual([]);
  });

  test('AC-8: 상단 고지가 4요지를 담는다', () => {
    const top = NO_SON_DAYS_NOTICE.top;
    expect(top).toContain('민간 풍습');
    expect(top).toContain('검증');
    expect(top).toContain('보장하지 않습니다');
    expect(top).toContain('본인');
  });

  test('home-no-son AC-3: 홈 날짜 문구는 0 없는 "12/2(수)" 형식이다', () => {
    const { date, separator } = NO_SON_DAYS_VIEW.home;
    expect(date(12, 2, NO_SON_DAYS_VIEW.weekdays[3])).toBe('12/2(수)');
    expect(date(1, 9, NO_SON_DAYS_VIEW.weekdays[0])).toBe('1/9(일)');
    expect(separator).toBe(' · ');
    const joined = [date(12, 2, '수'), date(12, 3, '목')].join(separator);
    expect(joined).toBe('12/2(수) · 12/3(목)');
    // 조합한 문구도 금지어 검사를 통과한다
    for (const text of [NO_SON_DAYS_VIEW.home.upcoming, joined]) {
      expect(strip(text)).not.toMatch(
        new RegExp(NO_SON_DAYS_FORBIDDEN_TERMS.join('|'))
      );
    }
  });
});
