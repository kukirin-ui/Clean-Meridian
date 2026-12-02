/* Report a problem: the same form in all five apps, reached from Settings. It shows the whole report before
   anything leaves; both ways out are plain links (GitHub new issue on kukirin-ui/meridian-releases, or email),
   opened only by the person's tap; nothing is sent by the app; the page under it does not move.
   node tests/reporttest.js      (needs the Node playwright package) */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const APPS = [["Chat", "www"], ["Gaming", "www_gaming"], ["Parallel", "www_parallel"], ["NullCloud", "www_nullcloud"], ["Core", "hub"]];
const UA = "Mozilla/5.0 (Linux; Android 16; SM-S947B Build/BP2A.250605.031; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/141.0.0.0 Mobile Safari/537.36";

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));   /* Core's page needs WebGL2; the apps here use reduced motion */
  for (const [name, dir] of APPS) {
    const ctx = await b.newContext({ viewport: { width: 360, height: 760 }, reducedMotion: "reduce", userAgent: UA });
    const p = await ctx.newPage();
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    const nav = []; p.on("request", r => { if (/github\.com|mailto:/.test(r.url())) nav.push(r.url()); });
    if (dir === "hub") {
      await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "reduce" })); } catch (e) {} window.HubNative = { appVersion: () => "2.5.1", copy: t => { window.__copied = t; }, haptic: () => {}, launch: () => false, coreInstalled: () => true, coreInfo: () => "{}", coreStatus: () => "{}" }; });
    } else {
      await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
      await p.addInitScript(() => { window.__mf.over["MeridianPhone.version"] = () => "2.5.1"; window.__mf.over["MeridianPhone.copy"] = t => { window.__copied = t; }; });
    }
    await p.goto("file://" + path.join(ROOT, "out/assets", dir, "index.html"), { waitUntil: "domcontentloaded" }); await p.waitForTimeout(1500);
    /* Settings, the way the person gets there */
    if (dir === "hub") await p.evaluate(() => document.getElementById("gear").click());
    else await p.evaluate(() => { if (typeof window.mshellSettings === "function") window.mshellSettings(); else { const g = document.querySelector('[data-go="settings"]'); if (g) g.click(); } });
    await p.waitForTimeout(500);
    const btn = await p.$("[data-mrep-open]");
    ok(!!btn && await btn.isVisible(), name + ": Settings shows Report a problem");
    if (!btn) { await ctx.close(); continue; }
    await p.evaluate(() => { setTimeout(function () { throw new Error("Test failure for the report"); }, 0); }); await p.waitForTimeout(100);
    const before = await p.evaluate(() => { const s = document.scrollingElement; const w = document.querySelector(".winbody"); return [s ? s.scrollTop : 0, w ? w.scrollTop : 0]; });
    await p.evaluate(() => document.querySelector("[data-mrep-open]").click()); await p.waitForTimeout(200);
    ok(await p.$("#mrep") !== null, name + ": the form opens");
    ok(await p.evaluate(() => document.getElementById("mrep-gh").getAttribute("aria-disabled") === "true"), name + ": nothing to send until something is written");
    ok(await p.evaluate(() => document.activeElement === document.body || !document.getElementById("mrep").contains(document.activeElement)), name + ": no field is focused by itself (the keyboard stays down)");
    await p.fill("#mrep-t", "Model does not start");
    await p.fill("#mrep-w", "I tapped Start & nothing happened #1");
    const r = await p.evaluate(() => ({ pv: document.getElementById("mrep-pv").textContent, gh: document.getElementById("mrep-gh").href, mail: document.getElementById("mrep-mail").href, dis: document.getElementById("mrep-gh").getAttribute("aria-disabled"), err: !!document.getElementById("mrep-e") }));
    ok(r.pv.indexOf("[" + name + "] Model does not start") === 0, name + ": the title names the app", r.pv.split("\n")[0]);
    ok(/App: \w+ 2\.5\.1/.test(r.pv) && /Android: 16/.test(r.pv) && /Model: SM-S947B/.test(r.pv), name + ": app, version, Android and model are in the report", r.pv.match(/\*\*Phone\*\*[\s\S]*?(?=\n\n|$)/));
    ok(r.err && /Test failure for the report/.test(r.pv), name + ": the last error is offered and shown");
    ok(r.dis === "false" && r.gh.indexOf("https://github.com/kukirin-ui/meridian-releases/issues/new?title=") === 0 && decodeURIComponent(r.gh).indexOf("I tapped Start & nothing happened #1") > 0, name + ": the GitHub link carries the report, encoded");
    ok(r.mail.indexOf("mailto:kalyx.solutions@proton.me?subject=") === 0, name + ": the email link carries it too");
    await p.evaluate(() => document.getElementById("mrep-e").click()); await p.waitForTimeout(50);
    ok(await p.evaluate(() => !/Test failure for the report/.test(document.getElementById("mrep-pv").textContent)), name + ": unticked, the error is left out");
    await p.click("#mrep-copy"); await p.waitForTimeout(50);
    ok(await p.evaluate(() => /^\[\w+\] Model does not start/.test(window.__copied || "")), name + ": Copy the report copies it");
    ok(nav.length === 0, name + ": nothing was sent by the app", nav.join(" "));
    await p.click("[data-mrep-close]"); await p.waitForTimeout(80);
    const after = await p.evaluate(() => { const s = document.scrollingElement; const w = document.querySelector(".winbody"); return [s ? s.scrollTop : 0, w ? w.scrollTop : 0]; });
    ok(await p.$("#mrep") === null && after.join() === before.join(), name + ": Close leaves the page where it was");
    ok(!errs.filter(e => !/Test failure for the report/.test(e)).length, name + ": no page errors", errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(fails ? fails + " failed" : "all ok"); process.exit(fails ? 1 : 0);
})();
