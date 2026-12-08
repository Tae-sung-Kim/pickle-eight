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
import { FORTUNE_STAR_SIGN_FAQ } from '@/features/fortune/constants/fortune-faq.constant';
import {
  FORTUNE_BREADCRUMB_GROUP,
  FORTUNE_STAR_SIGN_SEO,
} from '@/features/fortune/constants/fortune-seo.constant';
import { FortuneCalcBasisComponent } from '@/features/fortune/shared/components/calc-basis.component';
import { FortuneCompatibilityLinkComponent } from '@/features/fortune/shared/components/compatibility-link.component';
import { FortuneConsentResetComponent } from '@/features/fortune/shared/components/consent-reset.component';
import { FortuneDetailNoticeComponent } from '@/features/fortune/shared/components/detail-notice.component';
import { FortuneInputNoticeComponent } from '@/features/fortune/shared/components/input-notice.component';
import { FortuneNewYearLinkComponent } from '@/features/fortune/shared/components/new-year-link.component';
import { FortuneTodayLinkComponent } from '@/features/fortune/shared/components/today-link.component';
import { FortuneStarSignGuideComponent } from '@/features/fortune/star-sign/components/guide.component';
import { FortuneStarSignComponent } from '@/features/fortune/star-sign/components/root.component';
import {
  buildMetadata,
  canonicalUrl,
  jsonLdBreadcrumb,
  jsonLdFaq,
  SITE_NAME,
} from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: FORTUNE_STAR_SIGN_SEO.title,
  description: FORTUNE_STAR_SIGN_SEO.description,
  pathname: FORTUNE_STAR_SIGN_SEO.pathname,
  keywords: [...FORTUNE_STAR_SIGN_SEO.keywords],
  ogImage: { alt: FORTUNE_STAR_SIGN_SEO.ogImageAlt },
});

export default function FortuneStarSignPage() {
  // 정적 상수만 사용한다. 동의 상태·사용자 입력은 서버 HTML과 JSON-LD에 넣지 않는다(AC-62).
  const crumbs = jsonLdBreadcrumb([
    { name: SITE_NAME, item: canonicalUrl('/') },
    {
      name: FORTUNE_BREADCRUMB_GROUP.name,
      item: canonicalUrl(FORTUNE_BREADCRUMB_GROUP.pathname),
    },
    {
      name: FORTUNE_STAR_SIGN_SEO.heading,
      item: canonicalUrl(FORTUNE_STAR_SIGN_SEO.pathname),
    },
  ]);
  const jsonLd =
    FORTUNE_STAR_SIGN_FAQ.length > 0
      ? [crumbs, jsonLdFaq(FORTUNE_STAR_SIGN_FAQ)]
      : crumbs;

  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.FORTUNE}>
      <JsonLdComponent data={jsonLd} />

      <div className="mx-auto max-w-4xl space-y-10 px-4 py-8">
        <div className="space-y-4">
          <TitleWrapperComponent
            type={MENU_GROUP_NAME_ENUM.FORTUNE}
            title={FORTUNE_STAR_SIGN_SEO.heading}
            description={FORTUNE_STAR_SIGN_SEO.headerDescription}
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

        <FortuneStarSignComponent />
        <div>
          <CrisisResultNoticeComponent text={FORTUNE_RESULT_DISCLAIMER_TEXT} />
          <FortuneTodayLinkComponent />
          <FortuneCompatibilityLinkComponent target="star-sign" />
          <FortuneNewYearLinkComponent />
        </div>
        <FortuneStarSignGuideComponent />
        <FortuneCalcBasisComponent items={['star-sign', 'time-unknown']} />
        <FaqComponent items={FORTUNE_STAR_SIGN_FAQ} />
        <FortuneDetailNoticeComponent />
        <FortuneConsentResetComponent />
      </div>
    </ContentWrapperComponent>
  );
}
