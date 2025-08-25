import { NextResponse } from "next/server";

type Bucket = { tokens: number; last: number };
const buckets = new Map<string, Bucket>();

// 60 istek/dk/IP
const CAPACITY = 60;
const REFILL_PER_MS = CAPACITY / 60_000;

function take(ip: string): boolean {
  const now = Date.now();
  const b = buckets.get(ip) ?? { tokens: CAPACITY, last: now };
  const elapsed = now - b.last;
  b.tokens = Math.min(CAPACITY, b.tokens + elapsed * REFILL_PER_MS);
  b.last = now;

  if (b.tokens >= 1) {
    b.tokens -= 1;
    buckets.set(ip, b);
    return true;
  }
  buckets.set(ip, b);
  return false;
}

export function middleware(req: Request) {
  const url = new URL(req.url);
  const isApi =
    url.pathname.startsWith("/api/search") ||
    url.pathname.startsWith("/api/search-cursor");
  if (!isApi) return NextResponse.next();

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    (req as any).ip ||
    "127.0.0.1";

  if (!take(ip)) {
    return NextResponse.json(
      { error: "Too Many Requests" },
      {
        status: 429,
        headers: { "Retry-After": "10" },
      }
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/search", "/api/search-cursor"],
};
