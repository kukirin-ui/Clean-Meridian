#!/usr/bin/env node
/* Crawl every page of the four web apps and write docs/SUITE-INVENTORY.txt: per page its headings (H), settings (C) and
   buttons (B). The pages come from the apps' own source (tools/audit/pages.js), so a new page is crawled without editing
   this file. Then run python3 tools/manual.py: every page becomes a card of Aurora's manual.

     python3 tools/assemble.py && node tools/audit/crawl.js && python3 tools/manual.py

   Needs Playwright and Chrome (NODE_PATH and CHROME_PATH as for the tests). A page that fails to open stops the run with
   its error, and the inventory is not written: a half inventory would drop pages from the manual. */
"use strict";
const path = require("path"), fs = require("fs"), { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..", "..");
const { launchOpts } = require(path.join(ROOT, "tests/chrome"));
const { chatSeed, model } = require(path.join(ROOT, "tests/chatseed"));
const { keys } = require("./pages");
const OUT = path.join(ROOT, "out/assets");
const INV = path.join(ROOT, "docs/SUITE-INVENTORY.txt");

const grab = () => {
  const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const txt = e => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
  const labelOf = e => {
    if (e.getAttribute("aria-label")) return e.getAttribute("aria-label");
    if (e.id) { const l = document.querySelector('label[for="' + e.id + '"]'); if (l) return txt(l); }
    const l = e.closest("label"); if (l) return txt(l).slice(0, 80);
    let p = e.previousElementSibling; for (let i = 0; i < 3 && p; i++, p = p.previousElementSibling) { const t = txt(p); if (t) return t.slice(0, 80); }
    const par = e.closest(".x-card,.plate,article,section,.setrow,.mfam-r,div"); return par ? txt(par).slice(0, 60) : "";
  };
  const heads = Array.from(document.querySelectorAll("h1,h2,h3,.x-cardh b,.plate > b,article > b,.mfam-g > b,.x-sec2,summary")).filter(vis).map(txt).filter(Boolean);
  const ctl = [];
  document.querySelectorAll("input,select,textarea").forEach(e => {
    if (!vis(e) && !(e.type === "checkbox" && e.closest("label") && vis(e.closest("label")))) return;
    const t = e.tagName === "SELECT" ? "select" : e.tagName === "TEXTAREA" ? "text" : (e.type === "checkbox" ? "toggle" : e.type === "range" ? "slider" : (e.type === "number" || /numeric|decimal/.test(e.inputMode || "")) ? "number" : e.type === "search" ? "search" : "text");
    ctl.push(t + ": " + labelOf(e).slice(0, 70));
  });
  const btns = Array.from(document.querySelectorAll("button")).filter(vis).map(txt).filter(t => t && t.length < 40);
  return { heads: Array.from(new Set(heads)).slice(0, 40), ctl, btns: Array.from(new Set(btns)).slice(0, 60) };
};

/* how each app opens one of its pages */
const OPEN = {
  www_gaming: (k, n) => k === "more" ? goNav({ view: "tools", more: n }) : goNav({ view: n, more: "" }),
  www_parallel: (k, n) => k === "more" ? goNav({ view: "tools", more: n }) : goNav({ view: n, more: "" }),
  www_nullcloud: (k, n) => go(n),
  www: (k, n) => { drawerOpen = false; if (k === "sheet") xsheet = n; else xsheet = ""; paint(); document.querySelectorAll("details").forEach(d => d.open = true); }
};

(async () => {
  if (!fs.existsSync(path.join(OUT, "www/index.html"))) { console.error("out/assets is missing: run python3 tools/assemble.py first"); process.exit(2); }
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const res = {}, errs = [];
  for (const [dir, ks] of Object.entries(keys())) {
    const p = await b.newPage({ viewport: { width: 400, height: 900 } });
    await p.addInitScript({ path: path.join(ROOT, "tests/bridges.js") });
    await p.addInitScript(() => localStorage.setItem("m-prefs", JSON.stringify({ motion: "reduce", level: "low" })));
    if (dir === "www") await p.addInitScript(chatSeed, { x: { mesh: { models: [model("a1", "Qwen3.5-4B", 4.5)] } } });
    await p.goto("file://" + path.join(OUT, dir, "index.html")); await p.waitForTimeout(1500);
    res[dir] = {};
    for (const key of ks) {
      const [k, n] = key.split(":");
      try {
        await p.evaluate(([src, k, n]) => (0, eval)("(" + src + ")")(k, n), [OPEN[dir].toString(), k, n]);
        await p.waitForTimeout(250);
        res[dir][key] = await p.evaluate(grab);
      } catch (e) { errs.push(dir + " " + key + ": " + String(e.message || e).split("\n")[0].slice(0, 160)); }
    }
    await p.close();
  }
  await b.close();
  if (errs.length) { console.error("pages that did not open (inventory not written):\n  " + errs.join("\n  ")); process.exit(1); }
  const lines = [];
  for (const dir of Object.keys(res)) {
    lines.push("# " + dir);
    for (const [key, r] of Object.entries(res[dir])) {
      lines.push(("  " + key + " | H: " + r.heads.join(" · ")).trimEnd());
      if (r.ctl.length) lines.push("     C: " + r.ctl.join(" ; "));
      if (r.btns.length) lines.push("     B: " + r.btns.join(" · "));
    }
  }
  fs.writeFileSync(INV, lines.join("\n") + "\n");
  for (const dir of Object.keys(res)) console.log(dir, Object.keys(res[dir]).length, "pages");
  console.log("wrote docs/SUITE-INVENTORY.txt: now run python3 tools/manual.py");
})();
