package com.meridian.core.work;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.util.Log;

import com.meridian.core.data.FamilyDataProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.io.Reader;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.security.SecureRandom;
import java.net.URL;
import java.util.Iterator;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * 2.5.0: Meridian Core runs the family's long work, so closing an app never kills it. An app that is on screen starts this service
 * (startForegroundService, action com.meridian.core.WORK; only apps with the family key: permission com.meridian.permission.CORE).
 * Progress and results go to Core's shared data, namespace work.<app>, key = the job id:
 *   {"state": "running" | "done" | "error" | "cancelled", "kind", "text", "code", "err", "ms", "at"}
 * so the app sees them at once when open (change notice) or when opened again.
 *
 * Kinds (extra "kind"):
 *   http    POST "body" to "url" (local model servers and https), "headers" JSON; "stream": text grows while it streams
 *   shell   "cmd" through Core's elevation helper (the same runCommand every app uses)
 *   termux  "script" in Termux (RUN_COMMAND, background); the result comes back to Core (TermuxDone). With "stream" the output
 *           comes to Core while it runs (Termux pipes it to a one-time local socket that only accepts the job's own random token),
 *           text grows and ends with "exit N", like Parallel's own runner; cancel stops the job in Termux
 *   watch   "on" true/false: Gaming's game profiles (shared data gaming/profiles): when a game with a profile comes to the front,
 *           Core saves the current settings and applies the profile; when it leaves, Core puts them back
 *   cancel  stops job "id"
 * The service runs in the foreground (one notification) while any job or the watch runs, and stops itself when none is left.
 */
public class WorkService extends Service {
    public static final String ACTION = "com.meridian.core.WORK";
    private static final int NOTE = 7410;
    private static final ExecutorService POOL = Executors.newCachedThreadPool();
    private static final Map<String, HttpURLConnection> LIVE = new ConcurrentHashMap<String, HttpURLConnection>();
    static final Map<String, String> RUNNING = new ConcurrentHashMap<String, String>();   // app:id -> label
    private static WorkService self;
    private HandlerThread watchThread;
    private Handler watch;
    private String watchPkg = "";

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public void onCreate() { super.onCreate(); self = this; }

    @Override
    public void onDestroy() { if (watchThread != null) watchThread.quitSafely(); self = null; super.onDestroy(); }

    @Override
    public int onStartCommand(Intent in, int flags, int startId) {
        foreground("Meridian Core is working");
        if (in == null || !ACTION.equals(in.getAction())) { done(); return START_NOT_STICKY; }
        String kind = str(in, "kind"), app = clean(str(in, "app")), id = clean(str(in, "id"));
        if ("watch".equals(kind)) { setWatch(in.getBooleanExtra("on", false)); done(); return START_NOT_STICKY; }
        if ("cancel".equals(kind)) { cancel(app, id); done(); return START_NOT_STICKY; }
        if (app.length() == 0 || id.length() == 0) { done(); return START_NOT_STICKY; }
        if ("http".equals(kind)) http(app, id, str(in, "url"), str(in, "body"), str(in, "headers"), in.getBooleanExtra("stream", false));
        else if ("shell".equals(kind)) shell(app, id, str(in, "cmd"));
        else if ("termux".equals(kind)) { if (in.getBooleanExtra("stream", false)) termuxStream(app, id, str(in, "script")); else termux(app, id, str(in, "script")); }
        done();
        return START_NOT_STICKY;
    }

    private static String str(Intent i, String k) { String v = i.getStringExtra(k); return v == null ? "" : v; }
    private static String clean(String s) { return s.replaceAll("[^A-Za-z0-9_.:-]", "").substring(0, Math.min(64, s.replaceAll("[^A-Za-z0-9_.:-]", "").length())); }

    /* ---------------------------------------------------------------- results in Core's shared data */
    static void put(Context c, String app, String id, String state, String kind, String text, int code, String err, long ms) {
        try {
            JSONObject o = new JSONObject();
            o.put("state", state).put("kind", kind).put("text", text == null ? "" : text).put("code", code).put("err", err == null ? "" : err.length() > 4000 ? err.substring(err.length() - 4000) : err)
             .put("ms", ms).put("at", System.currentTimeMillis());
            /* the tlm.work.<app> port, one entry per job (docs/ports.json); Core's own write passes the same rules (PortRules) */
            android.os.Bundle r = FamilyDataProvider.publish(c, "tlm.work." + app, id, o.toString());
            if (r.getString("err") != null) {
                /* refused (too large, bad field): the app gets a plain error instead of waiting for ever */
                JSONObject e = new JSONObject();
                e.put("state", "error").put("kind", kind).put("text", "").put("code", code).put("err", "Core could not keep the result: " + r.getString("err"))
                 .put("ms", ms).put("at", System.currentTimeMillis());
                FamilyDataProvider.publish(c, "tlm.work." + app, id, e.toString());
            }
        } catch (Throwable ignored) { }
    }
    /** the tlm.watch port: watching or not, and the game whose profile is applied now ("" when none).
     *  watchOn is set by setWatch only; enter() and leave() run later on the watch thread and keep it as it is,
     *  so turning the watch off is never followed by an "on" from the last leave(). */
    private volatile boolean watchOn = false;
    private void watchState(boolean on, String game) {
        try { FamilyDataProvider.publish(this, "tlm.watch", new JSONObject().put("on", on).put("game", game == null ? "" : game).toString()); } catch (Throwable ignored) { }
    }

    private void begin(String app, String id, String label) { RUNNING.put(app + ":" + id, label); foreground(label); }

    private void end(String app, String id) { RUNNING.remove(app + ":" + id); done(); }

    /** stays in the foreground while work runs; stops when none is left */
    private void done() {
        if (!RUNNING.isEmpty() || watch != null) { foreground(RUNNING.isEmpty() ? "Watching game profiles" : RUNNING.values().iterator().next()); return; }
        try { stopForeground(Service.STOP_FOREGROUND_REMOVE); } catch (Throwable ignored) { }
        stopSelf();
    }

    private void foreground(String text) {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            nm.createNotificationChannel(new NotificationChannel("core_work", "Meridian Core work", NotificationManager.IMPORTANCE_LOW));
            Notification n = new Notification.Builder(this, "core_work").setSmallIcon(app.meridian.core.R.drawable.ic_stat_meridian)
                .setContentTitle("Meridian Core").setContentText(text).setOngoing(true).setOnlyAlertOnce(true).build();
            startForeground(NOTE, n);
        } catch (Throwable t) {
            /* e.g. ForegroundServiceStartNotAllowedException (API 31+) when the caller was not on screen; visible in logcat */
            Log.w("MeridianWork", "startForeground failed: " + t);
        }
    }

    /* ---------------------------------------------------------------- http (model answers, NullCloud streams) */
    private void http(final String app, final String id, final String url, final String body, final String headers, final boolean stream) {
        if (!WorkUrls.allowed(url)) { put(this, app, id, "error", "http", "", 0, "Only a model on this phone or an https address.", 0); return; }
        begin(app, id, label(app) + " answer");
        put(this, app, id, "running", "http", "", 0, "", 0);
        POOL.execute(new Runnable() { public void run() {
            long t0 = System.currentTimeMillis();
            HttpURLConnection c = null;
            StringBuilder sb = new StringBuilder();
            int code = 0; String err = "";
            try {
                c = (HttpURLConnection) new URL(url).openConnection();
                LIVE.put(app + ":" + id, c);
                c.setConnectTimeout(8000); c.setReadTimeout(900000);
                c.setRequestMethod("POST"); c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json");
                if (stream) c.setRequestProperty("Accept", "text/event-stream");
                if (headers.length() > 0) {
                    JSONObject h = new JSONObject(headers);
                    for (Iterator<String> it = h.keys(); it.hasNext(); ) { String k = it.next(); c.setRequestProperty(k, h.optString(k)); }
                }
                OutputStream os = c.getOutputStream(); os.write(body.getBytes("UTF-8")); os.close();
                code = c.getResponseCode();
                InputStream is = code >= 400 ? c.getErrorStream() : c.getInputStream();
                if (is != null) {
                    Reader rd = new InputStreamReader(is, "UTF-8");
                    char[] buf = new char[8192]; int n; long last = 0;
                    while ((n = rd.read(buf)) > 0) {
                        sb.append(buf, 0, n);
                        long now = System.currentTimeMillis();
                        if (stream && now - last > 250) { last = now; put(WorkService.this, app, id, "running", "http", sb.toString(), code, "", now - t0); }
                    }
                    rd.close();
                }
            } catch (Throwable t) { err = t.getClass().getSimpleName() + ": " + t.getMessage(); }
            finally { if (c != null) try { c.disconnect(); } catch (Throwable ignored) { } }
            boolean cancelled = LIVE.remove(app + ":" + id) == null;
            put(WorkService.this, app, id, cancelled ? "cancelled" : err.length() > 0 || code >= 400 ? "error" : "done", "http", sb.toString(), code, err, System.currentTimeMillis() - t0);
            end(app, id);
        } });
    }

    private void cancel(String app, String id) {
        HttpURLConnection c = LIVE.remove(app + ":" + id);
        if (c != null) try { c.disconnect(); } catch (Throwable ignored) { }
        Integer pid = PIDS.remove(app + ":" + id);
        if (pid != null) runTermux("kill -TERM " + pid + " 2>/dev/null; pkill -TERM -P " + pid + " 2>/dev/null; true", null);
    }

    /* ---------------------------------------------------------------- shell through Core's elevation helper */
    private void shell(final String app, final String id, final String cmd) {
        begin(app, id, label(app) + " command");
        put(this, app, id, "running", "shell", "", 0, "", 0);
        POOL.execute(new Runnable() { public void run() {
            long t0 = System.currentTimeMillis();
            Elev.Result r = Elev.run(WorkService.this, cmd);
            put(WorkService.this, app, id, r.ok ? "done" : "error", "shell", r.out, r.code, r.err, System.currentTimeMillis() - t0);
            end(app, id);
        } });
    }

    /* ---------------------------------------------------------------- Termux jobs; TermuxDone writes the result */
    private void termux(final String app, final String id, final String script) {
        begin(app, id, label(app) + " job in Termux");
        put(this, app, id, "running", "termux", "", 0, "", 0);
        POOL.execute(new Runnable() { public void run() { termuxAllowed(); termuxStart(app, id, script); } });
    }

    private void termuxStart(String app, String id, String script) {
        try {
            Intent done = new Intent(this, TermuxDone.class).putExtra("app", app).putExtra("id", id);
            PendingIntent pi = PendingIntent.getBroadcast(this, (app + id).hashCode(), done, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE);
            Intent run = new Intent("com.termux.RUN_COMMAND").setClassName("com.termux", "com.termux.app.RunCommandService")
                .putExtra("com.termux.RUN_COMMAND_PATH", "/data/data/com.termux/files/usr/bin/bash")
                .putExtra("com.termux.RUN_COMMAND_ARGUMENTS", new String[] { "-c", script })
                .putExtra("com.termux.RUN_COMMAND_WORKDIR", "/data/data/com.termux/files/home")
                .putExtra("com.termux.RUN_COMMAND_BACKGROUND", true)
                .putExtra("com.termux.RUN_COMMAND_PENDING_INTENT", pi);
            startService(run);
        } catch (Throwable t) {
            fail(app, id, "Termux did not take the job (" + t.getMessage() + "). Allow Meridian Core to run Termux commands in Android settings.");
        }
    }

    private static final Map<String, Integer> PIDS = new ConcurrentHashMap<String, Integer>();
    private static final int CAP = 40000;
    /* $1 = the script, $2 = the token. The inner sh prints its pid, then becomes bash (same pid), so cancel can stop it. */
    private static final String WRAP = "{ printf '%s\\n' \"$2\"; { sh -c 'printf \"pid %s\\n\" $$; exec env DEBIAN_FRONTEND=noninteractive DEBCONF_NONINTERACTIVE_SEEN=true bash -c \"$1\"' meridian \"$1\"; } 2>&1; printf '\\nexit %s\\n' $?; } | /system/bin/toybox nc 127.0.0.1 ";

    private void termuxStream(final String app, final String id, final String script) {
        begin(app, id, label(app) + " job in Termux");
        put(this, app, id, "running", "termux", "", 0, "", 0);
        final String key = app + ":" + id;
        POOL.execute(new Runnable() { public void run() {
            final ServerSocket ss;
            final String token;
            try {
                ss = new ServerSocket(0, 2, InetAddress.getByName("127.0.0.1"));
                ss.setSoTimeout(30000);
                byte[] b = new byte[16]; new SecureRandom().nextBytes(b);
                StringBuilder t = new StringBuilder(); for (byte x : b) t.append(String.format("%02x", x)); token = t.toString();
                termuxAllowed();
                String err = runTermux(WRAP + ss.getLocalPort(), new String[] { "meridian", script, token });
                if (err != null) { try { ss.close(); } catch (Throwable ignored) { } fail(app, id, err); return; }
            } catch (Throwable t) { fail(app, id, "Core could not open the job's channel (" + t.getMessage() + ")."); return; }
            long t0 = System.currentTimeMillis();
            StringBuilder sb = new StringBuilder();
            int code = -1; String err = "";
            boolean hadPid = false;
            Socket so = null;
            try {
                BufferedReader rd = null;
                for (int i = 0; i < 3 && rd == null; i++) {   // only the job's own connection counts
                    so = ss.accept(); so.setSoTimeout(0);
                    BufferedReader r = new BufferedReader(new InputStreamReader(so.getInputStream(), "UTF-8"));
                    if (token.equals(r.readLine())) rd = r; else { try { so.close(); } catch (Throwable ignored) { } so = null; }
                }
                if (rd == null) throw new java.io.IOException("wrong token");
                String first = rd.readLine();
                if (first != null && first.startsWith("pid ")) { try { PIDS.put(key, Integer.parseInt(first.substring(4).trim())); hadPid = true; } catch (Throwable ignored) { } }
                else if (first != null) sb.append(first).append('\n');
                char[] buf = new char[8192]; int n; long last = 0;
                while ((n = rd.read(buf)) > 0) {
                    sb.append(buf, 0, n);
                    if (sb.length() > CAP * 2) sb.delete(0, sb.length() - CAP);
                    long now = System.currentTimeMillis();
                    if (now - last > 250) { last = now; put(WorkService.this, app, id, "running", "termux", tail(sb), 0, "", now - t0); }
                }
                java.util.regex.Matcher m = java.util.regex.Pattern.compile("\nexit (\\d+)\\s*$").matcher(sb);
                if (m.find()) code = Integer.parseInt(m.group(1));
            } catch (java.net.SocketTimeoutException t) {
                err = "Termux did not start the job. Open Termux once, then try again.";
            } catch (Throwable t) { err = t.getClass().getSimpleName() + ": " + t.getMessage(); }
            finally { try { if (so != null) so.close(); } catch (Throwable ignored) { } try { ss.close(); } catch (Throwable ignored) { } }
            boolean cancelled = hadPid && !PIDS.containsKey(key);
            PIDS.remove(key);
            put(WorkService.this, app, id, err.length() > 0 ? "error" : cancelled ? "cancelled" : "done", "termux", tail(sb), code, err, System.currentTimeMillis() - t0);
            end(app, id);
        } });
    }

    /** Termux's run permission for Core: granted through Core's own helper when missing (worker thread only) */
    private void termuxAllowed() {
        if (checkSelfPermission("com.termux.permission.RUN_COMMAND") == android.content.pm.PackageManager.PERMISSION_GRANTED) return;
        Elev.run(this, "pm grant " + getPackageName() + " com.termux.permission.RUN_COMMAND");
    }

    private static String tail(StringBuilder sb) { return sb.length() <= CAP ? sb.toString() : "[earlier output trimmed]\n" + sb.substring(sb.length() - CAP); }

    private void fail(String app, String id, String err) { put(this, app, id, "error", "termux", "", 0, err, 0); end(app, id); }

    /** RUN_COMMAND in the background with no answer; null when Termux took it */
    private String runTermux(String script, String[] extra) {
        try {
            String[] args = new String[2 + (extra == null ? 0 : extra.length)];
            args[0] = "-c"; args[1] = script;
            if (extra != null) System.arraycopy(extra, 0, args, 2, extra.length);
            startService(new Intent("com.termux.RUN_COMMAND").setClassName("com.termux", "com.termux.app.RunCommandService")
                .putExtra("com.termux.RUN_COMMAND_PATH", "/data/data/com.termux/files/usr/bin/bash")
                .putExtra("com.termux.RUN_COMMAND_ARGUMENTS", args)
                .putExtra("com.termux.RUN_COMMAND_WORKDIR", "/data/data/com.termux/files/home")
                .putExtra("com.termux.RUN_COMMAND_BACKGROUND", true));
            return null;
        } catch (Throwable t) { return "Termux did not take the job (" + t.getMessage() + "). Allow Meridian Core to run Termux commands in Android settings."; }
    }

    static void termuxEnded(Context c, String app, String id) {
        RUNNING.remove(app + ":" + id);
        if (self != null) self.done();
    }

    private static String label(String app) { return app.length() == 0 ? "Family" : Character.toUpperCase(app.charAt(0)) + app.substring(1); }

    /* ---------------------------------------------------------------- Gaming's game profiles */
    private void setWatch(boolean on) {
        watchOn = on;
        watchState(on, "");
        if (!on) {
            if (watch != null) { watch.removeCallbacksAndMessages(null); final String pkg = watchPkg; watch.post(new Runnable() { public void run() { leave(pkg); } }); watchThread.quitSafely(); }
            watch = null; watchThread = null; watchPkg = "";
            return;
        }
        if (watch != null) return;
        watchThread = new HandlerThread("core-watch"); watchThread.start();
        watch = new Handler(watchThread.getLooper());
        watch.post(new Runnable() { public void run() {
            Elev.run(WorkService.this, "appops set " + getPackageName() + " GET_USAGE_STATS allow");   // Core reads which app is in front
        } });
        watch.post(tick);
    }

    private final Runnable tick = new Runnable() { public void run() {
        Handler h = watch;
        if (h == null) return;
        try {
            String fg = front();
            if (fg != null && !fg.equals(watchPkg) && !fg.equals(getPackageName())) {
                JSONObject next = profile(fg);
                if (watchPkg.length() > 0) leave(watchPkg);
                watchPkg = "";
                if (next != null) { enter(fg, next); watchPkg = fg; }
            }
        } catch (Throwable ignored) { }
        h.postDelayed(this, 5000);
    } };

    private String front() {
        UsageStatsManager u = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
        long now = System.currentTimeMillis();
        UsageEvents ev = u.queryEvents(now - 15000, now);
        UsageEvents.Event e = new UsageEvents.Event();
        String last = null;
        while (ev.hasNextEvent()) { ev.getNextEvent(e); if (e.getEventType() == UsageEvents.Event.ACTIVITY_RESUMED) last = e.getPackageName(); }
        return last;
    }

    private JSONObject profile(String pkg) {
        try {
            JSONArray a = new JSONArray(String.valueOf(FamilyDataProvider.portData(this, "prm.games", null)));   /* Gaming's prm.games port */
            for (int i = 0; i < a.length(); i++) { JSONObject p = a.optJSONObject(i); if (p != null && pkg.equals(p.optString("pkg"))) return p; }
        } catch (Throwable ignored) { }
        return null;
    }

    /** saves the settings a profile changes, then applies the profile (one elevated command) */
    private void enter(String pkg, JSONObject p) {
        Elev.Result was = Elev.run(this, "settings get system screen_brightness; settings get system screen_brightness_mode; settings get system accelerometer_rotation; settings get system screen_off_timeout; settings get global zen_mode");
        FamilyDataProvider.write(this, "core", "watch.prev", pkg + "\n" + (was.out == null ? "" : was.out.trim()));   /* Core's own: what leave() restores */
        watchState(watchOn, pkg);
        StringBuilder s = new StringBuilder();
        JSONArray kill = p.optJSONArray("kill");
        for (int i = 0; kill != null && i < kill.length(); i++) { String k = kill.optString(i).replaceAll("[^A-Za-z0-9_.]", ""); if (k.length() > 0) s.append("am force-stop ").append(k).append("; "); }
        if (p.has("brightness")) s.append("settings put system screen_brightness_mode ").append(p.optBoolean("autoBright", false) ? 1 : 0).append("; settings put system screen_brightness ").append(Math.max(1, Math.min(255, p.optInt("brightness", 180)))).append("; ");
        s.append("settings put system accelerometer_rotation ").append(p.optBoolean("rotate", false) ? 1 : 0).append("; ");
        if (p.has("timeout")) s.append("settings put system screen_off_timeout ").append(Math.max(10000, p.optInt("timeout", 300000))).append("; ");
        if (p.optBoolean("dnd", false)) s.append("cmd notification set_dnd priority; ");
        s.append("true");   // only what the profile sets: the owner controls performance
        Elev.Result r = Elev.run(this, s.toString());
        put(this, "gaming", "watch-" + System.currentTimeMillis(), r.ok ? "done" : "error", "watch", "Profile applied: " + pkg, r.code, r.err, 0);
    }

    /** puts back what enter() saved */
    private void leave(String pkg) {
        String prev = FamilyDataProvider.read(this, "core", "watch.prev");
        if (prev == null || !prev.startsWith(pkg + "\n")) return;
        String[] v = prev.substring(pkg.length() + 1).split("\\s+");
        if (v.length < 5) return;
        String s = "settings put system screen_brightness " + num(v[0], "128") + "; settings put system screen_brightness_mode " + num(v[1], "1")
            + "; settings put system accelerometer_rotation " + num(v[2], "1") + "; settings put system screen_off_timeout " + num(v[3], "60000")
            + "; cmd notification set_dnd " + ("0".equals(v[4]) ? "off" : "priority") + "; true";
        Elev.Result r = Elev.run(this, s);
        FamilyDataProvider.write(this, "core", "watch.prev", "");
        watchState(watchOn, "");
        put(this, "gaming", "watch-" + System.currentTimeMillis(), r.ok ? "done" : "error", "watch", "Profile undone: " + pkg, r.code, r.err, 0);
    }

    private static String num(String s, String d) { return s != null && s.matches("-?\\d+") ? s : d; }
}
