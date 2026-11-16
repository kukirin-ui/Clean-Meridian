package com.meridian.nullcloud;

import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;

import org.json.JSONObject;

/**
 * Meridian family link. When Meridian Chat is installed and shares its "brain", NullCloud loads no
 * model of its own: every job goes to the one model Chat runs for all five apps.
 */
final class NcFamily {
    static final String BRAIN = "content://com.meridian.chat.brain/state";

    static String brain(Context ctx) {
        Cursor c = null;
        try {
            c = ctx.getContentResolver().query(Uri.parse(BRAIN), null, null, null, null);
            if (c != null && c.moveToFirst()) {
                int i = c.getColumnIndex("json");
                String s = i >= 0 ? c.getString(i) : null;
                return s == null ? "" : s;
            }
        } catch (Throwable ignored) {
        } finally {
            if (c != null) try { c.close(); } catch (Throwable ignored) { }
        }
        return "";
    }

    /** OpenAI-style base URL of the model that should answer, or "" if none is running. */
    static String endpoint(Context ctx) {
        try {
            String b = brain(ctx);
            if (b.length() > 0) {
                JSONObject o = new JSONObject(b);
                String url = o.optString("url", "");
                if (NcNet.isLocal(url) && up(url)) return url;
            }
        } catch (Throwable ignored) { }
        String own = ctx.getSharedPreferences("nullcloud", 0).getString("v16_endpoint", "");
        if (NcNet.isLocal(own) && up(own)) return own;
        return "";
    }

    static boolean up(String base) {
        String r = NcNet.quickGet(base.replaceAll("/v1/?$", "") + "/health", 1500);
        return r.startsWith("200|");
    }

    static String open(Context ctx, String pkg, String text) {
        try {
            /* the Meridian apps, and Termux (its launcher screen, for the one-tap Connect) */
            if (pkg == null || !(pkg.startsWith("com.meridian.") || ("com.termux".equals(pkg) && (text == null || text.length() == 0)))) return "bad";
            Intent i;
            if (text != null && text.length() > 0) {
                i = new Intent("android.intent.action.SEND");
                i.setPackage(pkg);
                i.setType("text/plain");
                i.putExtra("android.intent.extra.TEXT", text);
            } else {
                i = ctx.getPackageManager().getLaunchIntentForPackage(pkg);
                if (i == null) return "missing";
            }
            i.addFlags(0x10000000);
            ctx.startActivity(i);
            return "ok";
        } catch (Throwable t) {
            return "missing";
        }
    }
}
