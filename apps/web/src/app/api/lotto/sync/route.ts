import { NextResponse } from 'next/server';
import { DH_LOTTO_ENDPOINT } from '@/features/lotto/constants/lotto.constant';
import { lottoRepository } from '@/features/lotto/services/lotto.repository';
import { refreshHotColdStats } from '@/features/lotto/services/lotto-stats.service';
import type {
  DhLottoApiResponseType,
  LottoDrawType,
} from '@/features/lotto/types/lotto.type';
import {
  mapToLottoDraw,
  parseDrawRange,
  requireCronSecret,
  SYNC_MAX_RANGE,
} from '@/features/lotto/utils/lotto-sync.util';

async function fetchDhDraw(drwNo?: number): Promise<LottoDrawType | null> {
  const url =
    drwNo === undefined
      ? DH_LOTTO_ENDPOINT
      : `${DH_LOTTO_ENDPOINT}?srchLtEpsd=${drwNo}`;
  const res = await fetch(url, { cache: 'no-store' });

  if (!res.ok) return null;
  const json = (await res.json()) as DhLottoApiResponseType;

  if (json.resultCode !== null || json.resultMessage !== null) {
    console.error('API error:', json.resultCode, json.resultMessage);
    return null;
  }

  const raw = json.data?.list?.[0];
  if (!raw) return null;
  if (drwNo !== undefined && raw.ltEpsd !== drwNo) return null;
  return mapToLottoDraw(raw);
}

async function syncSingle(): Promise<{ upserted: number }> {
  const data = await fetchDhDraw();
  if (!data) return { upserted: 0 };
  await lottoRepository.upsertDraw(data);
  return { upserted: 1 };
}

async function syncRange(
  from: number,
  to: number
): Promise<{ upserted: number; lastProcessed: number | null }> {
  let upserted = 0;
  let last: number | null = null;
  for (let n = from; n <= to; n += 1) {
    const item = await fetchDhDraw(n);
    if (!item) continue;
    await lottoRepository.upsertDraw(item);
    upserted += 1;
    last = n;
    await new Promise((r) => setTimeout(r, 50));
  }
  return { upserted, lastProcessed: last };
}

async function syncForwardFromLatestStored(): Promise<{
  upserted: number;
  lastProcessed: number | null;
}> {
  const latestStored = (await lottoRepository.getLatestDrawNumber()) ?? 0;
  let current = latestStored + 1;
  let upserted = 0;
  let last: number | null = null;
  while (upserted < SYNC_MAX_RANGE) {
    const item = await fetchDhDraw(current);
    if (!item) break;
    await lottoRepository.upsertDraw(item);
    upserted += 1;
    last = current;
    current += 1;
    await new Promise((r) => setTimeout(r, 100));
  }
  // 새 회차가 들어왔을 때 통계를 미리 만들어 둔다. 실패해도 동기화 결과는 유지한다
  if (last !== null) {
    await refreshHotColdStats(last).catch((e) =>
      console.error('[lotto/sync] stats refresh failed', e)
    );
  }
  return { upserted, lastProcessed: last };
}

export async function POST(request: Request) {
  try {
    requireCronSecret(request);
    const { searchParams } = new URL(request.url);

    const fromParam = searchParams.get('from');
    const toParam = searchParams.get('to');
    const forwardParam = searchParams.get('forward');

    if (fromParam && toParam) {
      const range = parseDrawRange(fromParam, toParam, SYNC_MAX_RANGE + 1);
      if (!range.ok)
        return NextResponse.json({ error: 'Invalid from/to' }, { status: 400 });
      const res = await syncRange(range.from, range.to);
      return NextResponse.json({ mode: 'range', ...res });
    }

    if (forwardParam !== null) {
      const res = await syncForwardFromLatestStored();
      return NextResponse.json({ mode: 'forward', ...res });
    }

    const res = await syncSingle();
    return NextResponse.json({ mode: 'single', ...res });
  } catch (err) {
    if (err instanceof Error && err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return POST(request);
}
