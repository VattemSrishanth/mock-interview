package com.intervai.service;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

class AiRateLimiterTest {
    @Test
    void enforcesPerUserLimitAndBoundsTrackedUsers() {
        AiRateLimiter limiter = new AiRateLimiter(2, 60, 2,
                Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC));

        assertTrue(limiter.tryAcquire(1));
        assertEquals(1, limiter.remainingQuota(1));
        assertTrue(limiter.tryAcquire(1));
        assertEquals(0, limiter.remainingQuota(1));
        assertFalse(limiter.tryAcquire(1));
        assertTrue(limiter.tryAcquire(2));
        assertEquals(2, limiter.getTrackedUserCount());
        assertFalse(limiter.tryAcquire(3));
        assertEquals(2, limiter.remainingQuota(3));
    }

    @Test
    void concurrentRequestsCannotExceedPerUserLimit() throws InterruptedException {
        int maxRequests = 5;
        AiRateLimiter limiter = new AiRateLimiter(maxRequests, 60, 10,
                Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC));
        int workers = 32;
        CountDownLatch ready = new CountDownLatch(workers);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger acquired = new AtomicInteger();
        Thread[] threads = new Thread[workers];

        for (int i = 0; i < workers; i++) {
            threads[i] = new Thread(() -> {
                ready.countDown();
                try {
                    start.await();
                    if (limiter.tryAcquire(99)) acquired.incrementAndGet();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            });
            threads[i].start();
        }
        ready.await();
        start.countDown();
        for (Thread thread : threads) thread.join();

        assertEquals(maxRequests, acquired.get());
    }

    @Test
    void resetsWindowAfterExpiryAndEvictsStaleTrackedUsers() {
        final java.util.concurrent.atomic.AtomicReference<Instant> current =
                new java.util.concurrent.atomic.AtomicReference<>(Instant.parse("2026-01-01T00:00:00Z"));
        Clock mutableClock = new Clock() {
            @Override
            public java.time.ZoneId getZone() {
                return ZoneOffset.UTC;
            }

            @Override
            public Clock withZone(java.time.ZoneId zone) {
                return this;
            }

            @Override
            public Instant instant() {
                return current.get();
            }
        };

        AiRateLimiter limiter = new AiRateLimiter(1, 60, 1, mutableClock);
        assertTrue(limiter.tryAcquire(10));
        assertFalse(limiter.tryAcquire(10));
        assertFalse(limiter.tryAcquire(20));

        // Advance past the 60s window so expired entry for user 10 is evicted and user 20 fits
        current.set(current.get().plusSeconds(61));
        assertEquals(1, limiter.remainingQuota(10));
        assertTrue(limiter.tryAcquire(20));
        assertEquals(1, limiter.getTrackedUserCount());
    }
}
