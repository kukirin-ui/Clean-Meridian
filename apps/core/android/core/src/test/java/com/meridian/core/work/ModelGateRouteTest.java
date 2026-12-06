package com.meridian.core.work;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.Test;

/** 3.0.30: Core routes every model job from one table (docs/ports.json models -> ModelRoles): seats, chains, the breaker. */
public final class ModelGateRouteTest {
    /** a phone whose servers answer as the map says; a port not in the map is down */
    private static ModelGate.Probe phone(final Map<Integer, ModelGate.Health> m) {
        return new ModelGate.Probe() { public ModelGate.Health look(int port) { ModelGate.Health h = m.get(port); return h == null ? ModelGate.Health.DOWN : h; } };
    }
    private static Map<Integer, ModelGate.Health> up(int... ports) {
        Map<Integer, ModelGate.Health> m = new HashMap<Integer, ModelGate.Health>();
        for (int p : ports) m.put(p, ModelGate.Health.UP);
        return m;
    }

    @Test
    public void theTableComesFromPortsJson() {
        assertNotNull(ModelGate.job("fix"));
        assertEquals(8081, ModelGate.job("fix").ports[0]);   // 3.0.33 Seat 2, the worker, first; then Seat 1
        assertTrue(ModelGate.job("chat").chain());            // Seat 1, else Seat 2 (the backup)
        assertEquals(8081, ModelGate.job("chat").ports[1]);
        assertEquals(8081, ModelGate.job("helper").ports[0]);
        assertEquals(8082, ModelGate.job("judge").ports[0]);
        assertTrue(ModelGate.job("read").chain());
        assertEquals(4, ModelGate.job("write").ports.length);
        assertEquals(8083, ModelGate.job("write").ports[3]);   // NullCloud's own model is last
        assertNull(ModelGate.job("anything"));
        assertEquals(5, ModelGate.CHAT_PORTS.length);           // 8080, 8081, 8082 and the semantic pair 8089, 8090 (3.0.36) belong to Chat
    }

    @Test
    public void anUnknownJobGetsNoModel() {
        ModelGate.Route r = ModelGate.resolve("guess", "parallel", true, phone(up(8080)), new ModelGate.Breaker(), 0);
        assertTrue(r.none());
        assertTrue(r.why.contains("unknown job"));
    }

    @Test
    public void aSeatUsesOnlyItsServer() {
        ModelGate.Route r = ModelGate.resolve("judge", "parallel", true, phone(up(8080, 8082)), new ModelGate.Breaker(), 0);
        assertEquals(8082, r.port);
        assertFalse(r.hold);
        /* the judge's server is down: no model, never another server (the Fixer's ladder keeps its seats) */
        r = ModelGate.resolve("judge", "parallel", true, phone(up(8080, 8081)), new ModelGate.Breaker(), 0);
        assertTrue(r.none());
        assertTrue(r.why.contains("8082"));
    }

    @Test
    public void aBusySeatHoldsAnotherAppButNotChat() {
        Map<Integer, ModelGate.Health> m = up(8080);
        m.put(8081, ModelGate.Health.BUSY);
        ModelGate.Route r = ModelGate.resolve("classify", "parallel", true, phone(m), new ModelGate.Breaker(), 0);
        assertEquals(8081, r.port);
        assertTrue(r.hold);
        r = ModelGate.resolve("classify", "chat", true, phone(m), new ModelGate.Breaker(), 0);
        assertEquals(8081, r.port);
        assertFalse(r.hold);
        /* an app Core could not confirm is never treated as Chat */
        r = ModelGate.resolve("classify", "chat", false, phone(m), new ModelGate.Breaker(), 0);
        assertTrue(r.hold);
    }

    @Test
    public void seatTwoIsSeatOnesBackup() {
        /* 3.0.33 Chat's answers: Seat 1 busy or down, Seat 2 answers; the Fixer's line 1: Seat 2 first, Seat 1 when it is busy */
        Map<Integer, ModelGate.Health> m = up(8081);
        m.put(8080, ModelGate.Health.BUSY);
        assertEquals(8081, ModelGate.resolve("chat", "chat", true, phone(m), new ModelGate.Breaker(), 0).port);
        assertEquals(8081, ModelGate.resolve("chat", "chat", true, phone(up(8081)), new ModelGate.Breaker(), 0).port);
        assertEquals(8080, ModelGate.resolve("chat", "chat", true, phone(up(8080, 8081)), new ModelGate.Breaker(), 0).port);
        Map<Integer, ModelGate.Health> w = up(8080);
        w.put(8081, ModelGate.Health.BUSY);
        assertEquals(8080, ModelGate.resolve("fix", "parallel", true, phone(w), new ModelGate.Breaker(), 0).port);
        assertEquals(8081, ModelGate.resolve("fix", "parallel", true, phone(up(8080, 8081)), new ModelGate.Breaker(), 0).port);
    }

    @Test
    public void aChainTakesTheFirstFreeServerInOrder() {
        Map<Integer, ModelGate.Health> m = up(8081, 8082, 8083);
        m.put(8080, ModelGate.Health.BUSY);
        ModelGate.Route r = ModelGate.resolve("write", "nullcloud", true, phone(m), new ModelGate.Breaker(), 0);
        assertEquals(8081, r.port);
        assertEquals("8080 busy", r.tried.get(0));
        m.put(8081, ModelGate.Health.LOADING);
        m.remove(8082);
        r = ModelGate.resolve("read", "nullcloud", true, phone(m), new ModelGate.Breaker(), 0);
        assertEquals(8083, r.port);
        r = ModelGate.resolve("read", "nullcloud", true, phone(new HashMap<Integer, ModelGate.Health>()), new ModelGate.Breaker(), 0);
        assertTrue(r.none());
        assertTrue(r.why.contains("without one"));
        assertEquals(4, r.tried.size());
    }

