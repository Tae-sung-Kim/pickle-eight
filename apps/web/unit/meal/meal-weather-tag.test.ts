import {
  MEAL_MENU_COUNTS,
  MEAL_MENUS,
} from '@pickle-eight/core/meal/constants/meal-menu.constant';
import { MEAL_WEATHER_TAGS } from '@pickle-eight/core/meal/constants/meal-weather-tag.constant';
import type { MealKeyType } from '@pickle-eight/core/meal/types/meal.type';
import { describe, expect, it } from 'vitest';

const MEALS: MealKeyType[] = ['breakfast', 'lunch', 'dinner'];
const TAGS = ['snow', 'rain', 'hot', 'cold'] as const;
const ids = (meal: MealKeyType) => MEAL_MENUS[meal].map((m) => m.id as string);

describe('MEAL_MENU_COUNTS', () => {
  it('실제 길이와 같고 아침 100·점심 140·저녁 200', () => {
    for (const meal of MEALS) {
      expect(MEAL_MENU_COUNTS[meal]).toBe(MEAL_MENUS[meal].length);
    }
    expect(MEAL_MENU_COUNTS).toEqual({
      breakfast: 100,
      lunch: 140,
      dinner: 200,
    });
  });
});

describe('날씨 태그 상수', () => {
  it('보통 키가 없고 끼니×날씨 12칸이 있다', () => {
    for (const meal of MEALS) {
      expect(Object.keys(MEAL_WEATHER_TAGS[meal]).sort()).toEqual(
        [...TAGS].sort()
      );
    }
  });

  for (const meal of MEALS) {
    for (const tag of TAGS) {
      it(`${meal}/${tag}: 5개 이상, 중복 없음, 모두 해당 끼니 메뉴에 존재`, () => {
        const list = MEAL_WEATHER_TAGS[meal][tag];
        expect(list.length).toBeGreaterThanOrEqual(5);
        expect(new Set(list).size).toBe(list.length);
        const all = new Set(ids(meal));
        expect(list.filter((id) => !all.has(id))).toEqual([]);
      });
    }
  }

  it('저녁 태그는 야식 메뉴를 가리키지 않는다', () => {
    const late = new Set(
      MEAL_MENUS.dinner
        .filter((m) => m.category === 'lateNight')
        .map((m) => m.id as string)
    );
    for (const tag of TAGS) {
      expect(
        MEAL_WEATHER_TAGS.dinner[tag].filter((id) => late.has(id))
      ).toEqual([]);
    }
  });
});
