package com.meridian.core.data;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * The rules of the family's fix library (Core owns it; LibStore keeps it in SQLite). Plain Java, no Android classes, so the JVM
 * test runs it as it is. Card shape (docs: gen-contract, window.MeridianLibrary):
 *   { id, kind: "fix", tier, lang, error: { signature, text }, wrong, fixed, file, line, lines, test: { cmd, hash },
 *     tools: { name: version }, source, app, at }   plus Core's own: count, first
 * Core decides here, never the app: what a valid card is (size limits per field, so one bad writer cannot fill the store or
 * a Binder answer), which cards are the same (lang + error signature + hash of the fixed text), and how two of them merge.
 * 2.6.31, lessons: kind "lesson" is a change a model tried that the Sandbox ran and refused (tier "failed"):
 *   { kind: "lesson", tier: "failed", lang, error: { signature, text }, wrong, tried, file, line, outcome, by, view, source }
 * outcome: "output" (ran, printed something else), "crash", "build" (did not build or parse) or "timeout"; by: which model
 * line tried it; view: what the debugger saw when that attempt ran. The same lesson is lang + signature + wrong + tried.
 * A lesson never stands against a proven fix: one whose tried text is a fix's fixed text for the same error is refused,
 * and a fix that arrives later retires the lessons it contradicts (LibStore). Contradiction key: lang + signature +
 * the changed text (fixed for a fix, tried for a lesson), see ckey().
 */
public final class LibCards {
    private LibCards() { }

    /* Size limits per field. A whole card stays under the port limit, so a search answer of a few cards fits one Binder call. */
    public static final int MAX_CARD = PortRules.MAX_BYTES, MAX_SIG = 300, MAX_ETEXT = 4000, MAX_CODE = 16000, MAX_FILE = 400,
        MAX_CMD = 1000, MAX_HASH = 128, MAX_TOOLS = 32, MAX_TOOL = 64, MAX_LINES = 2000, MAX_Q = 500, MAX_TERMS = 12;
    public static final String[] SOURCES = { "generator", "diagnose", "code", "user" };
    /* "proven": the Sandbox ran it. "verified": a check passed again on the phone after the repair (Parallel's Diagnose).
       Two words, so a card never claims more than what really happened to it. */
    public static final String[] TIERS = { "proven", "verified" };
    public static final String[] KINDS = { "fix", "lesson" };
    public static final String[] OUTCOMES = { "output", "crash", "build", "timeout" };
    public static final int MAX_VIEW = 2000, MAX_BY = 64;
    /* the apps that may add cards; Gaming carries no knowledge (suite decision) */
    public static final String[] WRITERS = { "chat", "parallel", "nullcloud" };

    /** A checked card: the stored map plus the parts LibStore indexes. */
    public static final class Card {
        public final Map<String, Object> m;
        public final String kind, lang, sig, etext, file, code, source, key, ckey, id;
        Card(Map<String, Object> m, String kind, String lang, String sig, String etext, String file, String code, String source, String key, String ckey) {
            this.m = m; this.kind = kind; this.lang = lang; this.sig = sig; this.etext = etext; this.file = file; this.code = code; this.source = source;
            this.key = key; this.ckey = ckey; this.id = idOf(kind, key);
        }
    }

    static boolean in(String[] a, String v) { for (String x : a) if (x.equals(v)) return true; return false; }
    public static boolean mayWrite(String app) { return app != null && in(WRITERS, app); }

