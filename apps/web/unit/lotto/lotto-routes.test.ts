import { afterEach, describe, expect, test, vi } from 'vitest';

const repo = vi.hoisted(() => ({
  getLatestDrawNumber: vi.fn(),
  getDrawByNumber: vi.fn(),
  upsertDraw: vi.fn(),
}));
vi.mock('@/features/lotto/services/lotto.repository', () => ({
  lottoRepository: repo,
}));
vi.mock('@/features/lotto/services/lotto-stats.service', () => ({
  refreshHotColdStats: vi.fn(),
}));

import { GET as getDraws } from '@/app/api/lotto/draws/route';
import { POST as postSync } from '@/app/api/lotto/sync/route';
import { refreshHotColdStats } from '@/features/lotto/services/lotto-stats.service';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('POST /api/lotto/sync', () => {
  test('동행복권이 503이면 성공으로 숨기지 않고 500', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('', { status: 503 }))
    );
    repo.getLatestDrawNumber.mockResolvedValue(10);
    const res = await postSync(new Request('http://x/api/lotto/sync?forward'));
    expect(res.status).toBe(500);
  });

  test('forward: 마지막 저장 회차부터 다시 받고, 빈 응답에서 멈추고, 새 회차면 통계 갱신', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const body = (n: number) => ({
      resultCode: null,
      resultMessage: null,
      data: {
        list:
          n > 11
            ? []
            : [
                {
                  ltEpsd: n,
                  ltRflYmd: '20220101',
                  tm1WnNo: 1,
                  tm2WnNo: 2,
                  tm3WnNo: 3,
                  tm4WnNo: 4,
                  tm5WnNo: 5,
                  tm6WnNo: 6,
                  bnsWnNo: 7,
                },
              ],
      },
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        const n = Number(new URL(url).searchParams.get('srchLtEpsd'));
        return Response.json(body(n));
      })
    );
    repo.getLatestDrawNumber.mockResolvedValue(10);
    vi.mocked(refreshHotColdStats).mockResolvedValue(undefined as never);
    const res = await postSync(new Request('http://x/api/lotto/sync?forward'));
    expect(await res.json()).toEqual({
      mode: 'forward',
      upserted: 2,
      lastProcessed: 11,
    });
    expect(repo.upsertDraw.mock.calls.map(([d]) => d.drawNumber)).toEqual([
      10, 11,
    ]);
    expect(refreshHotColdStats).toHaveBeenCalledWith(11);
  });

  test('비밀값이 없으면 401', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('CRON_SECRET', 's');
    const res = await postSync(new Request('http://x/api/lotto/sync'));
    expect(res.status).toBe(401);
  });
});

describe('GET /api/lotto/draws?drwNo', () => {
  const draw = (prize: number) => ({ drawNumber: 5, firstPrizeAmount: prize });

  test('상금이 비어 있으면 짧게만 캐시', async () => {
    repo.getDrawByNumber.mockResolvedValue(draw(0));
    const res = await getDraws(new Request('http://x/api/lotto/draws?drwNo=5'));
    expect(res.headers.get('Cache-Control')).toBe('public, s-maxage=60');
  });

  test('상금이 있으면 길게 캐시', async () => {
    repo.getDrawByNumber.mockResolvedValue(draw(100));
    const res = await getDraws(new Request('http://x/api/lotto/draws?drwNo=5'));
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=86400');
  });
});
