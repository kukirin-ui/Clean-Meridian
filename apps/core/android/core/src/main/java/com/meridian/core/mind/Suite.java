package com.meridian.core.mind;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * 3.0.00: the owner's family settings, one record for all five apps (Core publishes it on prm.suite; Mind.suite stores it).
 *
 *   helpers  one switch per app's model-free helper (Core's Reasoner, Chat's Concierge, Parallel's Technician, Gaming's Tuner,
 *            NullCloud's Librarian). Off means that helper does not act or advise; the app, its ports, its link to Core and the
 *            family's data keep working, and every workflow skips the step and says so instead of stopping.
 *   heat     Heat Guard: the owner's limits (battery, CPU, GPU, AP in °C). A model pauses when a reading reaches its limit.
 *   safe     Safeguard: the readings a paused model waits for before it resumes. Always at least 2 °C under Heat Guard.
 * The limits are safety guards, not a helper: switching a helper off never switches them off.
 *
 * Pure Java (no Android), so the rules are tested on any JVM.
 */
public final class Suite {
    private Suite() { }

    public static final String[] APPS = { "core", "chat", "parallel", "gaming", "nullcloud" };
    public static final String[] SENSORS = { "batt", "cpu", "gpu", "ap" };
    /** the ranges the owner can choose, per sensor in SENSORS order (the same ranges Chat's Phone page has always offered) */
    static final int[][] HEAT = { { 30, 65 }, { 50, 100 }, { 50, 100 }, { 45, 95 } };
    static final int[][] SAFE = { { 25, 60 }, { 40, 95 }, { 40, 95 }, { 35, 90 } };
    /** Safeguard stays this far under Heat Guard, so a paused model does not resume at the very limit that paused it */
    static final int GAP = 2;

    public static final class State {
        public final Map<String, Boolean> helpers = new LinkedHashMap<>();
        public boolean heatOn, safeOn = true;
        public final int[] heat = { 45, 85, 80, 75 }, safe = { 38, 70, 65, 60 };
        /** when the owner last changed something (0: never, the defaults are in force) */
        public long at;

        public State() { for (String a : APPS) helpers.put(a, true); }

        public boolean helperOn(String app) { Boolean b = helpers.get(app); return b == null || b; }
    }

    static int idx(String[] all, String s) {
        for (int i = 0; i < all.length; i++) if (all[i].equals(s)) return i;
        return -1;
    }

    /** One helper switch. Returns null when applied, else why it was refused. */
    public static String helper(State s, String app, boolean on) {
        String a = app == null ? "" : app.trim().toLowerCase(Locale.ROOT);
        if (idx(APPS, a) < 0) return "unknown app " + app;
        s.helpers.put(a, on);
        return null;
    }

    /** Heat Guard or Safeguard on or off. side: "heat" or "safe". */
    public static String guard(State s, String side, boolean on) {
        if ("heat".equals(side)) s.heatOn = on;
        else if ("safe".equals(side)) s.safeOn = on;
        else return "side must be heat or safe";
        return null;
    }

    /**
     * One limit in °C. The value is kept inside the sensor's range, and Safeguard is kept at least GAP under Heat Guard:
     * raising Safeguard to the limit stops at limit - GAP; lowering Heat Guard pulls Safeguard down with it.
     */
    public static String limit(State s, String side, String sensor, double value) {
        int k = idx(SENSORS, sensor);
        if (k < 0) return "unknown sensor " + sensor;
        if (Double.isNaN(value) || Double.isInfinite(value)) return "a limit is a number of °C";
        int v = (int) Math.round(value);
        if ("heat".equals(side)) {
            v = clamp(v, HEAT[k]);
            s.heat[k] = v;
            if (s.safe[k] > v - GAP) s.safe[k] = Math.max(SAFE[k][0], v - GAP);
        } else if ("safe".equals(side)) {
            v = clamp(v, SAFE[k]);
            s.safe[k] = Math.min(v, s.heat[k] - GAP);
        } else return "side must be heat or safe";
        return null;
    }

    static int clamp(int v, int[] r) { return Math.max(r[0], Math.min(r[1], v)); }
}
