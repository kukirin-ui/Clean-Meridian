package com.meridian.core.mind;

import static org.junit.Assert.*;

import org.junit.Test;

/** 3.0.1.4 Recovery: one outcome vocabulary for Core's repairs, and the renderer bound that prevents a reload loop. */
public class RecoveryTest {
    @Test public void outcomes() {
        assertEquals(Recovery.Outcome.BLOCKED, Recovery.of(false, false, false, false, null));
        assertEquals(Recovery.Outcome.CANCELLED, Recovery.of(true, true, false, false, null));
        assertEquals(Recovery.Outcome.INFRASTRUCTURE_ERROR, Recovery.of(true, false, true, false, null));
        assertEquals("started but not rechecked is not a pass", Recovery.Outcome.UNRESOLVED, Recovery.of(true, false, false, true, null));
        assertEquals(Recovery.Outcome.UNRESOLVED, Recovery.of(true, false, false, false, Boolean.FALSE));
        assertEquals(Recovery.Outcome.FAIL, Recovery.of(true, false, false, true, Boolean.TRUE));
        assertEquals(Recovery.Outcome.PASS, Recovery.of(true, false, false, true, Boolean.FALSE));
    }

    @Test public void recordCarriesTheFieldsAndOnlyTheFirstLineOfTheResult() {
        String r = Recovery.record("m-1", "search", "search", "owner tap", Recovery.Outcome.FAIL, 2, 3, "still down\nsecret stack line");
        assertTrue(r, r.contains("req=m-1") && r.contains("target=search") && r.contains("approval=owner tap") && r.contains("outcome=FAIL") && r.contains("attempt=2/3"));
        assertFalse(r.contains("secret stack line"));
    }

    @Test public void rendererTwoRecreatesThenSafeModeUntilTheOwnerRetries() {
        Recovery.Window w = new Recovery.Window(120_000L, 2);
        long t = 1_000_000L;
        assertEquals(Recovery.Step.RECREATE, w.failed(t));
        assertEquals(Recovery.Step.RECREATE, w.failed(t + 30_000));
        assertEquals(Recovery.Step.SAFE_MODE, w.failed(t + 60_000));
        assertEquals("no recreate loop: it stays in Safe Mode", Recovery.Step.SAFE_MODE, w.failed(t + 90_000));
        w.reset();
        assertEquals("the owner's Retry starts again", Recovery.Step.RECREATE, w.failed(t + 100_000));
    }

    @Test public void rendererQuietPeriodStartsTheCountAgain() {
        Recovery.Window w = new Recovery.Window(120_000L, 2);
        assertEquals(Recovery.Step.RECREATE, w.failed(0 + 1));
        assertEquals(Recovery.Step.RECREATE, w.failed(1 + 120_001));
        assertEquals(1, w.count());
        assertEquals(Recovery.Step.RECREATE, w.failed(1 + 120_001 + 10));
        assertEquals(Recovery.Step.SAFE_MODE, w.failed(1 + 120_001 + 20));
    }
}
