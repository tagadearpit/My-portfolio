export interface RateLimitWindow {
  count: number;
  resetAt: number;
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  maxKeys: number;
}

export const DEFAULT_RATE_LIMIT: RateLimitConfig = {
  windowMs: 60_000,
  maxRequests: 12,
  maxKeys: 1_000,
};

export function createRateLimiter(config: RateLimitConfig = DEFAULT_RATE_LIMIT) {
  const windows = new Map<string, RateLimitWindow>();

  function pruneExpired(now: number) {
    if (windows.size <= config.maxKeys) return;
    for (const [key, entry] of windows) {
      if (entry.resetAt <= now) {
        windows.delete(key);
      }
    }
    while (windows.size > config.maxKeys) {
      const oldestKey = windows.keys().next().value;
      if (oldestKey === undefined) break;
      windows.delete(oldestKey);
    }
  }

  return {
    consume(key: string, now = Date.now()): { limited: boolean; retryAfterSeconds: number } {
      pruneExpired(now);
      const current = windows.get(key);
      if (!current || current.resetAt <= now) {
        windows.set(key, { count: 1, resetAt: now + config.windowMs });
        return { limited: false, retryAfterSeconds: 0 };
      }

      current.count += 1;
      if (current.count > config.maxRequests) {
        const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
        return { limited: true, retryAfterSeconds };
      }

      return { limited: false, retryAfterSeconds: 0 };
    },
    size(): number {
      return windows.size;
    },
  };
}
