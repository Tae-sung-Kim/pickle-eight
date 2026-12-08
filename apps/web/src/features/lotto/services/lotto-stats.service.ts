import { lottoRepository } from '@/features/lotto/services/lotto.repository';
import { computeHotCold } from '@/features/lotto/utils/hot-cold.util';

export const HOT_COLD_STATS_KEY = 'hot-cold-latest' as const;

/** 1~latest 회차로 핫/콜드 통계를 다시 계산해 캐시(lotto_stats)에 저장한다 */
export async function refreshHotColdStats(latest: number) {
  const all = await lottoRepository.getDrawsRange(1, latest);
  const payload = computeHotCold(all, { from: 1, to: latest });
  await lottoRepository.saveStats(HOT_COLD_STATS_KEY, payload, latest);
  return payload;
}
