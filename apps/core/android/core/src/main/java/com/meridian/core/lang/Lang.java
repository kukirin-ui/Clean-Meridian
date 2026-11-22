package com.meridian.core.lang;

import android.content.Context;
import android.os.Bundle;

import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.common.model.RemoteModelManager;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.TranslateRemoteModel;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * 3.0.01: Core · Translator, the sixth model-free helper (switch: Core › Settings › Helpers, "translator", off until the owner
 * turns it on). The family's models speak English only; this helper turns the owner's Croatian into English before a model
 * reads it and the model's English back into Croatian after, so no model has to carry Croatian.
 *
 *   1. the glossary (assets/lang/glossary.tsv): fixed phrases, exact, the same every time
 *   2. LangText.protect: code, commands, paths, URLs, flags, card ids, OPEN_APP and LEARN_CARD never reach the engine
 *   3. ML Kit on-device translation (the Google Translate offline models), Croatian pack downloaded once on the owner's tap
 *   4. LangText.restore: a placeholder the engine lost makes the answer ok:false with the original text (C8: nothing
 *      damaged is shown as translated)
 *
 * Methods (FamilyDataProvider "lang.*", Data.lang(op, json) in every app, HubData.lang on Core's page); answer {ok, ...}:
 *   lang.status    {}                         -> {ok, on, pack:"ready|missing|downloading|failed", why?, glossary}
 *   lang.prepare   {}                         -> starts the Croatian pack download (Core's internet switches apply)
 *   lang.translate {text, to:"en"|"hr", from?} -> {ok, text, engine:"glossary|mlkit|same", kept} or {ok:false, why, text:original}
 *   lang.detect    {text}                     -> {ok, lang:"hr"|"en"}
 * Nothing it translates is stored; it never writes knowledge (C2, C3).
 */
public final class Lang {
    private Lang() { }

    static final String HELPER = "translator";
    static final int PART = 1500;               /* characters per engine call; LangText.chunks keeps sentences whole */
    static final long PART_MS = 30000;

    private static volatile LangText.Glossary glossary;
    private static volatile String pack = null;  /* null: not checked yet */
    private static volatile String packWhy = "";
    private static Translator toEn, toHr;

    public static Bundle handle(Context ctx, String method, Bundle x, String caller) {
        Bundle out = new Bundle();
        JSONObject r;
        try {
            if (caller == null) throw new IllegalArgumentException("only family apps can use Core's Translator");
            String raw = x == null || x.getString("v") == null ? "{}" : x.getString("v");
            JSONObject in = new JSONObject(raw);
            switch (method) {
                case "lang.status": r = status(ctx); break;
                case "lang.prepare": r = prepare(ctx); break;
                case "lang.translate": r = translate(ctx, in); break;
                case "lang.detect": r = new JSONObject().put("ok", true).put("lang", LangText.looksCroatian(in.optString("text", "")) ? "hr" : "en"); break;
                default: throw new IllegalArgumentException("unknown Translator method " + method);
            }
        } catch (Throwable t) {
            r = new JSONObject();
            try { r.put("ok", false).put("why", String.valueOf(t.getMessage())); } catch (Throwable ignored) { }
        }
        out.putString("v", r.toString());
        return out;
    }

    static boolean on(Context ctx) { return com.meridian.core.mind.Mind.suiteState(ctx).helperOn(HELPER); }

    static LangText.Glossary glossary(Context ctx) {
        LangText.Glossary g = glossary;
        if (g != null) return g;
        String tsv = "";
        try (InputStream is = ctx.getAssets().open("lang/glossary.tsv")) {
            ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[8192]; int n;
            while ((n = is.read(buf)) > 0) b.write(buf, 0, n);
            tsv = new String(b.toByteArray(), StandardCharsets.UTF_8);
        } catch (Throwable ignored) { }
        glossary = g = LangText.Glossary.parse(tsv);
        return g;
    }

    /* ---------------------------------------------------------------- the Croatian pack */

    static synchronized String packState() {
        if (pack != null && !"missing".equals(pack)) return pack;
        try {
            TranslateRemoteModel hrModel = new TranslateRemoteModel.Builder(TranslateLanguage.CROATIAN).build();
            Boolean hr = Tasks.await(RemoteModelManager.getInstance().isModelDownloaded(hrModel), 10, TimeUnit.SECONDS);
            pack = Boolean.TRUE.equals(hr) ? "ready" : "missing";
        } catch (Throwable t) { pack = "missing"; packWhy = String.valueOf(t.getMessage()); }
        return pack;
    }

    static JSONObject status(Context ctx) throws Exception {
        String p = packState();
        JSONObject o = new JSONObject().put("ok", true).put("on", on(ctx)).put("pack", p).put("glossary", glossary(ctx).size());
        if (("failed".equals(p) || "missing".equals(p)) && !packWhy.isEmpty()) o.put("why", packWhy);
        return o;
    }

    static JSONObject prepare(Context ctx) throws Exception {
        if (!on(ctx)) return new JSONObject().put("ok", false).put("why", "Core's Translator is off (Core › Settings › Helpers)");
        if (!com.meridian.core.mind.Mind.netAllowed(ctx, "https://dl.google.com/"))
            return new JSONObject().put("ok", false).put("why", "the internet is off for Core (Core › Settings › Internet); the pack is about 30 MB, downloaded once");
        if ("ready".equals(packState())) return new JSONObject().put("ok", true).put("pack", "ready");
        synchronized (Lang.class) {
            if ("downloading".equals(pack)) return new JSONObject().put("ok", true).put("pack", "downloading");
            pack = "downloading"; packWhy = "";
        }
        client("hr").downloadModelIfNeeded(new DownloadConditions.Builder().build())
            .addOnSuccessListener(v -> { pack = "ready"; packWhy = ""; })
            .addOnFailureListener(e -> { pack = "failed"; packWhy = String.valueOf(e.getMessage()); });
        return new JSONObject().put("ok", true).put("pack", "downloading");
    }

    static synchronized Translator client(String to) {
        if ("hr".equals(to)) {
            if (toHr == null) toHr = Translation.getClient(new TranslatorOptions.Builder().setSourceLanguage(TranslateLanguage.ENGLISH).setTargetLanguage(TranslateLanguage.CROATIAN).build());
            return toHr;
        }
        if (toEn == null) toEn = Translation.getClient(new TranslatorOptions.Builder().setSourceLanguage(TranslateLanguage.CROATIAN).setTargetLanguage(TranslateLanguage.ENGLISH).build());
        return toEn;
    }

    /* ---------------------------------------------------------------- translate */

    static JSONObject translate(Context ctx, JSONObject in) throws Exception {
        String text = in.optString("text", ""), to = in.optString("to", "en");
        if (!"en".equals(to) && !"hr".equals(to)) throw new IllegalArgumentException("to must be en or hr");
        JSONObject no = new JSONObject().put("ok", false).put("text", text);
        if (!on(ctx)) return no.put("why", "Core's Translator is off (Core › Settings › Helpers)");
        if (text.trim().isEmpty()) return new JSONObject().put("ok", true).put("text", text).put("engine", "same").put("kept", 0);
        String from = in.optString("from", "");
        if (from.isEmpty()) from = LangText.looksCroatian(text) ? "hr" : "en";
        if (from.equals(to)) return new JSONObject().put("ok", true).put("text", text).put("engine", "same").put("kept", 0);

        String fixed = glossary(ctx).exact(text, to);
        if (fixed != null) return new JSONObject().put("ok", true).put("text", fixed).put("engine", "glossary").put("kept", 0);

        if (!"ready".equals(packState())) return no.put("why", "the Croatian pack is not on this phone yet (Core › Settings › Helpers › Translator › Download)");
        LangText.Protected p = LangText.protect(text);
        StringBuilder done = new StringBuilder();
        Translator t = client(to);
        List<String> parts = LangText.chunks(p.text, PART);
        for (String part : parts) {
            if (part.trim().isEmpty() || part.trim().matches("(⟦\\d+⟧\\s*)+")) { done.append(part); continue; }   /* only kept parts: nothing to translate */
            String lead = part.substring(0, part.length() - part.replaceAll("^\\s+", "").length());
            String tail = part.substring(part.replaceAll("\\s+$", "").length());
            done.append(lead).append(Tasks.await(t.translate(part.trim()), PART_MS, TimeUnit.MILLISECONDS)).append(tail);
        }
        LangText.Restored r = LangText.restore(done.toString(), p.parts);
        if (r.lost > 0) return no.put("why", "the translation damaged " + r.lost + " protected part(s) (code, a command or a path); the original is shown");
        return new JSONObject().put("ok", true).put("text", r.text).put("engine", "mlkit").put("kept", p.parts.size());
    }
}
