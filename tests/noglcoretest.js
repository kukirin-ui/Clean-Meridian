/* 3.0.32 Core's page without WebGL2 and after a lost graphics context (apps/core/web/hub.js noGL): a plain menu instead of
   a blank screen, the apps open from it, Settings opens with Health (its items and Repair) and closes again.
   node tests/noglcoretest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function fake() {
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); localStorage.setItem("meridian-aurora", JSON.stringify({ met: 1 })); } catch (e) { }
  const S = window.__S = { launched: [], repairs: [] };
  const maint = { ok: true, mode: "read", summary: "One thing needs you.", needYou: 1, worthALook: 0, at: Date.now(),
    items: [{ id: "care", level: 2, title: "Part of the last upkeep failed.", why: "x", fix: "Run the Caretaker's upkeep again", auto: true, where: null, triesToday: 0, autoNow: false }], left: [], busy: {}, last: {} };
  const hub = { launch: id => { S.launched.push(id); return true; }, copy: () => {},
    maint: (op, j) => { if (op === "repair") S.repairs.push(JSON.parse(j || "{}").id); return JSON.stringify(op === "state" ? maint : { ok: true, outcome: "PASS", note: "upkeep ran" }); } };
  window.HubNative = new Proxy(hub, { get: (t, k) => k in t ? t[k] : () => "" });
  window.MeridianData = new Proxy({ maint: hub.maint }, { get: (t, k) => k in t ? t[k] : () => "" });
}

async function page(b, noGl) {
  const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.addInitScript(fake);
  if (noGl) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return t === "webgl2" ? null : g.call(this, t, o); }; });
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html"), { waitUntil: "domcontentloaded" }); await p.waitForTimeout(1500);
  return { p, errs };
}

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  /* 1 no WebGL2 at all */
  const { p, errs } = await page(b, true);
  ok(await p.evaluate(() => getComputedStyle(document.getElementById("nogl")).display === "flex" && document.querySelectorAll("#nogl [data-nogl]").length === 5), "no WebGL2: a plain menu, not a blank screen");
  await p.click('#nogl [data-nogl="parallel"]');
  ok(await p.evaluate(() => __S.launched.includes("parallel")), "an app opens from it");
  await p.click('#nogl [data-nogl="settings"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.getElementById("prefs").classList.contains("on")), "Settings opens");
  await p.waitForTimeout(1500);
  const mbox = await p.evaluate(() => (document.getElementById("mbox") || {}).textContent || "");
  ok(/upkeep failed/.test(mbox), "Health shows its items there", mbox);
  await p.evaluate(() => document.getElementById("pclose").click()); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.getElementById("prefs").classList.contains("on")), "and Settings closes again");
  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await p.close();

  /* 2 the graphics context is lost after the 3D menu started */
  const q = await page(b, false);
  const lost = await q.p.evaluate(() => { const c = document.getElementById("gl"), gl = c.getContext("webgl2"), x = gl && gl.getExtension("WEBGL_lose_context"); if (!x) return false; x.loseContext(); return true; });
  await q.p.waitForTimeout(600);
  if (lost) ok(await q.p.evaluate(() => getComputedStyle(document.getElementById("nogl")).display === "flex" && /graphics back/.test(document.getElementById("nogl").textContent)), "context lost: the plain menu, with why");
  else console.log("skip context loss: this Chrome has no WEBGL_lose_context");
  await b.close();
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
