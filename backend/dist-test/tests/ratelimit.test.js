import { test } from "node:test";
import assert from "node:assert/strict";
import { TokenBucket, RateLimiter } from "../src/lib/ratelimit.js";
test("token bucket allows up to capacity, then denies", () => {
    let nowMs = 0;
    const bucket = new TokenBucket({ capacity: 3, refillPerSecond: 1 }, () => nowMs);
    assert.equal(bucket.consume(), true);
    assert.equal(bucket.consume(), true);
    assert.equal(bucket.consume(), true);
    assert.equal(bucket.consume(), false);
});
test("token bucket refills over time, up to capacity", () => {
    let nowMs = 0;
    const bucket = new TokenBucket({ capacity: 2, refillPerSecond: 1 }, () => nowMs);
    assert.equal(bucket.consume(), true);
    assert.equal(bucket.consume(), true);
    assert.equal(bucket.consume(), false);
    nowMs = 1500; // 1.5 seconds later, 1.5 tokens refilled
    assert.equal(bucket.consume(), true);
    assert.equal(bucket.consume(), false);
    nowMs = 10_000; // far in the future, bucket is full again
    assert.equal(bucket.available(), 2);
});
test("rate limiter keeps separate buckets per key", () => {
    const limiter = new RateLimiter(1, 0);
    assert.equal(limiter.allow("10.0.0.1"), true);
    assert.equal(limiter.allow("10.0.0.1"), false);
    assert.equal(limiter.allow("10.0.0.2"), true);
});
//# sourceMappingURL=ratelimit.test.js.map