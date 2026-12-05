/* 3.0.32 the live window (apps/chat/web/live-gadget.js): a benchmark runs detached in Termux and the window reads it while it
   runs; llama-bench's table rows and jsonl lines become live numbers; the sampler's readings become the CPU clusters, GPU,
   heat and memory panels; the job still resolves with its whole output, like termuxRun. */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright"); const { launchOpts } = require("./chrome.js");
const ROOT = path.join(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "live-")), sys = path.join(T, "sys"), proc = path.join(T, "proc");
  [0, 1, 2, 3].forEach((i) => { const d = path.join(sys, "devices/system/cpu/cpu" + i + "/cpufreq"); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, "cpuinfo_max_freq"), (i === 3 ? 3800000 : 2000000) + "\n"); fs.writeFileSync(path.join(d, "scaling_cur_freq"), (i === 3 ? 3500000 : 1500000) + "\n"); });
  const z = path.join(sys, "class/thermal/thermal_zone0"); fs.mkdirSync(z, { recursive: true }); fs.writeFileSync(path.join(z, "type"), "cpu-big\n"); fs.writeFileSync(path.join(z, "temp"), "48000\n");
  fs.mkdirSync(proc, { recursive: true }); fs.writeFileSync(path.join(proc, "meminfo"), "MemTotal: 8000000 kB\nMemAvailable: 3000000 kB\n");
  const ENV = Object.assign({}, process.env, { HOME: T, MSYS: sys, MPROC: proc });
  const sh = (s) => { try { return execFileSync("sh", ["-c", s], { env: ENV, timeout: 60000 }).toString(); } catch (e) { return String(e.stdout || "") + "\nEXIT " + e.status; } };
  const b = await chromium.launch(launchOpts({})); const p = await b.newPage({ viewport: { width: 400, height: 860 } }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  await p.exposeFunction("__sh", sh);
  const R = await p.evaluate(() => new Promise((res) => {
    window.termuxRun = (s) => window.__sh(s).then((o) => ({ ok: true, out: o }));
    const L = MeridianLive; L.POLL = 150; L.open({ title: "Speed test", model: "m" }); const seen = [];
    const script = 'echo "| model | test | t/s |"\nsleep 2.5\necho "| qwen | pp128 | 600.50 ± 2.0 |"\nsleep 2.5\necho "| qwen | tg32 | 30.25 ± 0.4 |"\necho \'{"n_prompt":0,"n_gen":32,"n_depth":2048,"avg_ts":27.5}\'\nsleep 2.5\necho DONE';
    const t = setInterval(() => { const c = L.state().cur; seen.push(c ? [c.pp || 0, c.tg || 0] : [0, 0]); }, 200);
    L.run(script, { max: 60 }).then((r) => { clearInterval(t); const s = L.state(); res({ r, seen, cur: s.cur, cpu: s.cpu.length, max: s.max, temp: s.temp, mem: s.mem, html: L.html() }); });
  }));
  ok(R.r.ok && /DONE/.test(R.r.out) && /pp128/.test(R.r.out) && /exit 0/.test(R.r.out), "the job resolves with its whole output and exit code, like termuxRun", R.r.out.slice(-80));
  const firstPp = R.seen.findIndex((x) => x[0] === 600.5), firstTg = R.seen.findIndex((x) => x[1] === 30.25), end = R.seen.length;
  ok(firstPp >= 0 && firstPp < firstTg && firstTg < end - 3, "the read speed showed while the test still ran, then the write speed, before the end", JSON.stringify({ firstPp, firstTg, end }));
  ok(R.cur.tg2 === 27.5, "a jsonl line at 2K tokens shows as @2K");
  ok(R.cpu > 0 && R.max.length === 4 && R.temp[0] === 48 && R.mem && R.mem.total === 8000000, "the sampler read the clocks, the heat and the memory", JSON.stringify({ cpu: R.cpu, max: R.max, temp: R.temp }));
  ok(/Prime|Performance/.test(R.html) && /3\.50 GHz/.test(R.html) && /48°/.test(R.html) && /3\.0 GB|2\.9 GB/.test(R.html) && /needs root/.test(R.html), "the panels: clusters with GHz, 48°, free memory; the GPU says plainly it cannot be read here");
  { const i0 = R.html.indexOf("cores 0–2"), i1 = R.html.indexOf("core 3"); ok(i0 > 0 && i1 > i0 && /Primary/.test(R.html), "clusters listed from core 0 up, with their core numbers", i0 + " < " + i1); }
  const busy = await p.evaluate(() => new Promise((res) => { MeridianLive.run("sleep 30", { max: 60 }); setTimeout(() => MeridianLive.run("echo hi", { max: 10 }).then(res), 1500); }));
  ok(!busy.ok && /still running/.test(busy.out), "a second benchmark while one runs is refused with a reason", busy.out);
  sh("touch $HOME/.meridian/live/end; pkill -f 'sleep 30'; true");
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close(); console.log(fails ? fails + " failed" : "all ok"); process.exit(fails ? 1 : 0);
})();
