/* Meridian Core's 3D menu end to end (out/assets/hub), with a simulated HubNative. Phone size 340 x 740.
   - a tap on each of the four portals dives in and asks the phone to open that app (HubNative.launch); coming back
     (hubResume) flies back out to the menu
   - a tap on the centre opens Core's own page; each block and each of its buttons does its job through HubNative;
     Back closes a sheet first, then the page
   - the gear opens the family settings: theme, accent, motion and haptics are stored and shared (m-prefs)
   - with no native app to open, a truthful in-document fallback supports Retry and Back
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
  const phase = () => p.evaluate(() => window.MeridianStore.phase);
  const centres = await p.evaluate(() => Array.from(document.querySelectorAll("#labels > *")).map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
  ok(centres.length >= 4, "the menu shows the app labels", centres.map(c => c.t).join(" "));
  for (const id of ["parallel", "gaming", "nullcloud", "chat"]) {
    const c = centres.find(x => x.t.toLowerCase().indexOf(id) >= 0);
    if (!c) { ok(false, "label for " + id); continue; }
    await p.mouse.click(c.x, c.y); await p.waitForTimeout(400);
    const launched = await p.evaluate(id => window.__hn.some(x => x[0] === "launch" && x[1] === id), id);
    ok(launched && (await phase()) === "module", "a tap on " + id + " dives in and opens the app");
    await p.evaluate(() => window.hubResume()); await p.waitForTimeout(500);
    ok((await phase()) === "menu", "coming back from " + id + " flies out to the menu");
  }
  await p.mouse.click(170, 370); await p.waitForTimeout(500);
  ok(await p.evaluate(() => window.MeridianCorePage.isOpen() && document.getElementById("corepage").classList.contains("on")), "a tap on the centre opens Core's page");
  const blocks = await p.evaluate(() => Array.from(document.querySelectorAll("#cpblocks [data-cp]")).map(b => b.getAttribute("data-cp")));
  ok(blocks.length >= 4, "Core's page has its blocks", blocks.join(" "));
  const silent = [];
  for (const k of blocks) {
    const n0 = await p.evaluate(() => window.__hn.length + "|" + (document.getElementById("cpsheet") || {}).className + "|" + document.getElementById("cpblocks").innerText);
    await p.evaluate(k => { const el = document.querySelector('#cpblocks [data-cp="' + k + '"]'); (el.tagName === "BUTTON" ? el : el.querySelector("small")).click(); }, k); await p.waitForTimeout(250);
    const n1 = await p.evaluate(() => window.__hn.length + "|" + (document.getElementById("cpsheet") || {}).className + "|" + document.getElementById("cpblocks").innerText);
    if (n0 === n1) silent.push(k);
    await p.evaluate(() => { if (window.hubBack && document.getElementById("cpsheet") && /on|open/.test(document.getElementById("cpsheet").className)) window.hubBack(); }); await p.waitForTimeout(150);
  }
  ok(!silent.length || silent.every(k => k === "helper" || k === "priority"), "each block opens its sheet or does its job", silent.join(" "));
  const acts = await p.evaluate(() => Array.from(document.querySelectorAll("#cpblocks [data-act]")).map(b => b.getAttribute("data-act") + ":" + (b.getAttribute("data-arg") || "")));
  const quiet = [];
  for (const a of acts) {
    const [act, arg] = a.split(":");
    const n0 = await p.evaluate(() => window.__hn.length + "|" + document.body.innerText.length);
    await p.evaluate(x => { const sel = '#cpblocks [data-act="' + x[0] + '"]' + (x[1] ? '[data-arg="' + x[1] + '"]' : ""); const el = document.querySelector(sel); if (el) el.click(); }, [act, arg]); await p.waitForTimeout(250);
    const n1 = await p.evaluate(() => window.__hn.length + "|" + document.body.innerText.length);
    if (n0 === n1) quiet.push(a);
    await p.evaluate(() => { if (window.hubBack && document.getElementById("cpsheet") && /on|open/.test(document.getElementById("cpsheet").className)) window.hubBack(); }); await p.waitForTimeout(150);
  }
  ok(!quiet.length, "every button on Core's page does something", quiet.join(" "));
  ok(await p.evaluate(() => window.hubBack() === true && !window.MeridianCorePage.isOpen()), "Back closes Core's page");
  await p.waitForTimeout(600);
  ok((await phase()) === "menu", "and the menu is back");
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

  /* Missing standalone app: a safe in-document fallback, never a bridged iframe. */
  const o = await page(false);
  const c2 = await o.p.evaluate(() => { const e = Array.from(document.querySelectorAll("#labels > *")).find(x => /CHAT/i.test(x.textContent)); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await o.p.mouse.click(c2.x, c2.y); await o.p.waitForTimeout(800);
  ok(await o.p.evaluate(() => window.MeridianStore.phase === "module" && !document.querySelector("#modhost iframe") && !!document.querySelector("#modhost [data-missing-app=chat]") && /not installed|could not open/i.test(document.getElementById("modhost").innerText) && document.getElementById("overlay").classList.contains("open")), "without the app, Chat shows a truthful non-frame fallback");
  const beforeRetry = await o.p.evaluate(() => window.__hn.filter(x => x[0] === "launch" && x[1] === "chat").length);
  await o.p.click('#modhost button[data-retry-app="chat"]');
  ok(await o.p.evaluate(n => window.__hn.filter(x => x[0] === "launch" && x[1] === "chat").length === n + 1, beforeRetry), "missing app Retry really attempts a native launch");
  ok(!await o.p.$('#modhost iframe'), "Retry never creates an iframe");
  await o.p.click("#back"); await o.p.waitForTimeout(900);
  ok(await o.p.evaluate(() => window.MeridianStore.phase === "menu"), "Back flies out to the menu");
  await o.p.evaluate(() => window.MeridianHub.enter('chat')); await o.p.waitForTimeout(500);
  await o.p.evaluate(() => {
    const launch = window.HubNative.launch;
    window.HubNative.launch = id => { launch(id); return true; };
  });
  await o.p.click('#modhost button[data-retry-app="chat"]');
  ok(await o.p.evaluate(() => !document.querySelector('#modhost [data-missing-app]') && !document.getElementById('overlay').classList.contains('open')), "successful Retry removes the fallback and hides its overlay");
  await o.p.evaluate(() => window.hubResume()); await o.p.waitForTimeout(900);
  ok(await o.p.evaluate(() => window.MeridianStore.phase === 'menu'), "coming back after successful Retry restores the menu");
  ok(!o.errs.length, "no errors", o.errs.slice(0, 3).join(" | "));
  await o.ctx.close();
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
