package com.meridian.shell;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

/** Plain-Java regression test for the non-cancellable DNS worker gate. */
public final class NetEvidenceGateTest {
    public static void main(String[] args) throws Exception {
        final SingleFlightGate gate = new SingleFlightGate();
        final int workers = 32;
        final CountDownLatch ready = new CountDownLatch(workers);
        final CountDownLatch start = new CountDownLatch(1);
        final CountDownLatch done = new CountDownLatch(workers);
        final AtomicInteger acquired = new AtomicInteger();

        for (int i = 0; i < workers; i++) {
            Thread t = new Thread(new Runnable() {
                public void run() {
                    ready.countDown();
                    try {
                        start.await();
                        if (gate.tryAcquire()) acquired.incrementAndGet();
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        throw new AssertionError(e);
                    } finally {
                        done.countDown();
                    }
                }
            });
            t.start();
        }

        ready.await();
        start.countDown();
        if (!done.await(3, java.util.concurrent.TimeUnit.SECONDS)) {
            throw new AssertionError("concurrent acquisition test did not finish");
        }

        if (acquired.get() != 1) {
            throw new AssertionError("expected exactly one concurrent owner, got " + acquired.get());
        }
        if (gate.tryAcquire()) throw new AssertionError("second owner acquired while first was active");

        gate.release();
        if (!gate.tryAcquire()) throw new AssertionError("gate did not reopen after worker completion");
        gate.release();
        System.out.println("PASS NetEvidenceGateTest");
    }
}
