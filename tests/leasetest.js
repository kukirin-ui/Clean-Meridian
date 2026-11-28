/* The task lease (3.0.00): only Core works in the background; while Parallel's Auto feed runs, Core keeps Parallel working
   when you leave it. In a real page: the Deck asks for the lease when the Auto feed runs, renews it, and lets it go when
   it stops (the Auto feed is only read, never changed). In the sources: each app has the Lease service (only Core may
   attach), its pause leaves the page running while the lease is held, and Core attaches with BIND_IMPORTANT, says so in
   its notification and drops a lease that is not renewed.
   node tests/leasetest.js */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

(async () => {
  /* the sources */
  const smali = { chat: "apps/chat/android/smali/com/meridian/shell/MainActivity.smali", gaming: "apps/gaming/android/smali/com/meridian/shell/MainActivity.smali",
    parallel: "apps/parallel/android/smali/com/meridian/shell/MainActivity.smali", nullcloud: "apps/nullcloud/android/smali/com/meridian/nullcloud/MainActivity.smali" };
  Object.keys(smali).forEach(a => {
    const m = read(smali[a]).match(/\.method private mfPause\(\)V[\s\S]*?\.end method/)[0];
    ok(/Lease;->held\(\)Z[\s\S]*if-nez v0, :mf_none[\s\S]*WebView;->onPause/.test(m), a + ": its pause leaves the page running while a lease is held");
    ok(/<service android:name="com\.meridian\.port\.Lease" android:exported="true" android:permission="com\.meridian\.permission\.CORE"\/>/.test(read("apps/" + a + "/android/AndroidManifest.xml")), a + ": the Lease service, only Core may attach");
  });
  const ws = read("apps/core/android/core/src/main/java/com/meridian/core/work/WorkService.java");
  ok(/"lease"\.equals\(kind\)/.test(ws) && /BIND_AUTO_CREATE \| Context\.BIND_IMPORTANT/.test(ws) && /180000L/.test(ws) && /leaseText\(\)/.test(ws), "Core attaches with BIND_IMPORTANT, says so in its notification, drops a lease not renewed in three minutes");
  ok(/dropLease/.test(ws.match(/public void onDestroy\(\)[^\n]*/)[0]), "Core lets every lease go when its service ends");

  /* the page */
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage();
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => {
    window.__lease = []; window.__run = { running: false, started: 0, done: 0, opts: { cycles: 25 } };
    window.MeridianWork = { available: () => "1", app: () => "parallel", start: () => "ok", cancel: () => "ok", lease: (on, why) => { __lease.push([on, why]); return "ok"; } };
    Object.defineProperty(window, "MeridianAutoFeed", { configurable: true, get: () => ({ status: () => __run, on: () => () => { } }), set: () => { } });
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await p.waitForTimeout(1500);
  await p.evaluate(() => { __run = { running: true, started: 4, done: 3, opts: { cycles: 25 } }; document.dispatchEvent(new CustomEvent("meridian-autofeed", { detail: { event: "started" } })); });
  await p.waitForTimeout(200);
  let l = await p.evaluate(() => __lease.slice());
  ok(l.length === 1 && l[0][0] === true && l[0][1] === "Auto feed, case 4 of 25", "the Auto feed starts: the Deck asks Core for a lease, saying what runs", JSON.stringify(l));
  await p.evaluate(() => document.dispatchEvent(new CustomEvent("meridian-autofeed", { detail: { event: "case" } })));
  await p.waitForTimeout(200);
  ok(await p.evaluate(() => __lease.length === 1), "not asked again at every case (renewed once a minute)");
  await p.evaluate(() => { __run = { running: false, started: 25, done: 25, opts: { cycles: 25 } }; });
  await p.waitForTimeout(5200);
  await p.evaluate(() => document.dispatchEvent(new CustomEvent("meridian-autofeed", { detail: { event: "stopped" } })));
  await p.waitForTimeout(200);
  l = await p.evaluate(() => __lease.slice());
  ok(l.length === 2 && l[1][0] === false, "the Auto feed stops: the lease is let go", JSON.stringify(l));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
