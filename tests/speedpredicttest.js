/* 3.0.00: speed predicted before loading (apps/chat/web/speed-predict.js, Magnitude's estimate: bytes per written token over
   the phone's measured streaming speed). A dense model measured at 10 t/s on the GPU sets the figure; a smaller dense model
   is predicted by its size, a MoE by its active experts only (expert_count / expert_used_count, or a 35B-A3B name); a model
   with its own measurement shows that; a backend nothing was measured on predicts nothing; the Phone page shows
   "predicted" so a guess never reads as a measurement.
   node tests/speedpredicttest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 } }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  const gpu = { backend: "gpu", ngl: "99" };
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "off", mesh: { on: true, loaded: "", models: [
    Object.assign(model("d4", "Dense-4B", 4, { file: "/m/Dense-4B-Q4_K_M.gguf", bytes: 2.7e9, tune: gpu }), { meta: { layers: 32, nEmb: 2560 }, benchRuns: [{ tg: 10, pp: 80, mode: "gpu", at: 1 }] }),
    Object.assign(model("d1", "Small-0.8B", 0.8, { file: "/m/Small-0.8B-Q4_K_M.gguf", bytes: 0.54e9, tune: gpu }), { meta: { layers: 24, nEmb: 1024 } }),
    Object.assign(model("moe", "Moe-30B", 30.5, { file: "/m/Moe-30B-Q4_K_M.gguf", bytes: 18e9, tune: gpu }), { meta: { layers: 48, nEmb: 2048, ffn: 6144, expFfn: 768, experts: 128, expertsUsed: 8, sizeLabel: "30.5B" } }),
    model("nm", "Big-35B-A3B", 35, { file: "/m/Big-35B-A3B-Q4_K_M.gguf", bytes: 21e9, tune: gpu }),
    Object.assign(model("c1", "Cpu-Only-4B", 4, { file: "/m/Cpu-Only-4B-Q4_K_M.gguf", bytes: 2.7e9, tune: { backend: "cpu", ngl: "0" } }), { meta: { layers: 32, nEmb: 2560 } })] } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  const R = await p.evaluate(() => { const S = MeridianSpeed, g = (id) => S.predict(X.mesh.models.find((m) => m.id === id)); return { d4: g("d4"), d1: g("d1"), moe: g("moe"), nm: g("nm"), c1: g("c1") }; });
  ok(R.d4 && R.d4.measured && R.d4.tg === 10, "a model with its own speed test shows that, marked measured", JSON.stringify(R.d4));
  ok(R.d1 && !R.d1.measured && Math.abs(R.d1.tg - 50) < 1 && /Dense-4B/.test(R.d1.basis) && R.d1.backend === "GPU", "a 0.54 GB dense model: 10 t/s x 2.7 / 0.54 = 50 t/s predicted, naming what it is based on", JSON.stringify(R.d1));
  ok(R.moe && R.moe.tg > 12 && R.moe.tg < 16, "an 18 GB MoE reading 8 of 128 experts is predicted near 14 t/s, not 1.5 (its size alone)", R.moe && R.moe.tg.toFixed(2));
  ok(R.nm && Math.abs(R.nm.tg - 10 * 2.7 / (21 * 3 / 35)) < 0.3, "a 35B-A3B name without file numbers: 3 of 35 billion read per token", R.nm && R.nm.tg.toFixed(2));
  ok(R.c1 === null, "nothing measured on the CPU: no CPU prediction (never a made-up number)");
  const row = await p.evaluate(() => { drawerOpen = false; if (window.PhonePage && PhonePage.section) PhonePage.section("models"); xsheet = "phone"; paint(); return Array.from(document.querySelectorAll(".tw-m .tw-l span")).map((x) => x.textContent).join(" | "); });
  ok(/≈50\.0 tok\/s predicted \(GPU\)/.test(row) && /10\.0 tok\/s/.test(row), "the Phone page shows the measured speed and, for the others, \"predicted\"", row.slice(0, 300));
  const F = await p.evaluate(() => { const m = X.mesh.models.find((x) => x.id === "moe"), d = X.mesh.models.find((x) => x.id === "d4");
    const a = fitEstimate(m, 4096, "f16"), dn = fitEstimate(d, 4096, "f16"); const keep = m.tune; m.tune = Object.assign({}, keep, { mmap: "off" }); const off = fitEstimate(m, 4096, "f16"); m.tune = keep;
    return { need: a.need / 1e9, stream: a.stream / 1e9, dense: dn.stream, off: off.stream }; });
  ok(F.stream > 4 && F.stream < 7 && F.need > 18, "an 18 GB MoE: about 6-7 GB in RAM when its experts stream from storage (shared weights, 4x the active experts, the cache)", JSON.stringify(F));
  ok(F.dense === 0 && F.off === 0, "no streaming figure for a dense model, or with mmap off");
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close(); console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
