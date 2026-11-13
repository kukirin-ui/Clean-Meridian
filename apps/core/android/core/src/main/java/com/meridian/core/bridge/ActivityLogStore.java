// SPDX-License-Identifier: Apache-2.0
package com.meridian.core.bridge;

import android.content.Context;

import androidx.annotation.NonNull;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;

/** Persisted activity log shown in the UI and available to Core itself. */
public final class ActivityLogStore {
    public static final class Entry {
        public final String time;
        public final String app;
        public final String action;
        public Entry(String time, String app, String action) {
            this.time = time; this.app = app; this.action = action;
        }
    }

    private final File file;
    private final Object lock = new Object();

    public ActivityLogStore(@NonNull Context context) {
        File dir = new File(context.getNoBackupFilesDir(), "core");
        //noinspection ResultOfMethodCallIgnored
        dir.mkdirs();
        file = new File(dir, "activity.json");
    }

    @NonNull
    public List<Entry> load() {
        synchronized (lock) {
            List<Entry> out = new ArrayList<>();
            if (!file.isFile()) return out;
            try {
                String raw = new String(Files.readAllBytes(file.toPath()), StandardCharsets.UTF_8);
                JSONArray arr = new JSONArray(raw);
                for (int i = 0; i < arr.length(); i++) {
                    JSONObject o = arr.getJSONObject(i);
                    out.add(new Entry(o.optString("time"), o.optString("app"), o.optString("action")));
                }
            } catch (Exception ignored) { }
            return out;
        }
    }

    public void save(@NonNull List<Entry> entries) {
        synchronized (lock) {
            try {
                JSONArray arr = new JSONArray();
                // Cap at 500 newest.
                int from = Math.max(0, entries.size() - 500);
                for (int i = from; i < entries.size(); i++) {
                    Entry e = entries.get(i);
                    arr.put(new JSONObject()
                            .put("time", e.time)
                            .put("app", e.app)
                            .put("action", e.action));
                }
                Files.write(file.toPath(), arr.toString().getBytes(StandardCharsets.UTF_8));
            } catch (Exception ignored) { }
        }
    }

    public void clear() {
        synchronized (lock) {
            //noinspection ResultOfMethodCallIgnored
            file.delete();
        }
    }
}
