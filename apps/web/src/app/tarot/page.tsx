import {
  MENU_GROUP_NAME_ENUM,
  MENU_LIST,
} from '@pickle-eight/core/menu/menu.constant';
import type { Metadata } from 'next';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { DisclaimerNoticeComponent } from '@/components/common/disclaimer-notice.component';
import { MenuListComponent } from '@/components/common/menu-list.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { TAROT_DISCLAIMER_TEXT } from '@/features/tarot/constants/tarot-notice.constant';
import { TAROT_HUB_SEO } from '@/features/tarot/constants/tarot-seo.constant';
import {
  buildMetadata,
  canonicalUrl,
  jsonLdBreadcrumb,
  SITE_NAME,
} from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: TAROT_HUB_SEO.title,
  description: TAROT_HUB_SEO.description,
  pathname: TAROT_HUB_SEO.pathname,
  keywords: [...TAROT_HUB_SEO.keywords],
  ogImage: { alt: TAROT_HUB_SEO.ogImageAlt },
});

export default function TarotHubPage() {
  const items =
    MENU_LIST.find((g) => g.group === MENU_GROUP_NAME_ENUM.TAROT)?.items ?? [];

  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.TAROT}>
      <JsonLdComponent
        data={jsonLdBreadcrumb([
          { name: SITE_NAME, item: canonicalUrl('/') },
          { name: TAROT_HUB_SEO.heading, item: canonicalUrl('/tarot') },
        ])}
      />
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        <TitleWrapperComponent
          type={MENU_GROUP_NAME_ENUM.TAROT}
          title={TAROT_HUB_SEO.heading}
          description={TAROT_HUB_SEO.headerDescription}
        />
        <DisclaimerNoticeComponent
          text={TAROT_DISCLAIMER_TEXT}
          align="center"
        />
        <MenuListComponent items={items} />
      </div>
    </ContentWrapperComponent>
  );
}
