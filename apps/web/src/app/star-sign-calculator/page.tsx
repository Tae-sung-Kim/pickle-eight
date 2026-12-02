import {
  FORTUNE_CALCULATOR,
  FORTUNE_CALCULATOR_PATHS,
} from '@pickle-eight/core/fortune/constants/fortune-calculator.constant';
import { FORTUNE_SUPPORTED_RANGE_NOTICE } from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import type { Metadata } from 'next';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { GuideFaqComponent } from '@/components/common/guide-faq.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { FortuneSignCalculatorComponent } from '@/features/fortune/sign-calculator/components/root.component';
import {
  buildMetadata,
  canonicalUrl,
  jsonLdBreadcrumb,
  SITE_NAME,
} from '@/lib/seo';

const C = FORTUNE_CALCULATOR['star-sign'];
const PATH = FORTUNE_CALCULATOR_PATHS['star-sign'];

export const metadata: Metadata = buildMetadata({
  title: C.seo.title,
  description: C.seo.description,
  pathname: PATH,
  keywords: [...C.seo.keywords],
  ogImage: { alt: C.seo.ogAlt },
});

export default function StarSignCalculatorPage() {
  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}>
      <JsonLdComponent
        data={jsonLdBreadcrumb([
          { name: SITE_NAME, item: canonicalUrl('/') },
          { name: C.seo.breadcrumbName, item: canonicalUrl(PATH) },
        ])}
      />
      <div className="px-4 py-8">
        <TitleWrapperComponent
          type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}
          title={C.view.title}
          description={C.view.description}
        />
        <FortuneSignCalculatorComponent kind="star-sign" />
        <div className="mx-auto mt-6 w-full max-w-md space-y-3">
          <DisclaimerNoticeComponent text={C.disclaimer} />
          <p className="text-sm leading-6 break-keep text-muted-foreground">
            {FORTUNE_SUPPORTED_RANGE_NOTICE}
          </p>
          {C.sources.map((source) => (
            <p
              key={source}
              className="text-sm leading-6 break-keep text-muted-foreground"
            >
              {source}
            </p>
          ))}
        </div>
        <GuideFaqComponent
          heading={C.guide.heading}
          body={C.guide.body}
          faqItems={C.faq.items}
        />
      </div>
    </ContentWrapperComponent>
  );
}
