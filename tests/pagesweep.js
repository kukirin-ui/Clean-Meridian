/* Every page of Gaming, Parallel, NullCloud and every Chat sheet at 340 x 740, with the shared bridge mock:
   - the page draws something and shows no "undefined", "NaN", "[object Object]" or "null" as text
   - every button on it, tapped on a fresh copy of that page, does something (the page changes, a bridge is called,
     a setting is stored, a toast or a dialog shows) and throws no error.
   node tests/pagesweep.js [app] [page[,page...]] [from[-to]]   (slow: one page load per button)
   node tests/pagesweep.js --list [app]   prints one shard per line (app page), for running them one by one
   A shard is one page of one app; "from-to" limits it to those buttons (0-based, as listed). Each shard stays under 10 minutes. */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
const LIST = process.argv[2] === "--list";
const ARGS = process.argv.slice(LIST ? 3 : 2);
const ONLY = ARGS[0] || "";
const PAGES = ARGS[1] ? ARGS[1].split(",") : null;
const RANGE = (ARGS[2] || "").match(/^(\d+)(?:-(\d+))?$/);
const FROM = RANGE ? +RANGE[1] : 0, TO = RANGE && RANGE[2] !== undefined ? +RANGE[2] : Infinity;
const T0 = Date.now();
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const nav = (v, m) => 'goNav({ view: "' + v + '", more: "' + (m || "menu") + '", openCmd: "" })';
const APPS = {
  www_gaming: ["home", "hardware", "system", "battery", "security", "tools"].map(v => [v, nav(v)])
    .concat(["tuning", "killer", "profiles", "bench", "links", "support", "docs", "privacy", "about", "language", "parallel"].map(m => ["tools/" + m, nav("tools", m)]))
    .concat([["settings", nav("settings")], ["setup", nav("setup")]]),
  www_parallel: ["home", "diagnose", "plan", "console", "files", "tools"].map(v => [v, nav(v)])
    .concat(["clients", "commands", "desk", "docs", "fixes", "mesh", "pc", "phone", "doctor", "privacy", "about"].map(m => ["tools/" + m, nav("tools", m)]))
    .concat([["settings", nav("settings")], ["setup", nav("setup")]]),
  www_nullcloud: ["home", "read", "library", "tools", "settings", "about", "privacy"].map(v => [v, 'go("' + v + '")']),
  www: [["room", ""], ["menu", "drawerOpen = true; paint()"]].concat(["pick", "connectors", "family", "files", "fit", "instructions", "lessons", "memory", "mesh", "online", "phone", "plus", "projects", "prompts", "recipes", "settings", "skills", "tconnect", "web", "tfiles", "about"].map(k => [k, 'xsheet = "' + k + '"; paint()']))
};
const SNAP = () => {
  const ls = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls.push(k + "=" + localStorage.getItem(k)); }
  const root = document.getElementById("app") || document.body;
  /* 3.0.30 Aurora lives outside #app/body (on <html>): her card's state counts as a change too */
  const au = document.getElementById("mau");
  return { aur: au ? au.className + ":" + ((au.querySelector(".mau-t") || {}).textContent || "").slice(0, 200) : "", html: root.innerHTML.length + ":" + root.innerHTML.replace(/\d{1,2}:\d{2}( [AP]M)?/g, "").slice(0, 200000), calls: (window.__mf ? window.__mf.calls.length : 0), ls: ls.join("\n"), dlg: !!document.querySelector(".mf-dlg, .mf-back, .mf-yes, #mport, #mkb, .sheet:not([hidden]), .mdk-veil, .mdk-gv, #mfam-lic"), toast: (document.querySelector("#toast, .toast, .mf-toast") || {}).textContent || "" };
};
if (ONLY && !APPS[ONLY]) { console.log("FAIL unknown app " + ONLY + " (" + Object.keys(APPS).join(", ") + ")"); process.exit(1); }
if (PAGES) for (const n of PAGES) if (!APPS[ONLY].some(x => x[0] === n)) { console.log("FAIL unknown page " + n + " in " + ONLY); process.exit(1); }
if (LIST) { for (const app of Object.keys(APPS)) if (!ONLY || app === ONLY) for (const [n] of APPS[app]) console.log(app + " " + n); process.exit(0); }
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  for (const app of Object.keys(APPS)) {
    if (ONLY && app !== ONLY) continue;
    const URL0 = "file://" + path.join(ROOT, "out/assets", app, "index.html");
    const open = async js => {
      const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
      const p = await ctx.newPage(); const errs = [];
      p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
      p.on("dialog", d => d.dismiss().catch(() => {}));
      await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
      await p.goto(URL0); await p.waitForTimeout(600);
      if (js) { try { await p.evaluate(js); } catch (e) { errs.push("open: " + e.message); } await p.waitForTimeout(250); }
      return { p, ctx, errs };
    };
    let pages = 0, buttons = 0, dead = [], broken = [];
    for (const [name, js] of APPS[app]) {
      if (PAGES && !PAGES.includes(name)) continue;
      const { p, ctx, errs } = await open(js);
      const txt = await p.evaluate(() => (document.getElementById("main") || document.getElementById("app") || document.body).innerText);
      const bad = (txt.match(/\b(undefined|NaN|\[object Object\])\b/g) || []).concat(/(^|\s)null(\s|$)/m.test(txt) ? ["null"] : []);
      ok(txt.trim().length > 20 && !bad.length && !errs.length, app + " " + name + ": draws, no bad text, no errors", (bad.join(",") + " " + errs.join(" | ")).trim());
      const list = await p.evaluate(() => Array.from(document.querySelectorAll("button, [role=button], select, input[type=checkbox], summary")).map((e, i) => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return { i, vis: r.width > 4 && r.height > 4 && st.visibility !== "hidden" && st.display !== "none" && !e.disabled && !e.closest("[hidden]"), label: (e.getAttribute("aria-label") || e.textContent || e.id || e.tagName).trim().slice(0, 40), tag: e.tagName }; }).filter(x => x.vis));
      { const seen = {}; list.forEach(x => { x.nth = seen[x.label] = (seen[x.label] === undefined ? 0 : seen[x.label] + 1); }); }
      await ctx.close(); pages++;
      for (const btn of list.slice(FROM, TO + 1)) {
        if (btn.tag === "SELECT" || btn.tag === "INPUT") continue;
        const o = await open(js); buttons++;
        const before = await o.p.evaluate(SNAP);
        try {
          /* 2.6.58: the same button on the fresh copy is found by its label and its place among visible buttons with that label:
             a big page (Parallel's Plan) can add or move elements while it loads, and a bare index then tapped another button */
          await o.p.evaluate(b => {
            const all = Array.from(document.querySelectorAll("button, [role=button], select, input[type=checkbox], summary"));
            const vis = e => { const r = e.getBoundingClientRect(), st = getComputedStyle(e); return r.width > 4 && r.height > 4 && st.visibility !== "hidden" && st.display !== "none" && !e.disabled && !e.closest("[hidden]"); };
            const lab = e => (e.getAttribute("aria-label") || e.textContent || e.id || e.tagName).trim().slice(0, 40);
            const same = all.filter(e => vis(e) && lab(e) === b.label);
            const e = same[b.nth] || all[b.i];
            e.scrollIntoView({ block: "center" }); e.click();
          }, btn);
        } catch (e) { o.errs.push("click: " + e.message); }
        await o.p.waitForTimeout(350);
        let after = null; try { after = await o.p.evaluate(SNAP); } catch (e) { after = { html: "navigated" }; }
        const effect = !after || after.html !== before.html || after.calls !== before.calls || after.ls !== before.ls || after.dlg !== before.dlg || after.aur !== before.aur || (after.toast && after.toast !== before.toast);
        if (o.errs.length) broken.push(name + " · " + btn.label + ": " + o.errs[0]);
        else if (!effect) dead.push(name + " · " + btn.label);
        await o.ctx.close();
      }
    }
    const tag = app + (PAGES ? " " + PAGES.join(",") : "") + (RANGE ? " [" + ARGS[2] + "]" : "");
    ok(!broken.length, tag + ": no button throws (" + buttons + " buttons on " + pages + " pages)", broken.slice(0, 6).join(" || "));
    ok(!dead.length, tag + ": every button does something", dead.slice(0, 12).join(" || "));
  }
  await b.close();
  console.log("time " + Math.round((Date.now() - T0) / 1000) + " s");
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