    /**
     * The card an app sent, checked and cleaned: Core sets id, app (the caller Android reported), at, count and first; anything
     * outside the card shape is dropped. Throws IllegalArgumentException with the reason when the card is refused.
     */
    @SuppressWarnings("unchecked")
    public static Card check(String json, String app, long now) {
        if (json == null) throw new IllegalArgumentException("no card");
        if (json.length() > MAX_CARD) throw new IllegalArgumentException("card over " + MAX_CARD + " bytes");
        Object v;
        try { v = PortRules.parse(json); } catch (IllegalArgumentException e) { throw new IllegalArgumentException("not JSON: " + e.getMessage()); }
        if (!(v instanceof Map)) throw new IllegalArgumentException("a card is a JSON object");
        Map<String, Object> in = (Map<String, Object>) v;
        String kind = str(in, "kind", 16, "fix");
        if (!in(KINDS, kind)) throw new IllegalArgumentException("kind must be fix or lesson");
        boolean lesson = "lesson".equals(kind);
        String tier = str(in, "tier", 16, lesson ? "failed" : "proven");
        if (lesson ? !"failed".equals(tier) : !in(TIERS, tier)) throw new IllegalArgumentException(lesson ? "a lesson's tier is failed" : "tier must be proven or verified");
        String lang = str(in, "lang", 16, "").toLowerCase(Locale.ROOT);
        if (!lang.matches("[a-z0-9+#-]{1,16}")) throw new IllegalArgumentException("lang is missing or not a language name");
        Object eo = in.get("error");
        if (!(eo instanceof Map)) throw new IllegalArgumentException("error { signature, text } is missing");
        Map<String, Object> err = (Map<String, Object>) eo;
        String sig = oneLine(str(err, "signature", MAX_SIG, ""));
        if (sig.isEmpty()) throw new IllegalArgumentException("error.signature is missing");
        String etext = str(err, "text", MAX_ETEXT, "");
        String wrong = str(in, "wrong", MAX_CODE, "");
        /* a fix's changed text is "fixed"; a lesson's is "tried", and a lesson that changed nothing teaches nothing */
        String changed = str(in, lesson ? "tried" : "fixed", MAX_CODE, "");
        if (changed.trim().isEmpty()) throw new IllegalArgumentException(lesson ? "tried is missing" : "fixed is missing");
        if (lesson && normCode(changed).equals(normCode(wrong))) throw new IllegalArgumentException("tried is the same as wrong: nothing was changed");
        String outcome = lesson ? str(in, "outcome", 16, "") : "";
        if (lesson && !in(OUTCOMES, outcome)) throw new IllegalArgumentException("outcome must be output, crash, build or timeout");
        String file = str(in, "file", MAX_FILE, "");
        String source = str(in, "source", 16, "user");
        if (!in(SOURCES, source)) throw new IllegalArgumentException("source must be generator, diagnose, code or user");

        Map<String, Object> m = new LinkedHashMap<String, Object>();
        String ckey = key(lang, sig, changed), key = lesson ? "lesson\n" + ckey + "\n" + sha(normCode(wrong)) : ckey;
        m.put("id", idOf(kind, key)); m.put("kind", kind); m.put("tier", tier); m.put("lang", lang);
        Map<String, Object> e2 = new LinkedHashMap<String, Object>(); e2.put("signature", sig); e2.put("text", etext); m.put("error", e2);
        m.put("wrong", wrong); m.put(lesson ? "tried" : "fixed", changed); m.put("file", file);
        if (lesson) { m.put("outcome", outcome); m.put("by", oneLine(str(in, "by", MAX_BY, ""))); m.put("view", str(in, "view", MAX_VIEW, "")); }
        m.put("line", count(in.get("line"), "line"));
        m.put("lines", lines(in.get("lines")));
        Map<String, Object> t2 = new LinkedHashMap<String, Object>();
        Object to = in.get("test");
        if (to != null && !(to instanceof Map)) throw new IllegalArgumentException("test must be { cmd, hash }");
        Map<String, Object> test = to == null ? new LinkedHashMap<String, Object>() : (Map<String, Object>) to;
        t2.put("cmd", str(test, "cmd", MAX_CMD, "")); t2.put("hash", str(test, "hash", MAX_HASH, "")); m.put("test", t2);
        m.put("tools", tools(in.get("tools")));
        m.put("icm", icm(in.get("icm"), kind, lang, sig, file, source, (Map<String, Object>) m.get("tools"), t2));
        m.put("source", source); m.put("app", app == null ? "" : app); m.put("at", (double) now);
        m.put("count", 1.0); m.put("first", (double) now);
        return new Card(m, kind, lang, sig, etext, file, wrong + "\n" + changed, source, key, ckey);
    }

