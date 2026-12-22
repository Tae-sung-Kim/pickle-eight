import { CALENDAR_PATH } from '@pickle-eight/core/fortune/constants/calendar-year.constant';
import type { CalendarYearType } from '@pickle-eight/core/fortune/utils/fortune-year-calendar.util';
import { getWeekdayIndex } from '@pickle-eight/core/shared/lib/date';
import { canonicalUrl, SITE_NAME } from '@/lib/seo';
import { CALENDAR_HOLIDAY_TABLE } from '../constants/calendar-holiday-table.constant';
import { CALENDAR_VIEW } from '../constants/calendar-view.constant';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export const getCalendarYearPath = (year: number) => `${CALENDAR_PATH}/${year}`;

export const formatMonthDay = (t: { month: number; day: number }) =>
  `${t.month}월 ${t.day}일`;

export const formatClock = (t: { hour: number; minute: number }) =>
  `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`;

const seollalText = (c: CalendarYearType) =>
  `${formatMonthDay(c.seollal)}(${WEEKDAYS[getWeekdayIndex(c.seollal)]})`;

const ipchunText = (c: CalendarYearType) =>
  `${formatMonthDay(c.ipchun)} ${formatClock(c.ipchun)}`;

export const hasHolidayTable = (year: number) =>
  (CALENDAR_HOLIDAY_TABLE[year]?.length ?? 0) > 0;

/** 날짜 기준 개수. 같은 날 겹친 행(예: 2028-10-03 개천절·추석)은 하루로 센다 */
export function countHolidays(
  rows: readonly { month: number; day: number; isSubstitute: boolean }[]
): { total: number; holidays: number; substitutes: number } {
  const days = new Set(rows.map((r) => `${r.month}-${r.day}`));
  const substitutes = new Set(
    rows.filter((r) => r.isSubstitute).map((r) => `${r.month}-${r.day}`)
  ).size;
  return { total: days.size, holidays: days.size - substitutes, substitutes };
}

export const holidayWeekday = (
  year: number,
  h: { month: number; day: number }
) => WEEKDAYS[getWeekdayIndex({ year, ...h })];

export function buildCalendarSeo(c: CalendarYearType) {
  const y = c.year;
  const leap = c.leapMonth ? `윤${c.leapMonth}월 있음` : '윤달 없음';
  const hasHoliday = hasHolidayTable(y);
  return {
    title: `${y} 설날 언제? 입춘·윤달 날짜`,
    description: `${y}년 설날은 ${seollalText(c)}, 입춘은 ${ipchunText(c)}입니다. ${y}년 ${leap}. ${hasHoliday ? '공휴일·대체공휴일 날짜와 24절기도 확인하세요.' : '24절기 날짜와 시각도 확인하세요.'}`,
    pathname: getCalendarYearPath(y),
    keywords: [
      `${y} 설날`,
      `${y} 설날 언제`,
      `${y} 입춘`,
      `${y} 윤달`,
      ...(hasHoliday ? [`${y} 공휴일`, `${y} 대체공휴일`] : []),
    ],
    ogAlt: `${y}년 설날·입춘·윤달`,
  };
}

export function buildCalendarFaq(c: CalendarYearType) {
  return [
    {
      question: `${c.year}년 설날은 언제인가요?`,
      answer: `${c.year}년 설날은 ${seollalText(c)}입니다.`,
    },
    {
      question: `${c.year}년 입춘은 몇 월 며칠 몇 시인가요?`,
      answer: `${c.year}년 입춘은 ${ipchunText(c)}(한국 표준시)입니다.`,
    },
  ];
}

export function buildCalendarBreadcrumb(year: number) {
  return [
    { name: SITE_NAME, item: canonicalUrl('/') },
    {
      name: CALENDAR_VIEW.breadcrumbName(year),
      item: canonicalUrl(getCalendarYearPath(year)),
    },
  ];
}

export { ipchunText, seollalText };
