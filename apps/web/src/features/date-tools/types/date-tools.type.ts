import type {
  CalendarYmdType,
  LunarDateType,
} from '@pickle-eight/core/shared/types/calendar.type';

export type DateToolsAgeErrorType =
  | 'empty'
  | 'invalid-date'
  | 'future-birth'
  | 'base-before-birth';

export type DateToolsAgeResultType =
  | Readonly<{ ok: true; manAge: number; yearAge: number }>
  | Readonly<{ ok: false; error: DateToolsAgeErrorType }>;

export type DateToolsSolarToLunarErrorType =
  | 'empty'
  | 'invalid-date'
  | 'out-of-table';

export type DateToolsSolarToLunarResultType =
  | Readonly<{ ok: true; lunar: LunarDateType }>
  | Readonly<{ ok: false; error: DateToolsSolarToLunarErrorType }>;

export type DateToolsLunarToSolarErrorType =
  | 'empty'
  | 'invalid-date'
  | 'out-of-table'
  | 'lunar-no-leap'
  | 'lunar-invalid-day';

export type DateToolsLunarToSolarResultType =
  | Readonly<{ ok: true; solar: CalendarYmdType }>
  | Readonly<{ ok: false; error: DateToolsLunarToSolarErrorType }>;

export type DateToolsDirectionType = 'solar-to-lunar' | 'lunar-to-solar';

export type DateToolsDiffErrorType = 'empty' | 'invalid-date' | 'out-of-range';

export type DateToolsDiffResultType =
  | Readonly<{ ok: true; days: number }>
  | Readonly<{ ok: false; error: DateToolsDiffErrorType }>;

export type DateToolsShiftErrorType =
  | 'empty'
  | 'invalid-date'
  | 'out-of-range'
  | 'invalid-days'
  | 'result-out-of-range';

export type DateToolsShiftResultType =
  | Readonly<{ ok: true; dateKey: string; weekdayIndex: number }>
  | Readonly<{ ok: false; error: DateToolsShiftErrorType }>;

export type DateToolsShiftDirectionType = 'after' | 'before';
