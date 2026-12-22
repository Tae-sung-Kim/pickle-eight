import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import { FORTUNE_COMMON_POOL } from '@pickle-eight/core/fortune/constants/pools/common.constant';
import { FORTUNE_TTI_POOLS } from '@pickle-eight/core/fortune/constants/pools/tti-pools.constant';
import type { FortuneTtiKeyType } from '@pickle-eight/core/fortune/types/fortune.type';
import { buildFortuneReading } from '@pickle-eight/core/fortune/utils/fortune-reading.util';
import { buildFortuneTtiSeed } from '@pickle-eight/core/fortune/utils/fortune-seed.util';

export type TtiPreviewLineType = Readonly<{
  key: FortuneTtiKeyType;
  name: string;
  summary: string;
}>;

/** 칩 화면(12띠 목록)과 같은 시드로 읽어 그 항목의 summary 한 줄을 쓴다. 새 선택 로직 없음 */
export function buildTtiPreviewLines(dateKey: string): TtiPreviewLineType[] {
  return FORTUNE_ZODIAC.map(({ key, name }) => ({
    key,
    name,
    summary: buildFortuneReading({
      seedText: buildFortuneTtiSeed(key, dateKey),
      dateKey,
      pool: FORTUNE_TTI_POOLS[key],
      common: FORTUNE_COMMON_POOL,
    }).summary,
  }));
}
