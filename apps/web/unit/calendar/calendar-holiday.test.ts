import { CALENDAR_YEARS } from '@pickle-eight/core/fortune/constants/calendar-year.constant';
import { getSeollalDate } from '@pickle-eight/core/fortune/utils/fortune-lunar.util';
import { buildCalendarYear } from '@pickle-eight/core/fortune/utils/fortune-year-calendar.util';
import { describe, expect, test } from 'vitest';
import { CALENDAR_HOLIDAY_TABLE } from '@/features/calendar/constants/calendar-holiday-table.constant';
import { CALENDAR_HOLIDAY_NOTICES } from '@/features/calendar/constants/calendar-view.constant';
import {
  buildCalendarSeo,
  countHolidays,
  hasHolidayTable,
} from '@/features/calendar/utils/calendar-view.util';
import {
  assertYearStructure,
  computeSubstituteDates,
  diffSubstitutes,
  HOLIDAY_YEARS,
  parseHolidayItems,
  toHolidayRows,
} from '../../../../scripts/fortune-calendar/holiday-core.mjs';

type RowType = { month: number; day: number; name: string };

const row = (month: number, day: number, name: string) => ({
  locdate: `2027${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`,
  month,
  day,
  name,
  isSubstitute: name.includes('대체'),
});

// 2027년 대체가 아닌 공휴일(요일: 설 2/6 토~2/8 월, 5/1 토, 6/6 일, 7/17 토, 8/15 일, 10/3 일, 10/9 토, 12/25 토)
const BASE_2027: RowType[] = [
  { month: 1, day: 1, name: '1월1일' },
  { month: 2, day: 6, name: '설날' },
  { month: 2, day: 7, name: '설날' },
  { month: 2, day: 8, name: '설날' },
  { month: 3, day: 1, name: '삼일절' },
  { month: 5, day: 1, name: '노동절' },
  { month: 5, day: 5, name: '어린이날' },
  { month: 5, day: 13, name: '부처님오신날' },
  { month: 6, day: 6, name: '현충일' },
  { month: 7, day: 17, name: '제헌절' },
  { month: 8, day: 15, name: '광복절' },
  { month: 9, day: 14, name: '추석' },
  { month: 9, day: 15, name: '추석' },
  { month: 9, day: 16, name: '추석' },
  { month: 10, day: 3, name: '개천절' },
  { month: 10, day: 9, name: '한글날' },
  { month: 12, day: 25, name: '기독탄신일' },
];
const rows2027 = BASE_2027.map((r) => row(r.month, r.day, r.name));

describe('parseHolidayItems / toHolidayRows', () => {
  test('isHoliday N 행은 표에서 빠지고, 대체 이름은 isSubstitute', () => {
    const parsed = parseHolidayItems(2027, 2, {
      totalCount: 3,
      items: [
        { locdate: 20270209, seq: 1, dateName: '대체공휴일', isHoliday: 'Y' },
        { locdate: 20270207, seq: 1, dateName: '설날', isHoliday: 'Y' },
        { locdate: 20270214, seq: 1, dateName: '기념일', isHoliday: 'N' },
      ],
    });
    expect(toHolidayRows(parsed)).toEqual([
      {
        locdate: '20270207',
        month: 2,
        day: 7,
        name: '설날',
        isSubstitute: false,
      },
      {
        locdate: '20270209',
        month: 2,
        day: 9,
        name: '대체공휴일',
        isSubstitute: true,
      },
    ]);
  });

  test.each([
    ['개수 불일치', { totalCount: 2, items: [{}] }],
    [
      '다른 달 날짜',
      {
        totalCount: 1,
        items: [{ locdate: 20270301, dateName: '삼일절', isHoliday: 'Y' }],
      },
    ],
    [
      'isHoliday 값 오류',
      {
        totalCount: 1,
        items: [{ locdate: 20270207, dateName: '설날', isHoliday: 'X' }],
      },
    ],
    [
      '이름 빈 값',
      {
        totalCount: 1,
        items: [{ locdate: 20270207, dateName: ' ', isHoliday: 'Y' }],
      },
    ],
  ])('%s면 던진다(일부만 받은 표는 저장하지 않는다)', (_, response) => {
    expect(() => parseHolidayItems(2027, 2, response)).toThrow();
  });
});

describe('assertYearStructure', () => {
  test('2027 기본 행은 통과, 행 없는 해는 통과', () => {
    expect(() => assertYearStructure(2027, rows2027)).not.toThrow();
    expect(() => assertYearStructure(2028, [])).not.toThrow();
  });

  test('고정 공휴일이나 설날 3행이 빠지면 던진다', () => {
    expect(() =>
      assertYearStructure(
        2027,
        rows2027.filter((r) => !(r.month === 10 && r.day === 9))
      )
    ).toThrow('10/9');
    expect(() =>
      assertYearStructure(
        2027,
        rows2027.filter((r) => !(r.month === 2 && r.day === 8))
      )
    ).toThrow('설날');
  });
});

