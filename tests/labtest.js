/* 3.0.00: Parallel's Recipe Compiler and Repro Lab, against a real shell. Termux is a real bash in a throwaway home folder
   (its answers cut to the last 24 000 characters, like Parallel's quiet runner); the compiler, the runner, the rollback, the
   package store, the minimizer and the pages are the real code. Only the models are stand-ins.
   1. A recipe whose post-test fails is rolled back: a new folder goes away, a file that existed gets its bytes back.
      The same recipe with a true post-test passes and counts. A syntax error is caught by bash -n before anything runs.
      A command that would delete the home folder is refused.
   2. A failing script of 40 lines is captured, replayed (the same failure), shrunk by ddmin to the lines that make it fail,
      rechecked after an "update", exported as .tar.gz, and read by the (stand-in) model.
   3. 3.0.1.4 regressions, one per bug found in the Repro Lab audit (synthetic secrets only, built here, never real ones):
      secrets masked in the signature, the cards, the family log, the disk logs, the manifest, the export and the page;
      pass / fail / unresolved (no answer, a cut-off run, a timeout) and no "checked" stamp on an unresolved recheck;
      one card id a problem (repro-<id>), a status change still written, a deleted problem's card retired; the model's
      failure is an error; minimize refuses without a failure that reproduces now; ddmin's "?" for unresolved tries;
      proven only through the protocol (scope "sandbox" for Core); Survival Mode (critical storage refuses, recovery queues).
      The Sandbox in part 3 is a stand-in (a real bash in a fresh folder): the real one needs Termux.
   4. 3.0.1.4, the training adapter: a real recipe fixes a real failure, Repro proves it (Core's stand-in answers with the trust
      Core's CardRules give: OBSERVED for a Sandbox-scoped success), and the meridian.repro.training.v1 export is checked:
      the page's schema checker and Python's jsonschema (tools/repro_training_check.py) against docs/schemas, the secrets,
      dedup, eligibility, missing and malformed evidence, the file Termux wrote, the mask failing closed.
   5. 3.0.1.4, Android Lab's Repro pane: the same problem id and card end to end, no new problem or second card, Repro's
      PASS / FAIL / UNRESOLVED, prerequisites refused before Repro is called, an empty answer, an error, a timeout, a cancel,
      minimize's Stop, the page's steps and words (never VERIFIED or a device claim), no secret on the page; Android Lab's
      own selfCheck on a page of its own; 3.0.1.4's Engineering pane and module registration (the layer itself: androidengtest.js).
   node tests/labtest.js   (LABTEST_TIMES=1 adds the seconds to each line; LABTEST_TRAINING_OUT=file keeps a sample export) */
