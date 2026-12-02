package com.meridian.core.mind;

import static org.junit.Assert.*;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

/** 3.0.15 Refresh: on every update Core turns the release history into stable, deduplicated, secret-free context cards. */
public class RefreshTest {
    static File root() {
        for (File d = new File(System.getProperty("user.dir")).getAbsoluteFile(); d != null; d = d.getParentFile())
            if (new File(d, "docs/history/releases.json").isFile()) return d;
        throw new AssertionError("docs/history/releases.json not found above " + System.getProperty("user.dir"));
    }
    static JSONArray history() throws Exception {
        return new JSONArray(new String(Files.readAllBytes(new File(root(), "docs/history/releases.json").toPath()), StandardCharsets.UTF_8));
    }
    static JSONObject rel(String v, String... notes) throws Exception {
        JSONArray n = new JSONArray(); for (String t : notes) n.put(new JSONObject().put("group", "").put("text", t));
        return new JSONObject().put("version", v).put("date", "2026-11-30").put("notes", n);
    }

    @Test public void dueOnlyWhenTheVersionChanged() {
        assertTrue(Refresh.due(-1, 135));
        assertTrue(Refresh.due(134, 135));
        assertFalse(Refresh.due(135, 135));
        assertFalse(Refresh.due(-1, 0));   /* Core could not read its own version: nothing is assumed */
    }

    @Test public void idsAreStableAndValid() {
        assertEquals("meridian-rel-3-0-1-4", Refresh.releaseId("3.0.1.4"));
        assertEquals(Refresh.releaseId("3.0.1.4"), Refresh.releaseId(" 3.0.1.4 "));
        assertNull(Refresh.releaseId(""));
        assertTrue(CardRules.validId(Refresh.releaseId("2.6.58")));
        assertTrue(CardRules.validId(Refresh.NEWS));
    }

    @Test public void theRealHistoryBecomesOneCardPerReleaseAndWhatsNew() throws Exception {
        JSONArray h = history();
        List<Refresh.Card> cs = Refresh.cards(h, 3);
        Set<String> ids = new HashSet<>();
        for (Refresh.Card c : cs) {
            assertTrue("duplicate id " + c.id, ids.add(c.id));
            assertTrue(c.id, CardRules.validId(c.id));
            assertFalse(c.body.contains("**"));
            assertTrue(c.body.length() <= Refresh.MAX_BODY);
            assertTrue("a secret in " + c.id + ": " + Secrets.scan(c.title + "\n" + c.body), Secrets.scan(c.title + "\n" + c.body).isEmpty());
        }
        int withWords = 0;
        for (int i = 0; i < h.length(); i++) { JSONObject r = h.getJSONObject(i); for (String k : new String[] { "notes", "site", "highlights", "commits" }) if (r.optJSONArray(k) != null && r.optJSONArray(k).length() > 0) { withWords++; break; } }
        assertTrue("the history has releases with words", withWords >= 60);
        assertEquals("one card per release that has words, then what's new", withWords + 1, cs.size());
        Refresh.Card news = cs.get(cs.size() - 1);
        assertEquals(Refresh.NEWS, news.id);
        String newest = h.getJSONObject(0).getString("version");
        assertTrue(news.body.contains("Meridian Family " + newest));
        assertTrue(ids.contains(Refresh.releaseId(newest)));
    }

    @Test public void sameHistorySameCardsSameFingerprints() throws Exception {
        List<Refresh.Card> a = Refresh.cards(history(), 3), b = Refresh.cards(history(), 3);
        assertEquals(a.size(), b.size());
        for (int i = 0; i < a.size(); i++) { assertEquals(a.get(i).id, b.get(i).id); assertEquals(Refresh.print(a.get(i)), Refresh.print(b.get(i))); }
    }

    @Test public void aChangedReleaseChangesOnlyItsFingerprint() throws Exception {
        JSONArray one = new JSONArray().put(rel("3.0.1.5", "Aurora hears her name again.")).put(rel("3.0.1.4", "Repro Lab."));
        JSONArray two = new JSONArray().put(rel("3.0.1.5", "Aurora hears her name again after every update.")).put(rel("3.0.1.4", "Repro Lab."));
        List<Refresh.Card> a = Refresh.cards(one, 3), b = Refresh.cards(two, 3);
        assertNotEquals(Refresh.print(a.get(0)), Refresh.print(b.get(0)));
        assertEquals(Refresh.print(a.get(1)), Refresh.print(b.get(1)));
    }

