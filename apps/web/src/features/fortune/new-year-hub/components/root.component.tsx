import { FORTUNE_CALCULATOR_PATHS } from '@pickle-eight/core/fortune/constants/fortune-calculator.constant';
import {
  getFortuneNewYearInfo,
  getFortuneNewYearKeys,
  getFortuneNewYearPath,
  getFortuneNewYearYears,
} from '@pickle-eight/core/fortune/utils/fortune-new-year.util';
import Link from 'next/link';
import type { JSX } from 'react';
import { FORTUNE_NEW_YEAR_FAQ } from '@/features/fortune/constants/fortune-new-year-faq.constant';
import {
  FORTUNE_NEW_YEAR_SEO,
  FORTUNE_NEW_YEAR_VIEW,
} from '@/features/fortune/constants/fortune-new-year-seo.constant';
import { FortuneNewYearFrameComponent } from '@/features/fortune/shared/components/new-year-frame.component';
import { FortuneNewYearListComponent } from '@/features/fortune/shared/components/new-year-list.component';
import {
  buildFortuneNewYearBreadcrumb,
  getFortuneNewYearDates,
  getFortuneNewYearItemName,
} from '@/features/fortune/utils/fortune-new-year-seo.util';

const LINK_CLASS =
  'rounded-sm text-primary underline underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none';
const H2_CLASS =
  'text-xl leading-tight font-semibold break-keep text-foreground sm:text-2xl';

/**
 * FortuneNewYearHubComponent
 * - 연도 허브 전체 화면(서버). 연도 소개, 띠·별자리 목록, 지난 연도 링크, FAQ. 입력·상태 없음.
 */
export function FortuneNewYearHubComponent({
  year,
}: Readonly<{ year: number }>): JSX.Element {
  const info = getFortuneNewYearInfo(year);
  const dates = getFortuneNewYearDates(year);
  const intro = FORTUNE_NEW_YEAR_VIEW.intro;
  const seo = FORTUNE_NEW_YEAR_SEO.hub;
  const isEmpty =
    getFortuneNewYearKeys(year, 'tti').length === 0 &&
    getFortuneNewYearKeys(year, 'starSign').length === 0;
  const pastYears = getFortuneNewYearYears()
    .filter((y) => y < year)
    .reverse();

  return (
    <FortuneNewYearFrameComponent
      title={seo.heading(year)}
      description={seo.headerDescription(year)}
      breadcrumb={buildFortuneNewYearBreadcrumb(year)}
      faq={FORTUNE_NEW_YEAR_FAQ.hub(year)}
    >
      <section className="space-y-3 rounded-panel border border-border bg-card p-5 sm:p-8">
        <p className="text-lg leading-8 font-medium break-keep text-foreground sm:text-xl">
          {intro.first(
            year,
            info.ganji,
            getFortuneNewYearItemName('tti', info.ttiKey)
          )}
        </p>
        <p className="text-sm leading-6 break-keep text-muted-foreground">
          {intro.ipchun(dates.ipchun)}
        </p>
        <p className="text-sm leading-6 break-keep text-muted-foreground">
          {intro.seollalBefore(dates.seollal)}
          <Link href={FORTUNE_CALCULATOR_PATHS.tti} className={LINK_CLASS}>
            {intro.calcLabel}
          </Link>
          {intro.seollalAfter}
        </p>
      </section>

      {isEmpty ? (
        <p className="text-sm text-muted-foreground">
          {FORTUNE_NEW_YEAR_VIEW.empty}
        </p>
      ) : (
        <>
          <FortuneNewYearListComponent
            year={year}
            kind="tti"
            variant="card"
            title={FORTUNE_NEW_YEAR_VIEW.ttiListTitle}
          />
          <FortuneNewYearListComponent
            year={year}
            kind="starSign"
            variant="card"
            title={FORTUNE_NEW_YEAR_VIEW.starSignListTitle}
          />
        </>
      )}

      {pastYears.length > 0 && (
        <section className="space-y-3">
          <h2 className={H2_CLASS}>{FORTUNE_NEW_YEAR_VIEW.pastTitle}</h2>
          <ul className="flex flex-wrap gap-x-6">
            {pastYears.map((y) => (
              <li key={y}>
                <Link
                  href={getFortuneNewYearPath(y)}
                  className={`${LINK_CLASS} inline-flex min-h-11 items-center text-base font-medium tabular-nums`}
                >
                  {FORTUNE_NEW_YEAR_VIEW.pastLinkLabel(y)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </FortuneNewYearFrameComponent>
  );
}
