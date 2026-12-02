import { afterEach, describe, expect, test, vi } from 'vitest';
import type { DhLottoApiResponseType } from '@/features/lotto/types/lotto.type';
import {
  mapToLottoDraw,
  requireCronSecret,
} from '@/features/lotto/utils/lotto-sync.util';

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
