package com.meridian.core.data;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteException;
import android.database.sqlite.SQLiteOpenHelper;
import android.os.Bundle;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * The family's fix library, kept by Core (generator plan). FamilyDataProvider hands it every method that starts with "lib.":
 *   lib.put    {v: card JSON}                 -> {v: {ok, id, merged, retired?}}  chat, parallel, nullcloud only
 *   lib.search {v: {q, lang, limit, kind}}    -> {v: {ok, cards: [...]}}    any family app; kind "fix" (default) or "lesson"
 *   lib.get    {v: {id}} (or {k: id})         -> {v: {ok, card}}            any family app
 *   lib.stats  -                              -> {v: {ok, total, byLang, bySource, byKind, byOutcome}}  (total, byLang, bySource: fixes)
 * A refusal is {v: {ok: false, why}}. The rules (what a card is, which cards are the same, how they merge, how hits rank) are in
 * LibCards; this class only stores and finds, and keeps proven fixes and lessons from contradicting each other (2.6.31):
 * a lesson whose tried text is a stored fix's fixed text for the same error is refused, and a fix retires such lessons.
 * Older apps never see a lesson: search without kind returns fixes only.
 * Its own database file, not family-data.db: the key-value store keeps its schema version, and the library can grow or be
 * rebuilt without touching the family's other data. Full-text search is SQLite FTS4, which every Android build has compiled in
 * (FTS5 is not in the platform SQLite at minSdk 30).
 */
public final class LibStore {
    private LibStore() { }

    static final int MAX_CARDS = 20000, MAX_LESSONS = 5000, MAX_LIMIT = 50, DEFAULT_LIMIT = 10, CANDIDATES = 500;
    /* one answer stays well under Android's Binder limit (about 1 MB a call, shared by everything in flight) */
    static final int ANSWER_BUDGET = 400000;

    private static Db shared;
    static synchronized Db open(Context c) { if (shared == null) shared = new Db(c.getApplicationContext()); return shared; }

    static final class Db extends SQLiteOpenHelper {
        Db(Context c) { super(c, "family-library.db", null, 2); }
        @Override public void onCreate(SQLiteDatabase d) {
            d.execSQL("CREATE TABLE cards (n INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, dkey TEXT NOT NULL UNIQUE, lang TEXT NOT NULL,"
                + " source TEXT NOT NULL, json TEXT NOT NULL, count INTEGER NOT NULL, at INTEGER NOT NULL)");
            d.execSQL("CREATE INDEX cards_at ON cards (at)");
            /* unicode61 folds case beyond ASCII (Croatian error texts); the simple tokenizer is the fallback if a build lacks it */
            try { d.execSQL("CREATE VIRTUAL TABLE cards_fts USING fts4(sig, etext, file, code, tokenize=unicode61)"); }
            catch (SQLiteException e) { d.execSQL("CREATE VIRTUAL TABLE cards_fts USING fts4(sig, etext, file, code)"); }
            toV2(d);
        }
        /* 2.6.31: kind (fix or lesson) and ckey (the contradiction key, LibCards.Card.ckey). Every card of version 1 is a fix,
           and a fix's ckey is its dkey, so the move is two columns and one copy, nothing to parse. */
        @Override public void onUpgrade(SQLiteDatabase d, int o, int n) { if (o < 2) toV2(d); }
        private static void toV2(SQLiteDatabase d) {
            d.execSQL("ALTER TABLE cards ADD COLUMN kind TEXT NOT NULL DEFAULT 'fix'");
            d.execSQL("ALTER TABLE cards ADD COLUMN ckey TEXT NOT NULL DEFAULT ''");
            d.execSQL("UPDATE cards SET ckey = dkey");
            d.execSQL("CREATE INDEX cards_ckey ON cards (ckey)");
        }
    }

