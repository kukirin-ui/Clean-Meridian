/* 3.0.00: the Theme Studio in Core and the theme in the apps. Core's port store is a stand-in (one value per port, with a
   sequence number, the way FamilyDataProvider keeps it); the Studio, the engine, the sanitizer and the pages are the real code.
   1. In Core's Studio: a credited preset (Dracula) and a part changed on its own (corner radius); the contrast check; publish.
   2. In Gaming: the theme arrives from Core's port and is applied: colours as the suite's variables, the navigation in the
      Lucide set, Meridian's scene steps aside for the theme's own background, drawn by the engine's shader.
   3. Back to Meridian: the theme comes off and Meridian's own scene is back. A hostile theme is cleaned to nothing harmful.
   4. Every preset is checked for contrast (WCAG AA): Meridian's own presets must pass.
   node tests/themetest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const STORE = (env) => {
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) {}
  window.__port = env || null; window.__pubs = [];
  window.MeridianData = Object.assign(window.MeridianData || {}, {
    available: () => "1", list: () => "{}", watch: () => "ok", put: () => "ok", mind: () => '{"ok":false}', mirrorIndex: () => "null", mirrorSection: () => "",
    get: (ns, k) => ns === "port.prm.theme" && window.__port ? JSON.stringify(window.__port) : "",
    pub: (port, json) => { window.__pubs.push([port, JSON.parse(json)]); if (port === "prm.theme") window.__port = { seq: (window.__port ? window.__port.seq : 0) + 1, at: Date.now(), from: "core", data: JSON.parse(json) }; return '{"ok":true,"seq":1}'; }
  });
};

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] })), errs = [];
  /* 1. Core's Studio */
  const c = await b.newPage(); c.on("pageerror", (e) => errs.push("core: " + e));
  await c.addInitScript(STORE, null);
  await c.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await c.waitForTimeout(900);
  const S = await c.evaluate(() => {
    ThemeStudio.open();
    const presets = ThemeStudio.presets(), di = presets.findIndex((p) => p.name === "Dracula") - presets.filter((p) => !p.credit).length;
    document.querySelector('[data-ts-preset="cr:' + di + '"]').click();
    const contrast = document.querySelector("#tstudio .ts-contrast").textContent;
    document.querySelector('[data-ts-tab="shape"]').click();
    const r = document.querySelector('[data-ts-rng="shape.radius"]'); r.value = "6"; r.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector('[data-ts-tab="icons"]').click(); document.querySelector('[data-ts-set="icons.pack"][data-ts-v=\'"lucide"\']').click();
    document.querySelector('[data-ts-tab="bg"]').click(); document.querySelector('[data-ts-set="bg.kind"][data-ts-v=\'"aurora"\']').click();
    const prev = !!document.getElementById("tsprev");
    document.querySelector('[data-ts="publish"]').click();
    return { contrast, prev, pubs: window.__pubs, msg: document.querySelector("#tstudio").textContent.match(/"[^"]+" is now in every app/), live: getComputedStyle(document.documentElement).getPropertyValue("--th-accent").trim() };
  });
  const pub = S.pubs.filter((p) => p[0] === "prm.theme").pop(), th = pub && pub[1];
  ok(th && th.colors.bg === "#282a36" && th.colors.accent === "#bd93f9" && th.credit.project === "Dracula", "a credited preset (Dracula), with its source kept in the theme", th && JSON.stringify(th.credit));
  ok(th && th.shape.radius === 6 && th.icons.pack === "lucide" && th.bg.kind === "aurora" && th.v === 1, "parts changed on their own: radius, icon set, background");
  ok(/Readable/.test(S.contrast), "the contrast check in the Studio", S.contrast.trim());
  ok(S.prev && S.msg && S.live === "#bd93f9", "the background preview, the publish, and Core's own page previews it", S.live);

  /* 2. the app: Gaming reads Core's port */
  const env = { seq: 7, at: Date.now(), from: "core", data: th };
  const g = await b.newPage(); g.on("pageerror", (e) => errs.push("gaming: " + e));
  await g.addInitScript({ path: path.join(__dirname, "bridges.js") }); await g.addInitScript(STORE, env);
  await g.goto("file://" + path.join(ROOT, "out/assets/www_gaming/index.html")); await g.waitForTimeout(1200);
  const G = await g.evaluate(() => {
    const R = document.documentElement, cs = getComputedStyle(R), nav = document.querySelector('nav button[data-view="home"] svg');
    const bg = document.getElementById("mth-bg"), mgl = document.getElementById("mfx-gl");
    const px = MeridianTheme.probe();
    return { mth: R.classList.contains("mth"), acc: cs.getPropertyValue("--mfx-a").trim(), text: cs.getPropertyValue("--q-text").trim(), r: cs.getPropertyValue("--g-r").trim(),
      lucide: nav && nav.classList.contains("mth-ico") && nav.getAttribute("viewBox") === "0 0 24 24", bg: bg && bg.style.display, mgl: mgl ? getComputedStyle(mgl).display : "none", px, kept: !!localStorage.getItem("m-theme3") };
  });
  ok(G.mth && G.acc === "#bd93f9" && G.text === "#f8f8f2" && G.r === "6px", "Gaming applies Core's theme: accent, text and radius as the suite's variables", G.acc + " " + G.text + " " + G.r);
  ok(G.lucide, "the navigation is drawn in the Lucide set");
  ok(G.bg === "block" && G.mgl === "none", "Meridian's scene steps aside; the theme's background canvas runs");
  /* Dracula's background is #282a36 (40,42,54); the aurora adds light on top of it */
  ok(Array.isArray(G.px) && G.px[0] >= 40 && G.px[1] >= 42 && G.px[2] >= 54 && (G.px[0] + G.px[1] + G.px[2]) > 136, "the shader compiled and drew: the aurora's light over the theme's background", JSON.stringify(G.px));
  ok(G.kept, "the theme is kept in the app, so it opens in it even when Core is away");

  /* 3. back to Meridian, live; and a hostile theme */
  const M = await g.evaluate(() => {
    window.__port = { seq: 8, at: Date.now(), from: "core", data: { v: 1, name: "Meridian", reset: true } };
    document.dispatchEvent(new Event("visibilitychange"));
    const off = !document.documentElement.classList.contains("mth"), nav = document.querySelector('nav button[data-view="home"] svg');
    const bad = MeridianTheme.clean({ name: "x".repeat(300), colors: { bg: "red;}body{display:none", accent: "#12345g", text: "#fff" }, shape: { radius: 9999, buttons: "<img>" }, bg: { kind: "evil", intensity: 7 }, script: "alert(1)" });
    return { off, navBack: nav && !nav.classList.contains("mth-ico"), bgHidden: !document.getElementById("mth-bg") || document.getElementById("mth-bg").style.display === "none", bad };
  });
  ok(M.off && M.navBack && M.bgHidden, "back to Meridian: the theme comes off, Meridian's icons and scene are back");
  ok(!M.bad.colors.bg && !M.bad.colors.accent && M.bad.colors.text === "#ffffff" && M.bad.shape.radius === 32 && !M.bad.shape.buttons && !M.bad.bg && !M.bad.script && M.bad.name.length === 80,
    "a hostile theme is cleaned: no CSS from a colour, numbers clamped, unknown parts dropped", JSON.stringify(M.bad));

  /* 4. contrast of every preset */
  const P = await c.evaluate(() => ThemeStudio.presets().filter((p) => !p.meridian).map((p) => ({ name: p.name, own: !p.credit, bad: MeridianTheme.readable(p) })));
  const own = P.filter((p) => p.own), ownBad = own.filter((p) => p.bad.length), cr = P.filter((p) => !p.own && p.bad.length);
  ok(own.length >= 8 && !ownBad.length, "every Meridian preset is readable (WCAG AA)", ownBad.map((p) => p.name + ": " + p.bad.map((x) => x.part + " " + x.ratio.toFixed(2)).join(",")).join("; "));
  console.log("note credited presets below AA (the Studio offers the fix): " + (cr.map((p) => p.name + " " + p.bad.map((x) => x.part + " " + x.ratio.toFixed(2)).join(",")).join("; ") || "none"));
  ok(!errs.length, "no page errors", errs.join(" | ").slice(0, 400));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
