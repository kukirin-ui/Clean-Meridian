/* The family shell, phone test of 2.5.0 (A): the same header and apps drawer in Chat, Gaming, Parallel and NullCloud.
   - the Meridian logo, top-left, opens the drawer: all five Meridian apps with Installed / Connected / Not installed and an
     Open button (this app first, Connect when it has not checked in with Core yet)
   - top-right: the settings button and the Connect / Connected status
   - no family list on any page, no "built in" / "settings are shared" text, no "open source"
   - Motion is System / On / Off in that order everywhere; settings start with the shared rows: Look (Theme, Colour), then Feel (Motion first)
   - one start scale (0.8) on every page, also when an old per-page size was saved
   - every app opens straight into the app: no intro slides, no import card, no Connect sheet at start
   Phone size 340 x 740, shared bridge mock tests/bridges.js.   node tests/shelltest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

function mocks(o) {
  /* checked in = the app's tlm.app.<app> port in Core (docs/ports.json) */
  const ID = { "com.meridian.chat": "chat", "com.meridian.shell.gaming": "gaming", "com.meridian.parallel": "parallel", "com.meridian.nullcloud": "nullcloud" };
  const db = {}; (o.checked || []).forEach(function (p) { const id = ID[p]; db["port.tlm.app." + id] = { v: JSON.stringify({ seq: 1, at: 1, from: id, data: { app: id } }) }; });
  window.MeridianData = { available: function () { return "1"; }, get: function (n, k) { return (db[n] || {})[k] || ""; }, put: function (n, k, v) { (db[n] = db[n] || {})[k] = v; return "ok"; }, watch: function () { return "ok"; }, list: function (n) { return JSON.stringify(db[n] || {}); }, add: function () { return "1"; }, del: function () { return "ok"; }, clear: function () { return "ok"; } };
  window.MeridianAsync = { state: function () { return o.helper ? "1" : "0"; }, live: function () {}, run: function () {} };
  window.__opened = [];
  window.__mf.over["MeridianPhone.appInstalled"] = function (p) { return (o.installed || []).indexOf(p) >= 0; };
  window.__mf.over["MeridianPhone.openApp"] = function (p) { window.__opened.push(p); return "ok"; };
  if (o.oldZoom) { try { localStorage.setItem("m-zoom-page-home", "1"); localStorage.setItem("m-zoom-page-system", "1.3"); } catch (e) {} }
  if (!o.banner) try { localStorage.setItem("m-port-2.5.0", "dismissed"); } catch (e) {}
  else window.MeridianImport = { pick: function () {} };
}
const PKG = { www: "com.meridian.chat", www_gaming: "com.meridian.shell.gaming", www_parallel: "com.meridian.parallel", www_nullcloud: "com.meridian.nullcloud" };

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  const errs = [];
  async function page(app, o) {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    p.on("pageerror", e => errs.push(app + " pageerror: " + e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(mocks, o);
    await p.addInitScript({ path: path.join(__dirname, "fakeports.js") });   /* Core's port methods: an app checks itself in */
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"), { timeout: 60000 }); await p.waitForTimeout(1300);
    if (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(200); }
    return { p, ctx };
  }
  for (const app of Object.keys(PKG)) {
    const self = PKG[app];
    const { p, ctx } = await page(app, { installed: ["com.meridian.core", "com.meridian.chat", "com.meridian.parallel"], checked: ["com.meridian.chat", "com.meridian.parallel"].filter(x => x !== self), helper: true, oldZoom: true });
    const head = await p.evaluate(() => { const h = document.querySelector("header"); const logo = h && h.querySelector("[data-mshell-logo]"); const r = logo ? logo.getBoundingClientRect() : null;
      return { logo: !!logo, left: r ? r.left : 999, set: !!(h.querySelector("[data-mshell-set]") || h.querySelector("#openset:not([hidden])")), conn: ((h.querySelector("[data-mshell-conn]") || h.querySelector("#link")) || {}).textContent || "", w: document.documentElement.scrollWidth }; });
    ok(head.logo && head.left < 60, app + ": the Meridian logo sits top-left", "left " + head.left);
    ok(head.set && /^\s*(Connect|Connected)\s*$/.test(head.conn), app + ": settings and the Connect / Connected status, top-right", head.conn.trim());
    ok(head.w <= 340, app + ": the header fits 340 px");
    await p.click("header [data-mshell-logo]"); await p.waitForTimeout(400);
    const dr = await p.evaluate(() => Array.from(document.querySelectorAll("#mshell-drawer .mshell-app")).map(r => ({ id: r.getAttribute("data-mshell-app"), st: r.getAttribute("data-mshell-status"), open: !!r.querySelector('[data-mshell-act="open"]'), connect: !!r.querySelector('[data-mshell-act="connect"]'), text: r.innerText })));
    const by = k => dr.find(r => r.id === k) || {};
    const selfId = { www: "chat", www_gaming: "gaming", www_parallel: "parallel", www_nullcloud: "nullcloud" }[app];
    ok(dr.length === 5 && dr[0].id === selfId, app + ": the drawer lists all five apps, this one first", dr.map(r => r.id + ":" + r.st).join(" "));
    ok(by("core").st === "connected" && by("core").open, app + ": Core is Connected (helper running) with Open");
    const other = selfId === "chat" ? "parallel" : "chat";
    ok(by(other).st === "connected" && by(other).open, app + ": an app that checked in with Core is Connected, with Open", by(other).st);
    const missing = ["gaming", "nullcloud"].filter(k => k !== selfId)[0];
    ok(by(missing).st === "missing" && !by(missing).open && /Not installed/.test(by(missing).text), app + ": a missing app says Not installed, no Open", by(missing).st);
    ok(by(selfId).st === "connected" && /This app/.test(by(selfId).text), app + ": this app has checked in by itself (Connected)", by(selfId).st);
    await p.evaluate(() => document.querySelector('#mshell-drawer [data-mshell-act="open"][data-mshell-pkg="com.meridian.core"]').click());
    ok((await p.evaluate(() => window.__opened)).join() === "com.meridian.core", app + ": Open starts that app");
    ok((await p.evaluate(() => { const d = document.getElementById("mshell-drawer").getBoundingClientRect(); return d.right <= 340 && document.documentElement.scrollWidth <= 340; })), app + ": the drawer fits 340 px");
    const txt = await p.evaluate(() => document.documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>/g, "") + " " + document.body.innerText);
    ok(!/Settings are shared|built into Meridian Family|Built in\./.test(txt), app + ": no family list text on the page");
    if (app === "www_gaming" || app === "www_parallel") {
      const z = await p.evaluate(() => { const pg = document.querySelector(".winbody > .page"); return pg ? getComputedStyle(pg).zoom : "none"; });
      ok(String(z) === "0.8", app + ": the page starts at the family scale 0.8 (old per-page sizes cleared)", String(z));
    }
    await ctx.close();
  }
  // this app before it has checked in (no Core): Connect, Core needed
  {
    const { p, ctx } = await page("www_nullcloud", { installed: [], checked: [], helper: false });
    await p.evaluate(() => { window.MeridianData.available = function () { return "0"; }; MeridianFamilyUi.open(); }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => Array.from(document.querySelectorAll("#mshell-drawer .mshell-app")).map(x => x.getAttribute("data-mshell-app") + ":" + x.getAttribute("data-mshell-status") + ":" + (x.querySelector('[data-mshell-act="connect"]') ? "C" : "")));
    ok(r[0] === "nullcloud:installed:C" && r.indexOf("core:missing:") >= 0, "without Core: this app offers Connect, Core is Not installed", r.join(" "));
    await ctx.close();
  }

  // settings structure and Motion names (the page sources)
  const src = a => fs.readFileSync(path.join(ROOT, "out/assets", a, "index.html"), "utf8") + (a === "www" ? fs.readFileSync(path.join(ROOT, "out/assets/www/chat.js"), "utf8") : "");
  /* Glass: the Look and Feel rows are one shared component (MfxFamily in shared/web/meridian-fx.js), first in every app's settings */
  const fam = fs.readFileSync(path.join(ROOT, "shared/web/meridian-fx.js"), "utf8");
  ok(/famSeg\('motion', \[\['system', T\.system\], \['full', T\.on\], \['reduce', T\.off\]\]/.test(fam)
    && /data-v="system">System<\/button><button data-v="full">On<\/button><button data-v="reduce">Off/.test(fs.readFileSync(path.join(ROOT, "out/assets/hub/index.html"), "utf8")), "Motion is System / On / Off, in that order, in all five");
  const order = (s, keys) => { let at = -1; return keys.every(k => { const i = s.indexOf(k, at + 1); if (i < 0) return false; at = i; return true; }); };
  const fh = fam.slice(fam.indexOf("W.MfxFamily = "));
  ok(order(fh, ["T.look", "T.theme", "T.colour", "T.windowRow", "T.feel", "T.motion", "T.level", "T.showcase", "T.haptics", "T.notices"]), "the shared settings rows: Look (Theme, Colour), Feel (Motion, Motion level, Showcase, Haptics, Notices)");
  const sp = a => { const s = src(a), i = s.indexOf("function settingsPage()"); return s.slice(i, s.indexOf("\n}\n", i)); };
  ok(["www_gaming", "www_parallel"].every(a => /MfxFamily\.html\(\)/.test(sp(a))), "Gaming and Parallel settings start with the shared rows");
  const nc = src("www_nullcloud"); const ni = nc.indexOf("function settingsView()");
  ok(/MfxFamily\.html\(\)/.test(nc.slice(ni, ni + 1500)) && !/sharedNote"\)\) \+/.test(nc), "NullCloud settings have the shared rows");
  const ch = src("www"), ci = ch.indexOf("function settingsBody()"); ok(/MfxFamily\.html\(\)/.test(ch.slice(ci, ci + 400)), "Chat settings start with the shared rows");
  ok(/titleSettings:"Settings"/.test(src("www_gaming")) && /titleSettings:"Settings"/.test(src("www_parallel")), "Gaming and Parallel call it Settings, like the others");
  const all = ["www", "www_gaming", "www_parallel", "www_nullcloud"].map(src).join("\n") + fs.readFileSync(path.join(ROOT, "out/assets/www/chat.js"), "utf8");
  ok(!/(Meridian|Parallel|NullCloud)( Gaming)? is open source|Open source under the MIT|open source development|<p class="priceem">Open source|kv\("License", "MIT"\)/.test(all), "no 'open source' claim about the apps");

  const ms = fs.readFileSync(path.join(ROOT, "shared/web/mshell.js"), "utf8").trim();
  ok(["www", "www_gaming", "www_parallel", "www_nullcloud"].every(a => src(a).includes(ms)), "shared/web/mshell.js is in the four pages verbatim");
  // the background keeps its height when the keyboard opens (the window gets shorter), so it never jumps
  {
    const { p, ctx } = await page("www", { installed: [], checked: [] });
    const h0 = await p.evaluate(() => { const c = document.getElementById("mfx-gl") || document.querySelector("canvas"); return c ? [c.style.height, c.height] : null; });
    await p.setViewportSize({ width: 340, height: 420 }); await p.waitForTimeout(400);
    const h1 = await p.evaluate(() => { const c = document.getElementById("mfx-gl") || document.querySelector("canvas"); return c ? [c.style.height, c.height] : null; });
    ok(h0 && h1 && h0[0] === "740px" && h1[0] === "740px" && h0[1] === h1[1], "the background keeps the full height when the keyboard opens", JSON.stringify([h0, h1]));
    await ctx.close();
  }
  // a fresh install opens straight into the app
  for (const app of Object.keys(PKG)) {
    const { p, ctx } = await page(app, { installed: [], checked: [], banner: true });
    await p.waitForTimeout(1200);
    const a = await p.evaluate(() => ({ intro: !!document.getElementById("intro"), card: !!document.getElementById("mport"), tc: typeof xsheet !== "undefined" && xsheet === "tconnect", sheet: !!(document.getElementById("sheet") && !document.getElementById("sheet").hidden) }));
    ok(!a.intro && !a.card && !a.tc && !a.sheet, app + ": a fresh install opens straight into the app", JSON.stringify(a));
    await ctx.close();
  }

  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
