const MAX_ENTRIES = 500;

function getClientIp(req: Request): string {
  const xf = req.headers.get('x-forwarded-for') || '';
  const ip = xf.split(',')[0]?.trim();
  return ip || req.headers.get('x-real-ip') || 'unknown';
}

/**
 * IP별 메모리 속도 제한. 서버리스는 인스턴스마다 따로 세므로 대략적인 방어용이다.
 * shortcut: 인스턴스 단위 카운터, 정확한 전역 제한이 필요하면 Redis 등 공유 저장소로 올린다.
 */
export function createRateLimiter(windowMs: number, max: number) {
  const map = new Map<string, { count: number; resetAt: number }>();

  return function checkRate(req: Request): boolean {
    const ip = getClientIp(req);
    const now = Date.now();
    // 맵이 커졌을 때만 만료 항목을 지운다(요청마다 전체를 훑지 않는다)
    if (map.size > MAX_ENTRIES) {
      for (const [key, entry] of map) {
        if (now > entry.resetAt) {
          map.delete(key);
        }
      }
    }
    const rec = map.get(ip);
    if (!rec || now > rec.resetAt) {
      map.set(ip, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (rec.count >= max) {
      return false;
    }
    rec.count += 1;
    return true;
  };
}
