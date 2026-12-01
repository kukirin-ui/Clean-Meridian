/* meridian-playbooks.js (3.0.15): thirteen engineering playbooks as a knowledge pack in Core, and the owner's one check.

   The texts are the built-in playbooks of the Meridian Unlimited Diagnostics Coder draft (diagnostics_coder/methods.py),
   word for word. Nothing new is stored anywhere: no database, engine, trust system or server of their own.
     seed()   puts each one into Core's Mind with MeridianMind.put under a stable id (pb-<name>), kind "skill", trust SOURCE
              (Mind.put caps an app at SOURCE anyway). Again only when the pack version changes; an update keeps the
              trust Core already gave the card.
     check()  the owner's tap (Core's first card sends {kind: "playbook-check"} to cmd.parallel with wake). A playbook is
              prose: there is no command in it to run. So the check runs what can honestly run: four of them carry a small
              worked drill (Python) that performs the method once (reproduce, red then green, first causal error, the fix
              with its neighbours). Each drill runs in Parallel's Sandbox through MeridianSandbox.verify: exit 0 and stdout
              byte for byte as expected. A pass goes to Core as an outcome on the card with the run as evidence and scope
              "sandbox", the route every Sandbox proof takes: Core raises the card to OBSERVED (CardRules: a Sandbox pass is
              never phone-VERIFIED). A failure is recorded as an outcome without the card, so the card stays at SOURCE.
              The nine review methods have no drill and stay at SOURCE, and say so.
   A drill shows that the method's procedure ran on this phone, not that the method is right for every problem.
   window.MeridianPlaybooks = { PACK, VERSION, seed(), check(onStep?) -> Promise<[{id, title, result, trust?, why}]> } */
