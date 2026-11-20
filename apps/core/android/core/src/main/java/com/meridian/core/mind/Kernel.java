package com.meridian.core.mind;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Random;

/**
 * 3.0.00: the Learning Kernel. The suite's shared learning primitives, written once, used by every learner through Core.
 * Pure Java (no Android), so the math is tested on any JVM.
 *
 *   Trust     the five evidence labels and how a record moves between them
 *   Arm       Beta-Bernoulli with a forgetting factor; Thompson sampling chooses, the mean ranks
 *   Ranker    one Arm per (action, context bucket)
 *   Detector  EWMA baseline + two-sided CUSUM: "this metric has moved", not "this value is high"
 *   Text      tokens, PATH abstraction (numbers, hex, paths, strings become slots), BM25, TF-IDF cosine, SimHash
 *   Unify     anti-unification: two concrete texts that worked become one rule with holes, plus the guard that accepts it
 *
 * No model anywhere: a model may add candidates to a Ranker, never decide.
 */
public final class Kernel {
    private Kernel() { }

    /* ---------------------------------------------------------------- Trust */

    /** Evidence labels, weakest first. A record only moves up on new evidence and moves down when a check fails. */
    public enum Trust {
        UNVERIFIED, INFERRED, SOURCE, OBSERVED, VERIFIED;

        public static Trust of(String s) {
            if (s == null) return UNVERIFIED;
            try { return valueOf(s.trim().toUpperCase(Locale.ROOT)); } catch (IllegalArgumentException e) { return UNVERIFIED; }
        }

        /**
         * evidence: "verify-pass" (a test or measurement passed), "verify-fail", "measured" (observed directly),
         * "source" (taken from a documented source), "inferred" (concluded from other records), "confirm" (another app
         * independently reached the same record). Returns the new label.
         */
        public Trust after(String evidence) {
            if (evidence == null) return this;
            switch (evidence) {
                case "verify-pass": return VERIFIED;
                case "verify-fail": return this == VERIFIED || this == OBSERVED ? INFERRED : UNVERIFIED;
                case "measured": return max(this, OBSERVED);
                case "source": return max(this, SOURCE);
                case "inferred": return max(this, INFERRED);
                case "confirm": return this == UNVERIFIED ? INFERRED : this == INFERRED || this == SOURCE ? OBSERVED : this;
                default: return this;
            }
        }

        private static Trust max(Trust a, Trust b) { return a.ordinal() >= b.ordinal() ? a : b; }
    }

    /* ---------------------------------------------------------------- Arm and Ranker */

    /** Beta(alpha, beta) belief that an action succeeds. lambda in (0,1]: older outcomes weigh less (1 = never forget). */
    public static final class Arm {
        public double alpha, beta;
        public final double lambda;
        public long n;

        public Arm(double lambda) { this(1, 1, lambda); }
        public Arm(double alpha, double beta, double lambda) {
            if (!(lambda > 0 && lambda <= 1)) throw new IllegalArgumentException("lambda must be in (0,1]");
            this.alpha = alpha; this.beta = beta; this.lambda = lambda;
        }

        /** reward in [0,1]: 1 verified success, 0 verified failure, in between for a partial result. */
        public void update(double reward) {
            double r = Math.max(0, Math.min(1, reward));
            alpha = lambda * alpha + r;
            beta = lambda * beta + (1 - r);
            /* the prior Beta(1,1) is the floor: forgetting never makes the belief more certain than knowing nothing */
            if (alpha < 1e-3) alpha = 1e-3;
            if (beta < 1e-3) beta = 1e-3;
            n++;
        }

        public double mean() { return alpha / (alpha + beta); }

        public double sample(Random rnd) {
            double x = gamma(alpha, rnd), y = gamma(beta, rnd);
            return x + y == 0 ? 0.5 : x / (x + y);
        }
    }

