/* No built-in local models in Chat: a fresh install starts with an empty list, the code names no local model as a
   default (the online provider list, which names the online APIs' own model ids, is left out of the scan), and the
   one-time migration drops the old built-in entries whose file is not on the phone while it keeps the ones that are
   there and every model you added. Phone size 340 x 740, shared bridge mock tests/bridges.js.
   node tests/modelnames.js      (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
const WWW = path.join(ROOT, "out/assets/www");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const NAMES = /\b(qwen|gemma|tinyllama|llama[ -]?\d|phi-?\d|mistral|deepseek|smollm|granite|olmo)/i;

(async () => {
  // 1. the code: no local model names (the seat id "localqwen" is an internal id kept for old settings)
  const hits = [];
  for (const f of ["chat.js", "index.html"]) {
    let s = fs.readFileSync(path.join(WWW, f), "utf8");
    const a = s.indexOf("const PROVIDERS = ["); if (a >= 0) s = s.slice(0, a) + s.slice(s.indexOf("];", a));
    s.split("\n").forEach((l, i) => { const t = l.replace(/localqwen/g, ""); if (NAMES.test(t)) hits.push(f + ": " + t.trim().slice(0, 90)); });
  }
  ok(!hits.length, "no local model names in Chat's code", hits.slice(0, 3).join(" || "));

  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  async function page(seed, extra) {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    p.on("pageerror", e => errs.push("pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    if (extra) await p.addInitScript(extra);
    if (seed) await p.addInitScript(chatSeed, seed);
    await p.goto("file://" + path.join(WWW, "index.html")); await p.waitForTimeout(900);
    return p;
  }

  // 2. a fresh install: the list is empty
  let p = await page(null);
  const fresh = await p.evaluate(() => JSON.parse(localStorage.getItem("mchat-v17") || "{}").mesh);
  ok(fresh && Array.isArray(fresh.models) && fresh.models.length === 0, "a fresh install has no models in the list", JSON.stringify(fresh && fresh.models));
  await p.close();

  // 3. migration: old built-in entries (ids q4, q9, g4) are checked in Termux; q4's file is there, q9's and g4's are not
  const termux = function () {
    window.__jobs = [];
    let job = { done: true, out: "", code: 0 };
    window.__mf.over["MeridianPhone.startJob"] = function (s) { window.__jobs.push(String(s)); job = { done: true, out: /echo HAVE/.test(s) ? "HAVE q4\n" : "ok\n", code: 0 }; return "ok"; };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
  };
  p = await page({ x: { v245m: false, mesh: { models: [model("q4", "Old one", 4), model("q9", "Old two", 9), model("g4", "Old three", 4.5), model("u1", "Mine 2B", 2)] } } }, termux);
  await p.waitForTimeout(3500);
  const after = await p.evaluate(() => { const x = JSON.parse(localStorage.getItem("mchat-v17")); return { ids: x.mesh.models.map(m => m.id), done: x.v245m, jobs: window.__jobs }; });
  ok(after.jobs.some(j => /HAVE q4/.test(j) && /HAVE q9/.test(j) && /HAVE g4/.test(j)), "Termux is asked which old files exist");
  ok(after.ids.join() === "q4,u1" && after.done === true, "missing old entries are dropped; the present one and yours stay", after.ids.join());
  await p.close();

  // 4. without Termux the migration waits for the next start
  const noTermux = function () { window.__mf.over["MeridianPhone.termuxLinked"] = function () { return ""; }; };
  p = await page({ x: { v245m: false, mesh: { models: [model("q9", "Old two", 9)] } } }, noTermux);
  await p.waitForTimeout(3500);
  const wait = await p.evaluate(() => { const x = JSON.parse(localStorage.getItem("mchat-v17")); return { ids: x.mesh.models.map(m => m.id), done: !!x.v245m }; });
  ok(wait.ids.join() === "q9" && !wait.done, "without Termux nothing is dropped yet", JSON.stringify(wait));
  await p.close();

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
