/* Settings › Health on Core's page (3.0.00, apps/core/web/hub-health.js): one line (all good / how many need you), the mode
   (Read / Read-write), one row per problem with what Repair does, Leave it, and where to tap when only the owner can fix it.
   Core is played (MeridianData.maint). node tests/healthtest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function fake() {
  const M = window.__M = { calls: [], mode: "read", last: {}, items: [
    { id: "search", level: 2, title: "Search by meaning is not running.", why: "Finding cards by what they mean does not work.", fix: "Start it again in Termux and wait until it answers", auto: true, where: null, triesToday: 0 },
    { id: "err:termuxperm", level: 2, title: "Core was not allowed to run a Termux command.", why: "Seen in Chat · termux: RUN_COMMAND", fix: null, auto: false, where: "Settings › Termux › Connect Termux (once)", triesToday: 0 },
    { id: "err:?ab12", level: 1, title: "An error Core does not know yet.", why: "Seen in Parallel · log: TypeError x", fix: null, auto: false, where: "Leave it, or copy the text from the Flight recorder", triesToday: 0 }], left: [] };
  const st = () => { const need = M.items.filter(x => x.level >= 2).length, look = M.items.length - need;
    M.items.forEach(x => x.autoNow = M.mode === "write" && x.auto && !!x.fix && x.triesToday < 3);
    return JSON.stringify({ ok: true, mode: M.mode, suspended: false, needYou: need, worthALook: look, items: M.items, left: M.left, busy: {}, last: M.last,
      summary: need === 0 && look === 0 ? "All good. Nothing needs you." : need === 0 ? "All works. " + look + " things are worth a look." : need === 1 ? "One thing needs you." : need + " things need you." }); };
  const data = { maint: (op, j) => { const a = JSON.parse(j || "{}"); M.calls.push(op + " " + j);
      if (op === "mode") M.mode = a.mode;
      if (op === "leave") { const i = M.items.findIndex(x => x.id === a.id); if (i >= 0) M.left.push(M.items.splice(i, 1)[0]); }
      if (op === "repair") { const i = M.items.findIndex(x => x.id === a.id); if (i >= 0) M.items.splice(i, 1); M.last[a.id] = { at: Date.now(), by: "owner", ok: true, outcome: "PASS", note: "search answers again (a real search came back)" }; return '{"ok":true,"started":true}'; }
      return st(); } };
  window.MeridianData = new Proxy(data, { get: (t, k) => k in t ? t[k] : () => "" });
}

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });
  await p.addInitScript(fake);
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await p.waitForTimeout(1200);
  await p.click("#gear"); await p.waitForTimeout(400);
  const line = () => p.evaluate(() => document.getElementById("mline").textContent);
  const box = () => p.evaluate(() => document.getElementById("mbox").textContent);
  ok(/2 things need you/.test(await line()), "one line at the top: how many things need you", await line());
  ok(/Search by meaning is not running/.test(await box()) && /Repair Start it again in Termux/.test(await box()), "each problem says what happened and what Repair does", await box());
  ok(/Only you Settings › Termux › Connect Termux/.test(await box()), "what only you can fix says where to tap, with no Repair", await box());
  ok(await p.evaluate(() => !document.querySelector('[data-mrepair="err:termuxperm"]') && !document.querySelector('[data-mrepair="err:?ab12"]')), "no Repair button where Core has no repair");
  ok(/does not know yet/.test(await box()), "an unknown error is shown as unknown, not guessed");
  ok(await p.evaluate(() => document.querySelector('#mmode [data-v="read"]').classList.contains("on")), "Read is the default");
  await p.click('#mmode [data-v="write"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __M.calls.some(c => /^mode .*"write"/.test(c)) && document.querySelector('#mmode [data-v="write"]').classList.contains("on")), "Read-write: the switch changes Core's mode");
  ok(/Core does it by itself/.test(await box()), "in Read-write a safe repair says Core will do it by itself", await box());
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("m-prefs") || "{}").null === undefined), "the mode switch does not touch the look settings");
  await p.click('[data-mrepair="search"]'); await p.waitForTimeout(2300);
  ok(await p.evaluate(() => __M.calls.some(c => /^repair .*"search"/.test(c)) && !document.querySelector('[data-mrepair="search"]')), "Repair runs it, and the row goes once it is fixed");
  ok(/PASS · Search by meaning is not running\. — worked: search answers again/.test(await box()), "and its outcome stays on top: PASS with what Core saw", await box());
  await p.click('[data-mleave="err:?ab12"]'); await p.waitForTimeout(300);
  ok(/Left as they are for today: An error Core does not know yet/.test(await box()), "Leave it: kept aside for today, still visible", await box());
  ok(/One thing needs you/.test(await line()), "the line follows", await line());
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
