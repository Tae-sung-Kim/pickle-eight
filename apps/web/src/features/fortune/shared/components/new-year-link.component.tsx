import {
  FORTUNE_NEW_YEAR_COMING_SOON,
  FORTUNE_NEW_YEAR_CURRENT_YEAR,
} from '@pickle-eight/core/fortune/constants/fortune-new-year.constant';
import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import Link from 'next/link';
import type { JSX } from 'react';
import { FORTUNE_NEW_YEAR_VIEW } from '@/features/fortune/constants/fortune-new-year-seo.constant';

/**
 * FortuneNewYearLinkComponent
 * - 띠별·별자리·궁합 화면의 신년운세 링크 한 줄(안내 + 링크). 준비 중이면 숨긴다. 서버 컴포넌트.
 */
export function FortuneNewYearLinkComponent({
  variant = 'single',
}: Readonly<{ variant?: 'single' | 'compatibility' }>): JSX.Element | null {
  if (FORTUNE_NEW_YEAR_COMING_SOON) return null;
  const text = FORTUNE_NEW_YEAR_VIEW.existingLink;

  return (
    <div className="sm:flex sm:flex-wrap sm:items-baseline sm:gap-x-2">
      <p className="text-sm leading-6 break-keep text-muted-foreground">
        {variant === 'compatibility' ? text.compatibilityIntro : text.intro}
      </p>
      <Link
        href={FORTUNE_ROUTES.newYear}
        className="inline-flex min-h-11 items-center rounded-sm text-base font-medium break-keep text-primary underline underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
      >
        {text.label(FORTUNE_NEW_YEAR_CURRENT_YEAR)}
      </Link>
    </div>
  );
}
