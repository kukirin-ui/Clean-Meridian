/* The orb on a touch screen, as on the phone (3.0.00). A tap opens the Command deck and presses nothing in it: Android aims the
   tap's click where the finger is after it is up, so a deck opened before that click would be under the finger and the click
   would press one of its rows (in Parallel this opened the Storage step). A long press opens running tasks, a drag moves the
   orb; neither opens the deck. Nothing leaves the page.
   node tests/orbtaptest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  /* reduced motion, like porttest and mindtest (docs/architecture/ci-flakes-3.0.15.md): the living background drawn in
     software (no GPU) kept the page's main thread waiting, so the orb never answered; this test checks taps, not the scene */
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(() => { try { localStorage.setItem("m-dock", "open"); } catch (e) { } });   /* 3.0.17: the orbs live in the drawer; this test taps them */
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await p.waitForTimeout(1500);
  /* every click that lands in a sheet, and every press of a page's own button through the deck */
  await p.evaluate(() => { window.__inSheet = 0; document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".mdk-veil")) __inSheet++; }, true); });

  for (let i = 0; i < 5; i++) {
    const box = await p.locator("#mdk-orb").boundingBox();
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(250);
    const r = await p.evaluate(() => ({ open: !!document.querySelector(".mdk-veil .mdk-q"), clicks: __inSheet }));
    ok(r.open && r.clicks === 0, "tap " + (i + 1) + ": the deck opens and the tap presses nothing in it", JSON.stringify(r));
    await p.evaluate(() => MeridianDeck.close());
  }
  ok(await p.evaluate(() => !document.querySelector(".mdk-gv,.mdk-sheet")), "after five taps nothing else is open (no page of Parallel was pressed)");

  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