    /** Marsaglia-Tsang gamma sampler; shape below 1 uses the boost x * U^(1/shape). */
    static double gamma(double shape, Random rnd) {
        if (shape < 1) return gamma(shape + 1, rnd) * Math.pow(rnd.nextDouble(), 1 / shape);
        double d = shape - 1.0 / 3, c = 1 / Math.sqrt(9 * d);
        while (true) {
            double x, v;
            do { x = rnd.nextGaussian(); v = 1 + c * x; } while (v <= 0);
            v = v * v * v;
            double u = rnd.nextDouble();
            if (u < 1 - 0.0331 * x * x * x * x) return d * v;
            if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
        }
    }

    /** One Arm per action and context bucket ("template-7|python:ImportError"). */
    public static final class Ranker {
        private final Map<String, Arm> arms = new HashMap<>();
        private final double lambda;

        public Ranker(double lambda) { this.lambda = lambda; }

        public Arm arm(String action, String ctx) { return arms.computeIfAbsent(key(action, ctx), k -> new Arm(lambda)); }
        public void update(String action, String ctx, double reward) { arm(action, ctx).update(reward); }

        /** Thompson sampling: the candidate whose sampled success is highest. Explores what is uncertain, exploits what works. */
        public String choose(Collection<String> candidates, String ctx, Random rnd) {
            String best = null; double top = -1;
            for (String a : candidates) {
                double s = arm(a, ctx).sample(rnd);
                if (s > top) { top = s; best = a; }
            }
            return best;
        }

        /** Candidates by believed success, best first (for showing a list; choose() is for acting). */
        public List<String> rank(Collection<String> candidates, String ctx) {
            List<String> out = new ArrayList<>(candidates);
            out.sort((a, b) -> Double.compare(arm(b, ctx).mean(), arm(a, ctx).mean()));
            return out;
        }

        public Map<String, Arm> arms() { return arms; }

        static String key(String action, String ctx) { return action + "|" + (ctx == null ? "" : ctx); }
    }

    /* ---------------------------------------------------------------- Detector */

    /**
     * Has a metric moved? EWMA keeps the baseline (mean and variance); CUSUM adds up standardised deviations beyond a slack k
     * and says "up" or "down" once the sum passes h. Ignores single spikes, catches a sustained shift (throttling onset,
     * a slower boot after an update). warmup: samples before it may speak.
     */
    public static final class Detector {
        private final double alpha, k, h; private final int warmup;
        private double mean, var, up, down; private int n;

        public Detector(double alpha, double k, double h, int warmup) { this.alpha = alpha; this.k = k; this.h = h; this.warmup = warmup; }
        public Detector() { this(0.05, 0.5, 5, 20); }

        /** +1 the metric shifted up, -1 down, 0 no change. After a signal the sums restart, so one shift signals once. */
        public int add(double x) {
            n++;
            if (n == 1) { mean = x; var = 0; return 0; }
            double sd = Math.sqrt(var), z = sd > 1e-9 ? (x - mean) / sd : 0;
            int signal = 0;
            if (n > warmup) {
                up = Math.max(0, up + z - k);
                down = Math.max(0, down - z - k);
                if (up > h) { signal = 1; up = 0; down = 0; }
                else if (down > h) { signal = -1; up = 0; down = 0; }
            }
            double d = x - mean;
            mean += alpha * d;
            var = (1 - alpha) * (var + alpha * d * d);
            return signal;
        }

        public double mean() { return mean; }
        public double sd() { return Math.sqrt(var); }
        public int count() { return n; }
    }

    /* ---------------------------------------------------------------- Text */

    public static final class Text {
        private Text() { }

        /** Lower-case letter/digit runs (any script); underscores and dots inside identifiers split. */
        public static List<String> tokens(String s) {
            List<String> out = new ArrayList<>();
            if (s == null) return out;
            StringBuilder b = new StringBuilder();
            for (int i = 0; i < s.length(); ) {
                int cp = s.codePointAt(i);
                if (Character.isLetterOrDigit(cp)) b.appendCodePoint(Character.toLowerCase(cp));
                else if (b.length() > 0) { out.add(b.toString()); b.setLength(0); }
                i += Character.charCount(cp);
            }
            if (b.length() > 0) out.add(b.toString());
            return out;
        }

