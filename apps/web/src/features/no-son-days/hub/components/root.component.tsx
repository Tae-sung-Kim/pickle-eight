import type { CalendarYmdType } from '@pickle-eight/core/shared/types/calendar.type';
import Link from 'next/link';
import { NO_SON_DAYS_MOVING } from '@/features/no-son-days/constants/no-son-days-moving.constant';
import { NO_SON_DAYS_MOVING_PATH } from '@/features/no-son-days/constants/no-son-days-route.constant';
import { NoSonDaysBottomNoticeComponent } from '@/features/no-son-days/shared/components/bottom-notice.component';
import { NoSonDaysRuleGuideComponent } from '@/features/no-son-days/shared/components/rule-guide.component';
import { NoSonDaysYearLinksComponent } from '@/features/no-son-days/shared/components/year-links.component';
import { NoSonDaysHubTodayCalendarComponent } from './today-calendar.component';

type NoSonDaysHubPropsType = Readonly<{
  serverToday: CalendarYmdType;
}>;

export function NoSonDaysHubComponent({ serverToday }: NoSonDaysHubPropsType) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <NoSonDaysHubTodayCalendarComponent serverToday={serverToday} />
      <NoSonDaysYearLinksComponent />
      <div className="mt-4">
        <Link
          href={NO_SON_DAYS_MOVING_PATH}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {NO_SON_DAYS_MOVING.view.link}
        </Link>
      </div>
      <NoSonDaysRuleGuideComponent />
      <NoSonDaysBottomNoticeComponent />
    </div>
  );
}
