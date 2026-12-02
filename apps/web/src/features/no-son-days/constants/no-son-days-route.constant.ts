/** 표시 범위: 2026-01-01 ~ 2049-12-31 */
export const NO_SON_DAYS_MIN_YEAR = 2026;
export const NO_SON_DAYS_MAX_YEAR = 2049;

export const NO_SON_DAYS_HUB_PATH = '/no-son-days';
export const NO_SON_DAYS_MOVING_PATH = `${NO_SON_DAYS_HUB_PATH}/moving`;
/** 허브 계산 설명 section id (이사 페이지 앵커) */
export const NO_SON_DAYS_RULE_GUIDE_ID = 'rule-guide';

/** 음력 날짜 끝자리가 이 값이면 손 없는 날 (9, 10, 19, 20, 29, 30일) */
export const NO_SON_LUNAR_LAST_DIGITS: readonly number[] = [9, 0];
