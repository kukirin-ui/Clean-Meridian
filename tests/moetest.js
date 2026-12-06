/* 3.0.32 MoE models and the Master (apps/chat/web/moe.js): what the GGUF says (experts, active parameters, the experts'
   share of the file); RAM, RAM Plus and storage read apart; the 50 GB tier only with the memory and storage for it, else
   20 GB; the fit counts only what must stay in real RAM (never RAM Plus); the Master answers while active and the model on
   line 1 answers when it is not (said once in the family status); Auto-tweak tests where the experts go. */
const path = require("path"), { chromium } = require("playwright"); const { launchOpts } = require("./chrome.js");
const ROOT = path.join(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({})); const p = await b.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const R = await p.evaluate(() => {
    const M = MeridianMoE;
    /* a Qwen3-30B-A3B-like file: 48 layers, 128 experts, 8 used, 2048 wide, expert FFN 768; 17 GB at Q4 */
    const moe = { id: "moe1", on: true, name: "Qwen3-30B-A3B-Q4_K_M", file: "/x/q30.gguf", bytes: 17.3e9, meta: { layers: 48, experts: 128, expertsUsed: 8, nEmb: 2048, expFfn: 768, nHead: 32, nKv: 4, kDim: 128, vDim: 128, sizeLabel: "30B" } };
    const big = Object.assign({}, moe, { id: "moe2", name: "big-moe", bytes: 32e9 });
    const dense = { id: "d1", on: true, name: "Qwen3.5-4B-Q4_K_M", file: "/x/q4.gguf", bytes: 2.6e9, meta: { layers: 36, nEmb: 2560 } };
    const i = M.info(moe), none = M.info(dense);
    const pr = M.parse("MEM|11800000|5200000|12582912|9000000\nDISK|80000000");
    const small = M.parse("MEM|7800000|3000000|4194304|4000000\nDISK|30000000");
    const t1 = M.tier(pr), t2 = M.tier(small);
    const f1 = M.fit(moe, pr), f2 = M.fit(big, small), f3 = M.fit(big, pr);
    X.mesh.models = [dense, moe]; X.mesh.on = true; X.mesh.lock = ""; X.moe = { probe: pr };
    const ps = pipeState(); ps.fixer = "d1"; ps.master = "moe1";
    const r1 = meshRoute("hello", false, false, 0);
    moe.missing = true; const said = []; const sv = MeridianWatch.say; MeridianWatch.say = (w, l) => said.push(w);
    const r2 = meshRoute("hello", false, false, 0); meshRoute("again", false, false, 0);
    MeridianWatch.say = sv; moe.missing = false;
    MeridianMoE.failed("moe1"); const r3 = meshRoute("hello", false, false, 0);
    ps.master = ""; const r4 = meshRoute("hello", false, false, 0);
    const d = MeridianAutoTune.parseDetect("CPU|0|1800000|1800000\nCPU|1|3000000|3000000\nDEV|Vulkan0: Samsung Xclipse 960");
    const mo = MeridianAutoTune.more(moe, d, { tag: "gpu4", s: { backend: "gpu", threads: 2, cpumask: "0x2" } }).map((t) => MeridianAutoTune.args(moe, t.s));
    return { i, none, t1, t2, f1, f2, f3, r1: r1 && r1.m.id + " " + r1.why, r2: r2 && r2.m.id + " " + r2.why, r3: r3 && r3.m.id, r4: r4 && r4.why, said, mo, plus: pr.plusMB, ram: pr.ramMB };
  });
  ok(R.i && R.i.experts === 128 && R.i.used === 8 && R.i.activeB > 2 && R.i.activeB < 5 && R.i.expertGB > 14 && R.R !== null && !R.none, "from the file: 128 experts, 8 per token, about 3B active, most of the file is experts; a dense model is not MoE", JSON.stringify(R.i));
  ok(R.ram === 11523 && R.plus === 12288, "real RAM and RAM Plus are read apart", R.ram + " / " + R.plus);
  ok(R.t1 === 50 && R.t2 === 20, "the 50 GB tier with 11 GB RAM and 60 GB free; the 20 GB tier otherwise");
  ok(R.f1.ok && /in real RAM/.test(R.f1.why) && R.f1.needMB < 6144, "a 17 GB MoE fits: only attention, shared weights and the KV cache stay in real RAM", R.f1.why);
  ok(!R.f2.ok && /over the 20 GB MoE tier/.test(R.f2.why) && R.f3.ok, "a 32 GB file is over the 20 GB tier, and fits the 50 GB one", R.f2.why);
  ok(R.r1 === "moe1 Master", "the Master answers while it is active", R.r1);
  ok(R.r2 === "d1 line 1 · Master is off" && R.said.length === 1 && /Master is off/.test(R.said[0]) && /line 1 answers/.test(R.said[0]), "its file missing: the model on line 1 answers, and the status says so once", R.r2 + " | " + R.said.join(" / "));
  ok(R.r3 === "d1", "after a failed start the Master rests 10 minutes; line 1 answers");
  ok(R.r4 !== "Master" && R.r4 !== "line 1 · Master is off", "no Master picked: routing as before", R.r4);
  ok(R.mo.some((a) => /--n-cpu-moe 48/.test(a)) && R.mo.some((a) => /--n-cpu-moe 24/.test(a)) && R.mo.some((a) => /-mmp 0/.test(a)), "Auto-tweak tests where the experts go: layers on the CPU, held in memory", R.mo.filter((a) => /moe|mmp/.test(a)).join(" ; "));
  /* the card in Tweaks › Pipeline */
  const C = await p.evaluate(async () => { X.tweaksSec = "pipe"; X.pipeSeg = "moe"; drawerOpen = false; xsheet = "phone"; pipeState().master = "moe1"; paint(); await new Promise((r) => setTimeout(r, 200));
    const c = document.getElementById("moecard"); return { has: !!c, t: c ? c.textContent : "", opts: c ? c.querySelectorAll("#moemaster option").length : 0 }; });
  ok(C.has && /RAM Plus/.test(C.t) && /never a model's RAM/.test(C.t) && /MoE tier/.test(C.t) && /Master off: Qwen3-30B-A3B-Q4_K_M did not start a few minutes ago\. The model on line 1 answers/.test(C.t) && C.opts === 2, "Pipeline shows the Master card: RAM, RAM Plus and storage apart, the tier, the fit, who answers", C.t.slice(-260));
  const lm = await p.evaluate(() => ({ moe: /-lm mmap/.test(meshScript({ id: "q", name: "MiniCPM5-15B-A2.5B", file: "/x/m.gguf", bytes: 9.1e9, meta: { layers: 32, experts: 64, expertsUsed: 6 } })), dense: /-lm mmap/.test(meshScript({ id: "d", name: "Qwen3.5-4B", file: "/x/d.gguf", bytes: 2.6e9, meta: { layers: 36 } })) }));
  ok(lm.moe && !lm.dense, "a MoE model maps its file (-lm mmap): llama.cpp 1.1.x on Android otherwise reads it all into RAM", JSON.stringify(lm));
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
