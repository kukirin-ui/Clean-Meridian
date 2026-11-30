package com.meridian.core.data;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertTrue;
import static org.junit.Assert.fail;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

import org.junit.Test;

/** The fix library's rules (LibCards): which cards are refused, which are the same, how they merge, how hits rank. */
public class LibCardsTest {
    private static String card(String lang, String sig, String fixed) {
        return "{\"kind\":\"fix\",\"tier\":\"proven\",\"lang\":\"" + lang + "\",\"error\":{\"signature\":\"" + sig + "\",\"text\":\"Traceback\"},"
            + "\"wrong\":\"print(x)\",\"fixed\":\"" + fixed + "\",\"file\":\"main.py\",\"line\":3,\"source\":\"generator\",\"app\":\"gaming\"}";
    }
    private static void refused(String json, String why) {
        try { LibCards.check(json, "parallel", 1); fail("accepted: " + json); }
        catch (IllegalArgumentException e) { assertTrue(e.getMessage(), e.getMessage().contains(why)); }
    }

    @Test public void malformedCardsAreRefused() {
        refused("{not json", "not JSON");
        refused("[1]", "JSON object");
        refused("{\"lang\":\"python\",\"fixed\":\"x\"}", "error");
        refused(card("python", "", "x=1"), "signature");
        refused(card("python", "E", ""), "fixed");
        refused(card("py thon", "E", "x=1"), "lang");
        refused(card("python", "E", "x=1").replace("\"generator\"", "\"spam\""), "source");
        refused(card("python", "E", "x=1").replace("\"line\":3", "\"line\":-1"), "line");
        StringBuilder big = new StringBuilder(); for (int i = 0; i < LibCards.MAX_SIG + 1; i++) big.append('a');
        refused(card("python", big.toString(), "x=1"), "signature is longer");
    }

    @Test public void coreSetsIdAppAndCount() {
        Map<String, Object> m = LibCards.check(card("Python", "NameError: x", "x = 1\\nprint(x)"), "parallel", 1000).m;
        assertEquals("python", m.get("lang"));
        assertEquals("parallel", m.get("app"));   /* the caller Android reported, not what the card claims */
        assertEquals(1.0, m.get("count"));
        assertTrue(String.valueOf(m.get("id")).startsWith("F-"));
    }

    @Test public void sameLangSignatureAndFixedTextIsTheSameCard() {
        LibCards.Card a = LibCards.check(card("python", "NameError:  name 'x'", "x = 1\\nprint(x)"), "chat", 1);
        LibCards.Card b = LibCards.check(card("python", "NameError: name 'x'", "x = 1   \\r\\nprint(x)\\n\\n"), "parallel", 2);
        assertEquals(a.key, b.key);
        assertEquals(a.id, b.id);
        assertNotEquals(a.key, LibCards.check(card("python", "NameError: name 'x'", "x = 2\\nprint(x)"), "chat", 3).key);
        assertNotEquals(a.key, LibCards.check(card("ruby", "NameError: name 'x'", "x = 1\\nprint(x)"), "chat", 3).key);
    }

    @Test public void mergeCountsAndKeepsTheNewestText() {
        Map<String, Object> old = LibCards.check(card("python", "E", "x=1"), "chat", 100).m;
        Map<String, Object> newer = LibCards.check(card("python", "E", "x=1").replace("Traceback", "Traceback (newer)"), "parallel", 200).m;
        Map<String, Object> m = LibCards.merge(old, newer);
        assertEquals(old.get("id"), m.get("id"));
        assertEquals(2.0, m.get("count"));
        assertEquals(100.0, m.get("first"));
        assertEquals(200.0, m.get("at"));
        assertEquals("Traceback (newer)", ((Map<?, ?>) m.get("error")).get("text"));
        assertEquals(3.0, LibCards.merge(m, newer).get("count"));
    }

    @Test public void storedJsonReadsBack() {
        Map<String, Object> m = LibCards.check(card("python", "E \\\"q\\\"", "a\\tb\\u2028"), "chat", 5).m;
        Object back = PortRules.parse(LibCards.json(m));
        assertEquals(LibCards.json(m), LibCards.json(back));
        assertTrue(LibCards.json(m).contains("\"line\":3"));
    }

    @Test public void queriesCarryNoSearchSyntax() {
        List<String> t = LibCards.terms("NameError: \"x\" OR (y*) NEAR -- ć");
        assertEquals(Arrays.asList("nameerror", "or", "near"), t);
        assertEquals("nameerror* OR or* OR near*", LibCards.match(t));
        assertTrue(LibCards.terms("").isEmpty());
    }

