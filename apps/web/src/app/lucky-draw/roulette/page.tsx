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
  LUCKY_DRAW_RESULT_NOTICE_TEXT,
} from '@/features/lucky-draw/constants/lucky-draw-notice.constant';
import {
  LUCKY_DRAW_METADATA_CATEGORY,
  LUCKY_DRAW_ROULETTE_SEO,
} from '@/features/lucky-draw/constants/lucky-draw-seo.constant';
import { LuckyDrawRouletteComponent } from '@/features/lucky-draw/roulette/components/root.component';
import { LuckyDrawGuideComponent } from '@/features/lucky-draw/shared/components/guide.component';
import {
  getLuckyDrawJsonLd,
  getLuckyDrawRobots,
} from '@/features/lucky-draw/utils/lucky-draw-seo.util';
import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = {
  ...buildMetadata({
    title: LUCKY_DRAW_ROULETTE_SEO.title,
    description: LUCKY_DRAW_ROULETTE_SEO.description,
    pathname: LUCKY_DRAW_ROULETTE_SEO.pathname,
    keywords: [...LUCKY_DRAW_ROULETTE_SEO.keywords],
    ogImage: { alt: LUCKY_DRAW_ROULETTE_SEO.ogImageAlt },
  }),
  // 루트 레이아웃 category("로또")를 덮어쓴다
  category: LUCKY_DRAW_METADATA_CATEGORY,
  // 출시 전(comingSoon)에는 noindex
  ...getLuckyDrawRobots(),
};

export default function LuckyDrawRoulettePage() {
  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.LUCKY_DRAW}>
      <JsonLdComponent data={getLuckyDrawJsonLd('roulette')} />

      <div className="mx-auto max-w-4xl space-y-10 px-4 py-8">
        <div className="space-y-4">
          <TitleWrapperComponent
            type={MENU_GROUP_NAME_ENUM.LUCKY_DRAW}
            title={LUCKY_DRAW_ROULETTE_SEO.heading}
            description={LUCKY_DRAW_ROULETTE_SEO.headerDescription}
          />
          <DisclaimerNoticeComponent
            text={LUCKY_DRAW_DISCLAIMER_TEXT}
            className="text-foreground"
          />
          <NoscriptNoticeComponent text={LUCKY_DRAW_NOSCRIPT_TEXT} />
        </div>

        <LuckyDrawRouletteComponent />
        <DisclaimerNoticeComponent
          text={LUCKY_DRAW_RESULT_NOTICE_TEXT}
          className="text-foreground"
        />

        <div className="space-y-10 border-t border-border pt-10">
          <LuckyDrawGuideComponent page="roulette" />
          <FaqComponent items={LUCKY_DRAW_FAQ.roulette} muted />
        </div>
      </div>
    </ContentWrapperComponent>
  );
}
