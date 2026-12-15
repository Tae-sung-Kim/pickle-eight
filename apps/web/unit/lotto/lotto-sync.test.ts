import { afterEach, describe, expect, test, vi } from 'vitest';
import type { DhLottoApiResponseType } from '@/features/lotto/types/lotto.type';
import {
  clampToLatest,
  isValidLottoDraw,
  mapToLottoDraw,
  parseDrawRange,
  requireCronSecret,
} from '@/features/lotto/utils/lotto-sync.util';

describe('parseDrawRange', () => {
  test('정상 범위와 상한 경계(회차 수 기준)', () => {
    expect(parseDrawRange('1', '501', 501)).toEqual({
      ok: true,
      from: 1,
      to: 501,
    });
    expect(parseDrawRange('1', '502', 501)).toEqual({
      ok: false,
      reason: 'too_large',
    });
  });

  test.each([
    ['0', '5'],
    ['5', '4'],
    ['1.5', '3'],
    ['a', '3'],
  ])('잘못된 값 %s~%s은 invalid', (f, t) => {
    expect(parseDrawRange(f, t, 100)).toEqual({
      ok: false,
      reason: 'invalid',
    });
  });
});

describe('clampToLatest', () => {
  test('최신 회차 안으로 줄이고, 겹치지 않으면 null', () => {
    expect(clampToLatest(1100, 1200, 1150)).toEqual({ from: 1100, to: 1150 });
    expect(clampToLatest(2000, 2100, 1150)).toBeNull();
    expect(clampToLatest(1, 5, 0)).toBeNull();
  });
});

type RawType = DhLottoApiResponseType['data']['list'][0];

describe('mapToLottoDraw', () => {
  test('날짜를 YYYY-MM-DD로 바꾸고 당첨 번호를 오름차순으로 정렬한다', () => {
    const raw = {
      ltEpsd: 1000,
      ltRflYmd: '20220101',
      tm1WnNo: 40,
      tm2WnNo: 3,
      tm3WnNo: 12,
      tm4WnNo: 7,
      tm5WnNo: 33,
      tm6WnNo: 1,
      bnsWnNo: 9,
    } as unknown as RawType;
    const draw = mapToLottoDraw(raw);
    expect(draw.drawNumber).toBe(1000);
    expect(draw.drawDate).toBe('2022-01-01');
    expect(draw.numbers).toEqual([1, 3, 7, 12, 33, 40]);
    expect(draw.bonusNumber).toBe(9);
  });
});

describe('isValidLottoDraw', () => {
  const base = {
    ltEpsd: 1000,
    ltRflYmd: '20220101',
    tm1WnNo: 1,
    tm2WnNo: 2,
    tm3WnNo: 3,
    tm4WnNo: 4,
    tm5WnNo: 5,
    tm6WnNo: 6,
    bnsWnNo: 7,
  };
  const check = (patch: Record<string, unknown>) =>
    isValidLottoDraw(
      mapToLottoDraw({ ...base, ...patch } as unknown as RawType)
    );

  test('정상 응답은 통과한다', () => expect(check({})).toBe(true));
  test('번호가 null이면 거른다', () =>
    expect(check({ tm3WnNo: null })).toBe(false));
  test('범위 밖 번호(0, 46)는 거른다', () => {
    expect(check({ tm1WnNo: 0 })).toBe(false);
    expect(check({ bnsWnNo: 46 })).toBe(false);
  });
  test('번호가 겹치거나 보너스와 같으면 거른다', () => {
    expect(check({ tm2WnNo: 1 })).toBe(false);
    expect(check({ bnsWnNo: 6 })).toBe(false);
  });
  test('날짜 형식이 깨지면 거른다', () =>
    expect(check({ ltRflYmd: '2022-1' })).toBe(false));
});

describe('requireCronSecret', () => {
  const req = (headers: Record<string, string> = {}) =>
    new Request('http://localhost/api/lotto/sync', { headers });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test('운영에서 비밀값이 설정되지 않으면 거절한다', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('CRON_SECRET', '');
    expect(() => requireCronSecret(req())).toThrow('Unauthorized');
  });

  test('틀린 값은 거절하고 Bearer·x-cron-secret은 통과한다', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('CRON_SECRET', 's3cret');
    expect(() =>
      requireCronSecret(req({ authorization: 'Bearer no' }))
    ).toThrow('Unauthorized');
    expect(() =>
      requireCronSecret(req({ authorization: 'Bearer s3cret' }))
    ).not.toThrow();
    expect(() =>
      requireCronSecret(req({ 'x-cron-secret': 's3cret' }))
    ).not.toThrow();
  });
});
