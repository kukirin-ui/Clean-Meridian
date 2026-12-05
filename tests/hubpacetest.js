/* 2.5.0 H, 3.0.32: hub.js no longer draws (Core's one page does), and the self-test shows the page's measured frame
   rate and pixels.   node tests/hubpacetest.js */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const src = fs.readFileSync(path.join(ROOT, "apps/core/web/hub.js"), "utf8");
ok(src === fs.readFileSync(path.join(ROOT, "out/assets/hub/hub.js"), "utf8"), "Core's copy of hub.js is the kit file");
/* 3.0.32 the four-portal menu is gone: hub.js draws nothing; the one page draws at 30 (Low 20), checked in onepagetest */
ok(!/getContext\(|requestAnimationFrame\(/.test(src), "hub.js no longer draws (no second WebGL context, no frame loop)");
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
