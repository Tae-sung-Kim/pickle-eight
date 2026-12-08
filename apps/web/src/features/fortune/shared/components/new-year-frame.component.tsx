import { FORTUNE_NEW_YEAR_COMING_SOON } from '@pickle-eight/core/fortune/constants/fortune-new-year.constant';
import {
  FORTUNE_DISCLAIMER_TEXT,
  FORTUNE_RESULT_DISCLAIMER_TEXT,
} from '@pickle-eight/core/fortune/constants/fortune-notice.constant';
import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import type { JSX, ReactNode } from 'react';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { CrisisResultNoticeComponent } from '@/components/common/crisis-result-notice.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { FaqComponent } from '@/components/common/faq.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { FORTUNE_NEW_YEAR_VIEW } from '@/features/fortune/constants/fortune-new-year-seo.constant';
import { jsonLdBreadcrumb, jsonLdFaq } from '@/lib/seo';

type FramePropsType = Readonly<{
  title: string;
  description: string;
  breadcrumb: ReadonlyArray<{ name: string; item: string }>;
  faq: ReadonlyArray<{ question: string; answer: string }>;
  children: ReactNode;
}>;

/**
 * FortuneNewYearFrameComponent
 * - 허브·상세 공통 틀: JSON-LD, (준비 중이면) 미리 보기 안내, h1, 상시 면책, 본문, FAQ, 하단 면책. 서버 컴포넌트.
 */
export function FortuneNewYearFrameComponent({
  title,
  description,
  breadcrumb,
  faq,
  children,
}: FramePropsType): JSX.Element {
  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.FORTUNE}>
      <JsonLdComponent
        data={[jsonLdBreadcrumb([...breadcrumb]), jsonLdFaq([...faq])]}
      />
      <div className="mx-auto max-w-4xl space-y-10 px-4 py-8">
        <div className="space-y-4">
          {FORTUNE_NEW_YEAR_COMING_SOON && (
            <p className="rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6 break-keep text-foreground">
              {FORTUNE_NEW_YEAR_VIEW.previewNotice}
            </p>
          )}
          <TitleWrapperComponent
            type={MENU_GROUP_NAME_ENUM.FORTUNE}
            title={title}
            description={description}
          />
          <DisclaimerNoticeComponent
            text={FORTUNE_DISCLAIMER_TEXT}
            align="center"
          />
        </div>
        {children}
        <FaqComponent items={faq} />
        <CrisisResultNoticeComponent text={FORTUNE_RESULT_DISCLAIMER_TEXT} />
      </div>
    </ContentWrapperComponent>
  );
}
