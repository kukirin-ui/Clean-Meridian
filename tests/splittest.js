/* 3.0.32 CPU + GPU and GPU + CPU (apps/chat/web/chat.js meshNgl, meshSplit, meshOpts): the owner's layer count is used as
   typed, never a silent half; a count at or above the model's layers is called GPU, not a split; the two GPU + CPU modes
   keep every layer on the GPU and move the feed-forward or the attention weights to the CPU with -ot. */
const path = require("path"), { chromium } = require("playwright"); const { launchOpts } = require("./chrome.js");
const ROOT = path.join(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({})); const p = await b.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  const R = await p.evaluate(() => {
    const m = { id: "s", name: "x", file: "/x.gguf", meta: { layers: 28 } }, t = (o) => Object.assign({ backend: "hybrid", threads: 4, ctx: 4096, ctk: "f16" }, o);
    const one = (o) => ({ ngl: meshNgl(m, t(o)), split: meshSplit(m, t(o)), opts: meshOpts(t(o)) });
    return { h14: one({ ngl: 14 }), h40: one({ ngl: 40 }), h0: one({ ngl: NaN }), ffn: one({ backend: "gpu-ffn", ngl: 99 }), attn: one({ backend: "gpu-attn", ngl: 99, extra: "--mlock" }), gpu: one({ backend: "gpu", ngl: 99 }) };
  });
  ok(R.h14.ngl === 14 && /14 of 28 layers on the GPU, 14 on the CPU/.test(R.h14.split.text) && !R.h14.split.warn, "CPU + GPU -ngl 14: 14 of 28 on the GPU, as typed", R.h14.split.text);
  ok(R.h40.ngl === 28 && R.h40.split.warn && /not a split/.test(R.h40.split.text), "-ngl 40 on a 28-layer model: said plainly that it is all GPU, not quietly halved", R.h40.split.text);
  ok(R.h0.ngl === 14 && R.h0.split.warn && /No GPU layer count/.test(R.h0.split.text), "no number: half, and it says so");
  ok(/ -ot ffn_=CPU/.test(" " + R.ffn.opts) && R.ffn.ngl === 99 && /feed-forward on the CPU/.test(R.ffn.split.text), "GPU + CPU: every layer on the GPU, feed-forward on the CPU (-ot ffn_=CPU)", R.ffn.opts);
  ok(/-ot attn_=CPU --mlock$/.test(R.attn.opts) && /attention on the CPU/.test(R.attn.split.text), "the reverse: attention on the CPU (-ot attn_=CPU), the owner's extra flags last", R.attn.opts);
  ok(!/-ot/.test(R.gpu.opts) && !/-ot/.test(R.h14.opts), "GPU and the layer split never add -ot");
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close(); console.log(fails ? fails + " failed" : "all ok"); process.exit(fails ? 1 : 0);
})();
