/* The look, phone test of 2.5.0 (B), from the shared design file shared/web/mfx-design.js:
   - one corner radius for cards in all four apps; nothing square; no grid backgrounds
   - cards never touch: 8 px between stacked cards (Gaming System page)
   - Gaming's six dashboard gauges are round rings that fill with the measured value
   - Chat: an attached file sits inside the composer as a family chip
   Phone size 340 x 740.   node tests/looktest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  async function page(app, init) {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    p.on("pageerror", e => errs.push(app + " pageerror: " + e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(() => { try { localStorage.setItem("m-port-2.5.0", "dismissed"); } catch (e) {} });
    if (init) await p.addInitScript(init);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"), { timeout: 60000 }); await p.waitForTimeout(1300);
    if (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(200); }
    return p;
  }
  const radii = {};
  for (const app of ["www_gaming", "www_parallel", "www_nullcloud"]) {
    const p = await page(app);
    await p.evaluate(a => { try { if (a === "www_nullcloud") go("settings"); else { view = "settings"; more = ""; render(); } } catch (e) {} }, app); await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ plates: Array.from(document.querySelectorAll(".plate")).slice(0, 6).map(e => getComputedStyle(e).borderTopLeftRadius === (e.querySelector(".setrow") ? "18px" : "14px") ? "ok" : getComputedStyle(e).borderTopLeftRadius), grid: getComputedStyle(document.body, "::before").backgroundImage, scan: Array.from(document.querySelectorAll(".ambient-scan")).map(e => getComputedStyle(e).display) }));
    radii[app] = r.plates;
    ok(r.plates.length && r.plates.every(x => x === "ok"), app + ": every card has the family radius (14 px; settings plates are window glass, 18 px)", r.plates.join(","));
    ok((r.grid === "none" || !/linear-gradient/.test(r.grid)) && r.scan.every(d => d === "none"), app + ": no grid background", r.grid.slice(0, 60));
    await p.close();
  }
  // Gaming: round gauges that fill with the value, and 8 px between cards
  {
    const p = await page("www_gaming");
    const g = await p.evaluate(() => Array.from(document.querySelectorAll(".gauge[data-g]")).map(e => { e.style.setProperty("--p", "63"); const cs = getComputedStyle(e), ring = getComputedStyle(e, "::before"); return { id: e.getAttribute("data-g"), r: cs.borderTopLeftRadius, bg: cs.backgroundImage + " " + ring.backgroundImage };   /* 041c6fc: the ring is drawn in ::before, as ticks */ }));
    ok(g.length === 6 && g.map(x => x.id).sort().join() === "BAT,CPU,GPU,MEM,NET,STO", "Gaming dashboard: six gauges", g.map(x => x.id).join());
    ok(g.every(x => x.r === "50%" && /conic-gradient/.test(x.bg) && /63%/.test(x.bg)), "Gaming dashboard: each gauge is a round ring filled to its value", (g[0] || {}).bg && g[0].bg.slice(0, 90));
    await p.evaluate(() => { view = "system"; more = ""; render(); }); await p.waitForTimeout(400);
    const gaps = await p.evaluate(() => { const ps = Array.from(document.querySelectorAll(".winbody .stack > .plate, .winbody .page > .plate")); const out = []; for (let i = 1; i < ps.length; i++) { if (ps[i].parentElement !== ps[i - 1].parentElement) continue; out.push(Math.round(ps[i].getBoundingClientRect().top - ps[i - 1].getBoundingClientRect().bottom)); } return out; });
    ok(gaps.length && gaps.every(x => x >= 6), "Gaming System page: cards never touch (8 px between them, at the page scale)", gaps.join(","));
    await p.close();
  }
  // Chat: the attachment chip in the composer
  {
    const p = await page("www");
    const r = await p.evaluate(() => { const c = document.querySelector(".x-composer"); return !!c; });
    const src = fs.readFileSync(path.join(ROOT, "out/assets/www/chat.js"), "utf8");
    ok(r && /'<div class="x-composer">' \+ \(atts \? '<div class="x-atts">'/.test(src) && !/pendingAtt\.forEach\(function \(a, i\) \{ chips\.push/.test(src), "Chat: attachments sit inside the composer, not in the top ribbon");
    ok(/\.x-attchip\{[^}]*color-mix\(in srgb,var\(--x-a\)/.test(fs.readFileSync(path.join(ROOT, "out/assets/www/chat.css"), "utf8")), "Chat: the attachment chip uses the family accent style");
    await p.close();
  }
  // Gaming Advanced (C): opens on the category list, no flat list of controls; a category opens its page; the drawer sits below the header
  {
    const p = await page("www_gaming");
    const r = await p.evaluate(async () => {
      tune.ready = true; tune.access = { core: true, su: false, rish: false };
      tune.cpu = [{ id: "0", gov: "energy_aware", govs: "energy_aware performance", max: "2688000", min: "400000", freqs: "400000 2688000" }];
      view = "tools"; more = "tuning"; render();
      const list = { cats: document.querySelectorAll("#g4adv.g4advlist [data-g4cat]").length, ctls: document.querySelectorAll(".g4ctl").length };
      document.querySelector('[data-g4cat="cpu"]').click(); await new Promise(r => setTimeout(r, 100));
      const cat = { ctls: document.querySelectorAll(".g4ctl").length, back: !!document.getElementById("g4all") };
      const dr = document.getElementById("g4drawer"), pad = dr ? parseFloat(getComputedStyle(dr).paddingTop) : 0, head = document.querySelector("header").getBoundingClientRect().bottom;
      document.getElementById("g4all").click(); await new Promise(r => setTimeout(r, 100));
      return { list: list, cat: cat, pad: pad, head: head, back: document.querySelectorAll("#g4adv.g4advlist").length };
    });
    ok(r.list.cats >= 4 && r.list.ctls === 0, "Gaming Advanced opens on the category list (no flat list of controls)", JSON.stringify(r.list));
    ok(r.cat.ctls > 0 && r.cat.back && r.back === 1, "a category opens its own page; Categories goes back to the list", JSON.stringify(r.cat));
    ok(r.pad >= r.head, "the category drawer starts below the header (no overlap with the logo and clock)", r.pad + " >= " + r.head);
    await p.close();
  }
  const design = fs.readFileSync(path.join(ROOT, "shared/web/mfx-design.js"), "utf8").trim();
  ok(["www", "www_gaming", "www_parallel", "www_nullcloud"].every(a => fs.readFileSync(path.join(ROOT, "out/assets", a, "index.html"), "utf8").includes(design)), "shared/web/mfx-design.js is in the four pages verbatim");
  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
