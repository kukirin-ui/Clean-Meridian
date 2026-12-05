/* Clocks as three facts: Now, Limit (the current cap) and Hardware max, each with the file it came from, and no
   reason guessed for a limit below the hardware max. A fake sysfs has the GPU at 461 MHz with a 461 MHz cap and a
   980 MHz top step, one CPU cluster at full range (2000 of 2000) and one capped (1500 of 2750).
   The apps' own shell lines (MClock.SH and what they add) run in sh against that tree, with /sys/ pointed at it.
   Checks: Samsung, Adreno and other GPU folders; Hz, kHz and MHz; the Java copy in HubActivity; the verbatim copies;
   the Core card with the new and the old native answer; Chat's Phone and model; Gaming's live panel, clusters and GPU
   panel; Parallel's monitor. Phone size 340 x 740, shared bridge mock tests/bridges.js.
   node tests/clocktest.js      (needs the Node playwright package and sh) */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const REASONS = /throttl|capped|heat|thermal|hot\b|power mode|saving|game service|booster/i;

/* ---------- a fake sysfs ---------- */
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "mclock-"));
function tree(name, files) {
  const r = path.join(TMP, name);
  for (const [p, v] of Object.entries(files)) { const f = path.join(r, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v + "\n"); }
  return r;
}
const CPU = {};
[[0, "0 1 2 3", 1300000, 2000000, 2000000], [4, "4 5 6 7", 1100000, 1500000, 2750000]].forEach(([n, cpus, cur, lim, hw]) => {
  const d = "sys/devices/system/cpu/cpufreq/policy" + n + "/";
  Object.assign(CPU, { [d + "related_cpus"]: cpus, [d + "scaling_cur_freq"]: cur, [d + "scaling_max_freq"]: lim, [d + "cpuinfo_max_freq"]: hw });
  cpus.split(" ").forEach(c => {
    const e = "sys/devices/system/cpu/cpu" + c + "/cpufreq/";
    Object.assign(CPU, { [e + "scaling_cur_freq"]: cur, [e + "scaling_min_freq"]: 300000, [e + "scaling_max_freq"]: lim, [e + "cpuinfo_min_freq"]: 300000, [e + "cpuinfo_max_freq"]: hw, [e + "scaling_governor"]: "schedutil", ["sys/devices/system/cpu/cpu" + c + "/online"]: 1 });
  });
});
const SAMSUNG = tree("samsung", Object.assign({ "sys/kernel/gpu/gpu_clock": 461000, "sys/kernel/gpu/gpu_max_clock": 461000, "sys/kernel/gpu/gpu_min_clock": 302000,
  "sys/kernel/gpu/gpu_freq_table": "980000 845000 702000 572000 461000 302000" }, CPU));   /* no load file, so Gaming graphs the clock share */
const ADRENO = tree("adreno", { "sys/class/kgsl/kgsl-3d0/gpuclk": 461000000, "sys/class/kgsl/kgsl-3d0/devfreq/max_freq": 461000000, "sys/class/kgsl/kgsl-3d0/max_gpuclk": 461000000,
  "sys/class/kgsl/kgsl-3d0/gpu_available_frequencies": "980000000 845000000 461000000 302000000" });
const DEVFREQ = tree("devfreq", { "sys/class/devfreq/13000000.mali/cur_freq": 461000000, "sys/class/devfreq/13000000.mali/max_freq": 461000000,
  "sys/class/devfreq/13000000.mali/available_frequencies": "302000000 461000000 980000000" });
const FULL = tree("full", { "sys/kernel/gpu/gpu_clock": 302000, "sys/kernel/gpu/gpu_max_clock": 980000, "sys/kernel/gpu/gpu_freq_table": "980000 461000 302000" });
/* runs a script with /sys/ pointed at a fake tree; the tree's own folder is taken out of the answer again */
const sh = (script, root) => { try { return execFileSync("sh", ["-c", String(script).split("/sys/").join(root + "/sys/")], { encoding: "utf8", timeout: 20000, stdio: ["ignore", "pipe", "ignore"] }).split(root).join(""); } catch (e) { return String(e.stdout || "").split(root).join(""); } };

