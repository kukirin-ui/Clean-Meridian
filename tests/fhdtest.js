/* 2.5.0 A: the frame caps and the phone's own pixels up to FHD (1080 px on the short side).
   - the living backgrounds behind Chat, Gaming, Parallel and NullCloud (WebGL, shared/web/mfx-gl.js) draw at the phone's
     pixels up to FHD; their frame cap follows the Motion level (3.0.16): High 60 with every effect, Mid 60 with fewer
     effects, Low 30 with Mid's picture (never above the screen)
   - the 2D scenes (shared/web/meridian-fx.js), the Core screen grid and Core's one page (3.0.32, hub-graph.js) use the same pixel rule
   - every frame cap is 60 frames a second (30 on Motion level Low, the owner's choice), also on 90, 120 and 144 Hz
     screens (the pacing code, run on simulated frames)
   - nothing lowers this on its own (no automatic quality step)
   An FHD phone (360 x 800 at 3x) and a QHD phone (412 x 915 at 3.5x).   node tests/fhdtest.js   (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const rd = p => fs.readFileSync(path.join(ROOT, p), "utf8");

// the frame pacing, taken from the files themselves and run on simulated screens
for (const f of ["shared/web/meridian-fx.js"]) {   /* 3.0.32 core.js no longer draws (the one page does) */
  const src = rd(f);
  const m = src.match(/if \(!last\) loop\.due = 0;[^\n]*\n\s*(if \(loop\.due && now < loop\.due - 4\) \{ raf = requestAnimationFrame\(loop\); return; \})\n\s*(loop\.due = [^\n]*;)/);
  if (!m) { ok(false, f + ": 60 fps pacing found"); continue; }
  for (const fps of [60, 30]) {
  const rates = [60, 90, 120, 144].map(hz => {
    let last = 0, drawn = 0, raf = 0;
    const requestAnimationFrame = () => 0;
    const loop = new Function("requestAnimationFrame", "state", "fps", "return function loop(now) { var last = state.last, raf; if (!last) loop.due = 0; " + m[1] + " " + m[2] + " state.last = now; state.drawn++; };")(requestAnimationFrame, { get last() { return last; }, set last(v) { last = v; }, get drawn() { return drawn; }, set drawn(v) { drawn = v; } }, fps);
    for (let i = 0; i < hz * 10; i++) loop(i * 1000 / hz + (i % 7 - 3) * 0.4);
    return Math.round(drawn / 10);
  });
  ok(rates.every(r => r >= fps - 1 && r <= fps + 1), f + ": " + fps + " frames a second on 60, 90, 120 and 144 Hz screens", rates.join(" / "));
  }
  ok(/var fps = (lowLevel\(\)|levelNow\(\) === 'low') \? 30 : 60;/.test(src), f + ": the rate follows the Motion level (Low 30, else 60)");
}
const all = ["out/assets/www/index.html", "out/assets/www/chat.js", "out/assets/www_gaming/index.html", "out/assets/www_parallel/index.html", "out/assets/www_nullcloud/index.html", "out/assets/hub/hub.js", "out/assets/hub/core.js", "shared/web/mfx-gl.js", "shared/web/meridian-fx.js"];
ok(!all.some(f => /dt < 1 \/ 31|devicePixelRatio \|\| 1, (1\.5|1\.75|2)\)|dpr \* \.5/.test(rd(f))), "no lower pixel cap left in the pages, the menu or the kit");
ok(!all.some(f => /autoQuality|lowPower|thermalScale|heatScale|setLowQ/.test(rd(f))), "nothing lowers quality on its own");
{ /* the living backgrounds: the level's cap (High 60, Mid 60, Low 30), never more than the screen */
  const src = rd("shared/web/mfx-gl.js");
  const m = src.match(/if \(!last\) loop\.due = 0;[^\n]*\n\s*(if \(loop\.due && now < loop\.due - 2\) \{ raf = requestAnimationFrame\(loop\); return; \})\n\s*(loop\.due = [^\n]*;)/);
  ok(!!m && /var LVL = \{ low: 1, mid: 1, high: 2 \}, FPS = \{ low: 30, mid: 60, high: 60 \};/.test(src), "shared/web/mfx-gl.js: the frame cap by level found (High 60 every effect, Mid 60, Low 30 with Mid's picture)");
  if (m) for (const fps of [60, 30]) {
    const rates = [60, 90, 120, 144].map(hz => {
      const st = { last: 0, drawn: 0 };
      const loop = new Function("requestAnimationFrame", "st", "fps", "return function loop(now) { var last = st.last, raf; if (!last) loop.due = 0; " + m[1] + " " + m[2] + " st.last = now; st.drawn++; };")(() => 0, st, fps);
      for (let i = 0; i < hz * 10; i++) loop(i * 1000 / hz + (i % 7 - 3) * 0.4);
      return Math.round(st.drawn / 10);
    });
    ok(rates.every((r, i) => Math.abs(r - Math.min(fps, [60, 90, 120, 144][i])) <= 3), "shared/web/mfx-gl.js: cap " + fps + " on 60, 90, 120 and 144 Hz screens", rates.join(" / "));
  }
  ok(/dpr = Math\.min\(W\.devicePixelRatio \|\| 1, 1080 \/ Math\.max\(1, Math\.min\(w, h\)\)\)/.test(src) && /rs = target\(cw, ch\)/.test(src), "the living backgrounds render at the phone's full pixels up to FHD (no lower render scale)");
}

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }))   /* counts the living background's frames */;
  const errs = [];
  for (const [label, vw, vh, dpr, want] of [["FHD", 360, 800, 3, [1080, 2400]], ["QHD", 412, 915, 3.5, [1080, 2399]]]) {
    for (const app of ["www", "www_gaming", "www_parallel", "www_nullcloud"]) {
      const ctx = await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dpr, reducedMotion: "reduce" });
      const p = await ctx.newPage();
      p.on("pageerror", e => errs.push(app + " pageerror: " + e.message));
      await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
      await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"), { timeout: 60000 }); await p.waitForTimeout(1200);
      const r = await p.evaluate(() => { const c = document.getElementById("mfx-gl") || document.querySelector("canvas"); return c ? [c.width, c.height, c.id] : null; });
      ok(r && Math.abs(r[0] - want[0]) <= 1 && Math.abs(r[1] - want[1]) <= 2, label + " " + app + ": the scene draws at " + want.join(" x "), r ? r.join(" x ") : "no canvas");
      await ctx.close();
    }
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dpr, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    p.on("pageerror", e => errs.push("hub pageerror: " + e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html"), { timeout: 60000 }); await p.waitForTimeout(1500);
    const h = await p.evaluate(() => { const c = document.querySelector("canvas"); return c ? [c.width, c.height] : null; });
    ok(h && Math.abs(h[0] - want[0]) <= 1, label + " Core's one page (the hole): draws at the phone's pixels up to FHD", h ? h.join(" x ") : "no canvas");
    await ctx.close();
  }
  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
