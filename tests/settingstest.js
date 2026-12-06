/* One place for local models: Settings has Models (Local models, Online, Fit check), Look, Feel and Data; "Local models"
   opens the Tweaks page (phone-page.js), which holds the list, the model that answers and the defaults (Max reply,
   Heat Guard, Hugging Face) and fits the screen at 340 px and start size 0.8. The speed test card shows only measured numbers.
   Phone size 340 x 740, shared bridge mock tests/bridges.js.   node tests/settingstest.js   (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  const bench = { benchRuns: [{ pp: 41.2, tg: 9.8, mode: "gpu", backend: "Vulkan", ngl: 99, threads: 4, cores: "4-7", fa: false }] };
  await p.addInitScript(chatSeed, { x: { choice: "local", mesh: { on: true, models: [model("a1", "Alpha 1B", 1, bench), model("b1", "Beta 4B", 4)] } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const closeSheet = async () => { while (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(150); } };
  const menu = async () => { await closeSheet(); if (!(await p.isVisible('[data-xgo="new"]'))) { await p.click("#xmenu"); await p.waitForTimeout(200); } };
  ok(await p.evaluate(() => Number(getComputedStyle(document.documentElement).getPropertyValue("--ui")) === 0.8), "start size 0.8");

  // 1. Settings (the gear in the family header, its one entry since Phase C): Models, Look, Feel, Data in one themed sheet
  ok(!(await p.evaluate(() => { const b = document.getElementById("xmenu"); if (b) b.click(); return !!document.querySelector('.x-drawer [data-xgo="settings"]'); })), "Phase C: the side menu has no second Settings entry");
  await p.evaluate(() => { drawerOpen = false; paint(); }); await p.waitForTimeout(200);
  await closeSheet(); await p.click("[data-mshell-set]"); await p.waitForTimeout(400);
  const st = await p.evaluate(() => ({ title: (document.querySelector(".x-sheeth b") || {}).textContent || "", text: (document.querySelector(".x-sheet") || document.body).innerText, old: !!document.getElementById("settingsheet"), phone: !!document.querySelector(".x-sheet #xphone") }));
  ok(st.title === "Settings" && !st.old, "the header gear opens the Settings sheet (the old settings sheet is gone)", st.title);
  ok(/MODELS|Models/.test(st.text) && !/THIS PHONE|This phone/.test(st.text) && !st.phone && /LOOK|Look/.test(st.text) && /FEEL|Feel/.test(st.text) && /DATA|Data/.test(st.text) && /Motion/.test(st.text) && !/Language/.test(st.text), "Models, Look, Feel and Data are there; no phone monitor in Settings");
  ok(!(await p.$("#modeseg")) && !(await p.$("#localbox")), "no Mode switch and no native engine box");
  await p.click('.x-sheet [data-xgo="mesh"]'); await p.waitForTimeout(400);
  /* since 7b582ed / 45ce482 Local models live on the Tweaks page (phone-page.js): the list, the model that answers, llama.cpp settings */
  ok(await p.evaluate(() => xsheet === "phone" && /Tweaks/.test(document.querySelector(".x-sheet").innerText) && /Model files/.test(document.querySelector(".x-sheet").innerText) && /on this phone/i.test(document.querySelector(".x-sheet").innerText)), "Local models opens Tweaks › Ports with the model files (3.0.35)");

  // 1b. the model that answers is chosen on the Tweaks page: the phone's models; online only with a saved key
  const pk = await p.evaluate(() => { const t = document.querySelector(".x-sheet").innerText; return { a: /Alpha 1B/.test(t), b: /Beta 4B/.test(t), online: !!document.querySelector('[data-pgchat="online"]'), oldButton: !!document.getElementById("xmodel") }; });
  ok(pk.a && pk.b && !pk.online && !pk.oldButton, "Tweaks lists the two local models, no online without a key (no second model picker)", JSON.stringify(pk));

  // 2. the Tweaks page holds the defaults and fits the screen
  /* 3.0.00: Tweaks is in sections; the defaults are in llama.cpp, Heat Guard and Models */
  const sh = await p.evaluate(() => { const t = []; pipeState().fixer = X.mesh.models[0].id; X.llamaPort = 8080; ["run", "guard", "models"].forEach((s) => { PhonePage.section(s); paint(); t.push(document.querySelector(".x-sheet").textContent); }); PhonePage.section("models"); paint(); return t.join(" "); });
  ok(/Reply limit/.test(sh) && /Pause/.test(sh) && /Get a model from Hugging Face/i.test(sh), "defaults: Reply limit (llama.cpp), the heat pause (Guard); Get a model from Hugging Face (Model files)");
  ok(!/Small models to download|Copy download command/.test(sh), "no list of named models to download");
  const wide = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll(".x-sheet *").forEach(function (el) {
      const r = el.getBoundingClientRect(); if (!r.width || getComputedStyle(el).visibility === "hidden") return;
      if (el.closest(".pg-nav")) return;   /* the section bar scrolls sideways by design */
      if (r.right > innerWidth + 1 || r.left < -1) out.push(el.tagName + "." + el.className + " " + Math.round(r.left) + ".." + Math.round(r.right));
    });
    const s = document.querySelector(".x-sheet");
    return { out: out.slice(0, 4), sx: s.scrollWidth - s.clientWidth, page: document.documentElement.scrollWidth };
  });
  ok(!wide.out.length && wide.sx <= 1 && wide.page <= 340, "nothing wider than the screen at 340 px", JSON.stringify(wide));
  const big = await p.evaluate(() => Math.max.apply(null, Array.from(document.querySelectorAll(".x-sheet *")).filter(e => e.childElementCount === 0 && e.textContent.trim()).map(e => parseFloat(getComputedStyle(e).fontSize))));
  ok(big <= 22, "no text bigger than 22 px", big + " px");

  // 3. the speed test card: measured numbers only
  /* 3.0.32 the model's card (with its speed test) opens from its tile */
  const card = await p.evaluate(() => { const t = Array.from(document.querySelectorAll("[data-xmtile]")).find((b) => { const m = X.mesh.models.find((x) => x.id === b.getAttribute("data-xmtile")); return m && m.benchRuns && m.benchRuns.length; }); if (t) t.click(); return (document.querySelector(".x-bench") || {}).innerText || ""; });
  ok(/41\.2/.test(card) && /9\.8/.test(card) && /4 threads/.test(card) && /cores 4-7/.test(card), "the speed test card shows the measured numbers", card.replace(/\n/g, " | "));
  ok(!/128-token|32-token/.test(card), "no fixed '128-token prompt · 32-token reply' line");

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