    @Test public void aSignatureHitOutranksACodeHit() {
        List<String> t = LibCards.terms("segmentation fault");
        double sig = LibCards.score(t, "Segmentation fault (core dumped)", "", "a.c", "int *p = 0;", 1);
        double code = LibCards.score(t, "undefined reference", "", "a.c", "// segmentation fault here", 1);
        double half = LibCards.score(t, "segmentation error", "", "a.c", "", 50);
        assertTrue(sig > code);
        assertTrue(sig > half);   /* covering every word beats being found often */
        assertFalse(LibCards.score(t, "x", "", "", "", 1) > 0.5);
    }


    @Test public void threeIndependentProvenSolutionsForOneErrorRemainThreeCards() {
        String sig = "TypeError: cannot read property length";
        LibCards.Card a = LibCards.check(card("javascript", sig, "if (value) return value.length;"), "parallel", 10);
        LibCards.Card b = LibCards.check(card("javascript", sig, "return value?.length ?? 0;"), "chat", 11);
        LibCards.Card c = LibCards.check(card("javascript", sig, "return Array.isArray(value) ? value.length : 0;"), "nullcloud", 12);
        assertNotEquals(a.id, b.id);
        assertNotEquals(a.id, c.id);
        assertNotEquals(b.id, c.id);
        assertEquals("proven", a.m.get("tier"));
        assertEquals("proven", b.m.get("tier"));
        assertEquals("proven", c.m.get("tier"));
        assertTrue(((Map<?, ?>) a.m.get("icm")).get("intent") instanceof String);
        assertTrue(((Map<?, ?>) b.m.get("icm")).get("context") instanceof String);
        assertTrue(((Map<?, ?>) c.m.get("icm")).get("method") instanceof String);
    }

    /* 2.6.31: lessons, a change a model tried that the Sandbox refused */
    private static String lesson(String wrong, String tried, String outcome) {
        return "{\"kind\":\"lesson\",\"tier\":\"failed\",\"lang\":\"python\",\"error\":{\"signature\":\"python: RecursionError: maximum recursion depth exceeded\",\"text\":\"Traceback\"},"
            + "\"wrong\":\"" + wrong + "\",\"tried\":\"" + tried + "\",\"file\":\"main.py\",\"line\":5,\"outcome\":\"" + outcome + "\",\"by\":\"helper:qwen\",\"view\":\"pdb stopped at main.py:5\",\"source\":\"generator\"}";
    }

    @Test public void lessonsAreCheckedLikeCards() {
        refused(lesson("return gcd(a % b, b)", "return gcd(a % b, b)  ", "crash"), "nothing was changed");
        refused(lesson("x", "", "crash"), "tried is missing");
        refused(lesson("x", "y", "maybe"), "outcome");
        refused(lesson("x", "y", "crash").replace("\"failed\"", "\"proven\""), "tier is failed");
        refused(card("python", "E", "x=1").replace("\"fix\"", "\"note\""), "kind");
        Map<String, Object> m = LibCards.check(lesson("return gcd(a % b, b)", "return gcd(a // b, b)", "crash"), "parallel", 7).m;
        assertTrue(String.valueOf(m.get("id")).startsWith("T-"));
        assertEquals("return gcd(a // b, b)", m.get("tried"));
        assertFalse(m.containsKey("fixed"));
        assertEquals("helper:qwen", m.get("by"));
        assertTrue(String.valueOf(((Map<?, ?>) m.get("icm")).get("method")).contains("do not repeat"));
    }

    @Test public void aLessonAndTheFixOfTheSameChangeShareTheContradictionKey() {
        LibCards.Card l = LibCards.check(lesson("return gcd(a % b, b)", "return gcd(b, a % b)", "output"), "parallel", 1);
        LibCards.Card f = LibCards.check(card("python", "python: RecursionError: maximum recursion depth exceeded", "return gcd(b, a % b)"), "parallel", 2);
        assertEquals(f.key, l.ckey);     /* LibStore refuses the lesson when that fix is stored, and retires it when the fix arrives */
        assertEquals(f.key, f.ckey);
        assertNotEquals(f.key, l.key);   /* never merged into one row */
        assertNotEquals(l.key, LibCards.check(lesson("return gcd(a, b)", "return gcd(b, a % b)", "output"), "parallel", 3).key);
        assertEquals(l.key, LibCards.check(lesson("return gcd(a % b, b)", "return gcd(b, a % b)", "crash"), "chat", 4).key);
    }

