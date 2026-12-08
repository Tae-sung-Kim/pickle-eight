import { CALENDAR_YEARS } from '@pickle-eight/core/fortune/constants/calendar-year.constant';
import { getSeollalDate } from '@pickle-eight/core/fortune/utils/fortune-lunar.util';
import { getSolarTermTime } from '@pickle-eight/core/fortune/utils/fortune-solar-term.util';
import {
  buildCalendarYear,
  isCalendarYear,
} from '@pickle-eight/core/fortune/utils/fortune-year-calendar.util';
import { describe, expect, test } from 'vitest';
import { getCalendarYearPath } from '@/features/calendar/utils/calendar-view.util';

describe('연도 달력 값', () => {
  test('AC-3: 설날·입춘이 음력·절기 표와 같다', () => {
    for (const year of CALENDAR_YEARS) {
      const c = buildCalendarYear(year);
      expect(c?.seollal).toEqual(getSeollalDate(year));
      const ichun = getSolarTermTime(year, 2);
      expect(c?.ipchun).toEqual(ichun);
      expect(c?.terms).toHaveLength(24);
    }
  });

  test('AC-3: 2027은 윤달 없음, 2028은 윤5월', () => {
    expect(buildCalendarYear(2027)?.leapMonth).toBe(0);
    expect(buildCalendarYear(2028)?.leapMonth).toBe(5);
    expect(buildCalendarYear(2027)?.nextLeap).toEqual({ year: 2028, month: 5 });
  });

  test('AC-4: 지원 범위 밖 연도는 null', () => {
    for (const y of [2026, 2029, 2060]) {
      expect(isCalendarYear(y)).toBe(false);
      expect(buildCalendarYear(y)).toBeNull();
    }
  });

  test('연도 경로가 /calendar/연도 형태다', () => {
    expect(CALENDAR_YEARS.map(getCalendarYearPath)).toEqual([
      '/calendar/2027',
      '/calendar/2028',
    ]);
  });
});
