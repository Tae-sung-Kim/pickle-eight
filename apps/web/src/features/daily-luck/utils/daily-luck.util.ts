import { FORTUNE_ROUTES } from '@pickle-eight/core/fortune/constants/fortune-route.constant';
import { FORTUNE_STAR_SIGNS } from '@pickle-eight/core/fortune/constants/fortune-star-sign.constant';
import { FORTUNE_ZODIAC } from '@pickle-eight/core/fortune/constants/fortune-zodiac.constant';
import { FORTUNE_COMMON_POOL } from '@pickle-eight/core/fortune/constants/pools/common.constant';
import { FORTUNE_STAR_SIGN_POOLS } from '@pickle-eight/core/fortune/constants/pools/star-sign-pools.constant';
import { FORTUNE_TTI_POOLS } from '@pickle-eight/core/fortune/constants/pools/tti-pools.constant';
import { parseDateKey } from '@pickle-eight/core/fortune/utils/fortune-date.util';
import { buildFortuneReading } from '@pickle-eight/core/fortune/utils/fortune-reading.util';
import {
  buildFortuneStarSignSeed,
  buildFortuneTtiSeed,
  createFortuneRng,
  hashFortuneSeed,
} from '@pickle-eight/core/fortune/utils/fortune-seed.util';
import { MEAL_MENUS } from '@pickle-eight/core/meal/constants/meal-menu.constant';
import type {
  MealKeyType,
  MealMenuType,
} from '@pickle-eight/core/meal/types/meal.type';
import {
  filterMealMenus,
  pickMealMenu,
} from '@pickle-eight/core/meal/utils/meal-pick.util';
import {
  fromJulianDayNumber,
  toJulianDayNumber,
} from '@pickle-eight/core/shared/lib/date';
import type { NoSonDayInfoType } from '@/features/no-son-days/types/no-son-days.type';
import {
  getNoSonDayInfo,
  getNoSonTodayStatus,
} from '@/features/no-son-days/utils/no-son-days.util';
import type { TarotDrawnCardType } from '@/features/tarot/types/tarot.type';
import { getTarotCardById } from '@/features/tarot/utils/tarot-card.util';
import { getTarotFirstSentence } from '@/features/tarot/utils/tarot-share.util';
import { DAILY_LUCK_MEAL_SEED_PREFIX } from '../constants/daily-luck.constant';
import type {
  DailyLuckFortuneType,
  DailyLuckSelectionType,
  DailyLuckTarotType,
} from '../types/daily-luck.type';

/** Select 값 "tti:rat" / "star-sign:leo" */
export function toDailyLuckSelectValue(
  selection: DailyLuckSelectionType
): string {
  return `${selection.kind}:${selection.key}`;
}

/** 키 목록에 있는 값만 받는다. 그 밖은 null */
export function parseDailyLuckSelection(
  value: string
): DailyLuckSelectionType | null {
  const [kind, key] = value.split(':');
  if (kind === 'tti') {
    const found = FORTUNE_ZODIAC.find((item) => item.key === key);
    return found ? { kind, key: found.key } : null;
  }
  if (kind === 'star-sign') {
    const found = FORTUNE_STAR_SIGNS.find((item) => item.key === key);
    return found ? { kind, key: found.key } : null;
  }
  return null;
}

/** /fortune/tti, /fortune/star-sign과 같은 seed라 같은 날 같은 선택이면 같은 결과다 */
export function buildDailyLuckFortune(
  selection: DailyLuckSelectionType,
  dateKey: string
): DailyLuckFortuneType {
  const isTti = selection.kind === 'tti';
  const reading = buildFortuneReading(
    selection.kind === 'tti'
      ? {
          seedText: buildFortuneTtiSeed(selection.key, dateKey),
          dateKey,
          pool: FORTUNE_TTI_POOLS[selection.key],
          common: FORTUNE_COMMON_POOL,
        }
      : {
          seedText: buildFortuneStarSignSeed(selection.key, dateKey),
          dateKey,
          pool: FORTUNE_STAR_SIGN_POOLS[selection.key],
          common: FORTUNE_COMMON_POOL,
        }
  );
  const items = isTti ? FORTUNE_ZODIAC : FORTUNE_STAR_SIGNS;
  return {
    name: items.find((item) => item.key === selection.key)?.name ?? '',
    summary: reading.summary,
    color: reading.lucky.color,
    numbers: reading.lucky.numbers,
    detailPath: isTti ? FORTUNE_ROUTES.tti : FORTUNE_ROUTES.starSign,
  };
}

