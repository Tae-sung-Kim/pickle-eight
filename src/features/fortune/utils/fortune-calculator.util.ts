import type {
  FortuneBirthErrorType,
  FortuneCalculatorResultType,
  FortuneClockTimeType,
  FortuneDetermineType,
  FortuneStarSignKeyType,
  FortuneTtiKeyType,
  FortuneYmdType,
} from '@/features/fortune/types/fortune.type';
import { resolveFortuneBirth } from '@/features/fortune/utils/fortune-birth.util';
import { parseDateKey } from '@/features/fortune/utils/fortune-date.util';
import {
  determineFortuneStarSign,
  resolveFortuneStarSignWithTime,
} from '@/features/fortune/utils/fortune-star-sign.util';
import {
  determineFortuneTti,
  getSeollalTti,
  resolveFortuneTtiWithTime,
} from '@/features/fortune/utils/fortune-tti.util';

type ResolvedSolarType =
  | Readonly<{ ok: true; solar: FortuneYmdType }>
  | Readonly<{ ok: false; error: FortuneBirthErrorType }>;

/** 빈 값 → 없는 날짜 → 지원 범위·미래 순으로 첫 오류 하나. 양력만 받는다 */
function resolveSolar(birthKey: string, todayKey: string): ResolvedSolarType {
  if (!birthKey) {
    return { ok: false, error: 'empty' };
  }
  const birth = parseDateKey(birthKey);
  const today = parseDateKey(todayKey);
  if (!birth || !today) {
    return { ok: false, error: 'invalid-date' };
  }
  const resolved = resolveFortuneBirth({ calendar: 'solar', ...birth }, today);
  return resolved.ok ? { ok: true, solar: resolved.solar } : resolved;
}

function calculate<K extends string>(
  birthKey: string,
  todayKey: string,
  time: FortuneClockTimeType | null,
  determine: (solar: FortuneYmdType) => FortuneDetermineType<K>,
  resolveWithTime: (solar: FortuneYmdType, time: FortuneClockTimeType) => K,
  getSeollal?: (solar: FortuneYmdType) => K
): FortuneCalculatorResultType<K> {
  const resolved = resolveSolar(birthKey, todayKey);
  if (!resolved.ok) {
    return resolved;
  }
  const { solar } = resolved;
  const determined = determine(solar);
  if (determined.kind === 'unsupported') {
    return { ok: false, error: 'out-of-table' };
  }
  if (determined.kind === 'need-time' && !time) {
    return { ok: true, ...determined };
  }
  // 범위 검사를 지난 뒤에만 설날 띠를 구한다(음력 표 밖 연도는 RangeError)
  const key =
    determined.kind === 'single'
      ? determined.key
      : resolveWithTime(solar, time as FortuneClockTimeType);
  return {
    ok: true,
    kind: 'single',
    key,
    ...(getSeollal && { seollalKey: getSeollal(solar) }),
  };
}

/** 생년월일('YYYY-MM-DD')·오늘·출생 시각(없으면 null) → 띠. 운세 화면과 같은 판정 함수를 쓴다. 던지지 않는다 */
export function getFortuneTtiCalculatorResult(
  birthKey: string,
  todayKey: string,
  time: FortuneClockTimeType | null
): FortuneCalculatorResultType<FortuneTtiKeyType> {
  return calculate(
    birthKey,
    todayKey,
    time,
    determineFortuneTti,
    resolveFortuneTtiWithTime,
    getSeollalTti
  );
}

/** 생년월일·오늘·출생 시각 → 별자리. 던지지 않는다 */
export function getFortuneStarSignCalculatorResult(
  birthKey: string,
  todayKey: string,
  time: FortuneClockTimeType | null
): FortuneCalculatorResultType<FortuneStarSignKeyType> {
  return calculate(
    birthKey,
    todayKey,
    time,
    determineFortuneStarSign,
    resolveFortuneStarSignWithTime
  );
}
