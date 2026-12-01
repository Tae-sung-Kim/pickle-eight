import type {
  DateToolsAgeResultType,
  DateToolsLunarToSolarResultType,
  DateToolsSolarToLunarResultType,
} from '@/features/date-tools/types/date-tools.type';
import { calculateManAge, compareYmd, parseDateKey } from '@/lib/date';
import { convertLunarToSolar, convertSolarToLunar } from '@/lib/lunar-calendar';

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
