package com.meridian.core.work;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

/** 3.0.37 the Framework: which server Core may start for a job, with what, and when it sleeps (docs/ports.json keep, idle). */
public final class ResidencyTest {
    private static ModelGate.Probe probe(final java.util.Map<Integer, ModelGate.Health> m) {
        return new ModelGate.Probe() { public ModelGate.Health look(int port) { ModelGate.Health h = m.get(port); return h == null ? ModelGate.Health.DOWN : h; } };
    }

    @Test
    public void theTableDecidesUnlessTheOwnerChose() {
        assertEquals("demand", Residency.keep(8081, null));
        assertEquals(10, Residency.idle(8081, null));
        assertEquals(0, Residency.idle(8080, null));                  // Seat 1 never sleeps by default
        assertEquals("manual", Residency.keep(8083, null));            // NullCloud's own: Core never touches it
        assertEquals("manual", Residency.keep(9999, null));            // not a declared server
        String own = "{\"framework\":{\"8081\":{\"keep\":\"always\"},\"8082\":{\"keep\":\"demand\",\"idle\":30},\"8080\":{\"keep\":\"bogus\"}}}";
        assertEquals("always", Residency.keep(8081, own));
        assertEquals(0, Residency.idle(8081, own));                    // always never sleeps
        assertEquals(30, Residency.idle(8082, own));
        assertEquals("demand", Residency.keep(8080, own));             // a value that is no choice is ignored
        assertEquals("demand", Residency.keep(8082, "not json"));
    }

    @Test
    public void aJobStartsTheFirstServerItMay() {
        java.util.Map<Integer, ModelGate.Health> h = new java.util.HashMap<Integer, ModelGate.Health>();
        assertEquals(8082, Residency.target("judge", probe(h), null));
        assertEquals(8081, Residency.target("fix", probe(h), null));   // fix is 8081, then 8080
        h.put(8081, ModelGate.Health.UP);
        assertEquals(8080, Residency.target("fix", probe(h), null));   // the router took 8081 already when it was free; here the next one down
        h.put(8082, ModelGate.Health.LOADING);
        assertEquals(8082, Residency.target("judge", probe(h), null)); // a loading one is waited for, not started twice
        assertEquals(8080, Residency.target("write", probe(h), "{\"framework\":{\"8081\":{\"keep\":\"manual\"}}}"));
        assertEquals(0, Residency.target("nojob", probe(h), null));
        String allManual = "{\"framework\":{\"8080\":{\"keep\":\"manual\"},\"8081\":{\"keep\":\"manual\"}}}";
        assertEquals(0, Residency.target("chat", probe(new java.util.HashMap<Integer, ModelGate.Health>()), allManual));
    }

    @Test
    public void aWakeNamesAPortOrAJob() {
        assertEquals(8081, Residency.portOf("8081", null));
        assertEquals(8082, Residency.portOf("judge", null));
        assertEquals(0, Residency.portOf("8083", null));               // manual
        assertEquals(0, Residency.portOf("8099", null));               // not declared
        assertEquals(0, Residency.portOf("rm -rf", null));
        assertEquals(0, Residency.portOf(null, null));
    }

    @Test
    public void theScriptStartsOnlyItsPortAndStopsOnlyDemandServersForRoom() {
        String s = Residency.wakeScript(8082, "{\"framework\":{\"8080\":{\"keep\":\"always\"}}}");
        assertTrue(s.contains("$HOME/.meridian/ports/8082/start.sh"));
        assertTrue(s.contains("http://127.0.0.1:8082/health"));
        assertTrue(s.contains("echo NOWAKE") && s.contains("NOMEM") && s.contains("RAMPLUS"));
        assertTrue(s.contains("for P in 8081 8089;"));                 // 8080 is always, 8083 manual: never stopped
        assertFalse(s.contains("for P in 8080") || s.contains(" 8083;"));
        assertTrue(s.endsWith("sh \"$S\""));
    }
}