    @Test public void duplicatesAndEmptyReleasesAreSkipped() throws Exception {
        JSONArray h = new JSONArray().put(rel("3.0.1.4", "One.")).put(rel("3.0.1.4", "Again.")).put(rel("3.0.1.3")).put(new JSONObject().put("notes", new JSONArray()));
        List<Refresh.Card> cs = Refresh.cards(h, 3);
        assertEquals(2, cs.size());   /* 3.0.1.4 once, then what's new */
        assertTrue(cs.get(0).body.contains("One."));
        assertTrue(Refresh.cards(null, 3).isEmpty());
    }

    @Test public void whatsNewHoldsOnlyTheNewestThree() throws Exception {
        JSONArray h = new JSONArray().put(rel("4", "d.")).put(rel("3", "c.")).put(rel("2", "b.")).put(rel("1", "a."));
        List<Refresh.Card> cs = Refresh.cards(h, 3);
        String news = cs.get(cs.size() - 1).body;
        assertTrue(news.contains("Meridian Family 4") && news.contains("Meridian Family 2"));
        assertFalse(news.contains("Meridian Family 1 ("));
    }

    @Test public void releasesNoLongerInTheHistoryAreRetired() throws Exception {
        List<Refresh.Card> now = Refresh.cards(new JSONArray().put(rel("3.0.1.4", "x.")), 3);
        Set<String> before = new HashSet<>(Arrays.asList("meridian-rel-3-0-1-4", "meridian-rel-0-9", Refresh.NEWS));
        assertEquals(Arrays.asList("meridian-rel-0-9"), Refresh.gone(before, now));
        assertTrue(Refresh.gone(new HashSet<>(), now).isEmpty());
    }

    @Test public void markdownBecomesPlainWords() {
        assertEquals("Proven means proven. See docs.", Refresh.plain("**Proven means proven.**  See [docs](https://x)."));
        assertEquals("", Refresh.plain(null));
    }

    @Test public void aSecretInTheNotesIsFoundBeforeStoring() throws Exception {
        List<Refresh.Card> cs = Refresh.cards(new JSONArray().put(rel("9.9", "token: ghp_" + "abcdefghijklmnopqrstuvwxyz0123")), 3);
        assertFalse(Secrets.scan(cs.get(0).title + "\n" + cs.get(0).body).isEmpty());   /* Refresh.run refuses such a card */
    }

    /* 3.0.40: Aurora's manual */
    @Test public void theShippedManualBecomesCardsEveryOneSecretFree() throws Exception {
        JSONObject doc = new JSONObject(new String(Files.readAllBytes(new File(root(), "docs/manual/manual.json").toPath()), StandardCharsets.UTF_8));
        List<Refresh.Card> cs = Refresh.manual(doc);
        assertEquals(doc.getJSONArray("cards").length(), cs.size());   /* none dropped: tools/manual.py writes only valid ones */
        assertTrue(cs.size() > 60);
        Set<String> ids = new HashSet<>();
        for (Refresh.Card c : cs) {
            assertTrue(c.id, c.id.startsWith("meridian-man-") && CardRules.validId(c.id) && ids.add(c.id));
            assertTrue(c.id, Secrets.scan(c.title + "\n" + c.body).isEmpty());
        }
        assertTrue(ids.contains("meridian-man-suite-what-meridian-family-is"));
    }
    @Test public void aManualEntryOutsideItsPrefixOrEmptyOrTwiceIsNotACard() throws Exception {
        JSONArray a = new JSONArray()
            .put(new JSONObject().put("id", "meridian-man-x").put("title", "X").put("body", "Body."))
            .put(new JSONObject().put("id", "meridian-man-x").put("title", "X again").put("body", "Body."))
            .put(new JSONObject().put("id", "meridian-rel-9-9").put("title", "Not the manual").put("body", "Body."))
            .put(new JSONObject().put("id", "meridian-man-empty").put("title", "Empty").put("body", " "));
        List<Refresh.Card> cs = Refresh.manual(new JSONObject().put("cards", a));
        assertEquals(1, cs.size());
        assertEquals("X", cs.get(0).title);
        assertTrue(Refresh.manual(null).isEmpty());
    }
}
