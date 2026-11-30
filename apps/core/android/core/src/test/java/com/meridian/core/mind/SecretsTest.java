package com.meridian.core.mind;

import static org.junit.Assert.*;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

/** 3.0.1.4 Secrets: Core's scan uses exactly the rules of shared/web/meridian-secrets.js and never returns a value. */
public class SecretsTest {
    /* synthetic secrets only, built at run time so no scanner mistakes this file for a leak */
    static final String GH = "ghp_" + "A1b2C3d4E5f6G7h8I9j0K1l2", SK = "sk-" + "abcdefghijklmnop1234", HF = "hf_" + "abcdefghijklmnopqrstuv";

    static File repo() {
        File d = new File(System.getProperty("user.dir")).getAbsoluteFile();
        for (int i = 0; i < 8 && d != null; i++, d = d.getParentFile())
            if (new File(d, "shared/web/meridian-secrets.js").isFile()) return d;
        throw new AssertionError("shared/web/meridian-secrets.js not found above " + System.getProperty("user.dir"));
    }

    static String unJs(String s) { return s.replace("\\\\", "\u0000").replace("\\\"", "\"").replace("\u0000", "\\"); }

    @Test public void sameRulesAsTheJavaScriptSanitizer() throws Exception {
        String js = new String(Files.readAllBytes(new File(repo(), "shared/web/meridian-secrets.js").toPath()), StandardCharsets.UTF_8);
        Matcher m = Pattern.compile("\\[\"([a-z-]+)\", \"((?:[^\"\\\\]|\\\\.)*)\", \"(i?)\",").matcher(js);
        List<String> theirs = new ArrayList<>(), ours = new ArrayList<>();
        while (m.find()) theirs.add(m.group(1) + " | " + unJs(m.group(2)) + " | " + m.group(3));
        for (String[] r : Secrets.RULES) ours.add(r[0] + " | " + r[1] + " | " + r[2]);
        assertEquals("16 rules in meridian-secrets.js", 16, theirs.size());
        assertEquals(theirs, ours);
        assertTrue(js.contains("-----BEGIN [A-Z ]*PRIVATE KEY-----"));
    }

    @Test public void findsKindsNotValues() {
        List<String> f = Secrets.scan("use " + GH + " and " + SK + " and " + HF + " Authorization: Bearer abcdefghij123");
        String all = String.join(",", f);
        assertTrue(all, all.contains("github x1") && all.contains("sk-key x1") && all.contains("huggingface x1") && all.contains("auth-header x1"));
        assertFalse("never the value", all.contains(GH) || all.contains(SK));
        assertTrue(String.join(",", Secrets.scan("-----BEGIN OPENSSH PRIVATE KEY-----\nabc")).contains("private-key x1"));
        assertTrue(String.join(",", Secrets.scan("https://user:hunter2pass@example.org/x")).contains("url-password"));
    }

    @Test public void maskedTextAndPlainWordsAreClean() {
        assertTrue(Secrets.scan("export API_TOKEN=<SECRET>; Authorization: Bearer <SECRET>").isEmpty());
        assertTrue(Secrets.scan("How to reset a forgotten password on Termux").isEmpty());
        assertTrue(Secrets.scan("").isEmpty());
        assertTrue(Secrets.scan(null).isEmpty());
    }

    @Test public void scanValuesLooksAtValuesNotKeys() throws Exception {
        JSONObject card = new JSONObject().put("title", "x").put("token", "short").put("keys", new JSONArray().put("token").put("auth"));
        assertTrue("a field named token is not a secret", Secrets.scanValues(card).isEmpty());
        card.put("method", "run with " + GH);
        assertEquals(1, Secrets.scanValues(card).size());
        card = new JSONObject().put("deep", new JSONObject().put("a", new JSONArray().put(new JSONObject().put("b", SK))));
        assertFalse(Secrets.scanValues(card).isEmpty());
    }
}
