/* Reduced motion (UX T1): with the phone's "remove animations" setting (prefers-reduced-motion: reduce) and the app
   left on its default Motion setting, nothing on the main pages of Chat, Gaming, Parallel, NullCloud and the hub is
   still animating: document.getAnimations() has no running animation. Second pass: phone setting off, the app's own
   Motion set to Reduce (html data-motion="reduce"). Run: node tests/motiontest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const nav = v => 'goNav({ view: "' + v + '", more: "menu", openCmd: "" })';
const PAGES = [["www", "room", ""], ["www", "menu", "drawerOpen = true; paint()"], ["hub", "home", ""]]
  .concat(["home", "hardware", "system", "battery", "settings"].map(v => ["www_gaming", v, nav(v)]))
  .concat(["home", "diagnose", "plan", "console", "files", "settings"].map(v => ["www_parallel", v, nav(v)]))
  .concat(["home", "read", "library", "settings"].map(v => ["www_nullcloud", v, 'go("' + v + '")']));
(async () => {
  /* the apps' pages without WebGL (their CSS motion is what is checked); Core's page needs WebGL2: its own browser */
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const bh = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  for (const mode of ["phone", "app"]) for (const [app, name, js] of PAGES) {
    if (mode === "app" && app === "hub") continue; // the hub has no Motion setting of its own
    const ctx = await (app === "hub" ? bh : b).newContext({ viewport: { width: 340, height: 740 }, reducedMotion: mode === "phone" ? "reduce" : "no-preference" });
    const p = await ctx.newPage();
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html")); await p.waitForTimeout(700);
    if (js) { await p.evaluate(js); }
    if (mode === "app") await p.evaluate(() => document.documentElement.setAttribute("data-motion", "reduce"));
    await p.waitForTimeout(900);
    const run = await p.evaluate(() => document.getAnimations().filter(a => a.playState === "running" && (!a.effect || !a.effect.getTiming || a.effect.getTiming().iterations === Infinity || (a.effect.getComputedTiming().endTime || 0) > 1000))
      .map(a => { const t = a.effect && a.effect.target; const n = a.animationName || a.id || "anim"; return n + "@" + (t ? (t.tagName + (t.className && t.className.baseVal === undefined ? "." + String(t.className).split(" ")[0] : "") + (a.effect.pseudoElement || "")) : "?"); }));
    ok(!run.length, app + " " + name + ": nothing animating with " + (mode === "phone" ? "the phone's reduced motion" : "the app's Motion = Reduce"), run.slice(0, 6).join(", ") + (run.length > 6 ? " (+" + (run.length - 6) + ")" : ""));
    await ctx.close();
  }
  await b.close(); await bh.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
