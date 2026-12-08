import {
  CALENDAR_ICHUN_INDEX,
  CALENDAR_SOLAR_TERM_NAMES,
  CALENDAR_YEARS,
} from '#core/fortune/constants/calendar-year.constant';
import type { FortuneYmdType } from '#core/fortune/types/fortune.type';
import {
  getLunarLeapMonth,
  getSeollalDate,
} from '#core/fortune/utils/fortune-lunar.util';
import {
  type FortuneSolarTermTimeType,
  getSolarTermTime,
} from '#core/fortune/utils/fortune-solar-term.util';

export type CalendarSolarTermType = FortuneSolarTermTimeType &
  Readonly<{ name: string }>;

export type CalendarYearType = Readonly<{
  year: number;
  seollal: FortuneYmdType;
  ipchun: FortuneSolarTermTimeType;
  /** 윤달 번호. 없으면 0 */
  leapMonth: number;
  /** 이 해 다음 해부터 지원 범위 안의 첫 윤달. 범위 안에 없으면 null */
  nextLeap: Readonly<{ year: number; month: number }> | null;
  /** 입춘이 설날보다 앞(before)·같은 날(same)·뒤(after) */
  ipchunVsSeollal: 'before' | 'same' | 'after';
  terms: readonly CalendarSolarTermType[];
}>;

/** 지원 연도면 true */
export function isCalendarYear(year: number): boolean {
  return CALENDAR_YEARS.includes(year);
}

/** 지원 범위 밖이면 null */
export function buildCalendarYear(year: number): CalendarYearType | null {
  if (!isCalendarYear(year)) return null;
  const ipchun = getSolarTermTime(year, CALENDAR_ICHUN_INDEX);
  const leapMonth = getLunarLeapMonth(year);
  if (!ipchun || leapMonth === null) return null;

  const seollal = getSeollalDate(year);
  const terms: CalendarSolarTermType[] = [];
  for (let i = 0; i < CALENDAR_SOLAR_TERM_NAMES.length; i += 1) {
    const t = getSolarTermTime(year, i);
    if (!t) return null;
    terms.push({ ...t, name: CALENDAR_SOLAR_TERM_NAMES[i] });
  }

  let nextLeap: CalendarYearType['nextLeap'] = null;
  for (const y of CALENDAR_YEARS) {
    const m = y > year ? getLunarLeapMonth(y) : 0;
    if (m) {
      nextLeap = { year: y, month: m };
      break;
    }
  }

  const ipchunKey = ipchun.month * 100 + ipchun.day;
  const seollalKey = seollal.month * 100 + seollal.day;
  let ipchunVsSeollal: CalendarYearType['ipchunVsSeollal'] = 'same';
  if (ipchunKey < seollalKey) ipchunVsSeollal = 'before';
  else if (ipchunKey > seollalKey) ipchunVsSeollal = 'after';

  return { year, seollal, ipchun, leapMonth, nextLeap, ipchunVsSeollal, terms };
}
