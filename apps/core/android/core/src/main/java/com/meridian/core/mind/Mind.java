package com.meridian.core.mind;

import android.content.Context;
import android.os.Bundle;

import androidx.sqlite.SQLiteConnection;
import androidx.sqlite.SQLiteStatement;
import androidx.sqlite.driver.bundled.BundledSQLiteDriver;

import com.meridian.core.data.FamilyDataProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * 3.0.00: Core's Mind, the suite's one Knowledge Tree. Every family app writes knowledge and learner outcomes here and reads
 * it back through the read-only mirror (Mirror, MindService) or a full-text query. No app keeps a second database of record.
 *
 * Its own database file (meridian-mind.db) on SQLite compiled into Core (androidx.sqlite bundled), because the platform SQLite
 * has no FTS5. One connection, used under one lock: Core's own writes are rare and small, and every read that must be fast goes
 * through the mirror instead of here.
 *
 * FamilyDataProvider hands it every method that starts with "mind." (JSON in "v", JSON answer in "v"):
 *   mind.put     {kind:"doc", url, title, text, trust?}         -> {ok, id, chunks, dup}   a source, split into passages
 *                {kind:"card"|"skill"|"ctx", id?, title, body, trust?, tags?}  -> {ok, id, dup}
 *   mind.query   {q, limit?, kinds?}                           -> {ok, hits:[{kind,id,title,text,trust,score,why}]}
 *   mind.outcome {learner, action, ctx?, reward, evidence?, card?} -> {ok, mean, trust?}
 *   mind.trust   {limit?}                                     -> {ok, verify:{ok,checked,records,head}, recent:[...]}
 *   mind.stats   -                                            -> {ok, docs, passages, cards, outcomes, trust, mirror}
 * A refusal is {ok:false, why}. Writers must be family apps (Android names the caller); the trust label a writer asks for is
 * capped at SOURCE: only Core's own evidence (outcomes, cross-app confirmation) raises a record to OBSERVED or VERIFIED.
 */
public final class Mind {
    private Mind() { }

    static final int CHUNK = 1200, MAX_TEXT = 400000, MAX_FIELD = 4000, MAX_LIMIT = 50;
    static final double LAMBDA = 0.98;
    private static SQLiteConnection db;
    private static Context app;
    private static final ScheduledExecutorService LATER = Executors.newSingleThreadScheduledExecutor();
    private static volatile boolean mirrorQueued;

    /* ---------------------------------------------------------------- database */

