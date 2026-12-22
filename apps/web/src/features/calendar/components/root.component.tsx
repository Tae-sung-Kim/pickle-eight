import { CALENDAR_YEARS } from '@pickle-eight/core/fortune/constants/calendar-year.constant';
import type { CalendarYearType } from '@pickle-eight/core/fortune/utils/fortune-year-calendar.util';
import Link from 'next/link';
import { CalendarHolidayTableComponent } from '@/features/calendar/components/calendar-holiday-table.component';
import { CALENDAR_HOLIDAY_TABLE } from '@/features/calendar/constants/calendar-holiday-table.constant';
import { CALENDAR_VIEW } from '@/features/calendar/constants/calendar-view.constant';
import {
  buildCalendarFaq,
  formatClock,
  formatMonthDay,
  getCalendarYearPath,
  ipchunText,
  seollalText,
} from '@/features/calendar/utils/calendar-view.util';
import { cn } from '@/lib/utils';

const H2 = 'mb-3 text-xl font-bold leading-snug';
const LINK = 'font-medium text-primary underline-offset-4 hover:underline';

export function CalendarYearComponent({
  data,
}: Readonly<{ data: CalendarYearType }>) {
  const v = CALENDAR_VIEW;
  const faqs = buildCalendarFaq(data);
  return (
    <div className="mx-auto w-full max-w-5xl space-y-10">
      <section>
        <h2 className={H2}>{v.dates.heading}</h2>
        <ul className="space-y-1 leading-relaxed">
          <li>설날: {seollalText(data)}</li>
          <li>입춘: {ipchunText(data)}</li>
        </ul>
        <p className="mt-2 text-sm text-muted-foreground">
          {v.dates[data.ipchunVsSeollal]}
        </p>
      </section>

      <CalendarHolidayTableComponent
        year={data.year}
        rows={CALENDAR_HOLIDAY_TABLE[data.year]}
      />

      <section>
        <h2 className={H2}>{v.leap.heading}</h2>
        <p className="leading-relaxed">
          {data.leapMonth
            ? v.leap.has(data.year, data.leapMonth)
            : v.leap.none(data.year)}{' '}
          {!data.leapMonth &&
            (data.nextLeap ? (
              <>
                {v.leap.next(data.nextLeap.year, data.nextLeap.month)}{' '}
                <Link
                  href={getCalendarYearPath(data.nextLeap.year)}
                  className={LINK}
                >
                  {data.nextLeap.year}년 보기
                </Link>
              </>
            ) : (
              v.leap.outOfRange
            ))}
        </p>
      </section>

      <section>
        <h2 className={H2}>{v.terms.heading}</h2>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <caption className="sr-only">{v.terms.caption(data.year)}</caption>
            <thead className="bg-menu-no-son-days/10 text-left">
              <tr>
                <th scope="col" className="px-3 py-2">
                  {v.terms.colName}
                </th>
                <th scope="col" className="px-3 py-2">
                  {v.terms.colDate}
                </th>
                <th scope="col" className="px-3 py-2">
                  {v.terms.colTime}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.terms.map((t) => (
                <tr key={t.name} className="border-t border-border">
                  <th scope="row" className="px-3 py-2 text-left font-medium">
                    {t.name}
                  </th>
                  <td className="px-3 py-2">{formatMonthDay(t)}</td>
                  <td className="px-3 py-2">{formatClock(t)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className={H2}>{v.yearLinks.heading}</h2>
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {CALENDAR_YEARS.map((y) => (
            <li key={y}>
              {y === data.year ? (
                <span
                  aria-current="page"
                  className="flex h-11 items-center justify-center rounded-lg border border-menu-no-son-days bg-menu-no-son-days/10 text-sm font-bold"
                >
                  {y}
                </span>
              ) : (
                <Link
                  href={getCalendarYearPath(y)}
                  aria-label={v.title(y)}
                  className={cn(
                    'flex h-11 items-center justify-center rounded-lg border border-border bg-card text-sm',
                    'transition-colors hover:bg-menu-no-son-days/10'
                  )}
                >
                  {y}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm">
          <Link href="/lunar-converter" className={LINK}>
            {v.links.lunar}
          </Link>
          <Link href="/no-son-days" className={cn(LINK, 'ml-4')}>
            {v.links.noSon}
          </Link>
        </p>
      </section>

      <section>
        <h2 className={H2}>{v.faqHeading}</h2>
        <dl className="space-y-3">
          {faqs.map((f) => (
            <div key={f.question}>
              <dt className="font-semibold">{f.question}</dt>
              <dd className="text-muted-foreground">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