    @Test public void aSandboxPassBecomesKnowledgeButNotPhoneVerified() {
        Map<String, Object> m = LibCards.check(card("python", "NameError: x", "x = 1"), "parallel", 5).m;
        Map<String, Object> k = LibCards.knowledge(m);
        assertEquals(m.get("id"), k.get("id"));
        assertEquals("OBSERVED", k.get("trust"));
        assertEquals("lib:" + m.get("id"), k.get("url"));
        String body = String.valueOf(k.get("body"));
        assertTrue(body.contains("PROVEN (sandbox)"));
        assertTrue(body.contains(String.valueOf(m.get("id"))));
        assertFalse(body.contains("VERIFIED"));
        assertEquals(k.get("id"), LibCards.knowledge(m).get("id"));
        assertEquals("OBSERVED", LibCards.retrievalTrust("fix", "proven", "generator"));
    }

    @Test public void aLessonIsNotAKnowledgeCard() {
        Map<String, Object> m = LibCards.check(lesson("return gcd(a % b, b)", "return gcd(a // b, b)", "crash"), "parallel", 1).m;
        assertEquals(null, LibCards.knowledge(m));
        assertEquals("OBSERVED", LibCards.retrievalTrust("lesson", "failed", "generator"));
    }

    @Test public void aGeneratorCannotPromoteAFixToVerified() {
        Map<String, Object> m = LibCards.check(card("python", "E", "x=1").replace("\"proven\"", "\"verified\""), "parallel", 1).m;
        assertEquals("verified", m.get("tier"));
        assertEquals("OBSERVED", LibCards.knowledge(m).get("trust"));
        assertFalse(String.valueOf(LibCards.knowledge(m).get("body")).contains("VERIFIED"));
        assertEquals("OBSERVED", LibCards.retrievalTrust("fix", "verified", "generator"));
        assertEquals("OBSERVED", LibCards.retrievalTrust("fix", "verified", "code"));
        assertEquals("OBSERVED", LibCards.retrievalTrust("fix", "verified", "parallel"));
        assertEquals("OBSERVED", LibCards.retrievalTrust("fix", "verified", ""));
        assertEquals("OBSERVED", LibCards.retrievalTrust("fix", "verified", null));
    }

    @Test public void aPhoneCheckStaysVerified() {
        Map<String, Object> m = LibCards.check(card("python", "E", "x=1").replace("\"proven\"", "\"verified\"").replace("\"generator\"", "\"diagnose\""), "parallel", 1).m;
        assertEquals("VERIFIED", LibCards.knowledge(m).get("trust"));
        assertTrue(String.valueOf(LibCards.knowledge(m).get("body")).contains("VERIFIED (phone)"));
        assertEquals("VERIFIED", LibCards.retrievalTrust("fix", "verified", "diagnose"));
        assertEquals("VERIFIED", LibCards.retrievalTrust("fix", "verified", "user"));
    }

    @Test public void mergeKeepsTheKnowledgeLink() {
        Map<String, Object> old = LibCards.check(card("python", "E", "x=1"), "chat", 100).m;
        old.put("knowledgeId", old.get("id"));
        Map<String, Object> newer = LibCards.check(card("python", "E", "x=1").replace("Traceback", "Traceback (newer)"), "parallel", 200).m;
        Map<String, Object> m = LibCards.merge(old, newer);
        assertEquals(old.get("id"), m.get("id"));
        assertEquals(old.get("knowledgeId"), m.get("knowledgeId"));
        assertEquals(2.0, m.get("count"));
    }

    @Test public void repeatedIntakeIsTheSameCard() {
        Map<String, Object> m = LibCards.check(card("python", "NameError: x", "x = 1"), "parallel", 5).m;
        Map<String, Object> a = LibCards.knowledge(m);
        Map<String, Object> b = LibCards.knowledge(m);
        assertEquals(a.get("id"), b.get("id"));
        assertEquals(a.get("trust"), b.get("trust"));
        String once = LibCards.mergeKnowledge(String.valueOf(a.get("body")), String.valueOf(b.get("body")));
        assertEquals(once, LibCards.mergeKnowledge(once, String.valueOf(b.get("body"))));
    }

