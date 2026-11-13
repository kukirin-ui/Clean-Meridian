/* Moving from the merged app to the five apps (shared/web/port.js):
   - export (merged app's NullCloud, window.__meridianExportBuild): one file through NC.saveText with every entry, API keys,
     tokens and passwords left out (also inside saved objects)
   - import (each standalone app): the banner shows once while not imported; Import picks the file (MeridianImport mock), writes
     the entries and reloads; Not now hides it for good; a wrong file is refused; nothing secret is written
   - the banner fits 340 px
   Phone size 340 x 740, shared bridge mock tests/bridges.js.   node tests/porttest.js   (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const SEED = { "m-chat-threads": JSON.stringify([{ id: "c1", title: "Hello", messages: [{ role: "user", content: "hi" }] }]),
  "m-chat-cfg": JSON.stringify({ seats: [{ id: "s1", name: "Web", provider: "groq", apiKey: "sk-secret", model: "x" }], braveKey: "b-secret", look: "dark" }),
  "brave-api-key": "b-secret-2", "g-profiles": JSON.stringify([{ pkg: "com.game", kill: ["a"] }]), "nc-library": JSON.stringify([{ title: "Doc", token: "t-secret" }]) };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  const watch = (p, app) => { p.on("pageerror", e => errs.push(app + " pageerror: " + e.message)); p.on("console", m => { if (m.type() === "error") errs.push(app + ": " + m.text().slice(0, 160)); }); };

  // export from the merged app's NullCloud
  let file = "";
  {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage(); watch(p, "export");
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(seed => {
      window.__meridianExportBuild = true;
      if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); Object.keys(seed).forEach(k => localStorage.setItem(k, seed[k])); }
      window.__saved = [];
      const ncInit = setInterval(function () { if (window.NC) { window.NC.saveText = function (n, t) { window.__saved.push([n, t]); return "Download/NullCloud/" + n; }; clearInterval(ncInit); } }, 5);
    }, SEED);
    await p.goto("file://" + path.join(ROOT, "out/assets/www_nullcloud/index.html"), { timeout: 60000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { if (!window.NC) window.NC = {}; window.NC.saveText = function (n, t) { window.__saved.push([n, t]); return "Download/NullCloud/" + n; }; });
    ok(await p.isVisible("#mport") && /Moving to the five Meridian apps/.test(await p.textContent("#mport")), "the merged app's NullCloud shows the Export banner");
    const box = await p.evaluate(() => { const r = document.getElementById("mport").getBoundingClientRect(); return [r.left, r.right, innerWidth]; });
    ok(box[0] >= 0 && box[1] <= box[2], "the banner fits 340 px", box.join(" "));
    await p.click("#mportgo"); await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ saved: window.__saved, msg: document.getElementById("mporttext").textContent }));
    file = r.saved.length ? r.saved[0][1] : "";
    const d = file ? JSON.parse(file) : { keys: {} };
    ok(r.saved.length === 1 && /^meridian-export-\d{4}-\d{2}-\d{2}\.txt$/.test(r.saved[0][0]) && d.kind === "meridian-export", "one export file through NC.saveText", r.saved.length ? r.saved[0][0] : "none");
    ok(d.keys["m-chat-threads"] && d.keys["g-profiles"] && d.keys["nc-library"], "chats, game profiles and the library are in it");
    ok(!/secret/.test(file) && !("brave-api-key" in d.keys) && !/apiKey|braveKey/.test(d.keys["m-chat-cfg"] || "") && /"look":"dark"/.test(d.keys["m-chat-cfg"] || ""), "API keys, tokens and passwords are left out (also inside saved objects); other settings stay");
    ok(/Saved \d+ entries to Download\/NullCloud\/meridian-export-/.test(r.msg) && /secret entries left out/.test(r.msg), "it says where the file went", r.msg);
    await ctx.close();
  }

  // import in a standalone app (Chat, then Gaming)
  for (const app of ["www", "www_gaming"]) {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage(); watch(p, app);
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(f => { window.MeridianImport = { pick: function () { setTimeout(function () { window.__meridianImport(window.__pickText === undefined ? f : window.__pickText); }, 20); } }; }, file);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"), { timeout: 60000 }); await p.waitForTimeout(1500);
    ok(!(await p.$("#mport")) && !(await p.$("#intro")), app + ": opens straight into the app (no import card, no intro)");
    await p.evaluate(a => { if (a === "www") { xsheet = "settings"; paint(); } else { view = "settings"; render(); } }, app); await p.waitForTimeout(300);
    await p.click(app === "www" ? "#ximport" : "#importfam"); await p.waitForTimeout(200);
    ok(await p.isVisible("#mport") && /Moving from Meridian Family\?/.test(await p.textContent("#mport")), app + ": Settings, Import from Meridian Family opens the import card");
    await p.evaluate(() => { window.__pickText = "not an export"; }); await p.click("#mportgo"); await p.waitForTimeout(200);
    ok(/not a Meridian Family export file/.test(await p.textContent("#mporttext")), app + ": a wrong file is refused");
    await p.evaluate(() => { window.__pickText = undefined; });
    await Promise.all([p.waitForNavigation({ timeout: 10000 }).catch(() => null), p.click("#mportgo")]);
    await p.waitForTimeout(1500);
    const st = await p.evaluate(() => ({ threads: localStorage.getItem("m-chat-threads"), prof: localStorage.getItem("g-profiles"), brave: localStorage.getItem("brave-api-key"), flag: localStorage.getItem("m-port-2.5.0"), banner: !!document.getElementById("mport") }));
    ok(st.threads && st.prof && st.brave === null && /^imported/.test(st.flag || ""), app + ": entries imported, nothing secret, marked as done", JSON.stringify({ flag: st.flag, brave: st.brave }));
    ok(!st.banner, app + ": no banner after the import (reloaded)");
    await ctx.close();
  }
  {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage(); watch(p, "parallel");
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(() => { window.MeridianImport = { pick: function () {} }; });
    await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"), { timeout: 60000 }); await p.waitForTimeout(1500);
    ok(!(await p.$("#mport")) && !(await p.$("#intro")), "Parallel opens straight into the app");
    await p.evaluate(() => { view = "settings"; render(); }); await p.waitForTimeout(300);
    await p.click("#importfam"); await p.waitForTimeout(200);
    await p.click("#mportno"); await p.waitForTimeout(300);
    ok(!(await p.$("#mport")), "Not now closes the card");
    await ctx.close();
  }
  {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.goto("file://" + path.join(ROOT, "out/assets/www_nullcloud/index.html"), { timeout: 60000 }); await p.waitForTimeout(1200);
    ok(!(await p.$("#mport")) && !(await p.evaluate(() => { go("settings"); return !!document.getElementById("importfam"); })), "no card and no Import button without the import bridge (an old build)");
    await ctx.close();
  }

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
