/* A page that is not on screen does no polling. When an app leaves the screen its WebView gets onPause() (MainActivity.mfPause),
   the page turns hidden, and every timer that reads a bridge or runs a shell command stops; when it comes back
   they run again. Also: the old global setInterval wrapper is gone (timers stop in their own code), and Gaming's profile
   watch runs only while at least one profile exists.
   Covers Chat (Phone and model), Gaming, Parallel (Tools > Phone), NullCloud and the 3D menu with its Core screen.
   Phone size 340 x 740, shared bridge mock tests/bridges.js.   node tests/hiddentest.js   (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

/* lets the test hide the page the way WebView.onPause() does, and counts every bridge and Core call */
function probe() {
  let hid = false;
  Object.defineProperty(document, "hidden", { configurable: true, get: function () { return hid; } });
  Object.defineProperty(document, "visibilityState", { configurable: true, get: function () { return hid ? "hidden" : "visible"; } });
  window.__setHidden = function (v) { hid = v; document.dispatchEvent(new Event("visibilitychange")); };
  window.__core = 0; window.__hub = 0;
  const run = function (id) { window.__core++; setTimeout(function () { if (window.__coreAsync) window.__coreAsync(id, { ok: 1, code: 0, out: "" }); }, 20); };
  window.MeridianAsync = { state: function () { window.__core++; return "1"; }, live: run, run: run };
  window.HubNative = new Proxy({}, { get: function (o, k) { return function () { window.__hub++; return k === "coreInfo" ? JSON.stringify({ phase: "CONNECTED", models: [], apps: [], log: [] }) : k === "coreStatus" ? JSON.stringify({ helper: 1 }) : "null"; }; } });
}
const calls = p => p.evaluate(() => (window.__mf ? window.__mf.calls.length : 0) + window.__core + window.__hub);

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  const open = {
    www: async p => { if (await p.$("#xsclose")) await p.click("#xsclose"); await p.evaluate(() => window.mshellSettings()); },
    www_gaming: async () => {},
    www_parallel: async p => { await p.evaluate(() => { view = "tools"; more = "phone"; render(); }); },
    www_nullcloud: async () => {},
    hub: async p => { await p.evaluate(() => window.MeridianCorePage.open()); }
  };
  const polls = { www: true, www_gaming: true, www_parallel: true, www_nullcloud: false, hub: true };
  for (const app of Object.keys(open)) {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    p.on("pageerror", e => errs.push(app + " pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error") errs.push(app + ": " + m.text().slice(0, 160)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(probe);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"), { timeout: 60000 });
    await p.waitForTimeout(2500);
    await open[app](p); await p.waitForTimeout(800);

    ok(await p.evaluate(() => /\[native code\]/.test(String(window.setInterval))), app + ": no global setInterval wrapper");
    const v0 = await calls(p); await p.waitForTimeout(5000); const visible = (await calls(p)) - v0;
    await p.evaluate(() => window.__setHidden(true)); await p.waitForTimeout(400);
    const h0 = await calls(p); await p.waitForTimeout(6000); const hidden = (await calls(p)) - h0;
    await p.evaluate(() => window.__setHidden(false)); await p.waitForTimeout(400);
    const r0 = await calls(p); await p.waitForTimeout(4500); const back = (await calls(p)) - r0;
    ok(hidden === 0, app + ": no bridge or Core calls while hidden", "calls in 5 s visible " + visible + ", 6 s hidden " + hidden + ", 4.5 s visible again " + back);
    if (polls[app]) ok(visible > 0 && back > 0, app + ": readings run while on screen and start again when it comes back");
    await p.close();
  }

  // Gaming: the profile watch needs at least one profile
  {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(() => { window.__mf.over["MeridianPhone.profilesStatus"] = function () { return JSON.stringify({ watch: true }); }; });
    await p.goto("file://" + path.join(ROOT, "out/assets/www_gaming/index.html"), { timeout: 60000 }); await p.waitForTimeout(1500);
    const off = await p.evaluate(() => { const n = window.__mf.calls.length; gpSave([]); return window.__mf.calls.slice(n).filter(c => c.method === "profilesWatch").map(c => c.args[0]); });
    ok(off.join() === "0", "Gaming: deleting the last profile switches Watch off", JSON.stringify(off));
    await p.close();
    const q = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    await q.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await q.goto("file://" + path.join(ROOT, "out/assets/www_gaming/index.html"), { timeout: 60000 }); await q.waitForTimeout(1500);
    const on = await q.evaluate(() => {
      try { localStorage.removeItem(GP_KEY); } catch (e) {}
      const d = document.createElement("div"); d.id = "gptest"; d.innerHTML = profilesPage(); document.body.prepend(d); bindProfiles();
      const n = window.__mf.calls.length;
      document.getElementById("gpwatch").click();
      return { calls: window.__mf.calls.slice(n).filter(c => c.method === "profilesWatch").length, toast: ((document.querySelector(".toast") || {}).textContent || "").slice(0, 80) };
    });
    ok(on.calls === 0, "Gaming: Watch does not switch on with no profile", JSON.stringify(on));
    await q.close();
  }

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
