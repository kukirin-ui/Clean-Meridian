package com.meridian.hub;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import com.meridian.core.data.FamilyDataProvider;
import com.meridian.core.data.LearnDups;
import com.meridian.core.settings.FamilyPrefs;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * 2026-11-16: once a day Core looks at the shared learned cards and, when pairs look alike, shows one quiet notice: how many,
 * and that the owner decides in Core (Settings > Knowledge > Merge). It only counts; it never joins or changes a card. Off when
 * the family's Notices setting is off. 3.0.00: nothing new since the last look, nothing happens; the job is persisted and
 * comes back after a reboot. Pairs that are clearly the same are merged in the apps (the Deck's daily pass, with Undo), and
 * what only looks alike waits there under "Waiting for you".
 */
public final class LearnDaily extends JobService {
    static final int JOB = 4207;
    private static final String CH = "meridian-knowledge", STORE = "learned-daily";

    static void schedule(Context c) {
        try {
            JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            /* 3.0.00: persisted, so the daily look comes back after a reboot without opening Core (RECEIVE_BOOT_COMPLETED);
               a job from an older Core (not persisted) is replaced once */
            JobInfo had = js.getPendingJob(JOB);
            if (had != null && had.isPersisted()) return;
            js.schedule(new JobInfo.Builder(JOB, new ComponentName(c, LearnDaily.class)).setPeriodic(24L * 60 * 60 * 1000).setPersisted(true).build());
        } catch (Throwable t) { }
    }

    @Override
    public boolean onStartJob(final JobParameters p) {
        new Thread(new Runnable() { public void run() {
            Context c = getApplicationContext();
            long t0 = System.currentTimeMillis(); String err = null;
            try { look(c); } catch (Throwable t) { err = String.valueOf(t); android.util.Log.w("MeridianLearnDaily", "the daily look failed", t); }
            /* 3.0.32 the pulse: off when the owner turned notices off, otherwise how the look ended */
            if (!noticesOn(c)) com.meridian.core.mind.Beat.off(c, "core.learndaily", true);
            else com.meridian.core.mind.Beat.mark(c, "core.learndaily", err == null, System.currentTimeMillis() - t0, "looked at the learned cards and their look-alike pairs", err);
            jobFinished(p, false);
        } }).start();
        return true;
    }

    @Override public boolean onStopJob(JobParameters p) { return false; }

    /** what the learned library is right now: how many cards and the newest change (3.0.00: nothing new, nothing to do) */
    static String sig(Context c) {
        long n = 0, newest = 0;
        for (String v : FamilyDataProvider.values(c, "learned.c")) {
            n++;
            try { newest = Math.max(newest, new JSONObject(v).optLong("upd", 0)); } catch (Throwable t) { }
        }
        return n + ":" + newest;
    }

    /** the count of look-alike pairs, the same rule as the Merge review */
    static int pairs(Context c) {
        List<LearnDups.Card> cards = new ArrayList<LearnDups.Card>();
        for (String v : FamilyDataProvider.values(c, "learned.c")) {
            try {
                JSONObject o = new JSONObject(v);
                LearnDups.Card k = new LearnDups.Card();
                k.id = o.optString("id", ""); k.fp = o.optString("fp", ""); k.title = o.optString("title", ""); k.intent = o.optString("intent", "");
                k.deleted = o.optBoolean("deleted", false);
                JSONArray ks = o.optJSONArray("keys"); if (ks != null) for (int i = 0; i < ks.length(); i++) k.keys.add(ks.optString(i, ""));
                JSONArray ds = o.optJSONArray("distinct"); if (ds != null) for (int i = 0; i < ds.length(); i++) k.distinct.add(ds.optString(i, ""));
                cards.add(k);
            } catch (Throwable t) { }
        }
        return LearnDups.count(cards);
    }

    static boolean noticesOn(Context c) {
        try { return new JSONObject(new FamilyPrefs(c).json()).optBoolean("notices", true); } catch (Throwable t) { return true; }
    }

    private static void look(Context c) {
        if (!noticesOn(c)) return;
        SharedPreferences sp = c.getSharedPreferences(STORE, Context.MODE_PRIVATE);
        /* nothing came into the learned library since the last look: no count, no notice */
        String now = sig(c);
        if (now.equals(sp.getString("sig", ""))) return;
        sp.edit().putString("sig", now).apply();
        int n = pairs(c);
        if (n <= 0) { sp.edit().putInt("last", 0).apply(); return; }
        sp.edit().putInt("last", n).putLong("at", System.currentTimeMillis()).apply();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel(CH, "Learned cards to review", NotificationManager.IMPORTANCE_LOW));
        Intent open = new Intent(c, HubActivity.class).putExtra("open", "knowledge").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, JOB, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH) : new Notification.Builder(c);
        b.setSmallIcon(app.meridian.core.R.drawable.ic_stat_meridian)
            .setContentTitle(n == 1 ? "1 pair of learned cards looks alike" : n + " pairs of learned cards look alike")
            .setContentText("Merge them or keep both: Command deck, Waiting for you (in any Meridian app). Nothing changes until you choose.")
            .setContentIntent(pi).setAutoCancel(true);
        try { nm.notify(JOB, b.build()); } catch (Throwable t) { }
    }
}