    public static Bundle handle(Context ctx, String method, Bundle x, String app) {
        Bundle out = new Bundle();
        String v = x == null ? null : x.getString("v"), k = x == null ? null : x.getString("k");
        Map<String, Object> ans;
        try {
            if (app == null) ans = no("not a family app");
            else if ("lib.put".equals(method)) ans = LibCards.mayWrite(app) ? put(open(ctx).getWritableDatabase(), v, app) : no(app + " does not add cards to the library");
            else if ("lib.search".equals(method)) ans = search(open(ctx).getWritableDatabase(), args(v));
            else if ("lib.get".equals(method)) { Map<String, Object> a = args(v); Object id = a.get("id"); ans = get(open(ctx).getWritableDatabase(), id instanceof String ? (String) id : k); }
            else if ("lib.stats".equals(method)) ans = stats(open(ctx).getWritableDatabase());
            else ans = no("unknown method " + method);
        } catch (IllegalArgumentException e) { ans = no(e.getMessage()); }
        out.putString("v", LibCards.json(ans));
        return out;
    }

    /* ---------- the four methods ---------- */

    static Map<String, Object> put(SQLiteDatabase d, String json, String app) {
        LibCards.Card c = LibCards.check(json, app, System.currentTimeMillis());
        boolean merged = false, lesson = "lesson".equals(c.kind); String id = c.id; int retired = 0;
        d.beginTransaction();
        try {
            if (lesson) {   /* proven wins: a fix of this error that is exactly this change */
                Cursor f = d.rawQuery("SELECT id FROM cards WHERE kind='fix' AND dkey=?", new String[] { c.ckey });
                try { if (f.moveToFirst()) return no("a proven fix (" + f.getString(0) + ") is exactly this change; the lesson is refused"); } finally { f.close(); }
            } else retired = retire(d, c.ckey);
            Cursor q = d.rawQuery("SELECT n, json FROM cards WHERE dkey=?", new String[] { c.key });
            long n = -1; String old = null;
            try { if (q.moveToFirst()) { n = q.getLong(0); old = q.getString(1); } } finally { q.close(); }
            Map<String, Object> m = c.m;
            if (n >= 0) { m = LibCards.merge(asMap(old), c.m); merged = true; id = String.valueOf(m.get("id")); }
            ContentValues cv = new ContentValues();
            cv.put("id", id); cv.put("dkey", c.key); cv.put("lang", c.lang); cv.put("source", c.source); cv.put("kind", c.kind); cv.put("ckey", c.ckey);
            cv.put("json", LibCards.json(m)); cv.put("count", (long) LibCards.num(m.get("count"), 1)); cv.put("at", (long) LibCards.num(m.get("at"), 0));
            if (n >= 0) { d.update("cards", cv, "n=?", new String[] { String.valueOf(n) }); d.delete("cards_fts", "docid=?", new String[] { String.valueOf(n) }); }
            else n = d.insertOrThrow("cards", null, cv);
            ContentValues fv = new ContentValues();
            fv.put("docid", n); fv.put("sig", c.sig); /* Model-free retrieval also indexes Core-authored ICM. This lets a query find a proven fix by its intent,
               environment or method even when the exact error wording differs. Keep the original card JSON untouched. */
            Object io = m.get("icm");
            String icmText = "";
            if (io instanceof Map) {
                Map<?, ?> im = (Map<?, ?>) io;
                icmText = " " + String.valueOf(im.get("intent") == null ? "" : im.get("intent"))
                    + " " + String.valueOf(im.get("context") == null ? "" : im.get("context"))
                    + " " + String.valueOf(im.get("method") == null ? "" : im.get("method"));
            }
            fv.put("etext", c.etext + icmText); fv.put("file", c.file); fv.put("code", c.code);
            d.insertOrThrow("cards_fts", null, fv);
            if (!merged) trim(d, c.kind, lesson ? MAX_LESSONS : MAX_CARDS);
            d.setTransactionSuccessful();
        } finally { d.endTransaction(); }
        Map<String, Object> a = yes(); a.put("id", id); a.put("merged", merged); if (retired > 0) a.put("retired", (double) retired);
        return a;
    }

