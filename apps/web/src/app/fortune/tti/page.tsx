import {
  FORTUNE_DISCLAIMER_TEXT,
  FORTUNE_NOSCRIPT_NOTICE,
  FORTUNE_RESULT_DISCLAIMER_TEXT,
} from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import type { Metadata } from 'next';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { CrisisResultNoticeComponent } from '@/components/common/crisis-result-notice.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { FaqComponent } from '@/components/common/faq.component';
import { NoscriptNoticeComponent } from '@/components/common/noscript-notice.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { FORTUNE_TTI_FAQ } from '@/features/fortune/constants/fortune-faq.constant';
import {
  FORTUNE_BREADCRUMB_GROUP,
  FORTUNE_TTI_SEO,
} from '@/features/fortune/constants/fortune-seo.constant';
import { FortuneCalcBasisComponent } from '@/features/fortune/shared/components/calc-basis.component';
import { FortuneCompatibilityLinkComponent } from '@/features/fortune/shared/components/compatibility-link.component';
import { FortuneConsentResetComponent } from '@/features/fortune/shared/components/consent-reset.component';
import { FortuneDetailNoticeComponent } from '@/features/fortune/shared/components/detail-notice.component';
import { FortuneInputNoticeComponent } from '@/features/fortune/shared/components/input-notice.component';
import { FortuneNewYearLinkComponent } from '@/features/fortune/shared/components/new-year-link.component';
import { FortuneTodayLinkComponent } from '@/features/fortune/shared/components/today-link.component';
import { FortuneTtiGuideComponent } from '@/features/fortune/tti/components/guide.component';
import { FortuneTtiComponent } from '@/features/fortune/tti/components/root.component';
import {
  buildMetadata,
  canonicalUrl,
  jsonLdBreadcrumb,
  jsonLdFaq,
  SITE_NAME,
} from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: FORTUNE_TTI_SEO.title,
  description: FORTUNE_TTI_SEO.description,
  pathname: FORTUNE_TTI_SEO.pathname,
  keywords: [...FORTUNE_TTI_SEO.keywords],
  ogImage: { alt: FORTUNE_TTI_SEO.ogImageAlt },
});

export default function FortuneTtiPage() {
  // 정적 상수만 사용한다. 동의 상태·사용자 입력은 서버 HTML과 JSON-LD에 넣지 않는다(AC-62).
  const crumbs = jsonLdBreadcrumb([
    { name: SITE_NAME, item: canonicalUrl('/') },
    {
      name: FORTUNE_BREADCRUMB_GROUP.name,
      item: canonicalUrl(FORTUNE_BREADCRUMB_GROUP.pathname),
    },
    {
      name: FORTUNE_TTI_SEO.heading,
      item: canonicalUrl(FORTUNE_TTI_SEO.pathname),
    },
  ]);
  const jsonLd =
    FORTUNE_TTI_FAQ.length > 0 ? [crumbs, jsonLdFaq(FORTUNE_TTI_FAQ)] : crumbs;

  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.FORTUNE}>
      <JsonLdComponent data={jsonLd} />

      <div className="mx-auto max-w-4xl space-y-10 px-4 py-8">
        <div className="space-y-4">
          <TitleWrapperComponent
            type={MENU_GROUP_NAME_ENUM.FORTUNE}
            title={FORTUNE_TTI_SEO.heading}
            description={FORTUNE_TTI_SEO.headerDescription}
          />
          <DisclaimerNoticeComponent
            text={FORTUNE_DISCLAIMER_TEXT}
            align="center"
          />
          <FortuneInputNoticeComponent />
          <NoscriptNoticeComponent
            text={FORTUNE_NOSCRIPT_NOTICE}
            className="leading-5 break-keep"
          />
        </div>

        <FortuneTtiComponent />
        <div>
          <CrisisResultNoticeComponent text={FORTUNE_RESULT_DISCLAIMER_TEXT} />
          <FortuneTodayLinkComponent />
          <FortuneCompatibilityLinkComponent target="tti" />
          <FortuneNewYearLinkComponent />
        </div>
        <FortuneTtiGuideComponent />
        <FortuneCalcBasisComponent items={['tti', 'time-unknown']} />
        <FaqComponent items={FORTUNE_TTI_FAQ} />
        <FortuneDetailNoticeComponent />
        <FortuneConsentResetComponent />
      </div>
    </ContentWrapperComponent>
  );
}