(function (W) {
  "use strict";
  if (W.MeridianPlaybooks) return;
  var VERSION = "3.0.15-1", KEY = "meridian-playbooks-seeded";
  var PACK = [
 {
  "id": "pb-evidence-first-debugging",
  "title": "Evidence-first debugging",
  "kind": "method",
  "tags": [
   "debug",
   "root-cause"
  ],
  "text": "1. Capture exact error, exit code, logs, versions and environment. 2. Reproduce or establish a minimal failing case. 3. Separate observed facts from hypotheses. 4. Test hypotheses one at a time. 5. Confirm root cause with a discriminating test. 6. Apply the smallest repair. 7. Re-run the reproduction and relevant regression checks.",
  "drill": {
   "text": "# Evidence-first debugging, worked once: capture, reproduce minimally, fix the smallest thing, re-run the reproduction.\ndef mean(xs):\n    return sum(xs) / len(xs)\ndef reproduce(f):\n    try:\n        f([])\n        return \"no failure\"\n    except Exception as e:\n        return type(e).__name__\nseen = reproduce(mean)\nprint(\"captured: \" + seen)\nassert seen == \"ZeroDivisionError\"\ndef mean_fixed(xs):\n    return sum(xs) / len(xs) if xs else 0.0\nprint(\"after fix: \" + reproduce(mean_fixed))\nassert mean_fixed([2, 4]) == 3.0\nprint(\"regression: ok\")\n",
   "expect": "captured: ZeroDivisionError\nafter fix: no failure\nregression: ok\n"
  }
 },
 {
  "id": "pb-test-first-repair",
  "title": "Test-first repair",
  "kind": "workflow",
  "tags": [
   "tdd",
   "tests"
  ],
  "text": "Write a failing test that captures the defect. Confirm it fails for the expected reason. Implement the smallest change. Confirm the test passes. Run nearby and regression tests. Refactor only while behavior remains covered.",
  "drill": {
   "text": "# Test-first repair, worked once: the test fails first for the expected reason, then passes after the smallest change.\ndef slug(s):\n    return s.lower().replace(\" \", \"-\")\ndef test(f):\n    try:\n        assert f(\"  Hello World \") == \"hello-world\", f(\"  Hello World \")\n        return \"pass\"\n    except AssertionError as e:\n        return \"fail: \" + str(e)\nprint(\"red: \" + test(slug))\nassert test(slug).startswith(\"fail\")\ndef slug_fixed(s):\n    return s.strip().lower().replace(\" \", \"-\")\nprint(\"green: \" + test(slug_fixed))\nassert slug_fixed(\"a b\") == \"a-b\"\n",
   "expect": "red: fail: --hello-world-\ngreen: pass\n"
  }
 },
 {
  "id": "pb-build-failure-triage",
  "title": "Build failure triage",
  "kind": "workflow",
  "tags": [
   "build",
   "ci",
   "compiler"
  ],
  "text": "Collect complete build command, first causal error, toolchain versions and environment. Ignore downstream cascade errors until the earliest actionable failure is understood. Classify dependency, configuration, source, resource, toolchain or environment. Fix one cause; rebuild; compare logs.",
  "drill": {
   "text": "# Build failure triage, worked once: the first causal error decides; the cascade after it is ignored.\nLOG = \"\"\"main.c:3:10: fatal error: config.h: No such file or directory\nmain.c:9:5: error: unknown type name 'cfg_t'\nmain.c:12:3: error: 'cfg' undeclared\nmake: *** [Makefile:4: main.o] Error 1\"\"\"\nlines = [l for l in LOG.splitlines() if \"error\" in l]\nfirst = lines[0]\nkind = \"dependency/configuration\" if \"No such file\" in first else \"source\"\nprint(\"first: \" + first.split(\": \", 1)[1])\nprint(\"class: \" + kind)\nprint(\"cascade ignored: \" + str(len(lines) - 1))\n",
   "expect": "first: fatal error: config.h: No such file or directory\nclass: dependency/configuration\ncascade ignored: 2\n"
  }
 },
 {
  "id": "pb-minimal-change-review",
  "title": "Minimal-change review",
  "kind": "method",
  "tags": [
   "review",
   "diff",
   "regression"
  ],
  "text": "Review the diff against the stated objective. Check scope, call sites, contracts, null/error paths, threading, resource ownership, security, compatibility and accidental edits. Reject unrelated changes. Verify with tests and report evidence."
 },
 {
  "id": "pb-root-cause-hypothesis-loop",
  "title": "Root-cause hypothesis loop",
  "kind": "workflow",
  "tags": [
   "hypothesis",
   "diagnosis"
  ],
  "text": "List confirmed observations. Form a small set of falsifiable hypotheses. Rank by evidence and cost of testing. Run a test that distinguishes hypotheses. Update confidence. Do not treat correlation or a symptom as cause."
 },
 {
  "id": "pb-regression-guard",
  "title": "Regression guard",
  "kind": "method",
  "tags": [
   "regression",
   "validation"
  ],
  "text": "Identify behaviors and contracts touched by the fix. Run targeted tests, neighboring tests, integration checks and build validation where available. Record skipped checks and why. Do not label unexecuted tests as passed.",
  "drill": {
   "text": "# Regression guard, worked once: the fix runs with its neighbours, and a check that did not run is reported as skipped.\ndef clamp(x, lo, hi):\n    return max(lo, min(hi, x))\nchecks = {\n    \"target: clamp(15,0,10)==10\": lambda: clamp(15, 0, 10) == 10,\n    \"neighbour: clamp(-1,0,10)==0\": lambda: clamp(-1, 0, 10) == 0,\n    \"neighbour: clamp(5,0,10)==5\": lambda: clamp(5, 0, 10) == 5,\n}\nfor name in sorted(checks):\n    print((\"pass \" if checks[name]() else \"FAIL \") + name)\nprint(\"skipped device check: no device here, not counted as passed\")\n",
   "expect": "pass neighbour: clamp(-1,0,10)==0\npass neighbour: clamp(5,0,10)==5\npass target: clamp(15,0,10)==10\nskipped device check: no device here, not counted as passed\n"
  }
 },
 {
  "id": "pb-safe-refactor",
  "title": "Safe refactor",
  "kind": "workflow",
  "tags": [
   "refactor",
   "maintainability"
  ],
  "text": "Define behavior to preserve. Establish tests or baseline evidence. Change one structural concern at a time. Keep public contracts stable unless explicitly changing them. Review diff and run tests after each step."
 },
 {
  "id": "pb-dependency-and-call-path-tracing",
  "title": "Dependency and call-path tracing",
  "kind": "method",
  "tags": [
   "dependency",
   "call-graph",
   "context"
  ],
  "text": "Trace entry point to failing operation and back through dependencies. Inspect declarations, call sites, ownership, initialization and shutdown paths. Use actual repository evidence; never invent missing callers or files."
 },
 {
  "id": "pb-security-review-baseline",
  "title": "Security review baseline",
  "kind": "method",
  "tags": [
   "security",
   "review"
  ],
  "text": "Inspect input validation, permissions, secrets, unsafe execution, path traversal, injection, network boundaries, dependency trust, data exposure and failure behavior. Report findings with evidence and severity; avoid speculative claims."
 },
 {
  "id": "pb-android-lifecycle-and-resource-review",
  "title": "Android lifecycle and resource review",
  "kind": "method",
  "tags": [
   "android",
   "lifecycle",
   "resources"
  ],
  "text": "Inspect Activity/Service lifecycle, background restrictions, process death, permissions, thread dispatch, memory pressure, cleanup, cancellation and ownership. Verify device-specific behavior on target hardware when possible."
 },
 {
  "id": "pb-c-memory-and-concurrency-review",
  "title": "C++ memory and concurrency review",
  "kind": "method",
  "tags": [
   "cpp",
   "native",
   "memory",
   "threading"
  ],
  "text": "Inspect ownership and lifetime, bounds, error paths, synchronization, data races, deadlocks, JNI references and ABI assumptions. Prefer tests, sanitizers or static checks when available; distinguish unavailable checks."
 },
 {
  "id": "pb-context-preservation",
  "title": "Context preservation",
  "kind": "method",
  "tags": [
   "context",
   "handoff"
  ],
  "text": "Before work: summarize objective, evidence, files, constraints, decisions, attempted changes and next tests. Keep a compact state record so continuation does not rely on guesswork."
 },
 {
  "id": "pb-repair-postmortem",
  "title": "Repair postmortem",
  "kind": "workflow",
  "tags": [
   "learning",
   "postmortem"
  ],
  "text": "After verification, record failure signature, confirmed cause, fix pattern, applicable versions, test evidence, limitations and confidence. Deduplicate. Keep unverified lessons pending review; promote only after evidence and approval."
 }
];

  function mind() { var M = W.MeridianMind; return M && typeof M.put === "function" && typeof M.outcome === "function" ? M : null; }
  function bodyOf(p) {
    return p.text + "\n\nMeridian engineering playbook (" + p.kind + "; " + p.tags.join(", ") + "). Source: the Meridian Unlimited Diagnostics Coder's built-in playbooks, shipped with 3.0.15."
      + (p.drill ? " Check: a worked drill in Parallel's Sandbox; a pass makes it OBSERVED." : " Check: none that can run (a review method); it stays SOURCE.");
  }
  function seed(force) {
    var M = mind(); if (!M) return { ok: false, why: "Meridian Core is not reachable" };
    var done = ""; try { done = W.localStorage.getItem(KEY) || ""; } catch (e) { }
    if (done === VERSION && !force) return { ok: true, skipped: true };
    var bad = [];
    PACK.forEach(function (p) {
      var r = M.put({ id: p.id, kind: "skill", title: p.title, body: bodyOf(p), url: "meridian:playbook/" + p.id, trust: "SOURCE" });
      if (!r || !r.ok) bad.push(p.id + ": " + ((r && r.why) || "no answer"));
    });
    if (!bad.length) try { W.localStorage.setItem(KEY, VERSION); } catch (e) { }
    return { ok: !bad.length, put: PACK.length - bad.length, why: bad.join("; ") };
  }
  function caseOf(p) {
    return { id: p.id, lang: "python", files: [{ path: "drill.py", broken: "" }], run: { cmd: "python3 drill.py", timeoutS: 30, memMB: 128 }, expect: p.drill.expect };
  }
  function check(onStep) {
    var M = mind(), S = W.MeridianSandbox;
    if (!M) return Promise.resolve([{ id: "", result: "not run", why: "Meridian Core is not reachable" }]);
    var s = seed(true); if (!s.ok) return Promise.resolve([{ id: "", result: "not run", why: "the pack could not be stored: " + s.why }]);
    var out = [], i = 0;
    function step() {
      if (i >= PACK.length) return Promise.resolve(out);
      var p = PACK[i++];
      if (!p.drill) { out.push({ id: p.id, title: p.title, result: "no check", trust: "SOURCE", why: "a review method: nothing in it can run in the Sandbox" }); return step(); }
      if (!S || typeof S.verify !== "function") { out.push({ id: p.id, title: p.title, result: "not run", trust: "SOURCE", why: "Parallel's Sandbox is not loaded" }); return step(); }
      if (onStep) try { onStep(p, i, PACK.length); } catch (e) { }
      return Promise.resolve(S.verify(caseOf(p), [{ path: "drill.py", text: p.drill.text }])).then(function (v) {
        v = v || {};
        if (v.pass) {
          var r = M.outcome({ learner: "parallel", action: "playbook:check", ctx: "sandbox", scope: "sandbox", reward: 1, card: p.id,
            evidence: ("sandbox drill " + p.id + " passed: exit 0, stdout as expected, " + (v.ms || 0) + " ms").slice(0, 200) }) || {};
          out.push({ id: p.id, title: p.title, result: "pass", trust: r.trust || "", why: r.ok ? "" : (r.why || "Core did not take the result") });
        } else {
          var why = String(v.error || v.diff || "failed").slice(0, 160);
          /* not on the card: a failed drill leaves the playbook at SOURCE */
          M.outcome({ learner: "parallel", action: "playbook:check", ctx: "sandbox", reward: 0, evidence: ("sandbox drill " + p.id + " failed: " + why).slice(0, 200) });
          out.push({ id: p.id, title: p.title, result: "fail", trust: "SOURCE", why: why });
        }
        return step();
      }, function (e) { out.push({ id: p.id, title: p.title, result: "not run", trust: "SOURCE", why: String(e && e.message || e).slice(0, 160) }); return step(); });
    }
    return step();
  }
  W.MeridianPlaybooks = { PACK: PACK, VERSION: VERSION, seed: seed, check: check };
  try { setTimeout(function () { seed(false); }, 2500); } catch (e) { }
})(window);