    /**
     * 2026-11-17: every card in Core follows the one ICM policy (Intent, Context, Method), whichever app wrote it. An app's
     * own icm lines are kept (one line each, bounded); what is missing Core writes from the card itself, so a router or a
     * model reading the library always finds the three parts.
     */
    @SuppressWarnings("unchecked")
    static Map<String, Object> icm(Object o, String kind, String lang, String sig, String file, String source, Map<String, Object> tools, Map<String, Object> test) {
        Map<String, Object> in = o instanceof Map ? (Map<String, Object>) o : new LinkedHashMap<String, Object>();
        Object rep = tools == null ? null : tools.get("repair");
        String cmd = test == null || test.get("cmd") == null ? "" : String.valueOf(test.get("cmd"));
        Map<String, Object> out = new LinkedHashMap<String, Object>();
        out.put("intent", line(in.get("intent"), 300, "Fix a " + lang + " program that fails with: " + sig));
        out.put("context", line(in.get("context"), 600, lang + (file.isEmpty() ? "" : ", " + file) + (cmd.isEmpty() ? "" : ", tested by: " + cmd)));
        out.put("method", line(in.get("method"), 600, "lesson".equals(kind) ? "a change that was tried and failed in the Sandbox; do not repeat it"
            : (rep == null ? "fix from " + source : String.valueOf(rep)) + "; proven when the test passes in the Sandbox"));
        return out;
    }
    private static String line(Object v, int max, String dflt) {
        String s = v instanceof String ? oneLine((String) v).trim() : "";
        if (s.isEmpty()) s = oneLine(dflt).trim();
        return s.length() > max ? s.substring(0, max) : s;
    }

    /** The same card: the same language, the same error signature and the same fixed text (line ends and trailing spaces aside). */
    public static String key(String lang, String sig, String fixed) { return lang + "\n" + oneLine(sig) + "\n" + sha(normCode(fixed)); }
    /** An id that follows from the key, so two apps queueing the same card offline end with the same id in Core (F- fix, T- lesson). */
    public static String idOf(String kind, String key) { return ("lesson".equals(kind) ? "T-" : "F-") + sha(key).substring(0, 16); }

    /**
     * old stays the same card (its id, its first time); the newer card's text wins (it is the newest wording of the same fix);
     * count goes up by one, because the same fix was found again (for a lesson: the same change failed again).
     */
    public static Map<String, Object> merge(Map<String, Object> old, Map<String, Object> newer) {
        Map<String, Object> m = new LinkedHashMap<String, Object>(newer);
        m.put("id", old.get("id"));
        m.put("count", num(old.get("count"), 1) + 1);
        m.put("first", old.containsKey("first") ? old.get("first") : old.get("at"));
        if (old.get("knowledgeId") != null) m.put("knowledgeId", old.get("knowledgeId"));
        return m;
    }

    /* ---------- search ---------- */

    /** the words of a query: letters and digits only, lower case, at most MAX_TERMS (so no FTS syntax can come from the user) */
    public static List<String> terms(String q) {
        Set<String> out = new LinkedHashSet<String>();
        if (q == null) return new ArrayList<String>(out);
        String s = q.length() > MAX_Q ? q.substring(0, MAX_Q) : q;
        StringBuilder w = new StringBuilder();
        for (int i = 0; i <= s.length(); i++) {
            char c = i < s.length() ? s.charAt(i) : ' ';
            if (Character.isLetterOrDigit(c)) { w.append(Character.toLowerCase(c)); continue; }
            if (w.length() >= 2 && out.size() < MAX_TERMS) out.add(w.toString());
            w.setLength(0);
        }
        return new ArrayList<String>(out);
    }

    /** the FTS4 MATCH text: any of the words, each as a prefix; LibStore ranks the hits itself (score) */
    public static String match(List<String> terms) {
        StringBuilder b = new StringBuilder();
        for (String t : terms) { if (b.length() > 0) b.append(" OR "); b.append(t).append('*'); }
        return b.toString();
    }

    /**
     * How well a card answers the query: the share of query words it holds counts most (weighted by where: the error signature,
     * then the error text, then the file name, then the code); a fix found more often wins a tie.
     */
    public static double score(List<String> terms, String sig, String etext, String file, String code, double count) {
        if (terms.isEmpty()) return Math.log(1 + count);
        Set<String> ws = words(sig), we = words(etext), wf = words(file), wc = words(code);
        double s = 0; int hit = 0;
        for (String t : terms) {
            double best = has(ws, t) ? 3 : has(we, t) ? 2 : has(wf, t) ? 1.5 : has(wc, t) ? 1 : 0;
            if (best > 0) hit++;
            s += best;
        }
        return 10.0 * hit / terms.size() + s / terms.size() + 0.1 * Math.log(1 + count);
    }

