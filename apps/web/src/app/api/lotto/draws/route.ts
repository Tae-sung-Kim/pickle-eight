import { NextResponse } from 'next/server';
import {
  LOTTO_ARTIFICIAL_DELAY_MS,
  LOTTO_MAX_HISTORY_RANGE,
  LOTTO_RATE_LIMIT_MAX,
  LOTTO_RATE_LIMIT_WINDOW_MS,
} from '@/features/lotto/constants/lotto.constant';
import { lottoRepository } from '@/features/lotto/services/lotto.repository';
import type { LottoDrawType } from '@/features/lotto/types/lotto.type';
import {
  clampToLatest,
  parseDrawRange,
} from '@/features/lotto/utils/lotto-sync.util';
import { createRateLimiter } from '@/lib/rate-limit';

const checkRate = createRateLimiter(
  LOTTO_RATE_LIMIT_WINDOW_MS,
  LOTTO_RATE_LIMIT_MAX
);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ===== Query parsing =====
export type GetQuery =
  | { readonly kind: 'latest' }
  | { readonly kind: 'single'; readonly drwNo: number }
  | { readonly kind: 'range'; readonly from: number; readonly to: number };

function parseQuery(url: string): GetQuery | { error: string; status: number } {
  const { searchParams } = new URL(url);
  const drwNoParam = searchParams.get('drwNo');
  const fromParam = searchParams.get('from');
  const toParam = searchParams.get('to');
  const latestParam = searchParams.get('latest');

  if (latestParam) return { kind: 'latest' };

  if (drwNoParam) {
    const drwNo = Number(drwNoParam);
    if (!Number.isInteger(drwNo) || drwNo <= 0) {
      return { error: 'Invalid drwNo', status: 400 };
    }
    return { kind: 'single', drwNo };
  }

  if (fromParam && toParam) {
    // to-from이 LOTTO_MAX_HISTORY_RANGE 이하면 허용(예: 400..900 => 500)
    const range = parseDrawRange(
      fromParam,
      toParam,
      LOTTO_MAX_HISTORY_RANGE + 1
    );
    if (!range.ok) {
      return {
        error:
          range.reason === 'too_large'
            ? `Range too large. Max ${LOTTO_MAX_HISTORY_RANGE}`
            : 'Invalid from/to',
        status: 400,
      };
    }
    return { kind: 'range', from: range.from, to: range.to };
  }

  return { error: 'Provide drwNo or from/to or latest', status: 400 };
}

// ===== Handlers =====
async function handleLatest(): Promise<NextResponse> {
  const latest = await lottoRepository.getLatestDrawNumber();
  return NextResponse.json(
    {
      data: { lastDrawNumber: latest ?? 0 },
      meta: { type: 'latest' as const },
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
        'CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
        'Surrogate-Control': 'public, s-maxage=300, stale-while-revalidate=60',
      },
    }
  );
}

async function handleSingle(drwNo: number): Promise<NextResponse> {
  const data = await lottoRepository.getDrawByNumber(drwNo);
  if (!data) {
    return NextResponse.json(
      { error: 'Not Found. Please sync this draw first.' },
      {
        status: 404,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
  return NextResponse.json(
    { data, meta: { type: 'single' as const } },
    {
      status: 200,
      headers: {
        'Cache-Control':
          'public, s-maxage=86400, stale-while-revalidate=604800, immutable',
        'CDN-Cache-Control':
          'public, s-maxage=86400, stale-while-revalidate=604800, immutable',
        'Surrogate-Control':
          'public, s-maxage=86400, stale-while-revalidate=604800, immutable',
      },
    }
  );
}

async function handleRange(from: number, to: number): Promise<NextResponse> {
  // Clamp upper bound to latest stored draw
  const latest = (await lottoRepository.getLatestDrawNumber()) ?? 0;
  const clamped = clampToLatest(from, to, latest);
  const results: LottoDrawType[] = clamped
    ? await lottoRepository.getDrawsRange(clamped.from, clamped.to)
    : [];
  const requestedCount = clamped ? clamped.to - clamped.from + 1 : 0;
  const partial = results.length !== requestedCount;
  return NextResponse.json(
    {
      data: results,
      meta: {
        type: 'range' as const,
        count: results.length,
        requested: requestedCount,
        partial,
      },
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=300',
        'CDN-Cache-Control': 'public, s-maxage=600, stale-while-revalidate=300',
        'Surrogate-Control': 'public, s-maxage=600, stale-while-revalidate=300',
      },
    }
  );
}

// ===== Route =====
export async function GET(request: Request) {
  try {
    if (!checkRate(request)) {
      return NextResponse.json(
        { error: 'Too Many Requests' },
        {
          status: 429,
          headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' },
        }
      );
    }

    // Intentional small delay to deter bursty scraping and reduce hot-spotting on the DB
    if (LOTTO_ARTIFICIAL_DELAY_MS > 0) {
      await sleep(LOTTO_ARTIFICIAL_DELAY_MS);
    }

    const query = parseQuery(request.url);
    if ('error' in query) {
      return NextResponse.json(
        { error: query.error },
        { status: query.status, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (query.kind === 'latest') return handleLatest();
    if (query.kind === 'single') return handleSingle(query.drwNo);
    return handleRange(query.from, query.to);
  } catch (err) {
    console.error('[lotto/draws]', err);
    return NextResponse.json(
      { error: 'server_error' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
