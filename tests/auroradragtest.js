/* Aurora's card and the orb (3.0.12), on shared/web/meridian-deck.js and shared/web/meridian-aurora.js themselves (a bare page
   with Core data stood in). Her card is grabbed anywhere (its frame, words, reply buttons, field, ×), by mouse and by finger:
   past a few px it moves the whole card by transform only, to every corner and the middle, and stays there after letting go
   and after she opens again (Core data "aurora/pos", for every app); nothing in or under it is pressed by a drag, a tap still
   presses, focuses, closes; an up or down swipe on long words scrolls them. Your place is final (not moved for the orb, the
   deck's sheet or the tour); only her own place steps aside. A double tap on the header puts her back. Her card is never more
   than 40% of the screen. 3.0.17: the orb and her button live in the dock (one drawer on the right edge): they never move, are
   never lifted and cannot be dragged; with the dock open her card sits above it. Her 3 s close waits while you hold her.
   node tests/auroradragtest.js */
const path = require("path"), fs = require("fs"), os = require("os");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 260) : "")); if (!c) fails++; };
const PAGE = '<!doctype html><html><head><meta name="viewport" content="width=device-width"></head><body style="margin:0;height:2000px;background:#000">'
  + '<button id="under" style="position:fixed;left:0;top:0;width:100%;height:100%;opacity:.01">page</button>'
  + '<nav style="position:fixed;left:16px;bottom:110px"><button id="tw" data-tab="tw" style="width:120px;height:40px">Tweaks</button></nav></body></html>';

const FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "mau-")), "page.html");
fs.writeFileSync(FILE, PAGE);
async function app(b, db, o) {
  o = o || {};
  const p = await b.newPage({ viewport: o.size || { width: 360, height: 740 }, hasTouch: !!o.touch });
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.errs = errs;
  await p.addInitScript(([db, name, motion, dock]) => {
    window.MERIDIAN_APP = name; window.__db = db; window.__taps = 0; window.__covers = [];
    window.MeridianData = { available: () => "1", get: (n, k) => __db[n + "/" + k] || "", put: (n, k, v) => { __db[n + "/" + k] = v; return "ok"; }, list: () => "{}", watch: () => "ok" };
    localStorage.setItem("m-prefs", JSON.stringify({ motion: motion })); localStorage.setItem("m-dock", dock);
    document.addEventListener("meridian-deck-cover", e => __covers.push(e.detail.on));
  }, [db, o.name || "chat", o.motion || "off", o.dock || "open"]);
  await p.goto("file://" + FILE);
  await p.evaluate(() => document.getElementById("under").addEventListener("click", () => __taps++));
  await p.addScriptTag({ path: path.join(ROOT, "shared/web/meridian-deck.js") }); await p.waitForTimeout(300);
  await p.addScriptTag({ path: path.join(ROOT, "shared/web/meridian-aurora.js") });
  if (o.open !== false) { await p.evaluate(() => MeridianAurora.open()); await p.waitForTimeout(o.motion === "on" ? 600 : 250); }
  return p;
}
const R = 'const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };';
const ev = (p, body) => p.evaluate("(() => { " + R + body + " })()");
const card = p => ev(p, `const m = document.getElementById("mau"), r = R(m), i = R(m.querySelector(".mau-in")), c = R(m.querySelector(".mau-card"));
  return Object.assign(r, { cardTop: c.t, cardH: c.h, inTop: i.t, on: m.classList.contains("on"), bottom: m.style.bottom, x: m.style.getPropertyValue("--mau-x"), y: m.style.getPropertyValue("--mau-y"), vw: innerWidth, vh: innerHeight });`);
const orb = p => ev(p, `const o = document.getElementById("mdk-orb"), r = R(o), cs = getComputedStyle(o);
  return Object.assign(r, { bottom: o.style.bottom, lift: o.style.getPropertyValue("--mdk-lift"), home: o.offsetTop, still: o.classList.contains("still"), opacity: cs.opacity, vis: cs.visibility, tr: cs.transitionProperty });`);
