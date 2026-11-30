import type { Metadata } from 'next';
import Link from 'next/link';
import { CollapsibleComponent } from '@/components/common/collapsible.component';
import { PageHeaderComponent } from '@/components/common/page-header.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { DailyLuckCardComponent } from '@/features/daily-luck/card/components/root.component';
import {
  DAILY_LUCK_GUIDE,
  DAILY_LUCK_PATH,
  DAILY_LUCK_SEO,
} from '@/features/daily-luck/constants/daily-luck.constant';
import {
  buildMetadata,
  canonicalUrl,
  jsonLdBreadcrumb,
  SITE_NAME,
} from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: DAILY_LUCK_SEO.title,
  description: DAILY_LUCK_SEO.description,
  pathname: DAILY_LUCK_PATH,
  keywords: [...DAILY_LUCK_SEO.keywords],
  ogImage: { alt: DAILY_LUCK_SEO.ogAlt, tag: DAILY_LUCK_SEO.ogTag },
});

export default function DailyLuckPage() {
  return (
    <div className="w-full">
      <JsonLdComponent
        data={jsonLdBreadcrumb([
          { name: SITE_NAME, item: canonicalUrl('/') },
          { name: DAILY_LUCK_SEO.heading, item: canonicalUrl(DAILY_LUCK_PATH) },
        ])}
      />
      <PageHeaderComponent
        title={DAILY_LUCK_SEO.heading}
        description={DAILY_LUCK_SEO.headerDescription}
        breadcrumbs={[{ label: DAILY_LUCK_SEO.heading }]}
      />
      <div className="mx-auto max-w-2xl space-y-10 px-4 py-8">
        <DailyLuckCardComponent />
        <CollapsibleComponent
          level={2}
          heading={DAILY_LUCK_GUIDE.title}
          note={DAILY_LUCK_GUIDE.note}
        >
          <dl className="space-y-4">
            {DAILY_LUCK_GUIDE.items.map((item) => (
              <div key={item.title} className="space-y-1">
                <dt className="text-base font-semibold text-foreground">
                  {item.title}
                </dt>
                <dd className="max-w-[68ch] text-sm leading-6 break-keep text-muted-foreground">
                  {item.body}
                  {'href' in item ? (
                    <>
                      {' '}
                      <Link
                        href={item.href}
                        className="rounded-sm text-primary underline underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                      >
                        {item.linkLabel}
                      </Link>
                    </>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </CollapsibleComponent>
      </div>
    </div>
  );
}
