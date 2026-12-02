import type { CalendarYmdType } from '#core/shared/types/calendar.type';

export function getKoreaTime(date = new Date()): Date {
  const utc = date.getTime();
  const localOffset = date.getTimezoneOffset() * 60 * 1000;
  const kstOffset = 9 * 60 * 60 * 1000;
  return new Date(utc + localOffset + kstOffset);
}

/** 한국 시간(Asia/Seoul) 기준 날짜 키(YYYY-MM-DD). */
export function getKoreaDateKey(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type: string): string =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** 한국 시간(Asia/Seoul) 기준 오늘의 연·월·일(숫자). */
export function getKoreaYmd(date = new Date()): CalendarYmdType {
  const [year, month, day] = getKoreaDateKey(date).split('-').map(Number);
  return { year, month, day };
}

/** 'YYYY-MM-DD' */
export function toDateKey(ymd: CalendarYmdType): string {
  const pad = (n: number, len: number): string => String(n).padStart(len, '0');
  return `${pad(ymd.year, 4)}-${pad(ymd.month, 2)}-${pad(ymd.day, 2)}`;
}

/** 그레고리력 날짜 → 율리우스 일수(정오 기준 정수). 날짜 차이·일진 계산용 */
export function toJulianDayNumber(ymd: CalendarYmdType): number {
  const a = Math.floor((14 - ymd.month) / 12);
  const y = ymd.year + 4800 - a;
  const m = ymd.month + 12 * a - 3;
  return (
    ymd.day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/** 0 = 일요일 ~ 6 = 토요일 */
export function getWeekdayIndex(ymd: CalendarYmdType): number {
  return (toJulianDayNumber(ymd) + 1) % 7;
}

export function fromJulianDayNumber(jdn: number): CalendarYmdType {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const carry = Math.floor(m / 10);
  return {
    year: 100 * b + d - 4800 + carry,
    month: m + 3 - 12 * carry,
    day: e - Math.floor((153 * m + 2) / 5) + 1,
  };
}

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function getDaysInMonth(year: number, month: number): number {
  if (month === 2 && isLeapYear(year)) {
    return 29;
  }
  return DAYS_IN_MONTH[month - 1];
}

/** 그레고리력에 실제로 있는 날짜인지 확인한다(2월 30일, 평년 2월 29일은 false) */
export function isValidSolarDate(ymd: CalendarYmdType): boolean {
  const { year, month, day } = ymd;
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return false;
  }
  if (month < 1 || month > 12 || day < 1) {
    return false;
  }
  return day <= getDaysInMonth(year, month);
}

export function compareYmd(a: CalendarYmdType, b: CalendarYmdType): -1 | 0 | 1 {
  if (a.year !== b.year) {
    return a.year < b.year ? -1 : 1;
  }
  if (a.month !== b.month) {
    return a.month < b.month ? -1 : 1;
  }
  if (a.day !== b.day) {
    return a.day < b.day ? -1 : 1;
  }
  return 0;
}

/** 'YYYY-MM-DD' → CalendarYmdType. 형식이 다르거나 없는 날짜면 null */
export function parseDateKey(key: string): CalendarYmdType | null {
  const match = DATE_KEY_PATTERN.exec(key);
  if (!match) {
    return null;
  }
  const ymd: CalendarYmdType = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
  return isValidSolarDate(ymd) ? ymd : null;
}

/**
 * 만 나이. base는 기준일(보통 KST 오늘).
 * 2월 29일생은 평년에 3월 1일에 한 살이 늘어난 것으로 본다
 */
export function calculateManAge(
  birth: CalendarYmdType,
  base: CalendarYmdType
): number {
  const isLeapDayBirth = birth.month === 2 && birth.day === 29;
  const birthdayThisYear: CalendarYmdType =
    isLeapDayBirth && !isLeapYear(base.year)
      ? { year: base.year, month: 3, day: 1 }
      : { year: base.year, month: birth.month, day: birth.day };
  const age = base.year - birth.year;
  return compareYmd(base, birthdayThisYear) < 0 ? age - 1 : age;
}
