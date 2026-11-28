package com.meridian.hub;

import android.content.Context;
import android.database.ContentObserver;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.meridian.core.data.FamilyDataProvider;

import java.util.HashSet;
import java.util.Set;

/**
 * 2026-11-16: window.MeridianData on Core's own page (the 3D menu and its Settings), with the same methods the four apps have
 * (com.meridian.port.Data), so the same meridian-learn.js runs here for the Merge review. Core owns the data, so this calls
 * FamilyDataProvider.handle() directly instead of going through the provider and its permission check.
 */
final class HubData {
    private final Context ctx;
    private final WebView web;
    private final Set<String> watched = new HashSet<String>();

    HubData(Context c, WebView w) { ctx = c.getApplicationContext(); web = w; }

    private Bundle call(String method, String ns, String k, String v, String t) {
        Bundle x = new Bundle();
        if (k != null) x.putString("k", k);
        if (v != null) x.putString("v", v);
        if (t != null) x.putString("t", t);
        try { return FamilyDataProvider.handle(ctx, method, ns, x); } catch (Throwable e) { return null; }
    }
    private static boolean err(Bundle b) { return b == null || b.getString("err") != null; }

    @JavascriptInterface public String available() { return "1"; }
    @JavascriptInterface public String get(String ns, String k) { Bundle b = call("get", ns, k, null, null); return b == null || b.getString("v") == null ? "" : b.getString("v"); }
    @JavascriptInterface public String put(String ns, String k, String v) { return err(call("put", ns, k, v, null)) ? "" : "ok"; }
    @JavascriptInterface public String del(String ns, String k) { return err(call("del", ns, k, null, null)) ? "" : "ok"; }
    @JavascriptInterface public String list(String ns) { Bundle b = call("list", ns, null, null, null); return b == null || b.getString("v") == null ? "{}" : b.getString("v"); }
    @JavascriptInterface public String since(String ns, String cursor) { Bundle b = call("since", ns, cursor == null ? "" : cursor, null, null); return b == null || b.getString("v") == null ? "" : b.getString("v"); }
    @JavascriptInterface public String putIf(String ns, String k, String v, String t) {
        Bundle b = call("putif", ns, k, v, t == null ? "0" : t);
        if (err(b)) return "";
        try {
            org.json.JSONObject o = new org.json.JSONObject();
            if (b.getBoolean("ok", false)) { o.put("ok", true); o.put("t", b.getString("t")); }
            else if (b.getBoolean("conflict", false)) { o.put("conflict", true); o.put("t", b.getString("t")); if (b.getString("v") != null) o.put("v", b.getString("v")); }
            else return "";
            return o.toString();
        } catch (Throwable e) { return ""; }
    }
    /* 2026-11-17: Core's own port writes from its page (the Premium switch, prm.premium). The same PortRules check as every
       app, as app "core"; the answer has the shape of com.meridian.port.Data.pub, so meridian-bus.js reads it the same way. */
    @JavascriptInterface public String pub(String port, String json) {
        Bundle b = null;
        try { b = FamilyDataProvider.publish(ctx, port, json); } catch (Throwable e) { b = null; }
        try {
            org.json.JSONObject o = new org.json.JSONObject();
            if (b == null) { o.put("ok", false); o.put("why", "Core could not write the port"); }
            else if (b.getString("err") != null) { o.put("ok", false); o.put("why", b.getString("err")); }
            else { o.put("ok", b.getBoolean("ok", false)); if (b.getString("seq") != null) o.put("seq", Long.parseLong(b.getString("seq"))); }
            return o.toString();
        } catch (Throwable e) { return "{\"ok\":false}"; }
    }
    /* 3.0.10: a request to an app's cmd port from Core's own page (the Deck: a question for Chat, a page of another app),
       as app "core", the same rules as every app; wake: true opens that app (FamilyDataProvider.wakeFor) */
    @JavascriptInterface public String send(String port, String json) {
        Bundle b = call("send", "port." + port, null, json, null);
        return b == null ? "{\"ok\":false}" : b.getString("err") != null ? "{\"ok\":false,\"why\":" + org.json.JSONObject.quote(b.getString("err")) + "}" : "{\"ok\":true}";
    }
    /* 2026-11-17: the family's fix library on Core's own page (Settings > Knowledge shows what the apps proved). Read only:
       Core's page is app "core", which LibStore does not let add cards. Same answer shape as com.meridian.port.Data.lib. */
    /* 3.0.00: Core's Mind on Core's own page (as app "core") and the Caretaker: state, run now, the file answer, restore */
    @JavascriptInterface public String mind(String op, String json) {
        if (op == null || !op.matches("[a-z]{1,16}")) return "{\"ok\":false,\"why\":\"unknown Mind method\"}";
        try { return com.meridian.core.mind.Mind.coreCall(ctx, "mind." + op, new org.json.JSONObject(json == null || json.isEmpty() ? "{}" : json)).toString(); }
        catch (Throwable e) { return "{\"ok\":false}"; }
    }
    /* 3.0.00: the mirror on Core's own page, the same two calls the apps have (com.meridian.port.Data): the knowledge pack and
       every other section come from the one copy in this process */
    @JavascriptInterface public String mirrorIndex(String want) { return com.meridian.core.mind.Mind.mirrorIndex(ctx); }
    @JavascriptInterface public String mirrorSection(String name) {
        if (name == null || !name.matches("[a-z]{1,16}")) return "";
        com.meridian.core.mind.Mind.mirrorIndex(ctx);
        return com.meridian.core.mind.Mirror.section(name);
    }
    /* 3.0.00: Core · Translator on Core's own page (as app "core"): status, prepare (download the Croatian pack), translate, detect */
    @JavascriptInterface public String lang(String op, String json) {
        if (op == null || !op.matches("[a-z]{1,16}")) return "{\"ok\":false,\"why\":\"unknown Translator method\"}";
        android.os.Bundle x = new android.os.Bundle(); x.putString("v", json == null || json.isEmpty() ? "{}" : json);
        android.os.Bundle b = com.meridian.core.lang.Lang.handle(ctx, "lang." + op, x, "core");
        return b == null || b.getString("v") == null ? "{\"ok\":false}" : b.getString("v");
    }
    /* 3.0.00: the Constitution (rules, version, SHA-256, suspension) and Survival Mode (state, deep check) on Core's page */
    @JavascriptInterface public String constitution() { return com.meridian.core.mind.Constitution.summary(ctx).toString(); }
    @JavascriptInterface public String suspend(boolean on) { com.meridian.core.mind.Constitution.suspend(ctx, on); return "{\"ok\":true}"; }
    @JavascriptInterface public String health(boolean deep) {
        if (!deep) return com.meridian.core.mind.Health.publish(ctx).toString();
        new Thread(new Runnable() { public void run() { com.meridian.core.mind.Health.deepCheck(ctx); } }, "meridian-health").start();
        return "{\"ok\":true,\"started\":true}";
    }
    /** 3.0.00 Settings › Health (core.mind.Maintenance): state, repair, leave, mode (read / write). Core's own page only. */
    @JavascriptInterface public String maint(String op, String json) {
        try {
            org.json.JSONObject a = new org.json.JSONObject(json == null || json.isEmpty() ? "{}" : json);
            final String id = a.optString("id");
            if ("repair".equals(op)) {
                if (!id.matches("[a-z:?0-9a-f-]{1,40}")) return "{\"ok\":false,\"why\":\"unknown problem\"}";
                new Thread(new Runnable() { public void run() { com.meridian.core.mind.Maintenance.repair(ctx, id, "owner"); } }, "meridian-maint").start();
                return "{\"ok\":true,\"started\":true}";
            }
            if ("leave".equals(op)) { com.meridian.core.mind.Maintenance.leave(ctx, id); return "{\"ok\":true}"; }
            if ("mode".equals(op)) { com.meridian.core.mind.Maintenance.setMode(ctx, a.optString("mode")); if ("write".equals(a.optString("mode"))) new Thread(new Runnable() { public void run() { com.meridian.core.mind.Maintenance.auto(ctx); } }, "meridian-maint").start(); }
            else if (!"state".equals(op)) return "{\"ok\":false,\"why\":\"unknown method\"}";
            return com.meridian.core.mind.Maintenance.state(ctx).toString();
        } catch (Throwable e) { return "{\"ok\":false}"; }
    }
    @JavascriptInterface public String care(String op) {
        try {
            /* a run can take up to a minute: it runs on its own thread; the page reads the state again when tlm.care changes */
            if ("run".equals(op)) { new Thread(new Runnable() { public void run() { try { com.meridian.core.mind.Caretaker.run(ctx, false, true); } catch (Throwable t) { } } }, "meridian-care").start(); return "{\"ok\":true,\"started\":true}"; }
            if ("once".equals(op) || "always".equals(op) || "off".equals(op)) { com.meridian.core.mind.Caretaker.answerFromPage(ctx, op); return "{\"ok\":true}"; }
            return com.meridian.core.mind.Caretaker.state(ctx);
        } catch (Throwable e) { return "{}"; }
    }
    @JavascriptInterface public String lib(String op, String json) {
        if (op == null || !op.matches("[a-z]{1,16}")) return "{\"ok\":false,\"why\":\"unknown library method\"}";
        Bundle b = call("lib." + op, "lib", null, json == null ? "" : json, null);
        return b == null || b.getString("v") == null ? "" : b.getString("v");
    }
    @JavascriptInterface
    public String watch(final String ns) {
        synchronized (watched) { if (!watched.add(ns)) return "ok"; }
        try {
            ctx.getContentResolver().registerContentObserver(Uri.parse("content://" + FamilyDataProvider.AUTHORITY + "/" + ns), false,
                new ContentObserver(new Handler(Looper.getMainLooper())) {
                    @Override public void onChange(boolean self) {
                        try { web.evaluateJavascript("window.__meridianData&&window.__meridianData(" + org.json.JSONObject.quote(ns) + ")", null); } catch (Throwable t) { }
                    }
                });
            return "ok";
        } catch (Throwable t) { synchronized (watched) { watched.remove(ns); } return ""; }
    }
}
