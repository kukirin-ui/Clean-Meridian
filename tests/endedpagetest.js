/* 3.0.30 a page Android ended: the Flight recorder names the real cause from the memory guard's reading ("guard",
   MemoryGovernor.forRecord()) instead of the general rule, and says so honestly when a record has no reading.
   node tests/endedpagetest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (!c && x !== undefined ? "  | " + String(x).slice(0, 400) : "")); if (!c) fails++; };

const base = { app: "core", kind: "page", what: "had its page ended by Android (the WebView's renderer; Android says it did not crash)", renderer: "killed", freeMB: 3028, totalMB: 11631, lowMemory: false };
const lim = { lowPct: 15, criticalPct: 8, coreLowMB: 380, coreCriticalMB: 550, valid: true, source: "proc_meminfo", availMB: 3028, totalMB: 11631 };
const CASES = {
  core: Object.assign({}, base, { at: 1001, priority: 0, guard: Object.assign({}, lim, { state: "LOW", by: "core", pssMB: 412, availPct: 26.0, reason: "Core uses 412 MB" }) }),
  phone: Object.assign({}, base, { at: 1002, priority: 0, guard: Object.assign({}, lim, { state: "CRITICAL", by: "phone", pssMB: 210, availPct: 6.4, reason: "phone memory low (6.4% free)" }) }),
  android: Object.assign({}, base, { at: 1003, priority: 0, guard: Object.assign({}, lim, { state: "LOW", by: "android", pssMB: 230, availPct: 19.0, reason: "Android asked to trim (android trim 15)" }) }),
  normal: Object.assign({}, base, { at: 1004, priority: 2, guard: Object.assign({}, lim, { state: "NORMAL", by: "normal", pssMB: 205, availPct: 26.0, reason: "sample" }) }),
  old: Object.assign({}, base, { at: 1005, priority: 0 }),
  /* 3.0.30 rule: the page stays important; Android ended it anyway; who held the memory is listed */
  kept: Object.assign({}, base, { at: 1006, priority: 2, guard: Object.assign({}, lim, { state: "CRITICAL", by: "phone", pssMB: 240, availPct: 7.1, reason: "phone memory low (7.1% free)",
    top: [{ name: "com.samsung.android.app.spage", mb: 1174 }, { name: "com.meridian.core", mb: 240 }], topKind: "PSS", topAt: 1006 - 120000 }) })
};

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 360, height: 760 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) { } });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript((cases) => {
    const st = {}; Object.keys(cases).forEach(k => { st["crash/core:" + cases[k].at] = JSON.stringify(cases[k]); });
    window.MeridianData = { available: () => "1", get: (n, k) => st[n + "/" + k] || "", put: (n, k, v) => { st[n + "/" + k] = v; return "ok"; },
      list: (n) => { const o = {}; Object.keys(st).forEach(k => { if (k.indexOf(n + "/") === 0) o[k.slice(n.length + 1)] = st[k]; }); return JSON.stringify(o); },
      since: () => JSON.stringify({ rows: [] }), del: () => "ok", send: () => "" };
  }, CASES);
  await p.goto("file://" + path.join(ROOT, "out/assets/www_gaming/index.html"), { timeout: 60000 }); await p.waitForTimeout(1200);

  async function open(name) {
    return p.evaluate((c) => {
      document.querySelectorAll(".mdk-veil").forEach(v => v.remove());
      window.MeridianDeck.crash(c);
      const rec = [...document.querySelectorAll(".mdk-veil")].pop();
      const recText = rec ? rec.textContent : "";
      const why = rec && rec.querySelector("[data-why]"); if (why) why.click();
      const sheet = [...document.querySelectorAll(".mdk-veil")].pop();
      return { rec: recText, why: sheet ? sheet.textContent : "" };
    }, CASES[name]);
  }

  let r = await open("core");
  ok(/Memory guard then\s*low: Core held 412 MB \(low from 380 MB, critical from 550 MB\)/.test(r.rec), "the record shows the guard's reading", r.rec);
  ok(/Why this page went first/.test(r.why) && /Core had let Android end its page first \(older rule\): its memory guard was at low because Core itself held 412 MB/.test(r.why), "Core's own memory: named as the cause, with its limits", r.why);
  ok(/Core's own page is what grew/.test(r.why), "what helps fits the cause");
  ok(!/While memory is normal/.test(r.why), "no general rule that contradicts the reading");

  r = await open("phone");
  ok(/at critical because the phone had only 6.4% of its memory free \(low below 15%, critical below 8%\)/.test(r.why), "the phone's memory: named as the cause", r.why);
  ok(/Fewer models loaded at once/.test(r.why), "what helps: fewer models");

  r = await open("android");
  ok(/Android had just asked apps to free memory/.test(r.why), "Android's signal: named as the cause", r.why);

  r = await open("normal");
  ok(/memory guard was at normal, so the page was as important as Core itself; Android ended it because the phone needed the memory/.test(r.why), "at normal: Core kept the page important and says Android ended it anyway", r.why);

  r = await open("old");
  ok(/has no reading of the memory guard/.test(r.why) && /waived: Android was allowed to end it first/.test(r.why), "an old record says the cause is not known, and what waived means", r.why);
  ok(!/Memory guard then/.test(r.rec), "an old record shows no guard row");

  r = await open("kept");
  ok(/Core kept its page as important as itself; Android ended it anyway\. Its memory guard was at critical because the phone had only 7.1%/.test(r.why), "3.0.30 rule: the page stayed important, Android ended it anyway", r.why);
  ok(/Who held the memory\s*com\.samsung\.android\.app\.spage 1174 MB, com\.meridian\.core 240 MB \(Android's PSS list, 2 min before the page ended\)/.test(r.rec), "the record lists who held the memory", r.rec);
  ok(/Who held the memory/.test(r.why) && /never offered to Android first/.test(r.why), "the explanation lists them and says Meridian is never offered first", r.why);

  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
