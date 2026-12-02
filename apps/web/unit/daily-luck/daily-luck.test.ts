import { FORTUNE_STAR_SIGNS } from '@pickle-eight/core/fortune/constants/fortune-star-sign.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import {
  buildFortuneStarSignSeed,
  buildFortuneTtiSeed,
} from '@pickle-eight/core/fortune/utils/fortune-seed.util';
import { MEAL_MENUS } from '@pickle-eight/core/meal/constants/meal-menu.constant';
import { getKoreaDateKey } from '@pickle-eight/core/shared/lib/date';
import * as random from '@pickle-eight/core/shared/lib/random';
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { DailyLuckSelectionType } from '@/features/daily-luck/types/daily-luck.type';
import {
  buildDailyLuckFortune,
  getDailyLuckMealSlot,
  getDailyLuckNoSon,
  getDailyLuckUpcomingNoSon,
  parseDailyLuckSelection,
  pickDailyLuckMeal,
  pickDailyLuckMeals,
  toDailyLuckSelectValue,
} from '@/features/daily-luck/utils/daily-luck.util';

afterEach(() => vi.restoreAllMocks());

// KST = UTC+9
const kst = (iso: string) => new Date(`${iso}+09:00`);

const SELECTIONS: DailyLuckSelectionType[] = [
  ...FORTUNE_ZODIAC.map((i) => ({ kind: 'tti', key: i.key }) as const),
  ...FORTUNE_STAR_SIGNS.map(
    (i) => ({ kind: 'star-sign', key: i.key }) as const
  ),
];

describe('AC-3: 날짜 키와 끼니 경계', () => {
  test('한국 시간 자정에 날짜 키가 바뀐다', () => {
    expect(getKoreaDateKey(kst('2026-11-30T23:59:59'))).toBe('2026-11-30');
    expect(getKoreaDateKey(kst('2026-12-01T00:00:00'))).toBe('2026-12-01');
    expect(getKoreaDateKey(new Date('2026-11-30T15:00:00Z'))).toBe(
      '2026-12-01'
    );
  });

  test.each([
    ['03:59', 'dinner'],
    ['04:00', 'breakfast'],
    ['10:59', 'breakfast'],
    ['11:00', 'lunch'],
    ['15:59', 'lunch'],
    ['16:00', 'dinner'],
    ['23:59', 'dinner'],
    ['00:00', 'dinner'],
  ])('%s -> %s', (time, meal) => {
    expect(getDailyLuckMealSlot(kst(`2026-11-30T${time}:00`))).toBe(meal);
  });

  test('같은 날 같은 값: 손 없는 날, 운세, 행운 값', () => {
    expect(getDailyLuckNoSon('2026-11-30')).toEqual(
      getDailyLuckNoSon('2026-11-30')
    );
    for (const s of SELECTIONS) {
      expect(buildDailyLuckFortune(s, '2026-11-30')).toEqual(
        buildDailyLuckFortune(s, '2026-11-30')
      );
    }
  });

  test('손 없는 날은 2026~2049 밖이거나 잘못된 키면 null', () => {
    expect(getDailyLuckNoSon('2025-12-31')).toBeNull();
    expect(getDailyLuckNoSon('2050-01-01')).toBeNull();
    expect(getDailyLuckNoSon('abc')).toBeNull();
    expect(getDailyLuckNoSon('2026-11-30')).not.toBeNull();
  });
});

describe('AC-4: 메뉴 seed', () => {
  test('같은 날 같은 끼니는 같은 후보이고 secureRandomInt를 부르지 않는다', () => {
    const spy = vi.spyOn(random, 'secureRandomInt');
    for (const meal of ['breakfast', 'lunch', 'dinner'] as const) {
      const a = pickDailyLuckMeal('2026-11-30', meal);
      const b = pickDailyLuckMeal('2026-11-30', meal);
      expect(a).not.toBeNull();
      expect(a).toBe(b);
      expect(MEAL_MENUS[meal]).toContain(a);
    }
    expect(spy).not.toHaveBeenCalled();
  });

  test('날짜가 바뀌면 후보가 달라질 수 있다(30일 중 2종 이상)', () => {
    const names = new Set<string>();
    for (let d = 1; d <= 30; d++) {
      const key = `2026-11-${String(d).padStart(2, '0')}`;
      names.add(pickDailyLuckMeal(key, 'lunch')?.name ?? '');
    }
    expect(names.size).toBeGreaterThan(1);
  });
});

