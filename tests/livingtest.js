/* 2.5.1 the living backgrounds (shared/web/mfx-gl.js, img/bg/<app>.js, the v2.5.1 pictures) in software WebGL, frame by
   frame (animation frames and the page clock are stepped by the test):
   - every app but Chat (3.0.38: Chat's background is still, CSS only, nothing loaded or drawn): the picture, its data map and its lines load, strands, orbits and rising particles are drawn, no errors
   - Motion On: tilting moves the room more than the motif, the twist turns it; System: the tilt moves nothing;
     Off: one still frame, the plain picture, no effects, no more frames
   - Level: High draws everything, Mid fewer fibres and particles, Low only the picture's own light
   - the entrance: the picture rises from the bottom (the top is dark at first), a tap skips it
   - Chat: no scene at all, no WebGL, no moving field, its own still layer; Gaming: the orbits speed up with the load
   - the Motion level control in every app's settings (the shared family rows, MfxFamily) and in Core's settings; one tap saves it for all
   - Core's page: the picture lives inside the page while it is open and stops when it closes; the 3D menu is unchanged
   node tests/livingtest.js */
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const DIR = { chat: "www", gaming: "www_gaming", parallel: "www_parallel", nullcloud: "www_nullcloud", core: "hub" };

const STEP = () => {
  window.__rafQ = []; window.__tilt = { x: 0, y: 0, z: 0 }; let now = 0;
  window.requestAnimationFrame = cb => { window.__rafQ.push(cb); return window.__rafQ.length; };
  window.cancelAnimationFrame = () => {};
  performance.now = () => now;
  window.__tick = ts => { now = ts; const q = window.__rafQ; window.__rafQ = []; q.forEach(cb => { try { cb(ts); } catch (e) { console.error(e.message); } }); return window.__rafQ.length; };
  window.__draw = { lines: 0, points: 0 }; const da = WebGL2RenderingContext.prototype.drawArrays;
  WebGL2RenderingContext.prototype.drawArrays = function (m, f, c) { if (m === this.LINES) __draw.lines += c; if (m === this.POINTS) __draw.points += c; return da.call(this, m, f, c); };
  window.__snap = (box) => {   /* mean colour of a box of the scene canvas, read right after a frame */
    const c = document.getElementById("mfx-gl"), w = 90, h = Math.round(90 * c.height / c.width), t = document.createElement("canvas"); t.width = w; t.height = h;
    const x = t.getContext("2d"); x.drawImage(c, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; return { w, h, d: Array.from(d) };
  };
  window.__steps = (from, to) => { let t = from; for (; t <= to; t += 1000 / 60) __tick(t); return t; };
};
const diff = (A, B, box) => { const [x0, y0, x1, y1] = box.map((v, i) => Math.round(v * (i % 2 ? A.h : A.w))); let s = 0, n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * A.w + x) * 4; s += Math.abs(A.d[i] - B.d[i]) + Math.abs(A.d[i + 1] - B.d[i + 1]) + Math.abs(A.d[i + 2] - B.d[i + 2]); n++; }
  return s / n / 3; };
const mean = (A, box) => { const [x0, y0, x1, y1] = box.map((v, i) => Math.round(v * (i % 2 ? A.h : A.w))); let s = 0, n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * A.w + x) * 4; s += A.d[i] + A.d[i + 1] + A.d[i + 2]; n++; }
  return s / n / 3; };

