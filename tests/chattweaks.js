/* 2.5.7: Chat's per-model settings: the fields line up in one grid (no field or label running into the row below).
   Since 7b582ed they are the llama.cpp settings on the Tweaks page: KV cache / Flash attention, Batch / Micro batch,
   Max reply / Cores, two per row. Phase C: the copy of Meridian Gaming's tweaks is gone from Chat (Gaming owns them).
   MeridianData is a stand-in that still holds an old commands list, to prove Chat no longer shows it.
   node tests/chattweaks.js */
const path = require("path"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 360, height: 780 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => {
    const cmds = { cpugov: { title: "CPU governor", desc: "How the clusters pick their speed.", labels: "schedutil=Balanced, performance=Performance", opts: { schedutil: "echo NOW=schedutil", performance: "echo NOW=performance" }, level: "core" },
      gpumax: { title: "GPU top clock", cmd: "echo NOW=max", level: "core" }, freeram: { title: "Free memory", cmd: "echo done" } };
    window.MeridianData = { get: (ns, k) => ns === "commands" && k === "gaming" ? JSON.stringify(cmds) : null, add: () => true, watch: () => true };
  });
  await p.addInitScript(chatSeed, { x: { mesh: { models: [model("a1", "Qwen3.5-4B", 4.5), model("b1", "K2-Horizon-4B", 5.1)], loaded: "a1" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  await p.evaluate(() => { drawerOpen = false; xsheet = "mesh"; paint(); PhonePage.section("run"); paint(); });   /* 3.0.00: the llama.cpp section */   /* Local models: the Models part of the Tweaks page since 7b582ed */ await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('details.pg-d[data-pgopen="llama"], details.pg-d[data-pgopen="llama"] details').forEach(d => { d.open = true; }); }); await p.waitForTimeout(500);
  await p.screenshot({ path: "/tmp/chattweaks-1.png" });
  const g = await p.evaluate(() => {
    const cells = Array.prototype.map.call(document.querySelectorAll('details.pg-d[data-pgopen="llama"][open] .pg-grid>label'), function (l) {
      const r = l.getBoundingClientRect(), f = l.querySelector("input,select").getBoundingClientRect(); return { l: r, f: f };
    });
    const rows = {}; cells.forEach(function (c) { const k = Math.round(c.l.top); (rows[k] = rows[k] || []).push(c); });
    const aligned = Object.keys(rows).every(function (k) { return rows[k].every(function (c) { return Math.abs(c.f.bottom - rows[k][0].f.bottom) < 1.5; }); });
    let overlap = 0; for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) { const a = cells[i].l, z = cells[j].l; if (a.left < z.right - 1 && z.left < a.right - 1 && a.top < z.bottom - 1 && z.top < a.bottom - 1) overlap++; }
    const inside = cells.every(function (c) { return c.f.top >= c.l.top - 1 && c.f.bottom <= c.l.bottom + 1; });
    return { n: cells.length, rows: Object.keys(rows).length, aligned: aligned, overlap: overlap, inside: inside, wide: document.documentElement.scrollWidth <= innerWidth };
  });
  ok(g.n >= 6, "the fields are in the grid (context, threads and GPU layers are sliders above it)", JSON.stringify(g));
  ok(g.rows >= 3 && g.rows * 2 >= g.n, "two per row", JSON.stringify(g));
  ok(g.aligned, "the fields in a row line up, even when a label wraps");
  ok(g.overlap === 0 && g.inside, "no cell runs into another, and each field stays inside its cell");
  ok(g.wide, "360 px: nothing wider than the screen");
  /* Phase C: Gaming's tweaks are Gaming's; Chat keeps no copy of them (no Phone tweaks, no Release RAM in this sheet) */
  const tw = await p.evaluate(() => ({ sec: !!document.querySelector("details.x-twk"), btn: document.querySelectorAll("[data-xtwrun],[data-xtwshow],[data-xtwval],[data-xtwram]").length,
    text: /Phone tweaks/.test((document.querySelector('details.pg-d[data-pgopen="llama"][open]') || {}).textContent || "") }));
  ok(!tw.sec && !tw.btn && !tw.text, "no copy of Gaming's tweaks in Settings for this model", JSON.stringify(tw));
  await p.screenshot({ path: "/tmp/chattweaks-2.png" });
  await p.evaluate(() => { PhonePage.section("models"); paint(); }); await p.waitForTimeout(200);   /* back to Tweaks › Models (3.0.00) */
  const sy0 = await p.evaluate(() => { const s = document.querySelector(".x-sheet"); s.scrollTop = 300; return s.scrollTop; });
  await p.evaluate(() => document.querySelectorAll("[data-xmtile]")[1].click()); await p.waitForTimeout(40);   /* 3.0.32 the model's card opens from its tile */
  await p.evaluate(() => document.querySelector("[data-xmload]").click()); await p.waitForTimeout(40);
  /* still = no slide-in running on the sheet (a finished animation keeps its name in getComputedStyle, so count running ones) */
  const ld = await p.evaluate(() => { const s = document.querySelector(".x-sheet"); return { y: s.scrollTop, running: s.getAnimations().length }; });
  ok(ld.running === 0 && Math.abs(ld.y - sy0) < 2, "Load now keeps the models sheet still and where it was", sy0 + " → " + JSON.stringify(ld));
  const badge = await p.evaluate(() => { const c = document.querySelector(".x-tilesheet .x-card"); if (!c) return null; const prev = c.querySelector(".x-tileback").getBoundingClientRect(), r = c.getBoundingClientRect(); return { gap: Math.round(prev.top - r.top) }; });
  ok(badge && badge.gap >= 4, "the open card starts with its way back, nothing over it", JSON.stringify(badge));
  ok(errs.length === 0, "no console errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