    @Test public void provenAfterVerifiedDoesNotDowngradeTrust() {
        assertEquals("VERIFIED", LibCards.keepTrust("VERIFIED", "OBSERVED"));
        assertEquals("VERIFIED", LibCards.keepTrust("VERIFIED", "proven"));
        assertEquals("VERIFIED", LibCards.keepTrust("OBSERVED", "VERIFIED"));
        String old = "Grade: VERIFIED (phone)\nLibrary: F-1\nTier: verified\nSource: diagnose\nIntent: keep the phone check\nContext: c\nMethod: m\nFile: a.py\nTest: t\nHash: h\n";
        String fresh = "Grade: PROVEN (sandbox)\nLibrary: F-1\nTier: proven\nSource: generator\nIntent: keep the phone check\nContext: c\nMethod: m\nFile: a.py\nTest: t\nHash: h2";
        String merged = LibCards.mergeKnowledge(old, fresh);
        assertTrue(merged.contains("VERIFIED (phone)"));
        assertTrue(merged.contains("Hash: h2"));
        assertEquals(merged, LibCards.mergeKnowledge(merged, fresh));
    }

    @Test public void richerKnowledgeSurvivesTheLibraryBlock() {
        String fresh = String.valueOf(LibCards.knowledge(LibCards.check(card("python", "E", "x=1"), "parallel", 1).m).get("body"));
        String id = libraryId(fresh);
        String existing = "Owner note: also stops the boot loop.\n\n" + fresh + "\n\nSeen again on the bench.";
        String again = fresh.replace("Hash: ", "Hash: newer-");
        String merged = LibCards.mergeKnowledge(existing, again);
        assertTrue(merged.contains("Owner note: also stops the boot loop."));
        assertTrue(merged.contains("Seen again on the bench."));
        assertTrue(merged.contains("Hash: newer-"));
        assertEquals(1, countOf(merged, "Library: " + id));
        assertEquals("the longer title about this fix", LibCards.keepTitle("the longer title about this fix", "short", id));
        assertEquals("Note", LibCards.keepTitle("Note", "Fix the NameError in the boot path", "F-abc"));
        assertEquals("Fix the NameError", LibCards.keepTitle("F-abc", "Fix the NameError", "F-abc"));
        assertEquals("Fix the NameError", LibCards.keepTitle("", "Fix the NameError", "F-abc"));
        assertEquals("Fix the NameError", LibCards.keepTitle("untitled", "Fix the NameError", "F-abc"));
        assertEquals("Note", LibCards.keepTitle("Note", "", "F-abc"));
    }

    @Test public void aCollidingIdIsNotTheLibraryCard() {
        assertFalse(LibCards.sameLibraryCard("note:other", "some other card", "F-abc"));
        assertTrue(LibCards.sameLibraryCard("lib:F-abc", "unrelated body", "F-abc"));
        assertEquals("F-abc", LibCards.libraryTarget("F-abc", "other-card", true, false, false, false));
        assertEquals("other-card", LibCards.libraryTarget("F-abc", "other-card", true, true, false, false));
        assertEquals("k-F-abc", LibCards.libraryTarget("F-abc", "other-card", true, false, true, false));
        assertEquals("F-abc", LibCards.libraryTarget("F-abc", "F-abc", false, false, false, false));
        assertEquals("F-abc", LibCards.libraryTarget("F-abc", "F-abc", true, true, true, true));
    }

    @Test public void mirrorTrustFollowsTheCardAndNeverPromotesASandboxPass() {
        assertEquals("OBSERVED", LibCards.shownTrust(null, "fix", "proven", "generator"));
        assertEquals("OBSERVED", LibCards.shownTrust("", "fix", "proven", "generator"));
        assertEquals("OBSERVED", LibCards.shownTrust("OBSERVED", "fix", "proven", "generator"));
        assertEquals("OBSERVED", LibCards.shownTrust("", "fix", "verified", "parallel"));
        assertEquals("VERIFIED", LibCards.shownTrust("", "fix", "verified", "diagnose"));
        assertEquals("VERIFIED", LibCards.shownTrust("VERIFIED", "fix", "proven", "generator"));
        assertEquals("VERIFIED", LibCards.shownTrust("OBSERVED", "fix", "verified", "user"));
        assertEquals("OBSERVED", LibCards.shownTrust("", "lesson", "failed", "generator"));
    }

