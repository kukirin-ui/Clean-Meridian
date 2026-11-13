/* Parallel's config.json: read only through the native bridge (MeridianPhone.meshConfig); the page itself never requests
   config.json (fetch and XMLHttpRequest are refused on file:///android_asset), and without the bridge the built-in mesh
   defaults stay, with no console error. Phone size 340 x 740, shared bridge mock tests/bridges.js.
   node tests/parallelconfig.js      (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
const PAGE = "file://" + path.join(ROOT, "out/assets/www_parallel/index.html");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

async function open(b, bridgeConfig) {
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [], asked = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  p.on("request", r => { if (/config\.json/.test(r.url())) asked.push(r.url()); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  if (bridgeConfig) await p.addInitScript(c => { window.__mf.over["MeridianPhone.meshConfig"] = function () { return c; }; }, JSON.stringify(bridgeConfig));
  await p.goto(PAGE); await p.waitForTimeout(1500);
  return { p, errs, asked };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));

  // 1. the bridge has no config (the mock answers "{}"): built-in defaults, no request, no error
  let s = await open(b, null);
  const d = await s.p.evaluate(() => ({ set: typeof meshActiveSet === "string" ? meshActiveSet : "", log: meshLines.join("\n") }));
  ok(!s.asked.length, "no request for config.json from the page", s.asked.join(" "));
  ok(/built-in mesh defaults/.test(d.log), "the mesh log says the built-in defaults are used");
  ok(!s.errs.length, "no console errors without the bridge config", s.errs.slice(0, 2).join(" | "));
  await s.p.close();

  // 2. the bridge returns a config (as the app does on the phone): it is applied
  s = await open(b, { set: "set-b", mesh: { roster: "set-b" } });
  const c = await s.p.evaluate(() => ({ set: typeof meshActiveSet === "string" ? meshActiveSet : "", log: meshLines.join("\n") }));
  ok(c.set === d.set, "a bridge config no longer switches fixed model sets (the mesh uses the models ticked on the Mesh page)", d.set + " -> " + c.set);
  ok(!/built-in mesh defaults/.test(c.log) && !s.asked.length && !s.errs.length, "no defaults note, no request and no console errors with the bridge config", s.errs.slice(0, 2).join(" | "));
  await s.p.close();

  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
