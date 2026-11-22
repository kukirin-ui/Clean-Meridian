/* The 3.0.00 audit fixes (R2-R5; R1 is NcNetTest.java).
   R2: Chat, Gaming, Parallel and NullCloud allow only their own scripts: every inline block of the assembled page runs (its
       hash is in the policy), nothing is refused, and a script injected into the page does not run.
   R3: Core's page has no file access.  R4: Core's MainActivity is not exported.  R5: no PendingIntent code from hashCode().
   node tests/audittest.js      (after python3 tools/assemble.py; needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const rd = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  for (const [name, dir] of [["Chat", "www"], ["Gaming", "www_gaming"], ["Parallel", "www_parallel"], ["NullCloud", "www_nullcloud"]]) {
    const html = rd("out/assets/" + dir + "/index.html");
    const policy = (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/) || [])[1] || "";
    ok(/script-src 'self'/.test(policy) && !/unsafe-inline'[^;]*;/.test(policy.match(/script-src[^;]*;/)[0]), name + ": scripts only from the app and by hash");
    const ctx = await b.newContext({ viewport: { width: 360, height: 760 }, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    const refused = [];
    p.on("console", (m) => { if (/Content Security Policy/.test(m.text())) refused.push(m.text().slice(0, 160)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.goto("file://" + path.join(ROOT, "out/assets", dir, "index.html"), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(1200);
    ok(!refused.length, name + ": every script of the page runs", refused.join(" | "));
    const injected = await p.evaluate(() => new Promise((res) => {
      window.__injected = false;
      const s = document.createElement("script"); s.textContent = "window.__injected = true"; document.body.appendChild(s);
      setTimeout(() => res(window.__injected), 300);
    }));
    ok(injected === false, name + ": an injected script does not run");
    await ctx.close();
  }
  await b.close();

  const hub = rd("apps/core/android/core/src/main/java/com/meridian/hub/HubActivity.java");
  ok(/setAllowFileAccess\(false\)/.test(hub) && !/setAllowFileAccess\(true\)/.test(hub), "R3: Core's page has no file access");
  const man = rd("apps/core/android/core/src/main/AndroidManifest.xml");
  ok(/android:name="app\.meridian\.core\.MainActivity"\s+android:exported="false"/.test(man), "R4: Core's MainActivity is not exported");
  ok(/android:name="app\.meridian\.core\.OpenPairing"[\s\S]{0,200}android:permission="com\.meridian\.permission\.FAMILY_PREFS"/.test(man), "R4: family apps still open pairing through the guarded alias");
  const work = rd("apps/core/android/core/src/main/java/com/meridian/core/work/WorkService.java");
  ok(!/getBroadcast\(this, \([^)]*\)\.hashCode\(\)/.test(work) && (work.match(/getBroadcast\(this, REQ\.getAndIncrement\(\)/g) || []).length === 2, "R5: each PendingIntent has its own request code");

  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
