/* 3.0.00: Parallel's Recipe Compiler and Repro Lab, against a real shell. Termux is a real bash in a throwaway home folder
   (its answers cut to the last 24 000 characters, like Parallel's quiet runner); the compiler, the runner, the rollback, the
   package store, the minimizer and the pages are the real code. Only the models are stand-ins.
   1. A recipe whose post-test fails is rolled back: a new folder goes away, a file that existed gets its bytes back.
      The same recipe with a true post-test passes and counts. A syntax error is caught by bash -n before anything runs.
      A command that would delete the home folder is refused.
   2. A failing script of 40 lines is captured, replayed (the same failure), shrunk by ddmin to the lines that make it fail,
      rechecked after an "update", exported as .tar.gz, and read by the (stand-in) model.
   3. 3.0.13 regressions, one per bug found in the Repro Lab audit (synthetic secrets only, built here, never real ones):
      secrets masked in the signature, the cards, the family log, the disk logs, the manifest, the export and the page;
      pass / fail / unresolved (no answer, a cut-off run, a timeout) and no "checked" stamp on an unresolved recheck;
      one card id a problem (repro-<id>), a status change still written, a deleted problem's card retired; the model's
      failure is an error; minimize refuses without a failure that reproduces now; ddmin's "?" for unresolved tries;
      proven only through the protocol (scope "sandbox" for Core); Survival Mode (critical storage refuses, recovery queues).
      The Sandbox in part 3 is a stand-in (a real bash in a fresh folder): the real one needs Termux.
   node tests/labtest.js */
const path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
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
      mind: (op, j) => { if (op === "stats") return '{"ok":true}'; if (op === "outcome") window.__outcomes.push(JSON.parse(j)); if (op === "put") window.__cards.push(JSON.parse(j)); return '{"ok":true,"id":"x"}'; } });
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
  ok(R3.slowSt === "unresolved", "3.0.13: a timeout is unresolved, never a failure or a pass", R3.slowSt);
  ok(R3.full && R3.full.ok && /^1\n/.test(R3.full.text) && /40000/.test(R3.full.text), "the whole log reads back from its first line");
  ok(R3.dbg && /app\.py$/.test(R3.dbg.file) && R3.dbg.line === 2, "Debugger target: the package's copy at the traceback's line", JSON.stringify(R3.dbg));
  ok(R3.ex.ok && R3.ex.bytes > 100 && /^[0-9a-f]{64}$/.test(R3.ex.sha) && R3.ex.files >= 1, "export reports its size, SHA-256 and file count", JSON.stringify(R3.ex));
  ok(R3.forge === "failing", "a failed Forge build is kept as a failing problem", String(R3.forge));
  ok(R3.min && R3.min.stopped === true, "Stop ends that problem's shrinking", JSON.stringify(R3.min && { stopped: R3.min.stopped }));
  ok(R3.del && !R3.left, "delete removes the problem");
  ok(R3.cards > 0, "cards are written by Core (MeridianData.mind put), " + R3.cards + " writes");

  /* 3. 3.0.13 regressions */
  const GH = "ghp_" + "Z9".repeat(18), SK = "sk-" + "test" + "Q7".repeat(12), HF = "hf_" + "W3".repeat(12), BR = "abc" + "123def456".repeat(2);
  const SECRETS = [GH, SK, HF, BR];
  const leaks = (t) => SECRETS.filter((x) => String(t).indexOf(x) >= 0);
  fs.writeFileSync(path.join(HOME, "proj", "leak.sh"), 'echo "token ' + GH + '"\necho "Authorization: Bearer ' + BR + '"\necho "hf ' + HF + '" >&2\necho "error: login failed for key=' + SK + '"\nexit 2\n');
  fs.writeFileSync(path.join(HOME, "proj", "frob.sh"), '[ -f "$HOME/.frob" ] || { echo "frob: command not found" >&2; exit 127; }\necho frob ok\n');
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
  console.log("(" + shRuns + " shell runs for the Repro Lab part, " + ((Date.now() - t0) / 1000).toFixed(1) + " s)");
  await b.close(); fs.rmSync(HOME, { recursive: true, force: true }); fs.rmSync(TMP, { recursive: true, force: true });
  console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
