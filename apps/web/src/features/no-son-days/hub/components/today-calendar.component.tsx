'use client';

import { toDateKey } from '@pickle-eight/core/shared/lib/date';
import type { CalendarYmdType } from '@pickle-eight/core/shared/types/calendar.type';
import { useEffect, useState } from 'react';
import { NoSonDaysCalendarComponent } from '@/features/no-son-days/shared/components/calendar.component';
import { useKoreaToday } from '@/features/no-son-days/shared/hooks/use-korea-today.hook';
import {
  getNoSonInitialMonth,
  getNoSonTodayStatus,
  parseNoSonDateParam,
} from '@/features/no-son-days/utils/no-son-days.util';
import { NoSonDaysHubTodayStatusComponent } from './today-status.component';

type NoSonDaysHubTodayCalendarPropsType = Readonly<{
  serverToday: CalendarYmdType;
}>;

export function NoSonDaysHubTodayCalendarComponent({
  serverToday,
}: NoSonDaysHubTodayCalendarPropsType) {
  const today = useKoreaToday(serverToday);
  const status = getNoSonTodayStatus(today);
  // 서버는 쿼리를 보지 않는다(ISR 유지). 마운트 후에만 읽는다
  const [marked, setMarked] = useState<CalendarYmdType | null>(null);
  useEffect(() => {
    setMarked(
      parseNoSonDateParam(
        new URLSearchParams(window.location.search).get('date')
      )
    );
  }, []);

  return (
    <div className="space-y-8 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8 lg:space-y-0">
      <NoSonDaysHubTodayStatusComponent status={status} />
      <NoSonDaysCalendarComponent
        initialMonth={getNoSonInitialMonth(marked ?? today)}
        todayKey={toDateKey(today)}
        markedKey={marked ? toDateKey(marked) : undefined}
        syncToday
      />
    </div>
  );
}
