/* 3.0.00: Parallel's Recipe Compiler and Repro Lab, against a real shell. Termux is a real bash in a throwaway home folder
   (its answers cut to the last 24 000 characters, like Parallel's quiet runner); the compiler, the runner, the rollback, the
   package store, the minimizer and the pages are the real code. Only the models are stand-ins.
   1. A recipe whose post-test fails is rolled back: a new folder goes away, a file that existed gets its bytes back.
      The same recipe with a true post-test passes and counts. A syntax error is caught by bash -n before anything runs.
      A command that would delete the home folder is refused.
   2. A failing script of 40 lines is captured, replayed (the same failure), shrunk by ddmin to the lines that make it fail,
      rechecked after an "update", exported as .tar.gz, and read by the (stand-in) model.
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
    window.__outcomes = [];
    window.MeridianData = Object.assign(window.MeridianData || {}, { available: () => "1", get: () => "", list: () => "{}", put: () => "ok", watch: () => "ok", mirrorIndex: () => "null", mirrorSection: () => "",
      mind: (op, j) => { if (op === "stats") return '{"ok":true}'; if (op === "outcome") window.__outcomes.push(JSON.parse(j)); return '{"ok":true,"id":"x"}'; } });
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

  /* the pages draw */
  const P = await p.evaluate(() => { view = "tools"; more = "recipes"; openCmd = ""; render(); const a = document.querySelector("#plab") ? document.querySelector("#plab").textContent : ""; more = "repro"; render(); const b2 = document.querySelector("#plab") ? document.querySelector("#plab").textContent : ""; return { a, b: b2 }; });
  ok(/Recipe Compiler/.test(P.a) && /good/.test(P.a) && /Repro Lab/.test(P.b) && /prog\.sh stops/.test(P.b), "the Recipes and Repro Lab pages draw with what was made");
  ok(!errs.length, "no page errors", errs.join(" | ").slice(0, 300));
  console.log("(" + shRuns + " shell runs for the Repro Lab part, " + ((Date.now() - t0) / 1000).toFixed(1) + " s)");
  await b.close(); fs.rmSync(HOME, { recursive: true, force: true }); fs.rmSync(TMP, { recursive: true, force: true });
  console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
