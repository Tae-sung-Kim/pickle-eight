import type { JSX } from 'react';
import { DATE_TOOLS_AGE } from '@/features/date-tools/constants/date-tools-copy.constant';
import type { DateToolsAgeResultType } from '@/features/date-tools/types/date-tools.type';

type DateToolsAgeResultPropsType = Readonly<{
  /** null이면 아직 제출 전 */
  result: DateToolsAgeResultType | null;
  baseKey: string;
}>;

const V = DATE_TOOLS_AGE.view;

export function DateToolsAgeResultComponent({
  result,
  baseKey,
}: DateToolsAgeResultPropsType): JSX.Element {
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
          {DATE_TOOLS_AGE.errors[result.error]}
        </p>
      )}
      {result?.ok === true && (
        <>
          <p className="text-sm text-muted-foreground">{V.manAgeLabel}</p>
          <p className="mt-1 text-5xl font-bold text-menu-no-son-days">
            {result.manAge}
            {V.manAgeUnit}
          </p>
          <p className="mt-3 text-sm text-foreground">
            {V.resultSummary(baseKey, result.manAge)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {V.yearAgeText(result.yearAge)}
          </p>
        </>
      )}
    </div>
  );
}
