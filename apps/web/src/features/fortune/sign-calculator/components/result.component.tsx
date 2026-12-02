import {
  FORTUNE_CALCULATOR,
  FORTUNE_CALCULATOR_COMMON,
} from '@pickle-eight/core/fortune/constants/fortune-calculator.constant';
import {
  FORTUNE_BIRTH_ERROR_MESSAGES,
  FORTUNE_SEOLLAL_TEMPLATE,
  FORTUNE_TIME_UNKNOWN_NOTICE,
} from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import { FORTUNE_STAR_SIGNS } from '@pickle-eight/core/fortune/constants/fortune-star-sign.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import type { FortuneCalculatorResultType } from '@pickle-eight/core/fortune/types/fortune.type';
import type { JSX } from 'react';
import { ScreenHandoffLinkComponent } from '@/components/common/screen-handoff-link.component';
import { FortuneCompatibilityLinkComponent } from '@/features/fortune/shared/components/compatibility-link.component';

export type FortuneSignCalculatorKindType = keyof typeof FORTUNE_CALCULATOR;

const NAMES: Readonly<
  Record<FortuneSignCalculatorKindType, Readonly<Record<string, string>>>
> = {
  tti: Object.fromEntries(FORTUNE_ZODIAC.map((z) => [z.key, z.name])),
  'star-sign': Object.fromEntries(
    FORTUNE_STAR_SIGNS.map((s) => [s.key, s.name])
  ),
};

const FORTUNE_HREF: Readonly<Record<FortuneSignCalculatorKindType, string>> = {
  tti: FORTUNE_ROUTES.tti,
  'star-sign': FORTUNE_ROUTES.starSign,
};

type FortuneSignCalculatorResultPropsType = Readonly<{
  kind: FortuneSignCalculatorKindType;
  /** null이면 아직 제출 전 */
  result: FortuneCalculatorResultType<string> | null;
  /** 경계일에 시각 모름을 고른 상태 */
  isTimeUnknown: boolean;
  /** 제출한 생일이 1~2월(띠 key와 함께 넘긴다). 날짜 자체는 넘기지 않는다 */
  isEarlyYear: boolean;
}>;

/** 결과 줄과 결과 링크. 경계일에 시각을 기다리는 동안은 비어 있다(시각 폼은 부모가 그린다) */
export function FortuneSignCalculatorResultComponent({
  kind,
  result,
  isTimeUnknown,
  isEarlyYear,
}: FortuneSignCalculatorResultPropsType): JSX.Element {
  const view = FORTUNE_CALCULATOR[kind].view;
  const names = NAMES[kind];
  const isDone =
    result?.ok === true && (result.kind === 'single' || isTimeUnknown);
  // 시각 모름(후보 2개)은 어느 쪽인지 추측하지 않는다
  const handoff =
    result?.ok === true && result.kind === 'single'
      ? { key: result.key, isEarlyYear: kind === 'tti' && isEarlyYear }
      : null;

  return (
    <div>
      <div
        aria-live="polite"
        className="mt-6 rounded-lg border border-border bg-card p-5 text-center empty:hidden"
      >
        {result === null && (
          <p className="text-sm text-muted-foreground">{view.idle}</p>
        )}
        {result?.ok === false && (
          <p className="text-sm text-destructive">
            {FORTUNE_BIRTH_ERROR_MESSAGES[result.error]}
          </p>
        )}
        {result?.ok === true && result.kind === 'single' && (
          <>
            <p className="text-xl font-bold break-keep text-menu-no-son-days">
              {view.found(names[result.key])}
            </p>
            {result.seollalKey && result.seollalKey !== result.key && (
              <p className="mt-2 text-sm break-keep text-muted-foreground">
                {FORTUNE_SEOLLAL_TEMPLATE.replace(
                  '{띠}',
                  names[result.seollalKey]
                )}
              </p>
            )}
          </>
        )}
        {result?.ok === true &&
          result.kind === 'need-time' &&
          isTimeUnknown && (
            <>
              <p className="text-xl font-bold break-keep text-menu-no-son-days">
                {FORTUNE_CALCULATOR_COMMON.bothText(
                  names[result.before],
                  names[result.after]
                )}
              </p>
              <p className="mt-2 text-sm break-keep text-muted-foreground">
                {FORTUNE_TIME_UNKNOWN_NOTICE}
              </p>
            </>
          )}
      </div>
      {isDone && (
        <div className="mt-4 space-y-1">
          <ScreenHandoffLinkComponent
            href={FORTUNE_HREF[kind]}
            handoff={handoff}
            className="inline-flex min-h-11 items-center rounded-sm text-base font-medium break-keep text-primary underline underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            {view.fortuneLinkLabel}
          </ScreenHandoffLinkComponent>
          <FortuneCompatibilityLinkComponent target={kind} handoff={handoff} />
        </div>
      )}
    </div>
  );
}
