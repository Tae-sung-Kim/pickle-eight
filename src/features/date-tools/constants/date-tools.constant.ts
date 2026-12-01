export const DATE_TOOLS_AGE_PATH = '/age-calculator';
export const DATE_TOOLS_LUNAR_PATH = '/lunar-converter';

/** 지원 범위. 음력 표(LUNAR_TABLE 1919~2049) 끝에 맞춘다. 경계는 단위 테스트가 표로 확인한다 */
export const DATE_TOOLS_RANGE = {
  solarMin: '1919-02-01',
  solarMax: '2050-01-22',
  lunarMinYear: 1919,
  lunarMaxYear: 2049,
} as const;

export const DATE_TOOLS_DATE_PATH = '/date-calculator';

/** 날짜 계산기 지원 범위와 N일 상한 */
export const DATE_TOOLS_DATE_RANGE = {
  min: '1900-01-01',
  max: '2100-12-31',
  maxDays: 36500,
} as const;