const head = p => p.evaluate(() => { const r = document.querySelector("#mau .mau-h b").getBoundingClientRect(); return { x: r.left + 10, y: r.top + r.height / 2 }; });
/* a finger on the screen (Chromium's own touch input: pointer events as on the phone, no hover) */
async function swipe(p, x, y, dx, dy) {
  const s = await p.context().newCDPSession(p), t = (type, pts) => s.send("Input.dispatchTouchEvent", { type, touchPoints: pts });
  await t("touchStart", [{ x, y }]); for (let i = 1; i <= 8; i++) { await t("touchMove", [{ x: x + dx * i / 8, y: y + dy * i / 8 }]); await p.waitForTimeout(16); }
  await t("touchEnd", []); await s.detach();
}
async function dragBy(p, dx, dy, at) { const h = at || await head(p); await p.mouse.move(h.x, h.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(h.x + dx * i / 8, h.y + dy * i / 8); await p.mouse.up(); await p.waitForTimeout(80); }
const meets = (a, b, g) => a.l < b.r + (g || 0) && a.r > b.l - (g || 0) && a.t < b.b + (g || 0) && a.b > b.t - (g || 0);
const onScreen = c => c.l >= 7.5 && c.t >= 7.5 && c.r <= c.vw - 7.5 && c.b <= c.vh - 7.5;

(async () => {
  const b = await chromium.launch(launchOpts());
  const db = { "aurora/state": JSON.stringify({ met: 1, done: {}, shown: {}, told: {} }) };
  let p = await app(b, db);
  const c0 = await card(p), o0 = await orb(p);
  ok(c0.on && c0.x === "" && c0.y === "", "she opens in her own place (nothing moved yet)", JSON.stringify(c0));
  const dk0 = await ev(p, 'return R(document.getElementById("m-dock"));');
  ok(c0.b <= dk0.t - 8 && c0.r <= c0.vw - 11 && !meets(c0, o0, 6), "her place: at the bottom right, above the open dock (the orb stays free)", JSON.stringify([c0, o0, dk0]));
  ok(await p.evaluate(() => !!document.querySelector("#m-dock #mdk-orb") && !!document.querySelector("#m-dock #mau-btn")) && o0.lift === "" && o0.bottom === "", "the orb and her button are in the dock: no place of their own, nothing lifted", JSON.stringify(o0));
  const btn = await p.evaluate(() => { const r = document.getElementById("mau-btn").getBoundingClientRect(); return { t: r.top, b: r.bottom }; });
  ok(btn.b <= o0.t, "her button goes up with the orb", JSON.stringify([btn, o0]));
  ok(Math.abs(o0.r - c0.vw) <= 14, "the dock is on the right edge", JSON.stringify(o0));

  /* never more than 40% of the screen: her words scroll inside, the header stays */
  await p.evaluate(() => MeridianAurora.say(Array.from({ length: 60 }, (_, i) => "Line " + i + " of a long answer.").join("\n"), [{ t: "Okay", run: function () { } }]));
  await p.waitForTimeout(150);
  const cl = await card(p), ol = await orb(p), sc = await p.evaluate(() => { const s = document.querySelector("#mau .mau-s"); s.scrollTop = 400; return { sh: s.scrollHeight, ch: s.clientHeight, top: s.scrollTop, head: document.querySelector("#mau .mau-h").getBoundingClientRect().top, card: document.querySelector("#mau .mau-card").getBoundingClientRect().top }; });
  ok(cl.cardH <= cl.vh * 0.4 + 1 && sc.sh > sc.ch && sc.top > 0, "a long answer: her card is at most 40% of the screen and scrolls inside", JSON.stringify([cl.cardH, sc]));
  ok(Math.abs(sc.head - sc.card) < 20, "scrolled, her AURORA header stays in view (to move her)", JSON.stringify(sc));
  ok(!meets(ol, cl) && ol.t >= 7.5, "the taller card: the orb is still free, above it", JSON.stringify([ol, cl]));
  await p.evaluate(() => MeridianAurora.say("Short again.", [{ t: "Okay", run: function () { } }])); await p.waitForTimeout(150);

  const cs = await card(p);
  await dragBy(p, 0, -260);
  const c1 = await card(p), o1 = await orb(p);
  ok(Math.abs(c1.t - (cs.t - 260)) <= 1 && Math.abs(c1.l - cs.l) <= 1, "dragged by the header, the card follows the finger", JSON.stringify([cs, c1]));
  ok(Math.abs((c1.inTop - c1.cardTop) - (cs.inTop - cs.cardTop)) < 1, "card and input strip move together");
  ok(c1.bottom === cs.bottom && /px$/.test(c1.x) && /px$/.test(c1.y), "moved by transform only: her bottom is not touched", JSON.stringify(c1));
  ok(c1.on && await p.evaluate(() => __taps === 0 && !document.getElementById("mau-btn").classList.contains("wait")), "the drag tapped nothing under it, and she did not fold", await p.evaluate(() => __taps));
  ok(o1.lift === "" && Math.abs(o1.t - o0.t) < 1 && Math.abs(o1.l - o0.l) < 1, "her card moved: the orb did not move", JSON.stringify([o0, o1]));
  const saved = JSON.parse(db["aurora/pos"] = await p.evaluate(() => __db["aurora/pos"]) || "null");
  ok(saved && Math.abs(saved.x * c1.vw - (c1.l + c1.r) / 2) < 2 && Math.abs(saved.y * c1.vh - (c1.t + c1.b) / 2) < 2, "her place is kept in Core data aurora/pos (her centre, as a share of the screen)", JSON.stringify(saved));

  await dragBy(p, -600, -1400);
  const c2 = await card(p);
  ok(onScreen(c2), "dragged past the edge, she stays on the screen", JSON.stringify(c2));
  await p.setViewportSize({ width: 740, height: 360 }); await p.waitForTimeout(150);
  const c3 = await card(p), o3 = await orb(p);
  ok(onScreen(c3) && !meets(c3, o3), "turned sideways (resize): still all on the screen, the orb free", JSON.stringify([c3, o3]));
  await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(150);
  await dragBy(p, 40, 200);   /* back towards the middle, for the next app */
  db["aurora/pos"] = await p.evaluate(() => __db["aurora/pos"]);
  ok(!p.errs.length, "no page errors", p.errs.join(" | "));
  await p.close();

  /* another app (Core, set up, so its tour starts at the orb): the same Core data, so she opens where you put her */
  db["setup/state"] = JSON.stringify({ steps: [] });
  p = await app(b, db, { name: "core" });
  const pos = JSON.parse(db["aurora/pos"]), c4 = await card(p);
  ok(Math.abs((c4.l + c4.r) / 2 - pos.x * c4.vw) < 2 && Math.abs((c4.t + c4.b) / 2 - pos.y * c4.vh) < 2, "another app opens her where you put her", JSON.stringify([pos, c4]));
  const h = await head(p);
  await p.mouse.click(h.x, h.y); await p.waitForTimeout(60); await p.mouse.click(h.x, h.y); await p.waitForTimeout(120);
  const c5 = await card(p);
  ok(c5.x === "0px" && c5.y === "0px" && Math.abs(c5.t - c0.t) <= 1 && await p.evaluate(() => __db["aurora/pos"] === ""), "a double tap on the header puts her back in her place, for every app", JSON.stringify(c5));
  ok(await p.evaluate(() => __taps === 0), "taps on the header tap nothing under it");

  /* put over the dock: she stays where you put her; the orb stays where it is (your place is final, the dock is fixed) */
  const oh = await orb(p), c6 = await card(p);
  await dragBy(p, (oh.l + oh.r) / 2 - (c6.l + c6.r) / 2, (oh.t + oh.b) / 2 - (c6.t + c6.b) / 2);
  const over = await card(p), ov = await orb(p);
  ok(meets(over, oh), "(her card is now over the dock)", JSON.stringify([oh, over]));
  ok(Math.abs(ov.t - oh.t) < 1 && Math.abs(ov.l - oh.l) < 1 && ov.lift === "", "the orb does not move for her card", JSON.stringify([oh, ov]));
  await p.evaluate(() => MeridianAurora.tour()); await p.waitForTimeout(400);
  const c7 = await card(p), o7 = await orb(p), ring = await p.evaluate(() => !!document.getElementById("mau-ring"));
  ok(ring && onScreen(c7) && Math.abs(o7.t - oh.t) < 1, "the tour rings the orb; it stays in the dock", JSON.stringify([ring, o7, c7]));
  ok(Math.abs((c7.t + c7.b) / 2 - (over.t + over.b) / 2) <= 2 && Math.abs(c7.l - over.l) <= 1, "and she stays where you put her", JSON.stringify([over, c7]));
  /* the deck opens (the step the tour asked for): a real sheet; your place holds (it is yours, not moved for the sheet) */
  await p.evaluate(() => MeridianDeck.open()); await p.waitForTimeout(1200);
  const c8 = await card(p), sh = await ev(p, 'const s = document.querySelector(".mdk-veil .mdk-sheet"); return s && R(s);');
  ok(!!sh && c8.on && Math.abs((c8.t + c8.b) / 2 - (c7.t + c7.b) / 2) <= 3 &&   /* 3.0.32 her taller window (the owner's design) shrinks over the deck: its middle may round by a pixel more */ Math.abs(c8.l - c7.l) <= 1, "over the open deck she stays where you put her (no stepping aside)", JSON.stringify([c7, c8, sh]));
  ok(await p.evaluate(() => __covers.length > 0 && __covers[__covers.length - 1] === true), "the deck still tells the page it covers it (meridian-deck-cover)", await p.evaluate(() => JSON.stringify(__covers)));
  const ht = await head(p); await p.mouse.move(ht.x, ht.y); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(ht.x - 4 * i, ht.y + 5 * i);
  const mid = await card(p); await p.mouse.up(); await p.waitForTimeout(150);
  const c9 = await card(p), s9 = await ev(p, 'const s = document.querySelector(".mdk-veil .mdk-sheet"); return s && R(s);');
  ok(Math.abs(mid.t - (c8.t + 30)) <= 1 && Math.abs(mid.l - Math.max(8, c8.l - 24)) <= 1 && !!s9, "over the deck too she is moved (the deck stays open)", JSON.stringify([c8, mid]));
  ok(Math.abs(c9.t - mid.t) <= 1 && Math.abs(c9.l - mid.l) <= 1, "let go over the sheet: she stays exactly there (no snap)", JSON.stringify([mid, c9, s9]));
  await p.evaluate(() => MeridianDeck.close()); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __covers[__covers.length - 1] === false), "the deck closed: the page is told (meridian-deck-cover off)");
  ok(!p.errs.length, "no page errors", p.errs.join(" | "));
  await p.close();

  /* free: grabbed anywhere (its frame, its words, a reply button, the field), by mouse and by finger, she goes to every corner
     and the middle and stays there, after letting go and after she opens again; a tap still presses, focuses, closes */
  p = await app(b, { "aurora/state": JSON.stringify({ met: 1, done: {}, shown: {}, told: {} }) }, { touch: true, open: false, dock: "shut" });
  const TEXT = "Free to move.", sayIt = () => p.evaluate(t => { window.__chip = window.__chip || 0; MeridianAurora.say(t, [{ t: "Count", run: function () { __chip++; } }]); }, TEXT);
  await sayIt(); await p.waitForTimeout(200);
  const spots = {
    frame: `const c = R(document.querySelector("#mau .mau-card")); return { x: c.l + 6, y: c.b - 4 };`,
    text: `const c = R(document.querySelector("#mau .mau-t")); return { x: c.l + 20, y: (c.t + c.b) / 2 };`,
    button: `const c = R(document.querySelector("#mau .mau-c button")); return { x: (c.l + c.r) / 2, y: (c.t + c.b) / 2 };`,
    field: `const c = R(document.querySelector("#mau .mau-in input")); return { x: c.l + 30, y: (c.t + c.b) / 2 };`,
    header: `const c = R(document.querySelector("#mau .mau-h b")); return { x: c.l + 10, y: (c.t + c.b) / 2 };`,
  };
  const goals = {
    "top left": c => [8 - c.l, 8 - c.t], "top right": c => [c.vw - 8 - c.r, 8 - c.t], "bottom left": c => [8 - c.l, c.vh - 8 - c.b],
    "bottom right": c => [c.vw - 8 - c.r, c.vh - 8 - c.b], "middle": c => [c.vw / 2 - (c.l + c.r) / 2, c.vh / 2 - (c.t + c.b) / 2] };
  async function mouseDrag(at, dx, dy) { await p.mouse.move(at.x, at.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(at.x + dx * i / 8, at.y + dy * i / 8); await p.mouse.up(); await p.waitForTimeout(80); }
  let round = 0;
  for (const how of ["mouse", "touch"]) for (const g of Object.keys(goals)) {
    const from = Object.keys(spots)[round++ % 5], at = await ev(p, spots[from]), c = await card(p), [dx, dy] = goals[g](c), chip = await p.evaluate(() => __chip);
    if (how === "mouse") await mouseDrag(at, dx, dy); else await swipe(p, at.x, at.y, dx, dy);
    await p.waitForTimeout(80);
    const e = await card(p), want = { l: c.l + dx, t: c.t + dy };
    ok(Math.abs(e.l - want.l) <= 1.5 && Math.abs(e.t - want.t) <= 1.5 && e.on, how + ", grabbed by the " + from + ": she goes to the " + g, JSON.stringify([want, e]));
    await p.waitForTimeout(500);
    const f = await card(p);
    ok(Math.abs(f.l - e.l) < 1 && Math.abs(f.t - e.t) < 1 && await p.evaluate(c => __chip === c && !document.querySelector(".mdk-veil"), chip), "  and stays there (no snap back), nothing in or under her pressed", JSON.stringify([e, f]));
    await p.evaluate(() => MeridianAurora.close()); await sayIt(); await p.waitForTimeout(200);
    const r2 = await card(p);
    ok(Math.abs(r2.l - e.l) < 1 && Math.abs(r2.t - e.t) < 1, "  closed and opened again: still there", JSON.stringify([e, r2]));
  }
  ok(await p.evaluate(() => __taps === 0), "none of the drags tapped the page under her");
  /* taps still do what they did; a few px of finger jitter is still a tap */
  let b0 = await ev(p, spots.button), n0 = await p.evaluate(() => __chip);
  await p.mouse.move(b0.x, b0.y); await p.mouse.down(); await p.mouse.move(b0.x + 3, b0.y + 2); await p.mouse.up(); await p.waitForTimeout(100);
  ok(await p.evaluate(n => __chip === n + 1, n0), "a click on a reply button (3 px of jitter) still presses it");
  await sayIt(); await p.waitForTimeout(150); b0 = await ev(p, spots.button); n0 = await p.evaluate(() => __chip);
  await p.touchscreen.tap(b0.x, b0.y); await p.waitForTimeout(150);
  ok(await p.evaluate(n => __chip === n + 1, n0), "a finger tap on a reply button still presses it");
  await sayIt(); await p.waitForTimeout(150);
  const fi = await ev(p, spots.field); await p.touchscreen.tap(fi.x, fi.y); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.activeElement === document.querySelector("#mau .mau-in input")), "a tap on the field still focuses it");
  await p.evaluate(() => document.activeElement.blur());
  const fc = await card(p); await swipe(p, fi.x, fi.y, -30, -90); await p.waitForTimeout(100);
  const fd = await card(p);
  ok(Math.abs(fd.t - (fc.t - 90)) <= 1.5 && Math.abs(fd.l - Math.max(8, fc.l - 30)) <= 1.5, "a drag that starts on the field moves her", JSON.stringify([fc, fd]));
  const xb = await ev(p, `const c = R(document.querySelector("#mau .mau-x")); return { x: (c.l + c.r) / 2, y: (c.t + c.b) / 2 };`), xc = await card(p);
  await mouseDrag(xb, 40, 60);
  const xd = await card(p);
  ok(await p.evaluate(() => !!document.getElementById("mau")) && Math.abs(xd.t - (xc.t + 60)) <= 1.5, "a drag that starts on × moves her and does not close her", JSON.stringify([xc, xd]));
  const xb2 = await ev(p, `const c = R(document.querySelector("#mau .mau-x")); return { x: (c.l + c.r) / 2, y: (c.t + c.b) / 2 };`);
  await p.waitForTimeout(300); await p.mouse.click(xb2.x, xb2.y); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !document.getElementById("mau")), "a click on × still closes her");
  /* long words scroll: an up or down swipe on them scrolls them, a sideways one moves her */
  await p.evaluate(() => MeridianAurora.say(Array.from({ length: 60 }, (_, i) => "Line " + i).join("\n"), [{ t: "Okay", run: function () { } }])); await p.waitForTimeout(200);
  const lt = await ev(p, `const c = R(document.querySelector("#mau .mau-s")); return { x: c.l + 20, y: (c.t + c.b) / 2 - 30 };`), lc = await card(p);
  await swipe(p, lt.x, lt.y + 40, 0, -80); await p.waitForTimeout(100);
  const ls = await p.evaluate(() => document.querySelector("#mau .mau-s").scrollTop), lc2 = await card(p);
  ok(ls >= 70 && Math.abs(lc2.t - lc.t) < 1 && Math.abs(lc2.l - lc.l) < 1, "a finger swipe up on long words scrolls them (she stays)", JSON.stringify([ls, lc, lc2]));
  await swipe(p, lt.x, lt.y, -60, 0); await p.waitForTimeout(100);
  const lc3 = await card(p);
  ok(Math.abs(lc3.l - Math.max(8, lc.l - 60)) <= 1.5, "a sideways swipe on them moves her", JSON.stringify([lc, lc3]));
  ok(!p.errs.length, "no page errors", p.errs.join(" | "));
  await p.close();

  /* the orb dragged up to the top (as on the Tweaks screen): her card covers it neither on the page nor over the deck */
  p = await app(b, { "aurora/state": JSON.stringify({ met: 1, done: {}, shown: {}, told: {} }), "setup/state": JSON.stringify({ steps: [] }) }, { name: "core", open: false });
  await p.evaluate(() => { localStorage.setItem("meridian-deck", JSON.stringify({ orbBottom: 640 })); document.getElementById("mdk-orb").style.bottom = "640px"; MeridianAurora.open(); }); await p.waitForTimeout(250);
  const ca = await card(p), oa = await orb(p);
  ok(!meets(ca, oa, 6) && oa.lift === "", "the orb at the top: her card at the bottom leaves it free (nothing to lift)", JSON.stringify([ca, oa]));
  await p.evaluate(() => MeridianAurora.tour()); await p.waitForTimeout(300); await p.evaluate(() => MeridianDeck.open()); await p.waitForTimeout(600);
  let cz = await card(p), oz = await orb(p), sz = await ev(p, 'return R(document.querySelector(".mdk-veil .mdk-sheet"));');
  for (let i = 0; i < 20 && !(cz.on && !meets(cz, oz, 6) && !meets(cz, sz) && onScreen(cz)); i++) {   /* she moves after the deck's sheet has settled (slow runners) */
    await p.waitForTimeout(200); cz = await card(p); oz = await orb(p); sz = await ev(p, 'return R(document.querySelector(".mdk-veil .mdk-sheet"));');
  }
  ok(cz.on && !meets(cz, oz, 6) && !meets(cz, sz) && onScreen(cz), "over the open deck, at the top, she covers neither the orb nor the sheet", JSON.stringify([cz, oz, sz]));
  ok(!p.errs.length, "no page errors", p.errs.join(" | "));
  await p.close();

  /* the tour rings a control of the page under her own place: she steps off it (only her own place: nothing put by you) */
  p = await app(b, { "aurora/state": JSON.stringify({ met: 1, done: {}, shown: { "app.chat": 1 }, told: {} }) }, { dock: "shut" });
  const tw = await ev(p, 'return R(document.getElementById("tw"));'), cb = await card(p);
  ok(meets(cb, tw), "(her own place is over the page's Tweaks tab)", JSON.stringify([cb, tw]));
  await p.evaluate(() => MeridianAurora.tour()); await p.waitForTimeout(400);
  const ct = await card(p), ot = await orb(p);
  ok(await p.evaluate(() => !!document.getElementById("mau-ring")) && !meets(ct, tw, 6) && !meets(ct, ot, 6) && onScreen(ct), "the tour rings Tweaks: she steps off it (and off the orb)", JSON.stringify([ct, tw, ot]));
  await p.close();

  /* 3.0.17: the dock. Motion on: the orb never moves while she speaks or closes; a drag on it moves nothing and opens nothing;
     a tap opens the deck; the tab closes and opens the drawer, kept for the family */
  p = await app(b, { "aurora/state": JSON.stringify({ met: 1, done: {}, shown: {}, told: {} }) }, { motion: "on", open: false, touch: true });
  const ob0 = await orb(p);
  const seq = await p.evaluate(async () => {
    const o = document.getElementById("mdk-orb"), at = () => o.getBoundingClientRect().top;
    MeridianAurora.say("Hello.", [{ t: "Okay", run: function () { } }]); const out = [at()];
    for (let i = 0; i < 5; i++) { await new Promise(r => setTimeout(r, 70)); out.push(at()); }
    MeridianAurora.close(); await new Promise(r => setTimeout(r, 450)); out.push(at()); return out;
  });
  ok(seq.every(t => Math.abs(t - ob0.t) < 1), "Motion on: while she opens, speaks and closes the orb stays where it is", JSON.stringify([ob0.t, seq]));
  await swipe(p, (ob0.l + ob0.r) / 2, (ob0.t + ob0.b) / 2, 0, -120); await p.waitForTimeout(500);
  const od = await orb(p);
  ok(Math.abs(od.t - ob0.t) < 1 && await p.evaluate(() => !document.querySelector(".mdk-veil") && !("orbBottom" in JSON.parse(localStorage.getItem("meridian-deck") || "{}"))), "a drag on the orb moves nothing and opens nothing", JSON.stringify([ob0, od]));
  await p.touchscreen.tap((od.l + od.r) / 2, (od.t + od.b) / 2); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector(".mdk-veil")), "a tap on it opens the deck");
  await p.evaluate(() => MeridianDeck.close()); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector("#m-dock .mdock-tab").click()); await p.waitForTimeout(450);
  const shut = await ev(p, 'const d = document.getElementById("m-dock"), t = R(d.querySelector(".mdock-tab")); return { shut: d.classList.contains("shut"), tabVisible: t.l < innerWidth && t.r <= innerWidth + 0.5, orbOff: R(document.getElementById("mdk-orb")).l >= innerWidth - 1, kept: localStorage.getItem("m-dock") };');
  ok(shut.shut && shut.tabVisible && shut.orbOff && shut.kept === "shut", "the tab closes the drawer: only the tab stays on the edge, and that is kept", JSON.stringify(shut));
  await p.evaluate(() => document.querySelector("#m-dock .mdock-tab").click()); await p.waitForTimeout(450);
  ok(Math.abs((await orb(p)).t - ob0.t) < 1 && await p.evaluate(() => localStorage.getItem("m-dock") === "open"), "and opens it again, the orb in the same place", JSON.stringify(await orb(p)));
  ok(!p.errs.length, "no page errors", p.errs.join(" | "));
  await p.close();

  /* closed by default: a page with nothing kept starts with the drawer closed */
  p = await b.newPage({ viewport: { width: 360, height: 740 } });
  await p.goto("file://" + FILE); await p.addScriptTag({ path: path.join(ROOT, "shared/web/meridian-deck.js") }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const d = document.getElementById("m-dock"); return !!d && d.classList.contains("shut"); }), "the drawer is closed until you open it");
  await p.close();

  /* one window: her words and her field are one frame (no seam between them), and a finger moves it from anywhere on it,
     the seam where the field meets her words too, also when the WebView takes the gesture for itself (it cancels the
     pointer then): the finger is followed by its touch events, every move cancelled, so the page never scrolls instead */
  p = await app(b, { "aurora/state": JSON.stringify({ met: 1, done: {}, shown: {}, told: {} }) }, { touch: true, dock: "shut" });
  const one = await p.evaluate(() => { const m = document.getElementById("mau"), c = m.querySelector(".mau-card").getBoundingClientRect(), i = m.querySelector(".mau-in").getBoundingClientRect(), cs = getComputedStyle(m);
    return { seam: i.top - c.bottom, frame: cs.borderTopStyle !== "none" && cs.backgroundImage !== "none", ta: cs.touchAction, x: c.left + 80, y: c.bottom }; });
  ok(Math.abs(one.seam) <= 1 && one.frame && one.ta === "none", "her words and her field are one window (one frame, no gap, touch-action none on all of it)", JSON.stringify(one));
  for (const take of [false, true]) {
    await p.evaluate(take => { window.__scrolled = 0; window.__moves = 0;
      document.addEventListener("touchmove", e => { __moves++; if (!e.defaultPrevented) __scrolled++; }, { passive: true });
      if (take) document.getElementById("mau").addEventListener("pointermove", e => e.target.dispatchEvent(new PointerEvent("pointercancel", { pointerId: e.pointerId, pointerType: "touch", bubbles: true })), { once: true });
    }, take);
    const a = await card(p);
    await swipe(p, one.x, one.y, -30, -260); await p.waitForTimeout(300);
    const z = await card(p), m = await p.evaluate(() => [__moves, __scrolled, localStorage.getItem("meridian-aurora-pos")]);
    ok(Math.abs(z.t - a.t + 260) <= 2 && Math.abs(z.l - Math.max(8, a.l - 30)) <= 2 && m[0] > 0 && m[1] === 0 && !!m[2], (take ? "the WebView cancels the pointer mid-drag: " : "") + "a finger on the seam moves the whole window, no move left to the page, the place is kept", JSON.stringify([a, z, m]));
    await p.evaluate(() => { MeridianAurora.close(); localStorage.removeItem("meridian-aurora-pos"); delete __db["aurora/pos"]; MeridianAurora.open(); }); await p.waitForTimeout(400);
  }
  await p.close();

  /* her 3 s close: kept, and it waits while you hold her */
  p = await app(b, Object.assign({}, db, { "aurora/pos": "" }), { dock: "shut" });
  await p.evaluate(() => MeridianAurora.say("Done.")); await p.waitForTimeout(3300);
  ok(await p.evaluate(() => !document.getElementById("mau")), "a conversation that ended still closes 3 s after her last word");
  ok(await p.evaluate(() => { const o = document.getElementById("mdk-orb"); return o.style.getPropertyValue("--mdk-lift") === "" && !!o.closest("#m-dock"); }), "and the orb is back in its place");
  await p.evaluate(() => MeridianAurora.say("Done.")); await p.waitForTimeout(150);
  const g = await head(p); await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.x, g.y - 40); await p.waitForTimeout(3600);
  ok(await p.evaluate(() => !!document.getElementById("mau")), "not while you hold her card");
  await p.mouse.up(); await p.waitForTimeout(3300);
  ok(await p.evaluate(() => !document.getElementById("mau")), "let go: she closes as before");
  await p.evaluate(() => MeridianAurora.say("Hello.", [{ t: "Okay", run: function () { } }])); await p.waitForTimeout(150);
  await p.mouse.click(30, 120); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.getElementById("mau-btn").classList.contains("wait") && __taps === 1), "a tap on the page still folds her into her button (and reaches the page)");
  ok(await p.evaluate(() => { const o = document.getElementById("mdk-orb"); return o.style.getPropertyValue("--mdk-lift") === ""; }), "folded: the orb is back in its place");
  ok(!p.errs.length, "no page errors", p.errs.join(" | "));

  await b.close(); fs.rmSync(path.dirname(FILE), { recursive: true, force: true });
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
