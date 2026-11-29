package com.meridian.core.mind;

import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;
import java.net.URI;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Core-owned final gate for NullCloud Learn card promotion.
 * NullCloud is a preparatory filter; Core derives provenance itself from the card URLs.
 * Two hostnames that resolve to the same registrable domain count as one source.
 * Source agreement is evidence, never truth verification.
 */
final class CoreLearnGate {
    private CoreLearnGate() {}

    static final class Decision {
        final boolean allow;
        final String reason;
        final int independentDomains;
        Decision(boolean allow, String reason, int n) { this.allow = allow; this.reason = reason; this.independentDomains = n; }
    }

    static Decision check(String raw) {
        if (raw == null || raw.length() > 12000) return deny("missing or oversized learned card", 0);
        final JSONObject c;
        try { c = new JSONObject(raw); } catch (Throwable e) { return deny("invalid card JSON", 0); }
        if (!"nullcloud:learn".equals(c.optString("from", ""))) return new Decision(true, "not a NullCloud research promotion", 0);
        String title = c.optString("title", "").trim();
        String intent = c.optString("intent", "").trim();
        String context = c.optString("context", "").trim();
        String method = c.optString("method", "").trim();
        if (title.length() < 4 || intent.length() < 8 || method.length() < 12 || context.length() < 4)
            return deny("required ICM fields are incomplete", 0);
        String combined = title + "\n" + intent + "\n" + context + "\n" + method;
        if (containsSensitive(combined)) return deny("privacy/secret pattern detected", 0);
        JSONArray sources = c.optJSONArray("sources");
        if (sources == null || sources.length() < 2) return deny("two independent source domains required", 0);
        Set<String> domains = new LinkedHashSet<>();
        for (int i = 0; i < sources.length() && i < 20; i++) {
            String url = sources.optString(i, "");
            String domain = registrable(url);
            if (domain != null) domains.add(domain);
        }
        if (domains.size() < 2) return deny("two independent registrable domains required; hostnames alone do not count", domains.size());
        return new Decision(true, "corroborated source candidate; not VERIFIED", domains.size());
    }

    static JSONObject ledger(Context ctx, String actor, String key, Decision d) {
        try {
            Mind.db(ctx);
            Mind.ledger("learn.card.gate", actor, key, d.allow ? "accepted" : "held/rejected",
                d.reason + "; independent-domain count=" + d.independentDomains + "; sources are not truth verification");
        } catch (Throwable ignored) { }
        return new JSONObject();
    }

    private static Decision deny(String why, int n) { return new Decision(false, why, n); }

    private static String registrable(String raw) {
        try {
            URI u = URI.create(raw.trim());
            String scheme = u.getScheme();
            if (!("https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme))) return null;
            String host = u.getHost();
            if (host == null || host.length() > 253) return null;
            host = host.toLowerCase(Locale.ROOT);
            if (host.startsWith("www.")) host = host.substring(4);
            if (host.matches("[0-9.]+") || host.contains(":") || host.equals("localhost")) return null;
            String[] p = host.split("\\.");
            if (p.length < 2) return null;
            String suffix2 = p[p.length-2] + "." + p[p.length-1];
            int keep = 2;
            if (suffix2.matches("(co|com|net|org|gov|ac|edu)\\.[a-z]{2}")) keep = 3;
            if (p.length < keep) return null;
            StringBuilder b = new StringBuilder();
            for (int i = p.length-keep; i < p.length; i++) { if (b.length()>0) b.append('.'); b.append(p[i]); }
            return b.toString();
        } catch (Throwable e) { return null; }
    }

    private static boolean containsSensitive(String s) {
        String t = s.toLowerCase(Locale.ROOT);
        return t.matches("(?s).*\\b(password|passwd|secret|api[_ -]?key|access[_ -]?token|private[_ -]?key|bearer)\\b.*")
            || t.matches("(?s).*\\b\\d{3}-\\d{2}-\\d{4}\\b.*")
            || t.matches("(?s).*\\b\\d{16}\\b.*");
    }
}