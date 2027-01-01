// Simple in-memory rate limiter middleware (no external dependencies).

function createRateLimiter({ windowMs = 60000, max = 60, message = "Too many requests. Please wait a moment and try again." } = {}) {
    const hits = new Map();

    // Periodically clean up expired buckets so memory stays bounded.
    const cleanup = setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of hits.entries()) {
            if (entry.resetAt <= now) {
                hits.delete(key);
            }
        }
    }, Math.max(windowMs, 60000));
    if (cleanup.unref) cleanup.unref();

    return function rateLimit(req, res, next) {
        const now = Date.now();
        const ip = req.ip || req.socket?.remoteAddress || "unknown";
        const key = `${ip}:${req.baseUrl}`;

        let entry = hits.get(key);
        if (!entry || entry.resetAt <= now) {
            entry = { count: 0, resetAt: now + windowMs };
            hits.set(key, entry);
        }

        entry.count += 1;
        if (entry.count > max) {
            return res.status(429).json({ error: message });
        }

        return next();
    };
}

module.exports = { createRateLimiter };