    /* the lessons a proven fix contradicts: the change they say failed is the change that fixed the same error */
    private static int retire(SQLiteDatabase d, String ckey) {
        String drop = "SELECT n FROM cards WHERE kind='lesson' AND ckey=?";
        d.execSQL("DELETE FROM cards_fts WHERE docid IN (" + drop + ")", new Object[] { ckey });
        return d.delete("cards", "kind='lesson' AND ckey=?", new String[] { ckey });
    }

    /* past its kind's limit the cards seen least and longest ago go first, so a flood from one loop cannot grow the file for
       ever, and failures never push proven fixes out */
    private static void trim(SQLiteDatabase d, String kind, int max) {
        Cursor q = d.rawQuery("SELECT COUNT(*) FROM cards WHERE kind=?", new String[] { kind });
        long total; try { total = q.moveToFirst() ? q.getLong(0) : 0; } finally { q.close(); }
        if (total <= max) return;
        String drop = "SELECT n FROM cards WHERE kind='" + ("lesson".equals(kind) ? "lesson" : "fix") + "' ORDER BY count ASC, at ASC LIMIT " + (total - max);
        d.execSQL("DELETE FROM cards_fts WHERE docid IN (" + drop + ")");
        d.execSQL("DELETE FROM cards WHERE n IN (" + drop + ")");
    }

    static Map<String, Object> search(SQLiteDatabase d, Map<String, Object> a) {
        Object qo = a.get("q"), lo = a.get("lang"), lim = a.get("limit"), ko = a.get("kind");
        String lang = lo instanceof String ? ((String) lo).toLowerCase(java.util.Locale.ROOT) : "";
        String kind = ko == null ? "fix" : String.valueOf(ko);
        if (!LibCards.in(LibCards.KINDS, kind)) throw new IllegalArgumentException("kind must be fix or lesson");
        int limit = lim instanceof Number ? Math.max(1, Math.min(MAX_LIMIT, ((Number) lim).intValue())) : DEFAULT_LIMIT;
        final List<String> terms = LibCards.terms(qo instanceof String ? (String) qo : "");
        Cursor q;
        if (terms.isEmpty()) {   /* no words: the newest cards (a list view) */
            q = lang.isEmpty() ? d.rawQuery("SELECT json, count, '', '', '', '' FROM cards WHERE kind=? ORDER BY at DESC LIMIT " + limit, new String[] { kind })
                : d.rawQuery("SELECT json, count, '', '', '', '' FROM cards WHERE kind=? AND lang=? ORDER BY at DESC LIMIT " + limit, new String[] { kind, lang });
        } else {
            String sql = "SELECT c.json, c.count, f.sig, f.etext, f.file, f.code FROM cards_fts f JOIN cards c ON c.n = f.docid WHERE cards_fts MATCH ? AND c.kind=?"
                + (lang.isEmpty() ? "" : " AND c.lang=?") + " LIMIT " + CANDIDATES;
            String m = LibCards.match(terms);
            q = d.rawQuery(sql, lang.isEmpty() ? new String[] { m, kind } : new String[] { m, kind, lang });
        }
        final List<Object[]> hits = new ArrayList<Object[]>();   /* {score, count, at, json} */
        try {
            while (q.moveToNext()) {
                double sc = LibCards.score(terms, q.getString(2), q.getString(3), q.getString(4), q.getString(5), q.getLong(1));
                Map<String, Object> card = asMap(q.getString(0));
                hits.add(new Object[] { sc, q.getLong(1), LibCards.num(card.get("at"), 0), q.getString(0) });
            }
        } finally { q.close(); }
        if (!terms.isEmpty()) Collections.sort(hits, new Comparator<Object[]>() {
            @Override public int compare(Object[] x, Object[] y) {
                int relevance = Double.compare((Double) y[0], (Double) x[0]);
                if (relevance != 0) return relevance;
                int confirmations = Long.compare((Long) y[1], (Long) x[1]);
                return confirmations != 0 ? confirmations : Double.compare((Double) y[2], (Double) x[2]);
            }
        });
        List<Object> cards = new ArrayList<Object>(); int size = 0; boolean more = false;
        for (Object[] h : hits) {
            if (cards.size() >= limit) break;
            String js = (String) h[3];
            if (!cards.isEmpty() && size + js.length() > ANSWER_BUDGET) { more = true; break; }
            cards.add(asMap(js)); size += js.length();
        }
        Map<String, Object> out = yes(); out.put("cards", cards); if (more) out.put("more", true);
        return out;
    }

