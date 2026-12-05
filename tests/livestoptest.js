/* 3.0.33 the live test window: Stop kills the test and its children; a crash line (unknown architecture, segfault, device lost, out of memory) ends it at once. */
const path = require("path"), { chromium } = require("playwright"); const { launchOpts } = require("./chrome.js");
(async () => { const b = await chromium.launch(launchOpts({})); const p = await b.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.goto("file://" + path.join(__dirname, "../out/assets/www/index.html")); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const sent = []; let state = "RUNNING", outl = "";
    window.termuxRun = (sc) => { sent.push(sc); if (/setsid nohup/.test(sc)) return Promise.resolve({ ok: true, out: "STARTED" });
      if (/EXIT stopped/.test(sc) && /pkill/.test(sc)) { state = "EXIT stopped"; return Promise.resolve({ ok: true, out: "OK" }); }
      return Promise.resolve({ ok: true, out: state + "\n---LIVE\n---OUT\n" + outl + "---END" }); };
    MeridianLive.open({ title: "Speed test", model: "x" });
    const w1 = MeridianLive.run("sleep 999", { max: 450 });
    await new Promise((r) => setTimeout(r, 900));
    const btn = !!document.getElementById("lgstop"); document.getElementById("lgstop").click();
    const a = await w1;
    outl = "llama_model_load: error loading model: unknown model architecture: 'minicpm5moe'\n"; state = "RUNNING";
    const w2 = MeridianLive.run("x", { max: 450 }); const b2 = await w2;
    return { btn, a: { stopped: a.stopped, ok: a.ok }, b: { crashed: b2.crashed }, killSent: sent.some((s) => /pkill -x llama-bench/.test(s)) };
  });
  const ok = r.btn && r.a.stopped && r.b.crashed && r.killSent && !errs.length; console.log((ok ? "ok   " : "FAIL ") + "Stop ends a running test (and its llama-bench); a crash line ends it at once and is reported", JSON.stringify(r), errs.join(" | ")); await b.close(); process.exit(ok ? 0 : 1); })();
