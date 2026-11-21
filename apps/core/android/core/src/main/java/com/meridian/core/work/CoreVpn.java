package com.meridian.core.work;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.VpnService;
import android.os.ParcelFileDescriptor;

import com.meridian.core.mind.Mind;

import org.json.JSONObject;

import java.io.FileInputStream;

/**
 * 3.0.00: hard offline. Android's own VPN, with no server behind it: the internet traffic of the Meridian apps and Termux is
 * routed into this service and dropped, so nothing they run reaches the internet, whatever asks (a page, a library, a
 * model download in Termux). Enforced by Android, without root.
 *
 * What still works: loopback (127.0.0.1: the local model servers, Core's ADB helper) never enters a VPN, and the local network
 * (10/8, 172.16/12, 192.168/16, link-local) is left out of the routes on Android 13 and newer, so phone-to-phone and wireless
 * debugging keep working. Other apps on the phone are not touched (only the listed packages are routed here).
 * Android allows one VPN at a time: starting this one ends another VPN, and starting another ends this one (onRevoke).
 */
public class CoreVpn extends VpnService {
    static final String STOP = "com.meridian.core.VPN_STOP";
    public static final String[] PKGS = { "com.meridian.core", "com.meridian.chat", "com.meridian.shell.gaming", "com.meridian.parallel",
        "com.meridian.nullcloud", "com.meridian.family", "com.termux" };
    private static volatile ParcelFileDescriptor tun;

    public static boolean running() { return tun != null; }

    /** The owner said yes in Android's VPN dialog (or had before): start. */
    public static void start(Context c) { c.startService(new Intent(c, CoreVpn.class)); }
    public static void stop(Context c) { c.startService(new Intent(c, CoreVpn.class).setAction(STOP)); }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && STOP.equals(intent.getAction())) { close(); record(false); stopSelf(); return START_NOT_STICKY; }
        if (tun == null) open();
        return START_STICKY;
    }

    private void open() {
        try {
            Builder b = new Builder();
            b.setSession("Meridian hard offline");
            b.addAddress("10.215.0.1", 32);
            b.addRoute("0.0.0.0", 0);
            try { b.addAddress("fd15:215::1", 128); b.addRoute("::", 0); } catch (Throwable ignored) { }
            if (android.os.Build.VERSION.SDK_INT >= 33) {
                for (String[] r : new String[][] { { "10.0.0.0", "8" }, { "172.16.0.0", "12" }, { "192.168.0.0", "16" }, { "169.254.0.0", "16" } }) {
                    try { b.excludeRoute(new android.net.IpPrefix(java.net.InetAddress.getByName(r[0]), Integer.parseInt(r[1]))); } catch (Throwable ignored) { }
                }
            }
            /* Core is always installed, so the list is never empty: an empty list would route every app on the phone */
            for (String p : PKGS) { try { b.addAllowedApplication(p); } catch (PackageManager.NameNotFoundException ignored) { } }
            b.setBlocking(true);
            tun = b.establish();
            if (tun == null) { record(false); stopSelf(); return; }
            record(true);
            final ParcelFileDescriptor fd = tun;
            Thread drain = new Thread(new Runnable() { public void run() {
                /* every packet is read and dropped, so the queue never fills; the loop ends when the tunnel closes */
                byte[] buf = new byte[32767];
                try (FileInputStream in = new FileInputStream(fd.getFileDescriptor())) { while (tun == fd && in.read(buf) >= 0) { } } catch (Throwable ignored) { }
            } }, "meridian-offline");
            drain.setDaemon(true);
            drain.start();
        } catch (Throwable t) { close(); record(false); stopSelf(); }
    }

    private static void close() {
        ParcelFileDescriptor t = tun; tun = null;
        if (t != null) try { t.close(); } catch (Throwable ignored) { }
    }

    /** the switch shows what Android actually runs */
    private void record(boolean on) {
        try { Mind.coreCall(this, "mind.suite", new JSONObject().put("set", new JSONObject().put("net", new JSONObject().put("hard", on)))); } catch (Throwable ignored) { }
    }

    /** another VPN took over, or the owner ended it in Android's settings */
    @Override public void onRevoke() { close(); record(false); stopSelf(); }
    @Override public void onDestroy() { if (tun != null) { close(); record(false); } super.onDestroy(); }

    /**
     * The owner's proof: one real TCP connection to the internet (1.1.1.1:443, 3 s), not through any Meridian gate.
     * {reached, ms, why}: reached false with the reason Android gave when it is really offline.
     */
    public static JSONObject probe() {
        JSONObject o = new JSONObject();
        long t0 = System.currentTimeMillis();
        java.net.Socket s = new java.net.Socket();
        try {
            s.connect(new java.net.InetSocketAddress("1.1.1.1", 443), 3000);
            o.put("reached", true).put("ms", System.currentTimeMillis() - t0);
        } catch (Throwable t) {
            try { o.put("reached", false).put("ms", System.currentTimeMillis() - t0).put("why", String.valueOf(t.getMessage() == null ? t : t.getMessage())); } catch (Throwable ignored) { }
        } finally { try { s.close(); } catch (Throwable ignored) { } }
        return o;
    }
}
