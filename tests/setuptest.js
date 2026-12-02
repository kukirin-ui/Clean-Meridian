/* Meridian's setup on Core's page (3.0.00, apps/core/web/hub-setup.js): the card over the 3D menu while Core sets up the
   suite by itself, a button only when something needs the person (mobile data, Termux from F-Droid, the one line in
   Termux), then the one question about the preset (No is never asked again), and Settings › Presets with Download.
   Core is played (HubNative.setup). node tests/setuptest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function fake() {
  const S = window.__S = { calls: [], launched: [], steps: [
    { id: "aurora", title: "Aurora: voice, ears and wake word", why: "She speaks, hears you and wakes on her name.", state: "needs", detail: "mobile" },
    { id: "translator", title: "The Croatian translator", why: "Croatian for the models.", state: "waiting" },
    { id: "termux", title: "Termux", why: "It runs the models.", state: "waiting" },
    { id: "termuxsetup", title: "Termux's part", why: "Packages and the 0.6B.", state: "waiting" }],
    presets: [{ id: "qwen3.5-4b-meridian14", title: "Qwen3.5-4B with Meridian's 14 fine-tuned LoRA adapters", about: "Chat's own model.", installed: false, asked: false, available: true, gb: 2.7, busy: false }] };
  const st = () => JSON.stringify({ ok: true, steps: S.steps, presets: S.presets, presetRun: S.run || null });
  const hub = { setup: (op, j) => { const a = JSON.parse(j || "{}"); S.calls.push(op + " " + j);
      if (op === "go" && a.mobile) { S.steps[0].state = "running"; S.steps[0].detail = "Aurora's voice"; S.steps[0].progress = 0.4; }
      if (op === "answer") { S.presets[0].asked = true; if (a.yes) { S.presets[0].busy = true; S.run = { id: a.preset, detail: "6/7 Qwen3.5-4B", progress: 0.1 }; } }
      if (op === "preset") { S.presets[0].busy = true; S.run = { id: a.id, detail: "6/7 Qwen3.5-4B", progress: 0.2 }; }
      return st(); },
    launch: id => { S.launched.push(id); return true; }, copy: () => {} };
  window.HubNative = new Proxy(hub, { get: (t, k) => k in t ? t[k] : () => "" });
}

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); localStorage.setItem("meridian-aurora", JSON.stringify({ met: 1 }));   /* Aurora already met: her first meeting is assistanttest's, not this page's */ } catch (e) { } });
  await p.addInitScript(fake);
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await p.waitForTimeout(1500);
  const card = () => p.evaluate(() => (document.getElementById("setupcard") || {}).textContent || "");
  ok(/Setting up Meridian/.test(await card()) && /She speaks, hears you/.test(await card()), "the card says what Core is setting up, and why", await card());
  ok(/mobile data/.test(await card()), "on mobile data it waits, and says so", await card());
  await p.click('#setupcard [data-su="go-mobile"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __S.calls.some(c => /^go .*"mobile":true/.test(c))) && /Aurora's voice 40%/.test(await card()), "one tap: it downloads now, with its progress");
  await p.evaluate(() => { __S.steps[0].state = "done"; __S.steps[1].state = "done"; __S.steps[2].state = "needs"; __S.steps[2].detail = "termux"; }); await p.waitForTimeout(1700);
  ok(/Install Termux from F-Droid/.test(await card()), "no Termux: it says where it comes from", await card());
  await p.click('#setupcard [data-su="get-termux"]');
  ok(await p.evaluate(() => __S.launched.includes("get-termux")), "Get Termux opens F-Droid's page");
  await p.evaluate(() => { __S.steps[2].detail = "connect"; }); await p.waitForTimeout(1700);
  ok(/Only Termux can allow this/.test(await card()) && await p.evaluate(() => !!document.querySelector('#setupcard [data-su="connect"]')), "then the one line in Termux, and why only Termux can allow it");
  await p.evaluate(() => { __S.steps.forEach(s => s.state = "done"); }); await p.waitForTimeout(1700);
  ok(/One question/.test(await card()) && /Qwen3.5-4B with Meridian's 14 fine-tuned LoRA adapters\?/.test(await card()) && /2.7 GB/.test(await card()), "all set up: the one question about the preset, with its size", await card());
  await p.click('#setupcard [data-su-no]'); await p.waitForTimeout(300);
  ok(!(await p.evaluate(() => !!document.getElementById("setupcard"))), "No: the question goes away");
  await p.waitForTimeout(1700);
  ok(!(await p.evaluate(() => !!document.getElementById("setupcard"))), "and is not asked again");
  ok(await p.evaluate(() => /Everything Meridian needs is on the phone/.test(document.getElementById("setupbox").textContent)), "Settings › Meridian setup: everything is on the phone");
  ok(await p.evaluate(() => !!document.querySelector("#presetbox [data-su-dl]")), "Settings › Presets keeps a Download");
  await p.evaluate(() => document.querySelector("#presetbox [data-su-dl]").click()); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __S.calls.some(c => /^preset .*qwen3.5-4b-meridian14/.test(c)) && /6\/7 Qwen3.5-4B 20%/.test(document.getElementById("presetbox").textContent)), "Download: it comes down, with its progress");
  await p.evaluate(() => { __S.presets[0].installed = true; __S.presets[0].busy = false; __S.run = null; }); await p.waitForTimeout(1700);
  ok(await p.evaluate(() => /On the phone/.test(document.getElementById("presetbox").textContent)), "on the phone: shown as such (read from its files)");
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