    static synchronized SQLiteConnection db(Context c) {
        if (db != null) return db;
        app = c.getApplicationContext();
        db = new BundledSQLiteDriver().open(app.getDatabasePath("meridian-mind.db").getAbsolutePath());
        exec("PRAGMA journal_mode=WAL");
        exec("CREATE TABLE IF NOT EXISTS doc (id TEXT PRIMARY KEY, kind TEXT NOT NULL, url TEXT, title TEXT, body TEXT,"
            + " trust TEXT NOT NULL, app TEXT NOT NULL, hash TEXT NOT NULL, sim INTEGER NOT NULL, hits INTEGER NOT NULL DEFAULT 0,"
            + " at INTEGER NOT NULL)");
        exec("CREATE UNIQUE INDEX IF NOT EXISTS doc_hash ON doc(kind, hash)");
        /* passages of documents and the text of cards, one full-text index; doc and kind are stored, not indexed */
        exec("CREATE VIRTUAL TABLE IF NOT EXISTS text_fts USING fts5(title, text, doc UNINDEXED, kind UNINDEXED,"
            + " tokenize='unicode61 remove_diacritics 2')");
        exec("CREATE TABLE IF NOT EXISTS outcome (n INTEGER PRIMARY KEY, learner TEXT NOT NULL, action TEXT NOT NULL, ctx TEXT,"
            + " reward REAL NOT NULL, evidence TEXT, card TEXT, at INTEGER NOT NULL)");
        exec("CREATE TABLE IF NOT EXISTS arm (key TEXT PRIMARY KEY, alpha REAL NOT NULL, beta REAL NOT NULL, n INTEGER NOT NULL, at INTEGER NOT NULL)");
        /* records the Caretaker took out (duplicates, records that kept failing): kept whole for 90 days, restorable */
        exec("CREATE TABLE IF NOT EXISTS retired (id TEXT PRIMARY KEY, kind TEXT NOT NULL, row TEXT NOT NULL, reason TEXT NOT NULL, at INTEGER NOT NULL)");
        /* 3.0.00 one library: the fix library (was family-library.db) and the learned cards (was namespace learned.c in
           family-data.db) live here too, so the suite's knowledge is in one place and one mirror shows all of it.
           lib_cards keeps LibStore's columns; lib_fts is its own index (sig, error text, file, code), the way LibCards ranks. */
        exec("CREATE TABLE IF NOT EXISTS lib_cards (n INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, dkey TEXT NOT NULL UNIQUE, lang TEXT NOT NULL,"
            + " source TEXT NOT NULL, json TEXT NOT NULL, count INTEGER NOT NULL, at INTEGER NOT NULL, kind TEXT NOT NULL DEFAULT 'fix', ckey TEXT NOT NULL DEFAULT '')");
        exec("CREATE INDEX IF NOT EXISTS lib_cards_at ON lib_cards (at)");
        exec("CREATE INDEX IF NOT EXISTS lib_cards_ckey ON lib_cards (ckey)");
        exec("CREATE VIRTUAL TABLE IF NOT EXISTS lib_fts USING fts5(sig, etext, file, code, tokenize='unicode61 remove_diacritics 2')");
        /* rows of the family namespaces the Mind now owns (learned.c): the same (ns, k, v, t) shape and rules as family-data */
        exec("CREATE TABLE IF NOT EXISTS kv (ns TEXT NOT NULL, k TEXT NOT NULL, v TEXT, t INTEGER NOT NULL, PRIMARY KEY (ns, k))");
        exec("CREATE INDEX IF NOT EXISTS kv_t ON kv (ns, t, k)");
        exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)");
        /* the Trust Ledger: append-only, each record chained to the one before by SHA-256 */
        exec("CREATE TABLE IF NOT EXISTS trust (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, at INTEGER NOT NULL,"
            + " event TEXT NOT NULL, actor TEXT NOT NULL, subject TEXT NOT NULL, decision TEXT NOT NULL, reason TEXT NOT NULL,"
            + " prev TEXT NOT NULL, digest TEXT NOT NULL UNIQUE)");
        try { Library.migrate(app); } catch (Throwable t) { android.util.Log.w("MeridianMind", "move into the one library: " + t); }
        return db;
    }

    /* ---------------------------------------------------------------- SQL for Core's own stores (LibStore, Library) */

    /** One statement on the Mind's connection, under the Mind's lock. cols: "#x" a number, "%x" a whole number, else text. */
    public static List<JSONObject> sql(Context c, String sql, Object[] args, String... cols) throws Exception {
        synchronized (Mind.class) { db(c); return run(sql, args, cols); }
    }

    /** Statements that belong together: all of them or none (BEGIN IMMEDIATE .. COMMIT, ROLLBACK on any failure). */
    public static <T> T tx(Context c, java.util.concurrent.Callable<T> work) throws Exception {
        synchronized (Mind.class) {
            db(c);
            exec("BEGIN IMMEDIATE");
            try { T r = work.call(); exec("COMMIT"); return r; }
            catch (Throwable e) { try { exec("ROLLBACK"); } catch (Throwable ignored) { } if (e instanceof Exception) throw (Exception) e; throw new RuntimeException(e); }
        }
    }

    /** Core's own statement inside sql()/tx() (already under the lock). */
    public static List<JSONObject> q(String sql, Object[] args, String... cols) throws Exception { return run(sql, args, cols); }

    static void exec(String sql) { SQLiteStatement s = db.prepare(sql); try { s.step(); } finally { s.close(); } }

    /** One statement with text/number arguments; returns the rows as JSON objects named by cols (null for a write). */
    static List<JSONObject> run(String sql, Object[] args, String... cols) throws Exception {
        SQLiteStatement s = db.prepare(sql);
        try {
            for (int i = 0; args != null && i < args.length; i++) {
                Object a = args[i];
                if (a == null) s.bindNull(i + 1);
                else if (a instanceof Long || a instanceof Integer) s.bindLong(i + 1, ((Number) a).longValue());
                else if (a instanceof Double) s.bindDouble(i + 1, (Double) a);
                else s.bindText(i + 1, a.toString());
            }
            List<JSONObject> out = new ArrayList<>();
            while (s.step()) {
                if (cols.length == 0) continue;
                JSONObject o = new JSONObject();
                for (int i = 0; i < cols.length; i++) {
                    String c = cols[i];
                    if (s.isNull(i)) o.put(c, JSONObject.NULL);
                    else if (c.startsWith("#")) o.put(c.substring(1), s.getDouble(i));
                    else if (c.startsWith("%")) o.put(c.substring(1), s.getLong(i));
                    else o.put(c, s.getText(i));
                }
                out.add(o);
            }
            return out;
        } finally { s.close(); }
    }

    /* ---------------------------------------------------------------- API */

    public static Bundle handle(Context ctx, String method, Bundle x, String caller) {
        Bundle out = new Bundle();
        JSONObject r;
        try {
            if (caller == null) throw new IllegalArgumentException("only family apps can use Core's Mind");
            JSONObject in = new JSONObject(x == null || x.getString("v") == null ? "{}" : x.getString("v"));
            synchronized (Mind.class) {
                db(ctx);
                switch (method) {
                    case "mind.put": r = put(in, caller); break;
                    case "mind.query": r = query(in); break;
                    case "mind.outcome": r = outcome(ctx, in, caller); break;
                    case "mind.trust": r = trust(in.optInt("limit", 20)); break;
                    case "mind.stats": r = stats(); break;
                    case "mind.restore": if (!"core".equals(caller)) throw new IllegalArgumentException("only Core restores"); r = restore(in.optString("id", "")); break;
                    default: throw new IllegalArgumentException("unknown Mind method " + method);
                }
            }
        } catch (Throwable e) {
            r = new JSONObject();
            try { r.put("ok", false).put("why", e.getMessage() == null ? e.toString() : e.getMessage()); } catch (Throwable ignored) { }
        }
        out.putString("v", r.toString());
        return out;
    }

    /** Core's own write (the consolidator, Core's pages): same rules, caller "core". */
    public static JSONObject coreCall(Context ctx, String method, JSONObject in) {
        Bundle x = new Bundle(); x.putString("v", in.toString());
        try { return new JSONObject(handle(ctx, method, x, "core").getString("v")); } catch (Throwable e) { return new JSONObject(); }
    }

    static JSONObject put(JSONObject in, String caller) throws Exception {
        String kind = in.optString("kind", "card");
        if (!kind.matches("doc|card|skill|ctx")) throw new IllegalArgumentException("kind must be doc, card, skill or ctx");
        String title = clip(in.optString("title", ""), 300), url = clip(in.optString("url", ""), 2000);
        String body = in.optString("doc".equals(kind) ? "text" : "body", "");
        if (body.length() > MAX_TEXT) body = body.substring(0, MAX_TEXT);
        if (body.trim().isEmpty()) throw new IllegalArgumentException("nothing to store");
        if (!"doc".equals(kind) && body.length() > MAX_FIELD) body = body.substring(0, MAX_FIELD);
        Kernel.Trust asked = Kernel.Trust.of(in.optString("trust", "UNVERIFIED"));
        /* a writer may say where it came from (SOURCE at most); only Core's evidence raises it further */
        Kernel.Trust trust = asked.ordinal() > Kernel.Trust.SOURCE.ordinal() && !"core".equals(caller) ? Kernel.Trust.SOURCE : asked;
        List<String> toks = Kernel.Text.tokens(title + " " + body);
        String hash = sha256(String.join(" ", toks));
        long sim = Kernel.Text.simhash(toks);
        JSONObject res = new JSONObject().put("ok", true);
        /* exact copy (same tokens): the same record */
        List<JSONObject> same = run("SELECT id FROM doc WHERE kind=? AND hash=?", new Object[] { kind, hash }, "id");
        if (!same.isEmpty()) return res.put("id", same.get(0).getString("id")).put("dup", "exact");
        /* near copy: SimHash within 3 bits among the closest full-text hits */
        String near = nearCopy(kind, toks, sim);
        if (near != null) return res.put("id", near).put("dup", "near");
        String id = in.optString("id", "");
        if (id.isEmpty() || id.length() > 64) id = kind.charAt(0) + "-" + UUID.randomUUID().toString().substring(0, 13);
        long at = System.currentTimeMillis();
        run("INSERT OR REPLACE INTO doc (id, kind, url, title, body, trust, app, hash, sim, at) VALUES (?,?,?,?,?,?,?,?,?,?)",
            new Object[] { id, kind, url, title, "doc".equals(kind) ? clip(body, 600) : body, trust.name(), caller, hash, sim, at });
        run("DELETE FROM text_fts WHERE doc=?", new Object[] { id });
        int chunks = 0;
        if ("doc".equals(kind)) {
            for (String part : split(body, CHUNK)) { run("INSERT INTO text_fts (title, text, doc, kind) VALUES (?,?,?,?)", new Object[] { title, part, id, kind }); chunks++; }
        } else run("INSERT INTO text_fts (title, text, doc, kind) VALUES (?,?,?,?)", new Object[] { title, body, id, kind });
        ledger("knowledge.put", caller, kind + ":" + id, trust.name(), clip(title, 200));
        writes++;
        queueMirror();
        return res.put("id", id).put("chunks", chunks).put("trust", trust.name());
    }

    private static String nearCopy(String kind, List<String> toks, long sim) throws Exception {
        String q = ftsQuery(toks, 12);
        if (q.isEmpty()) return null;
        for (JSONObject h : run("SELECT d.id, d.sim FROM text_fts f JOIN doc d ON d.id=f.doc WHERE text_fts MATCH ? AND d.kind=? ORDER BY bm25(text_fts) LIMIT 5",
                new Object[] { q, kind }, "id", "%sim")) {
            if (Kernel.Text.hamming(h.getLong("sim"), sim) <= 3) return h.getString("id");
        }
        return null;
    }

    /**
     * Full-text search with FTS5's BM25, then a second rank: the record's trust and how often its use succeeded (the
     * Learning Kernel's arm for that record). The answer says why each hit ranks where it does.
     */
    static JSONObject query(JSONObject in) throws Exception {
        List<String> toks = Kernel.Text.tokens(in.optString("q", ""));
        int limit = Math.max(1, Math.min(MAX_LIMIT, in.optInt("limit", 10)));
        JSONArray kinds = in.optJSONArray("kinds");
        String q = ftsQuery(toks, 24);
        JSONArray hits = new JSONArray();
        if (q.isEmpty()) return new JSONObject().put("ok", true).put("hits", hits);
        List<JSONObject> rows = run("SELECT d.id, d.kind, d.title, f.text, d.trust, d.url, -bm25(text_fts, 3.0, 1.0) AS s FROM text_fts f JOIN doc d ON d.id=f.doc"
            + " WHERE text_fts MATCH ? ORDER BY bm25(text_fts, 3.0, 1.0) LIMIT ?", new Object[] { q, (long) limit * 4 },
            "id", "kind", "title", "text", "trust", "url", "#bm25");
        List<JSONObject> scored = new ArrayList<>();
        java.util.Set<String> seen = new java.util.HashSet<>();
        for (JSONObject h : rows) {
            if (kinds != null && !contains(kinds, h.getString("kind"))) continue;
            if (!seen.add(h.getString("id") + "|" + h.getString("text").hashCode())) continue;
            Kernel.Trust t = Kernel.Trust.of(h.getString("trust"));
            double tw = 1 + 0.15 * t.ordinal();
            double use = armMean("use:" + h.getString("id"));
            double score = h.getDouble("bm25") * tw * (0.5 + use);
            h.put("score", round(score)).put("why", "bm25 " + round(h.getDouble("bm25")) + " · trust " + t.name() + " · use " + round(use));
            h.remove("bm25");
            h.put("text", clip(h.getString("text"), 1200));
            scored.add(h);
        }
        /* learned cards (indexed from learned.c): trust from their tier, verified on the phone or not */
        if (kinds == null || contains(kinds, "learned")) {
            for (JSONObject h : run("SELECT doc, kind, title, text, -bm25(text_fts, 3.0, 1.0) FROM text_fts WHERE text_fts MATCH ? AND kind='learned'"
                    + " ORDER BY bm25(text_fts, 3.0, 1.0) LIMIT ?", new Object[] { q, (long) limit * 2 }, "doc", "kind", "title", "text", "#bm25")) {
                String key = h.getString("doc").substring("learned:".length());
                List<JSONObject> row = run("SELECT v FROM kv WHERE ns='learned.c' AND k=?", new Object[] { key }, "v");
                String tier = ""; try { tier = new JSONObject(row.get(0).getString("v")).optString("tier", ""); } catch (Throwable ignored) { }
                String tr = "verified".equals(tier) ? "VERIFIED" : "UNVERIFIED";
                double use = armMean("use:" + key);
                h.put("id", key).put("trust", tr).put("url", "").put("score", round(h.getDouble("bm25") * (1 + 0.15 * Kernel.Trust.of(tr).ordinal()) * (0.5 + use)))
                    .put("why", "bm25 " + round(h.getDouble("bm25")) + " · learned · " + (tier.isEmpty() ? "not reviewed" : tier));
                h.remove("bm25"); h.remove("doc");
                h.put("text", clip(h.getString("text"), 1200));
                scored.add(h);
            }
        }
        /* the fix library's own index: proven fixes and lessons answer the same query */
        if (kinds == null || contains(kinds, "fix") || contains(kinds, "lesson")) {
            String lq = Library.ftsMatch(toks);
            if (!lq.isEmpty()) for (JSONObject h : run("SELECT c.id, c.kind, f.sig, f.etext, c.count, -bm25(lib_fts, 3.0, 2.0, 1.0, 1.0) FROM lib_fts f JOIN lib_cards c ON c.n=f.rowid"
                    + " WHERE lib_fts MATCH ? ORDER BY bm25(lib_fts, 3.0, 2.0, 1.0, 1.0) LIMIT ?", new Object[] { lq, (long) limit * 2 }, "id", "kind", "title", "text", "%count", "#bm25")) {
                if (kinds != null && !contains(kinds, h.getString("kind"))) continue;
                double use = armMean("use:" + h.getString("id"));
                /* a fix in the library is proven by the generator or a run: VERIFIED; a lesson is what failed: OBSERVED */
                String tr = "fix".equals(h.getString("kind")) ? "VERIFIED" : "OBSERVED";
                double score = h.getDouble("bm25") * (1 + 0.15 * Kernel.Trust.of(tr).ordinal()) * (0.5 + use) * (1 + 0.05 * Math.log(1 + h.getLong("count")));
                h.put("trust", tr).put("url", "").put("score", round(score)).put("why", "bm25 " + round(h.getDouble("bm25")) + " · " + h.getString("kind") + " · seen " + h.getLong("count") + "x");
                h.remove("bm25"); h.remove("count");
                h.put("text", clip(h.getString("text"), 1200));
                scored.add(h);
            }
        }
        scored.sort((a, b) -> Double.compare(b.optDouble("score"), a.optDouble("score")));
        for (int i = 0; i < Math.min(limit, scored.size()); i++) hits.put(scored.get(i));
        return new JSONObject().put("ok", true).put("hits", hits);
    }

    /**
     * A learner's result. Updates the arm (action, context), and when the outcome names a record (card) and carries evidence,
     * moves that record's trust: reward 1 with evidence = verify-pass, reward 0 with evidence = verify-fail. Another app
     * confirming a record it did not write = confirm. Every trust move is a ledger record. Logged on evr.outcome for the others.
     */
    static JSONObject outcome(Context ctx, JSONObject in, String caller) throws Exception {
        String learner = in.optString("learner", caller), action = clip(in.optString("action", ""), 120), c = clip(in.optString("ctx", ""), 64);
        if (!learner.equals(caller) && !"core".equals(caller)) throw new IllegalArgumentException("a learner reports only its own outcomes");
        if (action.isEmpty()) throw new IllegalArgumentException("action is required");
        double reward = Math.max(0, Math.min(1, in.optDouble("reward", -1)));
        if (in.optDouble("reward", -1) < 0) throw new IllegalArgumentException("reward 0..1 is required");
        String evidence = clip(in.optString("evidence", ""), 200), card = clip(in.optString("card", ""), 64);
        long at = System.currentTimeMillis();
        run("INSERT INTO outcome (learner, action, ctx, reward, evidence, card, at) VALUES (?,?,?,?,?,?,?)",
            new Object[] { learner, action, c, reward, evidence, card, at });
        double mean = updateArm(learner + ":" + action + "|" + c, reward);
        JSONObject res = new JSONObject().put("ok", true).put("mean", round(mean));
        if (!card.isEmpty()) {
            updateArm("use:" + card, reward);
            List<JSONObject> rec = run("SELECT trust, app FROM doc WHERE id=?", new Object[] { card }, "trust", "app");
            if (!rec.isEmpty()) {
                Kernel.Trust was = Kernel.Trust.of(rec.get(0).getString("trust")), now = was;
                if (!evidence.isEmpty() && reward >= 0.999) now = was.after("verify-pass");
                else if (!evidence.isEmpty() && reward <= 0.001) now = was.after("verify-fail");
                else if (reward >= 0.5 && !rec.get(0).getString("app").equals(learner)) now = was.after("confirm");
                if (now != was) {
                    run("UPDATE doc SET trust=? WHERE id=?", new Object[] { now.name(), card });
                    ledger("trust.move", learner, card, was.name() + "->" + now.name(), clip(action + " " + evidence, 300));
                }
                run("UPDATE doc SET hits=hits+1 WHERE id=?", new Object[] { card });
                res.put("trust", now.name());
            }
        }
        try {
            JSONObject ev = new JSONObject().put("learner", learner).put("action", action).put("reward", reward);
            if (!c.isEmpty()) ev.put("ctx", c);
            if (!evidence.isEmpty()) ev.put("evidence", evidence);
            if (!card.isEmpty()) ev.put("card", card);
            Bundle b = new Bundle(); b.putString("v", ev.toString());
            FamilyDataProvider.handle(ctx, "log", "port.evr.outcome", b);
        } catch (Throwable ignored) { }
        queueMirror();
        return res;
    }

    private static double armMean(String key) throws Exception {
        List<JSONObject> a = run("SELECT alpha, beta FROM arm WHERE key=?", new Object[] { key }, "#a", "#b");
        if (a.isEmpty()) return 0.5;
        return a.get(0).getDouble("a") / (a.get(0).getDouble("a") + a.get(0).getDouble("b"));
    }

    private static double updateArm(String key, double reward) throws Exception {
        List<JSONObject> a = run("SELECT alpha, beta, n FROM arm WHERE key=?", new Object[] { key }, "#a", "#b", "#n");
        Kernel.Arm arm = a.isEmpty() ? new Kernel.Arm(LAMBDA) : new Kernel.Arm(a.get(0).getDouble("a"), a.get(0).getDouble("b"), LAMBDA);
        arm.update(reward);
        long n = a.isEmpty() ? 1 : (long) a.get(0).getDouble("n") + 1;
        run("INSERT OR REPLACE INTO arm (key, alpha, beta, n, at) VALUES (?,?,?,?,?)", new Object[] { key, arm.alpha, arm.beta, n, System.currentTimeMillis() });
        return arm.mean();
    }

    /* ---------------------------------------------------------------- Trust Ledger */

    /** One evidence record, chained to the previous one. Never edited or deleted: a correction is a new record. */
    static void ledger(String event, String actor, String subject, String decision, String reason) throws Exception {
        List<JSONObject> last = run("SELECT digest FROM trust ORDER BY seq DESC LIMIT 1", null, "d");
        String prev = last.isEmpty() ? "" : last.get(0).getString("d");
        String id = UUID.randomUUID().toString();
        long at = System.currentTimeMillis();
        String digest = sha256(canonical(id, at, event, actor, subject, decision, reason, prev));
        run("INSERT INTO trust (id, at, event, actor, subject, decision, reason, prev, digest) VALUES (?,?,?,?,?,?,?,?,?)",
            new Object[] { id, at, clip(event, 64), clip(actor, 32), clip(subject, 200), clip(decision, 64), clip(reason, 400), prev, digest });
    }

    static String canonical(String id, long at, String event, String actor, String subject, String decision, String reason, String prev) {
        return new JSONArray().put(1).put(id).put(at).put(event).put(actor).put(subject).put(decision).put(reason).put(prev).toString();
    }

    static JSONObject verify() throws Exception {
        String prev = ""; int checked = 0; boolean ok = true; String failed = "";
        for (JSONObject r : run("SELECT id, at, event, actor, subject, decision, reason, prev, digest FROM trust ORDER BY seq",
                null, "id", "at", "event", "actor", "subject", "decision", "reason", "prev", "digest")) {
            String want = sha256(canonical(r.getString("id"), Long.parseLong(r.getString("at")), r.getString("event"), r.getString("actor"),
                r.getString("subject"), r.getString("decision"), r.getString("reason"), r.getString("prev")));
            if (!prev.equals(r.getString("prev")) || !want.equals(r.getString("digest"))) { ok = false; failed = r.getString("id"); break; }
            prev = r.getString("digest"); checked++;
        }
        return new JSONObject().put("ok", ok).put("checked", checked).put("head", prev).put("failed", failed);
    }

    static JSONObject trust(int limit) throws Exception {
        JSONArray recent = new JSONArray();
        for (JSONObject r : run("SELECT at, event, actor, subject, decision, reason, digest FROM trust ORDER BY seq DESC LIMIT ?",
                new Object[] { (long) Math.max(1, Math.min(100, limit)) }, "at", "event", "actor", "subject", "decision", "reason", "digest")) recent.put(r);
        return new JSONObject().put("ok", true).put("verify", verify()).put("recent", recent);
    }

    static JSONObject stats() throws Exception {
        return new JSONObject().put("ok", true)
            .put("docs", count("SELECT COUNT(*) FROM doc WHERE kind='doc'"))
            .put("cards", count("SELECT COUNT(*) FROM doc WHERE kind<>'doc'"))
            .put("passages", count("SELECT COUNT(*) FROM text_fts"))
            .put("outcomes", count("SELECT COUNT(*) FROM outcome"))
            .put("fixes", count("SELECT COUNT(*) FROM lib_cards WHERE kind='fix'"))
            .put("lessons", count("SELECT COUNT(*) FROM lib_cards WHERE kind='lesson'"))
            .put("learned", count("SELECT COUNT(*) FROM kv WHERE ns='learned.c'"))
            .put("trust", count("SELECT COUNT(*) FROM trust"))
            .put("mirror", Mirror.version());
    }

    private static long count(String sql) throws Exception { return (long) run(sql, null, "#c").get(0).getDouble("c"); }

    /* ---------------------------------------------------------------- the mirror's content */

    /** Something in the one library changed outside the Mind's own methods (LibStore): the mirror follows. */
    public static void changed() { queueMirror(); }

    /** Rebuild the mirror at most every 300 ms: many writes in a burst become one new version. */
    static void queueMirror() {
        if (mirrorQueued) return;
        mirrorQueued = true;
        LATER.schedule(() -> {
            mirrorQueued = false;
            try { refreshMirror(); } catch (Throwable ignored) { }
        }, 300, TimeUnit.MILLISECONDS);
    }

    /**
     * The hot knowledge every app sees, section by section, all in one shape where it is knowledge ({id, kind, title, body, trust,
     * ...}): the Mind's cards, skills and context; the library's proven fixes and lessons; the learned cards; recent sources; the
     * learners' arms; the Trust Ledger's head; the Caretaker's plan. Everything else stays one query away (mind.query).
     */
    public static void refreshMirror() throws Exception {
        if (app == null) return;
        java.util.Map<String, String> sec = new java.util.HashMap<>();
        JSONObject head;
        long records;
        synchronized (Mind.class) {
            db(app);
            sec.put("cards", rows("SELECT id, kind, title, body, trust, app, hits FROM doc WHERE kind IN ('card','skill','ctx')"
                + " ORDER BY CASE trust WHEN 'VERIFIED' THEN 4 WHEN 'OBSERVED' THEN 3 WHEN 'SOURCE' THEN 2 WHEN 'INFERRED' THEN 1 ELSE 0 END DESC,"
                + " hits DESC, at DESC LIMIT 400", "id", "kind", "title", "body", "trust", "app", "hits").toString());
            sec.put("fixes", library("fix", 600, "VERIFIED"));
            sec.put("lessons", library("lesson", 200, "OBSERVED"));
            JSONArray learned = new JSONArray();
            for (JSONObject r : run("SELECT k, v FROM kv WHERE ns='learned.c' ORDER BY t DESC LIMIT 1200", null, "k", "v")) {
                if (learned.length() >= 800 || r.isNull("v")) continue;
                JSONObject c; try { c = new JSONObject(r.getString("v")); } catch (Throwable e) { continue; }
                if (c.optBoolean("deleted", false)) continue;
                learned.put(new JSONObject().put("id", r.getString("k")).put("kind", "learned").put("title", clip(c.optString("title", ""), 200))
                    .put("body", clip((c.optString("intent", "") + "\n" + c.optString("method", "")).trim(), 600))
                    .put("trust", "verified".equals(c.optString("tier", "")) ? "VERIFIED" : "UNVERIFIED").put("app", c.optString("from", "")));
            }
            sec.put("learned", learned.toString());
            sec.put("docs", rows("SELECT id, title, url, trust, app FROM doc WHERE kind='doc' ORDER BY at DESC LIMIT 100", "id", "title", "url", "trust", "app").toString());
            JSONArray arms = new JSONArray();
            for (JSONObject a : run("SELECT key, alpha, beta, n FROM arm ORDER BY n DESC LIMIT 300", null, "key", "#a", "#b", "#n"))
                arms.put(new JSONObject().put("key", a.getString("key")).put("mean", round(a.getDouble("a") / (a.getDouble("a") + a.getDouble("b")))).put("n", (long) a.getDouble("n")));
            sec.put("arms", arms.toString());
            head = verify();
            records = count("SELECT COUNT(*) FROM trust");
            sec.put("trust", new JSONObject().put("records", records).put("head", head.getString("head")).put("ok", head.getBoolean("ok")).toString());
        }
        String care = app.getSharedPreferences(Caretaker.STORE, Context.MODE_PRIVATE).getString("last", "{}");
        sec.put("care", care);
        int v = Mirror.write(app, sec);
        FamilyDataProvider.publish(app, "tlm.mind", new JSONObject().put("version", v).put("at", System.currentTimeMillis())
            .put("bytes", Mirror.bytes()).put("sections", new JSONArray(java.util.Arrays.asList(Mirror.SECTIONS))).toString());
        FamilyDataProvider.publish(app, "tlm.trust", new JSONObject().put("records", records)
            .put("head", head.getString("head")).put("ok", head.getBoolean("ok")).put("at", System.currentTimeMillis()).toString());
    }

    /** The library's cards of one kind for the mirror: the most confirmed first, signature as title, error text and change as body. */
    private static String library(String kind, int limit, String trust) throws Exception {
        JSONArray a = new JSONArray();
        for (JSONObject r : run("SELECT c.id, c.lang, c.source, c.count, f.sig, f.etext, f.code FROM lib_cards c JOIN lib_fts f ON f.rowid=c.n"
                + " WHERE c.kind=? ORDER BY c.count DESC, c.at DESC LIMIT " + limit, new Object[] { kind }, "id", "lang", "source", "%count", "sig", "etext", "code")) {
            a.put(new JSONObject().put("id", r.getString("id")).put("kind", kind).put("title", clip(r.optString("sig", ""), 200))
                .put("body", clip(r.optString("etext", ""), 300) + ("".equals(r.optString("code", "")) ? "" : "\n" + ("fix".equals(kind) ? "Change: " : "Tried: ") + clip(r.optString("code", ""), 400)))
                .put("trust", trust).put("lang", r.getString("lang")).put("app", r.getString("source")).put("hits", r.getLong("count")));
        }
        return a.toString();
    }

    private static JSONArray rows(String sql, String... cols) throws Exception {
        JSONArray a = new JSONArray();
        for (JSONObject o : run(sql, null, cols)) a.put(o);
        return a;
    }

    /* ---------------------------------------------------------------- the Caretaker's upkeep (called by Caretaker) */

    static final long DAY = 24L * 60 * 60 * 1000;
    private static int writes;

    /** What upkeep would find right now: how much there is to do, for the Caretaker's scores. */
    static synchronized JSONObject careLook(Context c) throws Exception {
        db(c);
        long now = System.currentTimeMillis();
        long pages = count("PRAGMA page_count"), free = count("PRAGMA freelist_count");
        return new JSONObject()
            .put("oldOutcomes", count("SELECT COUNT(*) FROM outcome WHERE at < " + (now - 30 * DAY)))
            .put("freeShare", pages == 0 ? 0 : (double) free / pages)
            .put("writes", writes)
            .put("cards", count("SELECT COUNT(*) FROM doc WHERE kind<>'doc'"))
            .put("failing", failing().size())
            .put("oldRetired", count("SELECT COUNT(*) FROM retired WHERE at < " + (now - 90 * DAY)));
    }

    /** Outcomes older than 30 days: their effect already lives in the arms, so the rows go. */
    static synchronized int careRollup(Context c) throws Exception {
        db(c);
        long cut = System.currentTimeMillis() - 30 * DAY;
        int n = (int) count("SELECT COUNT(*) FROM outcome WHERE at < " + cut);
        run("DELETE FROM outcome WHERE at < ?", new Object[] { cut });
        return n;
    }

    /** FTS5 merges its index segments; the write-ahead log is folded back into the database. */
    static synchronized void careOptimize(Context c) throws Exception {
        db(c);
        exec("INSERT INTO text_fts(text_fts) VALUES('optimize')");
        exec("PRAGMA wal_checkpoint(TRUNCATE)");
        writes = 0;
    }

    /** The database gives back the pages it no longer uses. */
    static synchronized void careVacuum(Context c) throws Exception { db(c); exec("VACUUM"); }

    /**
     * Near-duplicate cards (SimHash within 3 bits, same kind): the stronger one stays (higher trust, then more uses), takes the
     * other's use count, and the other is retired, not deleted: it stays in "retired" for 90 days and can be restored.
     */
    static synchronized int careMerge(Context c) throws Exception {
        db(c);
        List<JSONObject> rows = run("SELECT id, kind, sim, trust, hits FROM doc WHERE kind<>'doc' ORDER BY at DESC LIMIT 3000", null, "id", "kind", "%sim", "trust", "%hits");
        java.util.Set<String> gone = new java.util.HashSet<>();
        int merged = 0;
        for (int i = 0; i < rows.size(); i++) {
            JSONObject a = rows.get(i);
            if (gone.contains(a.getString("id"))) continue;
            for (int j = i + 1; j < rows.size(); j++) {
                JSONObject b = rows.get(j);
                if (gone.contains(b.getString("id")) || !a.getString("kind").equals(b.getString("kind"))) continue;
                if (Kernel.Text.hamming(a.getLong("sim"), b.getLong("sim")) > 3) continue;
                int ta = Kernel.Trust.of(a.getString("trust")).ordinal(), tb = Kernel.Trust.of(b.getString("trust")).ordinal();
                boolean keepA = ta > tb || (ta == tb && a.getLong("hits") >= b.getLong("hits"));
                JSONObject keep = keepA ? a : b, drop = keepA ? b : a;
                run("UPDATE doc SET hits = hits + ? WHERE id=?", new Object[] { drop.getLong("hits"), keep.getString("id") });
                retire(drop.getString("id"), "near duplicate of " + keep.getString("id"));
                gone.add(drop.getString("id")); merged++;
                if (drop == a) break;
            }
        }
        if (merged > 0) queueMirror();
        return merged;
    }

    /** Cards whose use kept failing (5 or more uses, success under 20%): retired, restorable, with the reason. */
    static synchronized int careRetireFailing(Context c) throws Exception {
        db(c);
        int n = 0;
        for (String id : failing()) { retire(id, "kept failing when used"); n++; }
        if (n > 0) queueMirror();
        return n;
    }

    /** Retired records older than 90 days leave for good. */
    static synchronized int carePurgeRetired(Context c) throws Exception {
        db(c);
        long cut = System.currentTimeMillis() - 90 * DAY;
        int n = (int) count("SELECT COUNT(*) FROM retired WHERE at < " + cut);
        run("DELETE FROM retired WHERE at < ?", new Object[] { cut });
        return n;
    }

    private static List<String> failing() throws Exception {
        List<String> out = new ArrayList<>();
        for (JSONObject a : run("SELECT key, alpha, beta, n FROM arm WHERE key LIKE 'use:%' AND n >= 5", null, "key", "#a", "#b", "#n"))
            if (a.getDouble("a") / (a.getDouble("a") + a.getDouble("b")) < 0.2) {
                String id = a.getString("key").substring(4);
                if (!run("SELECT id FROM doc WHERE id=?", new Object[] { id }, "id").isEmpty()) out.add(id);
            }
        return out;
    }

    private static void retire(String id, String reason) throws Exception {
        List<JSONObject> r = run("SELECT id, kind, url, title, body, trust, app, hash, sim, hits, at FROM doc WHERE id=?", new Object[] { id },
            "id", "kind", "url", "title", "body", "trust", "app", "hash", "%sim", "%hits", "%at");
        if (r.isEmpty()) return;
        JSONArray parts = new JSONArray();
        for (JSONObject p : run("SELECT title, text FROM text_fts WHERE doc=?", new Object[] { id }, "title", "text")) parts.put(p);
        r.get(0).put("parts", parts);
        run("INSERT OR REPLACE INTO retired (id, kind, row, reason, at) VALUES (?,?,?,?,?)",
            new Object[] { id, r.get(0).getString("kind"), r.get(0).toString(), reason, System.currentTimeMillis() });
        run("DELETE FROM text_fts WHERE doc=?", new Object[] { id });
        run("DELETE FROM doc WHERE id=?", new Object[] { id });
        ledger("care.retire", "core", id, "retired", reason);
    }

    /** Brings a retired record back, whole (Core's page: Caretaker > Retired > Restore). */
    static JSONObject restore(String id) throws Exception {
        List<JSONObject> r = run("SELECT row FROM retired WHERE id=?", new Object[] { id }, "row");
        if (r.isEmpty()) throw new IllegalArgumentException("nothing retired with id " + id);
        JSONObject o = new JSONObject(r.get(0).getString("row"));
        run("INSERT OR REPLACE INTO doc (id, kind, url, title, body, trust, app, hash, sim, hits, at) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            new Object[] { o.getString("id"), o.getString("kind"), o.optString("url", ""), o.optString("title", ""), o.optString("body", ""),
                o.getString("trust"), o.getString("app"), o.getString("hash"), o.getLong("sim"), o.getLong("hits"), o.getLong("at") });
        JSONArray parts = o.optJSONArray("parts");
        for (int i = 0; parts != null && i < parts.length(); i++)
            run("INSERT INTO text_fts (title, text, doc, kind) VALUES (?,?,?,?)", new Object[] { parts.getJSONObject(i).optString("title", ""), parts.getJSONObject(i).optString("text", ""), id, o.getString("kind") });
        run("DELETE FROM retired WHERE id=?", new Object[] { id });
        ledger("care.restore", "core", id, "restored", "by the owner");
        queueMirror();
        return new JSONObject().put("ok", true).put("id", id);
    }

    /** The retired list for Core's page (newest first). */
    static synchronized JSONArray retiredList(Context c, int limit) throws Exception {
        db(c);
        JSONArray a = new JSONArray();
        for (JSONObject o : run("SELECT id, kind, reason, at, row FROM retired ORDER BY at DESC LIMIT ?", new Object[] { (long) Math.max(1, Math.min(100, limit)) }, "id", "kind", "reason", "%at", "row")) {
            JSONObject row = new JSONObject(o.getString("row"));
            a.put(new JSONObject().put("id", o.getString("id")).put("kind", o.getString("kind")).put("reason", o.getString("reason"))
                .put("at", o.getLong("at")).put("title", row.optString("title", "")));
        }
        return a;
    }

    /* ---------------------------------------------------------------- helpers */

    /** An FTS5 query from tokens: each token quoted (no operator injection), OR-joined, at most max of them. */
    static String ftsQuery(List<String> toks, int max) {
        StringBuilder b = new StringBuilder();
        java.util.Set<String> used = new java.util.LinkedHashSet<>();
        for (String t : toks) if (t.length() > 1 && used.size() < max) used.add(t);
        for (String t : used) { if (b.length() > 0) b.append(" OR "); b.append('"').append(t.replace("\"", "")).append('"'); }
        return b.toString();
    }

    static List<String> split(String s, int size) {
        List<String> out = new ArrayList<>();
        int i = 0;
        while (i < s.length()) {
            int end = Math.min(s.length(), i + size);
            if (end < s.length()) { int dot = s.lastIndexOf(". ", end); if (dot > i + size / 2) end = dot + 1; }
            String p = s.substring(i, end).trim();
            if (!p.isEmpty()) out.add(p);
            i = end;
        }
        return out;
    }

    private static boolean contains(JSONArray a, String s) { for (int i = 0; i < a.length(); i++) if (s.equals(a.optString(i))) return true; return false; }
    static String clip(String s, int n) { return s == null ? "" : s.length() <= n ? s : s.substring(0, n); }
    static double round(double d) { return Math.round(d * 1000) / 1000.0; }

    static String sha256(String s) {
        try {
            byte[] h = MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8));
            StringBuilder b = new StringBuilder(64);
            for (byte x : h) b.append(String.format(Locale.ROOT, "%02x", x & 0xff));
            return b.toString();
        } catch (Exception e) { throw new IllegalStateException("SHA-256 unavailable", e); }
    }
}
