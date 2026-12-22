import {
  CALENDAR_HOLIDAY_NOTICES,
  CALENDAR_VIEW,
} from '@/features/calendar/constants/calendar-view.constant';
import type { CalendarHolidayType } from '@/features/calendar/types/calendar-holiday.type';
import {
  countHolidays,
  formatMonthDay,
  holidayWeekday,
} from '@/features/calendar/utils/calendar-view.util';

function HolidaySummary({
  rows,
}: Readonly<{ rows: readonly CalendarHolidayType[] }>) {
  const h = CALENDAR_VIEW.holidays;
  const c = countHolidays(rows);
  const items = [
    [h.summaryTotal, c.total],
    [h.summaryHoliday, c.holidays],
    [h.summarySubstitute, c.substitutes],
  ] as const;
  return (
    <div className="mb-3">
      <dl className="grid grid-cols-3 gap-2">
        {items.map(([label, n]) => (
          <div
            key={label}
            className="rounded-lg border border-border px-3 py-2 text-center"
          >
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-lg font-bold">{n}일</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">{h.summaryNote}</p>
    </div>
  );
}

export function CalendarHolidayTableComponent({
  year,
  rows,
}: Readonly<{ year: number; rows?: readonly CalendarHolidayType[] }>) {
  const h = CALENDAR_VIEW.holidays;
  const sourceNotice = CALENDAR_HOLIDAY_NOTICES[3];
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold leading-snug">{h.heading(year)}</h2>
      {rows?.length ? (
        <>
          <HolidaySummary rows={rows} />
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <caption className="sr-only">{h.caption(year)}</caption>
              <thead className="bg-menu-no-son-days/10 text-left">
                <tr>
                  <th scope="col" className="px-3 py-2">
                    {h.colDate}
                  </th>
                  <th scope="col" className="px-3 py-2">
                    {h.colWeekday}
                  </th>
                  <th scope="col" className="px-3 py-2">
                    {h.colName}
                  </th>
                  <th scope="col" className="px-3 py-2">
                    {h.colKind}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={`${r.month}-${r.day}-${r.name}`}
                    className={`border-t border-border${r.isSubstitute ? ' bg-menu-no-son-days/5' : ''}`}
                  >
                    <th scope="row" className="px-3 py-2 text-left font-medium">
                      {formatMonthDay(r)}
                    </th>
                    <td className="px-3 py-2">{holidayWeekday(year, r)}</td>
                    <td className="px-3 py-2">{r.name}</td>
                    <td
                      className={`px-3 py-2${r.isSubstitute ? ' font-semibold' : ''}`}
                    >
                      {r.isSubstitute ? h.kindSubstitute : h.kindHoliday}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {CALENDAR_HOLIDAY_NOTICES.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="leading-relaxed">{h.pending}</p>
          <p className="mt-2 text-sm text-muted-foreground">{sourceNotice}</p>
        </>
      )}
    </section>
  );
}
