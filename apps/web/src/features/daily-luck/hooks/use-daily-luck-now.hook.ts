import type { MealKeyType } from '@pickle-eight/core/meal/types/meal.type';
import { getKoreaDateKey } from '@pickle-eight/core/shared/lib/date';
import { useEffect, useState } from 'react';
import { getDailyLuckMealSlot } from '../utils/daily-luck.util';

/** 다시 확인하는 간격(1분). 자정이나 끼니 경계가 지나면 화면이 따라 바뀐다 */
const REFRESH_INTERVAL_MS = 60_000;

export type DailyLuckNowType = Readonly<{
  dateKey: string;
  meal: MealKeyType;
}>;

/**
 * 한국 시간 기준 날짜 키와 끼니. 마운트 전에는 null(hydration 차이 방지).
 * 1분 간격과 탭이 다시 보일 때 다시 계산하고, 값이 같으면 state를 바꾸지 않는다.
 */
export function useDailyLuckNow(): DailyLuckNowType | null {
  const [now, setNow] = useState<DailyLuckNowType | null>(null);

  useEffect(() => {
    function refresh(): void {
      const date = new Date();
      const next = {
        dateKey: getKoreaDateKey(date),
        meal: getDailyLuckMealSlot(date),
      };
      setNow((prev) =>
        prev && prev.dateKey === next.dateKey && prev.meal === next.meal
          ? prev
          : next
      );
    }
    function handleVisibilityChange(): void {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    }

    refresh();
    const intervalId = window.setInterval(refresh, REFRESH_INTERVAL_MS);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return now;
}
