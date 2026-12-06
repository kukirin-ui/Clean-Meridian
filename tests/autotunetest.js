/* 3.0.00: Tweaks › Build › Auto-tweak (apps/chat/web/autotune.js + soc-presets.js). The scripts it writes run in a real
   shell against stand-ins: getprop, llama-server (--version, --list-devices), vulkaninfo and a llama-bench that answers
   in -o jsonl with speeds from a simple model of the phone (big cores fast, little cores drag, GPU as the test says, SME2
   off slower); /sys and /proc come from a scratch folder (MSYS, MPROC).
   1. The preset table: every value names a listed source or a rule. 2. Published setups on this build.
   3. S26: one job per test, each result painted as it finishes, real sizes (-p 512 -n 64), placements then the grid then
      a 3-run confirm; the published setup is only a candidate; the winner is applied to the model picked, not the first.
   4. A GPU that fails shows its error text. 5. Nothing faster: settings kept. 6. Throttling after the start is marked;
   clocks are only read. 7. Stop. 8. The card: model picker, both buttons, the live table.
   node tests/autotunetest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const BENCH = `#!/usr/bin/env node
const a = process.argv.slice(2), g = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
if (a.includes("--list-devices")) process.exit(0);
const P = JSON.parse(process.env.PHONE || "{}"), t = Number(g("-t", 4)), ngl = Number(g("-ngl", 0)), mask = g("-C", "0x0"), ub = Number(g("-ub", 512)), fa = g("-fa", "auto"), ctk = g("-ctk", "f16"), r = Number(g("-r", 5));
require("fs").appendFileSync(process.env.HOME + "/bench.log", a.join(" ") + "\\n");
const big = P.big || [], n = P.cores || 8; let ids = [];
if (mask !== "0x0") { const v = parseInt(mask, 16); for (let i = 0; i < 16; i++) if (v & (1 << i)) ids.push(i); } else for (let i = n - 1; i >= 0; i--) ids.push(i);
const used = ids.slice(0, t).concat(t > ids.length ? Array(t - ids.length).fill(-1) : []);
let tg = used.reduce((s, c) => s + (big.includes(c) ? 3 : 0.5), 0); if (used.some((c) => !big.includes(c))) tg *= 0.6;
let pp = tg * 10;
if (process.env.GGML_KLEIDIAI_SME === "0") { tg *= 0.8; pp *= 0.7; }
if (P.hotAt && t >= P.hotAt) try { require("fs").writeFileSync(process.env.MSYS + "/devices/system/cpu/cpu" + P.hotCpu + "/cpufreq/scaling_max_freq", "1000000\\n"); } catch (e) { }
if (ngl > 0) { if (!P.gpuTg) { console.error("ggml_vulkan: error: device lost (VK_ERROR_DEVICE_LOST)"); process.exit(1); } tg = P.gpuTg * (ngl >= 99 ? 1 : 0.9); pp = P.gpuPp * (ngl >= 99 ? 1 : 1.1); }
if (fa === "1" || fa === "on") tg *= 1.05; if (ub === 256) pp *= 1.03;
const row = (np, ng, ts) => JSON.stringify({ build_number: 11000, n_threads: t, cpu_mask: mask, n_gpu_layers: ngl, n_ubatch: ub, flash_attn: fa === "1" || fa === "on" ? 1 : fa === "0" || fa === "off" ? 0 : -1, type_k: ctk, n_prompt: np, n_gen: ng, avg_ts: ts, reps: r });
const depths = String(g("-d", "0")).split(",").map(Number), faOn = fa === "1" || fa === "on";
for (const d of depths) { const slow = d > 0 && ngl > 0 && P.faDeep && faOn ? 0.1 : 1, tgd = d > 0 && ngl > 0 && P.faDeep && !faOn ? 0.76 : 1;
  const rw = (np, ng, ts) => { const o = JSON.parse(row(np, ng, ts)); o.n_depth = d; return JSON.stringify(o); };
  console.log(rw(Number(g("-p", 512)), 0, pp * slow)); console.log(rw(0, Number(g("-n", 128)), tg * tgd)); }
`;
/* one phone: props, cores ({id: maxKHz}), GPU devices, a throttled big core or not */
function phone(T, o) {
  const bin = path.join(T, "bin"), sys = path.join(T, "sys"), proc = path.join(T, "proc");
  [bin, proc, path.join(T, ".meridian")].forEach((d) => fs.mkdirSync(d, { recursive: true }));
  const w = (n, s) => { fs.writeFileSync(path.join(bin, n), s.charAt(0) === "#" ? s : "#!/bin/sh\n" + s + "\n"); fs.chmodSync(path.join(bin, n), 0o755); };
  w("getprop", 'case "$1" in ro.soc.model) echo "' + (o.soc || "") + '";; ro.soc.manufacturer) echo "' + (o.maker || "") + '";; ro.hardware) echo "' + (o.hw || "") + '";; ro.board.platform) echo "' + (o.plat || "") + '";; ro.product.model) echo "' + (o.model || "") + '";; esac');
  w("llama-server", 'case "$*" in *--version*) echo "version: ' + (o.build || 11000) + ' (abc123)";; *--list-devices*) echo "Available devices:"; ' + (o.devs || []).map((d) => 'echo "  ' + d + '"').join("; ") + ' ;; esac; true');
  w("llama-bench", BENCH);
  w("vulkaninfo", o.gpu ? 'echo "	deviceName         = ' + o.gpu + '"' : "exit 1");
  w("timeout", 'shift; "$@"'); ["pkill", "termux-wake-lock", "termux-wake-unlock"].forEach((n) => w(n, "true"));
  Object.keys(o.cpus).forEach((id) => {
    const d = path.join(sys, "devices/system/cpu/cpu" + id + "/cpufreq"); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, "cpuinfo_max_freq"), String(o.cpus[id]) + "\n");
    fs.writeFileSync(path.join(d, "scaling_max_freq"), String(o.hotCpu == id ? Math.round(o.cpus[id] * 0.8) : o.cpus[id]) + "\n");
    fs.writeFileSync(path.join(d, "scaling_cur_freq"), String(Math.round(o.cpus[id] * 0.9)) + "\n");
  });
  if (o.gpu) { fs.mkdirSync(path.join(sys, "kernel/gpu"), { recursive: true }); fs.writeFileSync(path.join(sys, "kernel/gpu/gpu_clock"), "612\n"); fs.writeFileSync(path.join(sys, "kernel/gpu/gpu_busy"), "41\n"); }
  const z = path.join(sys, "class/thermal/thermal_zone0"); fs.mkdirSync(z, { recursive: true });
  fs.writeFileSync(path.join(z, "type"), "cpu-1-0-0\n"); fs.writeFileSync(path.join(z, "temp"), String((o.tempC || 35) * 1000) + "\n");
  fs.writeFileSync(path.join(proc, "cpuinfo"), Object.keys(o.cpus).map((id) => "processor\t: " + id + "\nCPU part\t: 0xd8" + (id % 3) + "\n").join("\n") + "Features\t: fp asimd dotprod i8mm sve2 sme2\n");
  fs.writeFileSync(path.join(proc, "meminfo"), "MemTotal: 11800000 kB\nMemAvailable: " + (o.availKb || 6000000) + " kB\n");
  return { PATH: bin + ":" + process.env.PATH, HOME: T, MSYS: sys, MPROC: proc, PHONE: JSON.stringify(o.bench || {}) };
}
function sh(script, env) { try { return execFileSync("sh", ["-c", script], { env: Object.assign({}, process.env, env), timeout: 120000 }).toString(); } catch (e) { return String(e.stdout || "") + "\nEXIT " + e.status; } }

