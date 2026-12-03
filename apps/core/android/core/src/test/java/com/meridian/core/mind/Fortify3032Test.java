package com.meridian.core.mind;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

/**
 * 3.0.32 (step 1 of docs/plans/living-meridian.md): Health marks only the repaired error as seen; the Caretaker's session
 * clean-up counts only what Termux reports; a learned card's source is read even when its URL has a space, | or [ ].
 */
public class Fortify3032Test {

    @Test public void aRepairHidesOnlyItsOwnError() {
        assertEquals("errSeen:err:disk", Maintenance.seenKey("err:disk"));
        assertTrue("an error after the repair shows again", Maintenance.stillShown(2000, 1000));
        assertFalse("the error the repair handled is hidden", Maintenance.stillShown(1000, 2000));
        assertTrue("another error, never repaired, still shows", Maintenance.stillShown(1000, 0));
    }

    @Test public void sessionsCountOnlyWhatTermuxSaid() {
        assertEquals(Integer.valueOf(3), Caretaker.removedCount("REMOVED 3\n\nexit 0\n"));
        assertEquals(Integer.valueOf(0), Caretaker.removedCount("REMOVED       0\n"));
        assertNull("no count, no proof", Caretaker.removedCount("find: permission denied\nexit 1\n"));
    }

    @Test public void aSourceWithSpacesOrBarsIsStillASource() {
        assertEquals("termux.com", CoreLearnGate.registrable("https://wiki.termux.com/wiki/Storage"));
        assertEquals("a.org", CoreLearnGate.registrable("https://a.org/x y|z[1]"));
        assertEquals("b.org", CoreLearnGate.registrable("HTTP://user@www.b.org:8080/p"));
        assertNull(CoreLearnGate.registrable("ftp://x.org/a"));
        assertNull(CoreLearnGate.registrable("http://127.0.0.1/b"));
        assertNull(CoreLearnGate.registrable("https://[::1]/a"));
    }
}
