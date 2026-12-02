import type { MealKeyType } from '@pickle-eight/core/meal/types/meal.type';
import { type JSX, useId } from 'react';
import {
  DAILY_LUCK_MEAL_PATH,
  DAILY_LUCK_TEXTS,
} from '../../constants/daily-luck.constant';
import { DailyLuckBlockTitleComponent } from './block-title.component';
import { DailyLuckLinkComponent } from './link.component';

type DailyLuckMealBlockPropsType = Readonly<{
  isLoading: boolean;
  /** 날짜 키 계산 전이면 null */
  mealKey: MealKeyType | null;
  /** 후보가 없으면 null. 블록 제목과 안내를 숨기고 버튼만 남긴다 */
  mealNames: readonly string[];
}>;

export function DailyLuckMealBlockComponent({
  isLoading,
  mealKey,
  mealNames,
}: DailyLuckMealBlockPropsType): JSX.Element {
  const titleId = useId();
  const texts = DAILY_LUCK_TEXTS.meal;

  const [primary, ...alternatives] = mealNames;

  if (!isLoading && !primary) {
    return (
      <div className="border-t border-border pt-6">
        <DailyLuckLinkComponent
          href={DAILY_LUCK_MEAL_PATH}
          label={texts.link}
          handoff={mealKey ? { key: mealKey } : null}
        />
      </div>
    );
  }

  return (
    <section
      aria-labelledby={titleId}
      className="min-w-0 space-y-3 border-t border-border pt-6"
    >
      <DailyLuckBlockTitleComponent
        id={titleId}
        icon="Utensils"
        title={texts.titles[mealKey ?? 'lunch']}
      />
      {isLoading ? (
        <div
          aria-hidden="true"
          className="h-14 animate-pulse rounded-md bg-muted motion-reduce:animate-none"
        />
      ) : (
        <>
          <p className="text-lg leading-snug font-semibold break-keep text-foreground">
            <span className="mr-2 text-sm font-medium text-muted-foreground">
              {texts.primary}
            </span>
            {primary}
          </p>
          {alternatives.length > 0 ? (
            <p className="text-base leading-snug break-keep text-foreground">
              <span className="mr-2 text-sm text-muted-foreground">
                {texts.alternative}
              </span>
              {alternatives.join(texts.separator)}
            </p>
          ) : null}
          <p className="text-sm leading-6 break-keep text-muted-foreground">
            {texts.note}
          </p>
          <DailyLuckLinkComponent
            href={DAILY_LUCK_MEAL_PATH}
            label={texts.link}
            handoff={mealKey ? { key: mealKey } : null}
          />
        </>
      )}
    </section>
  );
}
