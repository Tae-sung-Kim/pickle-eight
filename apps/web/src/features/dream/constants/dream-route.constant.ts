export const DREAM_HUB_PATH = '/dream';

/** 띠별 운세 경로. fortune 기능을 import하지 않고 경로 문자열만 쓴다 */
export const DREAM_TTI_PATH = '/fortune/tti';

/** 12지 동물 소재 slug → 띠 운세 key. 이름이 다른 3개(cow, sheep, chicken)만 바꾼다 */
export const DREAM_TTI_KEY_BY_SLUG: Readonly<Record<string, string>> = {
  rat: 'rat',
  cow: 'ox',
  tiger: 'tiger',
  rabbit: 'rabbit',
  snake: 'snake',
  horse: 'horse',
  sheep: 'goat',
  monkey: 'monkey',
  chicken: 'rooster',
  dog: 'dog',
  pig: 'pig',
};
