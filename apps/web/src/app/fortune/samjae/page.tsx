import {
  FORTUNE_DISCLAIMER_TEXT,
  FORTUNE_NOSCRIPT_NOTICE,
} from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { FaqComponent } from '@/components/common/faq.component';
import { NoscriptNoticeComponent } from '@/components/common/noscript-notice.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { SAMJAE_NOTICES } from '@/features/fortune/constants/fortune-samjae.constant';
import { SAMJAE_VIEW } from '@/features/fortune/constants/fortune-samjae-view.constant';
import { FortuneSamjaeGuideComponent } from '@/features/fortune/samjae/components/guide.component';
import { FortuneSamjaeComponent } from '@/features/fortune/samjae/components/root.component';
import { FortuneSamjaeTableComponent } from '@/features/fortune/samjae/components/table.component';
import { FortuneNewYearLinkComponent } from '@/features/fortune/shared/components/new-year-link.component';
import {
  getSamjaeBaseYear,
  getSamjaeSearchYear,
} from '@/features/fortune/utils/fortune-samjae.util';
import {
  buildSamjaeBreadcrumb,
  buildSamjaeFaq,
  buildSamjaeMetadata,
} from '@/features/fortune/utils/fortune-samjae-seo.util';
import { jsonLdBreadcrumb, jsonLdFaq } from '@/lib/seo';

/** 1시간마다 서버 기준 오늘(입춘 경계)을 다시 계산한다 */
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return buildSamjaeMetadata(getSamjaeBaseYear(), getSamjaeSearchYear());
}

export default function FortuneSamjaePage() {
  const baseYear = getSamjaeBaseYear();
  const faq = buildSamjaeFaq(getSamjaeSearchYear());

  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.FORTUNE}>
      <JsonLdComponent
        data={[jsonLdBreadcrumb([...buildSamjaeBreadcrumb()]), jsonLdFaq(faq)]}
      />

      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
        <div className="space-y-4">
          <TitleWrapperComponent
            type={MENU_GROUP_NAME_ENUM.FORTUNE}
            title={SAMJAE_VIEW.heading}
            description={SAMJAE_VIEW.headerDescription(baseYear)}
          />
          <DisclaimerNoticeComponent
            text={FORTUNE_DISCLAIMER_TEXT}
            align="center"
          />
          <p className="text-center text-sm break-keep text-muted-foreground">
            {SAMJAE_NOTICES.join(' ')}
          </p>
          <NoscriptNoticeComponent
            text={FORTUNE_NOSCRIPT_NOTICE}
            className="leading-5 break-keep"
          />
        </div>

        <FortuneSamjaeComponent baseYear={baseYear}>
          <FortuneSamjaeTableComponent baseYear={baseYear} />
        </FortuneSamjaeComponent>

        <FortuneSamjaeGuideComponent />

        <div>
          <FortuneNewYearLinkComponent />
          <Link
            href={FORTUNE_ROUTES.tti}
            className="inline-flex min-h-11 items-center rounded-sm text-base font-medium break-keep text-primary underline underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            {SAMJAE_VIEW.links.tti}
          </Link>
        </div>

        <FaqComponent items={faq} />
      </div>
    </ContentWrapperComponent>
  );
}
