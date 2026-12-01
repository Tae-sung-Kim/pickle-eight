import Link from 'next/link';
import { NO_SON_DAYS_MOVING } from '@/features/no-son-days/constants/no-son-days-moving.constant';
import {
  NO_SON_DAYS_HUB_PATH,
  NO_SON_DAYS_RULE_GUIDE_ID,
} from '@/features/no-son-days/constants/no-son-days-route.constant';
import { NoSonDaysBottomNoticeComponent } from '@/features/no-son-days/shared/components/bottom-notice.component';
import type { CalendarYmdType } from '@/types/calendar.type';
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
        <h2 className="text-xl font-bold leading-snug">{M.guide.heading}</h2>
        <p className="mt-3 text-base leading-7 text-foreground">
          {M.guide.body}
        </p>
        <Link
          href={`${NO_SON_DAYS_HUB_PATH}#${NO_SON_DAYS_RULE_GUIDE_ID}`}
          className="mt-2 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {M.view.guideLink}
        </Link>
      </section>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-xl font-bold leading-snug">{M.faq.heading}</h2>
        {M.faq.items.map((item) => (
          <div key={item.question} className="mt-4">
            <h3 className="text-base font-semibold leading-snug">
              {item.question}
            </h3>
            <p className="mt-2 text-base leading-7 text-foreground">
              {item.answer}
            </p>
          </div>
        ))}
      </section>

      <NoSonDaysBottomNoticeComponent />
    </div>
  );
}
