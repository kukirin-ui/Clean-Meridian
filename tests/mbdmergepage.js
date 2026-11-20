/* Parallel's Diagnose page with the merged engines: the old error engine as eyes (weak evidence), the model-based engine
   as brain, and the dependency tree read on the phone. Termux is a stand-in that answers the tree script from a fixture
   (tests/diag-tree/termux-rsync-xxhash-missing.tree: Termux format, NOT captured on a phone).
   Checked:
   - a pasted error: the old reading is shown as weak evidence; nothing runs by itself; no REPAIR before a real check
   - the tree is offered as a COLLECT bubble with the read-only script (dpkg -S, readelf, dpkg -s, dpkg -V) and runs only on its tap
   - after the tree: the session is rebuilt with it, the tree line is shown, the engine names the deleted library's package,
     and REPAIR appears, confirmed by the tree's read-only results, labelled REPAIR, running only on its tap
   - the old engine's text for the same part is shown under REPAIR; the page never scrolls or navigates by itself
   - a saved diagnosis replays to the same top diagnosis (the tree is kept in the record)
   NODE_PATH=/opt/npm-tools/node_modules node tests/mbdmergepage.js */
const path = require("path"), fs = require("fs"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const TREE = fs.readFileSync(path.join(__dirname, "diag-tree", "termux-rsync-xxhash-missing.tree"), "utf8");

(async () => {
  const b = await chromium.launch(launchOpts()); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" }); const p = await ctx.newPage();
  p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(tree => {
    let job = { done: true, out: "", code: 0 };
    window.__ran = [];
    window.__mf.over["MeridianPhone.startJob"] = function (cmd) {
      cmd = String(cmd); window.__ran.push(cmd);
      const out = /@@T-LINKER/.test(cmd) ? tree : /MBD_CHECK/.test(cmd) ? "@@MBD-RC 1" : "@@MBD-RC 0";
      job = { done: true, out: out + "\nexit 0", code: 0 }; return "ok";
    };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
  }, TREE);
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"), { timeout: 60000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => goNav({ view: "diagnose", more: "menu", openCmd: "" })); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!window.MeridianMBD && !!window.MeridianTree && !!window.MeridianDiagBridge && !!window.MeridianDiag), "the page has the engine, the tree reader, the bridge and the old engine");
  const scrollTops = () => p.evaluate(() => [...document.querySelectorAll("*")].filter(n => n.scrollTop > 0).length + window.scrollY);
  const report = () => p.evaluate(() => { const R = document.getElementById("dgres"); return { text: R.innerText,
    bubbles: [...R.querySelectorAll(".mbb")].map(x => ({ key: x.getAttribute("data-mbkey"), label: x.querySelector(".mbl").textContent, cmd: (x.querySelector("textarea[data-mbcmd]") || {}).value || "" })),
    top: (R.querySelector(".dgprob b") || {}).textContent || "", repair: !!R.querySelector(".mbrepair") }; });
  /* without Core Parallel has one Termux runner, and its own start-up reads go first: wait until the tapped job is read back
     (at most 8 s) instead of a fixed 0.7 s */
  const tap = async key => {
    await p.evaluate(k => document.querySelector('#dgres [data-mbrun="' + k + '"]').click(), key); await p.waitForTimeout(300);
    await p.waitForFunction(k => { const b = document.querySelector('#dgres [data-mbrun="' + k + '"]'); return !b || !/Running/.test(b.textContent); }, key, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
  };

  await p.click("#dgin"); await p.keyboard.insertText("$ rsync -a notes/ backup/\nCANNOT LINK EXECUTABLE \"rsync\": library \"libxxhash.so.0\" not found: needed by main executable\nexit 1");
  const s0 = await scrollTops();
  await p.evaluate(() => document.getElementById("dggo").click());
  await p.waitForFunction(() => /PARALLEL DIAGNOSIS/.test((document.getElementById("dgres") || {}).innerText || ""), null, { timeout: 10000 }).catch(() => { });
  await p.waitForTimeout(600);
  let r = await report();
  const diagJobs = () => p.evaluate(() => window.__ran.filter(c => /@@MBD|@@T-/.test(c)));
  ok((await diagJobs()).length === 0, "nothing ran by itself after the paste");
  ok(!r.repair, "no REPAIR before any check or tool result");
  const tb = r.bubbles.find(x => x.key === "tree");
  ok(tb && tb.label === "COLLECT" && /dpkg -S/.test(tb.cmd) && /readelf -d/.test(tb.cmd) && /dpkg -V/.test(tb.cmd) && / rsync; do/.test(tb.cmd) && /libxxhash\.so\.0/.test(tb.cmd), "the tree is a COLLECT bubble with its read-only script for rsync and the named library", tb && tb.cmd.split("\n")[0]);
  ok(/built-in maps were used \(fallback\)/.test(r.text), "before the tree, the engine says it uses its built-in maps (fallback)");

  await tap("tree");
  r = await report();
  ok((await diagJobs()).length === 1 && /@@T-LINKER/.test((await diagJobs())[0]), "one tap ran exactly the tree script");
  ok(/Read from the error text \(weak evidence: it suggests, it never decides\): package xxhash/.test(r.text), "once the tree knows who owns the named library, the old reading suggests it as weak evidence");
  ok(/Dependency tree \(read on this phone\): rsync: package rsync/.test(r.text) && /libxxhash\.so\.0 \(MISSING, from xxhash/.test(r.text), "the tree line shows rsync's package and the missing library with its owner");
  ok(/xxhash/.test(r.top) && /Dependency tree: read on this phone/.test(r.text), "the engine's top diagnosis is the xxhash package; its reasoning says the tree was read", r.top);
  ok(r.repair && r.bubbles.some(x => x.label === "REPAIR" && /pkg (install|reinstall) -y xxhash/.test(x.cmd)) && /tree:ldpath probe failed|tree:dpkg-verify probe failed/.test(r.text), "REPAIR for xxhash, confirmed by the tree's read-only results", r.bubbles.filter(x => x.label === "REPAIR").map(x => x.cmd.split("\n")[1]).join(" / "));
  ok(/The error engine says: The library 'libxxhash\.so\.0' is not installed/.test(r.text), "the old engine's explanation for the same part is shown under REPAIR");
  ok((await diagJobs()).length === 1, "the REPAIR did not run by itself");
  ok(await scrollTops() === s0, "the page did not scroll by itself");
  const top1 = r.top;
  const rid = (r.text.match(/PARALLEL DIAGNOSIS #(MB-\d+)/) || [])[1];
  await p.evaluate(() => document.getElementById("dgnew").click()); await p.waitForTimeout(300);
  await p.evaluate(id => { const h = document.querySelector('[data-dghist="' + id + '"]'); if (h) h.click(); }, rid); await p.waitForTimeout(500);
  r = await report();
  ok(r.top === top1, "the saved diagnosis replays to the same top diagnosis (the tree is kept)", r.top);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "340 px: no horizontal overflow");
  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})();
