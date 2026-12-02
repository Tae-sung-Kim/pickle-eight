import { describe, expect, it } from 'vitest';
import { LUCKY_DRAW_ROULETTE_RULE } from '@/features/lucky-draw/constants/lucky-draw-limit.constant';
import { buildLuckyDrawRoulettePrefill } from '@/features/lucky-draw/utils/lucky-draw-prefill.util';

const { minCount, maxCount, maxLength } = LUCKY_DRAW_ROULETTE_RULE;
const split = (s: string) => s.split('\n');

describe('AC-6: buildLuckyDrawRoulettePrefill', () => {
  it('결과 1 + 후보 0~2개는 줄 수가 같고 규칙을 지킨다', () => {
    for (const n of [0, 1, 2]) {
      const names = ['김치찌개', ...['된장찌개', '비빔밥'].slice(0, n)];
      const out = split(buildLuckyDrawRoulettePrefill(names));
      expect(out).toEqual(names);
      expect(out.length).toBeLessThanOrEqual(maxCount);
      expect(out.every((l) => l.length <= maxLength)).toBe(true);
      if (n >= 1) expect(out.length).toBeGreaterThanOrEqual(minCount);
    }
  });

  it('중복은 한 번만, 빈 값·15자 초과는 뺀다', () => {
    const long = 'a'.repeat(maxLength + 1);
    const out = buildLuckyDrawRoulettePrefill([
      '짜장면',
      ' 짜장면 ',
      '',
      '   ',
      long,
      'a'.repeat(maxLength),
      '짬뽕',
    ]);
    expect(split(out)).toEqual(['짜장면', 'a'.repeat(maxLength), '짬뽕']);
  });

  it('28줄까지만 둔다', () => {
    const names = Array.from({ length: 40 }, (_, i) => `메뉴${i}`);
    expect(split(buildLuckyDrawRoulettePrefill(names))).toHaveLength(maxCount);
  });

  it('빈 입력은 빈 문자열', () => {
    expect(buildLuckyDrawRoulettePrefill([])).toBe('');
  });
});
