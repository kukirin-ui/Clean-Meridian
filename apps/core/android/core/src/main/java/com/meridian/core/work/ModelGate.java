package com.meridian.core.work;

import com.meridian.core.data.PortRules;

import java.net.URI;
import java.util.List;
import java.util.Map;

/**
 * 2.6.58: Chat's model servers are shared through Core. Plain Java, no Android: the JVM tests run it as it is.
 *
 * 3.0.20 one role map (shared/web/meridian-adapters.js ROLES): Chat owns 8080 (primary: Qwen3.5-4B and its 14 adapters); 8081
 * (auxiliary: classify and helper) and 8082 (structured: format and judge) are routed by Core, which picks the job per task; 8083 is reserved, NullCloud standalone uses 8087. Any other family app may use
 * Chat's servers, but only through Core's WorkService "http" job, and only when the server is free. When Chat (or another job)
 * is using it, Core holds the job and asks the owner on the phone: Allow (send now) or Deny. A job also goes on its own as soon
 * as the server is free again. Chat's own jobs are never held.
 *
 * Busy means: llama-server's /slots shows a slot with is_processing true, or /health answers 503 ("no slot available" in older
 * builds), or another Core job is streaming from that server right now.
 */
public final class ModelGate {
    private ModelGate() { }

    /** Chat's model ports (chat.js ROLES and MAIN_PORT; docs/ports.json prm.engine). */
    public static final int[] CHAT_PORTS = { 8080, 8081, 8082 };
    /** How long a held job waits for a free server or an answer before it ends with an error. */
    public static final long MAX_WAIT_MS = 10 * 60 * 1000L;
    /** How often Core looks again while a job is held. Loopback answers in about a millisecond. */
    public static final long POLL_MS = 700L;

    /** The port of a loopback http URL (http://127.0.0.1:P/... or http://localhost:P/...), 0 for anything else. */
    public static int loopbackPort(String url) {
        if (!WorkUrls.isLoopbackHttp(url)) return 0;
        try { return new URI(url).getPort(); } catch (Exception e) { return 0; }
    }

    /** The Chat port a job from app goes to, or 0 when Core does not hold it (not a Chat port, or Chat's own job). */
    public static int heldPort(String app, String url, int[] chatPorts) {
        if ("chat".equals(app)) return 0;
        int p = loopbackPort(url);
        if (p == 0) return 0;
        for (int c : chatPorts == null ? CHAT_PORTS : chatPorts) if (c == p) return p;
        return 0;
    }

    /** Chat's ports: the fixed three plus every port named in Chat's prm.engine record (url, helper.url, judge.url, reader.url). */
    @SuppressWarnings("unchecked")
    public static int[] chatPorts(String engineJson) {
        java.util.LinkedHashSet<Integer> s = new java.util.LinkedHashSet<Integer>();
        for (int p : CHAT_PORTS) s.add(p);
        try {
            Object o = engineJson == null ? null : PortRules.parse(engineJson);
            if (o instanceof Map && ((Map<String, Object>) o).get("data") instanceof Map) o = ((Map<String, Object>) o).get("data");   // a stored envelope
            if (o instanceof Map) {
                Map<String, Object> m = (Map<String, Object>) o;
                add(s, m.get("url"));
                for (String k : new String[] { "helper", "judge", "reader" }) if (m.get(k) instanceof Map) add(s, ((Map<String, Object>) m.get(k)).get("url"));
            }
        } catch (IllegalArgumentException ignored) { }
        int[] out = new int[s.size()]; int i = 0;
        for (Integer p : s) out[i++] = p;
        return out;
    }
    private static void add(java.util.Set<Integer> s, Object url) { int p = url instanceof String ? loopbackPort(((String) url).replaceAll("/+$", "")) : 0; if (p > 0 && p != 8083 && p != 8087) s.add(p); }

    /**
     * Busy from llama-server's answers: slotsCode/slotsBody from GET /slots, healthCode from GET /health (0 = no answer).
     * /slots (on by default in llama-server) is a JSON array of slots with "is_processing". When /slots is off (501) or gives
     * no array, /health 503 means busy. No server at all is not "busy": the job then fails on its own, as before.
     */
    public static boolean busy(int slotsCode, String slotsBody, int healthCode) {
        /* read as text, not parsed: a long /slots answer may be cut at the read limit, and a cut array still says enough */
        if (slotsCode == 200 && slotsBody != null && slotsBody.contains("\"is_processing\"")) return IS_PROCESSING.matcher(slotsBody).find();
        return healthCode == 503;
    }
    private static final java.util.regex.Pattern IS_PROCESSING = java.util.regex.Pattern.compile("\"is_processing\"\\s*:\\s*true");

    /** What a held job does next. */
    public enum Step { GO, WAIT, DENIED, CANCELLED, TIMEOUT }

    public static Step next(boolean busy, boolean allowed, boolean denied, boolean cancelled, long waitedMs) {
        return next(busy, false, allowed, denied, cancelled, waitedMs);
    }

    /** 3.0.00: paused = the model is stopped while a game is in front (Gaming's helper). A paused model cannot answer at all, so
     *  a job waits for it without the 10-minute limit: until the game closes, the owner resumes it, or the job is cancelled.
     *  Allow on a paused model means "resume now" (WorkService resumes it first). */
    public static Step next(boolean busy, boolean paused, boolean allowed, boolean denied, boolean cancelled, long waitedMs) {
        if (cancelled) return Step.CANCELLED;
        if (denied) return Step.DENIED;
        if (paused) return Step.WAIT;
        if (allowed || !busy) return Step.GO;
        if (waitedMs >= MAX_WAIT_MS) return Step.TIMEOUT;
        return Step.WAIT;
    }

    /** The role of a Chat port, for the question on the phone. */
    public static String role(int port) {
        return port == 8080 ? "primary model" : port == 8081 ? "classify model (small)" : port == 8082 ? "format model (small)" : port == 8087 ? "NullCloud standalone model" : port == 8083 ? "reserved specialist/tool" : "model";
    }
}