describe('computeSubstituteDates', () => {
  test('2027 대체공휴일 7일', () => {
    const { dates, unclassified } = computeSubstituteDates(2027, rows2027);
    expect(dates).toEqual([
      '20270209',
      '20270503',
      '20270719',
      '20270816',
      '20271004',
      '20271011',
      '20271227',
    ]);
    expect(unclassified).toEqual([]);
  });

  test('2025-05-05 어린이날·부처님오신날 겹침은 5/6 하루', () => {
    const rows = [
      { ...row(5, 5, '어린이날'), locdate: '20250505' },
      { ...row(5, 5, '부처님오신날'), locdate: '20250505' },
    ];
    expect(computeSubstituteDates(2025, rows).dates).toEqual(['20250506']);
  });

  test('2028-10-03 추석·개천절 겹침은 대체 10/5 하루(특일 API와 같음)', () => {
    const at2028 = (month: number, day: number, name: string) => ({
      ...row(month, day, name),
      locdate: `2028${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`,
    });
    const rows = [
      at2028(10, 2, '추석'),
      at2028(10, 3, '개천절'),
      at2028(10, 3, '추석'),
      at2028(10, 4, '추석'),
      at2028(10, 9, '한글날'),
    ];
    expect(computeSubstituteDates(2028, rows).dates).toEqual(['20281005']);
  });

  test('API 대체 행과 규칙 계산 차이를 양쪽으로 보고한다', () => {
    const withApi = [...rows2027, row(2, 9, '대체공휴일')];
    expect(diffSubstitutes(withApi, ['20270209', '20270503'])).toEqual({
      onlyApi: [],
      onlyRule: ['20270503'],
    });
  });
});

test('HOLIDAY_YEARS는 CALENDAR_YEARS와 같다', () => {
  expect(HOLIDAY_YEARS).toEqual([...CALENDAR_YEARS]);
});

describe('공휴일 표 화면 데이터', () => {
  const find = (year: number, name: string) =>
    CALENDAR_HOLIDAY_TABLE[year].filter((r) => r.name === name);

  test('AC-3: 2027 설날 2/7, 부처님오신날 5/13, 추석 9/15', () => {
    const has = (name: string, month: number, day: number) =>
      find(2027, name).some((r) => r.month === month && r.day === day);
    expect(has('설날', 2, 7)).toBe(true);
    expect(has('부처님오신날', 5, 13)).toBe(true);
    expect(has('추석', 9, 15)).toBe(true);
  });

  test('표의 각 해 설날이 getSeollalDate와 같다', () => {
    for (const y of Object.keys(CALENDAR_HOLIDAY_TABLE).map(Number)) {
      const s = getSeollalDate(y);
      expect(
        find(y, '설날').some((r) => r.month === s.month && r.day === s.day)
      ).toBe(true);
    }
  });

  test('2027 대체공휴일 행은 7개', () => {
    expect(
      CALENDAR_HOLIDAY_TABLE[2027].filter((r) => r.isSubstitute)
    ).toHaveLength(7);
  });

  test('AC-4: 고지 4문구', () => {
    expect(CALENDAR_HOLIDAY_NOTICES).toHaveLength(4);
    expect(CALENDAR_HOLIDAY_NOTICES[0]).toContain(
      '관공서의 공휴일에 관한 규정'
    );
    expect(CALENDAR_HOLIDAY_NOTICES[0]).toContain('관보');
    expect(CALENDAR_HOLIDAY_NOTICES[1]).toContain('별도 공고');
    expect(CALENDAR_HOLIDAY_NOTICES[2]).toContain('국가법령정보센터');
    expect(CALENDAR_HOLIDAY_NOTICES[3]).toContain('한국천문연구원 특일 정보');
  });

  test('표 연도는 모두 CALENDAR_YEARS 안', () => {
    for (const y of Object.keys(CALENDAR_HOLIDAY_TABLE).map(Number)) {
      expect(CALENDAR_YEARS).toContain(y);
    }
  });

  test('description·keywords B안: 표 있는 해만 공휴일 문구', () => {
    const c = buildCalendarYear(2027);
    if (!c) throw new Error('2027 달력 없음');
    const seo = buildCalendarSeo(c);
    expect(seo.description).toContain(
      '공휴일·대체공휴일 날짜와 24절기도 확인하세요.'
    );
    expect(seo.keywords).toEqual(
      expect.arrayContaining(['2027 공휴일', '2027 대체공휴일'])
    );
    expect(hasHolidayTable(1999)).toBe(false);
  });
});

test('공휴일 개수: 날짜 기준, 겹친 날은 하루', () => {
  expect(countHolidays(CALENDAR_HOLIDAY_TABLE[2027])).toEqual({
    total: 24,
    holidays: 17,
    substitutes: 7,
  });
  // 2028-10-03 개천절·추석 두 행은 하루
  expect(countHolidays(CALENDAR_HOLIDAY_TABLE[2028])).toEqual({
    total: 18,
    holidays: 17,
    substitutes: 1,
  });
});