const path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
/* a record the page's own checker passed, with the fields the tests rely on */
function MeridianTrainOk(r) { return !!(r && r.schema === "meridian.repro.training.v1" && r.trust === "OBSERVED" && r.trust_source === "core" && /^repro-[a-z0-9]+$/.test(r.card_id) && r.card_id === "repro-" + r.problem_id); }
const T0 = Date.now(), ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + (process.env.LABTEST_TIMES ? "[" + ((Date.now() - T0) / 1000).toFixed(1) + "s] " : "") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "labhome-")), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "labtmp-"));
let shRuns = 0;
function sh(script) {
  shRuns++;
  const r = cp.spawnSync("bash", ["-c", script], { env: Object.assign({}, process.env, { HOME, TMPDIR: TMP }), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  let out = (r.stdout || "") + (r.stderr || "");
  if (out.length > 24000) out = out.slice(-24000);   /* Parallel's quiet runner keeps the end */
  return out + "\nexit " + (r.status == null ? 1 : r.status);
}

(async () => {
  const b = await chromium.launch(launchOpts()), p = await b.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.exposeFunction("__sh", sh);
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => {
    try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); localStorage.setItem("m-history", JSON.stringify(["mkdir -p ~/rtest", "echo one > ~/rtest/a.txt", "sed -i s/one/two/ ~/rtest/a.txt"])); } catch (e) {}
    window.__outcomes = []; window.__cards = [];
    window.MeridianData = Object.assign(window.MeridianData || {}, { available: () => "1", get: () => "", list: () => "{}", put: () => "ok", watch: () => "ok", mirrorIndex: () => "null", mirrorSection: () => "",
      mind: (op, j) => { if (op === "stats") return '{"ok":true}'; if (op === "put") window.__cards.push(JSON.parse(j));
        /* an outcome answers with the trust Core's CardRules give it: a Sandbox-scoped success is OBSERVED at most */
        if (op === "outcome") { const o = JSON.parse(j); window.__outcomes.push(o); return JSON.stringify({ ok: true, id: o.card || "x", trust: window.__coreTrust || (o.scope === "sandbox" && o.reward ? "OBSERVED" : "SOURCE") }); }
        return '{"ok":true,"id":"x"}'; } });
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await p.waitForTimeout(1000);
  await p.evaluate(() => {
    const run = { termux: (s, cb) => { window.__sh(s).then(cb); }, core: (s, cb) => { window.__sh(s).then(cb); } };
    window.doctorRun = () => run; window.__run = run; MeridianRepro.use(run);
    window.MeridianCodegen = Object.assign(window.MeridianCodegen || {}, { ask: () => Promise.resolve({ ok: true, model: "stand-in", text: "The script stops at a command that does not exist; with set -e that ends it with 127. Install the tool or remove the call." }) });
  });

  /* 1. recipes */
  fs.writeFileSync(path.join(HOME, "keep.txt"), "orig\n");
  const R1 = await p.evaluate(() => new Promise((res) => {
    const R = MeridianRecipes;
    const bad = R.compile({ title: "bad post", steps: ["mkdir -p ~/rtest", "echo one > ~/rtest/a.txt", "sed -i s/one/two/ ~/rtest/a.txt", "echo changed > ~/keep.txt"], post: ["grep -q three ~/rtest/a.txt"] });
    R.run(bad, window.__run, {}, (r1) => {
      const good = R.compile({ title: "good", steps: ["mkdir -p ~/rtest", "echo one > ~/rtest/a.txt", "sed -i s/one/two/ ~/rtest/a.txt"], post: ["grep -q two ~/rtest/a.txt"] });
      R.run(good, window.__run, {}, (r2) => {
        const syn = R.compile({ title: "syntax", steps: ["if then fi"], post: ["true"] });
        R.lint(syn, window.__run, (l) => {
          const refused = R.compile({ title: "no", steps: ["rm -rf ~"], post: ["true"] });
          res({ r1, r2, good, lint: l, refused: { ready: refused.ready, issue: refused.issues[0] && refused.issues[0].text }, outcomes: window.__outcomes.slice() });
        });
      });
    });
  }));
  ok(!R1.r1.ok && /post-test/.test(R1.r1.why) && R1.r1.log.some((l) => /Rolling back/.test(l)), "a failing post-test rolls everything back", R1.r1.why);
  ok(fs.existsSync(path.join(HOME, "rtest", "a.txt")) && fs.readFileSync(path.join(HOME, "rtest", "a.txt"), "utf8").trim() === "two", "after the good run its files are there");
  ok(fs.readFileSync(path.join(HOME, "keep.txt"), "utf8") === "orig\n", "a file that existed got its own bytes back", JSON.stringify(fs.readFileSync(path.join(HOME, "keep.txt"), "utf8")));
  ok(R1.r2.ok && R1.good.proofs.ok === 1 && R1.good.status === "tested", "the same recipe with a true post-test passes and counts", R1.good.status);
  ok(!R1.lint.ok && /Syntax/.test(R1.lint.why), "bash -n catches a syntax error before anything runs", R1.lint.why);
  ok(R1.refused.ready === false && /Refused/.test(R1.refused.issue), "a command that would delete the home folder is refused", R1.refused.issue);
  ok(R1.outcomes.some((o) => /^recipe:/.test(o.action) && o.reward === 0) && R1.outcomes.some((o) => /^recipe:/.test(o.action) && o.reward === 1), "both runs reached Core as outcomes");
  /* the bad run: nothing of it may stay (run it alone on a clean home) */
  fs.rmSync(path.join(HOME, "rtest"), { recursive: true, force: true });
  const R1b = await p.evaluate(() => new Promise((res) => { const bad = MeridianRecipes.compile({ title: "bad", steps: ["mkdir -p ~/rtest", "echo one > ~/rtest/a.txt"], post: ["false"] }); MeridianRecipes.run(bad, window.__run, {}, res); }));
  ok(!R1b.ok && !fs.existsSync(path.join(HOME, "rtest")), "rolled back on a clean home: the new folder is gone");

  /* 2. Repro Lab */
  const lines = ["set -e"]; for (let i = 1; i < 40; i++) lines.push(i === 23 ? "frobnicate_the_widget --now" : "echo step " + i + " > /dev/null");
  fs.mkdirSync(path.join(HOME, "proj"), { recursive: true }); fs.writeFileSync(path.join(HOME, "proj", "prog.sh"), lines.join("\n") + "\n");
  const t0 = Date.now(); shRuns = 0;
  const R2 = await p.evaluate(() => (async () => {
    const X = MeridianRepro;
    const files = await X.readHome(["proj/prog.sh"]);
    const cap = await X.capture({ title: "prog.sh stops", cmds: ["sh proj/prog.sh"], files: files.map((f) => ({ path: f.path, text: f.text })), source: "console" });
    const id = cap.bundle.id, rep = await X.replay(id), min = await X.minimize(id);
    const l = JSON.parse(localStorage.getItem("m-repro")); l[0].env.hash = "old"; localStorage.setItem("m-repro", JSON.stringify(l));   /* an update happened */
    const need = await X.needsRecheck(), re = await X.recheckAll(), ex = await X.export(id), why = await X.explain(id);
    return { cap: { ok: cap.ok, status: cap.bundle.status, sig: cap.bundle.sig, lines: cap.bundle.lines, sha: Object.values(cap.bundle.sha)[0] }, rep: rep && rep.verdict, min, need: need.list.length, re, ex, why, b: X.get(id) };
  })());
  ok(R2.cap.ok && R2.cap.status === "failing" && /^127\|<path>: <n>: frobnicate_the_widget: not found$/.test(R2.cap.sig) && R2.cap.lines === 41 && /^[0-9a-f]{64}$/.test(R2.cap.sha), "captured: the failure's signature, the file's SHA-256", R2.cap.sig);
  ok(R2.rep === "same", "replayed: the same failure");
  /* the failing call alone still ends the script with 127, so set -e is not needed: the minimum is that one line */
  ok(R2.min && R2.min.lines === 1 && R2.min.files[0].text.trim() === "frobnicate_the_widget --now", "ddmin shrank 41 lines to the one that makes it fail", R2.min && (R2.min.lines + " lines, " + R2.min.runs + " runs: " + JSON.stringify(R2.min.files[0].text)));
  ok(R2.need === 1 && R2.re.length === 1 && R2.re[0].verdict === "same", "after an update: rechecked, and it still fails", JSON.stringify(R2.re));
  ok(R2.ex.ok && fs.existsSync(R2.ex.path.replace("$HOME", HOME)) && fs.statSync(R2.ex.path).size > 100, "exported as one .tar.gz", R2.ex.path);
  ok(R2.why.ok && R2.b.hypothesis && /127/.test(R2.b.hypothesis.text), "the model reads the smallest case and proposes a cause (kept as unproven)");

  /* 2b. Repro Lab: file checks, what to expect, time limit, whole logs, export proof, per-problem stop, Forge, Debugger, Core-only cards */
  fs.writeFileSync(path.join(HOME, "proj", "ok.sh"), "echo fine\n"); fs.mkdirSync(path.join(HOME, "proj", "sub"), { recursive: true });
  fs.writeFileSync(path.join(HOME, "proj", "app.py"), "def main():\n    raise ValueError('bad')\n\nmain()\n");
  const R3 = await p.evaluate(() => (async () => {
    const X = MeridianRepro, o = {};
    o.check = await X.checkPaths(["proj/ok.sh", "proj/nope.txt", "proj/sub", "/etc/passwd", "../x"]);
    o.browse = await X.browse("proj");
    const okf = await X.readHome(["proj/ok.sh"]);
    const w = await X.capture({ title: "should work", cmds: ["sh proj/ok.sh"], files: okf, source: "hand", expect: "pass", secs: 20 });
    o.w = w.bundle.status;
    await X.update(w.bundle.id, { title: "renamed", secs: 1, expect: "pass" }); o.secs = X.get(w.bundle.id).secs; o.title = X.get(w.bundle.id).title;
    const t = await X.capture({ title: "slow", cmds: ["sleep 9"], files: [], source: "hand", secs: 5 }); o.slow = t.bundle.observed.code; o.slowSt = t.bundle.status;
    const loud = await X.capture({ title: "loud", cmds: ["seq 1 40000; exit 3"], files: [], source: "hand" });
    o.full = await X.readLog(loud.bundle.id);
    const py = await X.readHome(["proj/app.py"]);
    const pb = await X.capture({ title: "py", cmds: ["python3 proj/app.py || exit 1"], files: py, source: "hand" }); o.dbg = X.debugTarget(pb.bundle.id);
    const ex = await X.export(pb.bundle.id); o.ex = { ok: ex.ok, bytes: ex.bytes, sha: ex.sha256, files: ex.files };
    const fg = await X.fromForge({ lang: "python", prompt: "divide", product: { files: [{ path: "main.py", text: "print(1/0)\n" }] } }); o.forge = fg && fg.ok ? fg.bundle.status : (fg && fg.why);
    const m = X.minimize(loud.bundle.id); X.stop(loud.bundle.id); o.min = await m;
    o.del = await X.remove(t.bundle.id); o.left = !!X.get(t.bundle.id);
    o.cards = window.__cards.length;
    return o;
  })());
  const C = R3.check;
  ok(!C.ok && C.rows.length === 5 && C.rows[0].ok && !C.rows[1].ok && !C.rows[2].ok && !C.rows[3].ok && !C.rows[4].ok, "file check: a real file passes; missing, folder, absolute and .. are refused with the reason", C.rows.map((r) => r.path + ":" + (r.ok ? "ok" : r.why)).join(", "));
  ok(R3.browse.ok && R3.browse.items[0].dir && R3.browse.items.some((i) => i.name === "ok.sh" && !i.dir), "folder browser: folders first, then files");
  ok(R3.w === "passing" && R3.title === "renamed" && R3.secs === 5, "a problem that should work passes; rename and the time limit (kept at 5 s or more) change", R3.w + " " + R3.title + " " + R3.secs);
  ok(R3.slow === 124, "time limit: a 9 s command is ended at 5 s", String(R3.slow));
  ok(R3.slowSt === "unresolved", "3.0.1.4: a timeout is unresolved, never a failure or a pass", R3.slowSt);
  ok(R3.full && R3.full.ok && /^1\n/.test(R3.full.text) && /40000/.test(R3.full.text), "the whole log reads back from its first line");
  ok(R3.dbg && /app\.py$/.test(R3.dbg.file) && R3.dbg.line === 2, "Debugger target: the package's copy at the traceback's line", JSON.stringify(R3.dbg));
  ok(R3.ex.ok && R3.ex.bytes > 100 && /^[0-9a-f]{64}$/.test(R3.ex.sha) && R3.ex.files >= 1, "export reports its size, SHA-256 and file count", JSON.stringify(R3.ex));
  ok(R3.forge === "failing", "a failed Forge build is kept as a failing problem", String(R3.forge));
  ok(R3.min && R3.min.stopped === true, "Stop ends that problem's shrinking", JSON.stringify(R3.min && { stopped: R3.min.stopped }));
  ok(R3.del && !R3.left, "delete removes the problem");
  ok(R3.cards > 0, "cards are written by Core (MeridianData.mind put), " + R3.cards + " writes");

  /* 3. 3.0.1.4 regressions */
  const GH = "ghp_" + "Z9".repeat(18), SK = "sk-" + "test" + "Q7".repeat(12), HF = "hf_" + "W3".repeat(12), BR = "abc" + "123def456".repeat(2);
  const SECRETS = [GH, SK, HF, BR];
  const leaks = (t) => SECRETS.filter((x) => String(t).indexOf(x) >= 0);
  fs.writeFileSync(path.join(HOME, "proj", "leak.sh"), 'echo "token ' + GH + '"\necho "Authorization: Bearer ' + BR + '"\necho "hf ' + HF + '" >&2\necho "error: login failed for key=' + SK + '"\nexit 2\n');
  fs.writeFileSync(path.join(HOME, "proj", "frob.sh"), '[ -f "$HOME/.frob" ] || { echo "frob: command not found" >&2; exit 127; }\necho frob ok\n');
  fs.writeFileSync(path.join(HOME, "proj", "frob2.sh"), 'echo "using token ' + GH + '"\n[ -f "$HOME/.frob2" ] || { echo "frob2: command not found key=' + SK + '" >&2; exit 127; }\necho frob2 ok\n');
  await p.exposeFunction("__sbx", (o) => {   /* the stand-in Sandbox: the files in a fresh folder, the command, a time limit */
    const d = fs.mkdtempSync(path.join(TMP, "sbx-")); (o.files || []).forEach((f) => { fs.mkdirSync(path.dirname(path.join(d, f.path)), { recursive: true }); fs.writeFileSync(path.join(d, f.path), f.text); });
    const t0 = Date.now(), r = cp.spawnSync("bash", ["-c", o.cmd], { cwd: d, env: Object.assign({}, process.env, { HOME, TMPDIR: TMP }), encoding: "utf8", timeout: (o.timeoutS || 30) * 1000 });
    fs.rmSync(d, { recursive: true, force: true });
    return { phase: "run", exit: r.status, out: r.stdout || "", err: r.stderr || "", ms: Date.now() - t0, timedOut: !!(r.error && r.error.code === "ETIMEDOUT") };
  });
  const R4 = await p.evaluate((SEC) => (async () => {
    const X = MeridianRepro, o = {}, real = window.__run;
    window.__evr = []; const blog = MeridianBus.log; MeridianBus.log = function (t, l) { window.__evr.push(String(t)); return blog.call(MeridianBus, t, l); };
    const bread = MeridianBus.read; let health = "ONLINE";
    MeridianBus.read = function (port) { return port === "tlm.health" ? { data: { state: health, at: Date.now() } } : bread.call(MeridianBus, port); };
    window.MeridianSandbox = Object.assign({}, window.MeridianSandbox, { run: (q) => window.__sbx({ files: q.files, cmd: q.cmd, timeoutS: q.timeoutS }) });
    const c0 = window.__cards.length;
    /* secrets */
    const lf = await X.readHome(["proj/leak.sh"]);
    const lk = await X.capture({ cmds: ["export API_TOKEN=" + SEC[1] + "; sh proj/leak.sh"], files: lf, source: "hand" });
    o.lk = { id: lk.bundle.id, sig: lk.bundle.sig, status: lk.bundle.status, title: lk.bundle.title };
    o.lkEx = await X.export(lk.bundle.id);
    const S = ParallelLab.state(); S.rp.sel = lk.bundle.id; o.ui = "";
    ["overview", "commands", "output", "env", "replays"].forEach((t) => { S.rp.tab = t; o.ui += ParallelLab.reproHtml(); });
    o.lkCards = window.__cards.slice(c0);
    /* the stable card, a status change, the proof protocol */
    const ff = await X.readHome(["proj/frob.sh"]);
    const fr = await X.capture({ title: "frob missing", cmds: ["sh proj/frob.sh"], files: ff, source: "hand", secs: 10 });
    o.fr = { id: fr.bundle.id, status: fr.bundle.status, sig: fr.bundle.sig };
    return o;
  })(), SECRETS);
  const logsDir = path.join(HOME, "meridian-repro", R4.lk.id, "logs");
  const diskText = fs.readdirSync(logsDir).map((f) => fs.readFileSync(path.join(logsDir, f), "utf8")).join("\n");
  const manText = fs.readFileSync(path.join(HOME, "meridian-repro", R4.lk.id, "manifest.json"), "utf8") + fs.readFileSync(path.join(HOME, "meridian-repro", R4.lk.id, "observed.txt"), "utf8");
  const xdir = fs.mkdtempSync(path.join(TMP, "x-")); cp.spawnSync("tar", ["xzf", R4.lkEx.path, "-C", xdir]);
  const exText = cp.spawnSync("bash", ["-c", "cd '" + xdir + "' && find . -type f ! -path '*/files/*' ! -path '*/minimal/*' -exec cat {} +"], { encoding: "utf8" }).stdout;
  ok(R4.lk.status === "failing" && /^2\|/.test(R4.lk.sig) && !leaks(R4.lk.sig).length && !leaks(R4.lk.title).length, "secrets: the signature and the title hold no secret", R4.lk.sig);
  ok(R4.lkCards.length > 0 && R4.lkCards.every((c) => !leaks(JSON.stringify(c)).length), "secrets: no card sent to Core holds one", R4.lkCards.length + " cards");
  ok(diskText.length > 0 && !leaks(diskText).length && /<SECRET>/.test(diskText), "secrets: the disk log is masked before it is written (sed in the pipe)", leaks(diskText).join(","));
  ok(!leaks(manText).length, "secrets: manifest.json and observed.txt hold none");
  ok(R4.lkEx.ok && exText.length > 0 && !leaks(exText).length, "secrets: the export's logs, manifest and observed text hold none");
  ok(R4.lkEx.secretsIn && R4.lkEx.secretsIn.some((f) => /files\/proj\/leak\.sh$/.test(f)) && /secret/.test(R4.lkEx.warn || ""), "secrets: the export names the package file that holds one (kept as captured)", JSON.stringify(R4.lkEx.secretsIn));
  ok(R4.ui.length > 1000 && !leaks(R4.ui).length, "secrets: the page shows none (overview, commands, output, environment, replays)", leaks(R4.ui).join(","));
  ok(R4.fr.status === "failing", "the frob problem fails before its tool is there", R4.fr.sig);

  const R5 = await p.evaluate((SEC) => (async () => {
    const X = MeridianRepro, o = {}, real = window.__run, id = X.list().filter((b) => b.title === "frob missing")[0].id, cid = "repro-" + id;
    const lkId = X.list().filter((b) => b.cmds[0].indexOf("leak.sh") >= 0)[0].id;
    o.evr = window.__evr.slice();
    /* explain: a failed or empty model answer is an error; the slot is the Fixer's */
    const slots = []; const ask0 = MeridianCodegen.ask;
    MeridianCodegen.ask = (m, op) => { slots.push(op && op.slot); return Promise.resolve({ ok: false, err: "the model is down", model: "x" }); };
    o.exFail = await X.explain(id);
    MeridianCodegen.ask = (m, op) => { slots.push(op && op.slot); return Promise.resolve({ ok: true, text: "   ", model: "x" }); };
    o.exEmpty = await X.explain(id);
    MeridianCodegen.ask = ask0; o.slots = slots; o.wantSlot = (window.MeridianAdapters && MeridianAdapters.codeSlot("bash")) || "fixer-shell";
    o.hypAfterFail = !!X.get(id).hypothesis;
    /* minimize refuses: a problem that should pass, and a failure that does not reproduce now (filled in by the caller) */
    const okb = X.list().filter((b) => b.expect === "pass")[0];
    o.minPass = await X.minimize(okb.id);
    o.cardsBefore = window.__cards.length;
    return { o, id, cid, lkId };
  })(), SECRETS);
  ok(R5.o.minPass && R5.o.minPass.refused && /fails now/.test(R5.o.minPass.why), "minimize refuses a problem with no recorded failure", R5.o.minPass && R5.o.minPass.why);
  ok(!R5.o.evr.some((t) => leaks(t).length), "secrets: the family log (evr.log) holds none", R5.o.evr.length + " lines");
  ok(!R5.o.exFail.ok && /model is down/.test(R5.o.exFail.why) && !R5.o.exEmpty.ok && !R5.o.hypAfterFail, "explain: a failed or empty model answer is an error, never an empty cause", R5.o.exFail.why + " / " + R5.o.exEmpty.why);
  ok(R5.o.slots.length === 2 && R5.o.slots.every((x) => x === R5.o.wantSlot), "explain asks on the Fixer's adapter slot", R5.o.slots.join(","));

  fs.writeFileSync(path.join(HOME, ".frob"), "");   /* the tool arrives (an update) */
  const R6 = await p.evaluate((ids) => (async () => {
    const X = MeridianRepro, o = {}, id = ids.id, cid = ids.cid;
    o.minNow = await X.minimize(id);
    o.sb = await X.sandbox(id); o.provenAfterOne = !!X.get(id).proven; o.statusAfterSb = X.get(id).status;
    o.noChange = await X.prove(id);
    const l = JSON.parse(localStorage.getItem("m-repro")); l.forEach((b) => { if (b.id === id) b.failedAt.env = "old"; }); localStorage.setItem("m-repro", JSON.stringify(l));
    const out0 = window.__outcomes.length;
    o.pr = await X.prove(id); o.b = X.get(id);
    o.outs = window.__outcomes.slice(out0);
    o.puts = window.__cards.filter((c) => (c.tags || []).indexOf(id) >= 0 || c.id === cid);
    return o;
  })(), R5);
  ok(R6.minNow && R6.minNow.refused && /does not reproduce now/.test(R6.minNow.why), "minimize refuses when the failure does not reproduce now (one baseline run)", R6.minNow && R6.minNow.why);
  ok(R6.sb.ok && R6.sb.verdict === "gone" && !R6.provenAfterOne, "one Sandbox pass is not a proof", R6.sb.verdict + " proven=" + R6.provenAfterOne);
  ok(!R6.noChange.ok && /Nothing changed/.test(R6.noChange.why), "the proof needs a change since the failure (a recipe or an update)", R6.noChange.why);
  ok(R6.pr.ok && R6.pr.proven && R6.pr.runs.length === 4 && R6.pr.runs.filter((r) => r.via === "sandbox").length === 3 && R6.b.proven && R6.b.proven.protocol === "repro-proof/1", "proven: 3 Sandbox runs and 1 Termux run, all passing", JSON.stringify(R6.pr.runs && R6.pr.runs.map((r) => r.via + ":" + r.state)));
  ok(R6.outs.some((x) => x.card === R5.cid && x.reward === 1 && x.scope === "sandbox" && x.learner === "parallel"), "Core gets the proof as an outcome on the card with scope sandbox (OBSERVED, not phone-VERIFIED)", JSON.stringify(R6.outs));
  ok(R6.puts.length >= 2 && R6.puts.every((c) => c.id === R5.cid) && R6.puts.some((c) => /now failing/.test(c.body)) && R6.puts.some((c) => /now fixed/.test(c.body) && /Proven/.test(c.body)), "one card id a problem (repro-<id>): the status change is written to the same card", R6.puts.map((c) => c.id + ":" + (/now (\w+)/.exec(c.body) || [])[1]).join(" "));

  /* 4. 3.0.1.4: the training adapter (meridian.repro.training.v1). A real recipe fixes a real failure, Repro proves it, and the
     export is checked: schema (the page's checker and, separately, Python's jsonschema against docs/schemas), the secrets,
     dedup, eligibility, missing and malformed evidence, and the file Termux wrote */
  const R9 = await p.evaluate((SEC) => (async () => {
    const X = MeridianRepro, T = MeridianReproTrain, R = MeridianRecipes, o = {};
    const ff = await X.readHome(["proj/frob2.sh"]);
    const cap = await X.capture({ title: "frob2 missing", cmds: ["export API_TOKEN=" + SEC[1] + "; sh proj/frob2.sh"], files: ff, source: "hand", secs: 10 });
    const id = cap.bundle.id; o.id = id; o.capStatus = cap.bundle.status;
    o.preProof = await T.collect([id]);   /* failing, not proven: rejected as not eligible */
    const rcp = R.compile({ title: "install frob2", steps: ["touch ~/.frob2"], post: ["test -f ~/.frob2"] });
    o.rcpRun = await new Promise((res) => R.run(rcp, window.__run, { confirmIrreversible: true }, res)); R.store(rcp);
    const lf = await X.linkFix(id, rcp.id); o.link = { verdict: lf && lf.verdict, fixedBy: X.get(id).fixedBy };
    o.pr = await X.prove(id); o.core = X.get(id).proven && X.get(id).proven.core;
    const c1 = await T.collect([id]); o.c1 = { n: c1.records.length, rej: c1.rejected, rec: c1.records[0] || null, line: c1.lines[0] || "" };
    const c2 = await T.collect([id, id]); o.c2 = { n: c2.records.length, dup: c2.duplicates, rid: c2.records[0] && c2.records[0].record_id };
    o.wf = X.workflow(id);
    o.exp = await T.export([id]);
    /* malformed records: the checker refuses each */
    if (!c1.records[0]) return Object.assign(o, { stop: "no record: " + JSON.stringify(c1.rejected) + " " + JSON.stringify({ pr: o.pr && { ok: o.pr.ok, proven: o.pr.proven, why: o.pr.why }, link: o.link, rcp: o.rcpRun && { ok: o.rcpRun.ok, log: (o.rcpRun.log || []).slice(-3) } }) });
    const good = c1.records[0], m = (f) => { const r = JSON.parse(JSON.stringify(good)); f(r); return T.validate(r); };
    o.bad = {
      v2: m((r) => { r.schema = "meridian.repro.training.v2"; }), noFailure: m((r) => { delete r.failure; }), extra: m((r) => { r.extra = 1; }),
      threeRuns: m((r) => { r.verification.runs.pop(); }), exit0: m((r) => { r.failure.exit_code = 0; }), unresolvedRun: m((r) => { r.verification.runs[1].state = "unresolved"; }),
      inferred: m((r) => { r.trust = "INFERRED"; }), badId: m((r) => { r.record_id = "xyz"; }), badTime: m((r) => { r.timestamps.proven_at = "yesterday"; }), noDiff: m((r) => { r.repair.diff = "changed"; })
    };
    o.parse = T.parse(c1.lines[0] + "\n{not json\n" + JSON.stringify(Object.assign({}, good, { schema: "meridian.repro.training.v0" })) + "\n");
    /* missing or incomplete evidence: refused with the reason, never filled in */
    const ev = await X.evidenceOf(id), b = async (f) => { const e = JSON.parse(JSON.stringify(ev)); f(e); const r = await T.build(e, Date.now()); return { ok: r.ok, eligible: r.eligible, why: (r.why || []).join(" ") }; };
    o.miss = {
      noOut: await b((e) => { e.failure.out = null; }), noCode: await b((e) => { e.failure.code = null; }), noFailure: await b((e) => { e.failure = null; }),
      noEnvAfter: await b((e) => { e.envAfter = null; }), recipeGone: await b((e) => { e.recipe = { id: "gone", missing: true }; }), noFiles: await b((e) => { e.files = []; }),
      fileChanged: await b((e) => { e.files[0].text += "\n# edited"; }), noCmds: await b((e) => { e.cmds = []; })
    };
    o.elig = {
      expectPass: await b((e) => { e.expect = "pass"; }), notProven: await b((e) => { e.proven = null; }), queued: await b((e) => { e.proven.core = { ok: false, trust: "", queued: true }; }),
      source: await b((e) => { e.proven.core.trust = "SOURCE"; }), twoSandbox: await b((e) => { e.proven.runs.splice(0, 1); }), failedRun: await b((e) => { e.proven.runs[3].state = "fail"; e.proven.runs[3].code = 1; }),
      regressed: await b((e) => { e.regressedSince = true; e.status = "failing"; })
    };
    /* Core's trust is passed through, never raised: a Core that answers VERIFIED is exported as VERIFIED, OBSERVED as OBSERVED */
    o.trustKept = (await b((e) => { e.proven.core.trust = "VERIFIED"; })).ok;
    /* the file write fails closed: text the Termux mask would still change is deleted, nothing exported */
    o.rawWrite = await X.writeTraining("raw-test.v1.jsonl", '{"k":"' + SEC[0] + '"}\n');
    o.noSecretsLib = await (async () => { const keep = window.MeridianSecrets; window.MeridianSecrets = null; try { const r = await T.build(ev, Date.now()); return { ok: r.ok, why: (r.why || []).join(" ") }; } finally { window.MeridianSecrets = keep; } })();
    o.list = (await T.collect()).rejected.map((r) => r.id);
    return o;
  })(), SECRETS);
  if (R9.stop) { ok(false, "training: the proven record was built", R9.stop.slice(0, 1500)); Object.assign(R9, { bad: { stop: { ok: true } }, miss: { stop: { ok: true } }, elig: { stop: { ok: true } }, parse: { records: [], errors: [] }, exp: { ok: false, why: "no record" }, rawWrite: { ok: true, why: "" }, noSecretsLib: { ok: true, why: "" }, c2: {} }); }
  const r9 = R9.c1.rec || {};
  ok(R9.capStatus === "failing" && R9.preProof.records.length === 0 && R9.preProof.rejected[0] && R9.preProof.rejected[0].eligible === false && /Not proven/.test(R9.preProof.rejected[0].why.join(" ")), "training: a failing, unproven problem is not exported", JSON.stringify(R9.preProof.rejected));
  ok(R9.rcpRun && R9.rcpRun.ok && R9.link.verdict === "gone" && R9.link.fixedBy && R9.pr.proven && R9.core && R9.core.trust === "OBSERVED", "training: a real recipe fixes it, Repro proves it, Core answers OBSERVED", JSON.stringify({ link: R9.link, core: R9.core, why: R9.pr.why }));
  ok(R9.c1.n === 1 && !R9.c1.rej.length && MeridianTrainOk(r9), "training: one record, schema meridian.repro.training.v1, trust OBSERVED from Core, card repro-<id>", JSON.stringify(R9.c1.rej));
  ok(r9.repair && r9.repair.kind === "recipe" && /^--- /.test(r9.repair.diff) && /\n\+touch ~\/\.frob2/.test(r9.repair.diff) && /install frob2|touch/.test(r9.repair.description), "training: the repair is the recipe, with a unified diff and its description", r9.repair && r9.repair.diff);
  ok(r9.failure && r9.failure.exit_code === 127 && /frob2: command not found/.test(r9.failure.error) && /^127\|/.test(r9.failure.signature) && r9.verification.runs.length === 4 && r9.verification.runs.filter((x) => x.via === "sandbox").length === 3, "training: the original failure (exit, error, signature) and the proof runs (3 Sandbox + 1 Termux)", r9.failure && r9.failure.error);
  ok(R9.c1.line.length > 0 && !leaks(R9.c1.line).length && /<SECRET>/.test(R9.c1.line) && r9.provenance.secrets_masked >= 2 && /<SECRET>/.test(r9.input.commands[0]) && /<SECRET>/.test(r9.failure.output_tail) && r9.input.files[0].sha256 === null, "training: sanitized with meridian-secrets (commands, output, files); a masked file's SHA-256 is dropped", "masked " + (r9.provenance && r9.provenance.secrets_masked));
  ok(R9.c2.n === 1 && R9.c2.dup === 1 && R9.c2.rid === r9.record_id && /^[0-9a-f]{64}$/.test(r9.record_id), "training: dedup by record_id, stable across exports", R9.c2.rid);
  ok(Object.keys(R9.bad).every((k) => !R9.bad[k].ok), "training: malformed records are refused (version, missing, extra, 3 runs, exit 0, unresolved run, INFERRED, id, time, diff)", Object.keys(R9.bad).filter((k) => R9.bad[k].ok).join(","));
  ok(R9.parse.records.length === 1 && R9.parse.errors.length === 2 && R9.parse.errors[0].line === 2 && /v1 only/.test(R9.parse.errors[1].errors[0]), "training: JSONL read back: a broken line and another schema version are refused by line", JSON.stringify(R9.parse.errors).slice(0, 200));
  ok(Object.keys(R9.miss).every((k) => !R9.miss[k].ok && R9.miss[k].eligible === true && R9.miss[k].why), "training: incomplete evidence is refused with its reason (output, exit code, failure, environment, recipe, files, SHA-256, commands)", Object.keys(R9.miss).map((k) => k + ":" + (R9.miss[k].ok ? "OK?!" : "no")).join(" "));
  ok(Object.keys(R9.elig).every((k) => !R9.elig[k].ok && R9.elig[k].eligible === false), "training: not eligible: expected to pass, not proven, Core queued, trust below OBSERVED, short or failed proof, regressed", Object.keys(R9.elig).filter((k) => R9.elig[k].ok || R9.elig[k].eligible !== false).join(","));
  ok(R9.trustKept === true && r9.trust === "OBSERVED", "training: Core's trust is passed through as Core said it, never raised by the exporter");
  ok(R9.wf && R9.wf.steps.find((x) => x.step === "export").can && R9.wf.steps.find((x) => x.step === "prove").done && R9.wf.card === "repro-" + R9.id, "training: Repro's workflow says the proven problem can be exported", JSON.stringify(R9.wf && R9.wf.steps.map((x) => x.step + ":" + (x.done ? "done" : x.can ? "can" : "no"))));
  const expText = R9.exp.ok ? fs.readFileSync(R9.exp.path.replace("$HOME", HOME), "utf8") : "";
  ok(R9.exp.ok && R9.exp.records === 1 && expText.split("\n").filter(Boolean).length === 1 && require("crypto").createHash("sha256").update(expText).digest("hex") === R9.exp.sha256 && !leaks(expText).length, "training: the JSONL file Termux wrote is the one sent (SHA-256, lines) and holds no secret", R9.exp.why || R9.exp.path);
  if (process.env.LABTEST_TRAINING_OUT && expText) fs.writeFileSync(process.env.LABTEST_TRAINING_OUT, expText);   /* a sample for the docs */
  const pyv = cp.spawnSync("python3", [path.join(ROOT, "tools", "repro_training_check.py"), R9.exp.ok ? R9.exp.path.replace("$HOME", HOME) : "/nonexistent"], { encoding: "utf8" });
  ok(pyv.status === 0 && /1 record\(s\) valid/.test(pyv.stdout), "training: Python's jsonschema validates the file against docs/schemas/meridian.repro.training.v1.schema.json", (pyv.stdout + pyv.stderr).trim().slice(0, 300));
  ok(!R9.rawWrite.ok && /secret mask still changed/.test(R9.rawWrite.why) && !fs.existsSync(path.join(HOME, "meridian-repro", ".train", "raw-test.v1.jsonl")) && !fs.existsSync(path.join(HOME, "meridian-repro", "train", "raw-test.v1.jsonl")), "training: a file the Termux mask would still change is deleted, not exported (fail closed)", R9.rawWrite.why);
  ok(!R9.noSecretsLib.ok && /sanitizer/.test(R9.noSecretsLib.why), "training: without the family sanitizer nothing is exported", R9.noSecretsLib.why);
  const embedded = await p.evaluate(() => JSON.stringify(MeridianReproTrain.schema));
  ok(embedded === JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT, "docs", "schemas", "meridian.repro.training.v1.schema.json"), "utf8"))), "training: the page's schema is docs/schemas/meridian.repro.training.v1.schema.json");

  /* 5. 3.0.1.4: Android Lab's Repro pane on Repro Lab. The pane's calls are the buttons' calls (MeridianAndroidLab.repro.run);
     every step must reach Repro on the same problem id and card, keep Repro's PASS / FAIL / UNRESOLVED, refuse a step whose
     prerequisite is missing without calling Repro, and show an empty answer, an error, a timeout and a cancel as such */
  const R10 = await p.evaluate((ids) => (async () => {
    const X = MeridianRepro, AL = MeridianAndroidLab.repro, o = {}, id = ids.id, rid = ids.rid, real = window.__run;
    const n0 = X.list().length, cid = X.cardId({ id }), c0 = window.__cards.length;
    const calls = []; const wrap = (k) => { const f = X[k]; X[k] = function () { calls.push(k + ":" + arguments[0]); return f.apply(X, arguments); }; return () => { X[k] = f; }; };
    const unwrap = ["replay", "recheck", "prove", "minimize", "evidenceOf", "export"].map(wrap);
    o.replay = await AL.run(id, "replay"); o.recheck = await AL.run(id, "recheck");
    o.min = await AL.run(id, "minimize"); o.proveAgain = await AL.run(id, "prove");
    o.ev = await AL.run(id, "evidence"); o.ex = await AL.run(id, "export"); o.pkg = await AL.run(id, "package");
    const big = X.list().filter((b) => b.title === "prog.sh stops")[0].id; o.big = big;
    o.fail = await AL.run(big, "replay");
    o.exBlocked = await AL.run(big, "export"); o.proveBlocked = await AL.run(big, "prove");
    o.calls = calls.slice(); unwrap.forEach((u) => u());
    o.n = [n0, X.list().length]; o.cid = cid;
    o.cardIds = window.__cards.slice(c0).map((c) => c.id).filter((x) => x === cid || x === "repro-" + big);
    o.otherCards = window.__cards.slice(c0).filter((c) => (c.tags || []).indexOf(id) >= 0 && c.id !== cid).length;
    /* unresolved from Repro (the runner gives nothing), an empty response, an infrastructure error, a timeout, a cancel, busy */
    const st0 = X.get(big).status;
    X.use({ termux: (s, cb) => cb(null) }); o.unres = await AL.run(big, "replay"); X.use(real); o.stSame = X.get(big).status === st0;
    const rp = X.replay;
    X.replay = () => Promise.resolve(null); o.empty = await AL.run(big, "replay");
    X.replay = () => Promise.reject(new Error("bridge gone")); o.err = await AL.run(big, "replay");
    AL.setWait(300); X.replay = () => new Promise(() => {}); o.wd = await AL.run(big, "replay"); o.wdLive = AL.live().busy;
    AL.setWait(null);
    const pend = AL.run(big, "replay"); o.busy = await AL.run(big, "recheck"); o.cancel = AL.cancel(); o.cancelled = await pend; o.cancelLive = AL.live().busy;
    X.replay = rp;
    /* minimize's Stop is Repro's stop: the best case so far is kept */
    const mp = AL.run(big, "minimize"); await new Promise((r) => setTimeout(r, 150)); o.minStop = AL.cancel(); o.minRes = await mp;
    /* the page: init into a box, open the pane, draw a proven and an unproven problem, click Replay */
    const box = document.createElement("div"); document.body.appendChild(box);
    MeridianAndroidLab.init({ mount: box, host: "parallel" });
    box.querySelector('[data-act="pane"][data-arg="repro"]').click();
    box.querySelector('[data-act="rp-sel"][data-arg="' + id + '"]').click(); o.htmlProven = box.innerHTML; o.textProven = box.textContent;
    box.querySelector('[data-act="rp-sel"][data-arg="' + big + '"]').click(); o.htmlOpen = box.innerHTML; o.textOpen = box.textContent;
    o.proveDisabled = box.querySelector('[data-step="prove"] button').disabled; o.exportDisabled = box.querySelector('[data-step="export"] button').disabled;
    box.querySelector('[data-step="replay"] button').click();
    for (let i = 0; i < 100 && AL.live().busy; i++) await new Promise((r) => setTimeout(r, 50));
    await new Promise((r) => setTimeout(r, 50)); o.htmlAfterClick = box.innerHTML;
    /* 3.0.1.4: the Engineering pane (meridian-android-eng.js) on Parallel's page, and the modules Core is told about */
    const ep = box.querySelector('[data-act="pane"][data-arg="engineering"]'); o.engPane = !!ep;
    if (ep) { ep.click(); o.engText = box.textContent; o.engHtml = box.innerHTML; }
    o.mods = JSON.stringify(window.MeridianModules || {}); o.claimNone = MeridianAndroidLab.engine.claimBuild().ok;
    MeridianAndroidLab.destroy(); box.remove();
    o.version = MeridianAndroidLab.version;
    return o;
  })(), { id: R9.id, rid: R9.c1.rec && R9.c1.rec.record_id });
  const alSrc = fs.readFileSync(path.join(ROOT, "shared/web/modules/android-lab/meridian-android-lab.js"), "utf8");
  ok(R10.replay.state === "PASS" && R10.recheck.state === "PASS" && R10.replay.card === R10.cid && R10.recheck.card === R10.cid, "Android Lab: Replay and Recheck through Repro on the proven problem: PASS, the same card", R10.replay.why + " / " + R10.recheck.why);
  ok(R10.n[0] === R10.n[1] && R10.otherCards === 0 && R10.cardIds.every((x) => x === R10.cid || x === "repro-" + R10.big), "Android Lab: no new problem and no second card from replay, recheck, prove or export", JSON.stringify(R10.n) + " " + R10.cardIds.length + " card writes");
  ok(R10.min.state === "REFUSED" && /fails now/.test(R10.min.why) && R10.proveAgain.state === "REFUSED" && !R10.calls.some((c) => c === "minimize:" + R9.id || c === "prove:" + R9.id), "Android Lab: a step whose prerequisite is missing is refused with Repro's reason and Repro is not called", R10.min.why);
  ok(R10.ev.state === "DONE" && R10.ev.detail.record_id === R9.c1.rec.record_id && R10.ev.detail.card_id === R10.cid && R10.ev.detail.trust === "OBSERVED", "Android Lab: Evidence is the same record (record_id, card, Core's OBSERVED)", JSON.stringify(R10.ev.detail));
  const alExp = R10.ex.state === "DONE" ? fs.readFileSync(R10.ex.detail.path.replace("$HOME", HOME), "utf8") : "";
  ok(R10.ex.state === "DONE" && R10.ex.detail.records === 1 && R10.ex.detail.record_ids[0] === R9.c1.rec.record_id && JSON.parse(alExp.trim()).card_id === R10.cid && !leaks(alExp).length, "Android Lab: Sanitized export writes that record, no secret in the file", R10.ex.why);
  ok(R10.pkg.state === "DONE" && (R10.pkg.detail && R10.pkg.detail.flagged || []).some((f) => /frob2\.sh$/.test(f)) && /secret/.test(R10.pkg.why) && !leaks(JSON.stringify(R10.pkg)).length, "Android Lab: the package export names the file that holds a secret, and shows none", R10.pkg.why.slice(0, 160));
  ok(R10.fail.state === "FAIL" && R10.exBlocked.state === "REFUSED" && /proven/.test(R10.exBlocked.why) && R10.proveBlocked.state === "REFUSED" && !R10.calls.some((c) => c === "evidenceOf:" + R10.big || c === "prove:" + R10.big), "Android Lab: a failing problem shows FAIL; its export and proof are refused before Repro is called", R10.exBlocked.why + " / " + R10.proveBlocked.why);
  ok(R10.calls.indexOf("replay:" + R9.id) >= 0 && R10.calls.indexOf("recheck:" + R9.id) >= 0 && R10.calls.indexOf("evidenceOf:" + R9.id) >= 0 && R10.calls.indexOf("export:" + R9.id) >= 0, "Android Lab: every step is a call to Repro's own function (no engine in the pane)", R10.calls.join(","));
  ok(!/__STEP|meridian-repro\/|repro-proof\/1",\s*sandbox:/.test(alSrc) && /MeridianRepro\.workflow|R\.workflow\(/.test(alSrc), "Android Lab: the module holds no copy of Repro's runner or proof (it calls MeridianRepro)");
  ok(R10.unres.state === "UNRESOLVED" && R10.stSame, "Android Lab: a runner that gives nothing is UNRESOLVED, the status stays", R10.unres.why);
  ok(R10.empty.state === "UNRESOLVED" && /empty/.test(R10.empty.why) && R10.err.state === "ERROR" && /infrastructure/.test(R10.err.why), "Android Lab: an empty response is UNRESOLVED; a failed call is ERROR, never FAIL", R10.empty.why + " / " + R10.err.why);
  ok(R10.wd.state === "UNRESOLVED" && /No answer from Repro within/.test(R10.wd.why) && !R10.wdLive, "Android Lab: no answer in time (runner disconnected) is UNRESOLVED and the pane is free again", R10.wd.why);
  ok(R10.busy.state === "REFUSED" && /busy/.test(R10.busy.why) && R10.cancel.ok && R10.cancelled.state === "CANCELLED" && !R10.cancelLive, "Android Lab: one step at a time; Stop waiting cancels and says nothing was verified", R10.cancelled.why);
  ok(R10.minStop.ok && /current try/.test(R10.minStop.why) && (R10.minRes.state === "CANCELLED" || R10.minRes.state === "DONE"), "Android Lab: minimize's Stop is Repro's stop and keeps the smallest case so far", R10.minRes.state + ": " + R10.minRes.why);
  ok(/Proven \(repro-proof\/1\)/.test(R10.textProven) && /Core trust: OBSERVED/.test(R10.textProven) && /Not a device verification/.test(R10.textProven) && !/\bVERIFIED\b/.test(R10.textProven), "Android Lab page: a proven problem shows the proof and Core's OBSERVED, never VERIFIED or a device claim");
  ok(/Not verified: no proof has passed/.test(R10.textOpen) && R10.proveDisabled && R10.exportDisabled && ["card", "replay", "recheck", "minimize", "prove", "evidence", "export"].every((st) => R10.htmlOpen.indexOf('data-step="' + st + '"') >= 0), "Android Lab page: the workflow's seven steps, Prove and Export disabled until their prerequisites hold");
  ok(/data-state="(FAIL|PASS|UNRESOLVED)"/.test(R10.htmlAfterClick) && /Replay: /.test(R10.htmlAfterClick), "Android Lab page: clicking Replay shows Repro's result", (R10.htmlAfterClick.match(/data-state="\w+"/g) || []).join(","));
  ok(!leaks(R10.htmlProven + R10.htmlOpen + R10.htmlAfterClick).length && R10.version === "1.11.0", "Android Lab page: no secret on the page; module 1.11.0 (unchanged)");
  ok(R10.engPane && /Builds and tests run in Repro Lab/.test(R10.engText) && /data-act="ae-add"/.test(R10.engHtml) && !leaks(R10.engHtml).length, "Android Lab page: the Engineering pane opens on Parallel's page (meridian-android-eng.js is loaded)", (R10.engText || "").slice(0, 160));
  ok(/"android-lab":"1\.11\.0"/.test(R10.mods) && /"android-eng":"1\.0\.0"/.test(R10.mods) && R10.claimNone === false, "Android Lab page: both modules register for Core's check-in; no build is claimed without the ladder", R10.mods);

  fs.rmSync(path.join(HOME, ".frob"));   /* it breaks again */
  const R7 = await p.evaluate((ids) => (async () => {
    const X = MeridianRepro, o = {}, id = ids.id, cid = ids.cid, real = window.__run, out0 = window.__outcomes.length;
    const rg = await X.replay(id); o.reg = { verdict: rg.verdict, proven: !!X.get(id).proven }; o.regOut = window.__outcomes.slice(out0);
    /* unresolved: no answer, a cut-off answer */
    const st0 = X.get(id).status;
    X.use({ termux: (s, cb) => cb(null) }); const u1 = await X.replay(id);
    X.use({ termux: (s, cb) => real.termux(s, (out) => cb(/__STEP/.test(s) ? String(out).replace(/__Z[\s\S]*$/, "") : out)) }); const u2 = await X.replay(id); X.use(real);
    o.u = { v1: u1.verdict, v2: u2.verdict, st: X.get(id).status, st0 };
    /* recheck: an unresolved run is not stamped checked and is offered again */
    const l = JSON.parse(localStorage.getItem("m-repro")); l.forEach((b) => { if (b.id === id) { b.env.hash = "older"; delete b.checkedAt; } }); localStorage.setItem("m-repro", JSON.stringify(l));
    const rc = await X.recheckAll(); o.rc = rc.filter((x) => x.id === id).map((x) => x.verdict); o.checked = X.get(id).checkedAt || null;
    o.still = (await X.needsRecheck()).list.some((b) => b.id === id);
    /* ddmin: unresolved tries are "?", and the runner that keeps failing stops it */
    const big = X.list().filter((b) => b.title === "prog.sh stops")[0];
    let n = 0; X.use({ termux: (s, cb) => { if (/__STEP/.test(s) && n++ >= 1) { cb(null); return; } real.termux(s, cb); } });
    o.dd = await X.minimize(big.id);
    X.use(real);
    /* Survival Mode */
    const bread = MeridianBus.read; const setH = (st) => { MeridianBus.read = function (port) { return port === "tlm.health" ? { data: { state: st, at: Date.now() } } : bread.call(MeridianBus, port); }; };
    setH("STORAGE_CRITICAL");
    o.crit = { cap: await X.capture({ title: "x", cmds: ["true"], files: [] }), min: await X.minimize(id), ex: await X.export(id), pr: await X.prove(id) };
    setH("RECOVERY"); const c0 = window.__cards.length;
    const rr = await X.replay(id);   /* failing again: status unchanged; force a status change to make a card */
    const l2 = JSON.parse(localStorage.getItem("m-repro")); l2.forEach((b) => { if (b.id === id) b.status = "fixed"; }); localStorage.setItem("m-repro", JSON.stringify(l2));
    const rr2 = await X.replay(id); o.rec = { v: rr2.verdict, cards: window.__cards.length - c0, queued: X.queued() };
    setH("ONLINE"); o.flushed = X.flush(); o.after = { cards: window.__cards.length - c0, queued: X.queued() };
    MeridianBus.read = bread;
    /* delete: the card is retired in Core, not left behind and not silently gone */
    const lkId = ids.lkId; await X.remove(lkId);
    o.retire = window.__cards.filter((c) => c.retire === true).map((c) => c.id);
    o.lkCid = "repro-" + lkId;
    return o;
  })(), R5);
  ok(R7.reg.verdict === "regressed" && !R7.reg.proven && R7.regOut.some((x) => x.card === R5.cid && x.reward === 0 && x.evidence), "a regression takes the proof back and tells Core with evidence", JSON.stringify(R7.regOut));
  ok(R7.u.v1 === "unresolved" && R7.u.v2 === "unresolved" && R7.u.st === R7.u.st0, "no answer, or a cut-off answer: unresolved, the status stays", JSON.stringify(R7.u));
  ok(R7.rc.length === 1 && R7.rc[0] === "same" && R7.checked !== null, "recheck with a finished run: the verdict, and only then the checked stamp", JSON.stringify([R7.rc, R7.checked]));
  ok(R7.dd && R7.dd.ok && R7.dd.unresolved === 3 && R7.dd.stopped && R7.dd.lines === 41 && /runner/.test(R7.dd.why), "ddmin: unresolved tries are unknown, not failures; three in a row stop it and nothing shrinks on them", JSON.stringify(R7.dd && { lines: R7.dd.lines, unresolved: R7.dd.unresolved, why: R7.dd.why }));
  ok(!R7.crit.cap.ok && !R7.crit.min.ok && !R7.crit.ex.ok && !R7.crit.pr.ok && [R7.crit.cap, R7.crit.min, R7.crit.ex, R7.crit.pr].every((x) => /storage is critical/.test(x.why)), "Survival Mode STORAGE_CRITICAL: capture, minimize, export and proof wait");
  ok(R7.rec.cards === 0 && R7.rec.queued >= 1 && R7.flushed >= 1 && R7.after.cards >= 1 && R7.after.queued === 0, "Survival Mode RECOVERY: the card waits in the queue and goes when Core is back", JSON.stringify([R7.rec, R7.flushed, R7.after]));
  ok(R7.retire.indexOf(R7.lkCid) >= 0, "a deleted problem's card is retired in Core under its own id", R7.retire.join(","));

  /* unresolved recheck: a runner that answers the environment but cuts every run */
  const R8 = await p.evaluate((ids) => (async () => {
    const X = MeridianRepro, real = window.__run, id = ids.id;
    const l = JSON.parse(localStorage.getItem("m-repro")); l.forEach((b) => { if (b.id === id) { b.env.hash = "oldest"; delete b.checkedAt; } }); localStorage.setItem("m-repro", JSON.stringify(l));
    X.use({ termux: (s, cb) => real.termux(s, (out) => cb(/__STEP/.test(s) ? String(out).replace(/__Z[\s\S]*$/, "") : out)) });
    const rc = await X.recheckAll(); X.use(real);
    return { v: rc.filter((x) => x.id === id).map((x) => x.verdict), checked: X.get(id).checkedAt || null, still: (await X.needsRecheck()).list.some((b) => b.id === id) };
  })(), R5);
  ok(R8.v[0] === "unresolved" && R8.checked === null && R8.still, "recheck: an unresolved run is not stamped checked and is offered again", JSON.stringify(R8));

  /* the pages draw */
  const P = await p.evaluate(() => { view = "tools"; more = "recipes"; openCmd = ""; render(); const a = document.querySelector("#plab") ? document.querySelector("#plab").textContent : ""; more = "repro"; render(); const b2 = document.querySelector("#plab") ? document.querySelector("#plab").textContent : ""; return { a, b: b2 }; });
  ok(/Recipe Compiler/.test(P.a) && /good/.test(P.a) && /Repro Lab/.test(P.b) && /prog\.sh stops/.test(P.b), "the Recipes and Repro Lab pages draw with what was made");
  ok(!errs.length, "no page errors", errs.join(" | ").slice(0, 300));
  /* Android Lab's own selfCheck replaces page globals (jobOpen, MeridianSandbox) while it runs, so it runs on a page of its own */
  const p2 = await b.newPage(); await p2.goto("about:blank"); await p2.addScriptTag({ path: path.join(ROOT, "shared/web/modules/android-lab/meridian-android-lab.js") });
  const SC = await p2.evaluate(() => { try { return MeridianAndroidLab.selfCheck(); } catch (e) { return { ok: false, failed: ["threw: " + e.message] }; } }); await p2.close();
  ok(SC.ok, "Android Lab: its own selfCheck still passes with the Repro pane (module alone)", (SC.failed || []).join(", "));
  console.log("(" + shRuns + " shell runs for the Repro Lab part, " + ((Date.now() - t0) / 1000).toFixed(1) + " s)");
  await b.close(); fs.rmSync(HOME, { recursive: true, force: true }); fs.rmSync(TMP, { recursive: true, force: true });
  console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
