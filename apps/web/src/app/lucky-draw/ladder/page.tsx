import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import type { Metadata } from 'next';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { FaqComponent } from '@/components/common/faq.component';
import { NoscriptNoticeComponent } from '@/components/common/noscript-notice.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { LUCKY_DRAW_FAQ } from '@/features/lucky-draw/constants/lucky-draw-faq.constant';
import {
  LUCKY_DRAW_DISCLAIMER_TEXT,
  LUCKY_DRAW_NOSCRIPT_TEXT,
} from '@/features/lucky-draw/constants/lucky-draw-notice.constant';
import {
  LUCKY_DRAW_LADDER_SEO,
  LUCKY_DRAW_METADATA_CATEGORY,
} from '@/features/lucky-draw/constants/lucky-draw-seo.constant';
import { LuckyDrawLadderRootComponent } from '@/features/lucky-draw/ladder/components/root.component';
import { LuckyDrawGuideComponent } from '@/features/lucky-draw/shared/components/guide.component';
import {
  getLuckyDrawJsonLd,
  getLuckyDrawRobots,
} from '@/features/lucky-draw/utils/lucky-draw-seo.util';
import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = {
  ...buildMetadata({
    title: LUCKY_DRAW_LADDER_SEO.title,
    description: LUCKY_DRAW_LADDER_SEO.description,
    pathname: LUCKY_DRAW_LADDER_SEO.pathname,
    keywords: [...LUCKY_DRAW_LADDER_SEO.keywords],
    ogImage: { alt: LUCKY_DRAW_LADDER_SEO.ogImageAlt },
  }),
  // 루트 레이아웃 category("로또")를 덮어쓴다
  category: LUCKY_DRAW_METADATA_CATEGORY,
  // 출시 전(comingSoon)에는 noindex
  ...getLuckyDrawRobots(),
};

export default function LuckyDrawLadderPage() {
  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.LUCKY_DRAW}>
      <JsonLdComponent data={getLuckyDrawJsonLd('ladder')} />
      <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-8">
        <TitleWrapperComponent
          type={MENU_GROUP_NAME_ENUM.LUCKY_DRAW}
          title={LUCKY_DRAW_LADDER_SEO.heading}
          description={LUCKY_DRAW_LADDER_SEO.headerDescription}
        />
        <DisclaimerNoticeComponent
          text={LUCKY_DRAW_DISCLAIMER_TEXT}
          className="text-foreground"
        />
        <NoscriptNoticeComponent text={LUCKY_DRAW_NOSCRIPT_TEXT} />
        <LuckyDrawLadderRootComponent />
        <LuckyDrawGuideComponent page="ladder" />
        <FaqComponent items={LUCKY_DRAW_FAQ.ladder} muted />
      </div>
    </ContentWrapperComponent>
  );
}
