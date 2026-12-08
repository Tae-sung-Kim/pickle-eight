import type {
  FortuneCategoryKeyType,
  FortuneStarSignKeyType,
  FortuneTtiKeyType,
} from '#core/fortune/types/fortune.type';

/** 띠 하나 또는 별자리 하나의 신년 문구. 요약·총운은 필수(비면 상세 숨김), 나머지는 비면 그 절만 숨김 */
export type FortuneNewYearEntryType = Readonly<
  {
    summary: string;
    total: string;
  } & Partial<Record<Exclude<FortuneCategoryKeyType, 'total'>, string>>
>;

/** 한 해 묶음. 일부 키만 있어도 된다 */
export type FortuneNewYearBundleType = Readonly<{
  tti: Readonly<Partial<Record<FortuneTtiKeyType, FortuneNewYearEntryType>>>;
  starSign: Readonly<
    Partial<Record<FortuneStarSignKeyType, FortuneNewYearEntryType>>
  >;
}>;

/** 연도 숫자 → 묶음 */
export type FortuneNewYearRegistryType = Readonly<
  Record<number, FortuneNewYearBundleType>
>;

export type FortuneNewYearKindType = 'tti' | 'starSign';
