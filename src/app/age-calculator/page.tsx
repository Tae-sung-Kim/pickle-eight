import type { Metadata } from 'next';

import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { MENU_GROUP_NAME_ENUM } from '@/constants/menu.constant';
import { DateToolsAgeComponent } from '@/features/date-tools/age/components/root.component';
import { DATE_TOOLS_AGE_PATH } from '@/features/date-tools/constants/date-tools.constant';
import { DATE_TOOLS_AGE } from '@/features/date-tools/constants/date-tools-copy.constant';
import { DateToolsGuideComponent } from '@/features/date-tools/shared/components/guide.component';
import {
  buildMetadata,
  canonicalUrl,
  jsonLdBreadcrumb,
  SITE_NAME,
} from '@/lib/seo';

const A = DATE_TOOLS_AGE;

export const metadata: Metadata = buildMetadata({
  title: A.seo.title,
  description: A.seo.description,
  pathname: DATE_TOOLS_AGE_PATH,
  keywords: [...A.seo.keywords],
  ogImage: { alt: A.seo.ogAlt },
});

export default function AgeCalculatorPage() {
  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}>
      <JsonLdComponent
        data={jsonLdBreadcrumb([
          { name: SITE_NAME, item: canonicalUrl('/') },
          {
            name: A.seo.breadcrumbName,
            item: canonicalUrl(DATE_TOOLS_AGE_PATH),
          },
        ])}
      />
      <div className="px-4 py-8">
        <TitleWrapperComponent
          type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}
          title={A.view.title}
          description={A.view.description}
        />
        <DateToolsAgeComponent />
        <div className="mx-auto mt-6 w-full max-w-md">
          <DisclaimerNoticeComponent text={A.disclaimer} />
        </div>
        <DateToolsGuideComponent
          heading={A.guide.heading}
          body={A.guide.body}
          faqItems={A.faq.items}
        />
      </div>
    </ContentWrapperComponent>
  );
}
