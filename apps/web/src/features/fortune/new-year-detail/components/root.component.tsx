import { FORTUNE_CALCULATOR_PATHS } from '@pickle-eight/core/fortune/constants/fortune-calculator.constant';
import {
  FORTUNE_NEW_YEAR_CATEGORY_NAMES,
  FORTUNE_NEW_YEAR_NOTICE_TEXTS,
} from '@pickle-eight/core/fortune/constants/fortune-new-year.constant';
import type {
  FortuneStarSignKeyType,
  FortuneTtiKeyType,
} from '@pickle-eight/core/fortune/types/fortune.type';
import type {
  FortuneNewYearEntryType,
  FortuneNewYearKindType,
} from '@pickle-eight/core/fortune/types/fortune-new-year.type';
import {
  getFortuneNewYearBirthYears,
  getFortuneNewYearInfo,
  getFortuneNewYearSections,
} from '@pickle-eight/core/fortune/utils/fortune-new-year.util';
import { Info } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { ResultNextLinksComponent } from '@/components/common/result-next-links.component';
import { FORTUNE_NEW_YEAR_FAQ } from '@/features/fortune/constants/fortune-new-year-faq.constant';
import {
  FORTUNE_NEW_YEAR_SEO,
  FORTUNE_NEW_YEAR_VIEW,
} from '@/features/fortune/constants/fortune-new-year-seo.constant';
import { FortuneShareComponent } from '@/features/fortune/shared/components/fortune-share.component';
import { FortuneNewYearFrameComponent } from '@/features/fortune/shared/components/new-year-frame.component';
import { FortuneNewYearListComponent } from '@/features/fortune/shared/components/new-year-list.component';
import {
  buildFortuneNewYearBreadcrumb,
  type FortuneNewYearItemKeyType,
  formatStarSignRange,
  getFortuneNewYearDetailPath,
  getFortuneNewYearItemName,
} from '@/features/fortune/utils/fortune-new-year-seo.util';

const LINK_CLASS =
  'rounded-sm text-primary underline underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none';
const H2_CLASS =
  'text-xl leading-tight font-semibold break-keep text-foreground sm:text-2xl';
const BODY_CLASS =
  'max-w-[68ch] text-base leading-7 break-keep text-foreground';

type DetailPropsType = Readonly<{
  year: number;
  kind: FortuneNewYearKindType;
  itemKey: FortuneNewYearItemKeyType;
  entry: FortuneNewYearEntryType;
}>;

/**
 * FortuneNewYearDetailComponent
 * - 띠·별자리 공용 상세(서버). 요약 -> 소개 -> 총운 -> 항목별 흐름 -> 안내 -> 다른 목록 -> 이동 링크 -> FAQ.
 */
