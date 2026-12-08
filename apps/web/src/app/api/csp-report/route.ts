import { NextResponse } from 'next/server';
import { createRateLimiter } from '@/lib/rate-limit';

const MAX_BODY_BYTES = 16_384 as const;
const checkRate = createRateLimiter(60_000, 30);

/**
 * Accepts CSP violation reports.
 * Supports legacy `report-uri` format ({"csp-report": {...}})
 * and modern Reporting API batch format.
 */
export async function POST(req: Request): Promise<Response> {
  // 너무 잦거나 큰 요청은 읽지 않고 버린다(응답은 항상 204)
  const size = Number(req.headers.get('content-length') ?? 0);
  if (!checkRate(req) || size > MAX_BODY_BYTES) {
    return new NextResponse(null, { status: 204 });
  }
  try {
    const contentType = req.headers.get('content-type') || '';
    let payload: unknown;
    if (contentType.includes('application/reports+json')) {
      payload = await req.json();
    } else if (contentType.includes('application/csp-report')) {
      payload = await req.json();
    } else if (contentType.includes('application/json')) {
      payload = await req.json();
    } else {
      const text = await req.text();
      payload = { raw: text };
    }

    // For now, just log. In production, forward to a logging service or store minimally.
    console.warn('[CSP-REPORT]', JSON.stringify(payload).slice(0, 2000));
  } catch (err) {
    console.error('[CSP-REPORT] parse-error', err);
  }
  // Always 204 to avoid retries
  return new NextResponse(null, { status: 204 });
}
