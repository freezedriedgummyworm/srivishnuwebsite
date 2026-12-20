interface RateEntry {
  timestamps: number[];
}

const store = new Map<string, RateEntry>();

export function checkRateLimit(
  key: string,
  maxRequests = 5,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = store.get(key);
  const recent = (existing?.timestamps || []).filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  store.set(key, { timestamps: recent });
  return { allowed: true, retryAfterSeconds: 0 };
}
