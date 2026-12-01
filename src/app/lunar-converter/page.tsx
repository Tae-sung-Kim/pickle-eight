import type { Metadata } from 'next';

import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { MENU_GROUP_NAME_ENUM } from '@/constants/menu.constant';
import { DATE_TOOLS_LUNAR_PATH } from '@/features/date-tools/constants/date-tools.constant';
import { DATE_TOOLS_LUNAR } from '@/features/date-tools/constants/date-tools-copy.constant';
import { DateToolsLunarComponent } from '@/features/date-tools/lunar/components/root.component';
import { DateToolsGuideComponent } from '@/features/date-tools/shared/components/guide.component';
import {
  buildMetadata,
  canonicalUrl,
  jsonLdBreadcrumb,
  SITE_NAME,
} from '@/lib/seo';

const L = DATE_TOOLS_LUNAR;

export const metadata: Metadata = buildMetadata({
  title: L.seo.title,
  description: L.seo.description,
  pathname: DATE_TOOLS_LUNAR_PATH,
  keywords: [...L.seo.keywords],
  ogImage: { alt: L.seo.ogAlt },
});

export default function LunarConverterPage() {
  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}>
      <JsonLdComponent
        data={jsonLdBreadcrumb([
          { name: SITE_NAME, item: canonicalUrl('/') },
          {
            name: L.seo.breadcrumbName,
            item: canonicalUrl(DATE_TOOLS_LUNAR_PATH),
          },
        ])}
      />
      <div className="px-4 py-8">
        <TitleWrapperComponent
          type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}
          title={L.view.title}
          description={L.view.description}
        />
        <DateToolsLunarComponent />
        <div className="mx-auto mt-6 w-full max-w-md space-y-2">
          <DisclaimerNoticeComponent text={L.disclaimer} />
          <p className="text-sm leading-6 text-muted-foreground">{L.range}</p>
          <p className="text-sm leading-6 text-muted-foreground">{L.source}</p>
        </div>
        <DateToolsGuideComponent
          heading={L.guide.heading}
          body={L.guide.body}
          faqItems={L.faq.items}
        />
      </div>
    </ContentWrapperComponent>
  );
}
