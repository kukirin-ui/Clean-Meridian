/* 3.0.30: no part of an app is silently off.
   1. Build check (tools/assemble.py): a script that ships but nothing loads, or a <script src> whose file is missing, stops
      the build; a lazily loaded script must be named by its loader; a kept copy needs its reason.
   2. Start watch (meridian-start.js, loaded before every other script file of every assembled page; port.js stays first): every app starts with nothing failed, and a page with a missing
      script and one that throws while starting lists both in window.MeridianStart.failed; an error after the page has
      started is not counted.
   3. The check-in (meridian-mind.js) carries that list to Core as "miss".
   node tests/startwatchtest.js   (after python3 tools/assemble.py) */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

function py(code) {
  return execFileSync("python3", ["-c", "import sys; sys.path.insert(0, 'tools'); import assemble as A\n" + code], { cwd: ROOT, encoding: "utf8" }).trim();
}

(async () => {
  /* 1 the build check, on a scratch folder */
  {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "mw-"));
    fs.writeFileSync(path.join(d, "a.js"), "1"); fs.writeFileSync(path.join(d, "struct.js"), "1");
    fs.writeFileSync(path.join(d, "skill-trees.js"), "1"); fs.writeFileSync(path.join(d, "meridian-router.js"), "load('skill-trees.js')");
    const html = '<html><head></head><body><script src="a.js"></script><script src="meridian-router.js"></script><script src="gone.js"></script></body></html>';
    const out = JSON.parse(py("import json; print(json.dumps(A.check_scripts('parallel', %s, %s)))".replace("%s", JSON.stringify(d)).replace("%s", JSON.stringify(html))));
    ok(out.some(x => /struct\.js ships but nothing loads it/.test(x)), "1 a shipped script nothing loads stops the build (how meridian-struct.js was off)", out.join(" / "));
    ok(out.some(x => /index\.html loads gone\.js, which is not in the app/.test(x)), "1 a <script src> with no file stops the build");
    ok(!out.some(x => /skill-trees/.test(x)) && !out.some(x => /a\.js/.test(x)), "1 loaded and declared lazy scripts pass");
    fs.writeFileSync(path.join(d, "meridian-router.js"), "nothing");
    const out2 = JSON.parse(py("import json; print(json.dumps(A.check_scripts('parallel', %s, %s)))".replace("%s", JSON.stringify(d)).replace("%s", JSON.stringify(html))));
    ok(out2.some(x => /skill-trees\.js is declared as loaded by meridian-router\.js, which does not name it/.test(x)), "1 a lazy script its loader does not name stops the build");
    fs.writeFileSync(path.join(d, "cluster-switch.js"), "1");
    const out3 = JSON.parse(py("import json; print(json.dumps(A.check_scripts('parallel', %s, %s) + A.check_scripts('gaming', %s, %s)))".replace(/%s, %s/g, JSON.stringify(d) + ", " + JSON.stringify(html))));
    ok(out3.filter(x => /cluster-switch/.test(x)).length === 1, "1 a kept copy passes only in the app it is declared for");
    fs.rmSync(d, { recursive: true, force: true });
  }

  const b = await chromium.launch(launchOpts());
  /* 2 every assembled app starts with nothing failed */
  for (const dir of ["www", "www_gaming", "www_parallel", "www_nullcloud", "hub"]) {
    const page = path.join(ROOT, "out/assets", dir, "index.html");
    const html = fs.readFileSync(page, "utf8");
    const firstSrc = html.match(/<script[^>]*\bsrc="([^"]+)"/);
    ok(firstSrc && firstSrc[1] === "meridian-start.js" && /meridian start watch/.test(fs.readFileSync(path.join(ROOT, "out/assets", dir, "meridian-start.js"), "utf8")), "2 " + dir + ": the start watch is loaded before every other script file");
    const p = await b.newPage({ reducedMotion: "reduce" });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) { } });
    if (dir === "www") await p.addInitScript(chatSeed, { x: { choice: "", web: "off" } });
    await p.goto("file://" + page, { timeout: 60000 }); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => ({ has: !!window.MeridianStart, failed: (window.MeridianStart || {}).failed || null, up: window.MeridianStart && window.MeridianStart.started() }));
    ok(r.has && r.up && Array.isArray(r.failed) && r.failed.length === 0, "2 " + dir + ": every script started", JSON.stringify(r.failed));
    await p.close();
  }

  /* 2 a broken page: one script missing, one that throws while starting, one error after the start */
  {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "mw-"));
    fs.copyFileSync(path.join(ROOT, "out/assets/www_gaming/meridian-start.js"), path.join(d, "meridian-start.js"));
    const watch = '<script src="meridian-start.js"></script>';
    fs.writeFileSync(path.join(d, "throws.js"), "window.__before = 1; null.boom();");
    fs.writeFileSync(path.join(d, "fine.js"), "window.__fine = 1; setTimeout(function () { null.later(); }, 300);");
    fs.writeFileSync(path.join(d, "index.html"), "<html><head>" + watch + '</head><body><script src="missing.js"></script><script src="throws.js"></script><script src="fine.js"></script></body></html>');
    const p = await b.newPage();
    await p.goto("file://" + path.join(d, "index.html")); await p.waitForTimeout(900);
    const f = await p.evaluate(() => window.MeridianStart.failed.slice());
    ok(f.some(x => /^missing\.js: not found$/.test(x)), "2 a script that is not there is listed (not found)", f.join(" / "));
    ok(f.some(x => /^throws\.js: stopped while starting: /.test(x)), "2 a script that throws while starting is listed");
    ok(f.length === 2 && !f.some(x => /fine\.js/.test(x)), "2 an error after the page started is not counted (a bug in one action, not a missing part)");
    await p.close();
    fs.rmSync(d, { recursive: true, force: true });
  }

  /* 3 the check-in carries the list to Core */
  {
    const p = await b.newPage();
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(() => { window.MeridianData = Object.assign(window.MeridianData || {}, { available: () => "1", mind: () => '{"ok":true}' }); });
    await p.goto("file://" + path.join(ROOT, "out/assets/www_gaming/index.html")); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => {
      window.MeridianStart.failed.push("x.js: not found");
      const real = window.MeridianBus.publish; let rec = null;
      window.MeridianBus.publish = function (port, data) { if (/^tlm\.app\./.test(port)) rec = data; return { ok: true }; };
      const got = window.MeridianMind.checkIn(true);
      window.MeridianBus.publish = real;
      return { rec: rec, got: got };
    });
    const why = r.got && r.got.why ? r.got.why : "";
    ok(r.rec && Array.isArray(r.rec.miss) && r.rec.miss[0] === "x.js: not found", "3 the check-in sends the failed parts as miss", JSON.stringify(r.rec) + " " + why);
    await p.close();
  }
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