describe('meal-picks AC-3~5: 메뉴 후보 3개', () => {
  const MEALS = ['breakfast', 'lunch', 'dinner'] as const;
  const keys = Array.from({ length: 40 }, (_, i) =>
    new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10)
  );

  test('AC-3: 같은 날짜·끼니면 이름과 순서가 같다', () => {
    const spy = vi.spyOn(random, 'secureRandomInt');
    for (const meal of MEALS) {
      const a = pickDailyLuckMeals('2026-11-30', meal).map((m) => m.name);
      const b = pickDailyLuckMeals('2026-11-30', meal).map((m) => m.name);
      expect(a).toEqual(b);
    }
    expect(spy).not.toHaveBeenCalled();
  });

  test.each([
    ['03:59', 'dinner'],
    ['04:00', 'breakfast'],
    ['10:59', 'breakfast'],
    ['11:00', 'lunch'],
    ['15:59', 'lunch'],
    ['16:00', 'dinner'],
  ] as const)('AC-3: %s 끼니 %s의 후보를 쓴다', (time, meal) => {
    const slot = getDailyLuckMealSlot(kst(`2026-11-30T${time}:00`));
    expect(slot).toBe(meal);
    expect(pickDailyLuckMeals('2026-11-30', slot)).toEqual(
      pickDailyLuckMeals('2026-11-30', meal)
    );
  });

  test('AC-4: 첫 번째는 pickDailyLuckMeal 결과와 같다', () => {
    for (const key of keys) {
      for (const meal of MEALS) {
        expect(pickDailyLuckMeals(key, meal)[0], `${key} ${meal}`).toBe(
          pickDailyLuckMeal(key, meal)
        );
      }
    }
  });

  test('AC-5: 3개, 서로 다른 category, 이름 중복 없음, 저녁은 야식 없음', () => {
    for (const key of keys) {
      for (const meal of MEALS) {
        const picks = pickDailyLuckMeals(key, meal);
        const at = `${key} ${meal}`;
        expect(picks, at).toHaveLength(3);
        expect(new Set(picks.map((m) => m.category)).size, at).toBe(3);
        expect(new Set(picks.map((m) => m.name)).size, at).toBe(3);
        if (meal === 'dinner') {
          expect(
            picks.some((m) => m.category === 'lateNight'),
            at
          ).toBe(false);
        }
      }
    }
  });
});

describe('AC-5: 행운 숫자와 운세 seed', () => {
  test('24개 선택 x 40일 모두 1~10 사이 숫자 1~2개', () => {
    for (const s of SELECTIONS) {
      for (let i = 0; i < 40; i++) {
        const key = new Date(Date.UTC(2026, 10, 1 + i))
          .toISOString()
          .slice(0, 10);
        const { numbers, color, summary } = buildDailyLuckFortune(s, key);
        expect(numbers.length, `${s.key} ${key}`).toBeGreaterThanOrEqual(1);
        expect(numbers.length).toBeLessThanOrEqual(2);
        for (const n of numbers) {
          expect(Number.isInteger(n)).toBe(true);
          expect(n).toBeGreaterThanOrEqual(1);
          expect(n).toBeLessThanOrEqual(10);
        }
        expect(color).not.toBe('');
        expect(summary).not.toBe('');
      }
    }
  });

  test('기존 seed 함수 결과가 기존 문자열과 같다', () => {
    expect(buildFortuneTtiSeed('rat', '2026-11-05')).toBe(
      'fortune-v1|tti|rat|2026-11-05'
    );
    expect(buildFortuneStarSignSeed('leo', '2026-11-05')).toBe(
      'fortune-v1|star-sign|leo|2026-11-05'
    );
  });
});

describe('선택값 검증', () => {
  test('24개 모두 왕복되고 목록 밖 값은 null', () => {
    for (const s of SELECTIONS) {
      expect(parseDailyLuckSelection(toDailyLuckSelectValue(s))).toEqual(s);
    }
    for (const bad of ['', 'tti', 'tti:xx', 'star-sign:rat', 'x:leo', 'tti:']) {
      expect(parseDailyLuckSelection(bad), bad).toBeNull();
    }
  });
});

