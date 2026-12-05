/* 3.0.32 Core's one page (apps/core/web/hub-graph.js, hub-hole.js): every part of the organism is on exactly one card,
   the old four-portal menu is gone, the pulse colours the cards (planned parts say planned), a stable map outside with no
   card over another, two fingers (here: MeridianGraph.zoom) take you into the world inside and Back brings you out, a card
   opens its part's sheet with its real repair, a green app opens at once, an app with a problem says so first, Core's old
   blocks are reachable from their parts, and the page works without WebGL2.
   node tests/onepagetest.js [shot.png] */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const tap = (p, q) => p.evaluate(q => document.querySelector(q).click(), q);
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function fake() {
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "on", level: "high", showcase: "off" })); localStorage.setItem("meridian-aurora", JSON.stringify({ met: 1 })); } catch (e) { }
  const S = window.__S = { launched: [], repairs: [], actions: [] };
  const now = Date.now();
  const org = window.MeridianBus ? null : null;
  const beat = (id, ok, minAgo, note, err) => ({ id, at: now - minAgo * 60000, ok, ms: 420, note, err, errAt: err ? now - minAgo * 60000 : undefined });
  const special = {
    "core.caretaker": { state: "FAILING", say: "The Caretaker's upkeep failed 3 h ago.", beat: beat("core.caretaker", false, 180, "", "Termux did not answer") },
    "core.deepcheck": { state: "LATE", say: "The weekly deep check is 9 days late.", beat: beat("core.deepcheck", true, 60 * 24 * 16, "all fine") },
    "core.refresh": { state: "OK", beat: beat("core.refresh", true, 3, "3 apps refreshed") },
    "core.memgov": { state: "OK", beat: beat("core.memgov", true, 1, "62% free") },
    "core.modelgate": { state: "OK", beat: beat("core.modelgate", true, 4, "chat job") },
    "parallel.fixer": { state: "OK", beat: beat("parallel.fixer", true, 30, "fixed") }
  };
  function pulse() {
    const nodes = (window.MeridianBus && MeridianBus.organism ? MeridianBus.organism().nodes : []);
    return nodes.map(n => Object.assign({ id: n.id, name: n.name, kind: n.kind, home: n.home, runs: n.runs, repair: n.repair, manual: n.manual,
      state: n.runs === "dormant" ? "DORMANT" : "IDLE", beat: null, say: null }, special[n.id] || {}));
  }
  const maint = () => ({ ok: true, mode: "read", summary: "One thing needs you.", needYou: 1, worthALook: 1, at: now,
    items: [{ id: "beat:core.caretaker", level: 2, title: "The Caretaker's upkeep failed.", why: "x", fix: "Run the Caretaker's upkeep now", auto: true }, { id: "nullcloud-perm", level: 1, title: "NullCloud is missing a permission.", why: "x" }],
    left: [], pulse: pulse(), repairs: { days: 30, worked: 4, failed: 1, open: 0, blocked: 0, broken: 0, rate: 80 } });
  const hub = { launch: id => { S.launched.push(id); return true; }, copy: () => {},
    coreInfo: () => JSON.stringify({ phase: "CONNECTED", total: 12e9, avail: 5.1e9 }), coreAction: (a) => { S.actions.push(a); return "{}"; },
    releaseRam: () => JSON.stringify({ ok: true, before: 1e9, after: 1.3e9 }), selfTest: () => JSON.stringify([{ n: "a", ok: true }, { n: "b", ok: true }]),
    maint: (op, j) => { if (op === "repair") S.repairs.push(JSON.parse(j || "{}").id); return JSON.stringify(op === "state" ? maint() : { ok: true, outcome: "PASS", note: "upkeep ran" }); } };
  window.HubNative = new Proxy(hub, { get: (t, k) => k in t ? t[k] : () => "" });
  window.MeridianData = new Proxy({ maint: hub.maint }, { get: (t, k) => k in t ? t[k] : () => "" });
}