        /**
         * PATH abstraction: the concrete parts of an error or a command become typed slots, so two failures that differ only in
         * a line number, an address or a file name look the same. Order matters: strings, then paths, then hex, then numbers.
         */
        public static String abstractPath(String s) {
            if (s == null) return "";
            return s.replaceAll("\"[^\"\\n]{0,200}\"|'[^'\\n]{0,200}'", "<S>")
                    .replaceAll("(?:[A-Za-z]:)?(?:[~.]?/[\\w.@+-]+)+/?", "<P>")
                    .replaceAll("\\b0x[0-9a-fA-F]+\\b", "<H>")
                    .replaceAll("\\b\\d+(?:\\.\\d+)?\\b", "<N>");
        }

        /** BM25 of one document for a query. df: document frequency per token; n: documents; avgdl: average length. */
        public static double bm25(List<String> query, List<String> doc, Map<String, Integer> df, int n, double avgdl) {
            final double k1 = 1.2, b = 0.75;
            Map<String, Integer> tf = counts(doc);
            double s = 0, dl = doc.size();
            for (String q : query) {
                Integer f = tf.get(q);
                if (f == null) continue;
                int nq = df.getOrDefault(q, 0);
                double idf = Math.log(1 + (n - nq + 0.5) / (nq + 0.5));
                s += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * dl / Math.max(1e-9, avgdl)));
            }
            return s;
        }

        /** TF-IDF cosine between two token lists; idf from df over n documents (a token never seen counts as rare). */
        public static double cosine(List<String> a, List<String> b, Map<String, Integer> df, int n) {
            Map<String, Integer> ta = counts(a), tb = counts(b);
            double dot = 0, na = 0, nb = 0;
            for (Map.Entry<String, Integer> e : ta.entrySet()) {
                double w = e.getValue() * idf(e.getKey(), df, n);
                na += w * w;
                Integer o = tb.get(e.getKey());
                if (o != null) dot += w * o * idf(e.getKey(), df, n);
            }
            for (Map.Entry<String, Integer> e : tb.entrySet()) { double w = e.getValue() * idf(e.getKey(), df, n); nb += w * w; }
            return na == 0 || nb == 0 ? 0 : dot / Math.sqrt(na * nb);
        }

        static double idf(String t, Map<String, Integer> df, int n) { return Math.log(1 + (n + 1.0) / (df.getOrDefault(t, 0) + 1.0)); }

        public static Map<String, Integer> counts(List<String> toks) {
            Map<String, Integer> m = new HashMap<>();
            for (String t : toks) m.merge(t, 1, Integer::sum);
            return m;
        }

        /** 64-bit SimHash of a token list: near-duplicate texts differ in few bits. */
        public static long simhash(List<String> toks) {
            int[] v = new int[64];
            for (String t : toks) {
                long h = fnv(t);
                for (int i = 0; i < 64; i++) v[i] += ((h >>> i) & 1) == 1 ? 1 : -1;
            }
            long out = 0;
            for (int i = 0; i < 64; i++) if (v[i] > 0) out |= 1L << i;
            return out;
        }

        public static int hamming(long a, long b) { return Long.bitCount(a ^ b); }

        /** Near duplicates: 3 bits of 64 or fewer apart (the usual threshold for SimHash dedup). */
        public static boolean nearDuplicate(String a, String b) { return hamming(simhash(tokens(a)), simhash(tokens(b))) <= 3; }

        static long fnv(String s) {
            long h = 0xcbf29ce484222325L;
            for (int i = 0; i < s.length(); i++) { h ^= s.charAt(i); h *= 0x100000001b3L; }
            return h;
        }
    }

    /* ---------------------------------------------------------------- Rhythm */

    /**
     * The phone's week, learned: 168 hourly bins (Monday 00:00 = bin 0) of how much the owner uses the phone and when it
     * charges. Each new day's observation is blended in with a weekly forgetting factor, so a changed routine takes over
     * within a few weeks. From it: the rest window (a stretch of hours that is usually quiet and charging, the organism's
     * sleep) and how sure the Rhythm is about it.
     */
    public static final class Rhythm {
        public final double[] use = new double[168], charge = new double[168];
        public int weeks;
        private final double keep;

        public Rhythm(double keep) { this.keep = keep; }
        public Rhythm() { this(0.8); }

        /** One hour observed: minutes of use (0..60) and whether the phone was charging most of that hour. */
        public void observe(int bin, double minutes, boolean charging) {
            int b = ((bin % 168) + 168) % 168;
            use[b] = keep * use[b] + (1 - keep) * Math.max(0, Math.min(60, minutes)) / 60.0;
            charge[b] = keep * charge[b] + (1 - keep) * (charging ? 1 : 0);
        }

        /** How quiet an hour is for upkeep: 1 = never used and always charging, 0 = always busy. */
        public double quiet(int bin) { int b = ((bin % 168) + 168) % 168; return (1 - use[b]) * (0.4 + 0.6 * charge[b]); }

        /**
         * The best rest window starting within the next 24 hours from bin `now`: {start bin, length in hours, mean quiet}.
         * Windows are 2 to 6 hours long; a longer window wins only when it stays quiet.
         */
        public double[] restWindow(int now) {
            double best = -1; int bs = now, bl = 2;
            for (int s = 0; s < 24; s++)
                for (int len = 2; len <= 6; len++) {
                    double q = 0;
                    for (int h = 0; h < len; h++) q += quiet(now + s + h);
                    q /= len;
                    double score = q * (1 + 0.04 * len);
                    if (score > best) { best = score; bs = now + s; bl = len; }
                }
            double mean = 0;
            for (int h = 0; h < bl; h++) mean += quiet(bs + h);
            return new double[] { ((bs % 168) + 168) % 168, bl, mean / bl };
        }
    }

    /* ---------------------------------------------------------------- Care */

    /**
     * The grey zone of upkeep: no fixed rules, a score. Each task says how urgent it is now (0..1), what it is worth (0..1)
     * and what it costs (0..1). The moment's load (0 idle, cool and charging .. 1 hot, busy, on battery) scales the cost.
     * The arm of the task (how often it finished well before) scales the benefit. Run what scores above zero, best first.
     */
    public static final class Care {
        private Care() { }

        public static double score(double urgency, double benefit, double cost, double load, double armMean) {
            return urgency * benefit * (0.5 + armMean) - cost * (0.25 + 1.5 * load);
        }

        /**
         * The moment's load from what Core can see: thermal status (Android's 0 none .. 6 shutdown), battery level (0..100),
         * charging, screen on, a game in front. A game in front or a hot phone is never a moment for upkeep.
         */
        public static double load(int thermal, int battery, boolean charging, boolean screenOn, boolean game) {
            if (game || thermal >= 3) return 1;
            double l = 0.12 * thermal + (screenOn ? 0.35 : 0) + (charging ? 0 : 0.25) + (battery < 30 ? 0.3 : 0);
            return Math.max(0, Math.min(1, l));
        }
    }

    /* ---------------------------------------------------------------- Env: trust has a scope */

    /**
     * The environment a piece of evidence was gathered in: "sdk=37;dev=SM-S942B;core=118". A record verified in one environment
     * is not automatically verified in another (an Android update, another phone): its trust is scoped. Unknown parts are empty.
     */
    public static final class Env {
        private Env() { }

        public static String of(int sdk, String device, int core) {
            return "sdk=" + sdk + ";dev=" + (device == null ? "" : device.replace(';', ' ')) + ";core=" + core;
        }

        static String part(String env, String key) {
            if (env == null) return "";
            for (String p : env.split(";")) if (p.startsWith(key + "=")) return p.substring(key.length() + 1);
            return "";
        }

        /**
         * The trust a record has here and now. Evidence from the same phone and Android version counts in full. Evidence from
         * another Android version or another phone counts as INFERRED at most (it was true there; here it is a reasonable
         * guess until it is tested again). A record with no recorded environment keeps its label: its scope is unknown, and
         * scopeNote says so. Core's own version does not narrow trust (Core does not change how the phone behaves).
         */
        public static Trust scoped(Trust t, String recordEnv, String now) {
            if (recordEnv == null || recordEnv.isEmpty() || t.ordinal() <= Trust.INFERRED.ordinal()) return t;
            boolean same = part(recordEnv, "sdk").equals(part(now, "sdk")) && part(recordEnv, "dev").equals(part(now, "dev"));
            return same ? t : Trust.INFERRED;
        }

        /** Words for the label: "" when in scope, else where the evidence came from. */
        public static String scopeNote(Trust t, String recordEnv, String now) {
            if (t.ordinal() <= Trust.INFERRED.ordinal()) return "";
            if (recordEnv == null || recordEnv.isEmpty()) return "environment not recorded";
            if (scoped(t, recordEnv, now) == t) return "";
            String sdk = part(recordEnv, "sdk"), dev = part(recordEnv, "dev");
            return t.name().toLowerCase(Locale.ROOT) + " on " + (dev.isEmpty() ? "another phone" : dev) + (sdk.isEmpty() ? "" : ", Android API " + sdk) + "; not re-tested here";
        }
    }

    /* ---------------------------------------------------------------- Proof */

    /**
     * The Proof Engine's contract: a consequential action is an engineering transaction with eight parts. With any part
     * missing it stays a proposal. A model may draft the parts; this check, not the model, decides whether they are there.
     */
    public static final class Proof {
        private Proof() { }

        public static final String[] FIELDS = { "intent", "justification", "evidence", "preconditions", "expected", "verification", "rollback", "uncertainty" };

        /** The parts that are missing or empty (a list counts when it has one non-empty item; "rollback" may say "none: <why>"). */
        public static List<String> missing(Map<String, Object> p) {
            List<String> out = new ArrayList<>();
            for (String f : FIELDS) {
                Object v = p == null ? null : p.get(f);
                boolean has;
                if (v instanceof Collection) { has = false; for (Object o : (Collection<?>) v) if (o != null && !o.toString().trim().isEmpty()) has = true; }
                else has = v != null && !v.toString().trim().isEmpty();
                if (!has) out.add(f);
            }
            return out;
        }

        /** After the action: did the measured result meet the expectation? expectedMin..expectedMax, measured. */
        public static boolean verified(double measured, double expectedMin, double expectedMax) {
            return measured >= expectedMin && measured <= expectedMax;
        }
    }

    /* ---------------------------------------------------------------- Health (Survival Mode) */

    /**
     * Survival Mode: the state Core is in, from what it can check. Each state says what still works:
     *   ONLINE            everything
     *   DEGRADED          one service is unhealthy and isolated (e.g. the mirror): the others go on
     *   STORAGE_CRITICAL  free space under the floor: no large writes, no space-hungry upkeep; small cards still accepted
     *   RECOVERY          the knowledge database or the ledger failed its integrity check: apps' writes wait, Core checks
     * (Core offline is the apps' view: they run standalone.)
     */
    public enum State { ONLINE, DEGRADED, STORAGE_CRITICAL, RECOVERY }

    public static final class Health {
        private Health() { }

        /** free and total in bytes; floor: max(512 MB, 3% of total). reasons receives why the state is not ONLINE. */
        public static State state(boolean dbOk, boolean ledgerOk, boolean mirrorOk, long free, long total, List<String> reasons) {
            if (!dbOk) reasons.add("the knowledge database failed its integrity check");
            if (!ledgerOk) reasons.add("the Trust Ledger's hash chain does not verify");
            if (!dbOk || !ledgerOk) return State.RECOVERY;
            long floor = Math.max(512L * 1024 * 1024, total / 33);
            if (total > 0 && free < floor) { reasons.add("free storage " + (free >> 20) + " MB is under the floor of " + (floor >> 20) + " MB"); return State.STORAGE_CRITICAL; }
            if (!mirrorOk) { reasons.add("the mirror could not be written; apps read the last version"); return State.DEGRADED; }
            return State.ONLINE;
        }

        /** Whether a write of this size from an app is allowed in this state (Core's own upkeep is decided by the Caretaker). */
        public static boolean writeAllowed(State s, long bytes) {
            if (s == State.RECOVERY) return false;
            if (s == State.STORAGE_CRITICAL) return bytes <= 16 * 1024;
            return true;
        }
    }

    /* ---------------------------------------------------------------- Unify */

    /**
     * Anti-unification on token sequences. generalize("pip install numpy==1.2", "pip install pandas==2.0") gives
     * "pip install ?1 ?2" style rules: the shared tokens stay, each differing run becomes one hole. A rule is only worth
     * keeping when most of it is shared (accept()), and it must still match every case it was mined from (the guard).
     */
    public static final class Unify {
        private Unify() { }

        public static final String HOLE = "\u2047";   /* ⁇: a hole in a mined rule */

        /** The least general pattern of a and b at token level (LCS alignment); differing runs become one HOLE each. */
        public static List<String> generalize(List<String> a, List<String> b) {
            int n = a.size(), m = b.size();
            int[][] L = new int[n + 1][m + 1];
            for (int i = n - 1; i >= 0; i--)
                for (int j = m - 1; j >= 0; j--)
                    L[i][j] = a.get(i).equals(b.get(j)) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
            List<String> out = new ArrayList<>();
            int i = 0, j = 0; boolean gap = false;
            while (i < n && j < m) {
                if (a.get(i).equals(b.get(j))) { out.add(a.get(i)); i++; j++; gap = false; }
                else {
                    if (!gap) { out.add(HOLE); gap = true; }
                    if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
                }
            }
            if ((i < n || j < m) && !gap) out.add(HOLE);
            return out;
        }

        /** The text bound to each hole when pattern matches s, or null when it does not match. Holes take one or more tokens. */
        public static List<List<String>> match(List<String> pattern, List<String> s) {
            List<List<String>> out = new ArrayList<>();
            return match(pattern, 0, s, 0, out) ? out : null;
        }

        private static boolean match(List<String> p, int pi, List<String> s, int si, List<List<String>> out) {
            if (pi == p.size()) return si == s.size();
            if (!HOLE.equals(p.get(pi))) return si < s.size() && p.get(pi).equals(s.get(si)) && match(p, pi + 1, s, si + 1, out);
            for (int end = si + 1; end <= s.size(); end++) {
                out.add(new ArrayList<>(s.subList(si, end)));
                if (match(p, pi + 1, s, end, out)) return true;
                out.remove(out.size() - 1);
            }
            return false;
        }

        /** Share of a pattern that is fixed tokens, not holes (0..1). */
        public static double specificity(List<String> pattern) {
            if (pattern.isEmpty()) return 0;
            int fixed = 0;
            for (String t : pattern) if (!HOLE.equals(t)) fixed++;
            return (double) fixed / pattern.size();
        }

        /**
         * The regression guard for a mined rule: at least minSpecificity of it is fixed, it matches every case it came from,
         * and it matches none of the cases known to be different (counter-examples). Null = accepted, else the reason.
         */
        public static String accept(List<String> pattern, List<List<String>> sources, List<List<String>> counter, double minSpecificity) {
            if (specificity(pattern) < minSpecificity) return "too general: " + Math.round(specificity(pattern) * 100) + "% fixed";
            for (List<String> s : sources) if (match(pattern, s) == null) return "does not match a case it was mined from";
            for (List<String> c : counter) if (match(pattern, c) != null) return "also matches a case that is known to differ";
            return null;
        }
    }
}