export function FortuneNewYearDetailComponent({
  year,
  kind,
  itemKey,
  entry,
}: DetailPropsType): JSX.Element {
  const name = getFortuneNewYearItemName(kind, itemKey);
  const { ganjiKo } = getFortuneNewYearInfo(year);
  const isTti = kind === 'tti';
  const sections = getFortuneNewYearSections(entry);
  const total = sections.find((s) => s.key === 'total');
  const details = sections.filter((s) => s.key !== 'total');
  const ttiIntro = FORTUNE_NEW_YEAR_VIEW.ttiIntro;
  const starIntro = FORTUNE_NEW_YEAR_VIEW.starSignIntro;
  const seo = FORTUNE_NEW_YEAR_SEO[kind];

  return (
    <FortuneNewYearFrameComponent
      title={seo.heading(year, name)}
      description={
        isTti
          ? FORTUNE_NEW_YEAR_SEO.tti.headerDescription(ganjiKo, name)
          : FORTUNE_NEW_YEAR_SEO.starSign.headerDescription(year, name)
      }
      breadcrumb={buildFortuneNewYearBreadcrumb(year, {
        name,
        pathname: getFortuneNewYearDetailPath(year, kind, itemKey),
      })}
      faq={
        isTti
          ? FORTUNE_NEW_YEAR_FAQ.tti(name)
          : FORTUNE_NEW_YEAR_FAQ.starSign(
              name,
              formatStarSignRange(itemKey as FortuneStarSignKeyType)
            )
      }
    >
      <p className="rounded-panel border border-menu-fortune/30 bg-menu-fortune/10 p-5 text-lg leading-8 font-medium break-keep text-foreground sm:text-xl">
        {entry.summary}
      </p>

      <section className="space-y-4">
        {isTti ? (
          <>
            <h2 className={H2_CLASS}>{ttiIntro.title(name)}</h2>
            <p className={`${BODY_CLASS} tabular-nums`}>
              {ttiIntro.years(
                getFortuneNewYearBirthYears(itemKey as FortuneTtiKeyType, year),
                name
              )}
            </p>
            <p className={BODY_CLASS}>
              {ttiIntro.basisBefore}
              <Link href={FORTUNE_CALCULATOR_PATHS.tti} className={LINK_CLASS}>
                {ttiIntro.calcLabel}
              </Link>
              {ttiIntro.basisAfter}
            </p>
          </>
        ) : (
          <>
            <h2 className={H2_CLASS}>{starIntro.title(name)}</h2>
            <p className={`${BODY_CLASS} tabular-nums`}>
              {starIntro.range(
                formatStarSignRange(itemKey as FortuneStarSignKeyType),
                name
              )}
            </p>
            <p className={BODY_CLASS}>
              {starIntro.boundaryBefore}
              <Link
                href={FORTUNE_CALCULATOR_PATHS['star-sign']}
                className={LINK_CLASS}
              >
                {starIntro.calcLabel}
              </Link>
              {starIntro.boundaryAfter}
            </p>
          </>
        )}
      </section>

      {total && (
        <section className="space-y-4">
          <h2 className={H2_CLASS}>{FORTUNE_NEW_YEAR_VIEW.totalTitle}</h2>
          <p className={BODY_CLASS}>{total.text}</p>
        </section>
      )}

      {details.length > 0 && (
        <section className="space-y-4">
          <h2 className={H2_CLASS}>
            {FORTUNE_NEW_YEAR_VIEW.detailSectionTitle}
          </h2>
          <div>
            {details.map((s) => (
              <div
                key={s.key}
                className="space-y-2 border-t border-border py-5 md:grid md:grid-cols-[8rem_minmax(0,1fr)] md:gap-x-8 md:space-y-0"
              >
                <h3 className="text-lg leading-snug font-semibold break-keep text-foreground">
                  {FORTUNE_NEW_YEAR_CATEGORY_NAMES[s.key]}
                </h3>
                <p className={BODY_CLASS}>{s.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="flex items-start gap-2 rounded-lg border border-border bg-card p-4 text-sm leading-6 break-keep text-foreground">
        <Info size={16} aria-hidden="true" className="mt-1 shrink-0" />
        <span>{FORTUNE_NEW_YEAR_NOTICE_TEXTS[kind]}</span>
      </p>

      <FortuneShareComponent
        kind="newYear"
        name={`${year}년 ${name}`}
        summary={entry.summary}
        lucky={null}
        pathname={getFortuneNewYearDetailPath(year, kind, itemKey)}
      />

      <FortuneNewYearListComponent
        year={year}
        kind={kind}
        variant="compact"
        title={
          isTti
            ? FORTUNE_NEW_YEAR_VIEW.ttiOthersTitle(year)
            : FORTUNE_NEW_YEAR_VIEW.starSignOthersTitle(year)
        }
        currentKey={itemKey}
      />

      <ResultNextLinksComponent
        from={
          isTti
            ? '/fortune/new-year/[year]/tti/[slug]'
            : '/fortune/new-year/[year]/star-sign/[slug]'
        }
      />
    </FortuneNewYearFrameComponent>
  );
}
