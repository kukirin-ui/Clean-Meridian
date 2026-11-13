package com.meridian.core.data;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.net.Uri;
import android.os.Bundle;

import org.json.JSONObject;

/**
 * 2.5.0: the family's shared data, owned by Meridian Core (content://com.meridian.core.data). Only apps signed with the family key
 * (holding com.meridian.permission.FAMILY_PREFS) can use it; call() checks that itself, because Android does not for call().
 *
 * One table of (namespace, key, value, time). Used through ContentResolver.call(uri, method, namespace, extras):
 *   get   {k}        -> {v}            the value, or no "v"
 *   put   {k, v}     -> {ok}
 *   del   {k}        -> {ok}
 *   list  -          -> {v: JSON}      {key: value} of the namespace, newest first
 *   add   {v}        -> {k}            a new entry with a time key (inbox entries); the namespace keeps the newest 100
 *   clear -          -> {ok}
 * Each change notifies content://com.meridian.core.data/<namespace>, so an open app sees it at once (no polling).
 * Namespaces in use: brain (Chat's current model), learned (learned cards), commands (each app's published commands),
 * inbox.<app> (results and notes for that app).
 */
public class FamilyDataProvider extends ContentProvider {
    public static final String AUTHORITY = "com.meridian.core.data";
    private static final String PERM = "com.meridian.permission.FAMILY_PREFS";
    private static final int KEEP = 100;
    private Db db;
    private static Db shared;

    /** One database for the provider and Core's own code (WorkService writes job progress here). */
    static synchronized Db open(Context c) { if (shared == null) shared = new Db(c.getApplicationContext()); return shared; }

    /** Core's own writes (no permission check: same app). */
    public static void write(Context c, String ns, String k, String v) {
        ContentValues cv = new ContentValues(); cv.put("ns", ns); cv.put("k", k); cv.put("v", v); cv.put("t", System.currentTimeMillis());
        open(c).getWritableDatabase().insertWithOnConflict("data", null, cv, SQLiteDatabase.CONFLICT_REPLACE);
        try { c.getContentResolver().notifyChange(Uri.parse("content://" + AUTHORITY + "/" + ns), null); } catch (Throwable t) { }
    }

    public static String read(Context c, String ns, String k) {
        Cursor q = open(c).getWritableDatabase().rawQuery("SELECT v FROM data WHERE ns=? AND k=?", new String[] { ns, k });
        try { return q.moveToFirst() ? q.getString(0) : null; } finally { q.close(); }
    }

    private static final class Db extends SQLiteOpenHelper {
        Db(Context c) { super(c, "family-data.db", null, 1); }
        @Override public void onCreate(SQLiteDatabase d) {
            d.execSQL("CREATE TABLE data (ns TEXT NOT NULL, k TEXT NOT NULL, v TEXT, t INTEGER NOT NULL, PRIMARY KEY (ns, k))");
        }
        @Override public void onUpgrade(SQLiteDatabase d, int o, int n) { }
    }

    @Override public boolean onCreate() { db = open(getContext()); return true; }

    private void notifyNs(String ns) {
        try { getContext().getContentResolver().notifyChange(Uri.parse("content://" + AUTHORITY + "/" + ns), null); } catch (Throwable t) { }
    }

    @Override
    public Bundle call(String method, String ns, Bundle x) {
        if (getContext().checkCallingOrSelfPermission(PERM) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("FAMILY_PREFS needed");
        Bundle out = new Bundle();
        if (ns == null || ns.length() == 0 || ns.length() > 64) { out.putString("err", "namespace"); return out; }
        String k = x == null ? null : x.getString("k"), v = x == null ? null : x.getString("v");
        SQLiteDatabase d = db.getWritableDatabase();
        long now = System.currentTimeMillis();
        if ("get".equals(method)) {
            Cursor c = d.rawQuery("SELECT v FROM data WHERE ns=? AND k=?", new String[] { ns, k == null ? "" : k });
            try { if (c.moveToFirst()) out.putString("v", c.getString(0)); } finally { c.close(); }
        } else if ("put".equals(method) && k != null) {
            ContentValues cv = new ContentValues(); cv.put("ns", ns); cv.put("k", k); cv.put("v", v); cv.put("t", now);
            d.insertWithOnConflict("data", null, cv, SQLiteDatabase.CONFLICT_REPLACE); out.putBoolean("ok", true); notifyNs(ns);
        } else if ("del".equals(method) && k != null) {
            d.delete("data", "ns=? AND k=?", new String[] { ns, k }); out.putBoolean("ok", true); notifyNs(ns);
        } else if ("list".equals(method)) {
            JSONObject o = new JSONObject();
            Cursor c = d.rawQuery("SELECT k, v FROM data WHERE ns=? ORDER BY t DESC", new String[] { ns });
            try { while (c.moveToNext()) o.put(c.getString(0), c.getString(1)); } catch (Throwable t) { } finally { c.close(); }
            out.putString("v", o.toString());
        } else if ("add".equals(method)) {
            String key = now + "-" + Integer.toHexString((int) (Math.random() * 0xffff));
            ContentValues cv = new ContentValues(); cv.put("ns", ns); cv.put("k", key); cv.put("v", v); cv.put("t", now);
            d.insert("data", null, cv);
            d.execSQL("DELETE FROM data WHERE ns=? AND k NOT IN (SELECT k FROM data WHERE ns=? ORDER BY t DESC LIMIT " + KEEP + ")", new Object[] { ns, ns });
            out.putString("k", key); notifyNs(ns);
        } else if ("clear".equals(method)) {
            d.delete("data", "ns=?", new String[] { ns }); out.putBoolean("ok", true); notifyNs(ns);
        } else out.putString("err", "method");
        return out;
    }

    /* call() is the API; the cursor methods are not used */
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
    @Override public String getType(Uri u) { return null; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