(async () => {
  // ---------- 1. the shared code, its copies and the Java copy ----------
  const SRC = fs.readFileSync(path.join(ROOT, "shared/web/mclock.js"), "utf8");
  global.window = {}; eval(SRC); const M = window.MClock;
  ok(fs.readFileSync(path.join(ROOT, "out/assets/hub/mclock.js"), "utf8") === SRC, "hub/mclock.js is the same as shared/web/mclock.js");
  ["www", "www_gaming", "www_parallel"].forEach(a => ok(fs.readFileSync(path.join(ROOT, "out/assets", a, "index.html"), "utf8").includes(SRC), a + " has mclock.js verbatim"));
  const java = fs.readFileSync(path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/hub/HubActivity.java"), "utf8");
  const jm = java.match(/static final String GPU_CLOCK_SH = ("(?:[^"\\]|\\.)*");/);
  ok(jm && JSON.parse(jm[1]) === M.SH && /elevationRun\(b, GPU_CLOCK_SH\)/.test(java), "Core's HubActivity (Core card) command is MClock.SH");

  // ---------- 2. the script on Samsung, Adreno and other GPU folders ----------
  const want = "Now 461 · Limit 461 of 980 MHz";
  const s1 = M.parse(sh(M.SH, SAMSUNG)), s2 = M.parse(sh(M.SH, ADRENO)), s3 = M.parse(sh(M.SH, DEVFREQ));
  ok(M.text(s1.gpu) === want, "Samsung (kHz): " + want, M.text(s1.gpu));
  ok(M.src(s1.gpu) === "source: /sys/kernel/gpu/ now gpu_clock · limit gpu_max_clock · hardware max highest in gpu_freq_table", "Samsung: the files", M.src(s1.gpu));
  ok(M.text(s2.gpu) === want && /now \/sys\/class\/kgsl\/kgsl-3d0\/gpuclk · limit \/sys\/class\/kgsl\/kgsl-3d0\/devfreq\/max_freq · hardware max highest in \/sys\/class\/kgsl\/kgsl-3d0\/gpu_available_frequencies/.test(M.src(s2.gpu)), "Adreno (Hz): " + want + ", with the files", M.src(s2.gpu));
  ok(M.text(s3.gpu) === want && M.src(s3.gpu) === "source: /sys/class/devfreq/13000000.mali/ now cur_freq · limit max_freq · hardware max highest in available_frequencies", "other GPUs (devfreq): " + want + ", with the files", M.src(s3.gpu));
  const cl = s1.cpu.map(c => c.name + ": " + M.text(c));
  ok(cl.join(" | ") === "cpu0-3: Now 1300 · Limit 2000 of 2000 MHz | cpu4-7: Now 1100 · Limit 1500 of 2750 MHz", "CPU clusters: scaling_max_freq against cpuinfo_max_freq", cl.join(" | "));
  ok(M.src(s1.cpu[1]) === "source: /sys/devices/system/cpu/cpufreq/policy4/ now scaling_cur_freq · limit scaling_max_freq · hardware max cpuinfo_max_freq", "CPU cluster: the files", M.src(s1.cpu[1]));
  ok(M.mhz("461000000") === 461 && M.mhz("461000") === 461 && M.mhz("461") === 461 && M.mhz("") === 0, "Hz, kHz and MHz all read as 461 MHz");
  ok(M.text(M.parse(sh(M.SH, FULL)).gpu) === "Now 302 · Limit 980 of 980 MHz", "a limit at the hardware max reads the same way");
  ok(Math.round(M.pct(s1.gpu)) === 47, "the share is of the hardware max (461 of 980), not of the limit", String(M.pct(s1.gpu)));
  ok(M.text({ now: 461, limit: 461, hw: 0 }, "needs the next Core build") === "Now 461 · Limit 461 MHz · Hardware max: needs the next Core build", "unknown hardware max is said plainly");
  const allText = [s1, s2, s3].map(r => M.text(r.gpu) + M.src(r.gpu) + r.cpu.map(c => M.text(c) + M.src(c)).join("")).join(" ");
  ok(!REASONS.test(allText), "no reason is guessed (no throttle, cap, heat, power or game words)");

  // ---------- 3. the apps ----------
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }))   /* opens Core's page (WebGL2) */;
  const errs = [];
  async function page(app, root, extra) {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    p.on("pageerror", e => errs.push(app + " pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error") errs.push(app + ": " + m.text().slice(0, 160)); });
    /* Core's shell: clock scripts run in sh against the fake tree; anything else answers nothing */
    await p.exposeFunction("__runSh", s => /GN\|/.test(s) ? sh(s, root) : "");
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(() => {
      const run = function (id, s) { window.__runSh(String(s)).then(function (out) { window.__coreAsync && window.__coreAsync(id, { ok: 1, code: 0, out: out }); }); };
      window.MeridianAsync = { state: function () { return "1"; }, live: run, run: run };
    });
    if (extra) await p.addInitScript(extra.fn, extra.arg);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html")); await p.waitForTimeout(900);
    return p;
  }
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth);

  // Core card: the new native answer, and the one from the Core build you have now
  const newAns = sh(M.SH, SAMSUNG).trim();
  for (const [label, ans] of [["new Core build", newAns], ["current Core build", "461000\n461000"]]) {
    const p = await page("hub", SAMSUNG, { fn: a => { window.HubNative = new Proxy({}, { get: function (o, k) { return function () {
      if (k === "coreInfo") return JSON.stringify({ phase: "CONNECTED", models: [], apps: [], log: [] });
      if (k === "coreStatus") return JSON.stringify({ avail: 4e9, total: 1.2e10, helper: 1, gpu: a });
      return "null"; }; } }); }, arg: ans });
    /* 3.0.32 the old blocks page is gone: the GPU clock is in the bar of Core's one page, with the same words */
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const t = [...document.querySelectorAll("#mgbar .t")].find((e) => /^GPU/.test(e.textContent)); return t ? { big: t.querySelector("b").textContent + " MHz", sub: t.querySelector("small").textContent, src: "" } : { big: "", sub: "", src: "" }; });
    if (label === "new Core build") {
      ok(r.big === "461 MHz" && r.sub.startsWith(want), "Core card (" + label + "): " + want, JSON.stringify(r));
      ok(r.src === "" && !/\/sys\//.test(r.sub), "Core card: no source-file line", r.src);
    } else {
      ok(r.sub.startsWith("Now 461 · Limit 461 MHz · Hardware max: needs the next Core build") && !/max 461/.test(r.sub), "Core card (" + label + "): the cap is called Limit, the hardware max is said to need the next build", r.sub);
      ok(r.src === "" && !/\/sys\//.test(r.sub), "Core card (" + label + "): no source-file line", r.src);
    }
    ok(!REASONS.test(r.sub + r.src) && (await wide(p)) <= 340, "Core card (" + label + "): no reason words, fits 340 px");
    await p.close();
  }

  // Chat: Phone and model. The app reads the CPU itself (sysRead); the GPU is hidden from apps, so it comes through Core.
  const files = {};
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else files[f.slice(SAMSUNG.length)] = fs.readFileSync(f, "utf8"); } })(path.join(SAMSUNG, "sys"));
  {
    const p = await page("www", SAMSUNG, { fn: f => { window.__mf.over["MeridianPhone.sysRead"] = function (q) { return /^\/sys\/kernel\/gpu\//.test(q) ? "" : (f[q] || ""); }; }, arg: files });
    if (await p.$("#xsclose")) await p.click("#xsclose");
    await p.evaluate(() => { PhonePage.section("cpu"); xsheet = "phone"; paint(); });   /* Tweaks › CPU (3.0.00) */
    await p.waitForFunction(() => /Limit/.test((document.getElementById("xgpuline") || {}).textContent || ""), null, { timeout: 12000 }).catch(() => {});
    const r = await p.evaluate(() => ({ gpu: (document.getElementById("xgpuline") || {}).textContent || "", src: (document.getElementById("xgpusrc") || {}).textContent || "",
      cl: Array.from(document.querySelectorAll(".x-clk")).map(e => e.textContent), bar: (document.querySelector("#xgpuline") && document.querySelector("#xgpuline").closest(".x-stat").querySelector(".x-bar i, i") || {}).style }));
    ok(r.gpu === want, "Chat Phone and model: GPU " + want, r.gpu);
    ok(r.src === "", "Chat: no source lines in the phone sheet", r.src);
    ok(r.cl.join(" | ") === "Cluster 0-3: Now 1300 · Limit 2000 of 2000 MHz | Cluster 4-7: Now 1100 · Limit 1500 of 2750 MHz", "Chat: CPU clusters (one per policy)", r.cl.join(" | "));
    ok(r.bar && r.bar.width === "47.0408%" || (r.bar && Math.round(parseFloat(r.bar.width)) === 47), "Chat: the GPU bar is 461 of 980 (47 %)", r.bar && r.bar.width);
    const txt = await p.evaluate(() => document.querySelector(".x-sheet").innerText);
    /* the Tweaks page also holds Heat Guard and the thermal sensors (7b582ed): their own names are not a reason given for a clock */
    const rest = txt.replace(/Heat (stop|Guard)|thermal sensors?/gi, "");
    ok(!REASONS.test(rest) && !/max 461|of 461/.test(txt), "Chat: no reason words, the cap is never called max", (rest.match(REASONS) || [""])[0]);
    ok((await wide(p)) <= 340, "Chat: fits 340 px");
    await p.close();
  }

  // Gaming: the live panel (GPU line, source, clusters), the share used by the GPU graph, and the GPU panel
  {
    const p = await page("www_gaming", SAMSUNG);
    await p.evaluate(() => { const d = document.createElement("div"); d.id = "tbox"; d.innerHTML = G4.livePanel("tl"); document.body.prepend(d); G4.bindLive("tl"); G4.tele.start(2000); });
    await p.waitForFunction(() => G4.tele.last && G4.tele.last.clk && G4.tele.last.clk.gpu, null, { timeout: 12000 }).catch(() => {});
    await p.evaluate(() => document.querySelector('#tl [data-g4cpu]').click()); await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ sub: document.getElementById("tl-gpusub").textContent, src: document.getElementById("tl-gpusrc") ? document.getElementById("tl-gpusrc").textContent : null, txt: document.getElementById("tl").innerText,
      cl: Array.from(document.querySelectorAll("#tl .g4clk")).map(e => e.textContent), pct: G4.tele.last && G4.tele.last.gpu.clockPct, lim: G4.tele.last && G4.tele.last.gpu.limitMhz, hw: G4.tele.last && G4.tele.last.gpu.maxMhz }));
    ok(r.sub.startsWith(want), "Gaming live panel: " + want, r.sub);
    ok(r.src === null, "Gaming: no source-file line", String(r.src));
    ok(!/\/sys\/|CPU part|capacity/.test(r.txt), "Gaming live panel: no file paths, no CPU part or capacity lines");
    ok(r.cl.join(" | ") === "Now 1300 · Limit 2000 of 2000 MHz | Now 1100 · Limit 1500 of 2750 MHz", "Gaming: each cluster with Now, Limit and Hardware max", r.cl.join(" | "));
    ok(Math.round(r.pct) === 47 && r.lim === 461 && r.hw === 980, "Gaming: the GPU clock share is of the hardware max (was 100 % at 461 of 461)", String(r.pct));
    const panel = await p.evaluate(o => { const d = document.createElement("div"); d.innerHTML = prettyGpu(o + "\nCUR=461000\nMIN=302000\nMAX=461000\nGOV=interactive", 1000); document.body.prepend(d);
      return { cells: Array.from(d.querySelectorAll(".gpugrid div")).map(c => c.querySelector("span").textContent + "=" + c.querySelector("b").textContent), line: (d.querySelector(".gpuclk") || {}).textContent, src: (d.querySelector(".gpusrc") || {}).textContent }; }, newAns);
    ok(panel.cells.includes("Limit=461 MHz") && panel.cells.includes("Hardware max=980 MHz") && !panel.cells.some(c => /^Max=/.test(c)), "Gaming GPU panel: Now, Limit, Hardware max (no 'Max' for the cap)", panel.cells.join(", "));
    ok(panel.line === want && !panel.src, "Gaming GPU panel: the line, and no source-file line", panel.line + " | " + panel.src);
    ok((await wide(p)) <= 340, "Gaming: fits 340 px");
    await p.close();
  }

  // Parallel: the monitor, for any GPU type (here Adreno, which the old monitor did not read)
  for (const [label, root] of [["Samsung", SAMSUNG], ["Adreno", ADRENO]]) {
    const p = await page("www_parallel", root);
    const out = sh(await p.evaluate(() => PH_MON), root).split("==THR==")[0];
    const r = await p.evaluate(o => { const d = document.createElement("div"); d.style.width = "308px"; d.innerHTML = phMonHtml(o); document.body.prepend(d);
      return { gpu: d.querySelector("#phgpuclk").textContent, src: Array.from(d.querySelectorAll(".phsrc")).map(e => e.textContent), c4: (d.querySelector('[data-clk="cpu4-7"]') || {}).textContent || "", all: d.innerText, w: d.scrollWidth }; }, out);
    ok(r.gpu === "GPU · " + want, "Parallel monitor (" + label + "): GPU " + want, r.gpu);
    ok(!r.src.length && !/\/sys\//.test(r.all), "Parallel (" + label + "): no source-file lines", r.src.join(" | "));
    if (label === "Samsung") {
      ok(/^Cluster 4-7 · Now 1100 · Limit 1500 of 2750 MHz$/.test(r.c4), "Parallel: policy 4 (cpu4-7) with Now, Limit and Hardware max", r.c4);
    }
    ok(r.w <= 308 && (await wide(p)) <= 340, "Parallel (" + label + "): fits 340 px");
    await p.close();
  }

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
