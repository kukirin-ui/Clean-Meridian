package com.meridian.shell;

import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Process-wide single-flight gate for operations whose underlying platform call cannot be cancelled.
 * A timed-out caller must not start another worker while the previous worker is still alive.
 */
final class SingleFlightGate {
    private final AtomicBoolean active = new AtomicBoolean(false);

    boolean tryAcquire() {
        return active.compareAndSet(false, true);
    }

    void release() {
        active.set(false);
    }
}
