import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import { describe, expect, test } from 'vitest';
import { DREAM_TTI_KEY_BY_SLUG } from '@/features/dream/constants/dream-route.constant';
import { DREAM_TOPICS } from '@/features/dream/constants/dream-topics.constant';
import {
  createFortuneCompatibilityFlowReducer,
  FORTUNE_COMPATIBILITY_FLOW_INITIAL_STATE,
} from '@/features/fortune/hooks/use-compatibility-flow.hook';
import { parseNoSonDateParam } from '@/features/no-son-days/utils/no-son-days.util';
import { setScreenHandoff, takeScreenHandoff } from '@/lib/screen-handoff';

const KEYS = ['rat', 'ox'] as const;

describe('화면 간 값 전달 슬롯', () => {
  test('한 번 읽으면 비워진다', () => {
    setScreenHandoff('/a', { key: 'rat', isEarlyYear: true });
    expect(takeScreenHandoff('/a', KEYS)).toEqual({
      key: 'rat',
      isEarlyYear: true,
    });
    expect(takeScreenHandoff('/a', KEYS)).toBeNull();
  });

  test('경로가 다르거나 모르는 key면 null이고 슬롯을 비운다', () => {
    setScreenHandoff('/a', { key: 'rat' });
    expect(takeScreenHandoff('/b', KEYS)).toBeNull();
    expect(takeScreenHandoff('/a', KEYS)).toBeNull();
    setScreenHandoff('/a', { key: 'zzz' });
    expect(takeScreenHandoff('/a', KEYS)).toBeNull();
  });

  test('isEarlyYear는 true일 때만 true, null로 비울 수 있다', () => {
    setScreenHandoff('/a', { key: 'ox' });
    expect(takeScreenHandoff('/a', KEYS)?.isEarlyYear).toBe(false);
    setScreenHandoff('/a', { key: 'ox' });
    setScreenHandoff('/a', null);
    expect(takeScreenHandoff('/a', KEYS)).toBeNull();
  });
});

describe('궁합 START_FIRST', () => {
  const reduce = createFortuneCompatibilityFlowReducer<string>({});
  const initial = FORTUNE_COMPATIBILITY_FLOW_INITIAL_STATE;
  const action = { type: 'START_FIRST', key: 'ox', isEarlyYear: true } as const;

  test('빈 첫 단계에서는 두 번째 사람 단계로 간다', () => {
    const next = reduce(initial, action);
    expect(next).toMatchObject({
      step: 'second',
      first: { key: 'ox', isEarlyYear: true, otherKey: null },
    });
  });

  test('이미 진행 중이면 무시한다', () => {
    const second = reduce(initial, action);
    expect(reduce(second, { ...action, key: 'rat' })).toBe(second);
  });
});

describe('손 없는 날 ?date= 검사', () => {
  test.each([null, '', 'abc', '2026-2-30', '2026-13-01', '2025-12-31'])(
    '%s → null',
    (v) => {
      expect(parseNoSonDateParam(v)).toBeNull();
    }
  );

  test('범위 안의 실제 날짜는 통과한다', () => {
    expect(parseNoSonDateParam('2026-12-05')).toMatchObject({
      year: 2026,
      month: 12,
      day: 5,
    });
  });
});

describe('꿈 → 띠 매핑', () => {
  test('12지 동물 소재는 모두 매핑되고 값은 띠 key다', () => {
    const slugs = DREAM_TOPICS.filter((t) => t.isTtiAnimal).map((t) => t.slug);
    const zodiac = FORTUNE_ZODIAC.map((z) => z.key as string);
    for (const slug of slugs) {
      expect(zodiac, slug).toContain(DREAM_TTI_KEY_BY_SLUG[slug]);
    }
  });
});
