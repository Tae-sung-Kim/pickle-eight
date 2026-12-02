import {
  MEAL_DISCLAIMER_TEXT,
  MEAL_NOSCRIPT_TEXT,
  MEAL_PAGE_DESCRIPTION,
} from '@pickle-eight/core/meal/constants/meal-notice.constant';
import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import type { Metadata } from 'next';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { FaqComponent } from '@/components/common/faq.component';
import { NoscriptNoticeComponent } from '@/components/common/noscript-notice.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { MEAL_FAQ } from '@/features/meal/constants/meal-faq.constant';
import {
  MEAL_BREADCRUMB,
  MEAL_HUB_SEO,
} from '@/features/meal/constants/meal-seo.constant';
import { MealRouletteIntroComponent } from '@/features/meal/roulette/components/intro.component';
import { MealRouletteRandomNoticeComponent } from '@/features/meal/roulette/components/random-notice.component';
import { MealRouletteComponent } from '@/features/meal/roulette/components/root.component';
import {
  buildMetadata,
  canonicalUrl,
  jsonLdBreadcrumb,
  jsonLdFaq,
  SITE_NAME,
} from '@/lib/seo';

export const metadata: Metadata = {
  ...buildMetadata({
    title: MEAL_HUB_SEO.title,
    description: MEAL_HUB_SEO.description,
    pathname: MEAL_HUB_SEO.pathname,
    keywords: [...MEAL_HUB_SEO.keywords],
    ogImage: { alt: MEAL_HUB_SEO.ogImageAlt },
  }),
};

export default function MealPage() {
  const jsonLd = [
    jsonLdBreadcrumb([
      { name: SITE_NAME, item: canonicalUrl('/') },
      {
        name: MEAL_BREADCRUMB.page.name,
        item: canonicalUrl(MEAL_BREADCRUMB.page.pathname),
      },
    ]),
    jsonLdFaq(MEAL_FAQ),
  ];

  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.MEAL}>
      <JsonLdComponent data={jsonLd} />

      <div className="mx-auto max-w-4xl space-y-10 px-4 py-8">
        <div className="space-y-4">
          <TitleWrapperComponent
            type={MENU_GROUP_NAME_ENUM.MEAL}
            title={MEAL_HUB_SEO.heading}
            description={MEAL_PAGE_DESCRIPTION}
          />
          <DisclaimerNoticeComponent
            text={MEAL_DISCLAIMER_TEXT}
            className="mx-auto max-w-2xl text-left text-muted-foreground"
          />
          <NoscriptNoticeComponent text={MEAL_NOSCRIPT_TEXT} />
        </div>

        <MealRouletteComponent />

        <div className="space-y-10 border-t border-border pt-10">
          <MealRouletteIntroComponent />
          <MealRouletteRandomNoticeComponent />
          <FaqComponent items={MEAL_FAQ} />
        </div>
      </div>
    </ContentWrapperComponent>
  );
}
