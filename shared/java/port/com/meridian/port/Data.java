package com.meridian.port;

import android.content.Context;
import android.database.ContentObserver;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import java.util.HashSet;
import java.util.Set;

/**
 * 2.5.0: window.MeridianData in each of the four apps: the family's shared data in Meridian Core
 * (content://com.meridian.core.data, FamilyDataProvider; signature permission FAMILY_PREFS). Direct Binder calls, no polling:
 * a namespace the page watches calls window.__meridianData(namespace) when Core says it changed.
 * Every method answers "" (or "0") when Core is not installed, so each app keeps working alone.
 */
public final class Data {
    private static final Uri BASE = Uri.parse("content://com.meridian.core.data");
    private final WebView web;
    private final Context ctx;
    private final Set<String> watched = new HashSet<String>();

    Data(WebView w) { web = w; ctx = w.getContext().getApplicationContext(); }

    private Bundle call(String method, String ns, String k, String v) { return call(method, ns, k, v, null); }
    private Bundle call(String method, String ns, String k, String v, String t) {
        Bundle x = new Bundle();
        if (k != null) x.putString("k", k);
        if (v != null) x.putString("v", v);
        if (t != null) x.putString("t", t);
        try { return ctx.getContentResolver().call(BASE, method, ns, x); } catch (Throwable e) { return null; }
    }

    @JavascriptInterface public String available() { Bundle b = call("get", "meta", "ping", null); return b != null ? "1" : "0"; }
    @JavascriptInterface public String get(String ns, String k) { Bundle b = call("get", ns, k, null); return b == null || b.getString("v") == null ? "" : b.getString("v"); }
    @JavascriptInterface public String put(String ns, String k, String v) { return call("put", ns, k, v) != null ? "ok" : ""; }
    @JavascriptInterface public String del(String ns, String k) { return call("del", ns, k, null) != null ? "ok" : ""; }
    @JavascriptInterface public String list(String ns) { Bundle b = call("list", ns, null, null); return b == null || b.getString("v") == null ? "{}" : b.getString("v"); }
    @JavascriptInterface public String add(String ns, String v) { Bundle b = call("add", ns, null, v); return b == null || b.getString("k") == null ? "" : b.getString("k"); }
    /** 2026-11-16: the rows written after a cursor ({rows, next, more}); "" when Core does not know "since" (an older Core). */
    @JavascriptInterface public String since(String ns, String cursor) { Bundle b = call("since", ns, cursor == null ? "" : cursor, null); return b == null || b.getString("v") == null ? "" : b.getString("v"); }
    /** 2026-11-16: write only when the row's time is still t: {"ok":true,"t":..} or {"conflict":true,"v":..,"t":..}; "" when it could not ask. */
    @JavascriptInterface public String putIf(String ns, String k, String v, String t) {
        Bundle b = call("putif", ns, k, v, t == null ? "0" : t);
        if (b == null || b.getString("err") != null) return "";
        try {
            org.json.JSONObject o = new org.json.JSONObject();
            if (b.getBoolean("ok", false)) { o.put("ok", true); o.put("t", b.getString("t")); }
            else if (b.getBoolean("conflict", false)) { o.put("conflict", true); o.put("t", b.getString("t")); if (b.getString("v") != null) o.put("v", b.getString("v")); }
            else return "";
            return o.toString();
        } catch (Throwable e) { return ""; }
    }
    /* Ports (docs/ports.json): Core checks every write (PortRules) and answers {"ok":true,"seq":n} or {"ok":false,"why":..} */
    @JavascriptInterface public String pub(String port, String json) { return portAnswer(call("pub", "port." + port, null, json)); }
    @JavascriptInterface public String send(String port, String json) { return portAnswer(call("send", "port." + port, null, json)); }
    @JavascriptInterface public String log(String port, String json) { return portAnswer(call("log", "port." + port, null, json)); }
    /** key: one entry of a cmd port (its key from list), "" for all of them */
    @JavascriptInterface public String take(String port, String key) { return portAnswer(call("take", "port." + port, key == null || key.length() == 0 ? null : key, null)); }
    private static String portAnswer(Bundle b) {
        try {
            org.json.JSONObject o = new org.json.JSONObject();
            if (b == null) { o.put("ok", false); o.put("why", "Meridian Core did not answer"); }
            else if (b.getString("err") != null) { o.put("ok", false); o.put("why", "method".equals(b.getString("err")) ? "Meridian Core is older than this app: update Core" : b.getString("err")); }
            else { o.put("ok", b.getBoolean("ok", false)); if (b.getString("seq") != null) o.put("seq", Long.parseLong(b.getString("seq"))); }
            return o.toString();
        } catch (Throwable e) { return "{\"ok\":false}"; }
    }
    /**
     * 2026-11-17: the family's fix library in Core (window.MeridianLibrary, shared/web/meridian-library.js). op: put, search, get,
     * stats; json: the card or the arguments. Core answers JSON ({ok, ...} or {ok:false, why}). "" when Core did not answer (not
     * installed, not running), and {ok:false, old:true} when Core is older than the library: the page keeps the card in its queue.
     * One method for the four operations, because Core checks and shapes every answer itself.
     */
    @JavascriptInterface public String lib(String op, String json) {
        if (op == null || !op.matches("[a-z]{1,16}")) return "{\"ok\":false,\"why\":\"unknown library method\"}";
        Bundle b = call("lib." + op, "lib", null, json == null ? "" : json);
        if (b == null) return "";
        if (b.getString("v") == null) return "{\"ok\":false,\"old\":true,\"why\":\"Meridian Core is older than this app: update Core\"}";
        return b.getString("v");
    }
    @JavascriptInterface public String clear(String ns) { return call("clear", ns, null, null) != null ? "ok" : ""; }

    @JavascriptInterface
    public String watch(final String ns) {
        synchronized (watched) { if (!watched.add(ns)) return "ok"; }
        try {
            ctx.getContentResolver().registerContentObserver(Uri.parse("content://com.meridian.core.data/" + ns), false,
                new ContentObserver(new Handler(Looper.getMainLooper())) {
                    @Override public void onChange(boolean self) {
                        try { web.evaluateJavascript("window.__meridianData&&window.__meridianData(" + Port.quote(ns) + ")", null); } catch (Throwable t) { }
                    }
                });
            return "ok";
        } catch (Throwable t) { synchronized (watched) { watched.remove(ns); } return ""; }
    }
}
