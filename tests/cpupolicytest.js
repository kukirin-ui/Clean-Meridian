/* CPU readings, the phone test of 2.5.0 (G): the real policies of the owner's phone (Exynos, 10 cores) as a fake sysfs.
     policy0: cpus 0 1 2, hw max 2764000     policy3: cpus 3 4 5, hw max 2764000
     policy6: cpus 6 7 8, hw max 3264000     policy9: cpu 9,      hw max 3801000
   Every screen shows exactly these four groups with the same measured numbers (Now = scaling_cur_freq, Limit =
   scaling_max_freq, Min = scaling_min_freq, Hardware max = cpuinfo_max_freq), titled "Cluster 0-2" and so on; policy0 and
   policy3 are never merged; no invented names (efficiency, performance, prime); the kernel's CPU part and capacity are shown
   as read. Screens: Gaming live panel, Gaming Advanced (live card and the CPU controls, even with a stale or incomplete scan),
   Chat's phone panel, Parallel's monitor, the Core screen. Phone size 340 x 740.   node tests/cpupolicytest.js */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const INVENTED = /efficien|performance cores?|\bprime\b|little|big core|fastest|slow cores/i;

const POL = [[0, "0 1 2", 2208000, 2304000, 400000, 2764000, 380, "0xd8b"], [3, "3 4 5", 2112000, 2304000, 1248000, 2764000, 380, "0xd8b"],
  [6, "6 7 8", 2304000, 2304000, 672000, 3264000, 760, "0xd8b"], [9, "9", 2016000, 2016000, 768000, 3801000, 1024, "0xd8c"]];
const WANT = ["Cluster 0-2: Now 2208 · Limit 2304 · Min 400 · Hardware max 2764 MHz", "Cluster 3-5: Now 2112 · Limit 2304 · Min 1248 · Hardware max 2764 MHz",
  "Cluster 6-8: Now 2304 · Limit 2304 · Min 672 · Hardware max 3264 MHz", "Cluster 9: Now 2016 · Limit 2016 · Min 768 · Hardware max 3801 MHz"];
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "cpupol-")), R = path.join(TMP, "phone"), files = {};
const W = (p, v) => { const f = path.join(R, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v + "\n"); files["/" + p] = v + "\n"; };
let cpuinfo = "";
POL.forEach(([n, cpus, cur, lim, min, hw, cap, part]) => {
  const d = "sys/devices/system/cpu/cpufreq/policy" + n + "/";
  W(d + "related_cpus", cpus); W(d + "scaling_cur_freq", cur); W(d + "scaling_max_freq", lim); W(d + "scaling_min_freq", min); W(d + "cpuinfo_max_freq", hw);
  W(d + "scaling_governor", "energy_aware"); W(d + "scaling_available_governors", "energy_aware performance"); W(d + "scaling_available_frequencies", [400000, 1248000, 2016000, 2304000, 2688000, hw].join(" "));
  cpus.split(" ").forEach(c => { const e = "sys/devices/system/cpu/cpu" + c + "/"; W(e + "cpufreq/scaling_cur_freq", cur); W(e + "cpufreq/cpuinfo_max_freq", hw); W(e + "cpufreq/scaling_min_freq", min); W(e + "cpufreq/scaling_max_freq", lim);
    W(e + "cpufreq/scaling_governor", "energy_aware"); W(e + "cpufreq/cpuinfo_min_freq", 400000); W(e + "online", 1); W(e + "cpu_capacity", cap); cpuinfo += "processor\t: " + c + "\nCPU part\t: " + part + "\n\n"; });
});
W("proc/cpuinfo", cpuinfo.trim());
W("sys/kernel/gpu/gpu_clock", 408000); W("sys/kernel/gpu/gpu_max_clock", 836000); W("sys/kernel/gpu/gpu_freq_table", "980000 836000 408000");
const sh = s => { s = String(s).split("/sys/").join(R + "/sys/").split("/proc/cpuinfo").join(R + "/proc/cpuinfo"); try { return execFileSync("sh", ["-c", s], { encoding: "utf8", timeout: 20000, stdio: ["ignore", "pipe", "ignore"] }).split(R).join(""); } catch (e) { return String(e.stdout || "").split(R).join(""); } };
const same = (got, label) => { ok(got.length === 4 && got.every((g, i) => g === WANT[i]), label + ": the four policies, exactly", got.join(" | ")); };

