'use client';

import { FORTUNE_KST_LABEL } from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { CalendarDays } from 'lucide-react';
import { type JSX, useEffect, useMemo, useState } from 'react';
import { useFortuneConsent } from '@/features/fortune/hooks/use-fortune-consent.hook';
import { readTarotDailyCard } from '@/features/tarot/services/tarot-daily-storage.service';
import type { TarotDrawnCardType } from '@/features/tarot/types/tarot.type';
import {
  DAILY_LUCK_NOTICE,
  DAILY_LUCK_TEXTS,
} from '../../constants/daily-luck.constant';
import { useDailyLuckNow } from '../../hooks/use-daily-luck-now.hook';
import type {
  DailyLuckSelectionType,
  DailyLuckShareBodyType,
} from '../../types/daily-luck.type';
import {
  buildDailyLuckFortune,
  buildDailyLuckTarot,
  formatDailyLuckDate,
  getDailyLuckNoSon,
  pickDailyLuckMeals,
} from '../../utils/daily-luck.util';
import { DailyLuckFortuneBlockComponent } from './fortune-block.component';
import { DailyLuckMealBlockComponent } from './meal-block.component';
import { DailyLuckCardShareComponent } from './share.component';
import { DailyLuckTarotBlockComponent } from './tarot-block.component';

/**
 * 오늘의 운빨 카드 root. 날짜 키 하나로 모든 블록 값을 렌더링 중에 계산한다.
 * 상태는 운세 선택값(저장 안 함)과 복원한 타로 카드뿐이다. 타로는 읽기만 하고 쓰지 않는다.
 */
export function DailyLuckCardComponent(): JSX.Element {
  const now = useDailyLuckNow();
  const dateKey = now?.dateKey ?? null;
  const { status } = useFortuneConsent();
  const [selection, setSelection] = useState<DailyLuckSelectionType | null>(
    null
  );
  // undefined = 아직 저장소를 읽기 전
  const [drawn, setDrawn] = useState<TarotDrawnCardType | null | undefined>(
    undefined
  );

  useEffect(() => {
    setDrawn(dateKey ? readTarotDailyCard(dateKey) : undefined);
  }, [dateKey]);

  const tarot = useMemo(
    () => (drawn ? buildDailyLuckTarot(drawn) : null),
    [drawn]
  );
  const noSon = useMemo(
    () => (dateKey ? getDailyLuckNoSon(dateKey) : null),
    [dateKey]
  );
  const mealNames = useMemo(
    () =>
      now ? pickDailyLuckMeals(now.dateKey, now.meal).map((m) => m.name) : [],
    [now]
  );
  const fortune = useMemo(
    () =>
      dateKey && selection ? buildDailyLuckFortune(selection, dateKey) : null,
    [dateKey, selection]
  );

  // 운세 칸은 선택하고 동의한 뒤에만 이미지에 넣는다
  const shareBody: DailyLuckShareBodyType | null =
    dateKey && tarot
      ? {
          dateKey,
          tarot,
          fortune: status === 'granted' ? fortune : null,
          isNoSonDay: noSon ? noSon.isNoSonDay : null,
          mealKey: now?.meal ?? 'lunch',
          mealNames,
        }
      : null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-6 rounded-panel border border-border bg-card p-5 sm:p-8">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm leading-6 font-medium text-foreground tabular-nums">
          {dateKey ? (
            <>
              <span>
                {formatDailyLuckDate(dateKey)} ({FORTUNE_KST_LABEL})
              </span>
              {noSon ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-5 shrink-0 text-menu-lucky"
                  />
                  {noSon.isNoSonDay
                    ? DAILY_LUCK_TEXTS.noSon.yes
                    : DAILY_LUCK_TEXTS.noSon.no}
                  {` · ${DAILY_LUCK_TEXTS.noSon.lunar} ${noSon.lunar.isLeapMonth ? '윤' : ''}${noSon.lunar.month}월 ${noSon.lunar.day}일`}
                </span>
              ) : null}
            </>
          ) : (
            <span
              aria-hidden="true"
              className="h-6 w-48 animate-pulse rounded-md bg-muted motion-reduce:animate-none"
            />
          )}
        </p>
        <DailyLuckTarotBlockComponent
          isLoading={drawn === undefined}
          tarot={tarot}
        />
        <DailyLuckFortuneBlockComponent
          selection={selection}
          onSelect={setSelection}
          fortune={fortune}
        />
        <DailyLuckMealBlockComponent
          isLoading={!dateKey}
          mealKey={now?.meal ?? null}
          mealNames={mealNames}
        />
        <p className="border-t border-border pt-4 text-sm leading-6 break-keep text-muted-foreground">
          {DAILY_LUCK_NOTICE}
        </p>
      </div>
      {drawn === undefined ? null : (
        <DailyLuckCardShareComponent body={shareBody} />
      )}
    </div>
  );
}
