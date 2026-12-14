/**
 * Lightweight in-memory sliding-window rate limiter.
 * Keys by authenticated user ID when available, otherwise falls back to IP.
 */
export function createRateLimiter({ windowMs = 60_000, max = 20, keyPrefix = "rl" } = {}) {
  const buckets = new Map();

  // Periodic cleanup to avoid unbounded memory growth
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of buckets.entries()) {
      const recent = timestamps.filter((t) => t > cutoff);
      if (recent.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, recent);
      }
    }
  }, Math.max(windowMs, 60_000));

  if (typeof cleanupTimer.unref === "function") {
    cleanupTimer.unref();
  }

  return (req, res, next) => {
    const identity = req.user?._id?.toString() || req.ip || "anonymous";
    const key = `${keyPrefix}:${identity}`;
    const now = Date.now();
    const cutoff = now - windowMs;

    const history = (buckets.get(key) || []).filter((t) => t > cutoff);
    if (history.length >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((history[0] + windowMs - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message: `Rate limit exceeded. Please wait ${retryAfterSec}s before trying again.`,
      });
    }

    history.push(now);
    buckets.set(key, history);
    next();
  };
}
