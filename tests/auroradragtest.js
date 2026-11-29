/* Aurora's card can be moved (3.0.12): dragged by its AURORA header it moves with its input strip, by transform only, and
   never taps what is under it; it stays inside the screen (also after a rotation); where you put it is Core data
   "aurora/pos", so another app opens her there; a double tap on the header puts her back; on the tour she steps off what she
   rings, also from your place, and goes back to it after. Her 3 s close waits while you hold her. Runs on
   shared/web/meridian-aurora.js itself (a bare page with the orb and Core data stood in).   node tests/auroradragtest.js */
const path = require("path"), fs = require("fs"), os = require("os");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };
const PAGE = '<!doctype html><html><head><meta name="viewport" content="width=device-width"></head><body style="margin:0;height:2000px;background:#000">'
  + '<button id="under" style="position:fixed;left:0;top:0;width:100%;height:100%;opacity:.01">page</button>'
  + '<div id="mdk-orb" style="position:fixed;right:24px;bottom:24px;width:56px;height:56px;border-radius:50%"></div></body></html>';

const FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "mau-")), "page.html");
fs.writeFileSync(FILE, PAGE);
async function app(b, db, size, name) {
  const p = await b.newPage({ viewport: size || { width: 360, height: 740 } });
  await p.addInitScript(([db, name]) => {
    window.MERIDIAN_APP = name; window.__db = db; window.__taps = 0;
    window.MeridianData = { available: () => "1", get: (n, k) => __db[n + "/" + k] || "", put: (n, k, v) => { __db[n + "/" + k] = v; return "ok"; } };
    localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" }));
  }, [db, name || "chat"]);
  await p.goto("file://" + FILE);
  await p.evaluate(() => document.getElementById("under").addEventListener("click", () => __taps++));
  await p.addScriptTag({ path: path.join(ROOT, "shared/web/meridian-aurora.js") });
  await p.evaluate(() => MeridianAurora.open()); await p.waitForTimeout(250);
  return p;
}
const card = p => p.evaluate(() => { const m = document.getElementById("mau"), r = m.getBoundingClientRect(), i = m.querySelector(".mau-in").getBoundingClientRect(), c = m.querySelector(".mau-card").getBoundingClientRect();
  return { l: r.left, t: r.top, r: r.right, b: r.bottom, cardTop: c.top, inTop: i.top, on: m.classList.contains("on"), bottom: m.style.bottom, x: m.style.getPropertyValue("--mau-x"), y: m.style.getPropertyValue("--mau-y"), vw: innerWidth, vh: innerHeight }; });
