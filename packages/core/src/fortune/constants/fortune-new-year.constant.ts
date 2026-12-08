import type { FortuneCategoryKeyType } from '#core/fortune/types/fortune.type';

/**
 * 신년운세 설정. 메뉴(MENU_LIST)가 이 파일을 읽으므로 문구 풀(new-year/*)을 import하지 않는다.
 * 연도가 바뀌면 이 값과 등록부만 고친다.
 */
export const FORTUNE_NEW_YEAR_CURRENT_YEAR = 2027;

/** true면 메뉴 항목·sitemap 제외, 페이지는 noindex로 빌드. 공개 때 false */
export const FORTUNE_NEW_YEAR_COMING_SOON = false;

/** 띠별 출생 연도 목록의 시작 연도 */
export const FORTUNE_NEW_YEAR_BIRTH_START_YEAR = 1920;

export const FORTUNE_NEW_YEAR_CATEGORY_NAMES: Readonly<
  Record<FortuneCategoryKeyType, string>
> = {
  total: '총운',
  money: '재물운',
  love: '애정운',
  work: '직장운',
  health: '건강운',
};

/** MENU_LIST 운세 그룹 항목 값 (주소는 FORTUNE_ROUTES.newYear) */
export const FORTUNE_NEW_YEAR_MENU_TEXTS = {
  label: `${FORTUNE_NEW_YEAR_CURRENT_YEAR} 신년운세`,
  description: '12띠와 12별자리의 한 해 흐름을 총운과 4가지 항목으로 보기.',
  example: '예: 내 띠의 새해 총운과 재물·애정 흐름 확인',
} as const;

/** 신년 안내 문구(결정 6, 사용자 승인). 띠·별자리 상세에 쓴다 */
export const FORTUNE_NEW_YEAR_NOTICE_TEXTS = {
  tti: '이 내용은 띠마다 서비스가 쓴 일반적인 한 해 흐름이며, 생년월일로 계산한 결과가 아닙니다. 같은 띠에는 같은 내용이 보입니다.',
  starSign:
    '이 내용은 별자리마다 서비스가 쓴 일반적인 한 해 흐름이며, 생년월일로 계산한 결과가 아닙니다. 같은 별자리에는 같은 내용이 보입니다.',
} as const;
