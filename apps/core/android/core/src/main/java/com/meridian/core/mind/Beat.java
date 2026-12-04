package com.meridian.core.mind;

import android.content.Context;
import android.os.SystemClock;

import com.meridian.core.data.FamilyDataProvider;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * 3.0.32 The pulse (docs/plans/living-meridian.md step 2). Every node of the organism (docs/ports.json "organism",
 * generated into Organism.java) that runs writes one beat on its app's keyed port tlm.beat.<app>: when it ran, whether it
 * ended well, how long it took, a note, and its last error with its time. Core's own nodes write tlm.beat through mark();
 * the apps append to evr.beat through MeridianBus.beat(). judge() is pure and tested: it says what the beat means for that node's cadence, and Health
 * turns LATE, FAILING and NEVER into findings with the node's real repair or the manual's answer.
 */
public final class Beat {
    private Beat() { }

    /** a beat is rewritten only when ok or the error changes, or when the last one is this old */
    static final long MIN_GAP = 10 * 60_000L;

    /** A node of Core ran. ok: it ended well; ms: how long; note: what it did (short); err: why it failed (null when ok). */
    public static void mark(Context c, String id, boolean ok, long ms, String note, String err) {
        try {
            long now = System.currentTimeMillis();
            JSONObject prev = null;
            String p = FamilyDataProvider.portData(c, "tlm.beat", id);
            if (p != null) prev = new JSONObject(p);
            String e = ok ? null : Mind.clip(err == null || err.isEmpty() ? "failed" : err, 240);
            if (prev != null && prev.optBoolean("ok") == ok && !prev.optBoolean("off") && (ok || e.equals(prev.optString("err")))
                && now - prev.optLong("at") < MIN_GAP) return;
            JSONObject b = new JSONObject().put("id", id).put("at", now).put("ok", ok).put("ms", Math.max(0, ms));
            if (note != null && !note.isEmpty()) b.put("note", Mind.clip(note, 160));
            if (!ok) b.put("err", e).put("errAt", now);
            else if (prev != null && prev.has("err")) b.put("err", prev.optString("err")).put("errAt", prev.optLong("errAt"));   /* the last error stays known */
            FamilyDataProvider.publish(c, "tlm.beat", id, b.toString());
        } catch (Throwable t) { android.util.Log.w("MeridianBeat", "no beat for " + id, t); }
    }

    /** The owner switched a node off (or on again): Health then says it is off, not that it is late. */
    public static void off(Context c, String id, boolean off) {
        try {
            JSONObject b = new JSONObject().put("id", id).put("at", System.currentTimeMillis()).put("ok", true).put("off", off);
            FamilyDataProvider.publish(c, "tlm.beat", id, b.toString());
        } catch (Throwable t) { android.util.Log.w("MeridianBeat", "no beat for " + id, t); }
    }

    /* ---------------------------------------------------------------- what a beat means (pure, tested) */

    /**
     * OK, LATE, FAILING, OFF, NEVER, IDLE or DORMANT. runs and everyMin come from the node; beat is its last beat or null;
     * upMs is how long the phone has been on. A node with a cadence (daily, weekly) is LATE only when it missed more than half
     * a period more than it should and the phone was on all that time; one that has never beaten is NEVER only then too.
     * Nodes without a cadence (on demand, while Core is open, always) are never late: their last result is all there is.
     */
    static String judge(String runs, long everyMin, JSONObject beat, long now, long upMs) {
        if ("dormant".equals(runs)) return "DORMANT";
        boolean cadence = ("daily".equals(runs) || "weekly".equals(runs)) && everyMin > 0;
        long allow = everyMin * 60_000L * 3 / 2;
        if (beat == null) return cadence && upMs > allow ? "NEVER" : "IDLE";
        if (beat.optBoolean("off")) return "OFF";
        if (!beat.optBoolean("ok", true)) return "FAILING";
        if (cadence && now - beat.optLong("at") > allow && upMs > allow) return "LATE";
        return "OK";
    }

    /** "26 h" or "4 days" */
    static String span(long ms) {
        long h = Math.max(1, ms / 3_600_000L);
        return h < 72 ? h + " h" : (h / 24) + " days";   /* up to three days in hours: "50 h" says more than "2 days" */
    }

    /** The sentence Health and Aurora say for a node in that state; null when there is nothing to say. */
    static String sentence(String state, String name, long everyMin, JSONObject beat, long now) {
        String every = everyMin >= 10080 ? "every week" : everyMin >= 1440 ? "every day" : "every " + everyMin + " min";
        switch (state) {
            case "LATE": return name + " has not run for " + span(now - beat.optLong("at")) + " (it should run " + every + ").";
            case "NEVER": return name + " has never run on this phone (it should run " + every + ").";
            case "FAILING": return name + " failed: " + beat.optString("err", "no reason given") + ".";
            default: return null;
        }
    }

    /* ---------------------------------------------------------------- reading every beat */

    /** every node with its beat (null when it has none) and what it means now */
    public static JSONArray all(Context c) {
        JSONArray out = new JSONArray();
        long now = System.currentTimeMillis(), up = SystemClock.elapsedRealtime();
        JSONObject beats = new JSONObject(), home = new JSONObject();
        try { for (String[] n : Organism.NODES) home.put(n[0], n[3]); } catch (Throwable ignored) { }
        /* Core's own nodes (tlm.beat), then the apps' (evr.beat): per node the newest, and an app's only for a node that lives in it */
        for (String port : new String[] { "port.tlm.beat", "port.evr.beat" }) {
            try {
                for (String env : FamilyDataProvider.values(c, port)) {
                    JSONObject e = new JSONObject(env);
                    Object d = e.opt("data");
                    if (!(d instanceof JSONObject)) continue;
                    JSONObject b = (JSONObject) d; String id = b.optString("id");
                    String from = port.endsWith("tlm.beat") ? "core" : e.optString("from");
                    if (id.isEmpty() || !from.equals(home.optString(id, "?"))) continue;
                    JSONObject had = beats.optJSONObject(id);
                    if (had == null || had.optLong("at") < b.optLong("at")) beats.put(id, b);
                }
            } catch (Throwable t) { android.util.Log.w("MeridianBeat", port + " not read", t); }
        }
        for (String[] n : Organism.NODES) {
            try {
                long every = Long.parseLong(n[5]);
                JSONObject b = beats.optJSONObject(n[0]);
                String st = judge(n[4], every, b, now, up);
                out.put(new JSONObject().put("id", n[0]).put("name", n[1]).put("kind", n[2]).put("home", n[3]).put("runs", n[4])
                    .put("everyMin", every).put("repair", n[6]).put("manual", n[7]).put("state", st)
                    .put("beat", b == null ? JSONObject.NULL : b).put("say", sentence(st, n[1], every, b, now) == null ? JSONObject.NULL : sentence(st, n[1], every, b, now)));
            } catch (Throwable t) { android.util.Log.w("MeridianBeat", "node " + n[0] + " not judged", t); }
        }
        return out;
    }

    /** the node's Health repair id ("" when it has none) */
    static String repairOf(String id) {
        for (String[] n : Organism.NODES) if (n[0].equals(id)) return n[6];
        return "";
    }
}