(async () => {
  const MD = fs.mkdtempSync(path.join(os.tmpdir(), "atune-models-")), f = path.join(MD, "Qwen3.5-4B-Q4_K_M.gguf");
  fs.writeFileSync(f, "GGUF....blk.0.attn_q.weight");
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  const f2 = path.join(MD, "Qwen3.5-0.8B-Q4_K_M.gguf"); fs.writeFileSync(f2, "GGUF....blk.0.attn_q.weight");
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "auto", mesh: { on: true, models: [model("a1", "Qwen3.5-4B", 4, { file: f, bytes: 2.7e9, tune: { backend: "cpu", threads: "8", ctx: "8192", ctk: "q8_0" } }), model("a2", "Qwen3.5-0.8B", 0.8, { file: f2, bytes: 5.3e8, tune: { backend: "cpu", threads: "8", ctx: "8192" } })], loaded: "" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  let ENV = null;
  await p.exposeFunction("__sh", (s) => sh(s, ENV));
  await p.evaluate(() => { window.termuxRun = function (s) { return window.__sh(s).then(function (o) { return { ok: true, out: o }; }); }; window.jobGiveUp = function () { }; if (window.MeridianLive) MeridianLive.POLL = 120; });
  const run = async (full, id) => p.evaluate((a) => new Promise((res) => {
    const m = X.mesh.models.find((x) => x.id === (a.id || "a1")); let jobs = 0, seen = [];
    const tr = window.termuxRun; window.termuxRun = function (s) { jobs++; return tr(s); };
    MeridianAutoTune.start(m, a.full, function () { const s = MeridianAutoTune.state(); seen.push(s.tests.filter((t) => t.r).length); });
    const t = setInterval(() => { const s = MeridianAutoTune.state(); if (!s.run) { clearInterval(t); window.termuxRun = tr;
      res({ msg: s.msg, tune: Object.assign({}, m.tune), other: Object.assign({}, X.mesh.models.find((x) => x.id !== m.id).tune), preset: s.preset && s.preset.id, jobs, seen,
        tests: s.tests.map((x) => ({ tag: x.tag, stage: x.stage, label: x.label, s: x.s, r: x.r })), best: s.best && s.best.tag, undo: !!X.autotune.undo[m.id] }); } }, 100);
  }), { full, id });

  /* 1. the table */
  const T1 = await p.evaluate(() => {
    const S = SOC_PRESETS, bad = [], need = ["exynos2600", "exynos2500", "exynos2400", "sd8elite", "sd8gen3", "sd8gen2", "sd778", "sd7s3", "d9300", "d9400"];
    S.list.forEach((x) => Object.keys(x).forEach((k) => {
      const chk = (v, kk) => { if (Array.isArray(v)) { const h = String(v[1] || ""); if (!(h.indexOf("rule:") === 0 || (h.indexOf("src:") === 0 && S.sources[h.slice(4)]))) bad.push(x.id + "." + kk); } };
      if (k === "cpu" || k === "env") Object.keys(x[k]).forEach((kk) => chk(x[k][kk], k + "." + kk)); else chk(x[k], k);
    }));
    const ids = S.list.map((x) => x.id), hit = (h) => (S.list.find((x) => x.match.test(h)) || {}).id;
    return { missing: need.filter((n) => ids.indexOf(n) < 0), bad, https: Object.keys(S.sources).every((k) => /^https:\/\//.test(S.sources[k])),
      m: [hit("s5e9945 exynos | samsung xclipse 940"), hit("sm8750 qcom | adreno (tm) 830"), hit("sm7325 qcom |"), hit("mt6991 |"), hit("| samsung xclipse 960"), hit("s5e9955 |")].join(",") };
  });
  ok(!T1.missing.length, "the preset table covers Exynos 2600/2500/2400, Snapdragon 8 Elite/8 Gen 3/8 Gen 2/778G+/7s Gen 3, Dimensity 9300/9400", T1.missing.join());
  ok(!T1.bad.length && T1.https, "every preset value names a listed https source or a stated rule (nothing invented)", T1.bad.join());
  ok(T1.m === "exynos2400,sd8elite,sd778,d9400,exynos2600,exynos2500", "SoCs are found by ro.soc.model / ro.hardware or the GPU name", T1.m);

  /* 2. presets on this build */
  const T2 = await p.evaluate(() => {
    const A = MeridianAutoTune, L = SOC_PRESETS.list, g = (id) => L.find((x) => x.id === id);
    const e1 = A.resolve(g("sd8elite"), { devs: ["GPUOpenCL: QUALCOMM Adreno(TM) 830"], hasOcl: true, hasGpu: true }).set;
    const e2 = A.resolve(g("sd8elite"), { devs: ["CPU: aarch64"], hasOcl: false, hasGpu: false }).set;
    const x1 = A.resolve(g("exynos2400"), { devs: ["Vulkan0: Samsung Xclipse 940"], hasGpu: true, build: 10500 }).set;
    const x2 = A.resolve(g("exynos2400"), { devs: ["Vulkan0: Samsung Xclipse 940"], hasGpu: true, build: 11000 }).set;
    return { e1, e2, x1, x2, anyLower: L.some((x) => { const s = A.resolve(x, { devs: [], hasGpu: true, hasOcl: true }).set; return s.ctk && s.ctk !== "f16"; }) };
  });
  ok(T2.e1.backend === "gpu" && T2.e1.ngl === "99" && T2.e1.threads === "4" && T2.e1.cores === "0-3" && T2.e1.ctk === "f16" && T2.e1.fa === "off", "8 Elite with OpenCL: all layers on the GPU, 4 threads on cores 0-3 (its -C 0xf), f16 KV, FA off", JSON.stringify(T2.e1));
  ok(T2.e2.backend === "cpu" && T2.e2.threads === "6" && T2.e2.cores === "0-5" && !T2.e2.fa, "8 Elite without OpenCL in the build: the CPU values (6 threads on cores 0-5)", JSON.stringify(T2.e2));
  ok(T2.x1.ub === "64" && !T2.x2.ub, "Xclipse 940: ubatch 64 only on builds before the fix (b10829)", JSON.stringify([T2.x1, T2.x2]));
  ok(!T2.anyLower, "no preset lowers the KV cache below f16");

  /* 3. the S26: 1 prime + 3 mid + 6 little, Xclipse 960; the GPU is fast here; Auto-tweak run on the 0.8B (picked) */
  const S26 = { maker: "Samsung", hw: "s5e9965", model: "SM-S942B", gpu: "Samsung Xclipse 960", devs: ["Vulkan0: Samsung Xclipse 960 (11000 MiB, 9000 MiB free)"],
    cpus: { 0: 2750000, 1: 2750000, 2: 2750000, 3: 2750000, 4: 2750000, 5: 2750000, 6: 3250000, 7: 3250000, 8: 3250000, 9: 3800000 } };
  ENV = phone(fs.mkdtempSync(path.join(os.tmpdir(), "atune-s26-")), Object.assign({}, S26, { bench: { big: [6, 7, 8, 9], cores: 10, gpuTg: 30, gpuPp: 600 } }));
  await p.evaluate(() => { X.autotune = { pick: "a2", choose: false }; });   /* these checks: the fastest applied by itself */
  const R3 = await run(false, "a2");
  const log3 = fs.readFileSync(path.join(ENV.HOME, "bench.log"), "utf8").trim().split("\n");
  const A3 = R3.tests.filter((t) => t.stage === "A"), B3 = R3.tests.filter((t) => t.stage === "B"), C3 = R3.tests.filter((t) => t.stage === "C");
  ok(R3.preset === "exynos2600" && A3.some((t) => t.tag === "pub") && A3.some((t) => t.tag === "now") && A3.some((t) => /^cpu/.test(t.tag)) && A3.some((t) => t.tag === "gpu4") && A3.some((t) => t.tag === "hyb"),
    "S26: step 1 tests your settings, the published S26 setup, CPU core groups, GPU and CPU+GPU", A3.map((t) => t.tag).join(","));
  ok(A3.some((t) => t.s.cpumask === "0x3C0") && A3.some((t) => t.s.cpumask === "0x1C0" && t.tag !== "pub"), "core groups come from this phone's clusters (prime+mid 0x3C0, mid only 0x1C0)", A3.map((t) => t.s.cpumask).join(","));
  ok(R3.jobs >= R3.tests.length + 1 && log3.length === R3.tests.length, "one job per test (" + R3.tests.length + " tests, " + R3.jobs + " jobs)");
  ok(R3.seen.some((n, i) => i > 0 && n > R3.seen[i - 1]) && R3.seen.filter((n, i) => i > 0 && n > R3.seen[i - 1]).length >= R3.tests.length - 1, "the screen is repainted after each result (results appear one by one)", R3.seen.join(","));
  ok(log3.every((l) => / -p 512 -n 64 -d 0,2048 -r [13] -o jsonl/.test(l)), "real test sizes: 512 tokens read, 64 written, with an empty chat and with 2048 tokens in it");
  ok(B3.length >= 6 && B3.some((t) => t.s.fa === "off") && B3.some((t) => t.s.fa === "on") && B3.some((t) => t.s.ub === 64) && B3.some((t) => t.s.ub === 512), "step 2: the FA × ubatch grid (64 too on Xclipse) on the best placements", B3.length + " tests");
  ok(B3.some((t) => t.s.sme === "off") || !B3.some((t) => t.s.backend === "cpu"), "SME2 off is tested on CPU placements when the CPU has SME2");
  ok(C3.length === 4 && C3.every((t) => t.r && t.r.reps === 3) && log3.filter((l) => / -r 3 /.test(l)).length === 4, "step 3: top 3 and your settings, 3 runs each");
  ok(R3.tune.backend === "gpu" && R3.tune.ngl === "99" && R3.undo && /Applied to Qwen3\.5-0\.8B/.test(R3.msg), "the fastest (GPU here) is applied to the model picked (0.8B)", JSON.stringify(R3.tune) + " " + R3.msg);
  ok(R3.other.backend === "cpu" && R3.other.threads === "8" && !R3.other.ngl, "the other model (4B) is untouched", JSON.stringify(R3.other));
  ok(/was \d+(\.\d)? \/ \d+/.test(R3.msg) && /% faster/.test(R3.msg), "the message gives the measured before and after", R3.msg);
  const U = await p.evaluate(() => { const m = X.mesh.models[1], d = MeridianAutoTune.undo(m, function () { }); return { d, t: Object.assign({}, m.tune), left: !!X.autotune.undo.a2 }; });
  ok(U.d && U.t.backend === "cpu" && U.t.threads === "8" && !U.t.cpumask && !U.left, "Undo puts the earlier settings back", JSON.stringify(U.t));

  /* 4. the GPU fails on this build: its error is shown, CPU wins */
  /* 3.0.32 the S26's Xclipse: flash attention reads ~10x slower once the chat holds tokens (the owner's RESULTS.md, section 6) */
  ENV = phone(fs.mkdtempSync(path.join(os.tmpdir(), "atune-s26fa-")), Object.assign({}, S26, { bench: { big: [6, 7, 8, 9], cores: 10, gpuTg: 30, gpuPp: 600, faDeep: true } }));
  await p.evaluate(() => { const m = X.mesh.models.find((x) => x.id === "a2"); m.tune = {}; X.autotune.undo = {}; });
  const RFA = await run(false, "a2");
  const effFA = await p.evaluate(() => { const t = meshTuneFor(X.mesh.models.find((x) => x.id === "a2")); return { backend: t.backend, fa: t.fa }; });
  const faTests = RFA.tests.filter((t) => t.stage === "B" && t.r && t.r.pp2 > 0);
  ok(effFA.backend === "gpu" && effFA.fa === "off" && faTests.some((t) => t.s.fa === "on") && faTests.some((t) => t.s.fa === "off"),
    "on the S26's GPU, flash attention that slows a long chat is not picked: both were measured at 2K, the model runs with it off", JSON.stringify(effFA) + " " + RFA.msg.slice(0, 160));
  /* 3.0.32 the live window: it showed every finished test with its numbers, the CPU clusters, the GPU clock, the heat and the memory */
  const LV = await p.evaluate(() => { const s = MeridianLive.state(); return { open: s.open, end: !!s.end, res: s.res.length, tg: s.res.filter((r) => r.tg > 0).length, cpu: s.cpu.length, max: s.max.length, gpu: s.gpu[s.gpu.length - 1], temp: s.temp.length, mem: !!s.mem, html: MeridianLive.html() }; });
  ok(LV.open && LV.end && LV.res >= 10 && LV.tg >= 10, "the live window listed each finished test with its read and write speed", JSON.stringify({ res: LV.res, tg: LV.tg }));
  ok(LV.cpu > 0 && LV.max === 10 && LV.gpu === 612 && LV.temp > 0 && LV.mem && /Prime/.test(LV.html) && /612/.test(LV.html) && /GB/.test(LV.html), "and the phone while it ran: CPU clusters, GPU 612 MHz, temperature, memory", JSON.stringify({ cpu: LV.cpu, max: LV.max, gpu: LV.gpu, temp: LV.temp }));
  ENV = phone(fs.mkdtempSync(path.join(os.tmpdir(), "atune-nogpu-")), Object.assign({}, S26, { bench: { big: [6, 7, 8, 9], cores: 10, gpuTg: 0 } }));
  const R4 = await run(false, "a1");
  const g4 = R4.tests.find((t) => t.tag === "gpu4");
  ok(g4 && g4.r && /VK_ERROR_DEVICE_LOST/.test(g4.r.err), "a setup that fails shows llama.cpp's own error", g4 && g4.r && g4.r.err);
  ok(R4.tune.backend === "cpu" && R4.tune.ctk === "q8_0" && Number(R4.tune.ctx) >= 8192, "CPU wins there; the owner's KV type stays and context never shrinks", JSON.stringify(R4.tune));
  const log4 = fs.readFileSync(path.join(ENV.HOME, "bench.log"), "utf8").trim().split("\n");
  ok(log4.every((l) => / -ctk q8_0 -ctv q8_0 /.test(l)), "no test lowers or changes the KV cache type (q8_0 in every run)");
  await p.evaluate(() => MeridianAutoTune.undo(X.mesh.models[0], function () { }));

  /* 5. nothing beats the owner's settings */
  ENV = phone(fs.mkdtempSync(path.join(os.tmpdir(), "atune-same-")), { soc: "XYZ123", hw: "xyz", cpus: { 0: 3000000, 1: 3000000, 2: 3000000, 3: 3000000 }, bench: { big: [0, 1, 2, 3], cores: 4, gpuTg: 0 } });
  await p.evaluate(() => { X.mesh.models[0].tune = { backend: "cpu", threads: "4", ctx: "8192", ctk: "q8_0" }; });
  const R5 = await run(false, "a1");
  ok(/already as fast/.test(R5.msg) && !R5.undo, "when nothing is 3% faster, the settings are kept", R5.msg);

  /* 6. throttling after the start is marked; clocks are only read */
  ENV = phone(fs.mkdtempSync(path.join(os.tmpdir(), "atune-hot-")), { soc: "XYZ123", hw: "xyz", cpus: { 0: 1800000, 1: 1800000, 2: 1800000, 3: 1800000, 4: 2800000, 5: 2800000, 6: 2800000, 7: 3200000 },
    bench: { big: [4, 5, 6, 7], cores: 8, gpuTg: 0, hotAt: 6, hotCpu: 7 } });
  const R6 = await run(false, "a1");
  ok(R6.tests.some((t) => t.r && t.r.hot) && R6.tests.some((t) => t.r && !t.r.hot && t.r.pp > 0), "tests after the big cores' cap dropped are marked throttled, earlier ones are not");
  const sc = await p.evaluate(() => MeridianAutoTune.script(X.mesh.models[0], MeridianAutoTune.parseDetect("CPU|0|1800000|1800000\nCPU|1|3000000|3000000"), { tag: "x", s: { backend: "cpu", threads: 2 } }, 1, 45));
  ok(!/>\s*[^|]*scaling_(max|min|setspeed)|echo [^|]*> *\S*cpufreq|governor/.test(sc) && /COOL\|/.test(sc), "the scripts only read clocks, and wait for a cool phone before a test");
  await p.evaluate(() => { const m = X.mesh.models[0]; if (X.autotune.undo.a1) MeridianAutoTune.undo(m, function () { }); });

  /* 3.0.32 the choices, and the two llama.cpps: with both installed the top setups are confirmed on the owner's build and on
     Termux's package; nothing is applied until he picks one; Use this writes it, its binary too, and the model starts on it */
  ENV = phone(fs.mkdtempSync(path.join(os.tmpdir(), "atune-two-")), Object.assign({}, S26, { bench: { big: [6, 7, 8, 9], cores: 10, gpuTg: 30, gpuPp: 600 } }));
  fs.mkdirSync(path.join(ENV.HOME, ".meridian/bin"), { recursive: true }); fs.mkdirSync(path.join(ENV.HOME, "usr/bin"), { recursive: true });
  /* the build: faster on the CPU (x2.5 writing); the package: the same as the plain fake */
  const fb = fs.readFileSync(path.join(ENV.PATH.split(":")[0], "llama-bench"), "utf8");
  fs.writeFileSync(path.join(ENV.HOME, ".meridian/bin/llama-bench"), fb.replace("#!/usr/bin/env node", "#!/usr/bin/env node\nprocess.env.BUILDX = '1';"), { mode: 0o755 });
  fs.writeFileSync(path.join(ENV.HOME, "usr/bin/llama-bench"), fb, { mode: 0o755 });
  ENV.PREFIX = path.join(ENV.HOME, "usr");
  await p.evaluate(() => { const m = X.mesh.models.find((x) => x.id === "a2"); m.tune = {}; X.autotune.undo = {}; X.autotune.choose = true; X.autotune.cands = {}; });
  const RC = await run(false, "a2");
  const cands = await p.evaluate(() => X.autotune.cands.a2);
  const tuneC = await p.evaluate(() => Object.assign({}, X.mesh.models.find((x) => x.id === "a2").tune));
  ok(RC.tests.some((t) => t.stage === "C" && t.s.bin === "build") && RC.tests.some((t) => t.stage === "C" && t.s.bin === "package"), "both llama.cpps installed: the top setups are confirmed on the build and on the package");
  ok(/Pick the setup/.test(RC.msg) && !tuneC.backend && !RC.undo, "Let me choose: nothing applied, the choices are offered", RC.msg.slice(0, 120));
  ok(cands && cands.list.length >= 3 && cands.list.every((c) => c.r.pp > 0 && c.r.tg > 0 && /^(CPU|CPU\+GPU|GPU)/.test(c.label)), "each choice has its real numbers and says CPU or GPU", cands && JSON.stringify(cands.list[0]));
  const useI = cands.list.findIndex((c) => c.s.bin === "build");
  const U2 = await p.evaluate((i) => { const m = X.mesh.models.find((x) => x.id === "a2"), c = X.autotune.cands.a2.list[i]; MeridianAutoTune.use(m, c, null, null, function () { });
    return { tune: Object.assign({}, m.tune), env: llamaEnv(meshTuneFor(m)), last: X.autotune.last.a2, runs: meshRunsOn(m) }; }, useI);
  ok(useI >= 0 && U2.tune.bin === "build" && /UB=yes/.test(U2.env) && /^(CPU|GPU|CPU\+GPU)$/.test(U2.last.side) && U2.last.bin === "build", "Use this: the picked setup on the build is written, labelled CPU or GPU, and the model starts on the build", JSON.stringify(U2.tune));
  ok(/^(CPU|GPU|CPU\+GPU) · your build · [\d.]+ t\/s measured$/.test(U2.runs), "the model card says where it runs, on which llama.cpp, and the measured speed", U2.runs);
  const envPkg = await p.evaluate(() => llamaEnv({ backend: "gpu", bin: "package" }));
  ok(/UB=no/.test(envPkg) && !/case "\$UB"/.test(envPkg), "a model set to the package never takes the build");
  await p.evaluate(() => { X.autotune.choose = false; const m = X.mesh.models.find((x) => x.id === "a2"); if (X.autotune.undo.a2) MeridianAutoTune.undo(m, function () { }); });

  /* 7. Stop */
  const R7 = await p.evaluate(() => new Promise((res) => {
    const m = X.mesh.models[0], before = JSON.stringify(m.tune), tr = window.termuxRun; window.termuxRun = function () { return new Promise((r) => setTimeout(() => r({ ok: true, out: "BENCH yes\n" }), 300)); };
    MeridianAutoTune.start(m, true, function () { }); MeridianAutoTune.stop(function () { });
    setTimeout(() => { const s = MeridianAutoTune.state(); window.termuxRun = tr; res({ run: s.run, msg: s.msg, same: JSON.stringify(m.tune) === before }); }, 1200);
  }));
  ok(!R7.run && /Stopped/.test(R7.msg) && R7.same, "Stop ends it at once, nothing changed", R7.msg);

  /* 8. the card */
  const C = await p.evaluate(() => { drawerOpen = false; PhonePage.section("auto"); xsheet = "phone"; paint(); const sel = document.getElementById("atmodel");
    return { go: !!document.getElementById("atgo"), sw: !!document.getElementById("atsweep"), card: !!document.getElementById("atcard"), opts: sel ? sel.options.length : 0 }; });
  ok(C.go && C.sw && C.card && C.opts === 2, "Tweaks › Auto-tweak shows a model picker with every model, Auto-tweak and All combinations", JSON.stringify(C));
  /* 9. More options: one change at a time around the best setup, each a real llama-bench flag; the card has the switch */
  const MO = await p.evaluate(() => {
    const m = X.mesh.models[0], d = MeridianAutoTune.parseDetect("CPU|0|1800000|1800000\nCPU|1|1800000|1800000\nCPU|2|3000000|3000000\nCPU|3|3000000|3000000\nDEV|Vulkan0: Samsung Xclipse 960");
    const g = MeridianAutoTune.more(m, d, { tag: "gpu4", s: { backend: "gpu", threads: 2, cpumask: "0xc", ub: "256" } });
    const c = MeridianAutoTune.more(m, d, { tag: "cpu0", s: { backend: "cpu", threads: 2, cpumask: "0xc", ub: "256" } });
    const h = MeridianAutoTune.more(Object.assign({}, m, { meta: { layers: 28 } }), d, { tag: "hyb", s: { backend: "hybrid", threads: 2, cpumask: "0xc", ngl: 14 } });
    const A = (l) => l.map((t) => MeridianAutoTune.args(m, t.s));
    return { g: A(g), c: A(c), h: A(h), lab: g.map((t) => t.label), box: !!document.getElementById("atmore") };
  });
  ok(MO.g.some((a) => /-ot "ffn_=CPU"/.test(a) && /-ngl 99/.test(a)) && MO.g.some((a) => /-ot "attn_=CPU"/.test(a)), "GPU: both GPU + CPU splits are tested with every layer on the GPU", MO.g.filter((a) => /-ot/.test(a)).join(" ; "));
  ok(MO.g.some((a) => /-b 2048/.test(a)) && MO.g.some((a) => /--poll 0\b/.test(a)) && MO.g.some((a) => /--prio 2/.test(a)) && MO.g.some((a) => /-ub 1024/.test(a)) && MO.g.some((a) => /-ub 32\b/.test(a)), "batch, polling, priority and ubatch 32/1024 are among them");
  ok(MO.c.some((a) => /-t 1\b/.test(a)) && !MO.c.some((a) => /-t 3\b/.test(a)) && MO.c.some((a) => /--cpu-strict 1/.test(a)), "CPU: one thread fewer, never more threads than the cores it may use; strict cores", MO.c.filter((a) => /-t [13]\b|strict/.test(a)).join(" ; "));
  ok(["-ngl 7", "-ngl 14", "-ngl 21"].every((n) => MO.h.some((a) => a.indexOf(n + " ") === 0 || a.indexOf(n + " ") > -1)), "CPU+GPU: a quarter, half and three quarters of the layers", MO.h.filter((a) => /-ngl/.test(a)).map((a) => a.split(" ").slice(0, 2).join(" ")).join(", "));
  ok(MO.lab.every((l) => /^More · /.test(l)) && MO.box, "each is labelled as More, and the card has the More options switch", MO.lab[0]);
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
