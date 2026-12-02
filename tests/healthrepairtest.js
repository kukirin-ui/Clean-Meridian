/* 3.0.15 Settings › Health › Repair always shows that it runs and how it ended (Alen, S26: "when I press Repair nothing
   happens"). Core is played with a clock: a repair is busy for a few seconds with its steps (Maintenance.BUSY in state()),
   then writes its outcome (last). Before: "Repairing…" was painted over by the next read 2 s later and the outcome only
   appeared if the page still looked 90 s later. node tests/healthrepairtest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 900) : "")); if (!c) fails++; };

function fake() {
  const item = (id, title, fix) => ({ id, level: 2, title, why: "why", fix, auto: true, where: null, triesToday: 0 });
  const M = window.__M = { calls: [], busy: {}, last: {}, items: [
    item("search", "Search by meaning could not be started.", "Try to start it again in Termux and wait until it answers"),
    item("setup", "Setup stopped.", "Continue setup"),
    item("deepcheck", "The knowledge database needs a check.", "Check the knowledge database"),
    item("storage", "Storage is low.", "Run the upkeep")],
    plan: {
      search: { end: 5000, steps: [[0, "asking Termux to start it"], [1500, "the embedding model on port 8085 · 2 s"], [3500, "started (pid 7, try 1) (loading the model) · 4 s"]],
        outcome: "FAIL", note: "Android stopped the search server while it was starting (nothing in its log). Turn on Developer options › Disable child process restrictions, then tap Repair again.", gone: false },
      setup: { end: 2500, steps: [[0, "starting"]], outcome: "UNRESOLVED", note: "setup continues; not checked yet", gone: false },
      deepcheck: { end: 2000, steps: [[0, "starting"]], outcome: "PASS", note: "deep check: ok", gone: true },
      storage: null } };
  const st = () => {
    const now = Date.now();
    Object.keys(M.busy).forEach(id => { const b = M.busy[id], pl = M.plan[id], t = now - b.since;
      pl.steps.forEach(s => { if (t >= s[0]) b.step = s[1]; });
      if (t >= pl.end) { delete M.busy[id]; M.last[id] = { at: now, by: "owner", ok: pl.outcome === "PASS", outcome: pl.outcome, note: pl.note }; if (pl.gone) M.items = M.items.filter(x => x.id !== id); } });
    const items = M.items.map(x => Object.assign({}, x, M.last[x.id] ? { last: M.last[x.id] } : {}, M.busy[x.id] ? { busy: M.busy[x.id] } : {}));
    return JSON.stringify({ ok: true, mode: "read", suspended: false, needYou: items.length, worthALook: 0, items, left: [], busy: M.busy, last: M.last, summary: items.length + " things need you." });
  };
  const data = { maint: (op, j) => { const a = JSON.parse(j || "{}"); M.calls.push(op + " " + (a.id || ""));
    if (op === "repair") { if (M.plan[a.id] && !M.busy[a.id]) M.busy[a.id] = { since: Date.now(), by: "owner", step: "starting" }; return '{"ok":true,"started":true}'; }
    return st(); } };
  window.MeridianData = new Proxy(data, { get: (t, k) => k in t ? t[k] : () => "" });
}

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 400, height: 900 } });
  const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });
  await p.addInitScript(fake);
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await p.waitForTimeout(1200);
  await p.click("#gear"); await p.waitForTimeout(400);
  const box = () => p.evaluate(() => document.getElementById("mbox").textContent);
  const btn = id => p.evaluate(i => { const e = document.querySelector('[data-mrepair="' + i + '"]'); return e ? { t: e.textContent, d: e.disabled } : null; }, id);

  await p.click('[data-mrepair="search"]'); await p.waitForTimeout(150);
  let x = await btn("search");
  ok(x && x.d && x.t === "Repairing…", "the tap shows at once: Repairing…, and the button cannot be pressed twice", JSON.stringify(x));
  ok(await p.evaluate(() => !!document.querySelector(".hl-card .hl-busy i")), "a running mark with what it is doing");
  await p.waitForTimeout(2400);
  x = await btn("search");
  ok(x && x.d && x.t === "Repairing…", "still Repairing… after the next reads (before, the page painted Repair back after 2 s)", JSON.stringify(x));
  ok(/Repairing · the embedding model on port 8085/.test(await box()), "the step Core is on", await box());
  ok(/\d+ s/.test(await p.evaluate(() => document.querySelector(".hl-busy").textContent)), "and how long it has run");
  await p.click('[data-mrepair="search"]', { force: true }).catch(() => {});
  ok(await p.evaluate(() => __M.calls.filter(c => c === "repair search").length === 1), "a second tap while it runs starts nothing");
  await p.waitForTimeout(4500);
  const t = await box();
  ok(/FAIL · Search by meaning could not be started\. — did not help: Android stopped the search server/.test(t), "it ends with FAIL and the reason on top", t);
  ok(/Last repair just now by you: FAIL · did not help · Android stopped/.test(t), "the row says the same outcome", t);
  ok(/Disable child process restrictions/.test(t), "and what to do about it", t);
  x = await btn("search");
  ok(x && !x.d && x.t === "Repair", "Repair can be tapped again", JSON.stringify(x));

  await p.click('[data-mrepair="setup"]'); await p.waitForTimeout(4600);
  ok(/UNRESOLVED · Setup stopped\. — not sure yet: setup continues; not checked yet/.test(await box()), "a repair that only starts something says UNRESOLVED, not worked", await box());

  await p.click('[data-mrepair="deepcheck"]'); await p.waitForTimeout(4600);
  const d = await box();
  ok(/PASS · The knowledge database needs a check\. — worked: deep check: ok/.test(d) && !(await btn("deepcheck")), "PASS: the row goes and the outcome stays on top", d);

  await p.click('[data-mrepair="storage"]'); await p.waitForTimeout(1000);
  ok(/Repairing/.test(await box()), "a repair Core has not picked up yet still shows Repairing…");
  await p.waitForTimeout(9000);
  ok(/INFRASTRUCTURE_ERROR · Storage is low\. — could not run: Core did not start the repair/.test(await box()), "when Core never starts it, the page says so instead of showing nothing", await box());
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