    static Set<String> words(String s) { return new LinkedHashSet<String>(termsAll(s)); }
    private static List<String> termsAll(String s) {
        List<String> out = new ArrayList<String>();
        if (s == null) return out;
        StringBuilder w = new StringBuilder();
        for (int i = 0; i <= s.length(); i++) {
            char c = i < s.length() ? s.charAt(i) : ' ';
            if (Character.isLetterOrDigit(c)) { w.append(Character.toLowerCase(c)); continue; }
            if (w.length() > 0) out.add(w.toString());
            w.setLength(0);
        }
        return out;
    }
    /* the query word is a prefix of a card word, the same way FTS matched it ("tok*") */
    private static boolean has(Set<String> ws, String t) { for (String w : ws) if (w.startsWith(t)) return true; return false; }

    /* ---------- fields ---------- */

    private static String str(Map<String, Object> o, String k, int max, String dflt) {
        Object v = o.get(k);
        if (v == null) return dflt;
        if (!(v instanceof String)) throw new IllegalArgumentException(k + " must be text");
        String s = (String) v;
        if (s.length() > max) throw new IllegalArgumentException(k + " is longer than " + max);
        return s;
    }
    private static double count(Object v, String k) {
        if (v == null) return 0;
        if (!(v instanceof Number) || ((Number) v).doubleValue() < 0 || ((Number) v).doubleValue() != Math.rint(((Number) v).doubleValue()))
            throw new IllegalArgumentException(k + " must be a whole number");
        return ((Number) v).doubleValue();
    }
    /* lines: a count, a range text ("12-30"), or a list of line numbers; the contract leaves the form to the writer */
    @SuppressWarnings("unchecked")
    private static Object lines(Object v) {
        if (v == null) return 0.0;
        if (v instanceof Number) return count(v, "lines");
        if (v instanceof String) { if (((String) v).length() > 64) throw new IllegalArgumentException("lines is longer than 64"); return v; }
        if (v instanceof List) {
            List<Object> l = (List<Object>) v;
            if (l.size() > MAX_LINES) throw new IllegalArgumentException("lines has more than " + MAX_LINES + " entries");
            List<Object> out = new ArrayList<Object>();
            for (Object x : l) out.add(count(x, "lines[]"));
            return out;
        }
        throw new IllegalArgumentException("lines must be a number, a text or a list of numbers");
    }
    @SuppressWarnings("unchecked")
    private static Map<String, Object> tools(Object v) {
        Map<String, Object> out = new LinkedHashMap<String, Object>();
        if (v == null) return out;
        if (!(v instanceof Map)) throw new IllegalArgumentException("tools must be { name: version }");
        Map<String, Object> m = (Map<String, Object>) v;
        if (m.size() > MAX_TOOLS) throw new IllegalArgumentException("more than " + MAX_TOOLS + " tools");
        for (Map.Entry<String, Object> e : m.entrySet()) {
            if (!(e.getValue() instanceof String) || e.getKey().length() > MAX_TOOL || ((String) e.getValue()).length() > MAX_TOOL)
                throw new IllegalArgumentException("tools: name and version are short texts");
            out.put(e.getKey(), e.getValue());
        }
        return out;
    }
    static double num(Object v, double dflt) { return v instanceof Number ? ((Number) v).doubleValue() : dflt; }

    /** one line, single spaces: a signature copied with different wrapping is the same signature */
    static String oneLine(String s) { return s == null ? "" : s.trim().replaceAll("\\s+", " "); }
    /** code compared without \r, trailing spaces or blank lines at either end (editors and copies change only those) */
    static String normCode(String s) {
        String[] ls = (s == null ? "" : s).replace("\r\n", "\n").replace('\r', '\n').split("\n", -1);
        StringBuilder b = new StringBuilder();
        for (String l : ls) b.append(l.replaceAll("[ \\t]+$", "")).append('\n');
        return b.toString().replaceAll("^\\n+", "").replaceAll("\\n+$", "");
    }
    static String sha(String s) {
        try {
            byte[] d = MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8));
            StringBuilder b = new StringBuilder();
            for (byte x : d) b.append(String.format(Locale.ROOT, "%02x", x & 0xff));
            return b.toString();
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    /* ---------- what a stored library card becomes in the Knowledge Tree ---------- */

