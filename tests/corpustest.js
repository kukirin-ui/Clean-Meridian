/* Diagnose against a fixed set of 60 failures collected independently from GitHub issues (tests/corpus/diagnose-corpus.jsonl;
   the collector labelled each case with its area and the cause the issue settled on). Each case is classified with no phone
   checks (the worst case: Termux did not answer) and scored against the collector's label:
     right    the primary family is the labelled area (for "outside" cases: the engine says it does not know)
     partly   the labelled area is a contributing family
     missed   the engine does not recognise the error
     wrong    another family, with low or medium confidence
     confidently wrong   another family with a high-confidence cause: must never happen
   The thresholds below are the score reached on 2026-11-15; a change may raise them, never lower them.
   Note: 41 of the 60 cases carry a placeholder issue link (the collector could not give the real issue); their error texts are
   realistic but not traceable. 19 cases link to real issues.   node tests/corpustest.js */
const path = require("path"), fs = require("fs");
globalThis.window = globalThis;
const W = path.join(__dirname, "../apps/parallel/web/");
require(W + "meridian-diag.js"); require(W + "meridian-diag-methods.js"); require(W + "meridian-diag-code.js");
const D = globalThis.MeridianDiag; let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const store = () => ({ m: {}, getItem(k) { return k in this.m ? this.m[k] : null; }, setItem(k, v) { this.m[k] = String(v); } });
const MAP = { space: "space", permission: "permission", "damaged files": "fscorrupt", locked: "locked", missing: "missing", architecture: "arch", memory: "memory", "local AI models": "model", network: "network", version: "version", compilation: "compile", "android limits": "android", git: "git", credentials: "auth", config: "config", crash: "crash", "link to Termux": "link", outside: "unknown" };
const rows = fs.readFileSync(path.join(__dirname, "corpus/diagnose-corpus.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
const res = rows.map(r => {
  const want = MAP[r.area] || r.area, body = r.error_output + (/\nexit -?\d+\s*$/.test(r.error_output) ? "" : "\nexit 1");
  const s = D.snapshot({ cmd: r.command || "", out: body, cwd: "" }, store()), c = D.classify(s), a = D.analyse(s, c, D.judgeChecks(D.planChecks(s, c), null, s));
  const top = a.finding.causes[0] || {};
  let v;
  if (want === "unknown") v = c.primary === "unknown" ? "right" : top.confidence === "high" ? "confidently wrong" : "wrong";
  else if (c.primary === want) v = "right"; else if (c.contributing.includes(want)) v = "partly"; else if (c.primary === "unknown") v = "missed";
  else v = top.confidence === "high" ? "confidently wrong" : "wrong";
  return { id: r.id, want, got: c.primary, v, fixes: a.fixes.length };
});
const n = k => res.filter(x => x.v === k).length;
console.log("score: " + n("right") + " right, " + n("partly") + " partly, " + n("wrong") + " wrong, " + n("missed") + " missed, " + n("confidently wrong") + " confidently wrong, of " + res.length);
ok(rows.length === 60, "the corpus has its 60 cases", rows.length);
ok(n("confidently wrong") === 0, "never confidently wrong", res.filter(x => x.v === "confidently wrong").map(x => x.id + " " + x.got).join(" "));
ok(res.filter(x => x.want === "unknown").every(x => x.v === "right"), "the six cases outside its areas: it says it does not know", res.filter(x => x.want === "unknown" && x.v !== "right").map(x => x.id + " " + x.got).join(" "));
ok(n("right") >= 52, "at least 52 right", n("right"));
ok(n("right") + n("partly") >= 54, "at least 54 right or partly right", n("right") + n("partly"));
ok(n("missed") === 0, "nothing unrecognised inside its areas", res.filter(x => x.v === "missed").map(x => x.id).join(" "));
ok(res.every(x => x.fixes > 0), "every case gets at least one next step");
process.exit(fails ? 1 : 0);
