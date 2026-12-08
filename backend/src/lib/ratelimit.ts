// In-memory token bucket rate limiter, one bucket per key (usually IP).
// This is a local safety net only. In production the limiter lives in
// Valkey so it is shared across backend instances.

export interface TokenBucketOptions {
  capacity: number;
  refillPerSecond: number;
}

export class TokenBucket {
  private tokens: number;
  private lastRefillMs: number;
  private readonly capacity: number;
  private readonly refillPerSecond: number;
  private readonly now: () => number;

  constructor(options: TokenBucketOptions, now: () => number = Date.now) {
    this.capacity = options.capacity;
    this.refillPerSecond = options.refillPerSecond;
    this.tokens = options.capacity;
    this.lastRefillMs = now();
    this.now = now;
  }

  private refill(): void {
    const nowMs = this.now();
    const elapsedSeconds = (nowMs - this.lastRefillMs) / 1000;
    if (elapsedSeconds <= 0) {
      return;
    }
    this.tokens = Math.min(this.capacity, this.tokens + elapsedSeconds * this.refillPerSecond);
    this.lastRefillMs = nowMs;
  }

  /** Consume one token. Returns true when allowed, false when the bucket is empty. */
  consume(): boolean {
    this.refill();
    if (this.tokens < 1) {
      return false;
    }
    this.tokens -= 1;
    return true;
  }

  /** Current token count, after refilling. Useful for tests and debugging. */
  available(): number {
    this.refill();
    return this.tokens;
  }
}

export class RateLimiter {
  private readonly buckets = new Map<string, TokenBucket>();
  private readonly capacity: number;
  private readonly refillPerSecond: number;
  private readonly now: () => number;

  constructor(capacity: number, refillPerSecond: number, now: () => number = Date.now) {
    this.capacity = capacity;
    this.refillPerSecond = refillPerSecond;
    this.now = now;
  }

  /** Returns true when the request for this key is allowed. */
  allow(key: string): boolean {
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = new TokenBucket(
        { capacity: this.capacity, refillPerSecond: this.refillPerSecond },
        this.now,
      );
      this.buckets.set(key, bucket);
    }
    return bucket.consume();
  }
}
