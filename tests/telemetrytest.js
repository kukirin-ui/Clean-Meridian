/* 2.6.58: Core is the suite's one telemetry reader (tlm.phone). Chat's Tweaks page and Gaming's Hardware page show Core's
   numbers, ask Core for them only while the page is open, and Chat does not read the thermal service itself while Core
   publishes.   node tests/telemetrytest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const CORE = () => {
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }   /* 3.0.00: a software-drawn living background can starve a slow test machine */
  const T = window.__tlm = { asks: [], shell: [] };
  const data = () => ({ at: Date.now(), zones: [{ n: "CPU", t: 51.5, type: 0 }, { n: "GPU", t: 44.2, type: 1 }, { n: "BAT", t: 33.6, type: 2 }, { n: "AP", t: 47.1, type: 13 }], cpu: 51.5, gpu: 44.2, battery: 33.6 });
  window.MeridianWork = { available: () => "1", cancel: () => "ok", start: (kind, id, json) => { if (kind === "phone") T.asks.push(JSON.parse(json).on); return "ok"; } };
  window.MeridianData = { available: () => "1", get: (ns, k) => ns === "port.tlm.phone" ? JSON.stringify({ seq: 1, at: 1, from: "core", data: data() }) : "", put: () => "ok", list: () => "{}", watch: () => "ok", take: () => '{"ok":true}' };
};
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  for (const app of ["www", "www_gaming"]) {
    const p = await b.newPage({ viewport: { width: 340, height: 740 } }); const errs = [];
    p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(CORE);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html")); await p.waitForTimeout(900);
    if (app === "www") {
      await p.evaluate(() => { xsheet = "phone"; paint(); }); await p.waitForTimeout(2600);
      const r = await p.evaluate(() => ({ txt: document.querySelector(".x-sheet").innerText, asks: __tlm.asks.slice() }));
      ok(/Battery\s*34°/.test(r.txt) && /CPU\s*52°/.test(r.txt) && /GPU\s*44°/.test(r.txt), "Chat Tweaks shows Core's temperatures", r.txt.slice(0, 160).replace(/\n/g, " "));
      ok(r.asks[0] === true, "Chat asks Core to read while Tweaks is open", JSON.stringify(r.asks));
      await p.evaluate(() => { xsheet = null; paint(); }); await p.waitForTimeout(200);
      ok(await p.evaluate(() => __tlm.asks[__tlm.asks.length - 1] === false), "and stops asking when it closes");
      /* the Deck asks as its own owner: closing it does not stop a page that still shows readings */
      await p.evaluate(() => { xsheet = "phone"; paint(); }); await p.waitForTimeout(300);
      await p.evaluate(() => { MeridianDeck.open(); }); await p.waitForTimeout(200);
      const dk = await p.evaluate(() => ({ chip: (document.querySelector(".mdk-sheet .mdk-ph") || {}).textContent || "" }));
      await p.evaluate(() => MeridianDeck.close()); await p.waitForTimeout(100);
      const still = await p.evaluate(() => __tlm.asks[__tlm.asks.length - 1]);
      ok(/52°/.test(dk.chip) && still === true, "the Command deck shows Core's reading; closing it leaves the page's readings on", dk.chip + " last ask " + still);
      await p.evaluate(() => { xsheet = null; paint(); }); await p.waitForTimeout(200);
      ok(await p.evaluate(() => __tlm.asks[__tlm.asks.length - 1] === false), "Core stops reading when nobody shows the phone");
    } else {
      await p.evaluate(() => goNav({ view: "hardware", more: "", openCmd: "" })); await p.waitForTimeout(2600);
      const t = await p.evaluate(() => (document.querySelector("[data-k='H-TEMP']") || {}).textContent || "");
      ok(/CPU 51\.5 °C · GPU 44\.2 °C · Battery 33\.6 °C/.test(t), "Gaming Hardware shows Core's temperatures", t);
      ok(await p.evaluate(() => __tlm.asks.indexOf(true) >= 0), "Gaming asks Core while Hardware is open");
    }
    ok(!errs.length, app + ": no page errors", errs.join(" | "));
    await p.close();
  }
  await b.close(); console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
