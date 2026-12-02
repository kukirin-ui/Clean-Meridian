package com.meridian.hub;

import android.app.Activity;
import android.graphics.Color;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.webkit.WebView;

/** Core's page lost its renderer: what HubNavigation.onRenderProcessGone does (3.0.30: moved here unchanged, so
 *  HubNavigation is only the URL policy). */
final class HubRecovery {
    private HubRecovery() { }
    private static final long RECOVERY_WINDOW_MS = 120_000L;
    private static final int MAX_AUTOMATIC_RECOVERIES = 2;
    /* 3.0.15: the bound lives in Recovery.Window (RecoveryTest checks it); this file only acts on its answer */
    private static final com.meridian.core.mind.Recovery.Window RENDERER =
            new com.meridian.core.mind.Recovery.Window(RECOVERY_WINDOW_MS, MAX_AUTOMATIC_RECOVERIES);

    /** Renderer termination is distinct from a Java Activity crash. A dead WebView must never be reused. */
    static boolean gone(final WebView view, final android.webkit.RenderProcessGoneDetail detail) {
        org.json.JSONObject guard = null;
        try { guard = com.meridian.core.mem.MemoryGovernor.forRecord(); } catch (Throwable ignored) { }
        com.meridian.port.Crash.pageGone(view, detail, guard);
        final Activity activity = view != null && view.getContext() instanceof Activity
                ? (Activity) view.getContext() : null;
        if (activity == null) return true;

        final com.meridian.core.mind.Recovery.Step step = RENDERER.failed(System.currentTimeMillis());
        final int count = RENDERER.count();
        final boolean crashed = detail != null && detail.didCrash();

        // Always detach and destroy the renderer-dead instance before any recovery path.
        try {
            ViewGroup parent = view.getParent() instanceof ViewGroup ? (ViewGroup) view.getParent() : null;
            if (parent != null) parent.removeView(view);
        } catch (Throwable ignored) { }
        try { view.destroy(); } catch (Throwable ignored) { }

        final boolean autoRecover = step == com.meridian.core.mind.Recovery.Step.RECREATE;
        /* evidence: each renderer loss and what Core did is a Trust Ledger record (off the UI thread). A recreate is
           UNRESOLVED until the new page loads; Safe Mode is BLOCKED (automatic recovery stopped, the owner decides). */
        final android.content.Context app = activity.getApplicationContext();
        /* 3.0.15: the phone's free memory at that moment, so a kill can be tied to memory (or not) from the ledger */
        String memNow = "";
        try {
            android.app.ActivityManager am = (android.app.ActivityManager) app.getSystemService(android.content.Context.ACTIVITY_SERVICE);
            android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo(); am.getMemoryInfo(mi);
            memNow = "; free memory " + (mi.availMem >> 20) + " of " + (mi.totalMem >> 20) + " MB" + (mi.lowMemory ? " (Android: low)" : "");
        } catch (Throwable ignored) { }
        try { memNow += "; Memory Governor: " + com.meridian.core.mem.MemoryGovernor.describe(); } catch (Throwable ignored) { }
        final String mem = memNow;
        new Thread(new Runnable() { public void run() {
            try {
                com.meridian.core.mind.Mind.coreRecord(app, "recovery.renderer", "Core page renderer",
                    autoRecover ? "UNRESOLVED" : "BLOCKED",
                    (crashed ? "renderer crashed" : "renderer killed by the system") + "; failure " + count + " in "
                        + (RECOVERY_WINDOW_MS / 1000) + " s; " + (autoRecover ? "fresh Activity " + count + "/" + MAX_AUTOMATIC_RECOVERIES : "Safe Mode, automatic recovery stopped") + mem);
            } catch (Exception e) { android.util.Log.w("MeridianRecovery", "renderer recovery not recorded", e); }
        } }, "renderer-ledger").start();
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                if (autoRecover) {
                    /* 3.0.16: under memory pressure a fresh page right away would be ended again; wait a moment first */
                    long wait = 0L;
                    try { wait = com.meridian.core.mem.MemRules.recreateDelayMs(com.meridian.core.mem.MemoryGovernor.state()); } catch (Throwable ignored) { }
                    Runnable again = new Runnable() { public void run() { try { if (!activity.isFinishing()) activity.recreate(); } catch (Throwable t) { showFallback(activity); } } };
                    if (wait > 0L) {
                        try {
                            TextView t = new TextView(activity);
                            t.setText("Android ended Core's page to free memory. It comes back in a moment.");
                            t.setTextColor(Color.rgb(205, 212, 225)); t.setTextSize(15f); t.setPadding(48, 48, 48, 48);
                            t.setGravity(android.view.Gravity.CENTER); t.setBackgroundColor(Color.rgb(7, 9, 16));
                            activity.setContentView(t);
                        } catch (Throwable ignored) { }
                        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(again, wait);
                    } else again.run();
                } else {
                    showFallback(activity);
                }
            }
        });
        return true;
    }

    /** Native-only escape hatch: usable even when the WebView renderer is unavailable. */
    private static void showFallback(final Activity activity) {
        try {
            LinearLayout root = new LinearLayout(activity);
            root.setOrientation(LinearLayout.VERTICAL);
            root.setGravity(android.view.Gravity.CENTER);
            root.setPadding(36, 36, 36, 36);
            root.setBackgroundColor(Color.rgb(7, 9, 16));

            TextView title = new TextView(activity);
            title.setText("CORE SAFE MODE");
            title.setTextColor(Color.WHITE);
            title.setTextSize(20f);
            title.setPadding(0, 0, 0, 18);
            root.addView(title);

            TextView message = new TextView(activity);
            message.setText("Core's WebView renderer stopped repeatedly. The native app is still alive. Automatic reloads are paused to prevent a crash loop.");
            message.setTextColor(Color.rgb(205, 212, 225));
            message.setTextSize(15f);
            message.setPadding(0, 0, 0, 24);
            root.addView(message);

            Button retry = new Button(activity);
            retry.setText("Retry Core once");
            retry.setOnClickListener(v -> {
                RENDERER.reset();
                try { activity.recreate(); } catch (RuntimeException e) { android.util.Log.w("MeridianRecovery", "Retry could not recreate Core", e); }
            });
            root.addView(retry);

            Button close = new Button(activity);
            close.setText("Close Core");
            close.setOnClickListener(v -> activity.finish());
            root.addView(close);
            activity.setContentView(root);
        } catch (Throwable ignored) { }
    }
}
