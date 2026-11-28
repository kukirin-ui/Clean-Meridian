package com.meridian.core.mind;

import static org.junit.Assert.assertEquals;

import org.json.JSONObject;
import org.junit.Test;

/** 3.0.00: the Trust Ledger seals what it keeps. A record shortened after its seal (the old code) keeps its link and is told
 *  apart from a record someone changed; a changed record or a broken link still fails. */
public class LedgerSealTest {
    private static String rep(char c, int n) { StringBuilder b = new StringBuilder(); for (int i = 0; i < n; i++) b.append(c); return b.toString(); }
    private static JSONObject rec(String prev, String reasonSealed, String reasonKept) throws Exception {
        String digest = Mind.sha256(Mind.canonical("id1", 1000L, "health.state", "core", "Survival Mode", "ONLINE->RECOVERY", reasonSealed, prev));
        return new JSONObject().put("id", "id1").put("at", "1000").put("event", "health.state").put("actor", "core").put("subject", "Survival Mode")
            .put("decision", "ONLINE->RECOVERY").put("reason", reasonKept).put("prev", prev).put("digest", digest);
    }

    @Test public void sealsAreChecked() throws Exception {
        assertEquals("sealed as kept: right", 1, Mind.recordOk(rec("p0", "short reason", "short reason"), "p0"));
        String longReason = rep('x', 450);
        assertEquals("shortened after its seal by the old code: link right, words not checkable", 0, Mind.recordOk(rec("p0", longReason, longReason.substring(0, 400)), "p0"));
        assertEquals("a changed record is broken", -1, Mind.recordOk(rec("p0", "short reason", "another reason"), "p0"));
        assertEquals("a broken link is broken", -1, Mind.recordOk(rec("p0", "short reason", "short reason"), "pX"));
    }
}
