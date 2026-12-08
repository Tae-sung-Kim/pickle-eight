import { NextResponse } from 'next/server';
import { lottoRepository } from '@/features/lotto/services/lotto.repository';
import type { LottoDrawType } from '@/features/lotto/types/lotto.type';
import { parseDrawRange } from '@/features/lotto/utils/lotto-sync.util';
import { createRateLimiter } from '@/lib/rate-limit';

const RATE_LIMIT_WINDOW_MS = 60_000 as const; // 1 minute
const RATE_LIMIT_MAX = 20 as const; // max requests per IP per window
const MAX_RANGE = 3000 as const;

const checkRate = createRateLimiter(RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX);

function toCsvRow(draw: LottoDrawType): string {
  const [n1, n2, n3, n4, n5, n6] = draw.numbers;
  const cells = [
    draw.drawNumber,
    `"${draw.drawDate}"`,
    n1,
    n2,
    n3,
    n4,
    n5,
    n6,
    draw.bonusNumber,
    draw.firstWinCount ?? '',
    draw.firstPrizeAmount ?? '',
    draw.totalSalesAmount ?? '',
  ];
  return cells.join(',');
}

function csvHeader(): string {
  return [
    'drawNumber',
    'drawDate',
    'no1',
    'no2',
    'no3',
    'no4',
    'no5',
    'no6',
    'bonus',
    'firstWinCount',
    'firstPrizeAmount',
    'totalSalesAmount',
  ].join(',');
}

export async function GET(request: Request) {
  try {
    if (!checkRate(request)) {
      return new NextResponse('Too Many Requests', {
        status: 429,
        headers: { 'Retry-After': '60' },
      });
    }

    const { searchParams } = new URL(request.url);
    const fromParam = searchParams.get('from');
    const toParam = searchParams.get('to');

    const latest = (await lottoRepository.getLatestDrawNumber()) ?? 0;
    if (latest === 0) {
      return new NextResponse('No data', { status: 404 });
    }

    let from: number;
    let to: number;
    if (fromParam && toParam) {
      const range = parseDrawRange(fromParam, toParam, MAX_RANGE);
      if (!range.ok) {
        return new NextResponse(
          range.reason === 'too_large'
            ? `Range too large. Max ${MAX_RANGE}`
            : 'Invalid from/to',
          { status: 400 }
        );
      }
      ({ from, to } = range);
    } else {
      from = 1;
      to = latest;
    }

    if (to - from + 1 > MAX_RANGE) {
      return new NextResponse(`Range too large. Max ${MAX_RANGE}`, {
        status: 400,
      });
    }

    const items = await lottoRepository.getDrawsRange(
      from,
      Math.min(to, latest)
    );
    if (!items.length) {
      return new NextResponse('No data in range', { status: 404 });
    }

    const lines: string[] = [csvHeader(), ...items.map((d) => toCsvRow(d))];

    return new NextResponse(lines.join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="lotto_draws_${from}_${Math.min(
          to,
          latest
        )}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[lotto/export]', err);
    return new NextResponse('server_error', { status: 500 });
  }
}
