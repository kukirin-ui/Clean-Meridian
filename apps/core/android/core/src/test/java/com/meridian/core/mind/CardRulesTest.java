package com.meridian.core.mind;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

/** 3.0.1.4: an app's own card under a stable id, and what a Sandbox outcome may do to trust. */
public class CardRulesTest {

    @Test public void stableIdsUpdateOwnRefuseOthers() {
        assertTrue(CardRules.validId("repro-p1abcxyz"));
        assertFalse(CardRules.validId("Repro-X"));
        assertFalse(CardRules.validId("../x"));
        assertFalse(CardRules.validId(""));
        assertEquals(CardRules.Act.NEW, CardRules.decide("parallel", "card", null, null));
        assertEquals(CardRules.Act.UPDATE, CardRules.decide("parallel", "card", "parallel", "card"));
        /* another app's record under that id is never replaced */
        assertEquals(CardRules.Act.REFUSE, CardRules.decide("parallel", "card", "chat", "card"));
        /* the same id as another kind is refused too */
        assertEquals(CardRules.Act.REFUSE, CardRules.decide("parallel", "card", "parallel", "skill"));
    }

    @Test public void updateNeverLowersEarnedTrust() {
        assertEquals("OBSERVED", CardRules.keptTrust("OBSERVED", "SOURCE"));
        assertEquals("VERIFIED", CardRules.keptTrust("VERIFIED", "SOURCE"));
        assertEquals("SOURCE", CardRules.keptTrust("INFERRED", "SOURCE"));
    }

    @Test public void sandboxPassIsObservedNeverPhoneVerified() {
        Kernel.Trust s = Kernel.Trust.SOURCE;
        assertEquals(Kernel.Trust.OBSERVED, CardRules.afterOutcome(s, 1, true, "sandbox", false));
        /* a phone VERIFIED stays: a Sandbox pass does not lower it */
        assertEquals(Kernel.Trust.VERIFIED, CardRules.afterOutcome(Kernel.Trust.VERIFIED, 1, true, "sandbox", false));
        /* without a scope the old rule holds: reward 1 with evidence is verify-pass */
        assertEquals(Kernel.Trust.VERIFIED, CardRules.afterOutcome(s, 1, true, "", false));
        /* a regression with evidence lowers it, whatever the scope */
        assertEquals(Kernel.Trust.INFERRED, CardRules.afterOutcome(Kernel.Trust.OBSERVED, 0, true, "sandbox", false));
        /* no evidence: no move by the writer itself */
        assertEquals(s, CardRules.afterOutcome(s, 1, false, "sandbox", false));
        assertEquals(Kernel.Trust.OBSERVED, CardRules.afterOutcome(s, 1, false, "", true));
    }

    /** 3.0.1.4: a learned card's own "verified" is the app's claim (SOURCE), never Core's VERIFIED */
    @Test public void learnedCardsNeverLabelThemselvesVerified() {
        assertEquals("SOURCE", CardRules.learnedTrust("verified"));
        assertEquals("UNVERIFIED", CardRules.learnedTrust(""));
        assertEquals("UNVERIFIED", CardRules.learnedTrust("proven"));
        assertEquals("UNVERIFIED", CardRules.learnedTrust(null));
    }
}
