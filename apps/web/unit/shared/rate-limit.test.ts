import { afterEach, describe, expect, test, vi } from 'vitest';
import { createRateLimiter } from '@/lib/rate-limit';

const req = (ip: string) =>
  new Request('http://localhost/x', { headers: { 'x-forwarded-for': ip } });

describe('createRateLimiter', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('IP별로 한도를 넘으면 막고, 창이 지나면 다시 허용한다', () => {
    vi.useFakeTimers();
    const check = createRateLimiter(1000, 2);
    expect(check(req('1.1.1.1'))).toBe(true);
    expect(check(req('1.1.1.1'))).toBe(true);
    expect(check(req('1.1.1.1'))).toBe(false);
    expect(check(req('2.2.2.2'))).toBe(true);
    vi.advanceTimersByTime(1001);
    expect(check(req('1.1.1.1'))).toBe(true);
  });
});