(async () => {
  global.window = {}; eval(fs.readFileSync(path.join(ROOT, "shared/web/mclock.js"), "utf8")); const M = window.MClock;
  const shOut = sh(M.SH), viaCore = M.parse(shOut), direct = M.fromRead(p => files[p] || "");
  same(viaCore.cpu.map(c => M.label(c) + ": " + M.text(c)), "MClock through Core (MClock.SH)");
  same(direct.cpu.map(c => M.label(c) + ": " + M.text(c)), "MClock read by the app (fromRead)");
  ok(viaCore.cpu.map(M.facts).join(" / ") === "CPU part 0xd8b · capacity 380 / CPU part 0xd8b · capacity 380 / CPU part 0xd8b · capacity 760 / CPU part 0xd8c · capacity 1024"
    && direct.cpu.map(M.facts).join() === viaCore.cpu.map(M.facts).join(), "the kernel's CPU part and capacity, as read", viaCore.cpu.map(M.facts).join(" / "));

  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }))   /* opens Core's page (WebGL2) */;
  const errs = [];
  async function page(app, extra) {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    p.on("pageerror", e => errs.push(app + " pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error") errs.push(app + ": " + m.text().slice(0, 160)); });
    await p.exposeFunction("__runSh", s => /policy\*/.test(s) ? sh(s) : "");
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(f => {
      const run = function (id, s) { window.__runSh(String(s)).then(function (out) { window.__coreAsync && window.__coreAsync(id, { ok: 1, code: 0, out: out }); }); };
      window.MeridianAsync = { state: function () { return "1"; }, live: run, run: run };
      window.__mf.over["MeridianPhone.sysRead"] = function (q) { return /^\/sys\/kernel\/gpu\//.test(q) ? "" : (f[q] || ""); };
    }, files);
    if (extra) await p.addInitScript(extra.fn, extra.arg);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html")); await p.waitForTimeout(900);
    return p;
  }
  const strip = t => t.replace(/^.*?(Cluster)/, "$1");

  // Gaming: the live panel, the Advanced live card and the CPU controls
  {
    const p = await page("www_gaming");
    await p.evaluate(() => { const d = document.createElement("div"); d.id = "tbox"; d.innerHTML = G4.livePanel("tl"); document.body.prepend(d); G4.bindLive("tl"); G4.tele.start(2000); });
    await p.waitForFunction(() => G4.tele.last && G4.tele.last.clk && G4.tele.last.clk.cpu.length === 4, null, { timeout: 12000 }).catch(() => {});
    await p.evaluate(() => document.querySelector('#tl [data-g4cpu]').click()); await p.waitForTimeout(250);
    const live = await p.evaluate(() => ({ heads: Array.from(document.querySelectorAll("#tl .g4cl > small")).map(e => e.textContent), clk: Array.from(document.querySelectorAll("#tl .g4clk")).map(e => e.textContent),
      cores: Array.from(document.querySelectorAll("#tl .g4cl")).map(g => g.querySelectorAll(".g4core").length), text: document.getElementById("tl").innerText }));
    same(live.heads.map((h, i) => h.split(" · ")[0] + ": " + live.clk[i]), "Gaming live panel");
    ok(live.cores.join() === "3,3,3,1", "Gaming live panel: each cluster holds its own cores (3, 3, 3, 1)", live.cores.join());
    ok(!INVENTED.test(live.text) && !/CPU part|capacity|\/sys\//.test(live.text), "Gaming live panel: no invented names, no CPU part, capacity or file lines", live.heads[0]);
    // the Advanced page (category drawer): live card and controls, with a scan that is stale (2688 everywhere) and lacks policy9
    const adv = await p.evaluate(() => {
      tune.ready = true; tune.access = { core: true, su: false, rish: false };
      tune.cpu = [0, 3, 6].map(function (i) { return { id: String(i), gov: "energy_aware", govs: "energy_aware performance", max: "2688000", min: "2592000", freqs: "400000 1248000 2016000 2304000 2688000" }; });
      G4.adv.cat = "cpu";
      const d = document.createElement("div"); d.id = "advbox"; d.innerHTML = G4.advancedHtml(); document.body.prepend(d);
      const ctl = tuneControls().filter(function (c) { return /^cpu(gov|max|min|seen)/.test(c.id); }).map(function (c) { return c.name + "=" + (c.readonly ? c.desc.split(".")[0] : c.curfmt ? c.curfmt(c.cur) : c.cur); });
      return { cells: Array.from(d.querySelectorAll("#g4catlive .g4cells > div")).map(function (x) { return x.querySelector("small").textContent; }), foot: Array.from(d.querySelectorAll("#g4catlive .g4clk")).map(function (x) { return x.textContent; }),
        sums: Array.from(d.querySelectorAll(".g4ctl summary")).map(function (x) { return x.textContent; }), ctl: ctl, text: d.innerText };
    });
    ok(adv.cells.slice(0, 4).join() === "Cluster 0-2,Cluster 3-5,Cluster 6-8,Cluster 9", "Gaming Advanced live card: one cell per policy", adv.cells.join());
    same(adv.foot, "Gaming Advanced live card lines");
    ok(adv.ctl.includes("CPU limit (cluster 0-2)=2304 MHz of 2764 MHz") && adv.ctl.includes("CPU minimum (cluster 3-5)=1248 MHz of 2764 MHz") && adv.ctl.includes("CPU limit (cluster 6-8)=2304 MHz of 3264 MHz"),
      "Gaming Advanced controls: named by their CPUs, values live (not the stored scan's 2688 / 2592), against the hardware max", adv.ctl.filter(c => /limit|minimum/.test(c)).join(" | "));
    ok(adv.ctl.some(c => /^Cluster 9=Now 2016 · Limit 2016 · Min 768 · Hardware max 3801 MHz$/.test(c)), "Gaming Advanced: policy9, missing from the scan, still shows (read live)", adv.ctl.filter(c => /9/.test(c)).join(" | "));
    ok(!adv.ctl.some(c => /max speed|2688|2592/.test(c)) && !INVENTED.test(adv.text), "Gaming Advanced: no 'max speed' for the limit, no stale values, no invented names");
    /* the prime-core switch (CPU hotplug) is root-only: it shows when root answers (2.5.1) */
    const prime = await p.evaluate(() => { const was = MeridianCap.has; MeridianCap.has = function () { return true; }; const n = (tuneControls().filter(function (c) { return c.id === "primecore"; })[0] || {}).name || ""; MeridianCap.has = was; return n; });
    ok(prime === "Highest-clock core (CPU 9)", "Gaming: the highest-clock core is found by measurement (cpu9, 3801 MHz)", prime);
    ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 340, "Gaming: fits 340 px");
    await p.close();
  }

  // Chat: the phone panel
  {
    const p = await page("www");
    if (await p.$("#xsclose")) await p.click("#xsclose");
    /* 3.0.35 Tweaks has no CPU page any more (the owner's choice); the old name opens Ports, which names no cluster */
    await p.evaluate(() => { PhonePage.section("cpu"); xsheet = "phone"; paint(); }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ cl: document.querySelectorAll(".x-clk").length, text: (document.querySelector(".x-sheet") || document.body).innerText }));
    ok(r.cl === 0 && !INVENTED.test(r.text), "Chat: no CPU page in Tweaks, no invented names");
    ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 340, "Chat: fits 340 px");
    await p.close();
  }

  // Parallel: the monitor
  {
    const p = await page("www_parallel");
    const out = sh(await p.evaluate(() => PH_MON)).split("==THR==")[0];
    const r = await p.evaluate(o => { const d = document.createElement("div"); d.style.width = "308px"; d.innerHTML = phMonHtml(o); document.body.prepend(d);
      return { cl: Array.from(d.querySelectorAll("[data-clk]")).map(e => e.textContent.replace(" · Now", ": Now")), text: d.innerText, w: d.scrollWidth }; }, out);
    same(r.cl, "Parallel monitor");
    ok(!INVENTED.test(r.text) && r.w <= 308, "Parallel monitor: no invented names, fits");
    await p.close();
  }

  // the Core screen (3D menu > Core): the helper answers MClock.SH
  {
    const ans = shOut.trim();
    const p = await page("hub", { fn: a => { window.HubNative = new Proxy({}, { get: function (o, k) { return function () {
      if (k === "coreInfo") return JSON.stringify({ phase: "CONNECTED", apps: [], log: [] });
      if (k === "coreStatus") return JSON.stringify({ avail: 4e9, total: 1.2e10, helper: 1, gpu: a });
      return "null"; }; } }); }, arg: ans });
    await p.evaluate(() => window.MeridianCorePage.open()); await p.waitForTimeout(600);
    const r = await p.evaluate(() => ({ big: document.getElementById("cp-cpu").textContent, cl: Array.from(document.querySelectorAll("#cp-cpu-s .cpcl")).map(e => e.textContent), text: document.getElementById("corepage").innerText }));
    ok(r.cl.length === 0, "Core screen: only the count; the clusters themselves are on Chat's Phone page");
    ok(r.big === "4 clusters" && !INVENTED.test(r.text), "Core screen: 4 clusters, no invented names", r.big);
    ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 340, "Core screen: fits 340 px");
    await p.close();
  }

  // no screen keeps the old grouping by top clock or the invented names in its code
  const code = ["out/assets/www_gaming/index.html", "out/assets/www/chat.js", "out/assets/www_parallel/index.html", "out/assets/hub/core.js"].map(f => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
  ok(!/'efficiency' : |"efficiency \(slow\)"|x\.kind = n === 1|G4\.clusters/.test(code), "no grouping by top clock and no invented names left in the code");

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
