/**
 * Lightweight in-memory sliding-window rate limiter per client IP.
 * Free-tier friendly (zero Redis or paid infrastructure).
 */
export function createRateLimiter({ maxPerMinute = 12, keyPrefix = 'api' } = {}) {
  const buckets = new Map();

  return function rateLimitMiddleware(req, res, next) {
    const fwd = req.headers['x-forwarded-for'];
    const ip =
      typeof fwd === 'string'
        ? fwd.split(',')[0].trim()
        : req.socket?.remoteAddress || 'local';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const cutoff = now - 60_000;

    const recent = (buckets.get(key) || []).filter((ts) => ts > cutoff);
    if (recent.length >= maxPerMinute) {
      return res.status(429).json({
        status: 'error',
        code: 'RATE_LIMITED',
        message: 'Too many requests in a short time. Please wait a minute and try again.',
      });
    }

    recent.push(now);
    buckets.set(key, recent);
    return next();
  };
}
