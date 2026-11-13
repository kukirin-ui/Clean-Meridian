/* Meridian Glass and the family settings (2.5.2), phone size 340 x 740:
   - every window kind of Chat, Gaming, Parallel and NullCloud (settings sheet, gear menu, app drawers, dialog, Recipe library,
     Cluster sheet, toast) is the same glass: the same tint, blur and lit edge, its radius by role, the same scrim behind it
   - each app's Settings shows the family part from MfxFamily with the same rows, options and colours, in the same order,
     and nothing of the dropped Background theme
   - Core's settings (hub) list the same theme options and colours in the same order, as the same glass
   node tests/glasstest.js */
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const nav = v => 'goNav({ view: "' + v + '", more: "menu", openCmd: "" })';
const fam = 'document.querySelector("[data-mshell-logo]").click()';
const dlg = 'setTimeout(function () { mfConfirm("Remove this model?", { ok: "Remove", danger: true }); }, 0)';
const kb = "MeridianKnowledge.browse()";
const toast = 'toast("Saved.")';
const WINDOWS = {
  www: [["settings sheet", 'drawerOpen = false; xsheet = "settings"; paint()', ".x-sheet", "sheet"], ["menu drawer", "drawerOpen = true; paint()", ".x-drawer", "drawer"],
    ["apps drawer", fam, "#mshell-drawer", "drawer"], ["dialog", dlg, ".mf-dlg", "card"], ["Recipe library", kb, "#mkb", "full"], ["Cluster sheet", "MeridianClusterSwitch.open()", ".mcs-sheet", "card"]],
  www_gaming: [["gear menu", 'document.getElementById("openset").click()', ".setmenu", "card"], ["apps drawer", fam, "#mshell-drawer", "drawer"], ["dialog", dlg, ".mf-dlg", "card"],
    ["Recipe library", kb, "#mkb", "full"], ["Help sheet", 'openSheet("help")', ".sheet", "full"], ["toast", toast, ".toast", "chip"]],
  www_parallel: [["gear menu", 'document.getElementById("openset").click()', ".setmenu", "card"], ["apps drawer", fam, "#mshell-drawer", "drawer"], ["dialog", dlg, ".mf-dlg", "card"],
    ["Recipe library", kb, "#mkb", "full"], ["Help sheet", 'openSheet("help")', ".sheet", "full"]],
  www_nullcloud: [["apps drawer", fam, "#mshell-drawer", "drawer"], ["dialog", dlg, ".mf-dlg", "card"], ["Recipe library", kb, "#mkb", "full"], ["toast", toast, ".toast", "chip"]]
};
const RADIUS = { card: ["24px", "24px", "24px"], sheet: ["24px", "24px", "0px"], drawer: ["0px", "24px", "24px"], full: ["0px", "0px", "0px"], chip: ["16px", "16px", "16px"] };
const SETTINGS = { www: 'drawerOpen = false; xsheet = "settings"; paint()', www_gaming: nav("settings"), www_parallel: nav("settings"), www_nullcloud: 'go("settings")' };
const SCRIMS = ".mf-veil,.mcs-veil,#mshell-veil,.x-dim,.x-dim2";

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  async function open(app, js) {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(() => { try { localStorage.setItem("m-port-2.5.0", "dismissed"); } catch (e) {} });
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html") + "?nogl"); await p.waitForTimeout(700);
    if (await p.$("#xsclose")) { await p.click("#xsclose").catch(() => {}); await p.waitForTimeout(150); }
    if (js) { try { await p.evaluate(js); } catch (e) { errs.push("open: " + e.message); } await p.waitForTimeout(450); }
    return { p, errs };
  }
  const look = (p, sel) => p.evaluate(sel => {
    const e = Array.from(document.querySelectorAll(sel)).find(x => { const r = x.getBoundingClientRect(); return r.width && r.height && getComputedStyle(x).display !== "none"; });
    if (!e) return null; const cs = getComputedStyle(e);
    return { bg: cs.backgroundImage, blur: cs.backdropFilter, edge: cs.borderTopColor, r: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius] };
  }, sel);

  // 1. every window is the same glass
  let ref = null;
  for (const app of Object.keys(WINDOWS)) {
    for (const [name, js, sel, role] of WINDOWS[app]) {
      const { p, errs } = await open(app, js);
      const g = await look(p, sel);
      if (!ref && g) ref = g;
      ok(!!g && g.bg === ref.bg && g.blur === ref.blur && /blur\(20px\)/.test(g.blur) && g.r.join() === RADIUS[role].join() && (role === "full" || g.edge === ref.edge) && !errs.length,
        app + " " + name + ": Meridian Glass (" + role + ")", g ? g.blur + " " + g.r.join("/") + " " + g.bg.slice(0, 48) : "not found " + errs.join(" | "));
      const scrim = await p.evaluate(s => Array.from(document.querySelectorAll(s)).filter(x => getComputedStyle(x).display !== "none" && x.getBoundingClientRect().width).map(x => getComputedStyle(x).backgroundColor), SCRIMS);
      if (scrim.length) ok(scrim.every(c => c === "rgba(4, 5, 12, 0.42)"), app + " " + name + ": the family scrim behind it", scrim.join(","));
      await p.close();
    }
  }

  // 2. the family part of Settings is the same in all four apps
  const sets = {};
  for (const app of Object.keys(SETTINGS)) {
    const { p, errs } = await open(app, SETTINGS[app]);
    sets[app] = await p.evaluate(() => {
      const m = document.querySelector(".mfam"); if (!m) return null;
      return { rows: Array.from(m.querySelectorAll(".mfam-r")).map(r => r.querySelector(".k").textContent + ": " + Array.from(r.querySelectorAll("button")).map(x => x.getAttribute("data-mfam-v") || x.getAttribute("data-mfx-level") || x.textContent.trim()).join(",")),
        art: /Background theme/.test(document.body.innerText) || !!document.querySelector("[data-mfx-art]") };
    });
    ok(sets[app] && sets[app].rows.length === 8 && !sets[app].art && !errs.length, app + " Settings: the family part (8 rows), no Background theme", sets[app] ? sets[app].rows.map(r => r.split(":")[0]).join(", ") : errs.join(" | "));
    await p.close();
  }
  const base = JSON.stringify((sets.www_gaming || {}).rows);
  for (const app of Object.keys(sets)) ok(sets[app] && JSON.stringify(sets[app].rows) === base, app + " Settings: the same rows, options and order as Gaming");
  ok(/Colour: meridian,mint,amber,violet,rose,copper,bronze/.test(base) && /Theme: system,dark,light,oled/.test(base), "the colour row starts with Meridian and has the dark Bronze; theme System, Dark, Light, OLED");

  // a tap on a colour applies it in the app (Gaming: --accent; NullCloud: its accent)
  {
    const { p } = await open("www_gaming", SETTINGS.www_gaming);
    await p.click('[data-mfam-k="accent"][data-mfam-v="bronze"]'); await p.waitForTimeout(200);
    const s = await p.evaluate(() => ({ acc: getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(), store: JSON.parse(localStorage.getItem("m-prefs") || "{}").accent, on: document.querySelector('[data-mfam-v="bronze"]').classList.contains("on") }));
    ok(s.store === "bronze" && s.on && /8c5b2e/i.test(s.acc), "Gaming: Bronze is stored, marked and applied", JSON.stringify(s));
    await p.close();
  }

  // 3. Core's settings (hub): the same glass, theme options and colours
  {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await p.waitForTimeout(900);
    await p.evaluate(() => { const g = document.getElementById("gear"); if (g) g.click(); }); await p.waitForTimeout(400);
    const h = await p.evaluate(() => { const pane = document.querySelector("#prefs .pane"), cs = getComputedStyle(pane);
      return { blur: cs.backdropFilter, bg: cs.backgroundImage, theme: Array.from(document.querySelectorAll('#prefs [data-k="theme"] button')).map(x => x.dataset.v).join(","),
        colours: Array.from(document.querySelectorAll('#prefs [data-k="accent"] button')).map(x => x.dataset.v).join(","), art: !!document.querySelector('#prefs [data-k="art"]') }; });
    ok(/blur\(20px\)/.test(h.blur) && h.bg === ref.bg, "Core settings: the same glass as the apps", h.blur);
    ok(h.theme === "system,dark,light,oled" && h.colours === "meridian,mint,amber,violet,rose,copper,bronze" && !h.art, "Core settings: the same theme options and colours, no Background theme", h.theme + " / " + h.colours);
    await p.close();
  }
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
