package com.meridian.core.mind;

import android.content.Context;
import android.os.SharedMemory;
import android.system.OsConstants;

import org.json.JSONObject;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;

/**
 * 3.0.00: the castle of mirrors. One shared memory region holds Core's hot knowledge; every family app maps the same region
 * read-only (MindService hands it out), so they all see the same version at the same instant. Nothing is copied into the
 * apps, so nothing can drift, and the knowledge sits in RAM once, not five times.
 *
 * Layout (little-endian ints):
 *   0  magic   0x4D52444E ("MRDN")
 *   4  seq     even = stable, odd = Core is writing (a sequence lock)
 *   8  length  bytes of the payload
 *   12 version the mirror's version (what tlm.mind publishes)
 *   16 payload UTF-8 JSON {version, at, cards, docs, arms, trust}
 * A reader reads seq, the payload, then seq again: same even number = a whole version; otherwise it reads again.
 *
 * Core keeps its one read-write mapping; the region's own protection is then set to read-only, so every copy handed to an app
 * can only be mapped for reading (only Core can write, enforced by the kernel, not by convention).
 */
public final class Mirror {
    private Mirror() { }

    public static final int MAGIC = 0x4D52444E, HEADER = 16, SIZE = 4 * 1024 * 1024;
    private static SharedMemory mem;
    private static ByteBuffer rw;
    private static int seq, version, bytes;
    private static String last = "{}";

    static synchronized SharedMemory region() throws Exception {
        if (mem != null) return mem;
        SharedMemory m = SharedMemory.create("meridian-mind", SIZE);
        ByteBuffer b = m.mapReadWrite();
        b.order(java.nio.ByteOrder.LITTLE_ENDIAN);
        b.putInt(0, MAGIC); b.putInt(4, 0); b.putInt(8, 0); b.putInt(12, 0);
        if (!m.setProtect(OsConstants.PROT_READ)) throw new IllegalStateException("could not make the mirror read-only");
        mem = m; rw = b;
        return mem;
    }

    /** Writes a new version and returns its number. A payload too big for the region loses cards from its end until it fits. */
    static synchronized int write(Context c, JSONObject m) throws Exception {
        region();
        int v = version + 1;
        m.put("version", v).put("at", System.currentTimeMillis());
        byte[] p = m.toString().getBytes(StandardCharsets.UTF_8);
        while (p.length > SIZE - HEADER && m.optJSONArray("cards") != null && m.getJSONArray("cards").length() > 0) {
            org.json.JSONArray cards = m.getJSONArray("cards");
            int keep = Math.max(0, cards.length() * 3 / 4);
            org.json.JSONArray cut = new org.json.JSONArray();
            for (int i = 0; i < keep; i++) cut.put(cards.get(i));
            m.put("cards", cut).put("truncated", true);
            p = m.toString().getBytes(StandardCharsets.UTF_8);
        }
        if (p.length > SIZE - HEADER) throw new IllegalStateException("mirror payload does not fit");
        rw.putInt(4, ++seq);                 /* odd: writing */
        for (int i = 0; i < p.length; i++) rw.put(HEADER + i, p[i]);
        rw.putInt(8, p.length);
        rw.putInt(12, v);
        rw.putInt(4, ++seq);                 /* even: stable */
        version = v; bytes = p.length; last = m.toString();
        return v;
    }

    public static synchronized int version() { return version; }
    /** Core's own read of the current version (the Caretaker reads its arms here, like every app reads the mirror). */
    public static synchronized String payload() { return last; }
    public static synchronized int bytes() { return bytes; }
}
