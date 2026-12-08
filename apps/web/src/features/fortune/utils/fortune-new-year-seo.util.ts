import {
  FORTUNE_NEW_YEAR_COMING_SOON,
  FORTUNE_NEW_YEAR_CURRENT_YEAR,
} from '@pickle-eight/core/fortune/constants/fortune-new-year.constant';
import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import {
  FORTUNE_STAR_SIGN_GUIDE_RANGES,
  FORTUNE_STAR_SIGNS,
} from '@pickle-eight/core/fortune/constants/fortune-star-sign.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import type {
  FortuneStarSignKeyType,
  FortuneTtiKeyType,
} from '@pickle-eight/core/fortune/types/fortune.type';
import type { FortuneNewYearKindType } from '@pickle-eight/core/fortune/types/fortune-new-year.type';
import { getSeollalDate } from '@pickle-eight/core/fortune/utils/fortune-lunar.util';
import {
  getFortuneNewYearEntry,
  getFortuneNewYearInfo,
  getFortuneNewYearKeys,
  getFortuneNewYearPath,
  getFortuneNewYearYears,
} from '@pickle-eight/core/fortune/utils/fortune-new-year.util';
import { getSolarTermTime } from '@pickle-eight/core/fortune/utils/fortune-solar-term.util';
import type { Metadata } from 'next';
import { FORTUNE_NEW_YEAR_SEO } from '@/features/fortune/constants/fortune-new-year-seo.constant';
import { FORTUNE_BREADCRUMB_GROUP } from '@/features/fortune/constants/fortune-seo.constant';
import { buildMetadata, canonicalUrl, SITE_NAME } from '@/lib/seo';

/** 입춘의 절기 인덱스 */
const IPCHUN_INDEX = 2;

export type FortuneNewYearItemKeyType =
  | FortuneTtiKeyType
  | FortuneStarSignKeyType;

const KIND_SEGMENT: Readonly<Record<FortuneNewYearKindType, string>> = {
  tti: 'tti',
  starSign: 'star-sign',
};

export function getFortuneNewYearDetailPath(
  year: number,
  kind: FortuneNewYearKindType,
  key: FortuneNewYearItemKeyType
): string {
  return `${FORTUNE_ROUTES.newYear}/${year}/${KIND_SEGMENT[kind]}/${key}`;
}

/** 공개 연도만 통과. 아니면 null */
export function parseFortuneNewYear(value: string): number | null {
  const year = Number(value);
  return /^\d{4}$/.test(value) && getFortuneNewYearYears().includes(year)
    ? year
    : null;
}

/** 요약·총운이 채워진 키만 통과. 아니면 null */
export function parseFortuneNewYearKey(
  year: number,
  kind: FortuneNewYearKindType,
  value: string
): FortuneNewYearItemKeyType | null {
  const keys: readonly string[] = getFortuneNewYearKeys(year, kind);
  return keys.includes(value) ? (value as FortuneNewYearItemKeyType) : null;
}

/** 입춘·설날 "2월 4일". 표 범위 밖이면 null(날짜 문장만 뺀다) */
export function getFortuneNewYearDates(year: number): Readonly<{
  ipchun: string | null;
  seollal: string | null;
}> {
  const term = getSolarTermTime(year, IPCHUN_INDEX);
  let seollal: string | null = null;
  try {
    const { month, day } = getSeollalDate(year);
    seollal = `${month}월 ${day}일`;
  } catch {
    // 음력 표 범위 밖
  }
  return {
    ipchun: term ? `${term.month}월 ${term.day}일` : null,
    seollal,
  };
}

/** "3.21~4.19" -> "3월 21일~4월 19일" */
export function formatStarSignRange(key: FortuneStarSignKeyType): string {
  return FORTUNE_STAR_SIGN_GUIDE_RANGES[key].replace(
    /(\d+)\.(\d+)/g,
    '$1월 $2일'
  );
}

export function getFortuneNewYearItemName(
  kind: FortuneNewYearKindType,
  key: FortuneNewYearItemKeyType
): string {
  const items: readonly { key: string; name: string }[] =
    kind === 'tti' ? FORTUNE_ZODIAC : FORTUNE_STAR_SIGNS;
  return items.find((i) => i.key === key)?.name ?? '';
}

/** 사이트맵 경로. 준비 중이면 빈 목록, 최신 연도 허브는 메뉴 항목으로 들어가므로 뺀다 */
export function getFortuneNewYearPaths(): readonly string[] {
  if (FORTUNE_NEW_YEAR_COMING_SOON) return [];
  return getFortuneNewYearYears().flatMap((year) => [
    ...(year === FORTUNE_NEW_YEAR_CURRENT_YEAR
      ? []
      : [getFortuneNewYearPath(year)]),
    ...(['tti', 'starSign'] as const).flatMap((kind) =>
      getFortuneNewYearKeys(year, kind).map((key) =>
        getFortuneNewYearDetailPath(year, kind, key)
      )
    ),
  ]);
}

/** 준비 중이면 noindex */
const robots = (): Pick<Metadata, 'robots'> =>
  FORTUNE_NEW_YEAR_COMING_SOON
    ? { robots: { index: false, follow: false } }
    : {};

export function buildFortuneNewYearHubMetadata(year: number): Metadata {
  const seo = FORTUNE_NEW_YEAR_SEO.hub;
  const info = getFortuneNewYearInfo(year);
  return {
    ...buildMetadata({
      title: seo.title(year),
      description: seo.description(
        year,
        info.ganjiKo,
        getFortuneNewYearItemName('tti', info.ttiKey)
      ),
      pathname: getFortuneNewYearPath(year),
      keywords: [...seo.keywords(year)],
      ogImage: { alt: seo.ogAlt(year) },
    }),
    ...robots(),
  };
}

/** 상세 메타. 요약은 문구 조회로 얻는다 */
export function buildFortuneNewYearDetailMetadata(
  year: number,
  kind: FortuneNewYearKindType,
  key: FortuneNewYearItemKeyType
): Metadata {
  const summary = getFortuneNewYearEntry(year, kind, key)?.summary.trim() ?? '';
  const name = getFortuneNewYearItemName(kind, key);
  const seo = FORTUNE_NEW_YEAR_SEO[kind];
  const title =
    kind === 'tti'
      ? FORTUNE_NEW_YEAR_SEO.tti.title(
          year,
          getFortuneNewYearInfo(year).ganjiKo,
          name
        )
      : FORTUNE_NEW_YEAR_SEO.starSign.title(year, name);
  return {
    ...buildMetadata({
      title,
      description: seo.description(year, name, summary),
      pathname: getFortuneNewYearDetailPath(year, kind, key),
      keywords: [...seo.keywords(year, name)],
      ogImage: { alt: seo.ogAlt(year, name) },
    }),
    ...robots(),
  };
}

/** 홈 > 운세 > 신년운세 [> current] */
export function buildFortuneNewYearBreadcrumb(
  year: number,
  current?: Readonly<{ name: string; pathname: string }>
): ReadonlyArray<{ name: string; item: string }> {
  return [
    { name: SITE_NAME, item: canonicalUrl('/') },
    {
      name: FORTUNE_BREADCRUMB_GROUP.name,
      item: canonicalUrl(FORTUNE_BREADCRUMB_GROUP.pathname),
    },
    {
      name: FORTUNE_NEW_YEAR_SEO.breadcrumbName,
      item: canonicalUrl(getFortuneNewYearPath(year)),
    },
    ...(current
      ? [{ name: current.name, item: canonicalUrl(current.pathname) }]
      : []),
  ];
}
