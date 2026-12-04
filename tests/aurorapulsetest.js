/* 3.0.32 Aurora and the pulse (docs/plans/living-meridian.md steps 2-3): asked about a part of Meridian she answers from the
   organism table and its pulse in Health, without a model: a late part says how late, with Health to open; a dormant part
   says it does not run; a part that ran well says when. Asked here in Chat: she answers in every app.
   node tests/aurorapulsetest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 260) : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage();
  const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.addInitScript(() => {
    try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
    const now = Date.now(), H = 3600000;
    const health = { ok: true, needYou: 0, worthALook: 1, summary: "One thing is worth a look.", items: [],
      pulse: [
        { id: "core.caretaker", name: "Caretaker", state: "LATE", say: "Caretaker has not run for 50 h (it should run every day).", beat: { at: now - 50 * H, ok: true } },
        { id: "core.mining", name: "Rule mining", state: "DORMANT", say: null, beat: null },
        { id: "core.deepcheck", name: "Deep check", state: "OK", say: null, beat: { at: now - 3 * H, ok: true, note: "database ok, Trust Ledger verified" } }] };
    const kv = { "health/maint": JSON.stringify(health), "aurora/state": JSON.stringify({ met: 1, told: {} }) };
    window.MeridianData = new Proxy({ available: () => "1", get: (ns, k) => kv[ns + "/" + k] || null, put: (ns, k, v) => { kv[ns + "/" + k] = v; return "{\"ok\":true}"; } },
      { get: (t, k) => k in t ? t[k] : () => "" });
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(2500);
  const ask = async q => { await p.evaluate(q => MeridianAurora.hear(q, true), q); await p.waitForTimeout(500); return p.evaluate(() => { const m = document.getElementById("mau"); return m ? m.textContent : "(no bubble)"; }); };
  let t = await ask("what is the caretaker doing");
  ok(/Caretaker: Core's own upkeep/.test(t) && /has not run for 50 h/.test(t) && /Open Health \(it has a repair\)/.test(t), "a late part: what it is, how late, and Health with its repair", t.slice(-400));
  t = await ask("is the deep check fine");
  ok(/Deep check: Checks the knowledge database/.test(t) && /last ran 3 hours ago: database ok, Trust Ledger verified\./.test(t), "a part that ran well: when, and what it found", t.slice(-300));
  t = await ask("what does mining do");
  ok(/Rule mining: Kernel\.Unify/.test(t) && /does not run yet/.test(t), "a dormant part says it does not run, never that it is active", t.slice(-300));
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