    static Map<String, Object> get(SQLiteDatabase d, String id) {
        if (id == null || id.isEmpty() || id.length() > 64) return no("id is missing");
        Cursor q = d.rawQuery("SELECT json FROM cards WHERE id=?", new String[] { id });
        try {
            if (!q.moveToFirst()) return no("no card " + id);
            Map<String, Object> out = yes(); out.put("card", asMap(q.getString(0))); return out;
        } finally { q.close(); }
    }

    static Map<String, Object> stats(SQLiteDatabase d) {
        Map<String, Object> out = yes(), byLang = new LinkedHashMap<String, Object>(), bySource = new LinkedHashMap<String, Object>();
        Map<String, Object> byKind = new LinkedHashMap<String, Object>(), byOutcome = new LinkedHashMap<String, Object>();
        long total = 0;
        Cursor q = d.rawQuery("SELECT lang, COUNT(*) FROM cards WHERE kind='fix' GROUP BY lang ORDER BY lang", null);
        try { while (q.moveToNext()) { byLang.put(q.getString(0), (double) q.getLong(1)); total += q.getLong(1); } } finally { q.close(); }
        q = d.rawQuery("SELECT source, COUNT(*) FROM cards WHERE kind='fix' GROUP BY source ORDER BY source", null);
        try { while (q.moveToNext()) bySource.put(q.getString(0), (double) q.getLong(1)); } finally { q.close(); }
        q = d.rawQuery("SELECT kind, COUNT(*) FROM cards GROUP BY kind ORDER BY kind", null);
        try { while (q.moveToNext()) byKind.put(q.getString(0), (double) q.getLong(1)); } finally { q.close(); }
        q = d.rawQuery("SELECT json FROM cards WHERE kind='lesson'", null);
        try { while (q.moveToNext()) { Object o = asMap(q.getString(0)).get("outcome"); String k = o == null ? "?" : String.valueOf(o); byOutcome.put(k, LibCards.num(byOutcome.get(k), 0) + 1); } } finally { q.close(); }
        out.put("total", (double) total); out.put("byLang", byLang); out.put("bySource", bySource); out.put("byKind", byKind); out.put("byOutcome", byOutcome);
        return out;
    }

    /* ---------- small helpers ---------- */

    @SuppressWarnings("unchecked")
    private static Map<String, Object> args(String v) {
        if (v == null || v.isEmpty()) return new LinkedHashMap<String, Object>();
        Object o;
        try { o = PortRules.parse(v); } catch (IllegalArgumentException e) { throw new IllegalArgumentException("not JSON: " + e.getMessage()); }
        if (!(o instanceof Map)) throw new IllegalArgumentException("arguments are a JSON object");
        return (Map<String, Object>) o;
    }
    /* a stored card is Core's own JSON: it always parses; an empty map only if the file was damaged */
    @SuppressWarnings("unchecked")
    private static Map<String, Object> asMap(String js) {
        try { Object o = PortRules.parse(js); return o instanceof Map ? (Map<String, Object>) o : new LinkedHashMap<String, Object>(); }
        catch (IllegalArgumentException e) { return new LinkedHashMap<String, Object>(); }
    }
    private static Map<String, Object> yes() { Map<String, Object> m = new LinkedHashMap<String, Object>(); m.put("ok", true); return m; }
    private static Map<String, Object> no(String why) { Map<String, Object> m = yes(); m.put("ok", false); m.put("why", why); return m; }
}