    /**
     * The Knowledge Tree card for a row Core already stored, or null when this row is not knowledge.
     * A lesson is not. A sandbox pass (tier proven) is OBSERVED, never phone-VERIFIED. A generator
     * cannot promote: tier verified from source generator or code stays OBSERVED. Only a phone-side
     * source (diagnose, user) with tier verified is VERIFIED. The id is the library id, so a repeat
     * is the same card.
     */
    @SuppressWarnings("unchecked")
    public static Map<String, Object> knowledge(Map<String, Object> card) {
        if (card == null || !"fix".equals(String.valueOf(card.get("kind")))) return null;
        String tier = String.valueOf(card.get("tier") == null ? "" : card.get("tier"));
        if (!"proven".equals(tier) && !"verified".equals(tier)) return null;
        String source = String.valueOf(card.get("source") == null ? "" : card.get("source"));
        String trust = retrievalTrust("fix", tier, source);
        String id = String.valueOf(card.get("id") == null ? "" : card.get("id"));
        if (id.isEmpty()) return null;
        Object io = card.get("icm");
        Map<String, Object> icm = io instanceof Map ? (Map<String, Object>) io : new LinkedHashMap<String, Object>();
        String intent = text(icm.get("intent")), context = text(icm.get("context")), method = text(icm.get("method"));
        Object to = card.get("test");
        Map<String, Object> test = to instanceof Map ? (Map<String, Object>) to : new LinkedHashMap<String, Object>();
        String grade = "VERIFIED".equals(trust) ? "VERIFIED (phone)" : "PROVEN (sandbox)";
        String body = "Grade: " + grade
            + "\nLibrary: " + id
            + "\nTier: " + tier
            + "\nSource: " + source
            + "\nIntent: " + intent
            + "\nContext: " + context
            + "\nMethod: " + method
            + "\nFile: " + text(card.get("file"))
            + "\nTest: " + text(test.get("cmd"))
            + "\nHash: " + text(test.get("hash"));
        Map<String, Object> out = new LinkedHashMap<String, Object>();
        out.put("id", id);
        out.put("title", intent.isEmpty() ? id : intent);
        out.put("body", body);
        out.put("trust", trust);
        out.put("url", "lib:" + id);
        return out;
    }

    /** How retrieval and the mirror may label a library row. Proven is never phone-VERIFIED. Only diagnose and user may be VERIFIED. */
    public static String retrievalTrust(String kind, String tier, String source) {
        if (!"fix".equals(kind)) return "OBSERVED";
        if ("verified".equals(tier) && ("diagnose".equals(source) || "user".equals(source))) return "VERIFIED";
        return "OBSERVED";
    }

    /**
     * One label for the library row and its knowledge card. The card's stored trust is kept when it is stronger,
     * so a later sandbox pass does not show the same knowledge as both VERIFIED and OBSERVED.
     * An empty card trust means there is no card yet: the library evidence alone decides, and a sandbox pass stays OBSERVED.
     */
    public static String shownTrust(String cardTrust, String kind, String tier, String source) {
        String base = retrievalTrust(kind, tier, source);
        if (cardTrust == null || cardTrust.trim().isEmpty()) return base;
        return keepTrust(cardTrust, base);
    }

    /** Kernel.Trust order, weakest first. A later sandbox pass must not replace a phone VERIFIED. */
    private static final String[] TRUST_ORDER = { "UNVERIFIED", "INFERRED", "SOURCE", "OBSERVED", "VERIFIED" };

    public static String keepTrust(String existing, String incoming) {
        int a = trustRank(existing), b = trustRank(incoming);
        if (a < 0 && b < 0) return "OBSERVED";
        if (a >= b) return existing.trim().toUpperCase(Locale.ROOT);
        return incoming.trim().toUpperCase(Locale.ROOT);
    }

    private static int trustRank(String s) {
        if (s == null) return -1;
        String n = s.trim().toUpperCase(Locale.ROOT);
        for (int i = 0; i < TRUST_ORDER.length; i++) if (TRUST_ORDER[i].equals(n)) return i;
        return -1;
    }

    /**
     * True only for this library record. The url lib:id is enough. Otherwise the body must contain this id's own
     * Grade..Hash block. A note that merely mentions the id is not this card.
     */
    public static boolean sameLibraryCard(String url, String body, String libraryId) {
        if (libraryId == null || libraryId.isEmpty()) return false;
        if (("lib:" + libraryId).equals(url)) return true;
        return libraryBlock(body, libraryId);
    }

