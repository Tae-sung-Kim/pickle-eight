import { CALENDAR_YEARS } from '@pickle-eight/core/fortune/constants/calendar-year.constant';
import { buildCalendarYear } from '@pickle-eight/core/fortune/utils/fortune-year-calendar.util';
import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import { Info } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { CalendarYearComponent } from '@/features/calendar/components/root.component';
import {
  CALENDAR_NOTICE,
  CALENDAR_VIEW,
} from '@/features/calendar/constants/calendar-view.constant';
import {
  buildCalendarBreadcrumb,
  buildCalendarFaq,
  buildCalendarSeo,
} from '@/features/calendar/utils/calendar-view.util';
import { buildMetadata, jsonLdBreadcrumb, jsonLdFaq } from '@/lib/seo';

type YearPagePropsType = Readonly<{
  params: Promise<{ year: string }>;
}>;

export const dynamicParams = false;

export function generateStaticParams() {
  return CALENDAR_YEARS.map((year) => ({ year: String(year) }));
}

async function loadYear(params: YearPagePropsType['params']) {
  const { year } = await params;
  const data = /^\d{4}$/.test(year) ? buildCalendarYear(Number(year)) : null;
  if (data === null) notFound();
  return data;
}

export async function generateMetadata({
  params,
}: YearPagePropsType): Promise<Metadata> {
  const seo = buildCalendarSeo(await loadYear(params));
  return buildMetadata({
    title: seo.title,
    description: seo.description,
    pathname: seo.pathname,
    keywords: seo.keywords,
    ogImage: { alt: seo.ogAlt },
  });
}

export default async function CalendarYearPage({ params }: YearPagePropsType) {
  const data = await loadYear(params);
  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}>
      <JsonLdComponent
        data={jsonLdBreadcrumb(buildCalendarBreadcrumb(data.year))}
      />
      <JsonLdComponent data={jsonLdFaq(buildCalendarFaq(data))} />
      <div className="px-4 py-8">
        <TitleWrapperComponent
          type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}
          title={CALENDAR_VIEW.title(data.year)}
          description={CALENDAR_VIEW.description(data.year)}
        />
        <CalendarYearComponent data={data} />
        <aside className="mx-auto mt-10 flex w-full max-w-5xl items-start gap-3 rounded-lg border border-border bg-card p-4 text-sm leading-relaxed">
          <Info
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-menu-no-son-days"
          />
          <p>{CALENDAR_NOTICE}</p>
        </aside>
      </div>
    </ContentWrapperComponent>
  );
}
