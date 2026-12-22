// biome-ignore-all format: 자동 생성 파일
// 자동 생성 파일(공휴일 표). 직접 수정하지 않는다.
// 생성: scripts/fortune-calendar/holidays.mjs로 다시 만든다.
// 생성일: 2026-12-22 (KST)
// 출처: 한국천문연구원(KASI) 특일 정보 SpcdeInfoService/getRestDeInfo (공공데이터포털 15012690)
// 범위: 2027, 2028년
// 규칙 대조: 일치

import type { CalendarHolidayType } from '@/features/calendar/types/calendar-holiday.type';

export const CALENDAR_HOLIDAY_TABLE: Readonly<
  Record<number, readonly CalendarHolidayType[]>
> = {
  2027: [
    { month: 1, day: 1, name: "1월1일", isSubstitute: false },
    { month: 2, day: 6, name: "설날", isSubstitute: false },
    { month: 2, day: 7, name: "설날", isSubstitute: false },
    { month: 2, day: 8, name: "설날", isSubstitute: false },
    { month: 2, day: 9, name: "대체공휴일(설날)", isSubstitute: true },
    { month: 3, day: 1, name: "삼일절", isSubstitute: false },
    { month: 5, day: 1, name: "노동절", isSubstitute: false },
    { month: 5, day: 3, name: "대체공휴일(노동절)", isSubstitute: true },
    { month: 5, day: 5, name: "어린이날", isSubstitute: false },
    { month: 5, day: 13, name: "부처님오신날", isSubstitute: false },
    { month: 6, day: 6, name: "현충일", isSubstitute: false },
    { month: 7, day: 17, name: "제헌절", isSubstitute: false },
    { month: 7, day: 19, name: "대체공휴일(제헌절)", isSubstitute: true },
    { month: 8, day: 15, name: "광복절", isSubstitute: false },
    { month: 8, day: 16, name: "대체공휴일(광복절)", isSubstitute: true },
    { month: 9, day: 14, name: "추석", isSubstitute: false },
    { month: 9, day: 15, name: "추석", isSubstitute: false },
    { month: 9, day: 16, name: "추석", isSubstitute: false },
    { month: 10, day: 3, name: "개천절", isSubstitute: false },
    { month: 10, day: 4, name: "대체공휴일(개천절)", isSubstitute: true },
    { month: 10, day: 9, name: "한글날", isSubstitute: false },
    { month: 10, day: 11, name: "대체공휴일(한글날)", isSubstitute: true },
    { month: 12, day: 25, name: "기독탄신일", isSubstitute: false },
    { month: 12, day: 27, name: "대체공휴일(기독탄신일)", isSubstitute: true },
  ],
  2028: [
    { month: 1, day: 1, name: "1월1일", isSubstitute: false },
    { month: 1, day: 26, name: "설날", isSubstitute: false },
    { month: 1, day: 27, name: "설날", isSubstitute: false },
    { month: 1, day: 28, name: "설날", isSubstitute: false },
    { month: 3, day: 1, name: "삼일절", isSubstitute: false },
    { month: 4, day: 12, name: "국회의원선거일", isSubstitute: false },
    { month: 5, day: 1, name: "노동절", isSubstitute: false },
    { month: 5, day: 2, name: "부처님오신날", isSubstitute: false },
    { month: 5, day: 5, name: "어린이날", isSubstitute: false },
    { month: 6, day: 6, name: "현충일", isSubstitute: false },
    { month: 7, day: 17, name: "제헌절", isSubstitute: false },
    { month: 8, day: 15, name: "광복절", isSubstitute: false },
    { month: 10, day: 2, name: "추석", isSubstitute: false },
    { month: 10, day: 3, name: "개천절", isSubstitute: false },
    { month: 10, day: 3, name: "추석", isSubstitute: false },
    { month: 10, day: 4, name: "추석", isSubstitute: false },
    { month: 10, day: 5, name: "대체공휴일(추석)", isSubstitute: true },
    { month: 10, day: 9, name: "한글날", isSubstitute: false },
    { month: 12, day: 25, name: "기독탄신일", isSubstitute: false },
  ],
};