    /** The doc id to update when one marker still matches, or null when neither candidate is this card. */
    public static String recoverTarget(String libraryId, String urlOwnerId, String linkedId, String linkedUrl, String linkedBody, String libraryUrl, String libraryBody) {
        if (libraryId == null || libraryId.isEmpty()) return null;
        if (urlOwnerId != null && !urlOwnerId.isEmpty()) return urlOwnerId;
        if (linkedId != null && !linkedId.isEmpty() && sameLibraryCard(linkedUrl, linkedBody, libraryId)) return linkedId;
        if (sameLibraryCard(libraryUrl, libraryBody, libraryId)) return libraryId;
        return null;
    }

    private static boolean libraryBlock(String body, String libraryId) {
        if (body == null) return false;
        String[] lines = body.replace("\r\n", "\n").split("\n", -1);
        for (int i = 0; i < lines.length; i++) {
            if (!lines[i].startsWith("Grade: ")) continue;
            boolean lib = false, hash = false;
            for (int j = i + 1; j < lines.length && j < i + 16; j++) {
                // A new Grade heading terminates this block. Do not let a later
                // block's Library marker or Hash complete this one.
                if (lines[j].startsWith("Grade: ")) break;
                if (lines[j].equals("Library: " + libraryId)) lib = true;
                if (lines[j].startsWith("Hash: ")) hash = true;
            }
            if (lib && hash) return true;
        }
        return false;
    }

    /**
     * Which doc id may be written. An existing row is used only when it is this library card.
     * A taken id that belongs to someone else is never returned.
     */
    public static String libraryTarget(String libraryId, String linkedId, boolean linkedExists, boolean linkedIsOurs, boolean libraryExists, boolean libraryIsOurs) {
        if (linkedExists && linkedIsOurs && linkedId != null && !linkedId.isEmpty()) return linkedId;
        if (libraryExists && libraryIsOurs) return libraryId;
        if (!libraryExists) return libraryId;
        if (linkedId != null && !linkedId.isEmpty() && !linkedExists && !linkedId.equals(libraryId)) return linkedId;
        return "k-" + libraryId;
    }

    /** Keep a title that already says something. A blank title, or one that is only the library id, may be replaced. Length does not win. */
    public static String keepTitle(String existing, String incoming, String libraryId) {
        String e = existing == null ? "" : existing.trim();
        String n = incoming == null ? "" : incoming.trim();
        if (!genericTitle(e, libraryId)) return e;
        if (!n.isEmpty()) return n;
        if (!e.isEmpty()) return e;
        return libraryId == null ? "" : libraryId;
    }

    private static boolean genericTitle(String title, String libraryId) {
        if (title == null || title.isEmpty()) return true;
        if (libraryId != null && title.equals(libraryId)) return true;
        String t = title.toLowerCase(Locale.ROOT);
        return t.equals("untitled") || t.equals("card") || t.equals("fix");
    }

    /**
     * Replace this library's own Grade..Hash block with the new one. Text outside that block stays, once.
     * A phone verification mentioned on the old card is kept even when the new block is only a sandbox pass.
     */
    public static String mergeKnowledge(String existing, String fresh) {
        String f = fresh == null ? "" : fresh.trim();
        String e = existing == null ? "" : existing.replace("\r\n", "\n");
        if (f.isEmpty()) return e.trim();
        if (e.trim().isEmpty()) return f;
        String id = libraryLine(f);
        String merged;
        if (!id.isEmpty()) {
            // This method is called only after Mind.put has established ownership
            // of the document. Remove stale/mismatched Library blocks as well as
            // the current id's block, then append exactly one canonical block.
            String rest = removeLibraryBlocks(e).trim();
            if (e.contains(f) && rest.equals(e.trim())) merged = e.trim();
            else merged = rest.isEmpty() ? f : rest + "\n\n" + f;
        } else if (e.contains(f)) merged = e.trim();
        else merged = e.trim() + "\n\n" + f;
        if (e.contains("VERIFIED (phone)") && !merged.contains("VERIFIED (phone)")) merged = "Provenance: VERIFIED (phone)\n\n" + merged;
        return merged;
    }

