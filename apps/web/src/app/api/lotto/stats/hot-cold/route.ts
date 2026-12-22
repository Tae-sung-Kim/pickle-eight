import { NextResponse } from 'next/server';
import {
  LOTTO_RATE_LIMIT_MAX,
  LOTTO_RATE_LIMIT_WINDOW_MS,
} from '@/features/lotto/constants/lotto.constant';
import { lottoRepository } from '@/features/lotto/services/lotto.repository';
import {
  HOT_COLD_STATS_KEY,
  refreshHotColdStats,
} from '@/features/lotto/services/lotto-stats.service';
import { createRateLimiter } from '@/lib/rate-limit';

const checkRate = createRateLimiter(
  LOTTO_RATE_LIMIT_WINDOW_MS,
  LOTTO_RATE_LIMIT_MAX
);

export async function GET(request: Request) {
  if (!checkRate(request)) {
    return NextResponse.json(
      { ok: false, error: 'Too Many Requests' },
      {
        status: 429,
        headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' },
      }
    );
  }
  try {
    const latest = (await lottoRepository.getLatestDrawNumber()) ?? 0;
    if (latest <= 0) {
      return NextResponse.json(
        { ok: true, data: null, meta: { latest: 0 } },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // 새 회차가 저장되기 전까지는 통계가 바뀌지 않으므로 회차 번호로 캐시를 판단한다
    const cached = await lottoRepository.getStats(HOT_COLD_STATS_KEY);
    if (cached && cached.last_computed_draw_no >= latest) {
      return NextResponse.json(
        {
          ok: true,
          data: cached.payload,
          meta: {
            cached: true,
            updatedAt: new Date(cached.updated_at).getTime(),
          },
        },
        { status: 200, headers: { 'Cache-Control': 'public, s-maxage=600' } }
      );
    }

    const payload = await refreshHotColdStats(latest);

    return NextResponse.json(
      { ok: true, data: payload, meta: { cached: false } },
      { status: 200, headers: { 'Cache-Control': 'public, s-maxage=600' } }
    );
  } catch (e) {
    console.error('[lotto/hot-cold]', e);
    return NextResponse.json(
      { ok: false, error: 'server_error' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
