package com.meridian.hub;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.RemoteInput;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Bundle;

/**
 * Pairing code from the notification shade. Android closes the "Pair with device" window as soon as another app takes
 * focus, so typing the code inside Meridian cannot work. The code is typed into this notification instead: Settings
 * stays in front and its pairing window stays open.
 */
public class PairNotify {
    static final String CH = "meridian_pairing", ACTION = "com.meridian.core.PAIR_CODE", KEY = "code";
    static final int ID = 7341;
    private static boolean registered;
    private static volatile boolean busy;

    private static NotificationManager nm(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }

    private static void channel(Context c) {
        try {
            NotificationChannel ch = new NotificationChannel(CH, "Pairing", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Type the Wireless debugging pairing code here");
            nm(c).createNotificationChannel(ch);
        } catch (Throwable t) { }
    }

    /** Shows (or updates) the notification. ask = with the code field. */
    static void show(Context c, String title, String text, boolean ask) {
        Context a = c.getApplicationContext();
        channel(a);
        register(a);
        Notification.Builder b = new Notification.Builder(a, CH)
            .setSmallIcon(app.meridian.core.R.drawable.ic_stat_meridian)   /* the flat Meridian emblem, white: Android tints it */
            .setContentTitle(title).setContentText(text)
            .setStyle(new Notification.BigTextStyle().bigText(text))
            .setOnlyAlertOnce(false).setCategory("status").setAutoCancel(!ask).setOngoing(ask).setTimeoutAfter(ask ? 10 * 60 * 1000L : 15 * 1000L);
        if (ask) {
            Intent i = new Intent(ACTION).setPackage(a.getPackageName());
            PendingIntent pi = PendingIntent.getBroadcast(a, 1, i, PendingIntent.FLAG_MUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);   /* the reply is added by Android */
            RemoteInput ri = new RemoteInput.Builder(KEY).setLabel("6-digit pairing code").build();
            b.addAction(new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(a, app.meridian.core.R.drawable.ic_stat_meridian), "Enter code", pi).addRemoteInput(ri).setAllowGeneratedReplies(false).build());
        }
        try { nm(a).notify(ID, b.build()); } catch (Throwable t) { }
    }

    static void cancel(Context c) { try { nm(c.getApplicationContext()).cancel(ID); } catch (Throwable t) { } }

    private static synchronized void register(final Context a) {
        if (registered) return;
        BroadcastReceiver r = new BroadcastReceiver() {
            public void onReceive(Context ctx, Intent intent) {
                String code = "";
                try { Bundle res = RemoteInput.getResultsFromIntent(intent); CharSequence cs = res == null ? null : res.getCharSequence(KEY); code = cs == null ? "" : cs.toString().replaceAll("[^0-9]", ""); } catch (Throwable t) { }
                if (code.length() != 6) { show(a, "Meridian pairing", "That was not 6 digits. Type the code shown in \"Pair with device\".", true); return; }
                pair(a, code);
            }
        };
        /* the flags overload exists since API 26; RECEIVER_NOT_EXPORTED is ignored below 33 */
        try { a.registerReceiver(r, new IntentFilter(ACTION), Context.RECEIVER_NOT_EXPORTED); registered = true; } catch (Throwable t) { }
    }

    /** Core's own pairing code (same APK), then connect. */
    static void pair(final Context a, String code) {
        if (busy) return;
        busy = true;
        show(a, "Meridian pairing", "Pairing with code " + code + "… keep the \"Pair with device\" window open.", false);
        try {
            Object elev = null;
            for (java.lang.reflect.Method m : Class.forName("com.meridian.core.elevation.Elevation").getMethods())
                if (m.getName().equals("get") && m.getParameterTypes().length == 1) { elev = m.invoke(null, a); break; }
            final Class<?> cb = Class.forName("com.meridian.core.elevation.Elevation$PairCallback");
            Object proxy = java.lang.reflect.Proxy.newProxyInstance(cb.getClassLoader(), new Class<?>[] { cb }, new java.lang.reflect.InvocationHandler() {
                public Object invoke(Object p, java.lang.reflect.Method m, Object[] args) {
                    if (!"onResult".equals(m.getName())) return null;
                    busy = false;
                    boolean ok = args != null && args.length > 0 && Boolean.TRUE.equals(args[0]);
                    String d = args != null && args.length > 1 && args[1] != null ? String.valueOf(args[1]) : "";
                    if (ok) {
                        show(a, "Meridian paired \u2713", "Connecting the helper. You can close Settings now.", false);
                        try { Object rt = Class.forName("app.meridian.core.bridge.CoreRuntime").getField("INSTANCE").get(null); rt.getClass().getMethod("startCore").invoke(rt); } catch (Throwable t) { }
                        if (listener != null) listener.onResult(true, d);
                    } else {
                        show(a, "Meridian pairing failed", (d.length() > 0 ? d + ". " : "") + "Check the code (a new one appears each time you open \"Pair with device\") and type it again.", true);
                        if (listener != null) listener.onResult(false, d);
                    }
                    return null;
                }
            });
            for (java.lang.reflect.Method m : elev.getClass().getMethods())
                if (m.getName().equals("pair") && m.getParameterTypes().length == 2) { m.invoke(elev, code, proxy); return; }
            throw new NoSuchMethodException("pair");
        } catch (Throwable t) {
            busy = false;
            Throwable c = t.getCause() != null ? t.getCause() : t;
            show(a, "Meridian pairing failed", String.valueOf(c) + ". Try again.", true);
        }
    }

    interface Listener { void onResult(boolean ok, String detail); }
    static volatile Listener listener;
}
