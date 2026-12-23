import { NextResponse } from 'next/server';
import { DH_LOTTO_ENDPOINT } from '@/features/lotto/constants/lotto.constant';
import { lottoRepository } from '@/features/lotto/services/lotto.repository';
import { refreshHotColdStats } from '@/features/lotto/services/lotto-stats.service';
import type {
  DhLottoApiResponseType,
  LottoDrawType,
} from '@/features/lotto/types/lotto.type';
import {
  isValidLottoDraw,
  mapToLottoDraw,
  parseDrawRange,
  requireCronSecret,
  SYNC_MAX_RANGE,
} from '@/features/lotto/utils/lotto-sync.util';

const FETCH_TIMEOUT_MS = 8000 as const;
// maxDuration(60초)보다 일찍 멈춰 응답과 통계 갱신 시간을 남긴다
const FORWARD_BUDGET_MS = 45_000 as const;

// 범위 동기화가 오래 걸려도 중간에 끊기지 않게 한다
export const maxDuration = 60;

async function fetchDhDraw(drwNo?: number): Promise<LottoDrawType | null> {
  const url =
    drwNo === undefined
      ? DH_LOTTO_ENDPOINT
      : `${DH_LOTTO_ENDPOINT}?srchLtEpsd=${drwNo}`;
  const res = await fetch(url, {
    cache: 'no-store',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  // 장애를 '새 회차 없음'으로 오해하지 않게 던진다
  if (!res.ok) throw new Error(`dh_http_${res.status}`);
  const json = (await res.json()) as DhLottoApiResponseType;

  if (json.resultCode !== null || json.resultMessage !== null) {
    console.error('API error:', json.resultCode, json.resultMessage);
    return null;
  }

  const raw = json.data?.list?.[0];
  if (!raw) return null;
  if (drwNo !== undefined && raw.ltEpsd !== drwNo) return null;
  // 모양이 깨진 응답은 저장하지 않는다. null은 '아직 없음'과 같게 다룬다
  try {
    const draw = mapToLottoDraw(raw);
    if (isValidLottoDraw(draw)) return draw;
  } catch {
    // 필드가 빠진 응답
  }
  console.error('[lotto/sync] invalid draw payload', raw.ltEpsd);
  return null;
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
  // forward와 같은 마감. 끊기기 전에 멈추고 lastProcessed로 이어 받게 한다
  const deadline = Date.now() + FORWARD_BUDGET_MS;
  for (let n = from; n <= to && Date.now() < deadline; n += 1) {
    const item = await fetchDhDraw(n);
    if (!item) continue;
    await lottoRepository.upsertDraw(item);
    upserted += 1;
    last = n;
    await new Promise((r) => setTimeout(r, 50));
  }
  // 빠진 과거 회차를 채우면 최신 회차가 그대로라 통계 캐시가 낡은 채 남는다. 직접 다시 만든다
  if (upserted > 0) {
    const latest = await lottoRepository.getLatestDrawNumber();
    if (latest)
      await refreshHotColdStats(latest).catch((e) =>
        console.error('[lotto/sync] stats refresh failed', e)
      );
  }
  return { upserted, lastProcessed: last };
}

async function syncForwardFromLatestStored(): Promise<{
  upserted: number;
  lastProcessed: number | null;
}> {
  const latestStored = (await lottoRepository.getLatestDrawNumber()) ?? 0;
  // 마지막 저장 회차도 한 번 더 받아 덮어쓴다(처음엔 비어 있던 상금 값 보정)
  let current = Math.max(latestStored, 1);
  let upserted = 0;
  let last: number | null = null;
  const deadline = Date.now() + FORWARD_BUDGET_MS;
  while (upserted < SYNC_MAX_RANGE && Date.now() < deadline) {
    const item = await fetchDhDraw(current);
    if (!item) break;
    await lottoRepository.upsertDraw(item);
    upserted += 1;
    last = current;
    current += 1;
    await new Promise((r) => setTimeout(r, 100));
  }
  // 새 회차가 들어왔을 때 통계를 미리 만들어 둔다. 실패해도 동기화 결과는 유지한다
  if (last !== null && last > latestStored) {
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
      const range = parseDrawRange(fromParam, toParam, SYNC_MAX_RANGE);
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
    console.error('[lotto/sync]', err);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return POST(request);
}
