package com.meridian.core.data;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

/** The port rules Core enforces before any write to a port (docs/ports.json, Phase B). */
public class PortRulesTest {
    private static final String ENGINE = "{\"url\":\"http://127.0.0.1:8080/v1\",\"name\":\"Qwen3.5-4B\",\"ctx\":8192,\"mesh\":true}";

    @Test public void familyPackagesMapToApps() {
        assertEquals("chat", PortRules.appOf("com.meridian.chat"));
        assertEquals("gaming", PortRules.appOf("com.meridian.shell.gaming"));
        assertNull(PortRules.appOf("com.example.other"));
        assertNull(PortRules.appOf(null));
    }

    @Test public void onlyTheOwnerPublishes() {
        assertNull(PortRules.check("pub", "prm.engine", "chat", ENGINE));
        assertTrue(PortRules.check("pub", "prm.engine", "nullcloud", ENGINE).contains("does not own"));
        assertTrue(PortRules.check("pub", "cap.now", "gaming", "{\"level\":\"root\",\"shell\":true,\"root\":true}").contains("does not own"));
        assertNull(PortRules.check("pub", "cap.now", "core", "{\"level\":\"root\",\"shell\":true,\"root\":true}"));
    }

    @Test public void perAppPortsBelongToThatApp() {
        assertNull(PortRules.check("pub", "tlm.app.parallel", "parallel", "{\"app\":\"parallel\"}"));
        assertNotNull(PortRules.check("pub", "tlm.app.parallel", "chat", "{\"app\":\"parallel\"}"));
    }

    @Test public void notAFamilyAppWritesNothing() {
        assertEquals("not a family app", PortRules.check("send", "cmd.chat", null, "{\"kind\":\"x\"}"));
    }

    @Test public void undeclaredPortsAreRefused() {
        assertTrue(PortRules.check("pub", "tlm.secret", "chat", "{}").startsWith("undeclared port"));
    }

    @Test public void eachTypeHasItsOperation() {
        assertTrue(PortRules.check("pub", "cmd.gaming", "gaming", "{\"kind\":\"x\"}").contains("use send"));
        assertNull(PortRules.check("send", "cmd.gaming", "chat", "{\"kind\":\"result\",\"from\":\"chat\"}"));
        assertNotNull(PortRules.check("send", "prm.engine", "chat", ENGINE));
        assertNull(PortRules.check("log", "evr.log", "parallel", "{\"what\":\"applied\",\"level\":\"info\"}"));
        assertNotNull(PortRules.check("log", "cmd.chat", "parallel", "{\"what\":\"x\"}"));
    }

    @Test public void onlyTheOwnerClearsItsRequests() {
        assertNull(PortRules.check("take", "cmd.gaming", "gaming", null));
        assertTrue(PortRules.check("take", "cmd.gaming", "chat", null).contains("only gaming"));
    }

    @Test public void schemasAreEnforced() {
        assertTrue(PortRules.check("pub", "prm.engine", "chat", "{\"url\":\"x\"}").contains("$.name is missing"));
        assertTrue(PortRules.check("pub", "prm.engine", "chat", "{\"url\":\"x\",\"name\":\"y\",\"ctx\":\"big\"}").contains("$.ctx should be integer"));
        assertTrue(PortRules.check("pub", "prm.engine", "chat", "{\"url\":\"x\",\"name\":\"y\",\"ctx\":1.5}").contains("should be integer"));
        assertTrue(PortRules.check("pub", "prm.engine", "chat", "{\"url\":\"x\",\"name\":\"y\",\"ctx\":-1}").contains("below"));
        assertTrue(PortRules.check("pub", "cap.now", "core", "{\"level\":\"admin\",\"shell\":true,\"root\":true}").contains("not one of"));
        assertTrue(PortRules.check("log", "evr.log", "chat", "[1,2]").contains("should be object"));
        assertNull(PortRules.check("pub", "prm.engine", "chat", "{\"url\":\"x\",\"name\":\"y\",\"extra\":[1,{\"a\":null}]}"));
    }

