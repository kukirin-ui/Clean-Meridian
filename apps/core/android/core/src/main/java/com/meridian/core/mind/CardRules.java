package com.meridian.core.mind;

import com.meridian.core.data.LibCards;

import java.util.regex.Pattern;

/**
 * 3.0.1.4 Rules for an app's own knowledge record under a stable id, and for what an outcome does to a record's trust.
 * Pure (no Android, no database), so the JVM tests check them; Mind.put and Mind.outcome apply them.
 *
 * Why: an app that keeps one problem as one card (Repro Lab: "repro-<problem id>") must be able to change that card when
 * the problem's status changes. Before 3.0.1.4 an app's put with an id went through the near-copy check: "failing" and
 * "fixed" in otherwise the same text are within SimHash distance 3, so the update came back as "dup: near" and the card in
 * Core kept saying "failing". And an app's id that named another app's record replaced that record (INSERT OR REPLACE).
 *   - A record's identity is its id. An app's put with an id it already owns updates that record in place (a ledger
 *     record, knowledge.update: never silent, Constitution C3); no near-copy check, the text may change by one word.
 *   - An id that belongs to another app's record (or to another kind) is refused, never replaced.
 *   - Trust on an update never falls: an app writes at most SOURCE, and what Core's evidence raised stays (the same
 *     keepTrust the library cards use). Trust falls only through evidence (an outcome with reward 0).
 *   - An app may retire its own record (retire: true): the row moves to Core's "retired" table, restorable for 90 days,
 *     exactly like the Caretaker's retirement; nothing is deleted.
 * Outcomes: reward 1 with evidence moves a record to VERIFIED (verify-pass) as before, except when the evidence says it
 * was measured in the Sandbox (scope "sandbox"): a Sandbox pass is OBSERVED at most, never phone-VERIFIED (the same rule
 * LibCards applies to proven library fixes). A failure with evidence is verify-fail whatever the scope.
 */
public final class CardRules {
    private CardRules() { }

    public enum Act { NEW, UPDATE, REFUSE }

    /** An app's stable id: lowercase letters, digits and dashes, 3 to 64 characters, starting with a letter. */
    private static final Pattern ID = Pattern.compile("[a-z][a-z0-9-]{2,63}");

    public static boolean validId(String id) { return id != null && ID.matcher(id).matches(); }

    /**
     * 3.0.1.4: the trust Core gives a learned card (namespace learned.c) when it answers a query. Before 3.0.1.4 a learned
     * card whose own JSON said tier "verified" was answered as VERIFIED: any family app could write that field, so the
     * label came from the writer, not from evidence (the Mind's rule is that a writer never labels itself above SOURCE).
     * Now an app's "verified" is SOURCE (the app says it was checked; Core holds no evidence), anything else UNVERIFIED.
     * Phone-checked repairs live in the fix library, where LibCards.retrievalTrust decides with its own evidence rule.
     */
    public static String learnedTrust(String tier) {
        return "verified".equals(tier) ? "SOURCE" : "UNVERIFIED";
    }

    /**
     * What an app's put with an explicit id does. existingApp / existingKind: the record already stored under that id,
     * or null when there is none.
     */
    public static Act decide(String caller, String kind, String existingApp, String existingKind) {
        if (existingApp == null) return Act.NEW;
        if (!existingApp.equals(caller) || (existingKind != null && !existingKind.equals(kind))) return Act.REFUSE;
        return Act.UPDATE;
    }

    /** The trust an update keeps: the stronger of what is stored and what the writer may claim. */
    public static String keptTrust(String stored, String incoming) { return LibCards.keepTrust(stored, incoming); }

    /** What one outcome does to a record's trust (Mind.outcome). */
    public static Kernel.Trust afterOutcome(Kernel.Trust was, double reward, boolean evidence, String scope, boolean otherApp) {
        if (evidence && reward >= 0.999) return "sandbox".equals(scope) ? was.after("measured") : was.after("verify-pass");
        if (evidence && reward <= 0.001) return was.after("verify-fail");
        if (reward >= 0.5 && otherApp) return was.after("confirm");
        return was;
    }
}
