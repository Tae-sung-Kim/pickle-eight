import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import { getKoreaYmd } from '@pickle-eight/core/shared/lib/date';
import type { Metadata } from 'next';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { TitleWrapperComponent } from '@/components/common/title-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { NO_SON_DAYS_MOVING } from '@/features/no-son-days/constants/no-son-days-moving.constant';
import { NO_SON_DAYS_MOVING_PATH } from '@/features/no-son-days/constants/no-son-days-route.constant';
import { NO_SON_DAYS_SEO } from '@/features/no-son-days/constants/no-son-days-seo.constant';
import { NoSonDaysMovingComponent } from '@/features/no-son-days/moving/components/root.component';
import { NoSonDaysBreadcrumbComponent } from '@/features/no-son-days/shared/components/breadcrumb.component';
import { NoSonDaysDisclaimerNoticeComponent } from '@/features/no-son-days/shared/components/disclaimer-notice.component';
import { buildNoSonDaysBreadcrumb } from '@/features/no-son-days/utils/no-son-days-seo.util';
import { buildMetadata, jsonLdBreadcrumb, jsonLdFaq } from '@/lib/seo';

/** 1시간마다 서버 기준 오늘을 다시 계산한다 */
export const revalidate = 3600;

const M = NO_SON_DAYS_MOVING;

export const metadata: Metadata = buildMetadata({
  title: M.seo.title,
  description: M.seo.description,
  pathname: NO_SON_DAYS_MOVING_PATH,
  keywords: [...M.seo.keywords],
  ogImage: { alt: M.seo.ogAlt, tag: NO_SON_DAYS_SEO.ogTag },
});

export default function NoSonDaysMovingPage() {
  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}>
      <JsonLdComponent
        data={jsonLdBreadcrumb([
          ...buildNoSonDaysBreadcrumb({
            name: M.seo.breadcrumbName,
            pathname: NO_SON_DAYS_MOVING_PATH,
          }),
        ])}
      />
      <JsonLdComponent data={jsonLdFaq([...M.faq.items])} />
      <div className="px-4 py-8">
        <NoSonDaysBreadcrumbComponent current={M.seo.breadcrumbName} />
        <TitleWrapperComponent
          type={MENU_GROUP_NAME_ENUM.NO_SON_DAYS}
          title={M.view.title}
          description={M.view.description}
        />
        <NoSonDaysDisclaimerNoticeComponent />
        <NoSonDaysMovingComponent serverToday={getKoreaYmd()} />
      </div>
    </ContentWrapperComponent>
  );
}