    @Test
    public void aFailedServerIsSkippedThenTestedOnce() {
        ModelGate.Breaker b = new ModelGate.Breaker();
        b.fail(8080, 1000);
        ModelGate.Route r = ModelGate.resolve("aurora", "core", true, phone(up(8080, 8081)), b, 2000);
        assertEquals(8081, r.port);
        assertTrue(r.tried.get(0).startsWith("8080 failed"));
        /* after the cool-down one request may test it; a second one meanwhile is told it is being tested */
        long later = 1000 + ModelGate.Breaker.COOL_MS + 1;
        assertNull(b.blocked(8080, later));
        assertEquals("being tested", b.blocked(8080, later));
        b.ok(8080);
        assertNull(b.blocked(8080, later));
    }

    @Test
    public void aSkippedServerIsNotLeftInTheTest() {
        ModelGate.Breaker b = new ModelGate.Breaker();
        b.fail(8080, 0);
        Map<Integer, ModelGate.Health> m = up(8081);
        m.put(8080, ModelGate.Health.BUSY);
        long later = ModelGate.Breaker.COOL_MS + 1;
        ModelGate.Route r = ModelGate.resolve("read", "nullcloud", true, phone(m), b, later);
        assertEquals(8081, r.port);
        assertNull(b.blocked(8080, later));   // busy, not failed: free to be tested by the next request
    }

    @Test
    public void aSeatIsLookedAtEveryTime() {
        ModelGate.Breaker b = new ModelGate.Breaker();
        assertTrue(ModelGate.resolve("helper", "parallel", true, phone(up(8080)), b, 0).none());
        /* the Fixer loaded line 2 right after: the next request gets it, no cool-down for a seat */
        assertEquals(8081, ModelGate.resolve("helper", "parallel", true, phone(up(8080, 8081)), b, 10).port);
        assertNull(b.blocked(8081, 10));
    }

    @Test
    public void downServersOpenTheBreaker() {
        ModelGate.Breaker b = new ModelGate.Breaker();
        ModelGate.resolve("read", "nullcloud", true, phone(up(8083)), b, 0);
        assertNotNull(b.blocked(8080, 10));
        assertNotNull(b.blocked(8081, 10));
        assertNull(b.blocked(8083, 10));
    }

    @Test
    public void afterAFailureTheChainMovesOn() {
        List<String> tried = new ArrayList<String>();
        assertEquals(8082, ModelGate.after("write", 8081, phone(up(8080, 8082)), new ModelGate.Breaker(), 0, tried));
        assertEquals(0, ModelGate.after("fix", 8080, phone(up(8081)), new ModelGate.Breaker(), 0, tried));   // a seat never moves
        assertEquals(0, ModelGate.after("write", 8083, phone(up(8080)), new ModelGate.Breaker(), 0, tried));
    }

    @Test
    public void whatCountsAsAFailure() {
        assertTrue(ModelGate.failover(0, "ConnectException: refused", ""));
        assertFalse(ModelGate.failover(0, "", ""));
        assertTrue(ModelGate.failover(503, "", ""));
        assertTrue(ModelGate.failover(400, "", "{\"error\":{\"message\":\"the request exceeds the available context size\"}}"));
        assertFalse(ModelGate.failover(400, "", "{\"error\":\"bad json\"}"));
        assertFalse(ModelGate.failover(200, "", "{}"));
    }

    @Test
    public void healthFromLlamaServer() {
        assertEquals(ModelGate.Health.DOWN, ModelGate.health(0, "", 0, ""));
        assertEquals(ModelGate.Health.LOADING, ModelGate.health(503, "{\"error\":{\"message\":\"Loading model\"}}", 0, ""));
        assertEquals(ModelGate.Health.BUSY, ModelGate.health(503, "{\"status\":\"no slot available\"}", 0, ""));
        assertEquals(ModelGate.Health.BUSY, ModelGate.health(200, "{\"status\":\"ok\"}", 200, "[{\"id\":0,\"is_processing\":true}]"));
        assertEquals(ModelGate.Health.UP, ModelGate.health(200, "{\"status\":\"ok\"}", 200, "[{\"id\":0,\"is_processing\":false}]"));
        assertEquals(ModelGate.Health.UP, ModelGate.health(200, "{\"status\":\"ok\"}", 501, ""));
        assertEquals(ModelGate.Health.DOWN, ModelGate.health(500, "{\"status\":\"error\"}", 0, ""));
        assertEquals(ModelGate.Health.BUSY, ModelGate.health(200, "{\"status\":\"ok\"}", 0, ""));   // /slots too slow: working, not down
    }

    @Test
    public void onlyAPathCanBeGiven() {
        assertTrue(ModelGate.safePath("/v1/chat/completions"));
        assertTrue(ModelGate.safePath("/lora-adapters"));
        assertFalse(ModelGate.safePath("v1/chat"));
        assertFalse(ModelGate.safePath("//evil.example/x"));
        assertFalse(ModelGate.safePath("/x@evil.example"));
        assertFalse(ModelGate.safePath("/a b"));
        assertFalse(ModelGate.safePath("/x\\y"));
        assertFalse(ModelGate.safePath(null));
    }
}
