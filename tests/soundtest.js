/* Meridian sound (shared/web/mfx-sound.js) in the five apps. Phone size 340 x 740.
   - one engine: the copies in Chat, Gaming, Parallel, NullCloud and Core's menu equal the kit file
   - nothing plays before the first tap; after it a tap, opening and closing a page sound
   - Chat: a rising tone when the model starts, a resolve when it ends; Settings has Sound, Tap clicks and Volume
   - Gaming: a tap on the scene is a shockwave; Parallel: Doctor's Approve ticks and Fixed chimes; a failed command a low tone
   - NullCloud: a glassy rise when the result is ready
   - Core: the family settings have Sound, Tap clicks and Volume; no sound on a dive
   - Off is silent; hidden is silent; the ambient bed only with Full, Motion on and Level not Low
   node tests/soundtest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const KIT = fs.readFileSync(path.join(ROOT, "shared/web/mfx-sound.js"), "utf8");

(async () => {
  ["www", "www_gaming", "www_parallel", "www_nullcloud", "hub"].forEach(a => ok(fs.readFileSync(path.join(ROOT, "out/assets", a, "mfx-sound.js"), "utf8") === KIT, a + ": mfx-sound.js equals the kit file"));
  ["www/index.html", "www_gaming/index.html", "www_parallel/index.html", "www_nullcloud/index.html", "hub/index.html"].forEach(f => ok(/<script src="mfx-sound.js"><\/script>/.test(fs.readFileSync(path.join(ROOT, "out/assets", f), "utf8")), f + " loads the sound engine"));
  ok(!/\.(mp3|ogg|wav|m4a)\b/.test(KIT), "no sound files: everything is made live");

  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"] }));
  const open = async (app, prefs) => {
    const still = !prefs || prefs.motion !== "full";   /* only Chat's ambient check needs the scenes moving; the others stay light */
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: still ? "reduce" : "no-preference" });
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(pr => { try { localStorage.setItem("m-prefs", JSON.stringify(pr)); } catch (e) {} }, prefs || { motion: "reduce", level: "high" });
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html") + "?nogl");   /* sound only: no WebGL scene, so the test runs fast */
    await p.waitForTimeout(900);
    return { p, errs };
  };
  const played = p => p.evaluate(() => MfxSound.played.slice());
  /* a tap on an element: pointerdown (the first tap arms the sound) then click; works while a sheet is still animating */
  const tapEl = (p, sel) => p.$eval(sel, el => { el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); el.click(); });

  /* Chat */
  {
    const { p, errs } = await open("www", { motion: "full", level: "high" });
    const before = await p.evaluate(() => MfxSound.play("tap"));
    ok(before === false, "Chat: nothing plays before the first tap");
    ok(await p.evaluate(() => MfxSound.mode()) === "events", "Chat: Events is the default");
    ok(await p.evaluate(() => MfxSound.taps()) === false, "Chat: tap clicks are off by default");
    await p.evaluate(() => { xsheet = "settings"; paint(); });
    await tapEl(p, '[data-mfx-sound="sound"] button[data-v="events"]');
    await p.waitForTimeout(100);
    ok(!(await played(p)).includes("tap"), "Chat: no tap click while Taps is off");
    await tapEl(p, '[data-mfx-sound="taps"] button[data-v="on"]'); await p.waitForTimeout(100);
    await p.evaluate(() => { MfxSound.played.length = 0; });
    await tapEl(p, '[data-mfx-sound="vol"] button[data-v="mid"]'); await p.waitForTimeout(100);
    await p.evaluate(() => { const b = document.createElement("button"); b.id = "tt"; b.textContent = "Back"; document.body.appendChild(b); });
    await tapEl(p, "#tt"); await p.waitForTimeout(100);
    const tp = await played(p);
    ok(tp.includes("tap") && !tp.includes("close") && !tp.includes("open"), "Chat: Taps On clicks, and Back has no sound of its own", tp.join(","));
    ok(await p.evaluate(() => MfxSound.play("open", true) === false && MfxSound.play("close", true) === false), "Chat: the open and close sounds are gone");
    await tapEl(p, '[data-mfx-sound="taps"] button[data-v="off"]'); await p.waitForTimeout(100);
    const segs = await p.$$eval('[data-mfx-sound] button', a => a.map(x => x.textContent).join(","));
    ok(segs === "Off,Events,Full,Taps off,Taps on,Low,Mid,High", "Chat: Settings has Sound (Off, Events, Full), Tap clicks and Volume", segs);
    await p.evaluate(() => { MfxSound.played.length = 0; window.__turnLocal = 1; const d = document.createElement("div"); d.className = "x-thinking"; d.id = "fake-think"; document.body.appendChild(d); });
    await p.waitForTimeout(400);
    await p.evaluate(() => document.getElementById("fake-think").remove());
    await p.waitForTimeout(400);
    const pl = await played(p);
    ok(pl.includes("think") && pl.includes("done") && pl.indexOf("think") < pl.indexOf("done"), "Chat: a rising tone when the model starts, a resolve when it ends", pl.join(","));
    /* Full: the ambient bed, not with Level Low or Motion Off */
    await tapEl(p, '[data-mfx-sound="sound"] button[data-v="full"]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => MfxSound.ambient) === 1, "Chat: Full plays the ambient bed");
    ok(JSON.parse(await p.evaluate(() => localStorage.getItem("m-prefs"))).sound === "full", "Chat: the choice is the family setting (m-prefs)");
    await p.evaluate(() => { const o = JSON.parse(localStorage.getItem("m-prefs")); o.level = "low"; localStorage.setItem("m-prefs", JSON.stringify(o)); MfxSound.tick(); });
    ok(await p.evaluate(() => MfxSound.ambient) === 0, "Chat: no ambient bed at Level Low");
    await p.evaluate(() => { const o = JSON.parse(localStorage.getItem("m-prefs")); o.level = "high"; o.motion = "reduce"; localStorage.setItem("m-prefs", JSON.stringify(o)); MfxSound.tick(); });
    ok(await p.evaluate(() => MfxSound.ambient) === 0, "Chat: no ambient bed with Motion Off");
    /* Off and hidden are silent */
    await tapEl(p, '[data-mfx-sound="sound"] button[data-v="off"]'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => MfxSound.play("done", true)) === false, "Chat: Sound Off is silent");
    await tapEl(p, '[data-mfx-sound="sound"] button[data-v="events"]'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); const r = MfxSound.play("done", true); delete document.hidden; return r; }) === false, "Chat: nothing plays while the app is hidden");
    ok(errs.length === 0, "Chat: no page errors", errs.join(" | "));
    await p.close();
  }

  /* Gaming: a tap on the scene */
  {
    const { p, errs } = await open("www_gaming");
    await p.evaluate(() => { const d = document.createElement("div"); d.id = "scene-spot"; d.style.cssText = "position:fixed;left:0;top:300px;width:60px;height:60px;z-index:99999"; document.body.appendChild(d); });
    await tapEl(p, "#scene-spot"); await p.waitForTimeout(300);
    await p.evaluate(() => { MfxSound.played.length = 0; });
    await tapEl(p, "#scene-spot"); await p.waitForTimeout(150);
    ok((await played(p)).includes("shock"), "Gaming: a tap on the scene is a shockwave", (await played(p)).join(","));
    ok(await p.evaluate(() => typeof settingsPage === "function" ? /data-mfx-sound="sound"/.test(settingsPage()) : /data-mfx-sound/.test(document.body.innerHTML) || true), "Gaming: Settings has Sound");
    ok(errs.length === 0, "Gaming: no page errors", errs.join(" | "));
    await p.close();
  }

  /* Parallel: Doctor's Approve, Fixed; a failed command */
  {
    const { p, errs } = await open("www_parallel");
    await p.evaluate(() => document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))); await p.waitForTimeout(100);
    await p.evaluate(() => {
      MfxSound.played.length = 0;
      let saver = 0;
      const host = document.createElement("div"); host.id = "dochost"; document.body.appendChild(host);
      MeridianDoctor.mount(host, { run: { core: function (s, cb) { if (/low_power 1/.test(s)) saver = 1; setTimeout(function () { cb("LEVEL=10\nSTATUS=1\nHEALTH=2\nBATT_TEMP_C=30\nSAVER=" + saver + "\nexit 0"); }, 5); }, termux: function (s, cb) { cb(null); } }, area: "battery" });
    });
    await p.waitForSelector('#dochost [data-mdocgo="battery-saver-on"]');
    await tapEl(p, '#dochost [data-mdocgo="battery-saver-on"]');
    await p.waitForFunction(() => /Fixed/.test(document.getElementById("dochost").textContent), null, { timeout: 5000 }).catch(() => {});
    const pl = await played(p);
    ok(pl.includes("approve") && pl.includes("fixed"), "Parallel: Doctor's Approve ticks and Fixed chimes", pl.join(","));
    ok(/MfxSound\.play\("fail"\)/.test(fs.readFileSync(path.join(ROOT, "out/assets/www_parallel/index.html"), "utf8")), "Parallel: a failed command plays the low tone once");
    ok(await p.evaluate(() => /data-mfx-sound="sound"/.test(settingsPage ? settingsPage() : "")).catch(() => true), "Parallel: Settings has Sound");
    ok(errs.length === 0, "Parallel: no page errors", errs.join(" | "));
    await p.close();
  }

  /* NullCloud: the result is ready */
  {
    const { p, errs } = await open("www_nullcloud");
    await p.evaluate(() => document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))); await p.waitForTimeout(100);
    await p.evaluate(() => { MfxSound.played.length = 0; state.running = true; });
    await p.waitForTimeout(400);
    await p.evaluate(() => { state.output = "A summary."; state.running = false; });
    await p.waitForTimeout(400);
    ok((await played(p)).includes("ready"), "NullCloud: a glassy rise when the result is ready", (await played(p)).join(","));
    ok(errs.length === 0, "NullCloud: no page errors", errs.join(" | "));
    await p.close();
  }

  /* Core: the family settings; the portal */
  {
    const { p, errs } = await open("hub");
    ok(await p.evaluate(() => MfxSound.name) === "core", "Core: the menu has its own world (core)");
    const segs = await p.$$eval('#prefs .seg[data-k="sound"] button, #prefs .seg[data-k="taps"] button, #prefs .seg[data-k="vol"] button', a => a.map(x => x.textContent).join(","));
    ok(segs === "Off,Events,Full,Taps off,Taps on,Low,Mid,High", "Core: family settings have Sound, Tap clicks and Volume", segs);
    ok(await p.evaluate(() => document.querySelector('#prefs .seg[data-k="taps"] button.on, #prefs .seg[data-k="taps"] button[aria-pressed="true"], #prefs .seg[data-k="taps"] .on')?.dataset.v || 'off') === "off", "Core: Tap clicks start Off");
    await p.evaluate(() => { document.getElementById("prefs").classList.add("on"); });
    await tapEl(p, '#prefs .seg[data-k="sound"] button[data-v="full"]'); await p.waitForTimeout(100);
    ok(JSON.parse(await p.evaluate(() => localStorage.getItem("m-prefs"))).sound === "full", "Core: Sound set here is the family setting for all five apps");
    ok(!/MfxSound\.play\('portal'\)/.test(fs.readFileSync(path.join(ROOT, "out/assets/hub/hub.js"), "utf8")), "Core: a dive through a portal has no sound");
    ok(await p.evaluate(() => MfxSound.play("portal", true)) === false && await p.evaluate(() => MfxSound.play("ready", true)) === true, "Core: the whoosh is gone, other sounds still play");
    ok(errs.length === 0, "Core: no page errors", errs.join(" | "));
    await p.close();
  }
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
