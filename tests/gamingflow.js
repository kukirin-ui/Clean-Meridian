/* Gaming end to end with a simulated phone. Phone size 340 x 740.
   - Advanced: a CPU limit you pick is written to the phone (a fake sysfs, the script runs in a real shell through the
     Core helper stand-in), the screen reads it back, and Reset puts the old value back
   - Benchmark: a CPU run through the native bench gives a score that lands in the history
   - Speed test: ping, down and up from the phone's test
   - Game profiles: a detected game gets a profile with your settings, saved to the phone, and it can be deleted
   node tests/gamingflow.js */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "gflow-")), R = path.join(TMP, "phone"), HOME = path.join(TMP, "home");
fs.mkdirSync(HOME, { recursive: true });
const W = (p, v) => { const f = path.join(R, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v + "\n"); };
const RD = p => fs.readFileSync(path.join(R, p), "utf8").trim();
[[0, "0 1 2", 2764000], [3, "3 4 5", 2764000]].forEach(([n, cpus, hw]) => {
  const d = "sys/devices/system/cpu/cpufreq/policy" + n + "/";
  W(d + "related_cpus", cpus); W(d + "scaling_cur_freq", 2208000); W(d + "scaling_max_freq", 2304000); W(d + "scaling_min_freq", 400000); W(d + "cpuinfo_max_freq", hw);
  W(d + "scaling_governor", "energy_aware"); W(d + "scaling_available_governors", "energy_aware performance"); W(d + "scaling_available_frequencies", "400000 1248000 2016000 2304000 2764000");
});
const sh = s => { s = String(s).split("/sys/").join(R + "/sys/").split("/proc/").join(R + "/proc/");
  try { return execFileSync("sh", ["-c", s], { encoding: "utf8", timeout: 20000, env: Object.assign({}, process.env, { HOME }), stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { return String(e.stdout || "") + String(e.stderr || ""); } };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
  await p.exposeFunction("__runSh", s => sh(s));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => {
    const run = function (id, s) { window.__runSh(String(s)).then(function (out) { window.__coreAsync && window.__coreAsync(id, { ok: 1, code: 0, out: out, exit: 0 }); }); };
    window.MeridianAsync = { state: function () { return "1"; }, live: run, run: run };
    const S = window.__g = { bench: 0, speed: 0, profiles: "[]" };
    const o = window.__mf.over;
    o["MeridianPhone.benchNativeStart"] = function () { S.bench = 1; return "started"; };
    o["MeridianPhone.benchNativeStatus"] = function () { return JSON.stringify(S.bench++ < 3 ? { status: "running" } : { status: "done", result: { score: 4321, ops: 1e6 } }); };
    o["MeridianPhone.startSpeed"] = function () { S.speed = 1; return "ok"; };
    o["MeridianPhone.speedStatus"] = function () { return S.speed++ < 2 ? "run" : JSON.stringify({ ok: true, ping: 23, downBytes: 25e6, downMs: 2000, upBytes: 5e6, upMs: 2000 }); };
    o["MeridianPhone.installedApps"] = function () { return JSON.stringify([{ pkg: "com.example.racer", label: "Racer", game: true }, { pkg: "com.example.notes", label: "Notes" }]); };
    o["MeridianPhone.profilesLoad"] = function () { return S.profiles; };
    o["MeridianPhone.profilesSave"] = function (j) { S.profiles = j; return "ok"; };
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_gaming/index.html")); await p.waitForTimeout(900);
  const W8 = ms => p.waitForTimeout(ms || 200);

  /* 1. Advanced: write a CPU limit, read it back, reset */
  await p.evaluate(() => { tune.ready = true; tune.access = { core: true, su: false, rish: false };
    tune.cpu = [0, 3].map(function (i) { return { id: String(i), gov: "energy_aware", govs: "energy_aware performance", max: "2304000", min: "400000", freqs: "400000 1248000 2016000 2304000 2764000" }; });
    goNav({ view: "tools", more: "tuning", openCmd: "" }); });
  await W8(500);
  const ctl = await p.evaluate(() => { const c = tuneControls().find(function (x) { return x.id === "cpumax0"; }); return c ? { name: c.name, opts: (c.options || c.opts || []).length } : null; });
  ok(!!ctl, "Advanced has the CPU limit for cluster 0-2", ctl && ctl.name);
  await p.evaluate(() => { G4.adv.cat = "cpu"; render(); }); await W8(300);
  const set = await p.evaluate(() => { const i = document.getElementById("in-cpumax0"); if (!i) return "no input"; i.value = "2016000"; i.dispatchEvent(new Event("change", { bubbles: true })); tuneApply("cpumax0"); return "ok"; });
  await W8(200);
  ok(set === "ok" && await p.evaluate(() => !document.getElementById("sheet").hidden && /2016000/.test(document.getElementById("askcmd").value)), "Apply shows the exact command before it runs", set);
  await p.click("#askrun"); await p.waitForFunction(() => /2016|Applied|applied/.test((document.getElementById("tunenote") || {}).textContent || "") || /2016/.test((document.getElementById("cur-cpumax0") || {}).textContent || ""), null, { timeout: 15000 }).catch(() => null); await W8(300);
  ok(RD("sys/devices/system/cpu/cpufreq/policy0/scaling_max_freq") === "2016000", "the limit is written to the phone", RD("sys/devices/system/cpu/cpufreq/policy0/scaling_max_freq"));
  ok(RD("sys/devices/system/cpu/cpufreq/policy3/scaling_max_freq") === "2304000", "the other cluster is untouched");
  ok(/2016/.test(await p.evaluate(() => (document.getElementById("cur-cpumax0") || {}).textContent || "")), "the screen reads the new value back", await p.evaluate(() => (document.getElementById("cur-cpumax0") || {}).textContent));
  const reset = await p.evaluate(() => { const b = document.querySelector('[data-treset="cpumax0"], [data-reset="cpumax0"], #reset-cpumax0'); if (b) { b.click(); return "button"; } if (typeof tuneReset === "function") { tuneReset("cpumax0"); return "fn"; } return ""; });
  if (reset) { await W8(200); if (await p.$("#askrun")) await p.click("#askrun").catch(() => {}); await p.waitForTimeout(1500); }
  ok(reset && RD("sys/devices/system/cpu/cpufreq/policy0/scaling_max_freq") === "2304000", "Reset puts the old value back", reset + " " + RD("sys/devices/system/cpu/cpufreq/policy0/scaling_max_freq"));

  /* 2. Benchmark */
  await p.evaluate(() => goNav({ view: "tools", more: "bench", openCmd: "" })); await W8(300);
  await p.click('[data-bench="cpu1"]');
  await p.waitForFunction(() => benchLoad().length > 0, null, { timeout: 20000 }).catch(() => null); await W8(300);
  ok(await p.evaluate(() => benchLoad().length === 1 && benchLoad()[0].score > 0), "a CPU run gives a score and lands in the history", await p.evaluate(() => JSON.stringify((benchLoad()[0] || {}).score)));

  /* 3. Speed test */
  await p.evaluate(() => goNav({ view: "home", more: "menu", openCmd: "" })); await W8(300);
  await p.click("#speed"); await p.waitForTimeout(2200);
  const sp = await p.evaluate(() => document.getElementById("main").innerText.match(/Ping[^\n]*/) ? document.getElementById("main").innerText.match(/Ping[^\n]*/)[0] : "");
  ok(/Ping 23 ms · Down 100(\.0+)? Mb\/s · Up 20(\.0+)? Mb\/s/.test(sp), "Speed test shows ping, down and up", sp);

  /* 4. Game profiles */
  await p.evaluate(() => goNav({ view: "tools", more: "profiles", openCmd: "" })); await W8(300);
  ok(/Racer/.test(await p.evaluate(() => document.getElementById("main").innerText)), "the installed game is detected");
  await p.click("#gpadd"); await W8(300);
  await p.evaluate(() => { const s = document.getElementById("gp-pkg"); s.value = "com.example.racer"; s.dispatchEvent(new Event("change", { bubbles: true })); document.getElementById("gp-dnd").checked = true; document.getElementById("gp-bri").value = "200"; });
  await p.click("#gpsave"); await W8(300);
  const saved = await p.evaluate(() => JSON.parse(__g.profiles || "[]"));
  ok(saved.length === 1 && saved[0].pkg === "com.example.racer" && saved[0].dnd === true && Number(saved[0].brightness) === 200, "Save keeps the profile on the phone with your settings", JSON.stringify(saved));
  const del = await p.evaluate(() => { const b = document.querySelector('[data-gpdel], [data-gp-del], [data-gpdelete]'); if (!b) return false; b.click(); return true; });
  await W8(300); if (await p.$(".mf-yes")) { await p.click(".mf-yes"); await W8(300); }
  ok(del && (await p.evaluate(() => JSON.parse(__g.profiles || "[]").length)) === 0, "a profile can be deleted");

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
