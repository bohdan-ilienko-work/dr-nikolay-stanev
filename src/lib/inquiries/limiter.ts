export type LimitResult = { allowed: boolean; retryAfterSeconds: number };
export type InquiryLimiter = { check(key: string): LimitResult };

/** Local-process protection only. A distributed host needs a shared limiter. */
export function createInquiryLimiter(
  limit = 5,
  windowMs = 60_000,
  now = Date.now,
): InquiryLimiter {
  const buckets = new Map<string, { count: number; expiresAt: number }>();
  return {
    check(key) {
      const time = now();
      for (const [bucketKey, bucket] of buckets)
        if (bucket.expiresAt <= time) buckets.delete(bucketKey);
      const bucket = buckets.get(key) ?? {
        count: 0,
        expiresAt: time + windowMs,
      };
      bucket.count += 1;
      buckets.set(key, bucket);
      return {
        allowed: bucket.count <= limit,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((bucket.expiresAt - time) / 1000),
        ),
      };
    },
  };
}
