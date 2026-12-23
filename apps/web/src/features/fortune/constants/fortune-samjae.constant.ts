import type { FortuneTtiKeyType } from '@pickle-eight/core/fortune/types/fortune.type';

export type SamjaePhaseType = 'deul' | 'nul' | 'nal';

export type SamjaeStartKeyType = 'tiger' | 'monkey' | 'pig' | 'snake';

/** 삼재 3년의 단계 순서. 첫 해 들삼재, 둘째 해 눌삼재, 셋째 해 날삼재 */
export const SAMJAE_PHASES: readonly SamjaePhaseType[] = ['deul', 'nul', 'nal'];

export const SAMJAE_PHASE_NAMES: Readonly<Record<SamjaePhaseType, string>> = {
  deul: '들삼재',
  nul: '눌삼재',
  nal: '날삼재',
};

/** 들삼재가 되는 해의 띠 -> 그 삼재를 겪는 띠 3개. 삼재 해는 시작 띠부터 연속 3개 지지 */
export const SAMJAE_GROUPS: Readonly<
  Record<SamjaeStartKeyType, readonly FortuneTtiKeyType[]>
> = {
  tiger: ['monkey', 'rat', 'dragon'],
  monkey: ['tiger', 'horse', 'dog'],
  pig: ['snake', 'rooster', 'ox'],
  snake: ['pig', 'rabbit', 'goat'],
};

/** 기존 규칙("보장"은 부정문이라도 금지)에 맞춰 plan 문구의 "보장"을 "약속"으로 바꿨다. PM 확인 필요 */
export const SAMJAE_NOTICES = [
  '재미로 보는 전통 풍속입니다.',
  '결과는 실제 일을 약속하지 않습니다.',
] as const;

/** 연도 자리는 함수 인자. 화면과 FAQPage JSON-LD가 같은 값을 쓴다 */
export const SAMJAE_SEO = {
  title: (searchYear: number) =>
    `${searchYear} 삼재 띠 - 들삼재·눌삼재·날삼재 삼재 계산기`,
  description: (year: number) =>
    `${year}년과 ${year + 1}년에 삼재인 띠와 들삼재·눌삼재·날삼재 3년 구간을 띠만 골라 바로 확인합니다. 12띠별 삼재 연도 표와 입춘 기준 안내를 함께 봅니다. 재미로 보는 전통 풍속입니다.`,
  keywords: (searchYear: number) => [
    `${searchYear} 삼재`,
    '삼재 띠',
    '들삼재 눌삼재 날삼재',
    '삼재 계산기',
    '삼재',
  ],
  ogAlt: (searchYear: number) => `${searchYear} 삼재 띠 계산기`,
  breadcrumbName: '삼재 계산기',
} as const;
