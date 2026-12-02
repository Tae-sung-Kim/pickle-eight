import Link from 'next/link';
import { NO_SON_DAYS_HUB_PATH } from '@/features/no-son-days/constants/no-son-days-route.constant';
import { NO_SON_DAYS_SEO } from '@/features/no-son-days/constants/no-son-days-seo.constant';

type NoSonDaysBreadcrumbPropsType = Readonly<{
  /** 마지막 항목 라벨. 없으면 허브 */
  current?: string;
}>;

/** PageHeaderComponent의 breadcrumb 마크업·클래스를 그대로 옮김 */
export function NoSonDaysBreadcrumbComponent({
  current,
}: NoSonDaysBreadcrumbPropsType) {
  const hubName = NO_SON_DAYS_SEO.hub.breadcrumbName;
  return (
    <nav
      aria-label="breadcrumb"
      className="mx-auto mb-3 flex w-full max-w-5xl flex-wrap items-center gap-2 text-xs text-muted-foreground"
    >
      <Link href="/" className="transition-colors hover:text-foreground">
        홈
      </Link>
      <span className="flex items-center gap-2">
        <span aria-hidden="true">/</span>
        {current === undefined ? (
          <span className="text-foreground">{hubName}</span>
        ) : (
          <Link
            href={NO_SON_DAYS_HUB_PATH}
            className="transition-colors hover:text-foreground"
          >
            {hubName}
          </Link>
        )}
      </span>
      {current !== undefined && (
        <span className="flex items-center gap-2">
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{current}</span>
        </span>
      )}
    </nav>
  );
}
