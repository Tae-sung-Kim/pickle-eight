import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import type { Metadata } from 'next';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { GuideFaqComponent } from '@/components/common/guide-faq.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { DATE_TOOLS_DATE_PATH } from '@/features/date-tools/constants/date-tools.constant';
import { DATE_TOOLS_DATE } from '@/features/date-tools/constants/date-tools-copy.constant';
import { DateToolsDateComponent } from '@/features/date-tools/date/components/root.component';
import {
  buildMetadata,
  canonicalUrl,
  jsonLdBreadcrumb,
  SITE_NAME,
} from '@/lib/seo';

const D = DATE_TOOLS_DATE;

export const metadata: Metadata = buildMetadata({
  title: D.seo.title,
  description: D.seo.description,
  pathname: DATE_TOOLS_DATE_PATH,
  keywords: [...D.seo.keywords],
  ogImage: { alt: D.seo.ogAlt },
});

export default function DateCalculatorPage() {
  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}>
      <JsonLdComponent
        data={jsonLdBreadcrumb([
          { name: SITE_NAME, item: canonicalUrl('/') },
          {
            name: D.seo.breadcrumbName,
            item: canonicalUrl(DATE_TOOLS_DATE_PATH),
          },
        ])}
      />
      <div className="px-4 py-8">
        <TitleWrapperComponent
          type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}
          title={D.view.title}
          description={D.view.description}
        />
        <DateToolsDateComponent />
        <div className="mx-auto mt-6 w-full max-w-md">
          <DisclaimerNoticeComponent text={D.disclaimer} />
        </div>
        <GuideFaqComponent
          heading={D.guide.heading}
          body={D.guide.body}
          faqItems={D.faq.items}
        />
      </div>
    </ContentWrapperComponent>
  );
}
