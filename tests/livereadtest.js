/* 3.0.00: Chat's live readings follow the model. Off by default (no reading while Tweaks is closed and no model runs),
   on while a model runs, and "Always" / "Only on this page" in Tweaks. With Core, Chat asks Core (tlm.phone); without Core,
   it reads /sys/class/thermal through the app's own sysRead.   node tests/livereadtest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
/* a phone with two readable thermal zones; with core: a Core that records the asks */
const PHONE = (core) => {
  window.__asks = [];
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }   /* the living background is drawn in software here */
  const zones = { 0: ["cpu-0-0", "52000"], 1: ["battery", "34100"] };
  /* bridges.js: a test replaces one answer through window.__mf.over */
  window.__mf = window.__mf || {}; window.__mf.over = window.__mf.over || {};
  window.__mf.over["MeridianPhone.sysRead"] = (p) => { const m = String(p).match(/thermal_zone(\d+)\/(type|temp)$/); if (!m || !zones[m[1]]) return ""; return m[2] === "type" ? zones[m[1]][0] : zones[m[1]][1]; };
  if (!core) { window.__mf.over["MeridianAsync.state"] = () => "0"; window.__mf.over["MeridianElevate.state"] = () => 0; }   /* no Core helper on this phone */
  if (core) window.MeridianWork = { available: () => "1", cancel: () => "ok", start: (kind, id, json) => { if (kind === "phone") window.__asks.push(JSON.parse(json).on); return "ok"; } };
};
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  for (const core of [true, false]) {
    const p = await b.newPage({ viewport: { width: 340, height: 740 } }); const errs = [];
    p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(PHONE, core);
    await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html"), { timeout: 180000 }); await p.waitForTimeout(1500);
    if (core) {
      await p.waitForTimeout(10500);
      ok(await p.evaluate(() => !__asks.some(Boolean)), "default: no reading while Tweaks is closed and no model runs", await p.evaluate(() => JSON.stringify(__asks)));
      await p.evaluate(() => { X.mesh = X.mesh || { models: [] }; X.mesh.loaded = "m1"; }); await p.waitForTimeout(10500);
      ok(await p.evaluate(() => __asks[__asks.length - 1] === true), "a loaded model turns the readings on (Core is asked)");
      await p.evaluate(() => { X.mesh.loaded = ""; }); await p.waitForTimeout(10500);
      ok(await p.evaluate(() => __asks[__asks.length - 1] === false), "and they stop when the model is gone");
      await p.evaluate(() => { X.liveRead = "always"; }); await p.waitForTimeout(10500);
      ok(await p.evaluate(() => __asks[__asks.length - 1] === true), "Always keeps them on without a model");
      await p.evaluate(() => { X.liveRead = "page"; X.mesh.loaded = "m1"; }); await p.waitForTimeout(10500);
      ok(await p.evaluate(() => __asks[__asks.length - 1] === false), "Only on this page ignores a loaded model");
    } else {
      await p.evaluate(() => { X.tweaksSec = "guard"; xsheet = "phone"; paint(); }); await p.waitForTimeout(5000);
      const txt = await p.evaluate(() => (document.querySelector("#pghtemps") || {}).innerText || "");
      ok(/CPU\s*52°/.test(txt) && /Battery\s*34°/.test(txt), "without Core, Tweaks reads the thermal zones itself", txt.replace(/\n/g, " "));
      ok(await p.evaluate(() => !!document.querySelector("[data-pglive]")), "Tweaks shows the Live readings choice");
    }
    ok(!errs.length, (core ? "with" : "without") + " Core: no page errors", errs.join(" | "));
    await p.close();
  }
  await b.close();
  console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
