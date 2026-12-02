import { calculateManAge } from '@pickle-eight/core/shared/lib/date';
import { describe, expect, test } from 'vitest';
import {
  DATE_TOOLS_AGE,
  DATE_TOOLS_LUNAR,
} from '@/features/date-tools/constants/date-tools-copy.constant';
import {
  getDateToolsAgeResult,
  getDateToolsLunarToSolarResult,
  getDateToolsSolarToLunarResult,
} from '@/features/date-tools/utils/date-tools.util';
import { collectTexts } from '../helpers/copy-check.util';

const ymd = (year: number, month: number, day: number) => ({
  year,
  month,
  day,
});

describe('calculateManAge', () => {
  test('생일 하루 전은 한 살 적다', () => {
    expect(calculateManAge(ymd(2000, 6, 15), ymd(2026, 6, 14))).toBe(25);
    expect(calculateManAge(ymd(2000, 6, 15), ymd(2026, 6, 15))).toBe(26);
  });

  test('2월 29일생은 평년에 3월 1일부터 한 살 늘어난다', () => {
    expect(calculateManAge(ymd(2000, 2, 29), ymd(2027, 2, 28))).toBe(26);
    expect(calculateManAge(ymd(2000, 2, 29), ymd(2027, 3, 1))).toBe(27);
    expect(calculateManAge(ymd(2000, 2, 29), ymd(2028, 2, 29))).toBe(28);
  });
});

describe('getDateToolsAgeResult', () => {
  const today = '2026-12-01';

  test('정상 입력은 만 나이와 연 나이를 돌려준다', () => {
    expect(getDateToolsAgeResult('2000-06-15', '2026-06-15', today)).toEqual({
      ok: true,
      manAge: 26,
      yearAge: 26,
    });
  });

  test('오류 종류별로 던지지 않고 코드를 돌려준다', () => {
    const error = (birth: string, base: string) => {
      const r = getDateToolsAgeResult(birth, base, today);
      return r.ok ? null : r.error;
    };
    expect(error('', '2026-06-15')).toBe('empty');
    expect(error('2000-02-30', '2026-06-15')).toBe('invalid-date');
    expect(error('2027-01-01', '2026-06-15')).toBe('future-birth');
    expect(error('2000-06-15', '1999-01-01')).toBe('base-before-birth');
    // 미래 생년월일이면서 기준일이 더 앞이면 미래 생년월일이 먼저다
    expect(error('2027-01-01', '2020-01-01')).toBe('future-birth');
  });
});

describe('음력·양력 변환', () => {
  test('설날과 윤달이 알려진 값과 같다', () => {
    const newYear = getDateToolsSolarToLunarResult('2025-01-29');
    expect(newYear).toMatchObject({
      ok: true,
      lunar: { year: 2025, month: 1, day: 1, isLeapMonth: false },
    });
    const leap = getDateToolsSolarToLunarResult('2025-07-25');
    expect(leap).toMatchObject({
      ok: true,
      lunar: { year: 2025, month: 6, day: 1, isLeapMonth: true },
    });
    expect(getDateToolsLunarToSolarResult('2025', '1', '1', false)).toEqual({
      ok: true,
      solar: ymd(2025, 1, 29),
    });
    expect(getDateToolsLunarToSolarResult('2025', '6', '1', true)).toEqual({
      ok: true,
      solar: ymd(2025, 7, 25),
    });
  });

  test('양력 경계는 표 안과 밖이 갈린다', () => {
    const code = (key: string) => {
      const r = getDateToolsSolarToLunarResult(key);
      return r.ok ? 'ok' : r.error;
    };
    expect(code('1919-02-01')).toBe('ok');
    expect(code('1919-01-31')).toBe('out-of-table');
    expect(code('2050-01-22')).toBe('ok');
    expect(code('2050-01-23')).toBe('out-of-table');
    expect(code('')).toBe('empty');
    expect(code('2025-02-29')).toBe('invalid-date');
  });

  test('음력 입력 오류는 코드로 돌려준다', () => {
    const code = (y: string, m: string, d: string, leap = false) => {
      const r = getDateToolsLunarToSolarResult(y, m, d, leap);
      return r.ok ? 'ok' : r.error;
    };
    expect(code('2024', '6', '1', true)).toBe('lunar-no-leap');
    expect(code('2025', '1', '31')).toBe('lunar-invalid-day');
    expect(code('abc', '1', '1')).toBe('invalid-date');
    expect(code('2025', '', '1')).toBe('empty');
    expect(code('1919', '1', '1')).toBe('ok');
    expect(code('1918', '12', '30')).toBe('out-of-table');
    expect(code('2049', '12', '29')).toBe('ok');
    expect(code('2050', '1', '1')).toBe('out-of-table');
  });

  test('음력→양력→음력으로 되돌아온다', () => {
    const solar = getDateToolsLunarToSolarResult('2025', '6', '1', true);
    if (!solar.ok) throw new Error('변환 실패');
    const key = `${solar.solar.year}-${String(solar.solar.month).padStart(2, '0')}-${String(solar.solar.day).padStart(2, '0')}`;
    expect(getDateToolsSolarToLunarResult(key)).toMatchObject({
      lunar: { year: 2025, month: 6, day: 1, isLeapMonth: true },
    });
  });
});

describe('문구', () => {
  test('"세는 나이"를 쓰지 않는다', () => {
    const texts = collectTexts([
      ['AGE', DATE_TOOLS_AGE],
      ['LUNAR', DATE_TOOLS_LUNAR],
    ]);
    expect(texts.length).toBeGreaterThan(10);
    for (const { where, text } of texts) {
      expect(text, where).not.toContain('세는 나이');
    }
  });
});
