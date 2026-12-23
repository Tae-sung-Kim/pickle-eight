import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import type { FortuneTtiKeyType } from '@pickle-eight/core/fortune/types/fortune.type';
import { getSolarTermTime } from '@pickle-eight/core/fortune/utils/fortune-solar-term.util';
import { getTtiKeyByYear } from '@pickle-eight/core/fortune/utils/fortune-tti.util';
import {
  SAMJAE_GROUPS,
  SAMJAE_PHASES,
  type SamjaePhaseType,
  type SamjaeStartKeyType,
} from '@/features/fortune/constants/fortune-samjae.constant';

/** 절기 인덱스 2 = 입춘 */
const LICHUN_TERM_INDEX = 2;
const CYCLE = FORTUNE_ZODIAC.length;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

const zodiacIndex = (key: FortuneTtiKeyType): number =>
  FORTUNE_ZODIAC.findIndex((z) => z.key === key);

/** 띠 -> 그 띠가 삼재를 시작하는(들삼재) 해의 띠 */
export function getSamjaeStartKey(key: FortuneTtiKeyType): SamjaeStartKeyType {
  for (const [start, members] of Object.entries(SAMJAE_GROUPS)) {
    if (members.includes(key)) return start as SamjaeStartKeyType;
  }
  throw new RangeError(`알 수 없는 띠: ${key}`);
}

/** 그 연도가 삼재 몇 년 차인지(0=들, 1=눌, 2=날). 아니면 -1 */
function phaseOffset(key: FortuneTtiKeyType, year: number): number {
  const start = zodiacIndex(getSamjaeStartKey(key));
  const offset = (zodiacIndex(getTtiKeyByYear(year)) - start + CYCLE) % CYCLE;
  return offset < SAMJAE_PHASES.length ? offset : -1;
}

export function getSamjaePhase(
  key: FortuneTtiKeyType,
  year: number
): SamjaePhaseType | null {
  const offset = phaseOffset(key, year);
  return offset < 0 ? null : SAMJAE_PHASES[offset];
}

/** 삼재 중이면 진행 중인 구간, 아니면 그 뒤 가장 가까운 구간 */
export function getSamjaeCycle(
  key: FortuneTtiKeyType,
  year: number
): Readonly<Record<SamjaePhaseType, number>> {
  const offset = phaseOffset(key, year);
  const deul =
    offset >= 0
      ? year - offset
      : year +
        ((zodiacIndex(getSamjaeStartKey(key)) -
          zodiacIndex(getTtiKeyByYear(year)) +
          CYCLE) %
          CYCLE);
  return { deul, nul: deul + 1, nal: deul + 2 };
}

/**
 * 입춘 기준 연도. 입춘 시각(KST 시:분) 전이면 전년도.
 * shortcut: 표(2028년까지)가 없는 해는 2월 4일 0시로 근사, 입춘 당일 최대 하루 오차, 표를 2029년 이후로 늘리면 제거
 */
export function getSamjaeBaseYear(now = new Date()): number {
  const kst = new Date(now.getTime() + KST_OFFSET_MS);
  const year = kst.getUTCFullYear();
  const lichun = getSolarTermTime(year, LICHUN_TERM_INDEX) ?? {
    month: 2,
    day: 4,
    hour: 0,
    minute: 0,
  };
  const stamp = (m: number, d: number, h: number, min: number): number =>
    ((m * 100 + d) * 100 + h) * 100 + min;
  const current = stamp(
    kst.getUTCMonth() + 1,
    kst.getUTCDate(),
    kst.getUTCHours(),
    kst.getUTCMinutes()
  );
  return current < stamp(lichun.month, lichun.day, lichun.hour, lichun.minute)
    ? year - 1
    : year;
}

/** 검색어 연도("N 삼재"). 10월부터는 다음 해를 찾으므로 KST 달력 연도 + 1, 그 전은 달력 연도 */
export function getSamjaeSearchYear(now = new Date()): number {
  const kst = new Date(now.getTime() + KST_OFFSET_MS);
  const year = kst.getUTCFullYear();
  return kst.getUTCMonth() + 1 >= 10 ? year + 1 : year;
}

export type SamjaeTableRowType = Readonly<{
  key: FortuneTtiKeyType;
  /** 이 띠가 삼재인 해의 띠 3개(연속) */
  samjaeKeys: readonly FortuneTtiKeyType[];
  /** 기준 연도부터 3년 각각의 단계 */
  years: ReadonlyArray<{ year: number; phase: SamjaePhaseType | null }>;
  cycle: Readonly<Record<SamjaePhaseType, number>>;
}>;

export function buildSamjaeTableRows(
  baseYear: number
): readonly SamjaeTableRowType[] {
  return FORTUNE_ZODIAC.map(({ key }) => {
    const start = zodiacIndex(getSamjaeStartKey(key));
    return {
      key,
      samjaeKeys: SAMJAE_PHASES.map(
        (_, i) => FORTUNE_ZODIAC[(start + i) % CYCLE].key
      ),
      years: [0, 1, 2].map((i) => ({
        year: baseYear + i,
        phase: getSamjaePhase(key, baseYear + i),
      })),
      cycle: getSamjaeCycle(key, baseYear),
    };
  });
}
