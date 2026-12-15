import { timingSafeEqual } from 'node:crypto';
import type {
  DhLottoApiResponseType,
  LottoDrawType,
} from '@/features/lotto/types/lotto.type';

/** 한 번의 sync 호출이 처리할 최대 회차 수 */
export const SYNC_MAX_RANGE = 200 as const;

/** 비교 시간으로 값을 추측당하지 않도록 고정 시간 비교. 길이가 다르면 바로 false */
function safeEqual(given: string | null, expected: string): boolean {
  if (given === null) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** 크론 인증. 비밀값이 없거나 틀리면 던진다(개발 환경 제외) */
export function requireCronSecret(req: Request): void {
  if (process.env.NODE_ENV === 'development') {
    return;
  }

  const configured = process.env.CRON_SECRET;
  if (!configured) {
    throw new Error('Unauthorized');
  }
  const headerSecret = req.headers.get('x-cron-secret');
  const auth =
    req.headers.get('authorization') || req.headers.get('Authorization');
  const bearer = auth?.startsWith('Bearer ')
    ? auth.slice('Bearer '.length)
    : null;
  if (!safeEqual(headerSecret, configured) && !safeEqual(bearer, configured)) {
    throw new Error('Unauthorized');
  }
}

/** 동행복권 응답 한 건을 저장 형식으로 바꾼다 */
export function mapToLottoDraw(
  raw: DhLottoApiResponseType['data']['list'][0]
): LottoDrawType {
  const numbers = [
    raw.tm1WnNo,
    raw.tm2WnNo,
    raw.tm3WnNo,
    raw.tm4WnNo,
    raw.tm5WnNo,
    raw.tm6WnNo,
  ];
  const sorted = numbers.slice().sort((a, b) => a - b) as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const drawDate = `${raw.ltRflYmd.slice(0, 4)}-${raw.ltRflYmd.slice(
    4,
    6
  )}-${raw.ltRflYmd.slice(6, 8)}`;

  return {
    drawNumber: raw.ltEpsd,
    drawDate,
    numbers: sorted,
    bonusNumber: raw.bnsWnNo,
    firstWinCount: raw.rnk1WnNope,
    firstPrizeAmount: raw.rnk1WnAmt,
    secondWinCount: raw.rnk2WnNope,
    secondPrizeAmount: raw.rnk2WnAmt,
    secondTotalAmount: raw.rnk2SumWnAmt,
    thirdWinCount: raw.rnk3WnNope,
    thirdPrizeAmount: raw.rnk3WnAmt,
    thirdTotalAmount: raw.rnk3SumWnAmt,
    fourthWinCount: raw.rnk4WnNope,
    fourthPrizeAmount: raw.rnk4WnAmt,
    fourthTotalAmount: raw.rnk4SumWnAmt,
    fifthWinCount: raw.rnk5WnNope,
    fifthPrizeAmount: raw.rnk5WnAmt,
    fifthTotalAmount: raw.rnk5SumWnAmt,
    totalWinners: raw.sumWnNope,
    totalSalesAmount: raw.rlvtEpsdSumNtslAmt,
  };
}

/** 저장해도 되는 회차인지: 번호 6개가 서로 다른 1~45, 보너스 1~45, 날짜 형식 */
export function isValidLottoDraw(draw: LottoDrawType): boolean {
  const inRange = (n: number) => Number.isInteger(n) && n >= 1 && n <= 45;
  return (
    Number.isInteger(draw.drawNumber) &&
    draw.drawNumber > 0 &&
    /^\d{4}-\d{2}-\d{2}$/.test(draw.drawDate) &&
    draw.numbers.length === 6 &&
    draw.numbers.every(inRange) &&
    new Set(draw.numbers).size === 6 &&
    inRange(draw.bonusNumber) &&
    !draw.numbers.includes(draw.bonusNumber)
  );
}

export type DrawRangeResultType =
  | { readonly ok: true; readonly from: number; readonly to: number }
  | { readonly ok: false; readonly reason: 'invalid' | 'too_large' };

/** from/to 문자열을 회차 범위로 바꾼다. maxSpan은 한 번에 허용할 회차 수(양 끝 포함) */
export function parseDrawRange(
  fromRaw: string,
  toRaw: string,
  maxSpan: number
): DrawRangeResultType {
  const from = Number(fromRaw);
  const to = Number(toRaw);
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from <= 0 ||
    to < from
  )
    return { ok: false, reason: 'invalid' };
  if (to - from + 1 > maxSpan) return { ok: false, reason: 'too_large' };
  return { ok: true, from, to };
}

/** 저장된 최신 회차 안으로 범위를 줄인다. 겹치는 회차가 없으면 null */
export function clampToLatest(
  from: number,
  to: number,
  latest: number
): { from: number; to: number } | null {
  if (from > latest) return null;
  return { from, to: Math.min(to, latest) };
}
