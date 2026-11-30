package com.meridian.core.mind;

import android.content.Context;
import android.os.Bundle;

import androidx.sqlite.SQLiteConnection;
import androidx.sqlite.SQLiteStatement;
import androidx.sqlite.driver.bundled.BundledSQLiteDriver;

import com.meridian.core.data.FamilyDataProvider;
import com.meridian.core.data.LibCards;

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
 *   mind.stats   -                                            -> {ok, docs, passages, cards, outcomes, trust, episodes, mirror}
 *   mind.episode {slot, prompt, reply, model?, teacher?, reward?, evidence?} -> {ok, id, trust, dup?}   one piece of work
 *                {id, reward, evidence}                                     -> {ok, id, trust}         its result, later
 *   mind.episodes {q, slot?, minTrust?, limit?} the most similar work, verified first; or {since?, slot?, minReward?,
 *                minTrust?, limit?} in stored order for the training export -> {ok, rows, next?, more?}   (Episodes.java)
 * A refusal is {ok:false, why}. Writers must be family apps (Android names the caller); the trust label a writer asks for is
 * capped at SOURCE: only Core's own evidence (outcomes, cross-app confirmation) raises a record to OBSERVED or VERIFIED.
 */
public final class Mind {
    private Mind() { }

    /* no caps on what is stored (Constitution C7): CHUNK is the size of one searchable passage, PAGE the most hits one answer
       carries (more come with offset), both shapes, not limits */
    static final int CHUNK = 1200, MAX_LIMIT = 50, PAGE_CHARS = 300000;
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
        /* Constitution C8 and the Knowledge Immune System: where a record's trust was earned, and records kept out of advice */
        try { exec("ALTER TABLE doc ADD COLUMN env TEXT NOT NULL DEFAULT ''"); } catch (Throwable alreadyThere) { }
        try { exec("ALTER TABLE doc ADD COLUMN quarantine TEXT NOT NULL DEFAULT ''"); } catch (Throwable alreadyThere) { }
        /* the Proof Engine (Constitution C4): every consequential action's eight parts, the decision and the verification */
        exec("CREATE TABLE IF NOT EXISTS proof (id TEXT PRIMARY KEY, at INTEGER NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, json TEXT NOT NULL,"
            + " missing TEXT NOT NULL, decision TEXT NOT NULL, verified INTEGER NOT NULL DEFAULT -1, result TEXT NOT NULL DEFAULT '', env TEXT NOT NULL)");
        /* the Trust Ledger: append-only, each record chained to the one before by SHA-256 */
        exec("CREATE TABLE IF NOT EXISTS trust (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, at INTEGER NOT NULL,"
            + " event TEXT NOT NULL, actor TEXT NOT NULL, subject TEXT NOT NULL, decision TEXT NOT NULL, reason TEXT NOT NULL,"
            + " prev TEXT NOT NULL, digest TEXT NOT NULL UNIQUE)");
        /* 3.0.00 episodes (Episodes.java): every app's work with its result and evidence, one store for examples and training */
        exec("CREATE TABLE IF NOT EXISTS episode (n INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, app TEXT NOT NULL, slot TEXT NOT NULL, model TEXT NOT NULL,"
            + " teacher TEXT NOT NULL, prompt TEXT NOT NULL, reply TEXT NOT NULL, reward REAL NOT NULL, evidence TEXT NOT NULL, trust TEXT NOT NULL,"
            + " env TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL UNIQUE, at INTEGER NOT NULL)");
        exec("CREATE INDEX IF NOT EXISTS episode_slot ON episode (slot, n)");
        exec("CREATE VIRTUAL TABLE IF NOT EXISTS episode_fts USING fts5(prompt, slot UNINDEXED, id UNINDEXED, tokenize='unicode61 remove_diacritics 2')");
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
            String raw = x == null || x.getString("v") == null ? "{}" : x.getString("v");
            JSONObject in = new JSONObject(raw);
            /* Survival Mode: an app's write waits while Core recovers, and only small writes pass while storage is critical */
            if (!"core".equals(caller) && method.matches("mind\\.(put|outcome|proof|verify|episode)") && !Kernel.Health.writeAllowed(Health.current(), raw.length()))
                throw new IllegalStateException("Survival Mode " + Health.current().name() + ": Core is not taking this write now; it stays with the app and can be sent again");
            synchronized (Mind.class) {
                db(ctx);
                switch (method) {
                    case "mind.put": r = put(in, caller); break;
                    case "mind.query": r = query(in); break;
                    case "mind.outcome": r = outcome(ctx, in, caller); break;
                    case "mind.episode": r = episode(ctx, in, caller); break;
                    case "mind.episodes": r = episodes(in); break;
                    case "mind.trust": r = trust(in.optInt("limit", 20)); break;
                    case "mind.stats": r = stats(); break;
                    case "mind.proof": r = proof(ctx, in, caller); break;
                    case "mind.verify": r = verifyProof(ctx, in, caller); break;
                    case "mind.restore": if (!"core".equals(caller)) throw new IllegalArgumentException("only Core restores"); r = restore(in.optString("id", "")); break;
                    case "mind.suite": r = suite(ctx, in, caller); break;
                    case "mind.reason": r = reason(ctx, in); break;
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
        /* 3.0.1.4 an app's own record under a stable id (CardRules): retire: true moves it to "retired" (restorable for
           90 days, the Caretaker's way); nothing is deleted (Constitution C3) */
        String own = "core".equals(caller) ? "" : clip(in.optString("id", ""), 64);
        if (in.optBoolean("retire", false)) {
            if (own.isEmpty()) throw new IllegalArgumentException("retire needs the id of the app's own record");
            List<JSONObject> ex = run("SELECT app, kind FROM doc WHERE id=?", new Object[] { own }, "app", "kind");
            if (ex.isEmpty()) return new JSONObject().put("ok", true).put("id", own).put("retired", false);
            if (CardRules.decide(caller, kind, ex.get(0).getString("app"), ex.get(0).getString("kind")) != CardRules.Act.UPDATE)
                throw new IllegalArgumentException("that id is not this app's " + kind);
            retire(own, clip("retired by its app (" + caller + "): " + in.optString("reason", "removed by the owner"), 300), caller);
            writes++;
            queueMirror();
            return new JSONObject().put("ok", true).put("id", own).put("retired", true);
        }
        String title = clip(in.optString("title", ""), 300), url = clip(in.optString("url", ""), 2000);
        String body = in.optString("doc".equals(kind) ? "text" : "body", "");
        if (body.trim().isEmpty()) throw new IllegalArgumentException("nothing to store");
        /* a document of any size comes in parts (Binder carries about 1 MB per call): part 1 creates it, later parts add to it */
        int part = in.optInt("part", 0);
        if ("doc".equals(kind) && part > 1) {
            String did = in.optString("id", "");
            if (run("SELECT id FROM doc WHERE id=? AND kind='doc' AND app=?", new Object[] { did, caller }, "id").isEmpty())
                throw new IllegalArgumentException("part " + part + " of a document that is not there (send part 1 first, with its id)");
            int chunks = 0;
            for (String piece : split(body, CHUNK)) { run("INSERT INTO text_fts (title, text, doc, kind) VALUES (?,?,?,?)", new Object[] { title, piece, did, kind }); chunks++; }
            writes++; queueMirror();
            return new JSONObject().put("ok", true).put("id", did).put("part", part).put("chunks", chunks);
        }
        Kernel.Trust asked = Kernel.Trust.of(in.optString("trust", "UNVERIFIED"));
        /* a writer may say where it came from (SOURCE at most); only Core's evidence raises it further */
        Kernel.Trust trust = asked.ordinal() > Kernel.Trust.SOURCE.ordinal() && !"core".equals(caller) ? Kernel.Trust.SOURCE : asked;
        List<String> toks = Kernel.Text.tokens(title + " " + body);
        String hash = sha256(String.join(" ", toks));
        long sim = Kernel.Text.simhash(toks);
        JSONObject res = new JSONObject().put("ok", true);
        /* 3.0.1.4 an app's put with an id: that id is the record (CardRules). Its own record changes in place, with no
           near-copy check (a status that changes by one word is still the same card); another app's id is refused. */
        if (!own.isEmpty() && !"doc".equals(kind)) {
            if (!CardRules.validId(own)) throw new IllegalArgumentException("an app's id is 3 to 64 lowercase letters, digits and dashes, starting with a letter");
            List<JSONObject> ex = run("SELECT app, kind, trust FROM doc WHERE id=?", new Object[] { own }, "app", "kind", "trust");
            CardRules.Act act = CardRules.decide(caller, kind, ex.isEmpty() ? null : ex.get(0).getString("app"), ex.isEmpty() ? null : ex.get(0).getString("kind"));
            if (act == CardRules.Act.REFUSE) return res.put("ok", false).put("why", "that id already belongs to another record");
            List<JSONObject> clash = run("SELECT id FROM doc WHERE kind=? AND hash=? AND id<>?", new Object[] { kind, hash, own }, "id");
            if (!clash.isEmpty()) return res.put("ok", false).put("why", "the same text is already stored as " + clash.get(0).getString("id"));
            long now = System.currentTimeMillis();
            String kept = act == CardRules.Act.UPDATE ? CardRules.keptTrust(ex.get(0).getString("trust"), trust.name()) : trust.name();
            if (act == CardRules.Act.UPDATE)
                run("UPDATE doc SET url=?, title=?, body=?, trust=?, hash=?, sim=?, at=? WHERE id=?", new Object[] { url, title, body, kept, hash, sim, now, own });
            else
                run("INSERT INTO doc (id, kind, url, title, body, trust, app, hash, sim, at) VALUES (?,?,?,?,?,?,?,?,?,?)", new Object[] { own, kind, url, title, body, kept, caller, hash, sim, now });
            run("DELETE FROM text_fts WHERE doc=?", new Object[] { own });
            run("INSERT INTO text_fts (title, text, doc, kind) VALUES (?,?,?,?)", new Object[] { title, body, own, kind });
            ledger(act == CardRules.Act.UPDATE ? "knowledge.update" : "knowledge.put", caller, kind + ":" + own, kept, clip(title, 200));
            writes++;
            queueMirror();
            return res.put("id", own).put("updated", act == CardRules.Act.UPDATE).put("trust", kept);
        }
        /* A library fix (url lib:<id>) updates only the row that already belongs to that library id.
           A reused id is left alone. Trust never falls from phone VERIFIED to a sandbox OBSERVED,
           and text outside this library's own block stays. */
        boolean libraryCard = "core".equals(caller) && url.startsWith("lib:") && !"doc".equals(kind);
        String libId = libraryCard ? url.substring("lib:".length()) : "";
        String requested = clip(in.optString("id", ""), 64);
        String insertId = null;
        if (libraryCard && !libId.isEmpty()) {
            JSONObject byUrl = libraryRow(kind, "lib:" + libId, "");
            JSONObject byReq = requested.isEmpty() ? null : libraryRow(kind, "", requested);
            JSONObject byLib = libId.equals(requested) ? byReq : libraryRow(kind, "", libId);
            String oid = LibCards.recoverTarget(libId, cell(byUrl, "id"), requested, cell(byReq, "url"), cell(byReq, "body"), cell(byLib, "url"), cell(byLib, "body"));
            JSONObject ours = rowNamed(oid, byUrl, byReq, byLib);
            if (ours != null) {
                String keptTrust = LibCards.keepTrust(cell(ours, "trust"), trust.name());
                String keptTitle = LibCards.keepTitle(cell(ours, "title"), title, libId);
                String keptBody = LibCards.mergeKnowledge(cell(ours, "body"), body);
                List<String> ktoks = Kernel.Text.tokens(keptTitle + " " + keptBody);
                String khash = sha256(String.join(" ", ktoks));
                long ksim = Kernel.Text.simhash(ktoks);
                String keptId = cell(ours, "id");
                run("UPDATE doc SET url=?, title=?, body=?, trust=?, app=?, hash=?, sim=?, at=? WHERE id=?",
                    new Object[] { url, keptTitle, keptBody, keptTrust, caller, khash, ksim, System.currentTimeMillis(), keptId });
                run("DELETE FROM text_fts WHERE doc=?", new Object[] { keptId });
                run("INSERT INTO text_fts (title, text, doc, kind) VALUES (?,?,?,?)", new Object[] { keptTitle, keptBody, keptId, kind });
                ledger("knowledge.put", caller, kind + ":" + keptId, keptTrust, clip(keptTitle, 200));
                writes++;
                queueMirror();
                return res.put("id", keptId).put("merged", true).put("trust", keptTrust);
            }
            boolean linkedOurs = byReq != null && LibCards.sameLibraryCard(cell(byReq, "url"), cell(byReq, "body"), libId);
            boolean libraryOurs = byLib != null && LibCards.sameLibraryCard(cell(byLib, "url"), cell(byLib, "body"), libId);
            insertId = LibCards.libraryTarget(libId, requested, byReq != null, linkedOurs, byLib != null, libraryOurs);
        }
        /* exact copy (same tokens): the same record. A library card adopts that copy only when it is already its own row. */
        List<JSONObject> same = run("SELECT id FROM doc WHERE kind=? AND hash=?", new Object[] { kind, hash }, "id");
        if (!same.isEmpty()) {
            String sid = same.get(0).getString("id");
            if (!libraryCard) return res.put("id", sid).put("dup", "exact").put("trust", trust.name());
            JSONObject meta = libraryRow(kind, "", sid);
            if (meta != null && LibCards.sameLibraryCard(cell(meta, "url"), cell(meta, "body"), libId)) {
                String keptTrust = LibCards.keepTrust(cell(meta, "trust"), trust.name());
                // Identity was confirmed from the Library block. Repair the
                // canonical URL even when this exact-duplicate path is reached
                // before the normal Library update path.
                run("UPDATE doc SET url=?, trust=?, app=?, at=? WHERE id=?",
                    new Object[] { url, keptTrust, caller, System.currentTimeMillis(), sid });
                ledger("knowledge.put", caller, kind + ":" + sid, keptTrust, clip(title, 200));
                writes++;
                queueMirror();
                return res.put("id", sid).put("dup", "exact").put("trust", keptTrust);
            }
        }
        /* near copy: SimHash within 3 bits among the closest full-text hits */
        /* the first part of a large document is only its beginning: a near-copy check on it would misjudge; exact copies still count */
        String near = part == 1 || libraryCard ? null : nearCopy(kind, toks, sim);
        if (near != null) return res.put("id", near).put("dup", "near");
        String id = insertId != null ? insertId : in.optString("id", "");
        if (id.isEmpty() || id.length() > 64) id = kind.charAt(0) + "-" + UUID.randomUUID().toString().substring(0, 13);
        if (libraryCard) {
            JSONObject taken = libraryRow(kind, "", id);
            if (taken != null && !LibCards.sameLibraryCard(cell(taken, "url"), cell(taken, "body"), libId))
                return res.put("ok", false).put("why", "that id already belongs to a different card");
        }
        long at = System.currentTimeMillis();
        run("INSERT OR REPLACE INTO doc (id, kind, url, title, body, trust, app, hash, sim, at) VALUES (?,?,?,?,?,?,?,?,?,?)",
            new Object[] { id, kind, url, title, "doc".equals(kind) ? clip(body, 600) : body, trust.name(), caller, hash, sim, at });
        run("DELETE FROM text_fts WHERE doc=?", new Object[] { id });
        int chunks = 0;
        if ("doc".equals(kind)) {
            for (String passage : split(body, CHUNK)) { run("INSERT INTO text_fts (title, text, doc, kind) VALUES (?,?,?,?)", new Object[] { title, passage, id, kind }); chunks++; }
        } else run("INSERT INTO text_fts (title, text, doc, kind) VALUES (?,?,?,?)", new Object[] { title, body, id, kind });
        ledger("knowledge.put", caller, kind + ":" + id, trust.name(), clip(title, 200));
        writes++;
        queueMirror();
        return res.put("id", id).put("chunks", chunks).put("trust", trust.name());
    }

    private static JSONObject rowNamed(String id, JSONObject... rows) {
        if (id == null || id.isEmpty()) return null;
        for (JSONObject r : rows) if (r != null && id.equals(cell(r, "id"))) return r;
        return null;
    }

    /** Trust stored on the knowledge card, or empty when that card is not there. */
    private static String docTrust(String id) throws Exception {
        if (id == null || id.isEmpty()) return "";
        List<JSONObject> rows = run("SELECT trust FROM doc WHERE id=? AND kind='card'", new Object[] { id }, "trust");
        return rows.isEmpty() ? "" : cell(rows.get(0), "trust");
    }

    /** One knowledge row, by its library url or by its id. Empty string when it is not there. */
    private static JSONObject libraryRow(String kind, String url, String id) throws Exception {
        List<JSONObject> rows;
        if (url != null && !url.isEmpty()) rows = run("SELECT id, url, title, body, trust FROM doc WHERE kind=? AND url=?", new Object[] { kind, url }, "id", "url", "title", "body", "trust");
        else rows = run("SELECT id, url, title, body, trust FROM doc WHERE id=? AND kind=?", new Object[] { id, kind }, "id", "url", "title", "body", "trust");
        return rows.isEmpty() ? null : rows.get(0);
    }

    private static String cell(JSONObject o, String k) {
        if (o == null || !o.has(k) || o.isNull(k)) return "";
        return o.optString(k, "");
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
        int offset = Math.max(0, in.optInt("offset", 0));
        boolean quarantined = in.optBoolean("quarantined", false);
        String here = envNow(app);
        List<JSONObject> rows = run("SELECT d.id, d.kind, d.title, f.text, d.trust, d.url, d.env, d.quarantine, -bm25(text_fts, 3.0, 1.0) AS s FROM text_fts f JOIN doc d ON d.id=f.doc"
            + " WHERE text_fts MATCH ? ORDER BY bm25(text_fts, 3.0, 1.0) LIMIT ? OFFSET ?", new Object[] { q, (long) limit * 4, (long) offset },
            "id", "kind", "title", "text", "trust", "url", "env", "quarantine", "#bm25");
        List<JSONObject> scored = new ArrayList<>();
        java.util.Set<String> seen = new java.util.HashSet<>();
        for (JSONObject h : rows) {
            if (kinds != null && !contains(kinds, h.getString("kind"))) continue;
            if (!seen.add(h.getString("id") + "|" + h.getString("text").hashCode())) continue;
            /* the Knowledge Immune System: quarantined records are not advice unless asked for */
            if (!quarantined && !h.optString("quarantine", "").isEmpty()) continue;
            Kernel.Trust stored = Kernel.Trust.of(h.getString("trust"));
            Kernel.Trust t = Kernel.Env.scoped(stored, h.optString("env", ""), here);
            String note = Kernel.Env.scopeNote(stored, h.optString("env", ""), here);
            double tw = 1 + 0.15 * t.ordinal();
            double use = armMean("use:" + h.getString("id"));
            double score = h.getDouble("bm25") * tw * (0.5 + use);
            h.put("trust", t.name()).put("stored", stored.name()).put("scope", note);
            h.put("score", round(score)).put("why", "bm25 " + round(h.getDouble("bm25")) + " · trust " + t.name() + (note.isEmpty() ? "" : " (" + note + ")") + " · use " + round(use));
            h.remove("env");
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
                String tr = CardRules.learnedTrust(tier);   /* 3.0.1.4: an app's own "verified" is SOURCE, never VERIFIED */
                double use = armMean("use:" + key);
                h.put("id", key).put("trust", tr).put("url", "").put("score", round(h.getDouble("bm25") * (1 + 0.15 * Kernel.Trust.of(tr).ordinal()) * (0.5 + use)))
                    .put("why", "bm25 " + round(h.getDouble("bm25")) + " · learned · " + (tier.isEmpty() ? "not reviewed" : "the app says " + tier + ", Core holds no evidence"));
                h.remove("bm25"); h.remove("doc");
                h.put("text", clip(h.getString("text"), 1200));
                scored.add(h);
            }
        }
        /* the fix library's own index: proven fixes and lessons answer the same query */
        if (kinds == null || contains(kinds, "fix") || contains(kinds, "lesson")) {
            String lq = Library.ftsMatch(toks);
            if (!lq.isEmpty()) for (JSONObject h : run("SELECT c.id, c.kind, f.sig, f.etext, c.count, -bm25(lib_fts, 3.0, 2.0, 1.0, 1.0), c.json FROM lib_fts f JOIN lib_cards c ON c.n=f.rowid"
                    + " WHERE lib_fts MATCH ? ORDER BY bm25(lib_fts, 3.0, 2.0, 1.0, 1.0) LIMIT ?", new Object[] { lq, (long) limit * 2 }, "id", "kind", "title", "text", "%count", "#bm25", "json")) {
                if (kinds != null && !contains(kinds, h.getString("kind"))) continue;
                double use = armMean("use:" + h.getString("id"));
                String tier = "", source = ""; String kid = h.getString("id");
                try {
                    JSONObject card = new JSONObject(h.optString("json", "{}"));
                    tier = card.optString("tier", ""); source = card.optString("source", "");
                    if (!card.optString("knowledgeId", "").isEmpty()) kid = card.optString("knowledgeId", kid);
                } catch (Throwable ignored) { }
                /* the same label as the knowledge card and the mirror: a sandbox pass is never phone-VERIFIED */
                String tr = LibCards.shownTrust(docTrust(kid), h.getString("kind"), tier, source);
                double score = h.getDouble("bm25") * (1 + 0.15 * Kernel.Trust.of(tr).ordinal()) * (0.5 + use) * (1 + 0.05 * Math.log(1 + h.getLong("count")));
                h.put("trust", tr).put("url", "").put("score", round(score)).put("why", "bm25 " + round(h.getDouble("bm25")) + " · " + h.getString("kind") + " · " + (tier.isEmpty() ? "unreviewed" : tier) + " · seen " + h.getLong("count") + "x");
                h.remove("bm25"); h.remove("count"); h.remove("json");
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
     * moves that record's trust: reward 1 with evidence = verify-pass (scope "sandbox": measured, OBSERVED at most; 3.0.1.4),
     * reward 0 with evidence = verify-fail. Another app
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
                Kernel.Trust was = Kernel.Trust.of(rec.get(0).getString("trust"));
                /* 3.0.1.4 scope "sandbox": measured in Parallel's Sandbox, so OBSERVED at most, never phone-VERIFIED (CardRules) */
                Kernel.Trust now = CardRules.afterOutcome(was, reward, !evidence.isEmpty(), in.optString("scope", ""), !rec.get(0).getString("app").equals(learner));
                if (now != was) {
                    run("UPDATE doc SET trust=? WHERE id=?", new Object[] { now.name(), card });
                    /* the trust was earned here: on this phone, this Android (Constitution C8) */
                    if (now.ordinal() >= Kernel.Trust.OBSERVED.ordinal()) run("UPDATE doc SET env=? WHERE id=?", new Object[] { envNow(ctx), card });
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

    /**
     * 3.0.00 one episode (Episodes.java): {slot, prompt, reply, model?, teacher?, reward?, evidence?} stores a piece of work;
     * {id, reward, evidence} gives the result of one stored before (only by the app that stored it). The same task with the
     * same answer is one episode. A result goes to the Learning Kernel (outcome "episode:<slot>", context the model), and a
     * verified one (reward 1 with evidence) gets its Trust Ledger record, scoped to this phone (Constitution C8).
     */
    static JSONObject episode(Context ctx, JSONObject in, String caller) throws Exception {
        double reward = in.has("reward") && !in.isNull("reward") ? in.optDouble("reward", Double.NaN) : Episodes.UNKNOWN;
        String evidence = Episodes.clip(in.optString("evidence", ""), Episodes.EVIDENCE_MAX);
        String id = in.optString("id", "");
        if (!id.isEmpty() && !in.has("prompt")) {
            List<JSONObject> row = run("SELECT app, slot, model FROM episode WHERE id=?", new Object[] { id }, "app", "slot", "model");
            if (row.isEmpty()) throw new IllegalArgumentException("no episode " + id);
            if (!row.get(0).getString("app").equals(caller) && !"core".equals(caller)) throw new IllegalArgumentException("an app gives the result of its own episodes only");
            if (reward == Episodes.UNKNOWN || Double.isNaN(reward) || reward < 0 || reward > 1) throw new IllegalArgumentException("a result needs reward 0..1");
            Kernel.Trust t = Episodes.trust(reward, evidence);
            run("UPDATE episode SET reward=?, evidence=?, trust=? WHERE id=?", new Object[] { reward, evidence, t.name(), id });
            settled(ctx, id, row.get(0).getString("slot"), row.get(0).getString("model"), reward, evidence, t, caller);
            return new JSONObject().put("ok", true).put("id", id).put("trust", t.name());
        }
        String slot = in.optString("slot", ""), prompt = in.optString("prompt", ""), reply = in.optString("reply", "");
        String why = Episodes.invalid(slot, prompt, reply, reward);
        if (why != null) throw new IllegalArgumentException(why);
        String model = Episodes.clip(in.optString("model", ""), Episodes.NAME_MAX), teacher = Episodes.clip(in.optString("teacher", ""), Episodes.NAME_MAX);
        String hash = Episodes.key(slot, prompt, reply);
        List<JSONObject> same = run("SELECT id, app, reward FROM episode WHERE hash=?", new Object[] { hash }, "id", "app", "#reward");
        if (!same.isEmpty()) {
            String sid = same.get(0).getString("id");
            /* sent again with its result by the app that stored it: the result is taken */
            if (reward != Episodes.UNKNOWN && same.get(0).getString("app").equals(caller) && same.get(0).getDouble("reward") != reward) {
                JSONObject u = new JSONObject().put("id", sid).put("reward", reward).put("evidence", evidence);
                return episode(ctx, u, caller).put("dup", "exact");
            }
            return new JSONObject().put("ok", true).put("id", sid).put("dup", "exact");
        }
        id = "e-" + UUID.randomUUID().toString().substring(0, 13);
        Kernel.Trust t = Episodes.trust(reward, evidence);
        run("INSERT INTO episode (id, app, slot, model, teacher, prompt, reply, reward, evidence, trust, hash, at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
            new Object[] { id, caller, slot, model, teacher, prompt, reply, reward, evidence, t.name(), hash, System.currentTimeMillis() });
        run("INSERT INTO episode_fts (prompt, slot, id) VALUES (?,?,?)", new Object[] { prompt, slot, id });
        settled(ctx, id, slot, model, reward, evidence, t, caller);
        writes++;
        return new JSONObject().put("ok", true).put("id", id).put("trust", t.name());
    }

    /* an episode's result: the Learning Kernel's arm for the slot and model, and the Trust Ledger when it is verified */
    private static void settled(Context ctx, String id, String slot, String model, double reward, String evidence, Kernel.Trust t, String caller) throws Exception {
        if (reward >= 0) outcome(ctx, new JSONObject().put("learner", caller).put("action", "episode:" + slot).put("ctx", clip(model, 64))
            .put("reward", reward).put("evidence", clip(evidence.isEmpty() ? "episode:" + id : evidence, 200)), caller);
        if (t == Kernel.Trust.VERIFIED) {
            run("UPDATE episode SET env=? WHERE id=?", new Object[] { envNow(ctx), id });
            ledger("episode.verified", caller, "episode:" + id, t.name(), clip(slot + " " + evidence, 300));
        }
    }

    /**
     * Episodes back: {q, slot?, minTrust?, limit?} the most similar tasks (BM25 over the prompts, verified ones first) for
     * examples before a task; without q, {since?, slot?, minReward?, minTrust?, limit?} in the order they were stored, for
     * the training export (next = since for the next page). One page stays under Binder's size.
     */
    static JSONObject episodes(JSONObject in) throws Exception {
        int limit = Math.max(1, Math.min(500, in.optInt("limit", 100)));
        String slot = in.optString("slot", ""), q = in.optString("q", "");
        double minReward = in.optDouble("minReward", Episodes.UNKNOWN);
        Kernel.Trust minTrust = Kernel.Trust.of(in.optString("minTrust", "UNVERIFIED"));
        String cols = "e.n, e.id, e.app, e.slot, e.model, e.teacher, e.prompt, e.reply, e.reward, e.evidence, e.trust, e.at";
        String[] names = { "%n", "id", "app", "slot", "model", "teacher", "prompt", "reply", "#reward", "evidence", "trust", "%at" };
        List<JSONObject> rows;
        if (!q.isEmpty()) {
            String fq = ftsQuery(Kernel.Text.tokens(q), 24);
            if (fq.isEmpty()) return new JSONObject().put("ok", true).put("rows", new JSONArray());
            String[] withScore = java.util.Arrays.copyOf(names, names.length + 1); withScore[names.length] = "#bm25";
            rows = run("SELECT " + cols + ", -bm25(episode_fts) FROM episode_fts f JOIN episode e ON e.id=f.id WHERE episode_fts MATCH ?"
                + (slot.isEmpty() ? "" : " AND e.slot=?") + " ORDER BY bm25(episode_fts) LIMIT ?",
                slot.isEmpty() ? new Object[] { fq, (long) limit * 4 } : new Object[] { fq, slot, (long) limit * 4 }, withScore);
            for (JSONObject r : rows) r.put("score", round(r.getDouble("bm25") * (1 + 0.15 * Kernel.Trust.of(r.getString("trust")).ordinal())));
            rows.sort((a, b) -> Double.compare(b.optDouble("score"), a.optDouble("score")));
        } else {
            long since = in.optLong("since", 0);
            rows = run("SELECT " + cols + " FROM episode e WHERE e.n>?" + (slot.isEmpty() ? "" : " AND e.slot=?") + " ORDER BY e.n LIMIT ?",
                slot.isEmpty() ? new Object[] { since, (long) limit } : new Object[] { since, slot, (long) limit }, names);
        }
        JSONArray out = new JSONArray();
        long next = in.optLong("since", 0), bytes = 0;
        for (JSONObject r : rows) {
            if (q.isEmpty()) next = r.getLong("n");
            if (r.getDouble("reward") < minReward || Kernel.Trust.of(r.getString("trust")).ordinal() < minTrust.ordinal()) continue;
            /* one answer must fit one Binder call (about 1 MB, a String is 2 bytes a character): 300 000 characters of JSON a page */
            bytes += r.toString().length();
            if (bytes > PAGE_CHARS && out.length() > 0) { if (q.isEmpty()) next = r.getLong("n") - 1; break; }
            r.remove("bm25");
            out.put(r);
            if (out.length() >= limit) break;
        }
        JSONObject res = new JSONObject().put("ok", true).put("rows", out);
        if (q.isEmpty()) res.put("next", next).put("more", rows.size() >= limit || bytes > PAGE_CHARS);
        return res;
    }

    /* ---------------------------------------------------------------- the owner's family settings (Suite) */

    static final String SUITE_PREFS = "meridian-suite";

    /** The owner's helper switches and temperature limits; the defaults until the owner changes something. */
    public static Suite.State suiteState(Context ctx) {
        Suite.State s = new Suite.State();
        try {
            String raw = ctx.getSharedPreferences(SUITE_PREFS, Context.MODE_PRIVATE).getString("v", null);
            if (raw == null) return s;
            JSONObject o = new JSONObject(raw), h = o.optJSONObject("helpers");
            if (h != null) for (String a : Suite.HELPERS) if (h.has(a)) Suite.helper(s, a, h.optBoolean(a, true));
            for (String side : new String[] { "heat", "safe" }) {
                JSONObject g = o.optJSONObject(side); if (g == null) continue;
                if (g.has("on")) Suite.guard(s, side, g.optBoolean("on"));
                /* Heat Guard first, so a stored Safeguard is checked against the stored limit */
                for (String k : Suite.SENSORS) if (g.has(k)) Suite.limit(s, side, k, g.optDouble(k, Double.NaN));
            }
            JSONObject n = o.optJSONObject("net");
            if (n != null) for (String k : new String[] { "master", "core", "hard" }) if (n.has(k)) Suite.net(s, k, n.optBoolean(k));
            s.at = o.optLong("at", 0);
        } catch (Throwable ignored) { }
        return s;
    }

    /** Core's own request to url: loopback always; the internet only while the owner's master and Core's switch are on. */
    public static boolean netAllowed(Context ctx, String url) {
        if (Suite.local(url)) return true;
        Suite.State s = suiteState(ctx);
        return s.netMaster && s.netCore;
    }

    static JSONObject suiteJson(Suite.State s) throws Exception {
        JSONObject h = new JSONObject(), heat = new JSONObject().put("on", s.heatOn), safe = new JSONObject().put("on", s.safeOn);
        for (String a : Suite.HELPERS) h.put(a, s.helperOn(a));
        for (int i = 0; i < Suite.SENSORS.length; i++) { heat.put(Suite.SENSORS[i], s.heat[i]); safe.put(Suite.SENSORS[i], s.safe[i]); }
        JSONObject net = new JSONObject().put("master", s.netMaster).put("core", s.netCore).put("hard", s.netHard);
        return new JSONObject().put("helpers", h).put("heat", heat).put("safe", safe).put("net", net).put("at", s.at);
    }

    /**
     * mind.suite {}            -> the settings {ok, helpers, heat, safe, at}
     * mind.suite {set:{helpers?:{gaming:false}, heat?:{on?, cpu?...}, safe?:{...}}} -> the settings after the change
     * Any family app may change them (it is the owner's tap in that app); nothing is stored when any part is refused.
     * Every change is a Trust Ledger record and is published on prm.suite, so every app follows it at once.
     */
    static JSONObject suite(Context ctx, JSONObject in, String caller) throws Exception {
        Suite.State s = suiteState(ctx);
        JSONObject set = in.optJSONObject("set");
        if (set != null) {
            List<String> errs = new ArrayList<>(), what = new ArrayList<>();
            JSONObject h = set.optJSONObject("helpers");
            if (h != null) {
                java.util.Iterator<String> it = h.keys();
                while (it.hasNext()) {
                    String a = it.next(); boolean on = h.optBoolean(a, true);
                    String e = Suite.helper(s, a, on);
                    if (e != null) errs.add(e); else what.add(a + " helper " + (on ? "on" : "off"));
                }
            }
            for (String side : new String[] { "heat", "safe" }) {
                JSONObject g = set.optJSONObject(side); if (g == null) continue;
                if (g.has("on")) { Suite.guard(s, side, g.optBoolean("on")); what.add(side + (g.optBoolean("on") ? " on" : " off")); }
                for (int i = 0; i < Suite.SENSORS.length; i++) {
                    String k = Suite.SENSORS[i]; if (!g.has(k)) continue;
                    String e = Suite.limit(s, side, k, g.optDouble(k, Double.NaN));
                    if (e != null) errs.add(e); else what.add(k + " heat " + s.heat[i] + " / safe " + s.safe[i] + " °C");
                }
            }
            JSONObject n = set.optJSONObject("net");
            if (n != null) {
                java.util.Iterator<String> it = n.keys();
                while (it.hasNext()) {
                    String k = it.next(); boolean on = n.optBoolean(k, true);
                    /* hard offline is Android's VPN: only Core starts it (Android asks the owner there), so only Core records it */
                    String e = "hard".equals(k) && !"core".equals(caller) ? "hard offline is switched in Core (Android asks you there)" : Suite.net(s, k, on);
                    if (e != null) errs.add(e); else what.add("internet " + k + (on ? " on" : " off"));
                }
            }
            if (!errs.isEmpty()) throw new IllegalArgumentException(String.join("; ", errs));
            if (!what.isEmpty()) {
                s.at = System.currentTimeMillis();
                String json = suiteJson(s).toString();
                ctx.getSharedPreferences(SUITE_PREFS, Context.MODE_PRIVATE).edit().putString("v", json).apply();
                ledger("suite.set", caller, "suite", clip(String.join(", ", what), 300), "the owner's change");
                FamilyDataProvider.publish(ctx, "prm.suite", json);
            }
        }
        return suiteJson(s).put("ok", true);
    }

    /* ---------------------------------------------------------------- the Core Reasoner's adapter */

    /**
     * mind.reason {op:"solve", family, text?, conflicts?:[[component...]...], checks?:[{id, component, cost?}],
     *              attempts?:[{id, edits:[...], progress 0..1}], visited?:[key...], hops?}
     *   -> {ok, status, top:[{kind, what, p, check, why, strategy, key}], next:{id, component, gain}?, visited, hops, order, complete}
     *   With Core's helper switched off: {ok:true, off:true, status:"off", top:[]}; the caller skips the step and says so.
     * mind.reason {op:"learn", family, strategy, ok, fault?:[component...], normal?:[component...], evidence?}
     *   The Sandbox's (or the check's) verdict: rewards the strategy, and teaches which components fail in this family.
     */
    static JSONObject reason(Context ctx, JSONObject in) throws Exception {
        String op = in.optString("op", "solve"), family = clip(in.optString("family", ""), 64);
        if (family.isEmpty()) throw new IllegalArgumentException("family is required");
        if ("learn".equals(op)) {
            String st = in.optString("strategy", "");
            if (!java.util.Arrays.asList(Reasoner.STRATEGIES).contains(st)) throw new IllegalArgumentException("unknown strategy " + st);
            boolean ok = in.optBoolean("ok", false);
            String ev = clip(in.optString("evidence", ""), 200);
            outcome(ctx, new JSONObject().put("learner", "core").put("action", "reason:" + st).put("ctx", family).put("reward", ok ? 1 : 0).put("evidence", ev), "core");
            JSONArray f = in.optJSONArray("fault"), nm = in.optJSONArray("normal");
            for (int i = 0; f != null && i < f.length(); i++)
                outcome(ctx, new JSONObject().put("learner", "core").put("action", "fault:" + clip(f.optString(i), 100)).put("ctx", family).put("reward", 1), "core");
            for (int i = 0; nm != null && i < nm.length(); i++)
                outcome(ctx, new JSONObject().put("learner", "core").put("action", "fault:" + clip(nm.optString(i), 100)).put("ctx", family).put("reward", 0), "core");
            return new JSONObject().put("ok", true);
        }
        if (!"solve".equals(op)) throw new IllegalArgumentException("op is solve or learn");
        if (!suiteState(ctx).helperOn("core"))
            return new JSONObject().put("ok", true).put("off", true).put("status", "off").put("top", new JSONArray()).put("why", "Core's Reasoner is switched off");

        Reasoner.Case c = new Reasoner.Case();
        c.family = family;
        c.hops = in.optInt("hops", 4);
        JSONArray cf = in.optJSONArray("conflicts");
        java.util.Set<String> comps = new java.util.TreeSet<>();
        for (int i = 0; cf != null && i < cf.length(); i++) {
            JSONArray k = cf.optJSONArray(i); if (k == null || k.length() == 0) continue;
            java.util.Set<String> set = new java.util.LinkedHashSet<>();
            for (int j = 0; j < k.length(); j++) set.add(clip(k.optString(j), 100));
            c.conflicts.add(set); comps.addAll(set);
        }
        for (String comp : comps) { Kernel.Arm a = armOf("core:fault:" + comp + "|" + family); if (a != null) c.priors.put(comp, a.mean()); }
        JSONArray ck = in.optJSONArray("checks");
        for (int i = 0; ck != null && i < ck.length(); i++) {
            JSONObject k = ck.optJSONObject(i); if (k == null) continue;
            c.checks.add(new Reasoner.Check(clip(k.optString("id"), 100), clip(k.optString("component"), 100), k.optDouble("cost", 1)));
        }
        JSONArray at = in.optJSONArray("attempts");
        for (int i = 0; at != null && i < at.length(); i++) {
            JSONObject a = at.optJSONObject(i); if (a == null) continue;
            java.util.Set<String> ed = new java.util.LinkedHashSet<>(); JSONArray e = a.optJSONArray("edits");
            for (int j = 0; e != null && j < e.length(); j++) ed.add(clip(e.optString(j), 200));
            c.attempts.add(new Reasoner.Attempt(clip(a.optString("id"), 100), ed, a.optDouble("progress", 0)));
        }
        JSONArray vs = in.optJSONArray("visited");
        for (int i = 0; vs != null && i < vs.length(); i++) c.visited.add(vs.optString(i));
        /* analogy: proven fixes and cards this phone trusts (VERIFIED or OBSERVED), similarity scaled to the best hit */
        String text = in.optString("text", "");
        if (!text.isEmpty()) {
            JSONArray hits = query(new JSONObject().put("q", clip(text, 2000)).put("limit", 5).put("kinds", new JSONArray().put("fix").put("card").put("learned"))).optJSONArray("hits");
            double max = 0;
            for (int i = 0; hits != null && i < hits.length(); i++) max = Math.max(max, hits.getJSONObject(i).optDouble("score", 0));
            for (int i = 0; hits != null && i < hits.length(); i++) {
                JSONObject h = hits.getJSONObject(i); String t = h.optString("trust", "");
                if (max > 0 && ("VERIFIED".equals(t) || "OBSERVED".equals(t)))
                    c.analogs.add(new Reasoner.Analog(h.optString("id"), clip(h.optString("title"), 120), h.optDouble("score", 0) / max));
            }
        }
        java.util.Map<String, Kernel.Arm> arms = new java.util.HashMap<>();
        for (String st : Reasoner.STRATEGIES) { Kernel.Arm a = armOf("core:reason:" + st + "|" + family); if (a != null) arms.put(st, a); }

        Reasoner.Result r = Reasoner.solve(c, arms, new java.util.Random());
        JSONArray top = new JSONArray();
        for (Reasoner.Hypothesis h : r.top) {
            JSONObject o = new JSONObject().put("kind", h.kind).put("strategy", h.strategy).put("what", new JSONArray(h.what)).put("p", round(h.p)).put("why", h.why).put("key", h.key);
            if (h.check != null) o.put("check", h.check);
            top.put(o);
        }
        JSONObject out = new JSONObject().put("ok", true).put("status", r.status).put("top", top).put("visited", new JSONArray(r.visited))
            .put("hops", r.hops).put("order", new JSONArray(r.order)).put("complete", r.complete);
        if (r.next != null) out.put("next", new JSONObject().put("id", r.next.id).put("component", r.next.component).put("gain", round(r.gain)));
        return out;
    }

    /** a stored arm, or null when this phone has no outcome for it yet */
    private static Kernel.Arm armOf(String key) throws Exception {
        List<JSONObject> a = run("SELECT alpha, beta FROM arm WHERE key=?", new Object[] { key }, "#a", "#b");
        return a.isEmpty() ? null : new Kernel.Arm(a.get(0).getDouble("a"), a.get(0).getDouble("b"), LAMBDA);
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
    /** 3.0.1.4: one Core-actor ledger record from outside this package (the renderer recovery in com.meridian.hub). */
    public static void coreRecord(Context c, String event, String subject, String decision, String reason) throws Exception {
        synchronized (Mind.class) { db(c); ledger(event, "core", subject, decision, clip(reason, 200)); }
    }

    static void ledger(String event, String actor, String subject, String decision, String reason) throws Exception {
        List<JSONObject> last = run("SELECT digest FROM trust ORDER BY seq DESC LIMIT 1", null, "d");
        String prev = last.isEmpty() ? "" : last.get(0).getString("d");
        String id = UUID.randomUUID().toString();
        long at = System.currentTimeMillis();
        /* 3.0.00: shortened first, then sealed. Until now the seal was made of the whole text and the record kept the shortened
           text, so every record with a long subject or reason could never be checked again (Survival Mode: RECOVERY). */
        event = clip(event, 64); actor = clip(actor, 32); subject = clip(subject, 200); decision = clip(decision, 64); reason = clip(reason, 400);
        String digest = sha256(canonical(id, at, event, actor, subject, decision, reason, prev));
        run("INSERT INTO trust (id, at, event, actor, subject, decision, reason, prev, digest) VALUES (?,?,?,?,?,?,?,?,?)",
            new Object[] { id, at, event, actor, subject, decision, reason, prev, digest });
    }

    /** One record against the chain: 1 sealed and right; 0 written before 3.0.00 with a field shortened after its seal (its link
     *  is right, its words cannot be checked); -1 broken (the link or the seal is wrong). */
    static int recordOk(JSONObject r, String prev) throws Exception {
        if (!prev.equals(r.getString("prev"))) return -1;
        String want = sha256(canonical(r.getString("id"), Long.parseLong(r.getString("at")), r.getString("event"), r.getString("actor"),
            r.getString("subject"), r.getString("decision"), r.getString("reason"), r.getString("prev")));
        if (want.equals(r.getString("digest"))) return 1;
        return shortened(r) ? 0 : -1;
    }
    /** a field exactly at the length the old code cut it to: the record was shortened after it was sealed */
    static boolean shortened(JSONObject r) {
        return r.optString("event").length() == 64 || r.optString("actor").length() == 32 || r.optString("subject").length() == 200
            || r.optString("decision").length() == 64 || r.optString("reason").length() == 400;
    }

    static String canonical(String id, long at, String event, String actor, String subject, String decision, String reason, String prev) {
        return new JSONArray().put(1).put(id).put(at).put(event).put(actor).put(subject).put(decision).put(reason).put(prev).toString();
    }

    static JSONObject verify() throws Exception {
        String prev = ""; int checked = 0, shortenedN = 0; boolean ok = true; String failed = "";
        for (JSONObject r : run("SELECT id, at, event, actor, subject, decision, reason, prev, digest FROM trust ORDER BY seq",
                null, "id", "at", "event", "actor", "subject", "decision", "reason", "prev", "digest")) {
            int k = recordOk(r, prev);
            if (k < 0) { ok = false; failed = r.getString("id"); break; }
            if (k == 0) shortenedN++;
            prev = r.getString("digest"); checked++;
        }
        return new JSONObject().put("ok", ok).put("checked", checked).put("head", prev).put("failed", failed).put("shortened", shortenedN);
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
            .put("episodes", count("SELECT COUNT(*) FROM episode"))
            .put("verifiedEpisodes", count("SELECT COUNT(*) FROM episode WHERE trust='VERIFIED'"))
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
            /* each section holds as much as its share of the region allows, the most valuable first; the rest is one query away.
               A budget in bytes, never a count (Constitution C7): a phone with more knowledge mirrors more when it fits. */
            String here = envNow(app);
            Budget bc = new Budget(BUDGET_CARDS);
            for (JSONObject r : run("SELECT id, kind, title, body, trust, app, hits, env FROM doc WHERE kind IN ('card','skill','ctx') AND quarantine=''"
                    + " ORDER BY CASE trust WHEN 'VERIFIED' THEN 4 WHEN 'OBSERVED' THEN 3 WHEN 'SOURCE' THEN 2 WHEN 'INFERRED' THEN 1 ELSE 0 END DESC,"
                    + " hits DESC, at DESC LIMIT " + BUDGET_CARDS / 80, null, "id", "kind", "title", "body", "trust", "app", "hits", "env")) {
                Kernel.Trust stored = Kernel.Trust.of(r.getString("trust"));
                r.put("trust", Kernel.Env.scoped(stored, r.optString("env", ""), here).name()).put("scope", Kernel.Env.scopeNote(stored, r.optString("env", ""), here));
                r.remove("env");
                if (!bc.add(r)) break;
            }
            sec.put("cards", bc.a.toString());
            sec.put("fixes", library("fix", BUDGET_FIXES));
            sec.put("lessons", library("lesson", BUDGET_LESSONS));
            Budget bl = new Budget(BUDGET_LEARNED);
            for (JSONObject r : run("SELECT k, v FROM kv WHERE ns='learned.c' ORDER BY t DESC LIMIT " + BUDGET_LEARNED / 80, null, "k", "v")) {
                if (bl.full() || r.isNull("v")) continue;
                JSONObject c; try { c = new JSONObject(r.getString("v")); } catch (Throwable e) { continue; }
                if (c.optBoolean("deleted", false)) continue;
                bl.add(new JSONObject().put("id", r.getString("k")).put("kind", "learned").put("title", c.optString("title", ""))
                    .put("body", (c.optString("intent", "") + "\n" + c.optString("method", "")).trim())
                    .put("trust", CardRules.learnedTrust(c.optString("tier", ""))).put("app", c.optString("from", "")));
            }
            sec.put("learned", bl.a.toString());
            Budget bd = new Budget(BUDGET_DOCS);
            for (JSONObject r : run("SELECT id, title, url, trust, app FROM doc WHERE kind='doc' ORDER BY at DESC LIMIT " + BUDGET_DOCS / 80, null, "id", "title", "url", "trust", "app")) if (!bd.add(r)) break;
            sec.put("docs", bd.a.toString());
            Budget ba = new Budget(BUDGET_ARMS);
            for (JSONObject a : run("SELECT key, alpha, beta, n FROM arm ORDER BY n DESC LIMIT " + BUDGET_ARMS / 60, null, "key", "#a", "#b", "#n"))
                if (!ba.add(new JSONObject().put("key", a.getString("key")).put("mean", round(a.getDouble("a") / (a.getDouble("a") + a.getDouble("b")))).put("n", (long) a.getDouble("n")))) break;
            sec.put("arms", ba.a.toString());
            boolean chain = verifyNew(app);
            head = new JSONObject().put("head", chainHead()).put("ok", chain);
            records = count("SELECT COUNT(*) FROM trust");
            sec.put("trust", new JSONObject().put("records", records).put("head", chainHead()).put("ok", chain).toString());
        }
        String care = app.getSharedPreferences(Caretaker.STORE, Context.MODE_PRIVATE).getString("last", "{}");
        sec.put("care", care);
        /* 3.0.00: the knowledge pack, once per Core process (it changes only with a new Core); a section left out keeps its text */
        if (!Mirror.has("pack")) { String p = pack(app); if (p != null) sec.put("pack", p); }
        int v;
        try { v = Mirror.write(app, sec); Health.mirrorOk = true; }
        catch (Throwable t) { Health.mirrorOk = false; Health.publish(app); throw t instanceof Exception ? (Exception) t : new RuntimeException(t); }
        Health.publish(app);
        FamilyDataProvider.publish(app, "tlm.mind", new JSONObject().put("version", v).put("at", System.currentTimeMillis())
            .put("bytes", Mirror.bytes()).put("sections", new JSONArray(java.util.Arrays.asList(Mirror.SECTIONS))).toString());
        FamilyDataProvider.publish(app, "tlm.trust", new JSONObject().put("records", records)
            .put("head", head.getString("head")).put("ok", head.getBoolean("ok")).put("at", System.currentTimeMillis()).toString());
    }

    /** Core's knowledge pack (the asset hub/knowledge-pack.json, built by knowledge/pack/build_knowledge.py), or null */
    static String pack(Context c) {
        try (java.io.InputStream in = c.getAssets().open("hub/knowledge-pack.json")) {
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(8 << 20);
            byte[] buf = new byte[1 << 16]; int n;
            while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
            String s = new String(o.toByteArray(), java.nio.charset.StandardCharsets.UTF_8).trim();
            return s.startsWith("{") ? s : null;
        } catch (Throwable t) { return null; }
    }

    /** The mirror for Core's own page: built the first time the page asks (the apps get it through MindService the same way). */
    public static String mirrorIndex(Context c) {
        try { if (Mirror.version() == 0) { Mirror.region(); db(c); refreshMirror(); } } catch (Throwable t) { }
        return Mirror.index();
    }

    /** The library's cards of one kind for the mirror. Trust is the card's trust or the library evidence, never a fixed VERIFIED. */
    private static String library(String kind, int budget) throws Exception {
        Budget b = new Budget(budget);
        for (JSONObject r : run("SELECT c.id, c.lang, c.source, c.count, c.json, f.sig, f.etext, f.code FROM lib_cards c JOIN lib_fts f ON f.rowid=c.n"
                + " WHERE c.kind=? ORDER BY c.count DESC, c.at DESC LIMIT " + budget / 80, new Object[] { kind }, "id", "lang", "source", "%count", "json", "sig", "etext", "code")) {
            String tier = "", source = r.optString("source", ""), kid = r.getString("id");
            try {
                JSONObject card = new JSONObject(r.optString("json", "{}"));
                tier = card.optString("tier", "");
                if (!card.optString("source", "").isEmpty()) source = card.optString("source", source);
                if (!card.optString("knowledgeId", "").isEmpty()) kid = card.optString("knowledgeId", kid);
            } catch (Throwable ignored) { }
            String cardTrust = docTrust(kid);
            if (cardTrust.isEmpty() && !kid.equals(r.getString("id"))) cardTrust = docTrust(r.getString("id"));
            if (!b.add(new JSONObject().put("id", r.getString("id")).put("kind", kind).put("title", r.optString("sig", ""))
                .put("body", r.optString("etext", "") + ("".equals(r.optString("code", "")) ? "" : "\n" + ("fix".equals(kind) ? "Change: " : "Tried: ") + r.optString("code", "")))
                .put("trust", LibCards.shownTrust(cardTrust, kind, tier, source)).put("scope", "environment not recorded").put("lang", r.getString("lang")).put("app", r.getString("source")).put("hits", r.getLong("count")))) break;
        }
        return b.a.toString();
    }

    /* the mirror's share per section, in bytes (Mirror.SIZE is 48 MB of address space; RAM is used only for what is written) */
    static final int BUDGET_CARDS = 6 << 20, BUDGET_FIXES = 8 << 20, BUDGET_LESSONS = 2 << 20, BUDGET_LEARNED = 6 << 20, BUDGET_DOCS = 1 << 20, BUDGET_ARMS = 1 << 20;

    /* each budgeted query reads at most budget / 80 rows (no record is smaller than about 80 bytes of JSON), so the mirror's
       refresh never loads a whole large library into memory to keep a part of it */
    /** A JSON array filled up to a byte budget: add() says false once the next item would not fit. */
    static final class Budget {
        final JSONArray a = new JSONArray(); final int max; int size = 2; boolean full;
        Budget(int max) { this.max = max; }
        boolean add(JSONObject o) {
            int n = o.toString().length() + 1;
            if (size + n > max) { full = true; return false; }
            a.put(o); size += n; return true;
        }
        boolean full() { return full; }
    }

    private static JSONArray rows(String sql, String... cols) throws Exception {
        JSONArray a = new JSONArray();
        for (JSONObject o : run(sql, null, cols)) a.put(o);
        return a;
    }

    /* ---------------------------------------------------------------- the Proof Engine (Constitution C4) */

    /**
     * An app (or Core) proposes a consequential action with its proof. The Constitution decides: permitted, a proposal (parts
     * missing) or refused (autonomy suspended). Kept in "proof" and referenced from the Trust Ledger.
     */
    static JSONObject proof(Context ctx, JSONObject in, String caller) throws Exception {
        String action = clip(in.optString("action", ""), 64);
        if (!action.matches("[a-z]+(\\.[a-z-]+)+")) throw new IllegalArgumentException("action is a dotted name such as helper.apply");
        JSONObject p = in.optJSONObject("proof");
        if (p == null) p = new JSONObject();
        List<String> miss = Kernel.Proof.missing(Constitution.toMap(p));
        String why = Constitution.permit(ctx, caller, action, p);
        String decision = why == null ? "permitted" : miss.isEmpty() ? "refused" : "proposal";
        String id = "p-" + UUID.randomUUID().toString().substring(0, 18);
        run("INSERT INTO proof (id, at, actor, action, json, missing, decision, env) VALUES (?,?,?,?,?,?,?,?)",
            new Object[] { id, System.currentTimeMillis(), caller, action, p.toString(), String.join(",", miss), decision, envNow(ctx) });
        if (why == null) ledger("proof.permit", caller, action, "permitted", id + ": " + clip(p.optString("intent", ""), 300));
        JSONObject r = new JSONObject().put("ok", true).put("id", id).put("decision", decision).put("missing", new JSONArray(miss));
        if (why != null) r.put("why", why);
        return r;
    }

    /** After the action: the measured result against the proof's expectation. Only the proposer (or Core) verifies. */
    static JSONObject verifyProof(Context ctx, JSONObject in, String caller) throws Exception {
        String id = in.optString("id", "");
        List<JSONObject> p = run("SELECT actor, action, decision FROM proof WHERE id=?", new Object[] { id }, "actor", "action", "decision");
        if (p.isEmpty()) throw new IllegalArgumentException("no proof " + id);
        if (!caller.equals(p.get(0).getString("actor")) && !"core".equals(caller)) throw new IllegalArgumentException("only the proposer verifies its proof");
        if (!"permitted".equals(p.get(0).getString("decision"))) throw new IllegalArgumentException("this proof was not permitted; there is nothing to verify");
        boolean ok = in.optBoolean("ok", false);
        String result = clip(in.optString("result", ""), 1000);
        run("UPDATE proof SET verified=?, result=? WHERE id=?", new Object[] { ok ? 1L : 0L, result, id });
        ledger("proof.verify", caller, p.get(0).getString("action"), ok ? "verified" : "failed", id + ": " + clip(result, 300));
        double mean = updateArm(caller + ":proof:" + p.get(0).getString("action") + "|" + envNow(ctx), ok ? 1 : 0);
        queueMirror();
        return new JSONObject().put("ok", true).put("id", id).put("verified", ok).put("mean", round(mean));
    }

    /** Core's own proof, the same gate: {id, decision, why?}. */
    public static JSONObject coreProof(Context ctx, String action, JSONObject proof) {
        try { return coreCall(ctx, "mind.proof", new JSONObject().put("action", action).put("proof", proof)); } catch (Throwable t) { return new JSONObject(); }
    }

    public static void coreVerify(Context ctx, String id, boolean ok, String result) {
        try { coreCall(ctx, "mind.verify", new JSONObject().put("id", id).put("ok", ok).put("result", result)); } catch (Throwable ignored) { }
    }

    /* ---------------------------------------------------------------- the environment (Constitution C8) */

    private static String env = null;

    /** This phone, this Android, this Core: "sdk=37;dev=SM-S942B;core=118". */
    public static String envNow(Context c) {
        if (env != null) return env;
        int core = 0;
        try { core = (int) c.getPackageManager().getPackageInfo(c.getPackageName(), 0).getLongVersionCode(); } catch (Throwable ignored) { }
        env = Kernel.Env.of(android.os.Build.VERSION.SDK_INT, android.os.Build.MODEL, core);
        return env;
    }

    /* ---------------------------------------------------------------- the ledger, checked as it grows */

    private static long verifiedSeq = 0;
    private static String verifiedHead = "";
    private static boolean chainOk = true;

    /** Checks only the records written since the last check (cheap, every publish). The whole chain: verify(), in the rest window. */
    static boolean verifyNew(Context c) throws Exception {
        synchronized (Mind.class) {
            db(c);
            if (!chainOk) return false;
            for (JSONObject r : run("SELECT seq, id, at, event, actor, subject, decision, reason, prev, digest FROM trust WHERE seq > ? ORDER BY seq",
                    new Object[] { verifiedSeq }, "%seq", "id", "at", "event", "actor", "subject", "decision", "reason", "prev", "digest")) {
                if (recordOk(r, verifiedHead) < 0) { chainOk = false; return false; }
                verifiedSeq = r.getLong("seq"); verifiedHead = r.getString("digest");
            }
            return true;
        }
    }

    /** After a whole-chain check: start the incremental check from its result. */
    static void resetVerified(boolean ok) {
        synchronized (Mind.class) {
            chainOk = ok;
            try {
                List<JSONObject> r = run("SELECT seq, digest FROM trust ORDER BY seq DESC LIMIT 1", null, "%seq", "digest");
                verifiedSeq = ok && !r.isEmpty() ? r.get(0).getLong("seq") : 0; verifiedHead = ok && !r.isEmpty() ? r.get(0).getString("digest") : "";
            } catch (Throwable t) { chainOk = false; }
        }
    }

    static String chainHead() { return verifiedHead; }
    static boolean chainOk() { return chainOk; }

    /* ---------------------------------------------------------------- the Knowledge Immune System */

    /**
     * Records whose use is going wrong (3 or more uses, success under 35%) leave advice: quarantined, with the reason, kept whole.
     * A record that recovers (a later verify-pass) comes back by itself. Returns how many changed.
     */
    static synchronized int careImmune(Context c) throws Exception {
        db(c);
        int n = 0;
        for (JSONObject a : run("SELECT key, alpha, beta, n FROM arm WHERE key LIKE 'use:%' AND n >= 3", null, "key", "#a", "#b", "#n")) {
            String id = a.getString("key").substring(4);
            double mean = a.getDouble("a") / (a.getDouble("a") + a.getDouble("b"));
            List<JSONObject> d = run("SELECT quarantine FROM doc WHERE id=?", new Object[] { id }, "q");
            if (d.isEmpty()) continue;
            boolean q = !d.get(0).getString("q").isEmpty();
            if (mean < 0.35 && !q) {
                String why = "success " + Math.round(mean * 100) + "% over " + (long) a.getDouble("n") + " uses";
                run("UPDATE doc SET quarantine=? WHERE id=?", new Object[] { why, id });
                ledger("immune.quarantine", "core", id, "quarantined", why); n++;
            } else if (mean >= 0.6 && q) {
                run("UPDATE doc SET quarantine='' WHERE id=?", new Object[] { id });
                ledger("immune.release", "core", id, "released", "success back to " + Math.round(mean * 100) + "%"); n++;
            }
        }
        /* the phone changed (an Android update, another phone): what was verified elsewhere is listed for a re-test */
        String now = envNow(c), was = run("SELECT v FROM meta WHERE k='env'", null, "v").isEmpty() ? "" : run("SELECT v FROM meta WHERE k='env'", null, "v").get(0).getString("v");
        if (!now.equals(was)) {
            long scoped = count("SELECT COUNT(*) FROM doc WHERE env<>'' AND env<>'" + now.replace("'", "") + "'");
            run("INSERT OR REPLACE INTO meta (k, v) VALUES ('env', ?)", new Object[] { now });
            if (!was.isEmpty()) ledger("immune.environment", "core", "environment", was + " -> " + now, scoped + " records were verified in the old environment; they count as INFERRED here until re-tested");
        }
        if (n > 0) queueMirror();
        return n;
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
            .put("oldRetired", count("SELECT COUNT(*) FROM retired WHERE at < " + (now - 90 * DAY)))
            .put("oldEpisodes", count("SELECT COUNT(*) FROM episode WHERE trust='UNVERIFIED' AND at < " + (now - Episodes.OPEN_DAYS * DAY)));
    }

    /** Episodes that never got a result, and old failed work (Episodes.retireWhy): retired, restorable for 90 days. */
    static synchronized int careEpisodes(Context c) throws Exception {
        db(c);
        long now = System.currentTimeMillis();
        int n = 0;
        for (JSONObject e : run("SELECT id, reward, trust, at FROM episode WHERE trust='UNVERIFIED' AND at < ? ORDER BY n LIMIT 2000",
                new Object[] { now - Episodes.OPEN_DAYS * DAY }, "id", "#reward", "trust", "%at")) {
            String why = Episodes.retireWhy(e.getDouble("reward"), e.getString("trust"), now - e.getLong("at"));
            if (why != null) { retireEpisode(e.getString("id"), why); n++; }
        }
        return n;
    }

    private static void retireEpisode(String id, String reason) throws Exception {
        List<JSONObject> r = run("SELECT id, app, slot, model, teacher, prompt, reply, reward, evidence, trust, env, hash, at FROM episode WHERE id=?", new Object[] { id },
            "id", "app", "slot", "model", "teacher", "prompt", "reply", "#reward", "evidence", "trust", "env", "hash", "%at");
        if (r.isEmpty()) return;
        JSONObject row = r.get(0).put("kind", "episode").put("title", r.get(0).getString("slot") + ": " + clip(r.get(0).getString("prompt").replaceAll("\\s+", " "), 80));
        run("INSERT OR REPLACE INTO retired (id, kind, row, reason, at) VALUES (?,?,?,?,?)", new Object[] { id, "episode", row.toString(), reason, System.currentTimeMillis() });
        run("DELETE FROM episode_fts WHERE id=?", new Object[] { id });
        run("DELETE FROM episode WHERE id=?", new Object[] { id });
        ledger("care.retire", "core", "episode:" + id, "retired", reason);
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
        exec("INSERT INTO episode_fts(episode_fts) VALUES('optimize')");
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

    private static void retire(String id, String reason) throws Exception { retire(id, reason, "core"); }

    private static void retire(String id, String reason, String actor) throws Exception {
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
        ledger("care.retire", actor, id, "retired", reason);
    }

    /** Brings a retired record back, whole (Core's page: Caretaker > Retired > Restore). */
    static JSONObject restore(String id) throws Exception {
        List<JSONObject> r = run("SELECT kind, row FROM retired WHERE id=?", new Object[] { id }, "kind", "row");
        if (r.isEmpty()) throw new IllegalArgumentException("nothing retired with id " + id);
        JSONObject o = new JSONObject(r.get(0).getString("row"));
        if ("episode".equals(r.get(0).getString("kind"))) {
            run("INSERT OR IGNORE INTO episode (id, app, slot, model, teacher, prompt, reply, reward, evidence, trust, env, hash, at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
                new Object[] { o.getString("id"), o.getString("app"), o.getString("slot"), o.optString("model", ""), o.optString("teacher", ""), o.getString("prompt"),
                    o.getString("reply"), o.getDouble("reward"), o.optString("evidence", ""), o.getString("trust"), o.optString("env", ""), o.getString("hash"), o.getLong("at") });
            run("INSERT INTO episode_fts (prompt, slot, id) VALUES (?,?,?)", new Object[] { o.getString("prompt"), o.getString("slot"), o.getString("id") });
            run("DELETE FROM retired WHERE id=?", new Object[] { id });
            ledger("care.restore", "core", "episode:" + id, "restored", "by the owner");
            return new JSONObject().put("ok", true).put("id", id);
        }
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
