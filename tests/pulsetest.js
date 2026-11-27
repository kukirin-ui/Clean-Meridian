/* meridian-pulse.js and the Deck's Pulse view (3.0.00): the suite watching itself and the world, read from Core's record
   (pulse.know, pulse.adapt, radar.item), the Mind's arms (models) and Core's telemetry (phone). Nothing measured twice.
   node tests/pulsetest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { withCorePack } = require("./corepack");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 260) : "")); if (!c) fails++; };

async function page(b, app) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on("pageerror", e => errs.push(app + ": " + e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript({ path: path.join(__dirname, "pulsefake.js") });
  await withCorePack(p);
  await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html")); await p.waitForTimeout(1500);
  return { p, errs };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const { p, errs } = await page(b, "www");

  const d = await p.evaluate(() => {
    const P = MeridianPulse, k = P.knowledge(), s = P.snapshot(true), h = P.history(60), g = P.growth(), m = P.models(), ad = P.adapters(), r = P.radar(10), ph = P.phone(), a = P.advice();
    return { cards: k && k.cards, snapDay: s && s.day, stored: !!MeridianData.get("pulse.know", P.day()), hist: h.length, week: !!(g && g.week), tools: m.tools && m.tools[0].name,
      slots: ad.map(x => x.slot + ":" + Math.round((x.rate7 || 0) * 100)).join(","), series: ad[0] && ad[0].series.length, radarTop: r[0] && r[0].title, radarStack: r[0] && r[0].stack, phone: ph && Math.round(ph.temp),
      adv: a.map(x => x.id).join(",") };
  });
  ok(d.cards > 3000 && d.snapDay && d.stored, "today's knowledge snapshot goes to Core (pulse.know)", JSON.stringify(d));
  ok(d.hist >= 30 && d.week, "the history and this week's growth are read back from Core", d.hist);
  ok(d.tools === "Qwen3.5-4B-Q4_K_M", "models are ranked from the Mind's arms (Model Lab's scores)", d.tools);
  ok(/localai:50/.test(d.slots) && d.series === 14, "each adapter: 7-day pass rate and a 14-day series, from Core's record", d.slots);
  ok(/llama\.cpp/.test(d.radarTop || "") && d.radarStack, "the Radar ranks what touches the tree and the phone's stack first", d.radarTop);
  ok(d.phone === 42, "the phone's heat is Core's telemetry, not a second reader", d.phone);
  ok(/adapter:localai/.test(d.adv) && /model:tools/.test(d.adv) && /release:/.test(d.adv), "the advisor turns the evidence into next steps", d.adv);

  /* folding Core's evr.adapter: only events newer than the last fold, kept as days */
  const f = await p.evaluate(() => {
    const now = Date.now();
    window.MeridianBus = window.MeridianBus || {}; MeridianBus.inbox = () => [{ from: "parallel", data: { slot: "code", kind: "pass", at: now } }, { from: "parallel", data: { slot: "code", kind: "fail", err: "boom", at: now + 1 } }];
    const n1 = MeridianPulse.fold(), n2 = MeridianPulse.fold();
    const day = JSON.parse(MeridianData.get("pulse.adapt", MeridianPulse.day() + "|code"));
    return { n1, n2, pass: day.pass, fail: day.fail, err: day.errs[0] };
  });
  ok(f.n1 === 2 && f.n2 === 0 && f.err === "boom", "adapter events are folded once into Core's days", JSON.stringify(f));

  /* the morning brief: one line per change, once a day, seen when Morning opens */
  const br = await p.evaluate(() => { MeridianData.del && MeridianData.del("radar.meta", "brief"); const b = MeridianPulse.brief(); return { n: b.lines.length, kinds: b.lines.map(x => x.kind).join(","), text: b.lines.map(x => x.text).join(" | "), due: b.due, h: new Date().getHours() }; });
  ok(br.n >= 2 && /knowledge/.test(br.kinds) && /radar|upgrades/.test(br.kinds), "the morning brief: what changed overnight, one line each", br.text);
  ok(br.h < 5 ? br.due === false : br.due === true, "the brief is due once a day from 05:00", JSON.stringify(br.due));

  /* the view: tabs, the bento, actions */
  await p.evaluate(() => MeridianDeck.open()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelector(".mdk-tile span").textContent === "Pulse"), "Pulse is the first tile of the Command deck");
  await p.click('.mdk-tile[data-tile="0"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector(".mdk-pv .pv-bento") && /Radar this morning/i.test(document.querySelector(".pv-page").textContent)), "Pulse opens on Morning: the bento, the Radar, the next steps");
  ok(await p.evaluate(() => !!document.querySelector(".pv-brief .pv-bl") && /42°/.test(document.querySelector(".pv-top .mdk-ph").textContent) && !/<span>Phone<\/span>/.test(document.querySelector(".pv-page").innerHTML)), "Morning opens with the brief; the phone is the chips in the top, not a second card");
  ok(await p.evaluate(() => !MeridianPulse.brief().due), "opening Morning marks the brief seen (in Core, for all apps)");
  for (const t of ["knowledge", "models", "adapters", "radar", "upgrades"]) {
    await p.click('[data-pt="' + t + '"]'); await p.waitForTimeout(150);
    ok(await p.evaluate(t => document.querySelector('[data-pt="' + t + '"]').classList.contains("on") && document.querySelector(".pv-page").textContent.length > 40, t), "the " + t + " tab shows its page");
  }
  ok(await p.evaluate(() => { const before = document.querySelectorAll(".mdk-pv").length; meridianBack(); return before === 1 && !document.querySelector(".mdk-pv"); }), "Back closes Pulse");
  await p.waitForTimeout(4500);
  ok(await p.evaluate(() => !document.querySelector(".mdk-pv")), "Pulse does not open by itself (the orb's refresh is separate)");

  /* Gaming: no knowledge tab, the rest is there */
  const g = await page(b, "www_gaming");
  await g.p.evaluate(() => MeridianDeck.pulse()); await g.p.waitForTimeout(200);
  ok(await g.p.evaluate(() => !document.querySelector('[data-pt="knowledge"]') && !!document.querySelector('[data-pt="radar"]')), "Gaming: Pulse without the Knowledge tab");

  ok(!errs.length && !g.errs.length, "no page errors", errs.concat(g.errs).slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
