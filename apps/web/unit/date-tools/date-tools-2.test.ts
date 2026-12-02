import {
  getFortuneStarSignCalculatorResult,
  getFortuneTtiCalculatorResult,
} from '@pickle-eight/core/fortune/utils/fortune-calculator.util';
import { describe, expect, test } from 'vitest';
import {
  getDateToolsDiffResult,
  getDateToolsShiftResult,
} from '@/features/date-tools/utils/date-tools.util';

const TODAY = '2026-12-01';
const EARLY = { hour: 0, minute: 0 };
const LATE = { hour: 23, minute: 59 };

describe('띠 계산기', () => {
  test('입춘 전·후는 시각 없이도 정해진다', () => {
    expect(
      getFortuneTtiCalculatorResult('2025-02-01', TODAY, null)
    ).toMatchObject({ ok: true, kind: 'single', key: 'dragon' });
    expect(
      getFortuneTtiCalculatorResult('2025-02-05', TODAY, null)
    ).toMatchObject({ ok: true, kind: 'single', key: 'snake' });
  });

  test('입춘 당일은 시각이 필요하고 시각을 넣으면 하나로 정해진다', () => {
    expect(
      getFortuneTtiCalculatorResult('2025-02-03', TODAY, null)
    ).toMatchObject({
      ok: true,
      kind: 'need-time',
      before: 'dragon',
      after: 'snake',
    });
    expect(
      getFortuneTtiCalculatorResult('2025-02-03', TODAY, EARLY)
    ).toMatchObject({ kind: 'single', key: 'dragon' });
    expect(
      getFortuneTtiCalculatorResult('2025-02-03', TODAY, LATE)
    ).toMatchObject({ kind: 'single', key: 'snake' });
  });
});

describe('별자리 계산기', () => {
  test('경계일이 아닌 날은 바로 정해진다', () => {
    expect(
      getFortuneStarSignCalculatorResult('2026-04-10', TODAY, null)
    ).toMatchObject({ ok: true, kind: 'single', key: 'aries' });
  });

  test('경계일은 시각이 필요하고 시각 전·후가 갈린다', () => {
    expect(
      getFortuneStarSignCalculatorResult('2026-03-20', TODAY, null)
    ).toMatchObject({ ok: true, kind: 'need-time' });
    expect(
      getFortuneStarSignCalculatorResult('2026-03-20', TODAY, EARLY)
    ).toMatchObject({ kind: 'single', key: 'pisces' });
    expect(
      getFortuneStarSignCalculatorResult('2026-03-20', TODAY, LATE)
    ).toMatchObject({ kind: 'single', key: 'aries' });
  });
});

describe('띠·별자리 공통 오류', () => {
  test.each([
    ['', 'empty'],
    ['2025-02-30', 'invalid-date'],
    ['1919-12-31', 'before-min'],
    ['2029-01-01', 'after-max'],
    ['2026-12-02', 'future'],
  ])('%s → %s', (key, error) => {
    expect(getFortuneTtiCalculatorResult(key, TODAY, null)).toEqual({
      ok: false,
      error,
    });
    expect(getFortuneStarSignCalculatorResult(key, TODAY, null)).toEqual({
      ok: false,
      error,
    });
  });
});

describe('날짜 차이', () => {
  test('끝 − 시작을 일수로 돌려준다(음수 가능)', () => {
    expect(getDateToolsDiffResult('2024-12-31', '2025-01-01')).toEqual({
      ok: true,
      days: 1,
    });
    expect(getDateToolsDiffResult('2025-01-02', '2025-01-01')).toEqual({
      ok: true,
      days: -1,
    });
    expect(getDateToolsDiffResult('2000-02-28', '2000-03-01')).toEqual({
      ok: true,
      days: 2,
    });
  });

  test('범위·형식 오류는 코드로 돌려준다', () => {
    const code = (a: string, b: string) => {
      const r = getDateToolsDiffResult(a, b);
      return r.ok ? 'ok' : r.error;
    };
    expect(code('', '2025-01-01')).toBe('empty');
    expect(code('1899-12-31', '2025-01-01')).toBe('out-of-range');
    expect(code('2025-01-01', '2101-01-01')).toBe('out-of-range');
    expect(code('1900-02-29', '2025-01-01')).toBe('invalid-date');
    expect(code('2100-02-29', '2025-01-01')).toBe('invalid-date');
    expect(code('2000-02-29', '2025-01-01')).toBe('ok');
  });
});

describe('N일 후·전', () => {
  test('날짜와 요일(일요일 0)을 돌려준다', () => {
    expect(getDateToolsShiftResult('2024-12-31', '1', 'after')).toMatchObject({
      ok: true,
      dateKey: '2025-01-01',
      weekdayIndex: 3,
    });
    expect(getDateToolsShiftResult('2000-02-28', '1', 'after')).toMatchObject({
      dateKey: '2000-02-29',
    });
    expect(getDateToolsShiftResult('2025-01-01', '1', 'before')).toMatchObject({
      dateKey: '2024-12-31',
    });
  });

  test('잘못된 일수와 범위 밖은 코드로 돌려준다', () => {
    const code = (base: string, days: string, d: 'after' | 'before') => {
      const r = getDateToolsShiftResult(base, days, d);
      return r.ok ? 'ok' : r.error;
    };
    expect(code('2025-01-01', '', 'after')).toBe('empty');
    expect(code('2025-01-01', '36501', 'after')).toBe('invalid-days');
    expect(code('2025-01-01', '-1', 'after')).toBe('invalid-days');
    expect(code('2025-01-01', '1.5', 'after')).toBe('invalid-days');
    expect(code('2025-01-01', 'abc', 'after')).toBe('invalid-days');
    expect(code('2100-12-31', '1', 'after')).toBe('result-out-of-range');
    expect(code('1900-01-01', '1', 'before')).toBe('result-out-of-range');
  });
});
