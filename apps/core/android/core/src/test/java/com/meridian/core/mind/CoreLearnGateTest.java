package com.meridian.core.mind;

import static org.junit.Assert.*;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

/** NullCloud research promotion gate (Core-owned): regression fixtures the MASTER-LEARNING-GATE note asked for. */
public class CoreLearnGateTest {
    static String card(String... urls) throws Exception {
        JSONArray s = new JSONArray(); for (String u : urls) s.put(u);
        return new JSONObject().put("from", "nullcloud:learn").put("title", "Termux storage").put("intent", "Give Termux access to shared storage")
            .put("context", "Android 14+").put("method", "Run termux-setup-storage and allow the prompt").put("sources", s).toString();
    }

    @Test public void twoRegistrableDomainsPassButAreNotVerified() throws Exception {
        CoreLearnGate.Decision d = CoreLearnGate.check(card("https://wiki.termux.com/wiki/Storage", "https://github.com/termux/termux-app/issues/1"));
        assertTrue(d.reason, d.allow);
        assertEquals(2, d.independentDomains);
        assertTrue(d.reason.contains("not VERIFIED"));
    }

    @Test public void oneSourceSubdomainsDuplicatesAndBadUrlsAreHeld() throws Exception {
        assertFalse(CoreLearnGate.check(card("https://wiki.termux.com/a")).allow);
        assertFalse("subdomains are one domain", CoreLearnGate.check(card("https://wiki.termux.com/a", "https://www.termux.com/b")).allow);
        assertFalse("the same URL twice", CoreLearnGate.check(card("https://a.example.org/x", "https://a.example.org/x")).allow);
        assertFalse("not http(s), an IP, localhost", CoreLearnGate.check(card("ftp://x.org/a", "http://127.0.0.1/b", "http://localhost/c")).allow);
        assertEquals("co.uk counts as a suffix", 1, CoreLearnGate.check(card("https://a.bbc.co.uk/x", "https://b.bbc.co.uk/y")).independentDomains);
    }

    @Test public void incompleteMalformedOversizedAndSensitiveAreHeld() throws Exception {
        assertFalse(CoreLearnGate.check(new JSONObject().put("from", "nullcloud:learn").put("title", "x").toString()).allow);
        assertFalse(CoreLearnGate.check("{not json").allow);
        assertFalse(CoreLearnGate.check(null).allow);
        StringBuilder big = new StringBuilder(); while (big.length() < 13000) big.append("aaaaaaaaaa");
        assertFalse(CoreLearnGate.check(big.toString()).allow);
        String c = new JSONObject(card("https://a.org/1", "https://b.org/2")).put("method", "set api key to the value from the dashboard").toString();
        assertFalse(CoreLearnGate.check(c).allow);
    }

    @Test public void otherLearningIsNotThisGatesBusiness() throws Exception {
        CoreLearnGate.Decision d = CoreLearnGate.check(new JSONObject().put("from", "owner").put("title", "x").toString());
        assertTrue(d.allow);
    }
}
