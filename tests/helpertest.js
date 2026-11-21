/* 3.0.00: Gaming's Smart gaming. Core's flight recorder is a stand-in (a recording written the way GamePosture's recorder writes
   it); the session analysis, the Sweet Spot Finder, the plan and the page are the real code.
   1. A baseline session is analysed: average FPS, 1% low from the frame times, watts, energy per frame, battery heat per
      minute, throttling, who used the CPU, an app that came back. The target is learned; the plan tries the models first.
   2. A session with the models on the efficient cores holds the 1% low with less energy per frame: kept, reported to Core as
      an outcome, and the next plan tries the FPS cap. A session that drops the 1% low is undone.
   3. Play writes the profile Core applies (helper fields, the key the recorder carries) and the page draws.
   node tests/helpertest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

/* a recording: secs seconds at fps frames per second with one hitch per 10 s, watts, battery start and rise per minute */
function rec(o) {
  const L = ["H 1000 com.mobile.legends " + o.key + " SM-S942B", "LAYER SurfaceView[com.mobile.legends/x](BLAST)#9"];
  let stat = Array.from({ length: 8 }, () => [0, 0]), pg = 0, pm = 0, ts = 1;
  for (let s = 0; s < o.secs; s++) {
    const t = 1000 + s, iv = [];
    for (let k = 0; k < o.fps; k++) iv.push(+(1000 / o.fps).toFixed(2));
    iv[3] = o.hitch;   /* one slow frame a second: 1 in 60, inside the slowest 1% */
    L.push("S " + t + " 8333333 " + iv.join(" "));
    L.push("T " + t);
    stat = stat.map((c, i) => { const busy = i >= 4 ? 60 : 20; return [c[0] + busy, c[1] + (100 - busy)]; });
    stat.forEach((c, i) => L.push("cpu" + i + " " + c[0] + " 0 0 " + c[1] + " 0 0 0 0"));
    for (let i = 0; i < 8; i++) L.push("F " + i + " " + (i >= 4 ? 2800000 : 1200000));
    L.push("GB 55");
    const ua = -(o.watts / 3.9) * 1e6, temp = Math.round((o.bat0 + o.rise * s / 60) * 10);
    L.push("BAT " + ua.toFixed(0) + " 3900000 " + temp + " Discharging");
    pg += 280; pm += o.models; L.push("PG " + pg + " 0"); if (o.models) L.push("PM 4242 " + pm + " 0");
    if (s % 5 === 0) { L.push("Z skin-therm " + (36000 + s * 10)); L.push("TS " + (o.throttleAt && s >= o.throttleAt ? 1 : 0)); }
    if (s % 15 === 0 && s > 0) L.push("R com.facebook.katana");
  }
  return L.join("\n");
}

