/* 3.0.39 fix: one Termux slot, many callers: a caller reads and stops only its own job.
   1. A short job ends, another caller's long job starts before the first caller looks again: the first caller gets its
      own answer and the long job is never stopped (before: it was stopped at the first caller's time limit, exit 143).
   2. A caller whose own job runs past its limit stops it (its own, nothing else).
   3. The pill says what Termux is doing while a job runs and while a model loads in the background; it goes away after;
      the port window's background reads are not shown.
   node tests/jobslottest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  /* one slot, finished by the test: busy while a job runs; cancel stops whatever runs (SIGTERM, exit 143), as the phone does */
  await p.addInitScript(() => {
    const S = window.__slot = { job: null, n: 0, killed: [], scripts: [] };
    MeridianPhone.startJob = (sc) => { if (S.job && !S.job.done) return "busy"; S.job = { id: ++S.n, done: false, out: "", code: null }; S.scripts.push(String(sc)); return "ok"; };
    MeridianPhone.jobStatus = () => JSON.stringify(S.job ? { done: S.job.done, out: S.job.out, code: S.job.code } : { done: true, out: "" });
    MeridianPhone.cancelJob = () => { if (S.job && !S.job.done) { S.killed.push(S.job.id); S.job.done = true; S.job.code = 143; S.job.out = "exit 143"; } return "ok"; };
    window.__finish = (out) => { S.job.done = true; S.job.out = out; S.job.code = 0; };
  });
  await p.addInitScript(chatSeed, { x: { mesh: { models: [model("a1", "Qwen3.5-4B", 2.7)], loaded: "", lock: "" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);

  /* 1 */
  const one = await p.evaluate(async () => {
    const A = termuxRun("echo A", 4);
    __finish("A-out");
    const B = termuxRun("sleep 600; echo B", 400);   /* starts at once: the slot is free */
    const a = await A;
    await new Promise((r) => setTimeout(r, 2600));    /* past A's limit */
    const killedWhileB = __slot.killed.slice();
    __finish("B-out"); const bb = await B;
    return { a: a.out, aok: a.ok, b: bb.out, killed: killedWhileB };
  });
  ok(one.a === "A-out" && one.aok, "1 the first caller gets its own answer, not the next job's", JSON.stringify(one.a));
  ok(one.killed.length === 0, "1 the other caller's long job is never stopped", one.killed.join());
  ok(one.b === "B-out", "1 the long job ends with its own answer", JSON.stringify(one.b));

  /* 2 */
  const two = await p.evaluate(async () => {
    const before = __slot.killed.length, n = __slot.n;
    const r = await termuxRun("sleep 999", 3);
    return { stopped: __slot.killed.slice(before), id: n + 1, ok: r.ok };
  });
  ok(two.stopped.length === 1 && two.stopped[0] === two.id && !two.ok, "2 a caller stops its own job past its limit, only that one", two.stopped.join());

  /* 3 */
  const three = await p.evaluate(async () => {
    const pill = () => { const e = document.getElementById("mjobpill"); return e && e.style.display !== "none" ? e.textContent : ""; };
    const R = termuxRun('F="$HOME/models"; find "$F" -iname "*.gguf"', 400);
    await new Promise((r) => setTimeout(r, 1200)); const during = pill();
    __finish("done"); await R; await new Promise((r) => setTimeout(r, 1100)); const after = pill();
    const Q = termuxRun('echo "@@LOG 8080"; tail -n 80 x', 40, 0, true); await new Promise((r) => setTimeout(r, 600)); const quiet = pill(); __finish(""); await Q;
    starting.push({ port: 8082, t0: Date.now() - 5000 }); jobShow(); await new Promise((r) => setTimeout(r, 1100)); const loading = pill();
    starting.length = 0; jobShow(); const gone = pill();
    return { during: during, after: after, quiet: quiet, loading: loading, gone: gone };
  });
  ok(/^Termux: finding models · \d+ s$/.test(three.during), "3 while a job runs the pill says what and how long", three.during);
  ok(three.after === "" && three.quiet === "", "3 it goes away after; background reads are not shown", JSON.stringify([three.after, three.quiet]));
  ok(/^Loading the model on 8082 · [56] s$/.test(three.loading) && three.gone === "", "3 a model loading in the background is shown while it loads", three.loading);

  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})();