    @Test public void aMentionIsNotTheLibraryCardButOneMarkerStillIs() {
        assertFalse(LibCards.sameLibraryCard("note:other", "see Library: F-abc in the margin", "F-abc"));
        String block = "Grade: PROVEN (sandbox)\nLibrary: F-abc\nTier: proven\nSource: generator\nIntent: i\nContext: c\nMethod: m\nFile: f\nTest: t\nHash: h";
        assertTrue(LibCards.sameLibraryCard("https://changed", block, "F-abc"));
        assertTrue(LibCards.sameLibraryCard("lib:F-abc", "the body was rewritten", "F-abc"));
        assertFalse(LibCards.sameLibraryCard("https://changed", "the body was rewritten", "F-abc"));
    }

    @Test public void aMismatchedMarkerStillFindsTheSameCard() {
        String block = "Grade: VERIFIED (phone)\nLibrary: F-abc\nTier: verified\nSource: diagnose\nIntent: i\nContext: c\nMethod: m\nFile: f\nTest: t\nHash: h";
        assertEquals("F-abc", LibCards.recoverTarget("F-abc", "", "other", "", "", "https://changed", block));
        assertEquals("doc-1", LibCards.recoverTarget("F-abc", "doc-1", "other", "https://x", "plain", "", ""));
        assertEquals("other", LibCards.recoverTarget("F-abc", "", "other", "lib:F-abc", "rewritten", "", ""));
        assertEquals(null, LibCards.recoverTarget("F-abc", "", "other-card", "note:other", "see Library: F-abc here", "note:x", "plain"));
        assertEquals("k-F-abc", LibCards.libraryTarget("F-abc", "other-card", true, false, true, false));
    }

    @Test public void aFailedWriteDoesNotReplaceTheLinkAndCanBeRetried() {
        Map<String, Object> failed = LibCards.knowledgeResult(false, false, "", "", "mind closed");
        assertEquals(false, failed.get("created"));
        assertEquals(false, failed.get("merged"));
        assertEquals("mind closed", failed.get("why"));
        assertFalse(failed.containsKey("id"));
        assertEquals("F-kept", LibCards.keepLink(false, "F-kept", "F-new"));
        Map<String, Object> retried = LibCards.knowledgeResult(true, false, "F-kept", "OBSERVED", "");
        assertEquals(true, retried.get("created"));
        assertEquals(false, retried.get("merged"));
        assertEquals("F-kept", retried.get("id"));
        Map<String, Object> again = LibCards.knowledgeResult(true, true, "F-kept", "OBSERVED", "");
        assertEquals(false, again.get("created"));
        assertEquals(true, again.get("merged"));
        assertEquals("F-kept", again.get("id"));
    }

    private static String libraryId(String body) {
        for (String line : body.split("\n")) if (line.startsWith("Library: ")) return line.substring("Library: ".length()).trim();
        return "";
    }
    private static int countOf(String body, String needle) {
        int n = 0, i = 0;
        while ((i = body.indexOf(needle, i)) >= 0) { n++; i += needle.length(); }
        return n;
    }

    @Test public void mismatchedLibraryBlockIsReplacedByOneCanonicalBlock() {
        String old = "User note: retain this.\n\nGrade: PROVEN (sandbox)\nLibrary: F-old\nTier: proven\nSource: generator\nIntent: stale\nContext: old\nMethod: old\nFile: old\nTest: old\nHash: oldhash\n\nBench provenance: retained";
        String fresh = "Grade: PROVEN (sandbox)\nLibrary: F-new\nTier: proven\nSource: generator\nIntent: fresh\nContext: new\nMethod: new\nFile: new\nTest: new\nHash: newhash";
        String merged = LibCards.mergeKnowledge(old, fresh);
        assertTrue(merged.contains("User note: retain this."));
        assertTrue(merged.contains("Bench provenance: retained"));
        assertEquals(1, countOf(merged, "Library: F-new"));
        assertEquals(0, countOf(merged, "Library: F-old"));
    }

    @Test public void libraryIdentityCannotCrossAdjacentGradeBlocks() {
        String body = "Grade: first\nIntent: first\nLibrary: F-first\n\nGrade: second\nIntent: second\nHash: secondhash";
        assertFalse(LibCards.sameLibraryCard("stale-url", body, "F-first"));
        String valid = "Grade: first\nLibrary: F-first\nHash: firsthash\n\nGrade: second\nHash: secondhash";
        assertTrue(LibCards.sameLibraryCard("stale-url", valid, "F-first"));
    }
}
