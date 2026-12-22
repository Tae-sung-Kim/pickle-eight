export type CalendarHolidayType = {
  readonly month: number;
  readonly day: number;
  /** 특일 API dateName 그대로 */
  readonly name: string;
  /** dateName에 "대체"가 들어 있으면 true */
  readonly isSubstitute: boolean;
};