    private static String libraryLine(String body) {
        for (String line : body.split("\n", -1)) if (line.startsWith("Library: ")) return line.substring("Library: ".length()).trim();
        return "";
    }

    private static String removeLibraryBlocks(String body) {
        String[] lines = body.split("\n", -1);
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < lines.length;) {
            if (!lines[i].startsWith("Grade: ")) {
                if (b.length() > 0) b.append('\n');
                b.append(lines[i++]);
                continue;
            }
            int limit = i + 1;
            while (limit < lines.length && !lines[limit].startsWith("Grade: ")) limit++;
            boolean hasLibrary = false;
            int hash = -1;
            for (int j = i + 1; j < limit; j++) {
                if (lines[j].startsWith("Library: ")) hasLibrary = true;
                if (lines[j].startsWith("Hash: ")) hash = j;
            }
            // Remove only a complete Library block, and only through its Hash line.
            // A later Grade starts another block. Text after Hash stays.
            if (!(hasLibrary && hash >= 0)) {
                for (int j = i; j < limit; j++) {
                    if (b.length() > 0) b.append('\n');
                    b.append(lines[j]);
                }
            } else {
                for (int j = hash + 1; j < limit; j++) {
                    if (b.length() > 0) b.append('\n');
                    b.append(lines[j]);
                }
            }
            i = limit;
        }
        return b.toString().replaceAll("[ \\t]*\n[ \\t]*(\n[ \\t]*)+", "\n\n").trim();
    }

    /** The answer LibStore returns. created is true only when a new card was actually inserted. */
    public static Map<String, Object> knowledgeResult(boolean wrote, boolean merged, String id, String trust, String why) {
        Map<String, Object> out = new LinkedHashMap<String, Object>();
        out.put("created", wrote && !merged);
        out.put("merged", wrote && merged);
        if (!wrote) {
            out.put("why", why == null || why.isEmpty() ? "the knowledge card was not written" : why);
            return out;
        }
        out.put("id", id == null ? "" : id);
        out.put("trust", trust == null ? "" : trust);
        return out;
    }

    /** A failed write must not replace a link that already points at a real card. */
    public static String keepLink(boolean wrote, String previous, String written) {
        if (!wrote || written == null || written.isEmpty()) return previous;
        return written;
    }

    private static String text(Object v) { return v == null ? "" : String.valueOf(v).replace('\n', ' ').trim(); }

    /* ---------- JSON out (PortRules.parse reads it back) ---------- */

    @SuppressWarnings("unchecked")
    public static String json(Object v) {
        StringBuilder b = new StringBuilder(); write(b, v); return b.toString();
    }
    @SuppressWarnings("unchecked")
    private static void write(StringBuilder b, Object v) {
        if (v == null) { b.append("null"); return; }
        if (v instanceof String) { quote(b, (String) v); return; }
        if (v instanceof Boolean) { b.append(v.toString()); return; }
        if (v instanceof Number) {
            double d = ((Number) v).doubleValue();
            if (Double.isNaN(d) || Double.isInfinite(d)) b.append("null");
            else if (d == Math.rint(d) && Math.abs(d) < 9e15) b.append((long) d);   /* counts, lines and times stay whole numbers */
            else b.append(d);
            return;
        }
        if (v instanceof Map) {
            b.append('{'); boolean first = true;
            for (Map.Entry<String, Object> e : ((Map<String, Object>) v).entrySet()) {
                if (!first) b.append(','); first = false; quote(b, e.getKey()); b.append(':'); write(b, e.getValue());
            }
            b.append('}'); return;
        }
        if (v instanceof List) {
            b.append('['); boolean first = true;
            for (Object x : (List<Object>) v) { if (!first) b.append(','); first = false; write(b, x); }
            b.append(']'); return;
        }
        quote(b, v.toString());
    }
    private static void quote(StringBuilder b, String s) {
        b.append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"': b.append("\\\""); break; case '\\': b.append("\\\\"); break;
                case '\n': b.append("\\n"); break; case '\r': b.append("\\r"); break; case '\t': b.append("\\t"); break;
                default:
                    if (c < 0x20 || c == 0x2028 || c == 0x2029) b.append(String.format(Locale.ROOT, "\\u%04x", (int) c));
                    else b.append(c);
            }
        }
        b.append('"');
    }
}
