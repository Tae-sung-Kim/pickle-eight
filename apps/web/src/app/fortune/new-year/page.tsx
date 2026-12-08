import { FORTUNE_NEW_YEAR_CURRENT_YEAR } from '@pickle-eight/core/fortune/constants/fortune-new-year.constant';
import type { Metadata } from 'next';
import { FortuneNewYearHubComponent } from '@/features/fortune/new-year-hub/components/root.component';
import { buildFortuneNewYearHubMetadata } from '@/features/fortune/utils/fortune-new-year-seo.util';

export const metadata: Metadata = buildFortuneNewYearHubMetadata(
  FORTUNE_NEW_YEAR_CURRENT_YEAR
);

export default function FortuneNewYearPage() {
  return <FortuneNewYearHubComponent year={FORTUNE_NEW_YEAR_CURRENT_YEAR} />;
}