async function open(b, app, prefs) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
  await p.addInitScript(STEP); await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(o => { localStorage.setItem("m-prefs", JSON.stringify(Object.assign({ _t: 1 }, o)));}, prefs);
  await p.goto("file://" + path.join(ROOT, "out/assets", DIR[app], "index.html"));
  if (app === "core") { await p.waitForTimeout(400); await p.evaluate(() => { const r = document.getElementById("reveal"); if (r) r.remove(); if (window.hubPause) hubPause(); MeridianCorePage.open(); }); }
  for (let i = 0; app !== "chat" && i < 100 && !(await p.evaluate(() => !!(window.MfxGL && MfxGL.photo))); i++) await p.waitForTimeout(100);
  await p.evaluate(() => { const s = document.createElement("style"); s.textContent = "#app,#mfx-veil{opacity:0!important}"; document.head.appendChild(s); window.MfxMotion = { get: () => window.__tilt, refresh() {}, recenter() {} }; });
  return { p, ctx, errs };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }));
  const ALL = [0, 0, 1, 1], TOP = [0, 0, 1, .3], ROOM = [0, 0, 1, .07];

  /* every app, Motion On, High */
  for (const app of Object.keys(DIR).filter((x) => x !== "chat")) {
    const a = await open(b, app, { motion: "full", level: "high" });
    const r = await a.p.evaluate(() => { __steps(1000, 4200); __draw.lines = __draw.points = 0; __steps(4217, 4217); return { photo: !!MfxGL.photo, err: MfxGL.error || "", lines: __draw.lines, points: __draw.points }; });
      /* exact strand + orbit geometry of the current picture */
    const photo = JSON.parse(fs.readFileSync(path.join(ROOT, "out/assets", DIR[app], "img/bg", app + ".js"), "utf8").match(/window.MFX_PHOTO\s*=\s*(\{.*\})\s*;/s)[1]);
    const expectedLines = photo.lines.reduce((n, l) => n + (l.length / 3 - 1) * 10, 0) + 3 * 3 * 160 * 2;
    ok(r.photo && !r.err && r.lines === expectedLines && r.points === expectedLines + 1400, app + ": the picture lives (strands, orbits, rising particles)", JSON.stringify(r));
    ok(!a.errs.length, app + ": no console errors", a.errs.slice(0, 2).join(" | "));
    await a.ctx.close();
  }

  /* Motion On: two copies at the same moment, one tilted (and one twisted); Chat has no scene since 3.0.38 */
  const PAPP = process.env.LIVING_APP || "gaming";
  const pose = async (prefs, tilt) => { const a = await open(b, PAPP, prefs); const s = await a.p.evaluate(t => { __steps(1000, 4000); window.__tilt = t; __steps(4017, 5200); return __snap(); }, tilt); await a.ctx.close(); return s; };
  const on0 = await pose({ motion: "full" }, { x: 0, y: 0, z: 0 }), on1 = await pose({ motion: "full" }, { x: .9, y: .5, z: 0 }), on2 = await pose({ motion: "full" }, { x: 0, y: 0, z: .9 });
  const FACE = [.38, .2, .62, .38];
  const dF = diff(on0, on1, FACE), dR = diff(on0, on1, ROOM), dT = diff(on0, on2, ROOM);
  ok(dR > dF && dR > 1, "Motion On: tilting moves the room more than the face (the focus)", "face " + dF.toFixed(2) + ", room " + dR.toFixed(2));
  ok(dT > 1, "Motion On: the twist turns the scene too (every direction)", "room " + dT.toFixed(2));
  const sy0 = await pose({ motion: "system" }, { x: 0, y: 0, z: 0 }), sy1 = await pose({ motion: "system" }, { x: .9, y: .5, z: .9 });
  ok(diff(sy0, sy1, ALL) < .05, "Motion System: the phone's movement moves nothing", diff(sy0, sy1, ALL).toFixed(3));

  /* Motion Off */
  const off = await open(b, PAPP, { motion: "reduce" });
  /* the page's one-time "after the first frame" waits (the Deck's and Aurora's start, 3.0.12) are not animation: let them
     run, then nothing may ask for another frame (an animation loop asks again every frame) */
  const so = await off.p.evaluate(() => { __steps(0, 200); __draw.lines = __draw.points = 0; MfxGL.redraw(); __steps(220, 600); return { lines: __draw.lines, points: __draw.points, asked: __rafQ.length }; });
  ok(so.lines === 0 && so.points === 0 && so.asked === 0, "Motion Off: the plain picture, centred and still (no effects, no frames)", JSON.stringify(so));
  await off.ctx.close();

  /* levels */
  const lv = {};
  for (const l of ["high", "mid", "low"]) { const a = await open(b, "parallel", { motion: "full", level: l }); lv[l] = await a.p.evaluate(() => { __steps(1000, 4200); __draw.lines = __draw.points = 0; __steps(4217, 4217); return __draw.lines + __draw.points; }); await a.ctx.close(); }
  ok(lv.high > lv.mid && lv.mid > 0 && lv.low === 0, "Level: High draws the most, Mid fewer fibres and particles, Low only the picture's own light", JSON.stringify(lv));

  /* the entrance */
  const e = await open(b, "nullcloud", { motion: "full" });
  const early = await e.p.evaluate(() => { __steps(1000, 1500); return __snap(); }), late = await e.p.evaluate(() => { __steps(1517, 4500); return __snap(); });
  ok(mean(early, TOP) < mean(late, TOP) * .6, "the entrance: the picture rises from the bottom (the top is dark at first)", mean(early, TOP).toFixed(1) + " -> " + mean(late, TOP).toFixed(1));
  await e.ctx.close();
  const e2 = await open(b, "nullcloud", { motion: "full" });
  const skip = await e2.p.evaluate(() => { __steps(1000, 1100); document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); __steps(1117, 1200); return __snap(); });
  ok(mean(skip, TOP) > mean(early, TOP) * 1.4, "a tap skips the entrance", mean(skip, TOP).toFixed(1));
  await e2.ctx.close();

  /* Chat: a still background (3.0.38): no WebGL scene, no field, its own CSS layer, no frame asked for it */
  const c1 = await open(b, "chat", { motion: "full" });
  const st = await c1.p.evaluate(() => ({ gl: !!window.MfxGL, canvas: !!document.getElementById("mfx-gl") || !!document.getElementById("mfx-field"), layer: !!document.getElementById("xbg"), pic: [...document.scripts].some((x) => /img\/bg\//.test(x.src)) }));
  ok(!st.gl && !st.canvas && st.layer && !st.pic, "Chat: a still background, nothing loaded or drawn for it", JSON.stringify(st));
  ok(!c1.errs.length, "chat: no console errors", c1.errs.slice(0, 2).join(" | "));
  await c1.ctx.close();

  /* the level control */
  const src = f => fs.readFileSync(path.join(ROOT, f), "utf8");
  ok(/MfxLevel\.html\(\)/.test(src("shared/web/meridian-fx.js")) && /MfxFamily\.html\(\)/.test(src("out/assets/www/chat.js")) && ["www_gaming", "www_parallel", "www_nullcloud"].every(a => /MfxFamily\.html\(\)/.test(src("out/assets/" + a + "/index.html"))) && /data-k="level"/.test(src("out/assets/hub/index.html")),
    "the Motion level control is in every app's settings and in Core's family settings");
  const g = await open(b, "gaming", { motion: "full", level: "high" });
  const set = await g.p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = MfxLevel.html(); document.body.appendChild(d); d.querySelector('[data-mfx-level="low"]').click(); return JSON.parse(localStorage.getItem("m-prefs")).level; });
  ok(set === "low", "one tap on Low saves it for the whole family (m-prefs.level)", set);
  await g.ctx.close();

  /* Core's page and the 3D menu */
  const k = await open(b, "core", { motion: "full" });
  const kr = await k.p.evaluate(() => { const inPage = !!document.querySelector("#corepage #mfx-gl"); MeridianCorePage.close(); let n = 0, t = 9000; for (let i = 0; i < 20; i++) n += __tick(t += 16.7); return { inPage, after: n + __rafQ.length }; });
  ok(kr.inPage && kr.after === 0, "Core's page: the picture lives inside the page, no frames once it closes", JSON.stringify(kr));
  await k.ctx.close();
  ok(src("shared/web/mfx-gl.js") === src("out/assets/hub/mfx-gl.js"), "Core's copy of mfx-gl.js is the kit file");
  ok(!/MFX_PHOTO/.test(src("out/assets/hub/hub.js")), "the 3D menu's own scene is unchanged (no picture in hub.js)");

  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
