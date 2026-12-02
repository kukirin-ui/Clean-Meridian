/* The Deck on the phone (3.0.00): Back from something opened in the Command deck (Knowledge tree, Find a card) goes back to
   the Command deck, the next Back closes it, and the orb then opens the deck on the first tap. A closed Knowledge tree stops
   drawing (it used to rotate on, unseen, and every opening added one more loop). Find a card does not open the keyboard by
   itself; when you tap its field the sheet moves to the top, so the keyboard does not cover it. The deck reads job results
   only when they change, not the last 100 of every app every 4 seconds.
   node tests/deckbacktest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { withCorePack } = require("./corepack");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }))   /* counts the living background's frames */;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(String(e)));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(() => { try { localStorage.setItem("m-dock", "open"); localStorage.setItem("m-prefs", JSON.stringify({ level: "low" })); } catch (e) { } });   /* 3.0.17: the orbs live in the drawer; this test taps them. Level Low: the background still runs (it is counted below) at 30 frames a second with fewer fibres, which a CI runner draws in software */ await withCorePack(p);
  await p.addInitScript(() => {   /* count frames asked for, and every call to Core's shared data */
    window.__raf = 0; const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { window.__raf++; return r(f); };
    window.__calls = { list: 0, since: 0, get: 0 };
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html"), { waitUntil: "domcontentloaded", timeout: 60000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => { const M = window.MeridianData; if (!M) return; ["list", "since", "get"].forEach(k => { const f = M[k]; if (typeof f === "function") M[k] = function () { __calls[k]++; return f.apply(this, arguments); }; }); });
  const tap = async () => { const box = await p.locator("#mdk-orb").boundingBox(); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(300); };
  const deckOpen = () => p.evaluate(() => !!document.querySelector('.mdk-veil [aria-label="Command deck"]'));
  const backKey = () => p.evaluate(() => String(window.meridianBack()));

  await tap();
  ok(await deckOpen(), "the orb opens the Command deck");
  const tile = await p.evaluate(() => { const t = [...document.querySelectorAll(".mdk-tile")].find(x => /Knowledge tree/.test(x.textContent)); if (t) t.click(); return !!t; });
  await p.waitForTimeout(700);
  ok(tile && await p.evaluate(() => !!document.querySelector(".mdk-gv")), "Knowledge tree opens from the deck");
  ok(await backKey() === "true" && await deckOpen() && await p.evaluate(() => !document.querySelector(".mdk-gv")), "Back from the tree goes back to the Command deck");
  const r0 = await p.evaluate(() => __raf); await p.waitForTimeout(1000); const r1 = await p.evaluate(() => __raf);
  ok(r1 - r0 < 10, "nothing draws behind the open deck (the closed tree stopped, the living background waits)", (r1 - r0) + " frames in 1 s");
  ok(await backKey() === "true" && !(await deckOpen()), "the next Back closes the deck");
  { const f0 = await p.evaluate(() => __raf); await p.waitForTimeout(1000); const f1 = await p.evaluate(() => __raf); ok(f1 - f0 > 5, "and the living background goes on once the deck is closed", (f1 - f0) + " frames in 1 s"); }
  await tap();
  ok(await deckOpen(), "then the orb opens the deck on the first tap");
  await p.evaluate(() => MeridianDeck.close());

  await tap();
  await p.evaluate(() => { const t = [...document.querySelectorAll(".mdk-tile")].find(x => /Find a card/.test(x.textContent)); t.click(); });
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.activeElement && !document.activeElement.classList.contains("mdk-q")), "Find a card does not open the keyboard by itself");
  await p.focus('.mdk-veil .mdk-q'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const s = document.querySelector(".mdk-veil .mdk-sheet").getBoundingClientRect(); return document.querySelector(".mdk-veil").classList.contains("kb") && s.top < 80; }), "tapping its field moves the sheet to the top, above where the keyboard comes");
  ok(await backKey() === "true" && await deckOpen(), "Back from Find a card goes back to the Command deck");
  await p.evaluate(() => MeridianDeck.close());

  const c0 = await p.evaluate(() => JSON.stringify(__calls)); await p.waitForTimeout(9000); const c1 = await p.evaluate(() => __calls);
  const c0j = JSON.parse(c0);
  ok(c1.list - c0j.list === 0, "no full job lists while nothing changes", "list calls in 9 s: " + (c1.list - c0j.list) + ", since: " + (c1.since - c0j.since));
  /* 3.0.10: her name heard (Core writes auralis/wake): "Aurora is listening…" on the screen, and it stays its 5 s */
  const r = await ctx.newPage(); r.on("pageerror", e => errs.push(String(e)));
  await r.addInitScript({ path: path.join(__dirname, "bridges.js") }); await r.addInitScript(() => { try { localStorage.setItem("m-dock", "open"); localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) { } });   /* this page tests words, not the moving background (in software GL it takes the whole page thread) */   /* 3.0.17: the orbs live in the drawer; this test taps them */
  await r.addInitScript(() => { const st = { "auralis/state": JSON.stringify({ on: true }) }; window.MeridianData = { available: () => "1", get: (n, k) => st[n + "/" + k] || "", put: (n, k, v) => { st[n + "/" + k] = v; return "ok"; }, list: () => "{}", since: () => "" }; });
  await r.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await r.waitForTimeout(1500);
  await r.evaluate(() => { MeridianData.put("auralis", "wake", String(Date.now() - 60000)); }); await r.waitForTimeout(700);
  ok(await r.evaluate(() => !/Aurora is listening/.test((document.querySelector(".mdk-heard") || {}).textContent || "")), "an old wake from before the page opened shows nothing");
  await r.evaluate(() => { MeridianData.put("auralis", "wake", String(Date.now())); }); await r.waitForTimeout(1500);
  ok(await r.evaluate(() => /Aurora is listening/.test((document.querySelector(".mdk-heard") || {}).textContent || "")), "her name heard: Aurora is listening… shows, and stays");
    /* 3.0.10: small talk is hers (before, "hi" went to Chat); with a name set she uses it; a question goes to Chat through
     Core's data on Core's own page (no bus there) */
  await r.evaluate(() => { window.__said = []; window.MeridianVoice = Object.assign(window.MeridianVoice || {}, { say: t => __said.push(t), ready: () => true }); });
  ok(await r.evaluate(() => MeridianDeck.command("Aurora, hi").what === "talk" && /^Hi\. What can I do for you\?/.test(document.querySelector(".mdk-toast:last-of-type").textContent)), "hi: she answers herself", await r.evaluate(() => [...document.querySelectorAll(".mdk-toast")].map(x => x.textContent).join(" | ")));
  await r.evaluate(() => MeridianData.put("auralis", "name", "Alen"));
  ok(await r.evaluate(() => MeridianDeck.command("thank you").what === "talk" && /You're welcome, Alen\./.test([...document.querySelectorAll(".mdk-toast")].pop().textContent)), "with a name set she uses it");
  ok(await r.evaluate(() => MeridianDeck.command("how are you").what === "talk"), "how are you: hers too");
    /* Core's own page has no MeridianPhone: its Deck opens the other apps through HubNative.launch */
  const q = await ctx.newPage(); q.on("pageerror", e => errs.push(String(e)));
  await q.addInitScript(() => { window.__launched = []; window.HubNative = new Proxy({ launch: id => { __launched.push(id); return true; } }, { get: (t, k) => k in t ? t[k] : () => "" }); });
  await q.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await q.waitForTimeout(1500);
  await q.evaluate(() => MeridianDeck.open()); await q.waitForTimeout(200);
  await q.evaluate(() => { const t = [...document.querySelectorAll(".mdk-tile")].find(x => /Apps and pages/.test(x.textContent)); t.click(); }); await q.waitForTimeout(200);
  await q.evaluate(() => document.querySelector('.mdk-row[data-app="chat"]').click()); await q.waitForTimeout(200);
  ok(await q.evaluate(() => __launched.includes("chat")), "Core's Deck opens Chat (Apps and pages)", JSON.stringify(await q.evaluate(() => __launched)));
  await q.evaluate(() => MeridianDeck.close());
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
