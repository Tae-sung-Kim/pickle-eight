import type { CalendarYmdType } from '@pickle-eight/core/shared/types/calendar.type';
import Link from 'next/link';
import { CollapsibleComponent } from '@/components/common/collapsible.component';
import { FaqComponent } from '@/components/common/faq.component';
import { NO_SON_DAYS_MOVING } from '@/features/no-son-days/constants/no-son-days-moving.constant';
import {
  NO_SON_DAYS_HUB_PATH,
  NO_SON_DAYS_RULE_GUIDE_ID,
} from '@/features/no-son-days/constants/no-son-days-route.constant';
import { NoSonDaysBottomNoticeComponent } from '@/features/no-son-days/shared/components/bottom-notice.component';
import { NoSonDaysMovingUpcomingListComponent } from './upcoming-list.component';

type NoSonDaysMovingPropsType = Readonly<{
  serverToday: CalendarYmdType;
}>;

const M = NO_SON_DAYS_MOVING;

export function NoSonDaysMovingComponent({
  serverToday,
}: NoSonDaysMovingPropsType) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <NoSonDaysMovingUpcomingListComponent serverToday={serverToday} />
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        {M.schedule}
      </p>

      <section className="mt-10 max-w-2xl">
        <CollapsibleComponent heading={M.guide.heading} level={2}>
          <p className="mt-3 text-base leading-7 text-foreground">
            {M.guide.body}
          </p>
        </CollapsibleComponent>
        <Link
          href={`${NO_SON_DAYS_HUB_PATH}#${NO_SON_DAYS_RULE_GUIDE_ID}`}
          className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {M.view.guideLink}
        </Link>
      </section>

      <div className="mt-10 max-w-2xl">
        <FaqComponent items={M.faq.items} />
      </div>

      <NoSonDaysBottomNoticeComponent />
    </div>
  );
}
