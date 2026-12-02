import {
  calculateManAge,
  compareYmd,
  fromJulianDayNumber,
  getWeekdayIndex,
  parseDateKey,
  toDateKey,
  toJulianDayNumber,
} from '@pickle-eight/core/shared/lib/date';
import {
  convertLunarToSolar,
  convertSolarToLunar,
} from '@pickle-eight/core/shared/lib/lunar-calendar';
import { DATE_TOOLS_DATE_RANGE } from '@/features/date-tools/constants/date-tools.constant';
import type {
  DateToolsAgeResultType,
  DateToolsDiffResultType,
  DateToolsLunarToSolarResultType,
  DateToolsShiftDirectionType,
  DateToolsShiftResultType,
  DateToolsSolarToLunarResultType,
} from '@/features/date-tools/types/date-tools.type';

const DIGITS = /^\d+$/;

/** 생년월일·기준일·오늘('YYYY-MM-DD') → 만 나이·연 나이. 던지지 않는다 */
export function getDateToolsAgeResult(
  birthKey: string,
  baseKey: string,
  todayKey: string
): DateToolsAgeResultType {
  if (!birthKey || !baseKey) {
    return { ok: false, error: 'empty' };
  }
  const birth = parseDateKey(birthKey);
  const base = parseDateKey(baseKey);
  const today = parseDateKey(todayKey);
  if (!birth || !base || !today) {
    return { ok: false, error: 'invalid-date' };
  }
  if (compareYmd(birth, today) > 0) {
    return { ok: false, error: 'future-birth' };
  }
  if (compareYmd(base, birth) < 0) {
    return { ok: false, error: 'base-before-birth' };
  }
  return {
    ok: true,
    manAge: calculateManAge(birth, base),
    yearAge: base.year - birth.year,
  };
}

export function getDateToolsSolarToLunarResult(
  solarKey: string
): DateToolsSolarToLunarResultType {
  if (!solarKey) {
    return { ok: false, error: 'empty' };
  }
  const solar = parseDateKey(solarKey);
  if (!solar) {
    return { ok: false, error: 'invalid-date' };
  }
  const lunar = convertSolarToLunar(solar);
  return lunar ? { ok: true, lunar } : { ok: false, error: 'out-of-table' };
}

export function getDateToolsLunarToSolarResult(
  year: string,
  month: string,
  day: string,
  isLeapMonth: boolean
): DateToolsLunarToSolarResultType {
  const parts = [year.trim(), month.trim(), day.trim()];
  if (parts.some((part) => part === '')) {
    return { ok: false, error: 'empty' };
  }
  if (parts.some((part) => !DIGITS.test(part))) {
    return { ok: false, error: 'invalid-date' };
  }
  const [y, m, d] = parts.map(Number);
  return convertLunarToSolar({ year: y, month: m, day: d, isLeapMonth });
}

/** 키는 0으로 채워진 'YYYY-MM-DD'라 문자열 비교로 범위를 본다 */
const inDateRange = (key: string): boolean =>
  key >= DATE_TOOLS_DATE_RANGE.min && key <= DATE_TOOLS_DATE_RANGE.max;

/** 두 날짜 사이 일수(끝 − 시작, 음수 가능). 던지지 않는다 */
export function getDateToolsDiffResult(
  startKey: string,
  endKey: string
): DateToolsDiffResultType {
  if (!startKey || !endKey) {
    return { ok: false, error: 'empty' };
  }
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  if (!start || !end) {
    return { ok: false, error: 'invalid-date' };
  }
  if (!inDateRange(startKey) || !inDateRange(endKey)) {
    return { ok: false, error: 'out-of-range' };
  }
  return { ok: true, days: toJulianDayNumber(end) - toJulianDayNumber(start) };
}

/** 기준일에서 N일 후·전 날짜와 요일(0 = 일). 던지지 않는다 */
export function getDateToolsShiftResult(
  baseKey: string,
  daysText: string,
  direction: DateToolsShiftDirectionType
): DateToolsShiftResultType {
  const text = daysText.trim();
  if (!baseKey || !text) {
    return { ok: false, error: 'empty' };
  }
  const base = parseDateKey(baseKey);
  if (!base) {
    return { ok: false, error: 'invalid-date' };
  }
  if (!inDateRange(baseKey)) {
    return { ok: false, error: 'out-of-range' };
  }
  const days = Number(text);
  if (!DIGITS.test(text) || days > DATE_TOOLS_DATE_RANGE.maxDays) {
    return { ok: false, error: 'invalid-days' };
  }
  const result = fromJulianDayNumber(
    toJulianDayNumber(base) + (direction === 'after' ? days : -days)
  );
  const dateKey = toDateKey(result);
  if (!inDateRange(dateKey)) {
    return { ok: false, error: 'result-out-of-range' };
  }
  return { ok: true, dateKey, weekdayIndex: getWeekdayIndex(result) };
}