describe('home-no-son AC-2: 앞으로 7일 손 없는 날', () => {
  const key = (t: number) => new Date(t).toISOString().slice(0, 10);
  const utc = (k: string) => Date.parse(`${k}T00:00:00Z`);
  const DAY = 86_400_000;

  /** 시작일부터 7일을 하나씩 직접 확인한 기준값 */
  function expectedDays(start: string): string[] {
    const out: string[] = [];
    for (let i = 0; i < 7; i++) {
      const k = key(utc(start) + i * DAY);
      const info = getDailyLuckNoSon(k);
      if (info?.isNoSonDay) out.push(k);
    }
    return out;
  }
  const keyOf = (d: { solar: { year: number; month: number; day: number } }) =>
    `${d.solar.year}-${String(d.solar.month).padStart(2, '0')}-${String(d.solar.day).padStart(2, '0')}`;

  function sweep(from: string, to: string) {
    const results: [string, ReturnType<typeof getDailyLuckUpcomingNoSon>][] =
      [];
    for (let t = utc(from); t <= utc(to); t += DAY) {
      results.push([key(t), getDailyLuckUpcomingNoSon(key(t))]);
    }
    return results;
  }

  test('연말·윤년 2월 말·월 경계 윈도우가 하루씩 센 값과 같다', () => {
    const ranges: [string, string][] = [
      ['2026-12-20', '2027-01-05'],
      ['2027-12-20', '2028-01-05'],
      ['2028-02-20', '2028-03-05'], // 윤년: 2/29 포함
      ['2027-02-20', '2027-03-05'], // 평년
      ['2026-03-25', '2026-04-05'],
    ];
    for (const [from, to] of ranges) {
      for (const [k, r] of sweep(from, to)) {
        const want = expectedDays(k);
        if (want.length > 0) {
          expect(r?.days.map(keyOf), k).toEqual(want);
          expect(r?.next, k).toBeNull();
        }
      }
    }
    // 연도를 넘는 윈도우가 새해 날짜를 실제로 포함한다
    const crossing = sweep('2026-12-26', '2026-12-31').flatMap(([, r]) =>
      (r?.days ?? []).map(keyOf).filter((k) => k.startsWith('2027'))
    );
    expect(crossing.length).toBeGreaterThan(0);
    // 윤년 2/29도 표 안의 유효한 날이라 윈도우에 계산된다
    expect(getDailyLuckNoSon('2028-02-29')).not.toBeNull();
  });

  test('7일 안이 비면 days는 빈 배열이고 next는 7일 뒤의 첫 손 없는 날', () => {
    const empties = sweep('2026-01-01', '2030-12-31').filter(
      ([k, r]) => r && expectedDays(k).length === 0
    );
    expect(empties.length).toBeGreaterThan(0);
    for (const [k, r] of empties) {
      expect(r?.days, k).toEqual([]);
      const next = r?.next;
      expect(next, k).toBeTruthy();
      if (next) {
        expect(next.isNoSonDay).toBe(true);
        expect(utc(keyOf(next))).toBeGreaterThanOrEqual(utc(k) + 7 * DAY);
      }
    }
  });

  test('범위(2026~2049) 밖 기준 날짜와 잘못된 키는 null', () => {
    expect(getDailyLuckUpcomingNoSon('2025-12-31')).toBeNull();
    expect(getDailyLuckUpcomingNoSon('2050-01-01')).toBeNull();
    expect(getDailyLuckUpcomingNoSon('abc')).toBeNull();
  });

  test('2049년 말: 범위 밖 날은 빼고, 없으면 null', () => {
    for (const [k, r] of sweep('2049-12-20', '2049-12-31')) {
      const want = expectedDays(k);
      if (want.length > 0) {
        expect(r?.days.map(keyOf), k).toEqual(want);
        for (const d of r?.days ?? []) expect(d.solar.year).toBe(2049);
      } else {
        // 다음 손 없는 날이 범위 밖이므로 null이어야 한다
        expect(r, k).toBeNull();
      }
    }
  });
});
