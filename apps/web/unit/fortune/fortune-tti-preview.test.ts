import {
  FORTUNE_COPY_ALLOWED_SENTENCES,
  FORTUNE_FORBIDDEN_PATTERNS,
  FORTUNE_FORBIDDEN_TERMS,
} from '@pickle-eight/core/fortune/constants/fortune-copy-rule.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import { FORTUNE_COMMON_POOL } from '@pickle-eight/core/fortune/constants/pools/common.constant';
import { FORTUNE_TTI_POOLS } from '@pickle-eight/core/fortune/constants/pools/tti-pools.constant';
import { buildFortuneReading } from '@pickle-eight/core/fortune/utils/fortune-reading.util';
import { buildFortuneTtiSeed } from '@pickle-eight/core/fortune/utils/fortune-seed.util';
import { getKoreaDateKey } from '@pickle-eight/core/shared/lib/date';
import { describe, expect, it } from 'vitest';
import { buildTtiPreviewLines } from '@/features/fortune/utils/tti-preview.util';
import { findForbidden } from '../helpers/copy-check.util';

const DAY = '2026-12-22';

describe('띠 미리보기 한 줄', () => {
  it('12띠 모두 한 줄이 나온다', () => {
    const lines = buildTtiPreviewLines(DAY);
    expect(lines).toHaveLength(12);
    for (const line of lines) {
      expect(line.summary.length).toBeGreaterThan(0);
    }
  });

  it('같은 날·같은 띠는 칩 화면(12띠 목록)과 같은 summary다', () => {
    for (const line of buildTtiPreviewLines(DAY)) {
      const chip = buildFortuneReading({
        seedText: buildFortuneTtiSeed(line.key, DAY),
        dateKey: DAY,
        pool: FORTUNE_TTI_POOLS[line.key],
        common: FORTUNE_COMMON_POOL,
      });
      expect(line.summary).toBe(chip.summary);
    }
  });

  it('같은 날짜면 같고, 날짜가 바뀌면 어느 띠든 달라질 수 있다', () => {
    const a = buildTtiPreviewLines(DAY).map((l) => l.summary);
    expect(buildTtiPreviewLines(DAY).map((l) => l.summary)).toEqual(a);
    const changed = [1, 2, 3, 4, 5].some((d) => {
      const next = buildTtiPreviewLines(`2026-12-${22 + d}`).map(
        (l) => l.summary
      );
      return next.some((s, i) => s !== a[i]);
    });
    expect(changed).toBe(true);
  });

  it('KST 자정 경계: 15:00Z 전후로 날짜 키가 바뀐다', () => {
    expect(getKoreaDateKey(new Date('2026-12-22T14:59:59Z'))).toBe(DAY);
    expect(getKoreaDateKey(new Date('2026-12-22T15:00:00Z'))).toBe(
      '2026-12-23'
    );
  });

  it('금지어 검사를 통과한다', () => {
    const rule = {
      forbiddenTerms: FORTUNE_FORBIDDEN_TERMS,
      forbiddenPatterns: FORTUNE_FORBIDDEN_PATTERNS,
      allowedSentences: FORTUNE_COPY_ALLOWED_SENTENCES,
    };
    const found = buildTtiPreviewLines(DAY).flatMap((l) =>
      findForbidden({ where: l.key, text: l.summary }, rule)
    );
    expect(found).toEqual([]);
    expect(FORTUNE_ZODIAC).toHaveLength(12);
  });
});
