package com.meridian.core.mind;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Random;

import org.junit.Test;

/** 3.0.00: the Learning Kernel's one test: the learner picks what works, notices a shift, and mines a rule it can trust. */
public class KernelTest {

    @Test public void kernelLearnsDetectsAndMines() {
        /* Ranker: action "b" succeeds 80% of the time, "a" 20%; Thompson sampling must end up choosing "b" almost always */
        Random rnd = new Random(7);
        Kernel.Ranker r = new Kernel.Ranker(0.99);
        List<String> acts = Arrays.asList("a", "b");
        int b = 0;
        for (int i = 0; i < 400; i++) {
            String pick = r.choose(acts, "ctx", rnd);
            double p = "b".equals(pick) ? 0.8 : 0.2;
            r.update(pick, "ctx", rnd.nextDouble() < p ? 1 : 0);
            if (i >= 300 && "b".equals(pick)) b++;
        }
        assertTrue("b chosen " + b + "/100 in the last 100", b >= 85);
        assertEquals("b", r.rank(acts, "ctx").get(0));

        /* Detector: steady 40 °C with noise, then a sustained step to 46 °C: one "up", no false alarm before */
        Kernel.Detector d = new Kernel.Detector();
        Random n = new Random(3);
        for (int i = 0; i < 200; i++) assertEquals("false alarm at " + i, 0, d.add(40 + n.nextGaussian() * 0.5));
        int up = 0;
        for (int i = 0; i < 40; i++) if (d.add(46 + n.nextGaussian() * 0.5) == 1) up++;
        assertTrue("shift seen", up >= 1);

        /* Text: PATH abstraction makes two errors the same; SimHash calls near-copies duplicates */
        assertEquals(Kernel.Text.abstractPath("Error at /data/app/x.py line 12"), Kernel.Text.abstractPath("Error at /sdcard/y.py line 7"));
        assertTrue(Kernel.Text.nearDuplicate("the phone throttles after ten minutes of play", "the phone throttles after ten minutes of play!"));

        /* Unify: two concrete fixes become one rule; the guard keeps it and refuses an over-general one */
        List<String> f1 = Kernel.Text.tokens("pip install numpy --upgrade"), f2 = Kernel.Text.tokens("pip install pandas --upgrade");
        List<String> rule = Kernel.Unify.generalize(f1, f2);
        assertEquals(Arrays.asList("pip", "install", Kernel.Unify.HOLE, "upgrade"), rule);
        assertNotNull(Kernel.Unify.match(rule, Kernel.Text.tokens("pip install scipy --upgrade")));
        assertNull(Kernel.Unify.accept(rule, Arrays.asList(f1, f2), Collections.singletonList(Kernel.Text.tokens("pip uninstall numpy")), 0.6));
        List<String> loose = Kernel.Unify.generalize(Kernel.Text.tokens("a b c"), Kernel.Text.tokens("x y z"));
        assertTrue(Kernel.Unify.accept(loose, Collections.emptyList(), Collections.emptyList(), 0.6) != null);

        /* Rhythm: three weeks of nights quiet and charging (00-07), days busy; from Monday noon the rest window is that night */
        Kernel.Rhythm rh = new Kernel.Rhythm();
        for (int wk = 0; wk < 3; wk++) for (int hb = 0; hb < 168; hb++) { int h = hb % 24; rh.observe(hb, h < 7 ? 0 : 45, h < 7); }
        double[] w = rh.restWindow(12);
        assertTrue("rest window starts at night, got bin " + w[0], w[0] >= 24 && w[0] % 24 < 7);
        assertTrue("quiet enough: " + w[2], w[2] > 0.4);

        /* Care: an urgent cheap task runs when the phone rests; a costly one waits while a game is in front */
        assertTrue(Kernel.Care.score(0.9, 0.8, 0.2, Kernel.Care.load(0, 90, true, false, false), 0.5) > 0);
        assertTrue(Kernel.Care.score(0.9, 0.8, 0.6, Kernel.Care.load(0, 90, true, true, true), 0.5) < 0);

        /* Trust: evidence moves a record up; a failed check moves it down */
        assertEquals(Kernel.Trust.VERIFIED, Kernel.Trust.UNVERIFIED.after("verify-pass"));
        assertEquals(Kernel.Trust.INFERRED, Kernel.Trust.VERIFIED.after("verify-fail"));
        assertEquals(Kernel.Trust.OBSERVED, Kernel.Trust.SOURCE.after("confirm"));
    }

    /** The Constitution's machinery: trust has a scope, a consequential action needs all eight proof parts, Survival Mode states. */
    @Test public void constitutionScopesProofsAndSurvival() {
        String here = Kernel.Env.of(37, "SM-S942B", 119), update = Kernel.Env.of(38, "SM-S942B", 119), other = Kernel.Env.of(37, "Pixel 9", 119);
        assertEquals(Kernel.Trust.VERIFIED, Kernel.Env.scoped(Kernel.Trust.VERIFIED, here, Kernel.Env.of(37, "SM-S942B", 120)));
        assertEquals("after an Android update a verified record is a reasonable guess, not a fact", Kernel.Trust.INFERRED, Kernel.Env.scoped(Kernel.Trust.VERIFIED, update, here));
        assertEquals(Kernel.Trust.INFERRED, Kernel.Env.scoped(Kernel.Trust.OBSERVED, other, here));
        assertTrue(Kernel.Env.scopeNote(Kernel.Trust.VERIFIED, other, here).contains("Pixel 9"));
        assertEquals("environment not recorded", Kernel.Env.scopeNote(Kernel.Trust.VERIFIED, "", here));

        java.util.Map<String, Object> p = new java.util.HashMap<>();
        p.put("intent", "clear Core's old temporary files"); p.put("justification", "storage"); p.put("evidence", Arrays.asList("12 MB older than 3 days"));
        p.put("preconditions", Arrays.asList("only Core's cache")); p.put("expected", "12 MB freed"); p.put("verification", "measure again");
        p.put("rollback", "none: temporary files"); p.put("uncertainty", "a file in use may come back");
        assertTrue(Kernel.Proof.missing(p).isEmpty());
        p.put("evidence", Arrays.asList(" ")); p.remove("rollback");
        assertEquals(Arrays.asList("evidence", "rollback"), Kernel.Proof.missing(p));

        java.util.List<String> why = new java.util.ArrayList<>();
        long gb = 1L << 30;
        assertEquals(Kernel.State.ONLINE, Kernel.Health.state(true, true, true, 40 * gb, 256 * gb, why));
        assertEquals(Kernel.State.STORAGE_CRITICAL, Kernel.Health.state(true, true, true, 3 * gb, 256 * gb, why));
        assertEquals(Kernel.State.RECOVERY, Kernel.Health.state(true, false, true, 40 * gb, 256 * gb, why));
        assertEquals(Kernel.State.DEGRADED, Kernel.Health.state(true, true, false, 40 * gb, 256 * gb, why));
        assertTrue(Kernel.Health.writeAllowed(Kernel.State.STORAGE_CRITICAL, 2000) && !Kernel.Health.writeAllowed(Kernel.State.STORAGE_CRITICAL, 500000));
        assertTrue(!Kernel.Health.writeAllowed(Kernel.State.RECOVERY, 10));
    }
}
