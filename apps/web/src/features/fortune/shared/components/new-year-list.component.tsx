import { FORTUNE_STAR_SIGNS } from '@pickle-eight/core/fortune/constants/fortune-star-sign.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import type { FortuneStarSignKeyType } from '@pickle-eight/core/fortune/types/fortune.type';
import type { FortuneNewYearKindType } from '@pickle-eight/core/fortune/types/fortune-new-year.type';
import {
  getFortuneNewYearEntry,
  getFortuneNewYearInfo,
} from '@pickle-eight/core/fortune/utils/fortune-new-year.util';
import Link from 'next/link';
import { type JSX, useId } from 'react';
import { FORTUNE_NEW_YEAR_VIEW } from '@/features/fortune/constants/fortune-new-year-seo.constant';
import {
  type FortuneNewYearItemKeyType,
  formatStarSignRange,
  getFortuneNewYearDetailPath,
} from '@/features/fortune/utils/fortune-new-year-seo.util';

type ListPropsType = Readonly<{
  year: number;
  kind: FortuneNewYearKindType;
  /** card: 이름 + 요약(허브), compact: 이름만(상세) */
  variant: 'card' | 'compact';
  title: string;
  /** compact에서 링크가 아닌 현재 항목 표시 */
  currentKey?: FortuneNewYearItemKeyType;
}>;

const BASE =
  'rounded-lg border bg-card transition-colors duration-150 motion-reduce:transition-none';
const FOCUS =
  'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none';
const CURRENT = 'border-menu-fortune bg-menu-fortune/10 text-foreground';

/**
 * FortuneNewYearListComponent
 * - 문구가 채워진 띠·별자리만 링크 목록으로 보인다. 하나도 없으면 h2째 숨긴다. 서버 컴포넌트.
 */
export function FortuneNewYearListComponent({
  year,
  kind,
  variant,
  title,
  currentKey,
}: ListPropsType): JSX.Element | null {
  const headingId = useId();
  const items = (kind === 'tti' ? FORTUNE_ZODIAC : FORTUNE_STAR_SIGNS).flatMap(
    (item) => {
      const entry = getFortuneNewYearEntry(year, kind, item.key);
      return entry ? [{ ...item, summary: entry.summary }] : [];
    }
  );
  if (items.length === 0) return null;
  const yearTtiKey = getFortuneNewYearInfo(year).ttiKey;

  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <h2
        id={headingId}
        className="text-xl leading-tight font-semibold break-keep text-foreground sm:text-2xl"
      >
        {title}
      </h2>
      <ul
        className={
          variant === 'card'
            ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3'
            : 'grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6'
        }
      >
        {items.map((item) => {
          const href = getFortuneNewYearDetailPath(year, kind, item.key);
          if (variant === 'compact') {
            return (
              <li key={item.key}>
                {item.key === currentKey ? (
                  <span
                    aria-current="true"
                    className={`${BASE} ${CURRENT} flex min-h-11 items-center justify-center px-2 text-center text-base font-semibold break-keep`}
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={href}
                    className={`${BASE} flex min-h-11 items-center justify-center border-border px-2 text-center text-base break-keep text-foreground hover:border-primary ${FOCUS}`}
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            );
          }
          const isYearTti = kind === 'tti' && item.key === yearTtiKey;
          return (
            <li key={item.key}>
              <Link
                href={href}
                className={`${BASE} block h-full min-h-11 space-y-1 p-4 hover:border-primary ${FOCUS} ${isYearTti ? CURRENT : 'border-border'}`}
              >
                <span className="block text-base leading-snug font-semibold break-keep text-foreground">
                  {item.name}
                </span>
                {isYearTti && (
                  <span className="block text-xs text-foreground tabular-nums">
                    {FORTUNE_NEW_YEAR_VIEW.currentTtiBadge(year)}
                  </span>
                )}
                {kind === 'starSign' && (
                  <span className="block text-sm leading-6 whitespace-nowrap text-muted-foreground tabular-nums">
                    {formatStarSignRange(item.key as FortuneStarSignKeyType)}
                  </span>
                )}
                <span
                  className={`block text-sm leading-6 break-keep ${isYearTti ? 'text-foreground' : 'text-muted-foreground'}`}
                >
                  {item.summary}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
