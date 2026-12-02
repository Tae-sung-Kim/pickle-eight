import {
  MEAL_ALTERNATIVES_LABEL,
  MEAL_PLACEHOLDER_IDLE_TEXT,
  MEAL_PLACEHOLDER_SPINNING_TEXT,
  MEAL_RESULT_NOTICE_TEXT,
} from '@pickle-eight/core/meal/constants/meal-notice.constant';
import type {
  MealMenuType,
  MealWeatherSnapshotType,
} from '@pickle-eight/core/meal/types/meal.type';
import type { JSX } from 'react';
import { useId } from 'react';
import { MealRouletteWeatherNoteComponent } from '@/features/meal/roulette/components/weather-note.component';

export type MealRouletteResultComponentPropsType = Readonly<{
  /** 결과 메뉴. null이면 PC 자리 표시만 그린다 */
  menu: MealMenuType | null;
  categoryLabel: string;
  /** 운세 라벨. 예: '오늘의 점심운' */
  luckLabel: string;
  luckLine: string;
  spinning: boolean;
  /** 뽑은 순간의 날씨. done일 때만 값, 그 밖은 null */
  weather: MealWeatherSnapshotType | null;
  /** 결과 외 다른 후보(최대 2개). 비면 줄을 그리지 않는다 */
  alternatives: readonly MealMenuType[];
}>;

/**
 * MealRouletteResultComponent
 * - 결과 카드(버튼 없음). 결과가 없으면 PC에서만 장식 자리 표시를 그린다.
 */
export function MealRouletteResultComponent({
  menu,
  categoryLabel,
  luckLabel,
  luckLine,
  spinning,
  weather,
  alternatives,
}: MealRouletteResultComponentPropsType): JSX.Element {
  const titleId = useId();

  if (!menu) {
    return (
      <div
        aria-hidden="true"
        className="hidden h-full min-h-40 items-center justify-center rounded-panel border border-dashed border-border px-6 text-center text-sm text-muted-foreground md:flex"
      >
        {spinning ? MEAL_PLACEHOLDER_SPINNING_TEXT : MEAL_PLACEHOLDER_IDLE_TEXT}
      </div>
    );
  }

  return (
    <section
      aria-labelledby={titleId}
      className="space-y-5 rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2
          id={titleId}
          className="break-keep text-3xl font-bold leading-tight text-foreground sm:text-4xl"
        >
          {menu.name}
        </h2>
        <span className="rounded-md border border-menu-meal/40 px-2 py-0.5 text-sm font-medium leading-6 text-menu-meal">
          {categoryLabel}
        </span>
      </div>
      <div className="space-y-1 border-l-4 border-menu-meal pl-4">
        <p className="text-sm font-semibold leading-6 text-menu-meal">
          {luckLabel}
        </p>
        <p className="max-w-[68ch] text-base leading-8 sm:text-lg">
          {luckLine}
        </p>
      </div>
      {alternatives.length > 0 ? (
        <div className="space-y-1 rounded-lg border border-border px-4 py-3">
          <p className="text-sm font-semibold leading-6 text-menu-meal">
            {MEAL_ALTERNATIVES_LABEL}
          </p>
          <p className="break-keep text-lg font-semibold leading-7 text-foreground">
            {alternatives.map((m) => m.name).join(' · ')}
          </p>
        </div>
      ) : null}
      {weather ? <MealRouletteWeatherNoteComponent weather={weather} /> : null}
      <p className="border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
        {MEAL_RESULT_NOTICE_TEXT}
      </p>
    </section>
  );
}
