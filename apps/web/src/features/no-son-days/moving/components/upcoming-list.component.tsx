'use client';

import { toDateKey } from '@pickle-eight/core/shared/lib/date';
import type { CalendarYmdType } from '@pickle-eight/core/shared/types/calendar.type';
import { NO_SON_DAYS_MOVING } from '@/features/no-son-days/constants/no-son-days-moving.constant';
import { NO_SON_DAYS_VIEW } from '@/features/no-son-days/constants/no-son-days-view.constant';
import { useKoreaToday } from '@/features/no-son-days/shared/hooks/use-korea-today.hook';
import { getUpcomingNoSonDays } from '@/features/no-son-days/utils/no-son-days.util';
import { cn } from '@/lib/utils';

type NoSonDaysMovingUpcomingListPropsType = Readonly<{
  serverToday: CalendarYmdType;
}>;

const VIEW = NO_SON_DAYS_VIEW;

export function NoSonDaysMovingUpcomingListComponent({
  serverToday,
}: NoSonDaysMovingUpcomingListPropsType) {
  const today = useKoreaToday(serverToday);
  const { days, isRangeEnd } = getUpcomingNoSonDays(
    today,
    NO_SON_DAYS_MOVING.listCount
  );
  const todayKey = toDateKey(today);

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xl font-bold leading-snug">
        {NO_SON_DAYS_MOVING.view.listHeading}
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {days.map((day) => {
          const isToday = day.dateKey === todayKey;
          return (
            <li
              key={day.dateKey}
              className={cn(
                'rounded-panel border p-4',
                isToday
                  ? 'border-menu-no-son-days bg-menu-no-son-days/10'
                  : 'border-border bg-card'
              )}
            >
              <p className="flex items-center justify-between gap-2 text-lg font-semibold text-foreground">
                {VIEW.dateLine.solar(
                  day.solar.month,
                  day.solar.day,
                  VIEW.weekdayNames[day.weekday]
                )}
                {isToday && (
                  <span className="rounded-md bg-menu-no-son-days px-2 py-0.5 text-xs font-medium text-card">
                    {VIEW.calendar.legend.today}
                  </span>
                )}
              </p>
              <p className="text-sm text-foreground">
                {VIEW.dateLine.lunar(
                  day.lunar.month,
                  day.lunar.day,
                  day.lunar.isLeapMonth
                )}
              </p>
            </li>
          );
        })}
      </ul>
      {isRangeEnd && (
        <p className="mt-3 text-sm text-muted-foreground">
          {NO_SON_DAYS_MOVING.view.rangeEnd}
        </p>
      )}
    </section>
  );
}
