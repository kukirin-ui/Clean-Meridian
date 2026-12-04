/* 2.5.0 H: the 3D menu draws at most 60 frames a second (it had no cap: 120 on a 120 Hz screen),
   and the self-test shows the measured frame rate and pixels.   node tests/hubpacetest.js */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const src = fs.readFileSync(path.join(ROOT, "apps/core/web/hub.js"), "utf8");
ok(src === fs.readFileSync(path.join(ROOT, "out/assets/hub/hub.js"), "utf8"), "Core's copy of hub.js is the kit file");
const m = src.match(/if \(!lastNow\) frameLoop\.due = 0;[^\n]*\n\s*(if \(frameLoop\.due && now < frameLoop\.due - 4\) \{ requestAnimationFrame\(frameLoop\); return; \})\n\s*(frameLoop\.due = [^\n]*;)/);
ok(!!m, "60 fps pacing found in the 3D menu");
if (m) {
  for (const fps of [60, 30]) {   /* 3.0.16: 60 on Motion level High and Mid, 30 on Low */
    const rates = [60, 90, 120, 144].map(hz => {
      const st = { lastNow: 0, drawn: 0 };
      const f = new Function("requestAnimationFrame", "st", "fps", "return function frameLoop(now) { var lastNow = st.lastNow; if (!lastNow) frameLoop.due = 0; " + m[1] + " " + m[2] + " st.lastNow = now; st.drawn++; };")(() => 0, st, fps);
      for (let i = 0; i < hz * 10; i++) f(i * 1000 / hz + (i % 7 - 3) * 0.4);
      return Math.round(st.drawn / 10);
    });
    ok(rates.every(r => r >= fps - 1 && r <= fps + 1), fps + " frames a second on 60, 90, 120 and 144 Hz screens", rates.join(" / "));
  }
  ok(/var fps = lowLevel\(\) \? 30 : 60;/.test(src), "the 3D menu's rate follows the Motion level (Low 30, else 60)");
}
(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  /* scale 1: in software GL (the CI runner) three times the pixels kept the page from loading; this check reads the
     self-test's row (frames a second at W x H), fhdtest checks the FHD sizes */
  const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", c => { if (c.type() === "error") errs.push(c.text()); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html"), { timeout: 60000 }); await p.waitForTimeout(4500);
  const row = await p.evaluate(() => new Promise(res => {
    const st = document.getElementById("st"); if (!st) return res(null);
    document.getElementById("strun").click(); setTimeout(() => res(st.innerText), 300);
  }));
  ok(row && /Core page frames/.test(row) && /a second at \d+ x \d+ px/.test(row), "self-test shows the one page's measured frame rate and pixels", row && row.split("\n").filter(l => /a second|frames/.test(l)).join(" "));
  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close(); process.exit(fails ? 1 : 0);
})();
