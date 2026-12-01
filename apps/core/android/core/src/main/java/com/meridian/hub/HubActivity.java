package com.meridian.hub;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Parcel;
import android.content.ComponentName;
import android.content.ServiceConnection;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** Launcher screen: the 3D menu. Module screens are the original apps' own activities. */
public class HubActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        com.meridian.port.Crash.start(this);   /* 3.0.00: why an app of the family stopped, shown in its Flight recorder */
        com.meridian.core.setup.MeridianSetup.INSTANCE.tick(this, false);   /* 3.0.00: Meridian's setup goes on by itself (what is left of it) */
        final android.content.Context mctx = getApplicationContext();   /* 3.0.00 Health: look (read) or repair the safe ones (read-write), after setup has had a minute */
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(new Runnable() { public void run() { new Thread(new Runnable() { public void run() { com.meridian.core.mind.Maintenance.auto(mctx); com.meridian.core.mind.Maintenance.keepSearch(mctx); } }, "meridian-maint").start(); } }, 20_000);
        try { getWindow().setStatusBarColor(0xFF000000); getWindow().setNavigationBarColor(0xFF000000); } catch (Throwable t) { }
        immersive();
        web = new WebView(this);
        web.setBackgroundColor(0xFF000000);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);   /* the page and its scripts are assets, which load without file access */
        web.setWebViewClient(new HubNavigation());
        web.addJavascriptInterface(new Bridge(), "HubNative");
        web.addJavascriptInterface(new HubData(this, web), "MeridianData");   /* 2026-11-16: the shared data, for the Merge review */
        web.addJavascriptInterface(new HubWork(this), "MeridianWork");   /* 3.0.00: Core's page reaches Termux like the apps (the voice) */
        /* 3.0.16 Memory Governor: the page gets window.MeridianMem(state, meta), and its renderer priority follows the state
           (NORMAL: as important as Core, so Android does not end the hidden page first; LOW/CRITICAL: Android may take it) */
        com.meridian.core.mem.MemoryGovernor.init(this);
        applyRenderer(com.meridian.core.mem.MemoryGovernor.state());
        com.meridian.core.mem.MemoryGovernor.attachWebView(web);
        com.meridian.core.mem.MemoryGovernor.setListener((state, previous, reason) -> applyRenderer(state));
        takeIntent(getIntent());
        LearnDaily.schedule(this);
        com.meridian.core.mind.Caretaker.schedule(this);   /* 3.0.00 */
        web.loadUrl("file:///android_asset/hub/index.html");
    }

    /* Capability probe (suite step 2): Core is the one place that grants access, so Core is the one place that finds out
       whether this phone has root. Once per helper session, off the page thread: su must answer uid 0 within 5 s inside
       Core's helper. The answer goes on the cap.now port (docs/ports.json, checked by PortRules like any write); every app reads it
       (shared/web/meridian-priv.js) and hides what the phone cannot run. The apps never run su by themselves to find out. */
    private static volatile boolean capProbed = false;
    private void capProbe(final IBinder b) {
        if (capProbed) return;
        capProbed = true;
        new Thread(new Runnable() { public void run() {
            String[] r = elevationRun(b, "command -v su >/dev/null 2>&1 && timeout 5 su -c 'id -u' 2>/dev/null | head -n 1");
            boolean root = r != null && r.length > 1 && r[1] != null && r[1].trim().equals("0");
            if (r == null) { capProbed = false; return; }   /* the helper did not answer: try again on the next status */
            com.meridian.core.data.FamilyDataProvider.publish(HubActivity.this, "cap.now", "{\"level\":\"" + (root ? "root" : "shell") + "\",\"root\":" + root + ",\"shell\":true,\"wake\":true}");   /* 3.0.00 Wake: the helper answered, so Core opens apps for their work */
        } }, "meridian-cap").start();
    }

    /* 2026-11-16: the daily notice opens Core on the Merge review; the page asks for it with HubNative.takeOpen() */
    private volatile String openWhat = "";
    private void takeIntent(Intent i) { try { String w = i == null ? null : i.getStringExtra("open"); if ("knowledge".equals(w)) openWhat = w; } catch (Throwable t) { } }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i); setIntent(i); takeIntent(i);
        if (web != null && openWhat.length() > 0) web.evaluateJavascript("window.hubOpenAsked&&hubOpenAsked()", null);
    }

    /* 3.0.00: the menu fills the whole screen like every family app: Android's status and navigation bars are hidden and come
       back for a moment with a swipe from the edge. Until now this screen only painted them black and left them on.
       minSdk is 30, so the window's own insets controller is always there. The page keeps clear of the notch with
       env(safe-area-inset-*). */
    private void immersive() {
        try {
            getWindow().setDecorFitsSystemWindows(false);
            android.view.WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.hide(android.view.WindowInsets.Type.systemBars());
            c.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        } catch (Throwable t) { }
    }

    /** a dialog, the keyboard or the notification shade brought the bars back: hide them again when the menu has the focus */
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    @Override
    protected void onResume() {
        super.onResume();
        immersive();
        /* 3.0.10: search by meaning stays on (Maintenance.keepSearch looks at most every 5 minutes, off the UI thread) */
        final android.content.Context kctx = getApplicationContext();
        new Thread(new Runnable() { public void run() { com.meridian.core.mind.Maintenance.keepSearch(kctx); } }, "meridian-search").start();
        if (web != null) { web.onResume(); web.evaluateJavascript("window.hubResume&&hubResume()", null); }
        /* 3.0.15: Aurora's ears back on when you had them on (an update or a restart ended them); only while Core is in front */
        try { com.meridian.core.auralis.AuralisKeep.resume(this, true, "core in front"); } catch (Throwable t) { }
    }

    /* 3.0.16: Core's page renderer priority for a memory state (MemRules.rendererPolicy) */
    private void applyRenderer(com.meridian.core.mem.MemRules.State state) {
        if (web == null) return;
        try { int[] p = com.meridian.core.mem.MemRules.rendererPolicy(state); web.setRendererPriorityPolicy(p[0], p[1] == 1); }
        catch (Throwable t) { android.util.Log.w("MemoryGovernor", "renderer priority not set", t); }
    }

    @Override
    public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        com.meridian.core.mem.MemoryGovernor.onTrimMemory(level);
    }

    @Override
    protected void onDestroy() {
        com.meridian.core.mem.MemoryGovernor.setListener(null);
        com.meridian.core.mem.MemoryGovernor.attachWebView(null);
        super.onDestroy();
    }

    /** The menu draws nothing while an app (or another screen) is on top: no GPU, no battery. */
    @Override
    protected void onPause() {
        if (web != null) { web.evaluateJavascript("window.hubPause&&hubPause()", null); web.onPause(); }
        super.onPause();
    }

    /* ---------- self-test: what the family can reach right now (no secrets in the report) ---------- */
    private static String js(String s) {
        if (s == null) return "null";
        StringBuilder b = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c == '\n') b.append("\\n");
            else if (c < 32) b.append(' ');
            else b.append(c);
        }
        return b.append('"').toString();
    }
    private static void row(StringBuilder o, String name, boolean ok, String detail) {
        if (o.length() > 1) o.append(',');
        o.append("{\"n\":").append(js(name)).append(",\"ok\":").append(ok).append(",\"d\":").append(js(detail)).append('}');
    }
    private IBinder elev;
    private IBinder elevationBinder() {
        if (elev != null && elev.isBinderAlive()) return elev;
        final CountDownLatch l = new CountDownLatch(1);
        final IBinder[] got = new IBinder[1];
        ServiceConnection c = new ServiceConnection() {
            public void onServiceConnected(ComponentName n, IBinder b) { got[0] = b; l.countDown(); }
            public void onServiceDisconnected(ComponentName n) { }
        };
        try {
            boolean ok = bindService(new Intent("com.meridian.core.elevation.BIND").setPackage(getPackageName()), c, 1);
            if (!ok) return null;
            l.await(3000, TimeUnit.MILLISECONDS);
        } catch (Throwable t) { return null; }
        elev = got[0];
        return elev;
    }
    private static final String DESC = "com.meridian.core.elevation.IElevationService";
    private String elevErr = "";
    private int elevationState(IBinder b) {
        Parcel d = Parcel.obtain(), r = Parcel.obtain();
        try { d.writeInterfaceToken(DESC); b.transact(1, d, r, 0); r.readException(); elevErr = ""; return r.readInt(); }
        catch (Throwable t) { elevErr = t.getClass().getSimpleName() + ": " + t.getMessage(); return -2; } finally { d.recycle(); r.recycle(); }
    }
    private String[] elevationRun(IBinder b, String cmd) {
        Parcel d = Parcel.obtain(), r = Parcel.obtain();
        try {
            d.writeInterfaceToken(DESC); d.writeString(cmd); b.transact(2, d, r, 0); r.readException();
            if (r.readInt() == 0) return null;
            int code = r.readInt(); String out = r.readString(), err = r.readString();
            return new String[] { String.valueOf(code), out == null ? "" : out, err == null ? "" : err };
        } catch (Throwable t) { return new String[] { "-1", "", String.valueOf(t) }; } finally { d.recycle(); r.recycle(); }
    }
    private static String http(String url) {
        java.net.HttpURLConnection c = null;
        try {
            c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
            c.setConnectTimeout(700); c.setReadTimeout(900);
            return String.valueOf(c.getResponseCode());
        } catch (Throwable t) { return null; } finally { if (c != null) try { c.disconnect(); } catch (Throwable t) { } }
    }
    private boolean installed(String pkg) { try { return getPackageManager().getPackageInfo(pkg, 0) != null; } catch (Throwable t) { return false; } }

    String selfTestJson() {
        StringBuilder o = new StringBuilder("[");
        try {
            android.content.pm.PackageInfo me = getPackageManager().getPackageInfo(getPackageName(), 0);
            row(o, "Meridian Family", true, "version " + me.versionName + " (" + me.versionCode + ")");
        } catch (Throwable t) { row(o, "Meridian Family", false, String.valueOf(t)); }
        try { android.content.pm.PackageInfo wv = WebView.getCurrentWebViewPackage(); row(o, "WebView", wv != null, wv == null ? "unknown" : wv.versionName); } catch (Throwable t) { row(o, "WebView", false, "unknown"); }
        IBinder b = elevationBinder();
        if (b == null) row(o, "Core service", false, "not reachable inside the app");
        else {
            int s = elevationState(b);
            row(o, "Core service", true, "bound");
            row(o, "Core helper (ADB)", s == 1, s == 1 ? "running" : s == -2 ? "the call failed: " + elevErr : "not running: open Core and start the helper");
            if (s == 1) {
                String[] r = elevationRun(b, "id -un; getprop ro.build.version.release");
                boolean ok = r != null && "0".equals(r[0]);
                row(o, "Helper runs commands", ok, r == null ? "no reply" : ok ? r[1].trim().replace('\n', ' ') : ("exit " + r[0] + " " + r[2]).trim());
                String[] g = elevationRun(b, "cat /sys/kernel/gpu/gpu_clock 2>/dev/null || cat /sys/class/kgsl/kgsl-3d0/gpuclk 2>/dev/null");
                row(o, "GPU clock readable", g != null && g[1].trim().length() > 0, g == null ? "no reply" : g[1].trim().length() > 0 ? "raw " + g[1].trim() : "no GPU node");
                /* 2.5.0: the helper keeps running without Wi-Fi only outside adbd's process group (init stops that group when
                   Wireless debugging goes off). $PPID of this sh is the helper itself. */
                String[] cg = elevationRun(b, "cat /proc/$PPID/cgroup 2>/dev/null");
                String cgs = cg == null ? "" : cg[1].trim();
                boolean inAdb = java.util.regex.Pattern.compile("uid_2000/pid_\\d+").matcher(cgs).find();
                row(o, "Helper stays without Wi-Fi", cg != null && cgs.length() > 0 && !inAdb, cg == null || cgs.length() == 0 ? "no reply"
                    : inAdb ? "no: still in the Wireless debugging group (" + cgs.replace('\n', ' ') + "). Reconnect once to restart it outside that group."
                    : "yes: outside the Wireless debugging group; Core reattaches over the local socket");
            }
        }
        boolean tx = installed("com.termux");
        row(o, "Termux", tx, tx ? "installed" : "not installed (F-Droid build needed for models)");
        if (tx) {
            boolean perm = checkSelfPermission("com.termux.permission.RUN_COMMAND") == android.content.pm.PackageManager.PERMISSION_GRANTED;
            row(o, "Termux run permission", perm, perm ? "granted" : "not granted: Android settings > Apps > Meridian Core > Permissions > Additional");
        }
        String[][] auth = { { "Chat brain provider", "com.meridian.chat.brain" }, { "NullCloud ask provider", "com.meridian.nullcloud.ask" } };
        for (String[] a : auth) { boolean ok = false; try { ok = getPackageManager().resolveContentProvider(a[1], 0) != null; } catch (Throwable t) { } row(o, a[0], ok, ok ? a[1] : "missing"); }
        /* Meridian model port contract: 8080 primary, 8081 classify-small, 8082 format-small, 8083 reserved; NullCloud standalone is 8087. */
        String[][] servers = {
            { "8080", "Chat primary Seat :8080", "not running (optional primary model in Chat)" },
            { "8081", "Chat classify · small model :8081", "not running (optional small model role)" },
            { "8082", "Chat format · small model :8082", "not running (optional small model role)" },
            { "8083", "Reserved specialist/tool port :8083", "reserved (intentionally idle)" },
            { "8087", "NullCloud standalone model :8087", "not running (optional NullCloud standalone model)" } };
        for (String[] sv : servers) { if ("8083".equals(sv[0])) { String h = http("http://127.0.0.1:8083/health"); row(o, sv[1], h == null, h == null ? sv[2] : "CONFLICT: unexpected service answering HTTP " + h); continue; } String h = http("http://127.0.0.1:" + sv[0] + "/health"); row(o, sv[1], h != null, h == null ? sv[2] : "HTTP " + h); }
        try {
            android.app.ActivityManager am = (android.app.ActivityManager) getSystemService(android.content.Context.ACTIVITY_SERVICE);
            android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo(); am.getMemoryInfo(mi);
            row(o, "Free RAM", true, (mi.availMem / 1048576L) + " MB of " + (mi.totalMem / 1048576L) + " MB");
        } catch (Throwable t) { }
        return o.append(']').toString();
    }

    private long[] mem() {
        try {
            android.app.ActivityManager am = (android.app.ActivityManager) getSystemService(android.content.Context.ACTIVITY_SERVICE);
            android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo(); am.getMemoryInfo(mi);
            return new long[] { mi.availMem, mi.totalMem };
        } catch (Throwable t) { return new long[] { 0, 0 }; }
    }

    /** Back on the menu: the Core front page closes first. */
    @Override
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("(window.hubBack&&hubBack())?'1':'0'", new android.webkit.ValueCallback<String>() {
            public void onReceiveValue(String v) { if (v == null || !v.contains("1")) finish(); }
        });
    }

    /* ---------- Core's own code, reached by name (same APK): state for the web Core screen and its actions ---------- */
    private static Object kInstance(String cls) throws Exception { return Class.forName(cls).getField("INSTANCE").get(null); }
    private static Object call(Object o, String m, Object... a) throws Exception {
        for (java.lang.reflect.Method x : o.getClass().getMethods()) if (x.getName().equals(m) && x.getParameterTypes().length == a.length) return x.invoke(o, a);
        throw new NoSuchMethodException(m);
    }
    private static Object callStatic(String cls, String m, Object... a) throws Exception {
        for (java.lang.reflect.Method x : Class.forName(cls).getMethods()) if (x.getName().equals(m) && x.getParameterTypes().length == a.length) return x.invoke(null, a);
        throw new NoSuchMethodException(m);
    }
    String coreInfoJson() {
        StringBuilder o = new StringBuilder("{");
        try {
            Object st = kInstance("app.meridian.core.state.CoreState");
            Object link = call(st, "getLink");
            Object phase = link.getClass().getField("phase").get(link);
            Object ep = link.getClass().getField("endpoint").get(link);
            Object det = link.getClass().getField("detail").get(link);
            o.append("\"phase\":").append(js(String.valueOf(phase))).append(",\"endpoint\":").append(js(ep == null ? "" : String.valueOf(ep))).append(",\"detail\":").append(js(det == null ? "" : String.valueOf(det)));
            o.append(",\"helperUp\":").append(call(st, "getHelperUp"));
            Object busy = call(st, "getPriorityBusy");
            o.append(",\"priorityBusy\":").append(busy != null);
            Object notes = call(st, "getPriorityNotes");
            Object note = ((java.util.Map<?, ?>) notes).get(getPackageName());
            o.append(",\"priorityNote\":").append(js(note == null ? "" : String.valueOf(note)));
            o.append(",\"apps\":[");
            int i = 0;
            for (Object a2 : (java.util.List<?>) call(st, "getConnectedApps")) { if (i++ > 0) o.append(','); o.append(js(String.valueOf(a2))); }
            o.append("],\"log\":[");
            java.util.List<?> log = (java.util.List<?>) call(st, "getLog");
            int from = Math.max(0, log.size() - 40); i = 0;
            for (int k = log.size() - 1; k >= from; k--) {
                Object e = log.get(k); if (i++ > 0) o.append(',');
                o.append("{\"time\":").append(js(String.valueOf(call(e, "getTime")))).append(",\"app\":").append(js(String.valueOf(call(e, "getApp")))).append(",\"action\":").append(js(String.valueOf(call(e, "getAction")))).append('}');
            }
            o.append("],\"language\":").append(js(String.valueOf(call(st, "getLanguage")))).append(",\"theme\":").append(js(String.valueOf(call(st, "getTheme")))).append(",\"textSize\":").append(js(String.valueOf(call(st, "getTextSize"))));
            o.append(",\"ok\":true");
        } catch (Throwable t) { if (o.length() > 1) o.append(','); o.append("\"ok\":false,\"error\":").append(js(String.valueOf(t))); }
        try { o.append(",\"paired\":").append(call(callStatic("com.meridian.core.elevation.Elevation", "get", getApplicationContext()), "paired")); } catch (Throwable t) { }
        /* the debugging ports once the helper runs (Elevation.secureDebugPorts, DebugPortPolicy) */
        try { o.append(",\"ports\":").append(String.valueOf(call(callStatic("com.meridian.core.elevation.Elevation", "get", getApplicationContext()), "debugPorts"))); } catch (Throwable t) { }
        long[] m = mem(); o.append(",\"avail\":").append(m[0]).append(",\"total\":").append(m[1]);
        return o.append('}').toString();
    }
    private void setEnum(final Object st, final String setter, final String enumCls, final String name) throws Exception {
        Class<?> ec = Class.forName(enumCls);
        Object v = null; for (Object c : ec.getEnumConstants()) if (((Enum<?>) c).name().equals(name)) v = c;
        if (v == null) return;
        call(st, setter, v);
    }
    String coreActionRun(String name, String arg) {
        try {
            Object rt = kInstance("app.meridian.core.bridge.CoreRuntime");
            Object st = kInstance("app.meridian.core.state.CoreState");
            if ("start".equals(name)) call(rt, "startCore");
            else if ("stop".equals(name)) call(rt, "stopCore");
            else if ("wireless".equals(name)) {
                Object note = call(rt, "openWirelessDebugging");   /* "" when the screen opened, else what to tell the user */
                if (note != null && String.valueOf(note).length() > 0) return "{\"ok\":true,\"note\":" + js(String.valueOf(note)) + "}";
            }
            else if ("usb".equals(name)) {   /* 2026-11-16: connect without Wi-Fi, over adb in TCP mode (adb tcpip 5555) */
                Object elev = callStatic("com.meridian.core.elevation.Elevation", "get", getApplicationContext());
                elev.getClass().getMethod("connectUsb").invoke(elev);
                return "{\"ok\":true,\"note\":\"Connecting over USB mode. If the phone asks Allow USB debugging?, tick Always allow and confirm.\"}";
            }
            else if ("closeports".equals(name)) {   /* the owner's "Close the debugging port after connecting" */
                Object elev = callStatic("com.meridian.core.elevation.Elevation", "get", getApplicationContext());
                elev.getClass().getMethod("setClosePortsAfterConnect", boolean.class).invoke(elev, "on".equals(arg));
            }
            else if ("priority".equals(name)) call(rt, "setAppPriority", getPackageName(), "high".equals(arg) ? "high" : "normal");
            else if ("clearlog".equals(name)) call(rt, "clearLog");
            else if ("update".equals(name)) call(kInstance("app.meridian.core.bridge.FamilyCenter"), "checkForUpdate");
            else if ("lang".equals(name)) { setEnum(st, "setLanguage", "app.meridian.core.state.Language", arg); call(rt, "persistSettings"); }
            else if ("theme".equals(name)) { setEnum(st, "setTheme", "app.meridian.core.state.ThemeMode", arg); call(rt, "persistSettings"); }
            else if ("textsize".equals(name)) { setEnum(st, "setTextSize", "app.meridian.core.state.TextSizeLevel", arg); call(rt, "persistSettings"); }
            else if ("pair".equals(name)) {
                Object elev = callStatic("com.meridian.core.elevation.Elevation", "get", getApplicationContext());
                final Class<?> cb = Class.forName("com.meridian.core.elevation.Elevation$PairCallback");
                Object proxy = java.lang.reflect.Proxy.newProxyInstance(cb.getClassLoader(), new Class<?>[] { cb }, new java.lang.reflect.InvocationHandler() {
                    public Object invoke(Object p, java.lang.reflect.Method m, Object[] a) {
                        if ("onResult".equals(m.getName())) {
                            final boolean ok = a != null && a.length > 0 && Boolean.TRUE.equals(a[0]);
                            final String d = a != null && a.length > 1 && a[1] != null ? String.valueOf(a[1]) : "";
                            runOnUiThread(new Runnable() { public void run() { web.evaluateJavascript("window.corePaired&&corePaired(" + ok + "," + js(d) + ")", null); } });
                        }
                        return null;
                    }
                });
                for (java.lang.reflect.Method x : elev.getClass().getMethods()) if (x.getName().equals("pair") && x.getParameterTypes().length == 2) { x.invoke(elev, arg, proxy); break; }
            }
            else return "{\"ok\":false,\"error\":\"unknown\"}";
            return "{\"ok\":true}";
        } catch (Throwable t) {
            Throwable c = t.getCause() != null ? t.getCause() : t;
            return "{\"ok\":false,\"error\":" + js(String.valueOf(c)) + "}";
        }
    }

    /* 3.0.00 hard offline: Android shows its VPN dialog once; the answer comes back here */
    static final int VPN_ASK = 77;
    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != VPN_ASK) return;
        if (res == RESULT_OK) com.meridian.core.work.CoreVpn.start(this);
        final boolean ok = res == RESULT_OK;
        try { web.evaluateJavascript("window.coreOffline&&coreOffline(" + ok + ")", null); } catch (Throwable t) { }
    }

    public class Bridge {
        @JavascriptInterface
        public String takeOpen() { String w = openWhat; openWhat = ""; return w; }

        /** 3.0.00 hard offline on or off. On: Android asks the owner the first time ("ask"), then Core starts its VPN. */
        @JavascriptInterface
        public String hardOffline(final boolean on) {
            if (!on) { com.meridian.core.work.CoreVpn.stop(HubActivity.this); return "{\"ok\":true}"; }
            final Intent ask = android.net.VpnService.prepare(HubActivity.this);
            if (ask == null) { com.meridian.core.work.CoreVpn.start(HubActivity.this); return "{\"ok\":true}"; }
            runOnUiThread(new Runnable() { public void run() { try { startActivityForResult(ask, VPN_ASK); } catch (Throwable t) { } } });
            return "{\"ok\":true,\"ask\":true}";
        }
        /** whether Android runs the hard offline VPN now */
        @JavascriptInterface
        public boolean hardOfflineOn() { return com.meridian.core.work.CoreVpn.running(); }
        /** the owner's proof: one real connection attempt to the internet (runs off the page's thread, up to 3 s) */
        @JavascriptInterface
        public String netProbe() { return com.meridian.core.work.CoreVpn.probe().toString(); }
        @JavascriptInterface
        public String coreInfo() { return coreInfoJson(); }

        /** 3.0.00 Meridian's setup: state · go {mobile} (go on; on mobile data after this tap) · answer {preset, yes} · preset {id} (download) */
        @JavascriptInterface
        public String setup(String op, String json) {
            try {
                org.json.JSONObject a = new org.json.JSONObject(json == null || json.isEmpty() ? "{}" : json);
                com.meridian.core.setup.MeridianSetup S = com.meridian.core.setup.MeridianSetup.INSTANCE;
                if ("go".equals(op)) S.tick(HubActivity.this, a.optBoolean("mobile"));
                else if ("answer".equals(op)) S.answer(HubActivity.this, a.optString("preset"), a.optBoolean("yes"));
                else if ("preset".equals(op)) S.answer(HubActivity.this, a.optString("id"), true);
                else if ("translator".equals(op)) S.wantTranslator(HubActivity.this);
                else if (!"state".equals(op)) return "{\"ok\":false,\"why\":\"unknown setup method\"}";
                return S.stateJson(HubActivity.this).put("ok", true).toString();
            } catch (Throwable t) { return "{\"ok\":false,\"why\":\"" + String.valueOf(t.getMessage()).replace("\"", "'") + "\"}"; }
        }

        /** 3.0.00 Auralis: Aurora's ears (ops in com.meridian.core.auralis.Auralis). Starting asks for the microphone first, once. */
        @JavascriptInterface
        public String auralis(String op, String json) {
            if (op == null || !op.matches("[a-z]{1,16}")) return "{\"ok\":false,\"why\":\"unknown Auralis method\"}";
            if ("start".equals(op) && checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(new Runnable() { public void run() { try { requestPermissions(new String[] { android.Manifest.permission.RECORD_AUDIO }, 43); } catch (Throwable t) { } } });
                return "{\"ok\":false,\"why\":\"permission\",\"need\":\"microphone\"}";
            }
            return com.meridian.core.auralis.Auralis.INSTANCE.handle(HubActivity.this, op, json, "core").toString();
        }

        /** Pairing from the notification shade: the code field lives in the notification, Settings stays in front. */
        @JavascriptInterface
        public String pairNotify() {
            if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(new Runnable() { public void run() { try { requestPermissions(new String[] { "android.permission.POST_NOTIFICATIONS" }, 41); } catch (Throwable t) { } } });
                return "{\"ok\":false,\"need\":\"notifications\"}";
            }
            PairNotify.listener = new PairNotify.Listener() { public void onResult(final boolean ok, final String d) {
                runOnUiThread(new Runnable() { public void run() { try { web.evaluateJavascript("window.corePaired&&corePaired(" + ok + "," + js(d) + ")", null); } catch (Throwable t) { } } });
            } };
            PairNotify.show(HubActivity.this, "Meridian pairing", "In Wireless debugging tap \"Pair device with pairing code\". Then pull this shade down, tap Enter code and type the 6 digits. Settings stays open.", true);
            runOnUiThread(new Runnable() { public void run() { coreActionRun("wireless", ""); } });
            return "{\"ok\":true}";
        }

        /** Core actions run on the main thread (Core's state lives there). The answer comes back with window.coreActionDone. */
        @JavascriptInterface
        public void coreAction(final String name, final String arg) {
            runOnUiThread(new Runnable() { public void run() {
                String r = coreActionRun(name, arg);
                web.evaluateJavascript("window.coreActionDone&&coreActionDone(" + js(name) + "," + r + ")", null);
            } });
        }

        /* GPU and CPU clocks for the Core card: GN|GL|GT|C rows, parsed by hub/mclock.js. Generated from MClock.SH; keep them the same. */
        static final String GPU_CLOCK_SH = "gn=; gl=; gt=\nif [ -r /sys/kernel/gpu/gpu_clock ]; then d=/sys/kernel/gpu; gn=$d/gpu_clock; gl=$d/gpu_max_clock; gt=$d/gpu_freq_table; [ -r $gt ] || gt=$d/gpu_available_frequencies\nelif [ -r /sys/class/kgsl/kgsl-3d0/gpuclk ]; then d=/sys/class/kgsl/kgsl-3d0; gn=$d/gpuclk; gl=$d/devfreq/max_freq; [ -r $gl ] || gl=$d/max_gpuclk; gt=$d/gpu_available_frequencies; [ -r $gt ] || gt=$d/devfreq/available_frequencies\nelse d=$(ls -d /sys/class/devfreq/*gpu* /sys/class/devfreq/*mali* /sys/class/devfreq/*g3d* 2>/dev/null | head -n 1)\n  if [ -n \"$d\" ]; then gn=$d/cur_freq; gl=$d/max_freq; gt=$d/available_frequencies\n  else for f in /sys/class/misc/mali0/device/clock /sys/devices/platform/gpu/clock; do [ -r $f ] && { gn=$f; break; }; done; fi\nfi\n[ -n \"$gn\" ] && echo \"GN|$gn|$(head -c 40 $gn 2>/dev/null)\"\n[ -n \"$gl\" ] && echo \"GL|$gl|$(head -c 40 $gl 2>/dev/null)\"\n[ -n \"$gt\" ] && echo \"GT|$gt|$(cat $gt 2>/dev/null | tr '\\n' ' ' | head -c 600)\"\nfor p in /sys/devices/system/cpu/cpufreq/policy*; do [ -d $p ] || continue; r=$(cat $p/related_cpus 2>/dev/null); f=${r%% *}; echo \"C|$p|$r|$(cat $p/scaling_cur_freq 2>/dev/null)|$(cat $p/scaling_max_freq 2>/dev/null)|$(cat $p/cpuinfo_max_freq 2>/dev/null)|$(cat $p/scaling_min_freq 2>/dev/null)|$(cat /sys/devices/system/cpu/cpu$f/cpu_capacity 2>/dev/null)\"; done\necho \"P|$(grep -E \"^(processor|CPU part)\" /proc/cpuinfo 2>/dev/null | tr -d \" \t\" | tr \"\n\" \" \")\"";

        @JavascriptInterface
        public String coreStatus() {
            StringBuilder o = new StringBuilder("{");
            long[] m = mem();
            o.append("\"avail\":").append(m[0]).append(",\"total\":").append(m[1]);
            IBinder b = elevationBinder();
            int st = b == null ? -1 : elevationState(b);
            o.append(",\"helper\":").append(st);
            if (st != 1) capProbed = false;   /* a new helper session (another phone state) is probed again */
            if (st == 1) {
                capProbe(b);
                /* 2.4.5: now, limit and the hardware table, each with its file (same lines as kit/hubweb/mclock.js MClock.SH) */
                String[] g = elevationRun(b, GPU_CLOCK_SH);
                if (g != null) o.append(",\"gpu\":").append(js(g[1].trim()));
            }
            return o.append('}').toString();
        }

        @JavascriptInterface
        public String releaseRam() {
            long before = mem()[0];
            IBinder b = elevationBinder();
            if (b == null || elevationState(b) != 1) return "{\"ok\":false}";
            String[] r = elevationRun(b, "am kill-all; echo ok");
            try { Thread.sleep(1200); } catch (Throwable t) { }
            long after = mem()[0];
            return "{\"ok\":" + (r != null) + ",\"before\":" + before + ",\"after\":" + after + "}";
        }

        @JavascriptInterface
        public String selfTest() { try { return selfTestJson(); } catch (Throwable t) { return "[{\"n\":\"Self-test\",\"ok\":false,\"d\":" + js(String.valueOf(t)) + "}]"; } }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() { public void run() { try {
                android.content.ClipboardManager cm = (android.content.ClipboardManager) getSystemService(android.content.Context.CLIPBOARD_SERVICE);
                cm.setPrimaryClip(android.content.ClipData.newPlainText("Meridian self-test", text));
            } catch (Throwable t) { } } });
        }

        /** Report a problem: the version shown in the report the person reads before sending it. */
        @JavascriptInterface
        public String appVersion() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Throwable t) { return ""; }
        }

        @JavascriptInterface
        public boolean coreInstalled() {
            return true;
        }

        @JavascriptInterface
        public void haptic() {
            runOnUiThread(new Runnable() { public void run() { try { web.performHapticFeedback(3); } catch (Throwable t) { } } });
        }

        @JavascriptInterface
        public boolean launch(final String id) {
            /* 2.5.0: five apps again. The centre opens Core's own screen; the others are their own packages (null when not installed). */
            Intent i = null;
            if ("core".equals(id)) i = new Intent("android.intent.action.MAIN").setClassName(getPackageName(), "app.meridian.core.MainActivity");
            else if ("termux".equals(id)) { try { i = getPackageManager().getLaunchIntentForPackage("com.termux"); } catch (Throwable t) { i = null; } }
            /* 3.0.00 Setup: where official Termux and Termux:API come from (F-Droid), these two addresses only */
            else if ("get-termux".equals(id)) i = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse("https://f-droid.org/packages/com.termux/"));
            else if ("get-termux-api".equals(id)) i = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse("https://f-droid.org/packages/com.termux.api/"));
            else {
                String pkg = "chat".equals(id) ? "com.meridian.chat" : "parallel".equals(id) ? "com.meridian.parallel"
                        : "gaming".equals(id) ? "com.meridian.shell.gaming" : "nullcloud".equals(id) ? "com.meridian.nullcloud" : null;
                if (pkg != null) try { i = getPackageManager().getLaunchIntentForPackage(pkg); } catch (Throwable t) { i = null; }
            }
            if (i == null) return false;
            final Intent go = i;
            runOnUiThread(new Runnable() {
                public void run() {
                    try { startActivity(go); overridePendingTransition(17432576, 17432577); } catch (Throwable t) { }
                }
            });
            return true;
        }
    }
}
