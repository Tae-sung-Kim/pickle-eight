import { getWeekdayIndex } from '@pickle-eight/core/shared/lib/date';
import type { JSX } from 'react';
import { DATE_TOOLS_LUNAR } from '@/features/date-tools/constants/date-tools-copy.constant';
import type {
  DateToolsLunarToSolarResultType,
  DateToolsSolarToLunarResultType,
} from '@/features/date-tools/types/date-tools.type';

type ResultType =
  | DateToolsSolarToLunarResultType
  | DateToolsLunarToSolarResultType;

type DateToolsLunarResultPropsType = Readonly<{
  /** null이면 아직 제출 전 */
  result: ResultType | null;
}>;

const V = DATE_TOOLS_LUNAR.view;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

function resultText(result: ResultType): string | null {
  if (!result.ok) return null;
  if ('lunar' in result) {
    const { year, month, day, isLeapMonth } = result.lunar;
    return V.lunarResult(year, month, day, isLeapMonth);
  }
  const { year, month, day } = result.solar;
  return V.solarResult(
    year,
    month,
    day,
    WEEKDAYS[getWeekdayIndex(result.solar)]
  );
}

export function DateToolsLunarResultComponent({
  result,
}: DateToolsLunarResultPropsType): JSX.Element {
  const text = result ? resultText(result) : null;
  return (
    <div
      aria-live="polite"
      className="mt-6 rounded-lg border border-border bg-card p-5 text-center"
    >
      {result === null && (
        <p className="text-sm text-muted-foreground">{V.idle}</p>
      )}
      {result?.ok === false && (
        <p className="text-sm text-destructive">
          {DATE_TOOLS_LUNAR.errors[result.error]}
        </p>
      )}
      {text && (
        <p className="text-2xl font-bold text-menu-no-son-days">{text}</p>
      )}
    </div>
  );
}
