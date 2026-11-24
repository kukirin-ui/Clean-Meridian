/* 3.0.00: Tweaks › Build › Auto-tweak (apps/chat/web/autotune.js + soc-presets.js). The scripts it writes run in a real
   shell against stand-ins: getprop, llama-server (--version, --list-devices), vulkaninfo and a llama-bench that answers
   in -o jsonl with speeds from a simple model of the phone (big cores fast, little cores drag, GPU as the test says);
   /sys and /proc come from a scratch folder (MSYS, MPROC).
   1. The preset table: every SoC Alen asked for is covered, every value names a listed source or a rule, nothing else.
   2. Presets on this build: 8 Elite with and without OpenCL, Xclipse 940's ubatch 64 only before b10829, KV never lowered.
   3. Exynos 2600 (S26): detected by its GPU, preset applied, confirmed by a tiny bench, Undo brings the old settings back.
   4. A preset that is slower here is not kept. 5. Unknown SoC: the short sweep picks the fastest cores, FA and ubatch.
   6. Throttled runs are marked; clocks are only read. 7. Stop ends it with nothing changed. 8. The card on Build.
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
if (ngl > 0) { if (!P.gpuTg) process.exit(1); tg = P.gpuTg * (ngl >= 99 ? 1 : 0.9); pp = P.gpuPp * (ngl >= 99 ? 1 : 1.1); }
if (fa === "1" || fa === "on") tg *= 1.05; if (ub === 256) pp *= 1.03;
const row = (np, ng, ts) => JSON.stringify({ build_number: 11000, n_threads: t, cpu_mask: mask, n_gpu_layers: ngl, n_ubatch: ub, flash_attn: fa === "1" || fa === "on" ? 1 : fa === "0" || fa === "off" ? 0 : -1, type_k: ctk, n_prompt: np, n_gen: ng, avg_ts: ts, reps: r });
console.log(row(Number(g("-p", 512)), 0, pp)); console.log(row(0, Number(g("-n", 128)), tg));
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
  });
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
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "auto", mesh: { on: true, models: [model("a1", "Qwen3.5-4B", 4, { file: f, bytes: 2.7e9, tune: { backend: "cpu", threads: "8", ctx: "8192", ctk: "q8_0" } })], loaded: "" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  let ENV = null;
  await p.exposeFunction("__sh", (s) => sh(s, ENV));
  await p.evaluate(() => { window.termuxRun = function (s) { return window.__sh(s).then(function (o) { return { ok: true, out: o }; }); }; window.jobGiveUp = function () { }; });
  const run = async (full) => p.evaluate((full) => new Promise((res) => {
    const m = X.mesh.models[0]; MeridianAutoTune.start(m, full, function () { });
    const t = setInterval(() => { const s = MeridianAutoTune.state(); if (!s.run) { clearInterval(t); res({ msg: s.msg, tune: Object.assign({}, m.tune), preset: s.preset && s.preset.id, rows: s.rows, undo: !!X.autotune.undo.a1 }); } }, 100);
  }), full);

  /* 1. the table */
  const T1 = await p.evaluate(() => {
    const S = SOC_PRESETS, bad = [], need = ["exynos2600", "exynos2500", "exynos2400", "sd8elite", "sd8gen3", "sd8gen2", "sd778", "sd7s3", "d9300", "d9400", "tensorg3", "tensorg4"];
    S.list.forEach((x) => Object.keys(x).forEach((k) => {
      const chk = (v, kk) => { if (Array.isArray(v)) { const h = String(v[1] || ""); if (!(h.indexOf("rule:") === 0 || (h.indexOf("src:") === 0 && S.sources[h.slice(4)]))) bad.push(x.id + "." + kk); } };
      if (k === "cpu" || k === "env") Object.keys(x[k]).forEach((kk) => chk(x[k][kk], k + "." + kk)); else chk(x[k], k);
    }));
    const ids = S.list.map((x) => x.id), hit = (h) => (S.list.find((x) => x.match.test(h)) || {}).id;
    return { missing: need.filter((n) => ids.indexOf(n) < 0), bad, https: Object.keys(S.sources).every((k) => /^https:\/\//.test(S.sources[k])),
      m: [hit("s5e9945 exynos | samsung xclipse 940"), hit("sm8750 qcom | adreno (tm) 830"), hit("sm7325 qcom |"), hit("mt6991 |"), hit("zuma zuma |"), hit("zumapro |"), hit("| samsung xclipse 960"), hit("s5e9955 |")].join(",") };
  });
  ok(!T1.missing.length, "the preset table covers Exynos 2600/2500/2400, Snapdragon 8 Elite/8 Gen 3/8 Gen 2/778G+/7s Gen 3, Dimensity 9300/9400, Tensor G3/G4", T1.missing.join());
  ok(!T1.bad.length && T1.https, "every preset value names a listed https source or a stated rule (nothing invented)", T1.bad.join());
  ok(T1.m === "exynos2400,sd8elite,sd778,d9400,tensorg3,tensorg4,exynos2600,exynos2500", "SoCs are found by ro.soc.model / ro.hardware or the GPU name", T1.m);

  /* 2. presets on this build */
  const T2 = await p.evaluate(() => {
    const A = MeridianAutoTune, L = SOC_PRESETS.list, g = (id) => L.find((x) => x.id === id);
    const e1 = A.resolve(g("sd8elite"), { devs: ["GPUOpenCL: QUALCOMM Adreno(TM) 830"], hasOcl: true, hasGpu: true }).set;
    const e2 = A.resolve(g("sd8elite"), { devs: ["CPU: aarch64"], hasOcl: false, hasGpu: false }).set;
    const x1 = A.resolve(g("exynos2400"), { devs: ["Vulkan0: Samsung Xclipse 940"], hasGpu: true, build: 10500 }).set;
    const x2 = A.resolve(g("exynos2400"), { devs: ["Vulkan0: Samsung Xclipse 940"], hasGpu: true, build: 11000 }).set;
    return { e1, e2, x1, x2, anyLower: L.some((x) => { const s = A.resolve(x, { devs: [], hasGpu: true, hasOcl: true }).set; return s.ctk && s.ctk !== "f16"; }) };
  });
  ok(T2.e1.backend === "gpu" && T2.e1.ngl === "99" && T2.e1.threads === "4" && T2.e1.cpumask === "0xf" && T2.e1.ctk === "f16" && T2.e1.fa === "off", "8 Elite with OpenCL: all layers on the GPU, 4 threads -C 0xf, f16 KV, FA off", JSON.stringify(T2.e1));
  ok(T2.e2.backend === "cpu" && T2.e2.threads === "6" && T2.e2.cpumask === "0x3f" && !T2.e2.fa, "8 Elite without OpenCL in the build: the CPU values (6 threads, -C 0x3f)", JSON.stringify(T2.e2));
  ok(T2.x1.ub === "64" && !T2.x2.ub, "Xclipse 940: ubatch 64 only on builds before the fix (b10829)", JSON.stringify([T2.x1, T2.x2]));
  ok(!T2.anyLower, "no preset lowers the KV cache below f16");

  /* 3. the S26 */
  ENV = phone(fs.mkdtempSync(path.join(os.tmpdir(), "atune-s26-")), { maker: "Samsung", soc: "", hw: "s5e9965", model: "SM-S947B", gpu: "Samsung Xclipse 960", devs: ["Vulkan0: Samsung Xclipse 960 (11000 MiB, 9000 MiB free)"],
    cpus: { 0: 2000000, 1: 2000000, 2: 2000000, 3: 2000000, 4: 2900000, 5: 2900000, 6: 3000000, 7: 3000000, 8: 3000000, 9: 3800000 }, bench: { big: [6, 7, 8, 9], cores: 10, gpuTg: 47, gpuPp: 900 } });
  const R3 = await run(false);
  const log3 = fs.readFileSync(path.join(ENV.HOME, "bench.log"), "utf8").trim().split("\n");
  ok(R3.preset === "exynos2600" && R3.tune.backend === "hybrid" && R3.tune.ngl === "40" && R3.tune.threads === "3" && R3.tune.cpumask === "0x1c0", "S26: found by its Xclipse 960, the published S26 preset is applied (-ngl 40 -t 3 -C 0x1C0)", JSON.stringify(R3.tune) + " " + R3.msg);
  ok(log3.length === 2 && log3.every((l) => / -p 64 -n 16 -r 1 -o jsonl/.test(l)), "it is confirmed by a tiny bench only: two runs of -p 64 -n 16 -r 1 (the preset and the settings it replaces)", log3.join(" || "));
  ok(R3.tune.ctk === "q8_0" && Number(R3.tune.ctx) >= 8192, "the owner's KV type stays and context never shrinks", R3.tune.ctk + " " + R3.tune.ctx);
  const U = await p.evaluate(() => { const m = X.mesh.models[0], d = MeridianAutoTune.undo(m, function () { }); return { d, t: Object.assign({}, m.tune), left: !!X.autotune.undo.a1 }; });
  ok(U.d && U.t.backend === "cpu" && U.t.threads === "8" && !U.t.cpumask && !U.left, "Undo puts the earlier settings back", JSON.stringify(U.t));

  /* 4. a preset that loses here */
  ENV = phone(fs.mkdtempSync(path.join(os.tmpdir(), "atune-slow-")), { hw: "s5e9965", gpu: "Samsung Xclipse 960", devs: ["Vulkan0: Samsung Xclipse 960"], cpus: { 0: 2000000, 1: 2000000, 2: 2000000, 3: 3000000, 4: 3000000, 5: 3000000, 6: 3000000, 7: 3800000 },
    bench: { big: [0, 1, 2, 3, 4, 5, 6, 7], cores: 8, gpuTg: 2, gpuPp: 40 } });
  const R4 = await run(false);
  ok(/slower here/.test(R4.msg) && R4.tune.backend === "cpu" && !R4.tune.cpumask && !R4.undo, "a preset slower than the owner's settings is not kept", R4.msg);

  /* 5./6. unknown SoC: short sweep */
  ENV = phone(fs.mkdtempSync(path.join(os.tmpdir(), "atune-sweep-")), { soc: "XYZ123", hw: "xyz", cpus: { 0: 1800000, 1: 1800000, 2: 1800000, 3: 1800000, 4: 2800000, 5: 2800000, 6: 2800000, 7: 3200000 }, hotCpu: 7,
    bench: { big: [4, 5, 6, 7], cores: 8, gpuTg: 0 } });
  const R5 = await run(false);
  const log5 = fs.readFileSync(path.join(ENV.HOME, "bench.log"), "utf8").trim().split("\n");
  ok(!R5.preset && R5.tune.backend === "cpu" && R5.tune.cpumask === "0xf0" && R5.tune.threads === "4" && R5.tune.fa === "on" && R5.tune.ub === "256", "unknown SoC: the sweep finds the big cores (-C 0xF0, 4 threads), FA on and ubatch 256", JSON.stringify(R5.tune) + " " + R5.msg);
  ok(log5.every((l) => / -p 64 -n 16 -r [13] /.test(l)) && log5.filter((l) => / -r 3 /.test(l)).length <= 4 && log5.length <= 24, "the sweep is short: tiny runs only, the top 3 confirmed with -r 3", log5.length + " runs");
  ok(log5.every((l) => / -ctk q8_0 -ctv q8_0 /.test(l)) && R5.tune.ctk === "q8_0", "the sweep never changes the KV cache type (every run keeps the owner's q8_0)");
  ok(R5.rows.length && R5.rows.every((r) => r.hot), "runs where the big cores' max clock was cut are marked throttled");
  const sc = await p.evaluate(() => MeridianAutoTune.script(X.mesh.models[0], MeridianAutoTune.parseDetect("CPU|0|1800000\nCPU|1|3000000"), [{ tag: "x", s: { backend: "cpu", threads: 2 } }], 1, {}, true));
  ok(!/>\s*[^|]*scaling_(max|min|setspeed)|echo [^|]*> *\S*cpufreq|governor/.test(sc), "the scripts only read clocks, never write them");

  /* 7. Stop */
  const R7 = await p.evaluate(() => new Promise((res) => {
    const m = X.mesh.models[0], before = JSON.stringify(m.tune); window.termuxRun = function () { return new Promise((r) => setTimeout(() => r({ ok: true, out: "BENCH yes\n" }), 300)); };
    MeridianAutoTune.start(m, true, function () { }); MeridianAutoTune.stop(function () { });
    setTimeout(() => { const s = MeridianAutoTune.state(); res({ run: s.run, msg: s.msg, same: JSON.stringify(m.tune) === before }); }, 1200);
  }));
  ok(!R7.run && /Stopped/.test(R7.msg) && R7.same, "Stop ends it at once, nothing changed", R7.msg);

  /* 8. the card */
  const C = await p.evaluate(() => { drawerOpen = false; PhonePage.section("build"); xsheet = "phone"; paint(); return { go: !!document.getElementById("atgo"), sw: !!document.getElementById("atsweep"), card: !!document.getElementById("atcard") }; });
  ok(C.go && C.sw && C.card, "Tweaks › Build shows Auto-tweak and Full sweep", JSON.stringify(C));
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
