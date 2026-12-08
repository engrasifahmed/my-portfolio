/**
 * Lightweight IP rate limiting and origin validation for public API routes.
 * Uses Upstash Redis REST API when UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN
 * are configured, with a zero-dependency in-memory sliding-window fallback.
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
  namespace?: string;
}

const DEFAULT_LIMIT = 15;
const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_TRACKED_KEYS = 2000;
const DEFAULT_DAILY_CAP = 500;
const DAY_MS = 24 * 60 * 60 * 1000;
const UPSTASH_TIMEOUT_MS = 2000;

const memoryStore = new Map<string, number[]>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

/**
 * In production, ensures browser requests originate from this site's host
 * (or configured NEXT_PUBLIC_SITE_URL) to block cross-site API proxying.
 */
export function validateOrigin(request: Request): boolean {
  if (process.env.NODE_ENV !== "production") return true;

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const source = origin || referer;

  // Reject missing origin/referer in production to prevent casual cross-site/bot abuse.
  if (!source) return false;

  let sourceHost: string;
  try {
    sourceHost = new URL(source).host.toLowerCase();
  } catch {
    return false;
  }

  const allowedHosts = new Set<string>();
  // Host only: X-Forwarded-Host can be set by the caller on hosts that don't overwrite it.
  const requestHost = request.headers.get("host");
  if (requestHost) allowedHosts.add(requestHost.toLowerCase());

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowedHosts.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase());
    } catch {
      /* ignore malformed env url */
    }
  }

  if (process.env.VERCEL_URL) {
    allowedHosts.add(process.env.VERCEL_URL.toLowerCase());
  }

  return allowedHosts.has(sourceHost);
}

async function checkUpstashRateLimit(
  key: string,
  limit: number,
  windowSec: number,
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const bucket = Math.floor(Date.now() / 1000 / windowSec);
    const redisKey = `${key}:${bucket}`;
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, windowSec],
      ]),
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTASH_TIMEOUT_MS),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data?.[0]?.result ?? 1);
    const remaining = Math.max(0, limit - count);
    const nextResetSec = (bucket + 1) * windowSec;
    const retryAfterSeconds = Math.max(1, nextResetSec - Math.floor(Date.now() / 1000));

    return {
      allowed: count <= limit,
      remaining,
      retryAfterSeconds,
    };
  } catch {
    return null;
  }
}

/** Re-inserts the key so the Map stays ordered from least to most recently used. */
function remember(key: string, timestamps: number[]) {
  memoryStore.delete(key);
  memoryStore.set(key, timestamps);
}

function checkMemoryRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;

  // Bounded memory: drop the least recently used keys first.
  while (memoryStore.size > MAX_TRACKED_KEYS) {
    const oldestKey = memoryStore.keys().next().value;
    if (oldestKey === undefined) break;
    memoryStore.delete(oldestKey);
  }

  const existing = (memoryStore.get(key) ?? []).filter((t) => t > cutoff);
  if (existing.length >= limit) {
    const oldest = existing[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    remember(key, existing);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  existing.push(now);
  remember(key, existing);
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.length),
    retryAfterSeconds: 0,
  };
}

export async function checkRateLimit(
  request: Request,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const limit = options.limit ?? DEFAULT_LIMIT;
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const namespace = options.namespace ?? "portfolio-ai";
  const ip = getClientIp(request);
  const key = `rl:${namespace}:${ip}`;

  return consume(key, limit, windowMs);
}

async function consume(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const distributed = await checkUpstashRateLimit(key, limit, Math.ceil(windowMs / 1000));
  if (distributed) return distributed;

  return checkMemoryRateLimit(key, limit, windowMs);
}

/**
 * Cap on requests per day from all visitors together (ASSISTANT_DAILY_LIMIT, default 500).
 * Site-wide only when Upstash is configured; otherwise each server instance counts its own.
 */
export async function checkDailyCap(namespace: string): Promise<RateLimitResult> {
  const configured = Number(process.env.ASSISTANT_DAILY_LIMIT);
  const limit = Number.isInteger(configured) && configured > 0 ? configured : DEFAULT_DAILY_CAP;
  return consume(`rl:${namespace}:all-visitors`, limit, DAY_MS);
}
