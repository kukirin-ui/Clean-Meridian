/* 2.5.7: Chat's "Settings for this model" sheet: the number fields line up in one grid (no field or label running into the
   row below), and the Phone tweaks from Meridian Gaming are back, folded at the end of the sheet.
   MeridianData is a stand-in that holds Gaming's shared commands; nothing runs through Core here.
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
  if (!(await p.isVisible('[data-xgo="mesh"]'))) { await p.click("#xmenu"); await p.waitForTimeout(200); }
  await p.click('[data-xgo="mesh"]'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelector("details.x-mset").open = true; }); await p.waitForTimeout(500);
  await p.screenshot({ path: "/tmp/chattweaks-1.png" });
  const g = await p.evaluate(() => {
    const cells = Array.prototype.map.call(document.querySelectorAll("details.x-mset[open] .x-tune>label"), function (l) {
      const r = l.getBoundingClientRect(), f = l.querySelector(".field").getBoundingClientRect(); return { l: r, f: f };
    });
    const rows = {}; cells.forEach(function (c) { const k = Math.round(c.l.top); (rows[k] = rows[k] || []).push(c); });
    const aligned = Object.keys(rows).every(function (k) { return rows[k].every(function (c) { return Math.abs(c.f.bottom - rows[k][0].f.bottom) < 1.5; }); });
    let overlap = 0; for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) { const a = cells[i].l, z = cells[j].l; if (a.left < z.right - 1 && z.left < a.right - 1 && a.top < z.bottom - 1 && z.top < a.bottom - 1) overlap++; }
    const inside = cells.every(function (c) { return c.f.top >= c.l.top - 1 && c.f.bottom <= c.l.bottom + 1; });
    return { n: cells.length, rows: Object.keys(rows).length, aligned: aligned, overlap: overlap, inside: inside, wide: document.documentElement.scrollWidth <= innerWidth };
  });
  ok(g.n === 7, "all seven number fields are in the grid", JSON.stringify(g));
  ok(g.rows === 4, "two per row: four rows");
  ok(g.aligned, "the fields in a row line up, even when a label wraps");
  ok(g.overlap === 0 && g.inside, "no cell runs into another, and each field stays inside its cell");
  ok(g.wide, "360 px: nothing wider than the screen");
  const t = await p.evaluate(() => { const d = document.querySelector("details.x-mset[open] details.x-twk"); return d ? { last: !d.nextElementSibling, text: d.textContent } : null; });
  ok(!!t && t.last, "Phone tweaks sit at the end of Settings for this model");
  ok(!!t && /change the phone, not only this model/.test(t.text), "and say that they change the phone, not only the model");
  await p.evaluate(() => { document.querySelector("details.x-twk").open = true; }); await p.waitForTimeout(200);
  const list = await p.evaluate(() => Array.prototype.map.call(document.querySelectorAll("details.x-mset[open] details.x-twk .x-card b"), function (x) { return x.textContent; }).join(","));
  ok(/CPU governor/.test(list) && /GPU top clock/.test(list) && /Free memory/.test(list), "the tweaks Gaming shares are listed", list);
  ok(await p.evaluate(() => !!document.querySelector('details.x-twk [data-xtwram]')), "Release RAM is there too");
  await p.evaluate(() => { const s = document.querySelector('[data-xtwval="cpugov"]'); s.value = "performance"; s.dispatchEvent(new Event("change")); document.querySelector('[data-xtwshow="cpugov"]').click(); });
  await p.waitForTimeout(300);
  const shown = await p.evaluate(() => ({ sheet: !!document.querySelector("details.x-mset[open]"), tw: !!document.querySelector("details.x-twk[open]"), pre: (document.querySelector("details.x-twk .x-pre") || {}).textContent || "", run: !!document.querySelector('[data-xtwrun="cpugov"]') }));
  ok(shown.sheet && shown.tw, "Apply… keeps the sheet and the tweaks open");
  ok(shown.pre === "echo NOW=performance" && shown.run, "Apply shows the exact command for the chosen option before Run", shown.pre);
  const cards = await p.evaluate(() => Array.prototype.map.call(document.querySelectorAll("details.x-mset[open] details.x-twk .x-twc"), c => Math.round(c.getBoundingClientRect().height)));
  ok(cards.length === 3 && cards.filter((h, i) => i !== 0).every(h => h <= 110), "2.5.8: tweak cards are compact (title, one line, one row)", cards.join(","));
  /* 2.5.8: Apply, Cancel, Load or Add repaint the screen; what was on screen must stay still and where it was */
  await p.evaluate(() => { document.querySelector('[data-xtwshow=""]').click(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { const d = document.querySelector("details.x-mset[open]"); d.scrollTop = 420; }); await p.waitForTimeout(150);
  const y0 = await p.evaluate(() => document.querySelector("details.x-mset[open]").scrollTop);
  await p.evaluate(() => document.querySelector('[data-xtwshow="gpumax"]').click()); await p.waitForTimeout(40);
  const still = await p.evaluate(() => { const d = document.querySelector("details.x-mset[open]"), sh = document.querySelector(".x-sheet"); return { y: d.scrollTop, a: getComputedStyle(d).animationName, s: getComputedStyle(sh).animationName }; });
  ok(still.a === "none" && still.s === "none", "Apply does not play the sheets' slide-in again (no flicker)", JSON.stringify(still));
  ok(Math.abs(still.y - y0) < 2, "Apply keeps the sheet where it was", y0 + " → " + still.y);
  await p.screenshot({ path: "/tmp/chattweaks-2.png" });
  await p.evaluate(() => { document.querySelector("details.x-mset[open]").open = false; }); await p.waitForTimeout(200);
  const sy0 = await p.evaluate(() => { const s = document.querySelector(".x-sheet"); s.scrollTop = 300; return s.scrollTop; });
  await p.evaluate(() => document.querySelectorAll("[data-xmload]")[1].click()); await p.waitForTimeout(40);
  const ld = await p.evaluate(() => { const s = document.querySelector(".x-sheet"); return { y: s.scrollTop, a: getComputedStyle(s).animationName }; });
  ok(ld.a === "none" && Math.abs(ld.y - sy0) < 2, "Load now keeps the models sheet still and where it was", sy0 + " → " + JSON.stringify(ld));
  const badge = await p.evaluate(() => { const c = Array.prototype.find.call(document.querySelectorAll(".x-sheet .x-card"), x => x.querySelector("[data-xmload]")); if (!c) return null; const prev = c.previousElementSibling.getBoundingClientRect(), r = c.getBoundingClientRect(); return { gap: Math.round(r.top - 8 - prev.bottom) }; });
  ok(badge && badge.gap >= 4, "the LOADED badge does not sit on the button above its card", JSON.stringify(badge));
  ok(errs.length === 0, "no console errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
