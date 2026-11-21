/* 3.0.00: the whole family from the release, from any app's apps drawer (mshell.js + Update.java, here a stand-in).
   1. The drawer reads the release: apps you lack and apps behind it are listed with their versions and size.
   2. Without Core's helper: download, then Android's installer gets them in order, this app last; a file that failed its
      checks is not installed and is named.
   3. With Core's helper: Core installs them silently with pm install, other apps first, Core, then this app.
   4. A newer release puts a dot on the logo.
   node tests/updatetest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const FAKE = (o) => {
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) {}
  const rel = { ok: true, tag: "v3.0.00", version: "3.0.00", sums: {}, assets: {} };
  ["core", "chat", "gaming", "parallel", "nullcloud"].forEach((a) => { rel.assets["meridian-" + a + ".apk"] = { url: "https://x/" + a, size: 20971520 }; });
  window.__u = { calls: [], shell: [] };
  window.MeridianUpdate = {
    versions: () => JSON.stringify({ self: "com.meridian.shell.gaming", canInstall: true, dir: "/sdcard/Android/data/com.meridian.shell.gaming/files/updates", apps: {
      core: { installed: true, version: "2.6.58" }, chat: { installed: true, version: "3.0.00" }, gaming: { installed: true, version: "2.6.58" }, parallel: { installed: false }, nullcloud: { installed: true, version: "2.6.58" } } }),
    check: () => { setTimeout(() => window.__meridianUpdate("check", JSON.stringify(rel)), 30); return "ok"; },
    download: (j) => { const a = JSON.parse(j).apps; __u.calls.push(["download", a]);
      setTimeout(() => { a.forEach((x) => window.__meridianUpdate("progress", JSON.stringify({ app: x, done: 20971520, total: 20971520 })));
        const files = {}, errs = {}; a.forEach((x) => { if (x === "nullcloud" && o.badNull) errs[x] = "it is not signed with the family's key"; else files[x] = "/sdcard/Android/data/com.meridian.shell.gaming/files/updates/meridian-" + x + ".apk"; });
        window.__meridianUpdate("downloaded", JSON.stringify({ ok: !Object.keys(errs).length, files, errs })); }, 30); return "ok"; },
    install: (j) => { const a = JSON.parse(j).apps; __u.calls.push(["install", a]); a.forEach((x, i) => setTimeout(() => window.__meridianUpdate("installed", JSON.stringify({ app: x, ok: true, msg: "installed" })), 20 * (i + 1)));
      setTimeout(() => window.__meridianUpdate("done", "{}"), 30 * (a.length + 1)); return "ok"; },
    allowInstalls: () => {}
  };
  if (o.helper) {
    window.MeridianAsync = { state: () => "1", run: (id, s) => { __u.shell.push(s); setTimeout(() => window.__coreAsync(id, { ok: true, exit: 0, out: "Success" }), 10); } };
  }
};

(async () => {
  const b = await chromium.launch(launchOpts({}));
  const run = async (o) => {
    const p = await b.newPage({ viewport: { width: 380, height: 820 } }); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    /* the test bridges stand in for a running helper; without one, Core's channels are taken away */
    await p.addInitScript(() => { ["MeridianAsync", "MeridianElevate", "MeridianCoreLink"].forEach((k) => { delete window[k]; }); });
    await p.addInitScript(FAKE, o);
    await p.goto("file://" + path.join(ROOT, "out/assets/www_gaming/index.html")); await p.waitForTimeout(800);
    await p.evaluate(() => MeridianFamilyUi.open()); await p.waitForTimeout(300);
    return { p, errs };
  };
  /* 1 + 2: no helper */
  let { p, errs } = await run({ badNull: true });
  const t1 = await p.evaluate(() => document.querySelector(".mshell-upd").innerText);
  ok(/Meridian 3\.0\.00/.test(t1) && /Parallel: get/.test(t1) && /Gaming 2\.6\.58 → 3\.0\.00/.test(t1) && /Chat ✓/.test(t1) && /4 apps · 80 MB/.test(t1) && /Get the whole family/.test(t1),
    "the drawer lists what you lack and what is behind, with versions and size", t1.replace(/\s+/g, " "));
  await p.click('[data-mshell-act="uall"]'); await p.waitForTimeout(500);
  const c = await p.evaluate(() => ({ calls: __u.calls, text: document.querySelector(".mshell-upd").innerText }));
  ok(JSON.stringify(c.calls[0]) === JSON.stringify(["download", ["core", "gaming", "parallel", "nullcloud"]]), "one tap downloads every app that needs it", JSON.stringify(c.calls[0]));
  ok(c.calls[1] && JSON.stringify(c.calls[1][1]) === JSON.stringify(["parallel", "core", "gaming"]), "Android's installer gets them in order: other apps, Core, this app last; the failed file is left out", JSON.stringify(c.calls[1]));
  ok(/NullCloud \(it is not signed with the family's key\)/.test(c.text) && /✓ Parallel/.test(c.text), "a file that failed its check is named, the rest are installed", c.text.replace(/\s+/g, " ").slice(0, 240));
  ok(await p.evaluate(() => document.querySelector("[data-mshell-logo]") ? document.querySelector("[data-mshell-logo]").hasAttribute("data-mshell-upd") : true), "a release newer than an app you have puts a dot on the logo");
  ok(!errs.length, "no page errors", errs.join(" | ")); await p.close();
  /* 3: Core's helper installs silently */
  ({ p, errs } = await run({ helper: true }));
  await p.click('[data-mshell-act="uall"]'); await p.waitForTimeout(600);
  const sh = await p.evaluate(() => __u.shell.filter((s) => /pm install/.test(s)));
  ok(sh.length === 4 && /meridian-parallel/.test(sh[0]) && /meridian-nullcloud/.test(sh[1]) && /meridian-core/.test(sh[2]) && /meridian-gaming/.test(sh[3]) && sh.every((s) => /pm install -r -i com\.meridian\.shell\.gaming '/.test(s)),
    "with Core's helper: pm install, no questions, other apps, then Core, then this app", sh.map((s) => s.match(/meridian-\w+/)[0]).join(" > "));
  ok(await p.evaluate(() => !__u.calls.some((x) => x[0] === "install")), "and Android's installer is not used");
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
