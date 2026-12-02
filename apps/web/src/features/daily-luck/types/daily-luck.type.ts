import type {
  FortuneStarSignKeyType,
  FortuneTtiKeyType,
} from '@pickle-eight/core/fortune/types/fortune.type';
import type { MealKeyType } from '@pickle-eight/core/meal/types/meal.type';

/** 운세 선택값. 띠 12개 또는 별자리 12개 중 하나 */
export type DailyLuckSelectionType =
  | Readonly<{ kind: 'tti'; key: FortuneTtiKeyType }>
  | Readonly<{ kind: 'star-sign'; key: FortuneStarSignKeyType }>;

export type DailyLuckFortuneType = Readonly<{
  name: string;
  summary: string;
  color: string;
  numbers: readonly number[];
  detailPath: string;
}>;

export type DailyLuckTarotType = Readonly<{
  name: string;
  isReversed: boolean;
  /** 요약의 첫 문장 */
  sentence: string;
}>;

/** 공유 카드 본문. 생년월일·이름·질문·로또 번호는 없다 */
export type DailyLuckShareBodyType = Readonly<{
  dateKey: string;
  tarot: DailyLuckTarotType;
  /** 선택·동의 전이면 null이고 카드에서 칸이 빠진다 */
  fortune: DailyLuckFortuneType | null;
  /** 범위 밖이면 null */
  isNoSonDay: boolean | null;
  /** 보이는 끼니(한국 시간 시각대) */
  mealKey: MealKeyType;
  /** 대표 1개 + 대안 최대 2개. 후보가 없으면 빈 배열 */
  mealNames: readonly string[];
}>;
