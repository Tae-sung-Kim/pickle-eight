import { getFortuneNewYearYears } from '@pickle-eight/core/fortune/utils/fortune-new-year.util';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FortuneNewYearHubComponent } from '@/features/fortune/new-year-hub/components/root.component';
import {
  buildFortuneNewYearHubMetadata,
  parseFortuneNewYear,
} from '@/features/fortune/utils/fortune-new-year-seo.util';

type PropsType = Readonly<{ params: Promise<{ year: string }> }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getFortuneNewYearYears().map((year) => ({ year: String(year) }));
}

export async function generateMetadata({
  params,
}: PropsType): Promise<Metadata> {
  const year = parseFortuneNewYear((await params).year);
  if (year === null) notFound();
  return buildFortuneNewYearHubMetadata(year);
}

export default async function FortuneNewYearYearPage({ params }: PropsType) {
  const year = parseFortuneNewYear((await params).year);
  if (year === null) notFound();
  return <FortuneNewYearHubComponent year={year} />;
}