async function open(b, noGl) {
  const p = await b.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 1.5 });
  const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.addInitScript(fake);
  if (noGl) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return t === "webgl2" ? null : g.call(this, t, o); }; });
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html"), { waitUntil: "domcontentloaded", timeout: 60000 }); await p.waitForTimeout(2500);
  return { p, errs };
}

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"] }));
  const { p, errs } = await open(b, false);
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
  const r = await p.evaluate(() => {
    const D = MeridianGraph.domains(), all = D.out.concat(D.inside).flatMap(d => d.parts), ids = MeridianBus.organism().nodes.map(n => n.id).filter(id => id !== "aurora");
    const cards = [...document.querySelectorAll("#mgw .mgn")].map(e => e.getBoundingClientRect());
    let over = 0; for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) { const x = cards[i], y = cards[j]; if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) over++; }
    return { missing: ids.filter(id => !all.includes(id)), twice: all.filter((id, i) => all.indexOf(id) !== i), extra: all.filter(id => !ids.includes(id)),
      portals: !document.getElementById("gl") && !document.getElementById("labels") && !document.getElementById("mfx-gl") && !window.MfxGL, contexts: document.querySelectorAll("canvas").length,
      failing: !!document.querySelector('.mgn[data-d="care"].FAILING'), planned: !!document.querySelector('.mgn[data-d="planned"].DORMANT'), gl: MeridianGraph.gl(), sparks: MeridianGraph.sparks(), over,
      out: cards.filter(q => q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1).length };
  });
  ok(!r.missing.length && !r.twice.length && !r.extra.length, "every part of the organism is on exactly one card (Aurora is not on the page)", JSON.stringify(r));
  ok(r.portals === true && r.contexts === 1, "the four-portal menu and the old living background are gone: one canvas, the hole's", JSON.stringify({ portals: r.portals, canvases: r.contexts }));
  ok(r.failing && r.planned, "the pulse colours the cards: failing red, planned parts marked planned");
  ok(r.gl, "the hole is drawn on the GPU (WebGL2 fibres)");
  ok(r.sparks > 0, "recent beats send light down their bundles", r.sparks);
  const cf = await p.evaluate(() => MeridianGraph.code());
  ok(cf && cf.lines > 50000 && cf.parts >= 30 && cf.drawn, "the background is Meridian's own code: its line count, a district for each part with code", JSON.stringify(cf));
  ok(r.over === 0, "outside, no card covers another", r.over);
  ok(r.out === 0, "every card is inside the screen", r.out);
  await p.evaluate(() => MeridianGraph.zoom(1)); await p.waitForTimeout(600);
  /* 3.0.33 inside is its own page (the Knowledge tree, tests/insidetest.js): the old inside cards stay hidden */
  const inside = await p.evaluate(() => ({ inner: [...document.querySelectorAll("#mgi .mgn")].every(e => +e.style.opacity < .05), outer: [...document.querySelectorAll("#mgw .mgn")].every(e => +e.style.opacity < .05) }));
  ok(inside.inner && inside.outer, "spread in: the outside cards are gone; the inside opens as its own page", JSON.stringify(inside));
  if (process.argv[2]) await p.screenshot({ path: process.argv[2].replace(/\.png$/, "_inside.png") });
  ok(await p.evaluate(() => window.hubBack() === true), "Back brings you out");
  ok(await p.waitForFunction(() => MeridianGraph.zoom() < .05, null, { timeout: 15000 }).then(() => true, () => false), "and you are outside again");
  await tap(p, '.mgn[data-n="core.caretaker"]'); await p.waitForTimeout(400);
  const sh = await p.evaluate(() => document.getElementById("mgsheet").textContent);
  ok(/failed 3 h ago/.test(sh) && /Termux did not answer/.test(sh), "a part opens its own sheet: state and last error", sh.slice(0, 300) + " | on=" + await p.evaluate(() => document.getElementById("mgsheet").className));
  if (process.argv[2]) await p.screenshot({ path: process.argv[2].replace(/\.png$/, "_sheet.png") });
  await p.click('#mgsheet [data-g="repair"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __S.repairs.includes("beat:core.caretaker") && /PASS/.test(document.getElementById("mgout").textContent)), "its Repair is the real one (beat:<id>) and says how it went");

  await tap(p, '.mgn[data-n="app.gaming"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __S.launched.includes("gaming")), "a green app opens at once");
  await tap(p, '.mgn[data-n="app.nullcloud"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !__S.launched.includes("nullcloud") && /missing a permission/.test(document.getElementById("mgsheet").textContent)), "an app with a problem says so first");
  await p.click('#mgsheet [data-g="open"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => __S.launched.includes("nullcloud")), "and Open anyway opens it");

  await tap(p, '.mgn[data-n="core.memgov"]'); await p.waitForTimeout(300);
  await p.click('#mgsheet [data-a="ram"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => /MB released/.test(document.getElementById("mgout").textContent)), "Release RAM lives on the memory governor");
  await tap(p, '.mgn[data-n="core.elevation"]'); await p.waitForTimeout(300);
  await p.click('#mgsheet [data-a="pair"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => MeridianCorePage.isOpen() && document.getElementById("corepage").classList.contains("sheetonly")), "Pair opens Core's own sheet over the page");
  ok(await p.evaluate(() => window.hubBack && hubBack()) && await p.evaluate(() => !MeridianCorePage.isOpen()), "Back closes it");
  ok(await p.evaluate(() => hubBack()) && await p.evaluate(() => !document.getElementById("mgsheet").classList.contains("on")), "and Back again closes the part's sheet");
  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await p.close();

  const q = await open(b, true);
  ok(await q.p.evaluate(() => (() => { const D = MeridianGraph.domains(); return document.querySelectorAll("#mg .mgn").length === D.out.length + D.inside.length && !MeridianGraph.gl(); })() && !document.getElementById("nogl")), "without WebGL2: a still picture, every card, no blank screen");
  ok(!q.errs.length, "no page errors there either", q.errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
