/** 연도 달력(/calendar/[year]) 1차 지원 연도. 신년운세 연도 상수와 따로 관리한다 */
export const CALENDAR_YEARS: readonly number[] = [2027, 2028];

export const CALENDAR_PATH = '/calendar';

/** 24절기 이름. 인덱스는 solar-term-table과 같다(0 소한 ... 23 동지) */
export const CALENDAR_SOLAR_TERM_NAMES: readonly string[] = [
  '소한',
  '대한',
  '입춘',
  '우수',
  '경칩',
  '춘분',
  '청명',
  '곡우',
  '입하',
  '소만',
  '망종',
  '하지',
  '소서',
  '대서',
  '입추',
  '처서',
  '백로',
  '추분',
  '한로',
  '상강',
  '입동',
  '소설',
  '대설',
  '동지',
];

export const CALENDAR_ICHUN_INDEX = 2;
