package com.meridian.hub;

import android.content.Context;
import android.content.Intent;
import android.webkit.JavascriptInterface;

import org.json.JSONObject;

/**
 * 3.0.00: window.MeridianWork on Core's own page, the same as in the four apps (shared/java/port Work): it hands work to
 * Core's WorkService as app "core", and the result comes back in Core's tlm.work.core port. With it Core's page has
 * Meridian's voice (the Voice studio in Settings, Aurora) like the other apps.
 */
final class HubWork {
    private final Context ctx;

    HubWork(Context c) { ctx = c.getApplicationContext(); }

    @JavascriptInterface public String available() { return "1"; }
    @JavascriptInterface public String app() { return "core"; }

    @JavascriptInterface
    public String start(String kind, String id, String json) {
        try {
            JSONObject o = new JSONObject(json == null || json.length() == 0 ? "{}" : json);
            Intent i = intent(kind, id);
            for (String k : new String[] { "url", "body", "headers", "cmd", "script", "job", "path" }) if (o.has(k)) i.putExtra(k, o.optString(k));
            if (o.has("stream")) i.putExtra("stream", o.optBoolean("stream"));
            if (o.has("on")) i.putExtra("on", o.optBoolean("on"));
            ctx.startForegroundService(i);
            return "ok";
        } catch (Throwable t) { return ""; }
    }

    @JavascriptInterface
    public String cancel(String id) {
        try { ctx.startForegroundService(intent("cancel", id)); return "ok"; } catch (Throwable t) { return ""; }
    }

    private Intent intent(String kind, String id) {
        return new Intent("com.meridian.core.WORK").setClassName(ctx.getPackageName(), "com.meridian.core.work.WorkService")
            .putExtra("kind", kind).putExtra("app", "core").putExtra("id", id == null ? "" : id)
            .putExtra("who", android.app.PendingIntent.getBroadcast(ctx, 7431, new Intent("com.meridian.WHO").setPackage(ctx.getPackageName()), android.app.PendingIntent.FLAG_IMMUTABLE));
    }
}
