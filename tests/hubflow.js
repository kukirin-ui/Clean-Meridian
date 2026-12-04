/* Meridian Core's one page end to end (out/assets/hub, hub-graph.js), with a simulated HubNative. Phone size 340 x 740.
   - a tap on each of the four apps asks the phone to open it (HubNative.launch)
   - every part of Core's own controls (they were the blocks of Core's second page) does its job through HubNative or opens
     its sheet; Back closes a sheet first
   - the gear opens the family settings: theme, accent, motion and haptics are stored and shared (m-prefs)
   - when an app does not open, the page says so and Open tries again: never a frame in its place
   node tests/hubflow.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const NATIVE = launches => {
  const calls = window.__hn = [];
  const rec = (m, r) => function () { calls.push([m].concat(Array.prototype.slice.call(arguments))); return typeof r === "function" ? r.apply(null, arguments) : r; };
  window.HubNative = {
    launch: rec("launch", launches), haptic: rec("haptic", "ok"), copy: rec("copy", "ok"),
    selfTest: rec("selfTest", JSON.stringify([{ name: "Helper", ok: true, detail: "running" }])),
    coreStatus: rec("coreStatus", JSON.stringify({ helper: "running", paired: true, priority: "normal", apps: [] })),
    coreInfo: rec("coreInfo", JSON.stringify({ version: "2.5.0", log: [{ app: "Chat", action: "WORK_START", at: Date.now() }] })),
    coreAction: rec("coreAction", "ok"), pairNotify: rec("pairNotify", "ok"), releaseRam: rec("releaseRam", "ok"),
    parse: function (s) { return s; }
  };
};
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }));
  const URL0 = "file://" + path.join(ROOT, "out/assets/hub/index.html");
  const page = async launches => {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 } });
    const p = await ctx.newPage(); const errs = [];
    p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
    await p.addInitScript(NATIVE, launches);
    await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "reduce" })); localStorage.setItem("meridian-aurora", JSON.stringify({ met: 1 }));   /* Aurora already met: her first meeting is assistanttest's, not this page's */ } catch (e) {} });   /* Motion off: the dive ends at once */
    await p.goto(URL0); await p.waitForTimeout(1500);
    return { p, ctx, errs };
  };
  const { p, ctx, errs } = await page(true);
  const tap = q => p.evaluate(q => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, q);
  ok(await p.evaluate(() => document.querySelectorAll("#mgw .mgn.app").length === 4 && getComputedStyle(document.getElementById("gl")).display === "none"), "the one page shows the four apps, the old menu is gone");
  for (const id of ["parallel", "gaming", "nullcloud", "chat"]) {
    await tap('.mgn[data-n="app.' + id + '"]'); await p.waitForTimeout(250);
    ok(await p.evaluate(id => window.__hn.some(x => x[0] === "launch" && x[1] === id), id), "a tap on " + id + " opens the app");
  }
  const CONTROLS = { "core.elevation": ["helper", "pair", "wireless", "log"], "core.memgov": ["ram"], "core.phone": ["phone"], "core.page": ["update", "test", "family", "settings"] };
  const quiet = [];
  for (const [part, list] of Object.entries(CONTROLS)) {
    for (const a of list) {
      await p.evaluate(id => window.MeridianGraph.sheet(id), part); await p.waitForTimeout(200);   /* a part's sheet, also for the second part on a card */
      const n0 = await p.evaluate(() => window.__hn.length + "|" + ((document.getElementById("mgout") || {}).textContent || "") + "|" + window.MeridianCorePage.isOpen() + "|" + document.getElementById("prefs").classList.contains("on"));
      if (!await tap('#mgsheet [data-a="' + a + '"],#mgsheet [data-g="' + a + '"]')) { quiet.push(part + ":" + a + " (missing)"); continue; }
      await p.waitForTimeout(250);
      const n1 = await p.evaluate(() => window.__hn.length + "|" + ((document.getElementById("mgout") || {}).textContent || "") + "|" + window.MeridianCorePage.isOpen() + "|" + document.getElementById("prefs").classList.contains("on"));
      if (n0 === n1) quiet.push(part + ":" + a);
      await p.evaluate(() => { document.getElementById("prefs").classList.remove("on"); while (window.hubBack && window.hubBack()) { } });
    }
  }
  ok(!quiet.length, "every one of Core's controls does something, from its own part", quiet.join(" "));
  await tap('.mgn[data-n="core.trust"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => window.hubBack() === true && !document.getElementById("mgsheet").classList.contains("on")), "Back closes a part's sheet");
  await p.click("#gear"); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.getElementById("prefs").classList.contains("on")), "the gear opens the family settings");
  await p.click('#prefs [data-k="theme"] [data-v="light"]'); await p.waitForTimeout(150);
  const motion = await p.$('#prefs [data-k="motion"] [data-v="full"]'); if (motion) { await motion.click(); await p.waitForTimeout(150); }
  const pr = await p.evaluate(() => JSON.parse(localStorage.getItem("m-prefs") || "{}"));
  ok(pr.theme === "light" && (!motion || pr.motion === "full"), "theme and motion are stored for the whole family", JSON.stringify(pr));
  await p.click("#pclose"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.getElementById("prefs").classList.contains("on")), "Close shuts the settings");
  ok(!errs.length, "no errors in the menu", errs.slice(0, 3).join(" | "));
  await ctx.close();

  /* An app that does not open: the page says so, Open tries again, never a bridged iframe. */
  const o = await page(false);
  await o.p.evaluate(() => document.querySelector('.mgn[data-n="app.chat"]').click()); await o.p.waitForTimeout(400);
  ok(await o.p.evaluate(() => document.getElementById("mgsheet").classList.contains("on") && /did not open/.test(document.getElementById("mgsheet").textContent) && !document.querySelector("iframe")), "a missing app: its sheet says it did not open, no frame");
  const beforeRetry = await o.p.evaluate(() => window.__hn.filter(x => x[0] === "launch" && x[1] === "chat").length);
  await o.p.evaluate(() => document.querySelector('#mgsheet [data-g="open"]').click()); await o.p.waitForTimeout(200);
  ok(await o.p.evaluate(n => window.__hn.filter(x => x[0] === "launch" && x[1] === "chat").length === n + 1, beforeRetry), "Open really tries the native launch again");
  ok(!await o.p.$("iframe"), "and never creates an iframe");
  ok(!o.errs.length, "no errors", o.errs.slice(0, 3).join(" | "));
  await o.ctx.close();
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