const head = p => p.evaluate(() => { const r = document.querySelector("#mau .mau-h b").getBoundingClientRect(); return { x: r.left + 10, y: r.top + r.height / 2 }; });
async function dragBy(p, dx, dy) { const h = await head(p); await p.mouse.move(h.x, h.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(h.x + dx * i / 8, h.y + dy * i / 8); await p.mouse.up(); await p.waitForTimeout(80); }

(async () => {
  const b = await chromium.launch(launchOpts());
  const db = { "aurora/state": JSON.stringify({ met: 1, done: {}, shown: {}, told: {} }) };
  let p = await app(b, db);
  const c0 = await card(p);
  ok(c0.on && c0.x === "" && c0.y === "", "she opens in her own place (nothing moved yet)", JSON.stringify(c0));

  await dragBy(p, 0, -260);
  const c1 = await card(p);
  ok(Math.abs(c1.t - (c0.t - 260)) <= 1 && Math.abs(c1.l - c0.l) <= 1, "dragged by the header, the card follows the finger", JSON.stringify([c0, c1]));
  ok(Math.abs((c1.inTop - c1.cardTop) - (c0.inTop - c0.cardTop)) < 1, "card and input strip move together");
  ok(c1.bottom === c0.bottom && /px$/.test(c1.x) && /px$/.test(c1.y), "moved by transform only: her bottom is not touched", JSON.stringify(c1));
  ok(c1.on && await p.evaluate(() => __taps === 0 && !document.getElementById("mau-btn").classList.contains("wait")), "the drag tapped nothing under it, and she did not fold", await p.evaluate(() => __taps));
  const saved = JSON.parse(db["aurora/pos"] = await p.evaluate(() => __db["aurora/pos"]) || "null");
  ok(saved && Math.abs(saved.x * c1.vw - (c1.l + c1.r) / 2) < 2 && Math.abs(saved.y * c1.vh - (c1.t + c1.b) / 2) < 2, "her place is kept in Core data aurora/pos (her centre, as a share of the screen)", JSON.stringify(saved));

  await dragBy(p, -600, -1400);
  const c2 = await card(p);
  ok(c2.l >= 7.5 && c2.t >= 7.5 && c2.r <= c2.vw - 7.5 && c2.b <= c2.vh - 7.5, "dragged past the edge, she stays on the screen", JSON.stringify(c2));
  await p.setViewportSize({ width: 740, height: 360 }); await p.waitForTimeout(150);
  const c3 = await card(p);
  ok(c3.l >= 7.5 && c3.t >= 7.5 && c3.r <= c3.vw - 7.5 && c3.b <= c3.vh - 7.5, "turned sideways (resize): still all on the screen", JSON.stringify(c3));
  await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(150);
  db["aurora/pos"] = await p.evaluate(() => __db["aurora/pos"]);
  await p.close();

  /* another app (Core, set up, so its tour starts at the orb): the same Core data, so she opens where you put her */
  db["setup/state"] = JSON.stringify({ steps: [] });
  p = await app(b, db, null, "core");
  const pos = JSON.parse(db["aurora/pos"]), c4 = await card(p);
  ok(Math.abs((c4.l + c4.r) / 2 - pos.x * c4.vw) < 2 && Math.abs((c4.t + c4.b) / 2 - pos.y * c4.vh) < 2, "another app opens her where you put her", JSON.stringify([pos, c4]));

  const h = await head(p);
  await p.mouse.click(h.x, h.y); await p.waitForTimeout(60); await p.mouse.click(h.x, h.y); await p.waitForTimeout(120);
  const c5 = await card(p);
  ok(c5.x === "0px" && c5.y === "0px" && Math.abs(c5.t - c0.t) <= 1 && await p.evaluate(() => __db["aurora/pos"] === ""), "a double tap on the header puts her back in her place, for every app", JSON.stringify(c5));
  ok(await p.evaluate(() => __taps === 0), "taps on the header tap nothing under it");

  /* the tour: her card is put over the orb, the tour rings the orb: she steps off it, and goes back after */
  await p.evaluate(() => { const o = document.getElementById("mdk-orb").getBoundingClientRect(); window.__orb = o; });
  const orb = await p.evaluate(() => __orb), c6 = await card(p);
  await dragBy(p, 0, (orb.top + orb.height / 2) - (c6.t + c6.b) / 2);
  const over = await card(p);
  ok(over.b > orb.top && over.t < orb.bottom, "(her card now covers the orb)", JSON.stringify([orb, over]));
  await p.evaluate(() => MeridianAurora.tour()); await p.waitForTimeout(400);
  const c7 = await card(p), ring = await p.evaluate(() => !!document.getElementById("mau-ring"));
  const free = c7.b <= orb.top - 6 || c7.t >= orb.bottom + 6 || c7.r <= orb.left - 6 || c7.l >= orb.right + 6;
  ok(ring && free && c7.l >= 7.5 && c7.t >= 7.5 && c7.r <= c7.vw - 7.5 && c7.b <= c7.vh - 7.5, "the tour rings the orb: she steps off it, the orb stays free to tap", JSON.stringify([ring, orb, c7]));
  ok(Math.abs(c7.t - (orb.top - 12 - (c7.b - c7.t))) <= 1, "to the nearest free place (just above it)", JSON.stringify(c7));
  await p.evaluate(() => document.dispatchEvent(new Event("meridian-deck-open"))); await p.waitForTimeout(900);
  const c8 = await card(p);
  ok(await p.evaluate(() => !document.getElementById("mau-ring")) && Math.abs((c8.t + c8.b) / 2 - (over.t + over.b) / 2) <= 2, "the ring gone, she is back where you put her (her centre; her next words are shorter)", JSON.stringify([over, c8]));
  await p.close();

  /* her 3 s close: kept, and it waits while you hold her */
  p = await app(b, Object.assign({}, db, { "aurora/pos": "" }));
  await p.evaluate(() => MeridianAurora.say("Done.")); await p.waitForTimeout(3300);
  ok(await p.evaluate(() => !document.getElementById("mau")), "a conversation that ended still closes 3 s after her last word");
  await p.evaluate(() => MeridianAurora.say("Done.")); await p.waitForTimeout(150);
  const g = await head(p); await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.x, g.y - 40); await p.waitForTimeout(3600);
  ok(await p.evaluate(() => !!document.getElementById("mau")), "not while you hold her card");
  await p.mouse.up(); await p.waitForTimeout(3300);
  ok(await p.evaluate(() => !document.getElementById("mau")), "let go: she closes as before");
  await p.evaluate(() => MeridianAurora.say("Hello.", [{ t: "Okay", run: function () { } }])); await p.waitForTimeout(150);
  await p.mouse.click(30, 120); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.getElementById("mau-btn").classList.contains("wait") && __taps === 1), "a tap on the page still folds her into her button (and reaches the page)");

  await b.close(); fs.rmSync(path.dirname(FILE), { recursive: true, force: true });
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
