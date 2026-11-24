/* Core's Settings > Knowledge (apps/core/web/hub-knowledge.js, 2026-11-16): the learned cards the apps share, and the owner's Merge
   review. HubNative and Core's shared data (MeridianData with since/putIf, as HubData.java gives it) are stand-ins. Phone size 340 x 740.
   Checked: the counts; similar cards are only listed; Merge joins a pair (one card stays, the other becomes a tombstone in Core that
   points to it); Keep both is not asked again; Merge all; the daily notice opens the review (HubNative.takeOpen); nothing changes
   without a tap; no page errors, no scrolling by itself, nothing wider than the screen.
   node tests/coreknowledge.js */
const path = require("path"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const now = Date.now();
const C = (id, title, method, extra) => Object.assign({ id, title, intent: title, method, category: "termux", from: "model:chat", rev: 1, upd: now - 1000, by: "chat", fp: "x:" + id }, extra || {});
const SEED = [
  C("L-a1", "pip install fails with ssl error", "pkg install openssl"),
  C("L-a2", "pip install fails with ssl error on termux", "pkg install python-pip openssl-tool", { from: "parallel", tier: "verified", confirms: { parallel: 2 } }),
  C("L-b1", "git clone fails with tls error", "pkg install ca-certificates"),
  C("L-b2", "git clone fails with tls", "pkg upgrade -y openssl"),
  C("L-c1", "npm install eacces permission denied", "npm config set prefix ~/.npm-global"),
  C("L-c2", "npm install fails with eacces", "use a prefix in your home"),
  C("L-d1", "ffmpeg cannot open the camera", "termux-setup-storage")
];
const NATIVE = ({ seed, open }) => {
  let asked = open;
  window.HubNative = { launch: () => true, haptic: () => "ok", copy: () => "ok", selfTest: () => "[]", coreStatus: () => JSON.stringify({ helper: "running", paired: true, apps: [] }),
    coreInfo: () => JSON.stringify({ version: "2.5.0", log: [] }), coreAction: () => "ok", pairNotify: () => "ok", releaseRam: () => "ok", parse: s => s,
    takeOpen: () => { const w = asked; asked = ""; return w; } };
  const db = {}; let last = 0; const tick = () => (last = Math.max(Date.now(), last + 1)); const ns = n => (db[n] = db[n] || {});
  seed.forEach(c => { ns("learned.c")[c.id] = { v: JSON.stringify(c), t: tick() }; });
  window.__core = db; window.__writes = 0;
  window.MeridianData = {
    available: () => "1", get: (n, k) => (ns(n)[k] ? ns(n)[k].v : ""), put: (n, k, v) => { window.__writes++; ns(n)[k] = { v, t: tick() }; return "ok"; }, watch: () => "ok",
    since: (n, c) => { const st = Number(String(c || "0").split("|")[0]) || 0; const rows = Object.keys(ns(n)).map(k => ({ k, v: ns(n)[k].v, t: ns(n)[k].t })).filter(r => r.t > st).sort((a, z) => a.t - z.t);
      return JSON.stringify({ rows, next: rows.length ? rows[rows.length - 1].t + "|" + rows[rows.length - 1].k : String(c || ""), more: false }); },
    putIf: (n, k, v, t) => { const cur = ns(n)[k], ct = cur ? cur.t : 0; if (String(ct) !== String(t)) return JSON.stringify({ conflict: true, v: cur && cur.v, t: String(ct) }); window.__writes++; const nt = tick(); ns(n)[k] = { v, t: nt }; return JSON.stringify({ ok: true, t: String(nt) }); }
  };
};
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }));
  const URL0 = "file://" + path.join(ROOT, "out/assets/hub/index.html");
  async function page(open) {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 } }); const p = await ctx.newPage(); const errs = [];
    p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
    await p.addInitScript(NATIVE, { seed: SEED, open: open || "" });
    await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "reduce" })); } catch (e) {} });
    await p.goto(URL0); await p.waitForTimeout(1500);
    return { p, ctx, errs };
  }
  const row = (p, id) => p.evaluate(i => { const r = (window.__core["learned.c"] || {})[i]; return r ? JSON.parse(r.v) : null; }, id);
  const tapIn = (p, sel) => p.evaluate(s => { const n = document.querySelector(s); if (n) n.click(); return !!n; }, sel);

  let { p, ctx, errs } = await page("");
  ok(await p.evaluate(() => !document.getElementById("prefs").classList.contains("on")), "without the notice, Settings stays closed");
  await p.click("#gear"); await p.waitForTimeout(300);
  const st0 = await p.evaluate(() => document.querySelector("#prefs .pane").scrollTop);
  let line = await p.textContent("#kline");
  ok(/7 learned cards \(1 verified on this phone\)\. 3 pairs look alike\./.test(line), "Settings > Knowledge: the counts", line);
  ok(await p.evaluate(() => window.__writes) === 0 && await p.evaluate(() => document.querySelectorAll("#kpairs .kp").length) === 0, "nothing is listed or changed before a tap");
  await tapIn(p, "#kmerge"); await p.waitForTimeout(200);
  const pairs = await p.evaluate(() => [...document.querySelectorAll("#kpairs .kp")].map(x => x.innerText));
  ok(pairs.length === 3 && pairs.every(t => /STAYS/i.test(t) && /JOINS IT/i.test(t)), "Merge shows the 3 pairs, each with the card that stays and the one that joins it");
  ok(/pip install fails with ssl error on termux[\s\S]*JOINS IT[\s\S]*pip install fails with ssl error\n/i.test(pairs.find(t => /pip/.test(t)) || ""), "the card confirmed on the phone is the one that stays");
  ok(await p.evaluate(() => !document.getElementById("kall").hidden) && /Merge all 3/.test(await p.textContent("#kall")), "Merge all is offered for more than one pair");
  ok(await p.evaluate(() => window.__writes) === 0, "opening the review changed nothing");
  /* Keep both */
  await tapIn(p, '[data-kkeep="L-b1|L-b2"], [data-kkeep="L-b2|L-b1"]'); await p.waitForTimeout(200);
  const b1 = await row(p, "L-b1"), b2 = await row(p, "L-b2");
  ok((b1.distinct || []).includes("L-b2") && (b2.distinct || []).includes("L-b1") && !b1.deleted && !b2.deleted, "Keep both: both cards stay and remember each other in Core");
  ok(await p.evaluate(() => document.querySelectorAll("#kpairs .kp").length) === 2 && /Kept both/.test(await p.textContent("#kline")), "that pair is no longer listed");
  /* Merge one */
  await tapIn(p, '[data-kjoin="L-a2|L-a1"]'); await p.waitForTimeout(200);
  const a1 = await row(p, "L-a1"), a2 = await row(p, "L-a2");
  ok(a1.deleted && a1.mergedInto === "L-a2" && !a2.deleted && /openssl-tool/.test(a2.method) && /pkg install openssl/.test(a2.method), "Merge: L-a1 is a tombstone in Core pointing to L-a2, which now has both methods");
  ok(/6 learned cards/.test(await p.textContent("#kline")), "the count follows", await p.textContent("#kline"));
  ok(await p.evaluate(() => document.querySelector("#prefs .pane").scrollTop) === st0, "the review did not scroll the page by itself");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll("#kpairs .kc")].every(n => n.scrollWidth <= n.clientWidth + 1)), "340 px: nothing is wider than the screen");
  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await ctx.close();

  /* the daily notice was tapped: Core opens on the review; Merge all */
  ({ p, ctx, errs } = await page("knowledge"));
  ok(await p.evaluate(() => document.getElementById("prefs").classList.contains("on")) && await p.evaluate(() => document.querySelectorAll("#kpairs .kp").length) === 3, "the notice opens Settings on the review with the pairs listed");
  await tapIn(p, "#kall"); await p.waitForTimeout(300);
  line = await p.textContent("#kline");
  ok(/Merged 3 pairs/.test(line) && /4 learned cards/.test(line) && /No pairs look alike/.test(line), "Merge all: 3 pairs joined, 4 cards left", line);
  ok(await p.evaluate(() => { const m = document.getElementById("kmerge"); return m.hidden && getComputedStyle(m).display === "none"; }), "with no pairs left, the Merge button is not shown (it would do nothing)");
  const tombs = await p.evaluate(() => Object.values(window.__core["learned.c"]).map(r => JSON.parse(r.v)).filter(c => c.deleted).length);
  ok(tombs === 3, "Core holds 3 tombstones, so the other apps drop those cards too", tombs);
  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await ctx.close(); await b.close();
  console.log(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})();
