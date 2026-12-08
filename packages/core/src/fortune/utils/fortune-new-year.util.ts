import {
  FORTUNE_NEW_YEAR_BIRTH_START_YEAR,
  FORTUNE_NEW_YEAR_CURRENT_YEAR,
} from '#core/fortune/constants/fortune-new-year.constant';
import { FORTUNE_ROUTES } from '#core/fortune/constants/fortune-route.constant';
import {
  FORTUNE_SAJU_BRANCHES,
  FORTUNE_SAJU_STEMS,
} from '#core/fortune/constants/fortune-saju.constant';
import { FORTUNE_NEW_YEAR_COPY } from '#core/fortune/constants/new-year/fortune-new-year-copy.constant';
import type {
  FortuneCategoryKeyType,
  FortuneStarSignKeyType,
  FortuneTtiKeyType,
} from '#core/fortune/types/fortune.type';
import type {
  FortuneNewYearBundleType,
  FortuneNewYearEntryType,
  FortuneNewYearKindType,
} from '#core/fortune/types/fortune-new-year.type';
import { getYearPillar } from '#core/fortune/utils/fortune-saju.util';
import { getTtiKeyByYear } from '#core/fortune/utils/fortune-tti.util';

/** 항목 절 순서. total은 항상 첫 절 */
const CATEGORY_ORDER: readonly FortuneCategoryKeyType[] = [
  'total',
  'money',
  'love',
  'work',
  'health',
];

/** 연도 → 간지와 띠. 예: 2027 → { ganji: '정미(丁未)', ganjiKo: '정미', ttiKey: 'goat' } */
export function getFortuneNewYearInfo(year: number): Readonly<{
  ganji: string;
  ganjiKo: string;
  ttiKey: FortuneTtiKeyType;
}> {
  const { stem, branch } = getYearPillar(year);
  const s = FORTUNE_SAJU_STEMS[stem];
  const b = FORTUNE_SAJU_BRANCHES[branch];
  const ganjiKo = `${s.ko}${b.ko}`;
  return {
    ganji: `${ganjiKo}(${s.hanja}${b.hanja})`,
    ganjiKo,
    ttiKey: getTtiKeyByYear(year),
  };
}

/** 공개 연도(등록부에 있고 CURRENT_YEAR 이하), 오름차순 */
export function getFortuneNewYearYears(): readonly number[] {
  return Object.keys(FORTUNE_NEW_YEAR_COPY)
    .map(Number)
    .filter((y) => y <= FORTUNE_NEW_YEAR_CURRENT_YEAR)
    .sort((a, b) => a - b);
}

function getBundle(year: number): FortuneNewYearBundleType | null {
  return getFortuneNewYearYears().includes(year)
    ? FORTUNE_NEW_YEAR_COPY[year]
    : null;
}

/** 요약·총운이 공백 제거 후 비어 있으면 null(상세 404, 목록·sitemap 제외) */
export function getFortuneNewYearEntry(
  year: number,
  kind: FortuneNewYearKindType,
  key: FortuneTtiKeyType | FortuneStarSignKeyType
): FortuneNewYearEntryType | null {
  const group: Readonly<Record<string, FortuneNewYearEntryType | undefined>> =
    getBundle(year)?.[kind] ?? {};
  const entry = group[key];
  return entry?.summary.trim() && entry.total.trim() ? entry : null;
}

/** 보여 줄 키 목록(필수 문구가 채워진 것만). 허브 목록·sitemap·generateStaticParams용 */
export function getFortuneNewYearKeys<K extends FortuneNewYearKindType>(
  year: number,
  kind: K
): readonly (K extends 'tti' ? FortuneTtiKeyType : FortuneStarSignKeyType)[] {
  return Object.keys(getBundle(year)?.[kind] ?? {}).filter((key) =>
    getFortuneNewYearEntry(
      year,
      kind,
      key as FortuneTtiKeyType | FortuneStarSignKeyType
    )
  ) as never;
}

/** 채워진 절만, 순서대로. 선택 절이 비면 그 절만 빠진다 */
export function getFortuneNewYearSections(
  entry: FortuneNewYearEntryType
): readonly { key: FortuneCategoryKeyType; text: string }[] {
  return CATEGORY_ORDER.flatMap((key) => {
    const text = entry[key]?.trim();
    return text ? [{ key, text }] : [];
  });
}

/** 띠별 출생 연도: 1920년~기준 연도 중 해당 띠인 해, 오름차순 */
export function getFortuneNewYearBirthYears(
  ttiKey: FortuneTtiKeyType,
  untilYear: number = FORTUNE_NEW_YEAR_CURRENT_YEAR
): readonly number[] {
  const years: number[] = [];
  for (let y = FORTUNE_NEW_YEAR_BIRTH_START_YEAR; y <= untilYear; y += 1) {
    if (getTtiKeyByYear(y) === ttiKey) years.push(y);
  }
  return years;
}

/** 연도 경로. CURRENT_YEAR면 허브 경로(canonical 중복 방지) */
export function getFortuneNewYearPath(year: number): string {
  return year === FORTUNE_NEW_YEAR_CURRENT_YEAR
    ? FORTUNE_ROUTES.newYear
    : `${FORTUNE_ROUTES.newYear}/${year}`;
}
