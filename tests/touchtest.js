/* Touch targets (UX T2): on the pages in the ticket, every visible button, chip, swatch, select and text field is at
   least 32 px high and 32 px wide as rendered at 340 x 740 and the 0.8 start size (40 CSS px). Rule from the
   coordinator 2026-11-10: 32 px means on screen at the start zoom. Run: node tests/touchtest.js (TT_CLS=1 also prints tag and class) */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const nav = v => 'goNav({ view: "' + v + '", more: "menu", openCmd: "" })';
const PAGES = [
  ["www_parallel", "console", nav("console")], ["www_parallel", "files", nav("files")], ["www_parallel", "settings", nav("settings")],
  ["www_gaming", "settings", nav("settings")], ["www_nullcloud", "settings", 'go("settings")'],
  ["www", "menu", "drawerOpen = true; paint()"]
];
const MIN = 32;
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  for (const [app, name, js] of PAGES) {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html")); await p.waitForTimeout(600);
    await p.evaluate(js); await p.waitForTimeout(300);
    const small = await p.evaluate(([min, dbg]) => Array.from(document.querySelectorAll("button, [role=button], select, input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]), textarea, summary"))
      .filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && r.bottom > 0 && r.top < innerHeight * 3; })
      .map(e => { const r = e.getBoundingClientRect(); return { t: ((e.innerText || e.value || e.placeholder || e.title || e.getAttribute("aria-label") || e.tagName) + (dbg ? "{" + e.tagName + "." + e.className + "}" : "")).trim().replace(/\s+/g, " ").slice(0, dbg ? 60 : 20), w: Math.round(r.width), h: Math.round(r.height) }; })
      .filter(x => x.h < min || x.w < min), [MIN, !!process.env.TT_CLS]);
    ok(!small.length, app + " " + name + ": every control at least " + MIN + " x " + MIN + " px on screen", small.slice(0, process.env.TT_CLS ? 99 : 8).map(x => x.t + " " + x.w + "x" + x.h).join(", ") + (small.length > 8 ? " (+" + (small.length - 8) + ")" : ""));
    await ctx.close();
  }
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
