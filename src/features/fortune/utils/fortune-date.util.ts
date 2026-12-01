import {
  calculateManAge,
  compareYmd,
  fromJulianDayNumber,
  isValidSolarDate,
  parseDateKey,
  toJulianDayNumber,
} from '@/lib/date';

export {
  compareYmd,
  fromJulianDayNumber,
  isValidSolarDate,
  parseDateKey,
  toJulianDayNumber,
};

/** 만 나이. 공용 `calculateManAge`와 같다(today = KST 오늘) */
export const calculateFortuneManAge = calculateManAge;