/** '2026-11-30' -> '2026년 11월 30일' */
export function formatDailyLuckDate(dateKey: string): string {
  const ymd = parseDateKey(dateKey);
  return ymd ? `${ymd.year}년 ${ymd.month}월 ${ymd.day}일` : dateKey;
}

/** 범위(2026~2049) 밖이거나 날짜 키가 잘못되면 null */
export function getDailyLuckNoSon(dateKey: string): NoSonDayInfoType | null {
  const ymd = parseDateKey(dateKey);
  return ymd ? getNoSonDayInfo(ymd) : null;
}

export type DailyLuckUpcomingNoSonType = Readonly<{
  /** 오늘 포함 7일 안의 손 없는 날(표시 범위 밖 날짜 제외) */
  days: readonly NoSonDayInfoType[];
  /** days가 비었을 때만 값이 있다. 그 뒤 첫 손 없는 날 */
  next: NoSonDayInfoType | null;
}>;

const UPCOMING_DAYS = 7;

/** 오늘(날짜 키)부터 7일의 손 없는 날. 기준 날짜가 범위 밖이거나 보여 줄 날이 없으면 null */
export function getDailyLuckUpcomingNoSon(
  dateKey: string
): DailyLuckUpcomingNoSonType | null {
  const ymd = parseDateKey(dateKey);
  if (!ymd || !getNoSonDayInfo(ymd)) {
    return null;
  }
  const startJdn = toJulianDayNumber(ymd);
  const days: NoSonDayInfoType[] = [];
  for (let i = 0; i < UPCOMING_DAYS; i += 1) {
    const info = getNoSonDayInfo(fromJulianDayNumber(startJdn + i));
    if (info?.isNoSonDay) {
      days.push(info);
    }
  }
  if (days.length > 0) {
    return { days, next: null };
  }
  const status = getNoSonTodayStatus(ymd);
  const next = status.kind === 'in-range' ? (status.next?.day ?? null) : null;
  return next ? { days, next } : null;
}

/** 한국 시간 시각대의 끼니. 아침 04:00~10:59, 점심 11:00~15:59, 저녁 16:00~03:59 */
export function getDailyLuckMealSlot(date = new Date()): MealKeyType {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Seoul',
      hour: 'numeric',
      hourCycle: 'h23',
    }).format(date)
  );
  if (hour >= 4 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 16) return 'lunch';
  return 'dinner';
}

/** 끼니 기본 후보 중 날짜와 끼니만으로 하나. 돌림판의 secureRandomInt는 쓰지 않는다 */
export function pickDailyLuckMeal(
  dateKey: string,
  meal: MealKeyType
): MealMenuType | null {
  const candidates = filterMealMenus(MEAL_MENUS[meal], {
    categories: [],
    broth: 'all',
  });
  const rng = createFortuneRng(
    hashFortuneSeed(`${DAILY_LUCK_MEAL_SEED_PREFIX}|${dateKey}|${meal}`)
  );
  return pickMealMenu(candidates, null, (max) => Math.floor(rng() * max));
}

const DAILY_LUCK_MEAL_PICK_COUNT = 3;

/**
 * 대표 1개와 대안 2개(최대 3개). 같은 시드 난수를 이어 뽑아 첫 번째는 pickDailyLuckMeal과 같다.
 * 대안은 이미 뽑은 카테고리를 뺀 후보에서 뽑는다. 후보가 모자라면 있는 만큼만 돌려준다.
 */
export function pickDailyLuckMeals(
  dateKey: string,
  meal: MealKeyType
): MealMenuType[] {
  let pool = filterMealMenus(MEAL_MENUS[meal], {
    categories: [],
    broth: 'all',
  });
  const rng = createFortuneRng(
    hashFortuneSeed(`${DAILY_LUCK_MEAL_SEED_PREFIX}|${dateKey}|${meal}`)
  );
  const picked: MealMenuType[] = [];
  while (picked.length < DAILY_LUCK_MEAL_PICK_COUNT) {
    const menu = pickMealMenu(pool, null, (max) => Math.floor(rng() * max));
    if (!menu) break;
    picked.push(menu);
    pool = pool.filter((m) => m.category !== menu.category);
  }
  return picked;
}

export function buildDailyLuckTarot(
  drawn: TarotDrawnCardType
): DailyLuckTarotType | null {
  const card = getTarotCardById(drawn.cardId);
  if (!card) {
    return null;
  }
  const { summary } = drawn.isReversed ? card.reversed : card.upright;
  return {
    name: card.nameKo,
    isReversed: drawn.isReversed,
    sentence: getTarotFirstSentence(summary),
  };
}
