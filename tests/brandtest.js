/* The Meridian brand in the five apps. Phone size 340 x 740.
   - Chat, Gaming, Parallel and NullCloud: the header button shows the M + Earth emblem (the flat one on the light theme),
     About shows the full logo, the apps drawer shows each app's launcher icon; every picture loads
   - Core's intro (3.0.32): the owner's film with a sound button; Skip only once the page is ready and never before 2 s;
     Skip and the sound choice work and the choice is kept; under automation it leaves by itself like the old reveal
   - every app has the adaptive launcher icon (picture behind the emblem, themed layer) and Core's notifications use the flat emblem
   node tests/brandtest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
const A = path.join(ROOT, "out/assets");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const ABOUT = {
  www: () => { xsheet = "about"; paint(); },
  www_gaming: () => goNav({ view: "tools", more: "about" }),
  www_parallel: () => goNav({ view: "tools", more: "about" }),
  www_nullcloud: () => go("about")
};

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true }));
  for (const app of Object.keys(ABOUT)) {
    for (const theme of ["oled", "light"]) {
      const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
      const p = await ctx.newPage(); const errs = [];
      p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
      await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
      await p.addInitScript(t => { localStorage.setItem("m-prefs", JSON.stringify({ theme: t, _t: Date.now() })); localStorage.setItem("m-theme", t); }, theme);
      await p.goto("file://" + path.join(A, app, "index.html")); await p.waitForTimeout(1100);
      const head = await p.evaluate(() => {
        const btn = document.querySelector("header [data-mshell-logo]"); if (!btn) return null;
        const m = btn.querySelector(".metal"), f = btn.querySelector(".flat"), r = btn.getBoundingClientRect();
        return { metal: m && getComputedStyle(m).display !== "none" && m.naturalWidth > 0, flat: f && getComputedStyle(f).display !== "none", w: Math.round(r.width), h: Math.round(r.height), old: !!btn.querySelector(".merline") };
      });
      if (theme === "oled") ok(head && head.metal && !head.flat && !head.old, app + ": the header button shows the metal emblem", JSON.stringify(head));
      else ok(head && head.flat && !head.metal, app + ": on the light theme it shows the flat emblem", JSON.stringify(head));
      if (theme === "oled") {
        await p.evaluate(ABOUT[app]); await p.waitForTimeout(500);
        const art2 = await p.evaluate(() => [...document.querySelectorAll(".aboutart, .x-aboutlogo img")].map(i => i.complete && i.naturalWidth > 0));
        ok(art2.length === 1 && art2[0], app + ": About shows the full Meridian logo", JSON.stringify(art2));
        await p.evaluate(() => document.querySelector("[data-mshell-logo]").click()); await p.waitForTimeout(700);
        const ico = await p.evaluate(() => [...document.querySelectorAll("#mshell-drawer .mshell-ico")].map(i => i.getAttribute("src").split("/").pop() + ":" + (i.naturalWidth > 0)));
        ok(ico.length === 5 && ico.every(x => x.endsWith(":true")), app + ": the apps drawer shows all five app icons", ico.join(" "));
      }
      ok(!errs.length, app + " (" + theme + "): no console errors", errs.slice(0, 3).join(" | "));
      await ctx.close();
    }
  }

  /* Core's intro: the film */
  for (const still of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: still ? "reduce" : "no-preference" });
    const p = await ctx.newPage(); const errs = [];
    p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.goto("file://" + path.join(A, "hub/index.html"), { waitUntil: "commit" }); await p.waitForTimeout(350);
    const at = await p.evaluate(() => { const r = document.getElementById("reveal"), f = r && r.querySelector(".film"); return r && { src: f.getAttribute("src"), poster: f.getAttribute("poster"), sound: !!document.getElementById("rvSound"), skip: !!document.getElementById("rvSkip") }; });
    ok(at && at.sound && at.skip && (still ? /poster/.test(at.poster) : /intro\/meridian-intro\.mp4$/.test(at.src)), "Core: the intro is the film" + (still ? " (Motion Off: its first picture)" : "") + ", with a sound button and Skip", JSON.stringify(at));
    /* 3.0.32 waited for, not slept: the intro ends 2.3 s after the page is ready, and a loaded test machine makes the page slower */
    const gone = await p.waitForFunction(() => !document.getElementById("reveal"), null, { timeout: still ? 6000 : 9000 }).then(() => true, () => false);
    ok(gone, "Core: under automation the intro leaves by itself");
    ok(!errs.filter(e => !/WebGL|webgl|GPU/.test(e)).length, "Core: no console errors", errs.slice(0, 3).join(" | "));
    await ctx.close();
  }
  { /* as on the phone (no automation flag): Skip waits for the page and 2 s, the sound choice is kept, Skip ends it */
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 } }); const p = await ctx.newPage();
    await p.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.goto("file://" + path.join(A, "hub/index.html"), { waitUntil: "commit" }); await p.waitForTimeout(900);
    ok(await p.evaluate(() => !!document.getElementById("reveal") && !document.getElementById("reveal").classList.contains("ready")), "Core: no Skip in the first 2 s");
    await p.mouse.click(170, 400); await p.waitForTimeout(200);
    ok(await p.evaluate(() => !!document.getElementById("reveal")), "Core: a tap on the film does not end it");
    await p.waitForFunction(() => { const r = document.getElementById("reveal"); return r && r.classList.contains("ready"); }, null, { timeout: 15000 }).catch(() => { });
    const st = await p.evaluate(() => ({ ready: document.getElementById("reveal").classList.contains("ready"), graph: !!window.MeridianGraph, t: document.querySelector("#reveal .film").currentTime }));
    ok(st.ready && st.graph, "Core: Skip comes once the page behind is ready", JSON.stringify(st));
    ok(st.t > .5, "Core: the film plays", st.t);
    const m0 = await p.evaluate(() => document.querySelector("#reveal .film").muted);   /* on, or off when Chrome refused music before a touch */
    await p.click("#rvSound"); await p.waitForTimeout(100);
    ok(await p.evaluate(m0 => { const f = document.querySelector("#reveal .film"); return f.muted === !m0 && localStorage.getItem("m-intro-sound") === (m0 ? "on" : "off") && document.getElementById("rvSound").classList.contains("off") === !m0; }, m0), "Core: the sound button turns the music " + (m0 ? "on" : "off") + " and remembers it");
    await p.click("#rvSkip"); await p.waitForTimeout(600);
    ok(await p.evaluate(() => !document.getElementById("reveal")), "Core: Skip ends the intro");
    await ctx.close();
  }
  await b.close();

  /* launcher icons and notification icon */
  const RES = { core: "apps/core/android/core/src/main/res", chat: "apps/chat/android/res", gaming: "apps/gaming/android/res",
    parallel: "apps/parallel/android/res", nullcloud: "apps/nullcloud/android/res" };
  for (const [app, r] of Object.entries(RES)) {
    const d = path.join(ROOT, r), x = f => fs.existsSync(path.join(d, f));
    const ad = x("drawable-anydpi-v26/ic_launcher.xml") ? fs.readFileSync(path.join(d, "drawable-anydpi-v26/ic_launcher.xml"), "utf8") : "";
    ok(/<adaptive-icon/.test(ad) && /ic_launcher_bg/.test(ad) && /ic_launcher_fg/.test(ad) && /<monochrome/.test(ad)
      && x("drawable-nodpi/ic_launcher_bg.webp") && x("drawable-nodpi/ic_launcher_fg.webp") && x("drawable/ic_launcher_mono.xml") && x("drawable/ic_launcher.png") && !x("drawable/ic_launcher.xml"),
      app + ": adaptive launcher icon (picture, emblem, themed layer) and the fallback PNG");
  }
  const J = f => fs.readFileSync(path.join(ROOT, "apps/core/android/core/src/main/java", f), "utf8");
  ok(/R\.drawable\.ic_stat_meridian/.test(J("com/meridian/hub/PairNotify.java")) && /R\.drawable\.ic_stat_meridian/.test(J("com/meridian/core/work/WorkService.java")),
    "Core's notifications use the flat white emblem");
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
