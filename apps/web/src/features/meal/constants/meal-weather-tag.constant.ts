import type {
  MealKeyType,
  MealWeatherTagType,
} from '@/features/meal/types/meal.type';

/**
 * 끼니·날씨별 태그 메뉴 id. 출처: docs/meal-weather/weather-tags.md (승인본). 보통은 키가 없다.
 * 야식 메뉴에는 태그를 달지 않는다.
 */
export const MEAL_WEATHER_TAGS: {
  readonly [K in MealKeyType]: {
    readonly [T in MealWeatherTagType]: readonly string[];
  };
} = {
  lunch: {
    snow: [
      'eomuk',
      'hotteok',
      'seolleongtang',
      'yukgaejang',
      'jjamppong',
      'samgyetang',
      'sundubu-jjigae',
      'dak-gomtang',
    ],
    rain: [
      'kalguksu',
      'kimchi-jjigae',
      'jjamppong',
      'haemul-jjamppong',
      'gamjatang',
      'sundubu-jjigae',
      'biji-jjigae',
    ],
    hot: [
      'naengmyeon',
      'bibim-naengmyeon',
      'kongguksu',
      'bibim-guksu',
      'jjolmyeon',
      'chobap',
      'caesar-salad',
    ],
    cold: [
      'eomuk',
      'hotteok',
      'seolleongtang',
      'yukgaejang',
      'jjamppong',
      'samgyetang',
      'gomtang',
      'sundubu-jjigae',
      'dak-gomtang',
      'tonkotsu-ramen',
    ],
  },
  dinner: {
    snow: [
      'seolleongtang',
      'yukgaejang',
      'budae-jjigae',
      'jjamppong',
      'samgyetang',
      'eomuk',
      'hotteok',
      'sundubu-jjigae',
      'tonkotsu-ramen',
    ],
    rain: [
      'kalguksu',
      'kimchi-jjigae',
      'budae-jjigae',
      'jjamppong',
      'haejangguk',
      'sundubu-jjigae',
      'haemul-jjamppong',
    ],
    hot: [
      'naengmyeon',
      'kongguksu',
      'bibim-guksu',
      'jjolmyeon',
      'chobap',
      'sashimi',
      'caesar-salad',
    ],
    cold: [
      'seolleongtang',
      'yukgaejang',
      'gomtang',
      'samgyetang',
      'budae-jjigae',
      'jjamppong',
      'eomuk',
      'hotteok',
      'sundubu-jjigae',
      'tonkotsu-ramen',
    ],
  },
  breakfast: {
    snow: [
      'goguma',
      'tteok',
      'tteokguk',
      'sogogi-mutguk',
      'hwangtae-guk',
      'bugeoguk',
      'kongnamul-guk',
      'gesal-soup',
    ],
    rain: [
      'kimchi-jjigae',
      'sundubu-jjigae',
      'kongnamul-gukbap',
      'kalguksu',
      'kimchi-jeon',
      'kongnamul-guk',
    ],
    hot: [
      'yogurt-bowl',
      'granola',
      'cereal',
      'fruit-dosirak',
      'salmon-salad',
      'avocado-salad',
      'dakgaseumsal-salad',
    ],
    cold: [
      'dak-juk',
      'sogogi-juk',
      'jeonbok-juk',
      'sogogi-mutguk',
      'tteokguk',
      'potato-soup',
      'mushroom-soup',
      'gesal-soup',
      'onion-soup',
    ],
  },
};