(async () => {
  const b = await chromium.launch(launchOpts()), p = await b.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => {
    try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) {}   /* no GPU here */
    window.__out = []; window.__saved = null;
    window.MeridianData = Object.assign(window.MeridianData || {}, { available: () => "1", get: () => "", put: () => "ok", list: () => "{}", watch: () => "ok", mirrorIndex: () => "null", mirrorSection: () => "",
      mind: (op, j) => { if (op === "stats") return '{"ok":true}'; window.__out.push([op, JSON.parse(j)]); return '{"ok":true,"id":"x"}'; } });
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_gaming/index.html")); await p.waitForTimeout(900);

  const R = await p.evaluate(([a, c, d]) => {
    const H = GHelper, base = H.analyze(a);
    base.pkg = "com.mobile.legends"; H.addSession(base);
    const plan1 = H.suggest("com.mobile.legends");
    const s2 = H.analyze(c); H.addSession(s2);
    const plan2 = H.suggest("com.mobile.legends");
    const s3 = H.analyze(d); H.addSession(s3);
    return { base, plan1, s2, plan2, s3, st: H.state().games["com.mobile.legends"], out: window.__out };
  }, [rec({ key: "m=keep,fps=0,gm=0,hz=0,ds=0", secs: 300, fps: 60, hitch: 50, watts: 6.2, bat0: 33, rise: 0.9, models: 90, throttleAt: 240 }),
      rec({ key: "m=efficient,fps=0,gm=0,hz=0,ds=0", secs: 300, fps: 60, hitch: 34, watts: 5.1, bat0: 33, rise: 0.6, models: 40 }),
      rec({ key: "m=efficient,fps=60,gm=0,hz=0,ds=0", secs: 300, fps: 40, hitch: 70, watts: 4.0, bat0: 33, rise: 0.4, models: 40 })]);

  const B = R.base;
  const want = 60 * 1000 / (59 * 16.67 + 50);
  ok(Math.abs(B.fps - want) < 0.3 && Math.abs(B.low1 - 20) < 0.2 && Math.abs(B.p99 - 50) < 0.5, "baseline: average FPS from the frame times, 1% low from the 50 ms hitches", B.fps.toFixed(1) + " / " + B.low1.toFixed(1) + " (" + B.p99 + " ms)");
  ok(Math.abs(B.w - 6.2) < 0.05 && Math.abs(B.jpf - 6.2 / 60) < 0.005, "watts and energy per frame from the battery's current and voltage", B.w.toFixed(2) + " W, " + (B.jpf * 1000).toFixed(0) + " mJ");
  ok(Math.abs(B.bat.slope - 0.9) < 0.05 && B.throttle && Math.abs(B.throttle.at - 240) < 6, "heat rise per minute and the moment throttling began", B.bat.slope.toFixed(2) + " °C/min, throttled at " + B.throttle.at + " s");
  ok(B.gameCpu > 0 && B.modelCpu > 0 && B.restarts["com.facebook.katana"] >= 2 && B.cores.length === 8 && B.cores[5].load > B.cores[1].load, "who used the CPU, per core load, and an app that kept coming back");
  ok(R.st.target === 45, "the target is learned: with this much stutter, the highest standard rate its average reached", "target " + R.st.target);
  ok(R.plan1.next === "models" && R.plan1.models === "efficient", "the first change tried: Chat's models off the game's cores");
  ok(/^kept/.test(R.s2.verdict) && R.st.tried.models.ok, "less energy per frame at the same 1% low: kept", R.s2.verdict);
  ok(R.out.some((o) => o[0] === "outcome" && o[1].action === "posture:models" && o[1].reward === 1 && o[1].learner === "gaming"), "the verdict reached Core as a learner outcome");
  ok(R.plan2.next === "fps" && R.plan2.models === "efficient" && R.plan2.fps === R.st.target, "the next plan keeps what worked and tries the FPS cap", JSON.stringify(R.plan2));
  ok(/^undone/.test(R.s3.verdict) && R.st.tried.fps.ok === false && R.st.base === "m=efficient,fps=0,gm=0,hz=0,ds=0", "a cap that drops the 1% low is undone; the working setup stays", R.s3.verdict);

  /* 3. Play writes Core's profile; the page draws */
  const P = await p.evaluate(async () => {
    window.MeridianPhone = Object.assign(window.MeridianPhone || {}, { openApp: (x) => { window.__opened = x; }, profilesSave: (j) => { window.__prof = j; }, profilesLoad: () => window.__prof || "[]", profilesWatch: () => {}, profilesStatus: () => '{"watch":true}' });
    await GHelper.play("com.mobile.legends", { models: "pause", fps: 0, gameMode: 3, downscale: 0, refresh: 60, dnd: "alarms", close: ["com.facebook.katana"] });
    const prof = gpLoad().filter((x) => x.pkg === "com.mobile.legends")[0];
    view = "tools"; more = "helper"; render();
    return { prof, opened: window.__opened, page: document.querySelector("#gh") ? document.querySelector("#gh").textContent : "" };
  });
  ok(P.prof && P.prof.helper.models === "pause" && P.prof.helper.dnd === "alarms" && P.prof.helper.record === true && P.prof.helper.key === "m=pause,fps=0,gm=3,hz=60,ds=0" && P.prof.kill.indexOf("com.facebook.katana") >= 0 && P.opened === "com.mobile.legends",
    "Play writes the profile Core applies (with the key the recorder carries) and starts the game", P.prof && P.prof.helper.key);
  ok(/The least power that still holds the game/.test(P.page) && /Throttle forecast/.test(P.page) && /Silicon Fingerprint/.test(P.page), "the Smart gaming page draws");
  ok(!errs.length, "no page errors", errs.join(" | ").slice(0, 300));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
