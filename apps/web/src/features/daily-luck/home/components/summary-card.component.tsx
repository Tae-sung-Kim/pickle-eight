'use client';

import { FORTUNE_KST_LABEL } from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import Link from 'next/link';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { HOME_DAILY_LUCK_LINK } from '@/constants/home.constant';
import { NO_SON_DAYS_HUB_PATH } from '@/features/no-son-days/constants/no-son-days-route.constant';
import { NO_SON_DAYS_VIEW } from '@/features/no-son-days/constants/no-son-days-view.constant';
import {
  DAILY_LUCK_PATH,
  DAILY_LUCK_TEXTS,
} from '../../constants/daily-luck.constant';
import { useDailyLuckNow } from '../../hooks/use-daily-luck-now.hook';
import {
  formatDailyLuckDate,
  getDailyLuckNoSon,
  getDailyLuckUpcomingNoSon,
  pickDailyLuckMeals,
} from '../../utils/daily-luck.util';

const BUTTONS = [
  HOME_DAILY_LUCK_LINK.tarotButton,
  HOME_DAILY_LUCK_LINK.fortuneButton,
  HOME_DAILY_LUCK_LINK.allButton,
] as const;

/**
 * 홈 요약 카드. 날짜, 손 없는 날 여부, 점심 메뉴 후보만 보여 준다(입력·동의·타로 복원·공유 없음).
 * 값 칸은 높이를 고정해 날짜 키가 계산되기 전후로 레이아웃이 흔들리지 않는다.
 */
export function DailyLuckHomeSummaryComponent(): JSX.Element {
  const now = useDailyLuckNow();
  const dateKey = now?.dateKey ?? null;
  const noSon = dateKey ? getDailyLuckNoSon(dateKey) : null;
  const meals = now ? pickDailyLuckMeals(now.dateKey, now.meal) : [];
  const upcoming = dateKey ? getDailyLuckUpcomingNoSon(dateKey) : null;

  return (
    <section
      aria-labelledby="home-daily-luck-title"
      className="mt-6 max-w-4xl space-y-3 rounded-panel border border-border bg-card p-4 sm:p-5"
    >
      <div className="space-y-0.5">
        <h2 id="home-daily-luck-title" className="text-lg font-extrabold">
          {HOME_DAILY_LUCK_LINK.label}
        </h2>
        <p className="text-sm text-muted-foreground">
          {HOME_DAILY_LUCK_LINK.description}
        </p>
      </div>
      <div className="min-h-28 space-y-1 sm:min-h-20 text-sm leading-6 tabular-nums">
        {dateKey ? (
          <>
            <p className="font-medium text-foreground">
              {formatDailyLuckDate(dateKey)} ({FORTUNE_KST_LABEL})
              {noSon
                ? ` · ${noSon.isNoSonDay ? DAILY_LUCK_TEXTS.noSon.yes : DAILY_LUCK_TEXTS.noSon.no}`
                : null}
            </p>
            {now && meals.length > 0 ? (
              <p className="break-keep text-foreground">
                <span className="text-menu-lucky">
                  {`${DAILY_LUCK_TEXTS.meal.titles[now.meal]} ${DAILY_LUCK_TEXTS.meal.candidates}`}
                </span>
                {': '}
                {meals.map((m) => m.name).join(DAILY_LUCK_TEXTS.meal.separator)}
              </p>
            ) : null}
            {upcoming ? (
              <p className="break-keep text-foreground">
                <span className="text-menu-lucky">
                  {upcoming.days.length > 0
                    ? NO_SON_DAYS_VIEW.home.upcoming
                    : NO_SON_DAYS_VIEW.next.heading}
                </span>
                {': '}
                {(upcoming.days.length > 0
                  ? upcoming.days
                  : upcoming.next
                    ? [upcoming.next]
                    : []
                )
                  .map((day) =>
                    NO_SON_DAYS_VIEW.home.date(
                      day.solar.month,
                      day.solar.day,
                      NO_SON_DAYS_VIEW.weekdays[day.weekday]
                    )
                  )
                  .join(NO_SON_DAYS_VIEW.home.separator)}
              </p>
            ) : null}
          </>
        ) : (
          <div
            aria-hidden="true"
            className="h-28 sm:h-20 animate-pulse rounded-md bg-muted motion-reduce:animate-none"
          />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {BUTTONS.map((label) => (
          <Button
            key={label}
            asChild
            variant="outline"
            className="min-h-11 w-full sm:w-auto"
          >
            <Link href={DAILY_LUCK_PATH}>{label}</Link>
          </Button>
        ))}
        <Button asChild variant="outline" className="min-h-11 w-full sm:w-auto">
          <Link href={NO_SON_DAYS_HUB_PATH}>
            {NO_SON_DAYS_VIEW.home.calendarButton}
          </Link>
        </Button>
      </div>
    </section>
  );
}
