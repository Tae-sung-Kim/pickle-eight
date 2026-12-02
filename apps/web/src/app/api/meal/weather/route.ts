import { isMealWeatherRegionKey } from '@pickle-eight/core/meal/utils/meal-weather.util';
import { NextResponse } from 'next/server';
import { mealWeatherRepository } from '@/features/meal/services/meal-weather.repository';
import { createRateLimiter } from '@/lib/rate-limit';

const RATE_LIMIT_WINDOW_MS = 60_000 as const; // 1 minute
const RATE_LIMIT_MAX = 30 as const; // max requests per IP per window
const NO_STORE = { 'Cache-Control': 'no-store' } as const;

const checkRate = createRateLimiter(RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX);

const json = (body: unknown, status: number) =>
  NextResponse.json(body, { status, headers: NO_STORE });

export async function GET(request: Request) {
  if (!checkRate(request)) return json({ error: 'rate_limited' }, 429);

  const region = new URL(request.url).searchParams.get('region');
  if (!isMealWeatherRegionKey(region)) {
    return json({ error: 'invalid_region' }, 400);
  }

  try {
    return json(await mealWeatherRepository.getWeather(region), 200);
  } catch {
    return json({ error: 'weather_unavailable' }, 503);
  }
}
