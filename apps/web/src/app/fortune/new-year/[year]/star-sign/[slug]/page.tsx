import {
  getFortuneNewYearEntry,
  getFortuneNewYearKeys,
  getFortuneNewYearYears,
} from '@pickle-eight/core/fortune/utils/fortune-new-year.util';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FortuneNewYearDetailComponent } from '@/features/fortune/new-year-detail/components/root.component';
import {
  buildFortuneNewYearDetailMetadata,
  parseFortuneNewYear,
  parseFortuneNewYearKey,
} from '@/features/fortune/utils/fortune-new-year-seo.util';

type PropsType = Readonly<{ params: Promise<{ year: string; slug: string }> }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getFortuneNewYearYears().flatMap((year) =>
    getFortuneNewYearKeys(year, 'starSign').map((slug) => ({
      year: String(year),
      slug,
    }))
  );
}

/** 공개 연도와 문구가 채워진 키만 통과. 아니면 404 */
async function resolve(params: PropsType['params']) {
  const { year: yearParam, slug } = await params;
  const year = parseFortuneNewYear(yearParam);
  const key =
    year === null ? null : parseFortuneNewYearKey(year, 'starSign', slug);
  const entry =
    year === null || key === null
      ? null
      : getFortuneNewYearEntry(year, 'starSign', key);
  if (year === null || key === null || entry === null) notFound();
  return { year, key, entry };
}

export async function generateMetadata({
  params,
}: PropsType): Promise<Metadata> {
  const { year, key } = await resolve(params);
  return buildFortuneNewYearDetailMetadata(year, 'starSign', key);
}

export default async function FortuneNewYearStarSignPage({
  params,
}: PropsType) {
  const { year, key, entry } = await resolve(params);
  return (
    <FortuneNewYearDetailComponent
      year={year}
      kind="starSign"
      itemKey={key}
      entry={entry}
    />
  );
}