    @Test public void onlyJsonGetsIn() {
        assertTrue(PortRules.check("log", "evr.log", "chat", "{\"what\":\"x\"").startsWith("not JSON"));
        assertTrue(PortRules.check("log", "evr.log", "chat", "{\"what\":\"x\"} trailing").startsWith("not JSON"));
        assertTrue(PortRules.check("log", "evr.log", "chat", "{\"what\":\"x\",}").startsWith("not JSON"));
        assertNotNull(PortRules.check("pub", "prm.engine", "chat", null));
    }

    @Test public void sizeIsCapped() {
        StringBuilder b = new StringBuilder("{\"what\":\"x\",\"pad\":\"");
        while (b.length() < PortRules.MAX_BYTES + 10) b.append('a');
        assertTrue(PortRules.check("log", "evr.log", "chat", b.append("\"}").toString()).contains("over"));
    }

    @Test public void keyedPortsTakeOneEntryPerJob() {
        assertTrue(PortRules.keyed("tlm.work.chat"));
        assertNull(PortRules.checkKey("tlm.work.chat", "c1a2:watch-1794879063752"));
        assertTrue(PortRules.checkKey("tlm.work.chat", null).contains("needs a key"));
        assertTrue(PortRules.checkKey("tlm.work.chat", "a/b").contains("needs a key"));
        assertTrue(PortRules.checkKey("prm.engine", "x").contains("no key"));
        assertNull(PortRules.checkKey("prm.engine", null));
        assertNull(PortRules.check("pub", "tlm.work.chat", "core", "{\"state\":\"done\",\"kind\":\"http\",\"text\":\"hi\",\"code\":200}"));
        assertTrue(PortRules.check("pub", "tlm.work.chat", "chat", "{\"state\":\"done\"}").contains("does not own"));
        assertTrue(PortRules.check("pub", "tlm.work.chat", "core", "{\"state\":\"lost\"}").contains("not one of"));
    }

    @Test public void eachPortHasItsOwnSizeLimit() {
        StringBuilder b = new StringBuilder("{\"state\":\"done\",\"text\":\"");
        while (b.length() < 200000) b.append('a');
        String answer = b.append("\"}").toString();
        assertNull(PortRules.check("pub", "tlm.work.chat", "core", answer));             /* a long model answer fits its job port */
        assertTrue(PortRules.check("pub", "prm.engine", "chat", answer).contains("over 65536"));
        assertEquals(900000, PortRules.maxBytes("tlm.work.chat"));
    }

    @Test public void secondBatchOwners() {
        assertNull(PortRules.check("pub", "tlm.watch", "core", "{\"on\":true,\"game\":\"com.game\"}"));
        assertNotNull(PortRules.check("pub", "tlm.watch", "gaming", "{\"on\":true,\"game\":\"\"}"));
        assertNull(PortRules.check("pub", "prm.games", "gaming", "[{\"pkg\":\"com.game\",\"rotate\":true}]"));
        assertTrue(PortRules.check("pub", "prm.games", "gaming", "[{\"rotate\":true}]").contains("pkg is missing"));
        assertNull(PortRules.check("pub", "prm.doctor", "parallel", "{\"net:x\":{\"fixes\":{}}}"));
        assertNotNull(PortRules.check("pub", "prm.doctor", "chat", "{}"));
    }

    @Test public void parserReadsEscapesAndNumbers() {
        Object o = PortRules.parse("{\"s\":\"a\\\"b\\u00e9\\n\",\"n\":-1.5e3,\"t\":true,\"z\":null,\"l\":[]}");
        java.util.Map<?, ?> m = (java.util.Map<?, ?>) o;
        assertEquals("a\"bé\n", m.get("s"));
        assertEquals(-1500.0, ((Number) m.get("n")).doubleValue(), 0);
        assertEquals(Boolean.TRUE, m.get("t"));
        assertTrue(m.containsKey("z") && m.get("z") == null);
    }

    @Test public void envelopeCarriesSeq() {
        String e = PortRules.envelope(7, 1000, "chat", ENGINE);
        assertEquals(7, PortRules.seqOf(e));
        assertEquals(0, PortRules.seqOf(null));
        assertEquals(0, PortRules.seqOf("garbage"));
        assertTrue(PortRules.parse(e) instanceof java.util.Map);
    }
}
