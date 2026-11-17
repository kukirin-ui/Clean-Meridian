/* NullCloud, Parallel and (2026-11-12) Gaming, to-do 2: learned cards reach their models, NullCloud's recipe library loads, the Settings line,
   Parallel's fix sheet text. Phone size 340 x 740, shared bridge mock tests/bridges.js.
   node tests/learnapps.js      (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
/* a learned card for an error no pack card covers */
const CARD = { id: "L-test1", title: "frobctl run fails with wobble mismatch", intent: "frobctl run fails with error: wobble mismatch",
  context: "", method: "Run frobctl reset, then frobctl run again.", sources: ["https://example.org/frob"], category: "general", grade: "E1", from: "web",
  keys: ["frobctl", "wobble", "mismatch", "error"], at: "2026-11-06T19:00:00Z", uses: 1 };
const FAIL = { cmd: "frobctl run", out: "error: wobble mismatch\nexit 1" };
/* 2026-11-16: Gaming keeps only gaming cards (the owner: Gaming does not need the others' knowledge) */
const GCARD = { id: "L-game1", title: "fps drops after ten minutes of play", intent: "fps drops after ten minutes of play in a game",
  context: "", method: "Watch the GPU clock in Monitor; the owner sets the profile in Tweaks.", sources: [], category: "gaming", grade: "", from: "model:gaming",
  keys: ["fps", "drops", "minutes", "play"], at: "2026-11-15T19:00:00Z", uses: 1 };

let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const sheetText = p => p.evaluate(() => (document.getElementById("sheet") || document.body).innerText);

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  for (const app of ["www_nullcloud", "www_parallel"]) {   /* Phase C: Gaming carries no knowledge and no cards */
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const errs = [];
    p.on("pageerror", e => errs.push("pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(cards => { try { localStorage.setItem("m-learned", JSON.stringify(cards)); } catch (e) {} }, app === "www_gaming" ? [CARD, GCARD] : [CARD]);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html")); await p.waitForTimeout(900);
    const loaded = await p.evaluate(() => [!!window.MeridianKnowledge, !!window.MeridianLearn]);
    ok(loaded[0] && loaded[1], app + ": meridian-knowledge.js and meridian-learn.js load", JSON.stringify(loaded));

    if (app === "www_gaming") {
      /* Gaming: its own gaming card is in its Recipe library and goes to its agent's model; since 2026-11-16 the others' cards do not */
      await p.click('nav [data-view="tools"], [data-view="tools"]'); await p.waitForTimeout(400); await p.click("[data-kpack]"); await p.waitForTimeout(300);
      const lf = await p.$('#mkb [data-mks="learned"]');
      ok(!!lf, "Gaming Recipe library: the Learned filter is there");
      if (lf) { await lf.click(); await p.waitForTimeout(200); }
      const lib = await p.evaluate(() => (document.getElementById("mkb") || document.body).innerText);
      ok(/fps drops after ten minutes of play/.test(lib) && !/frobctl run fails/.test(lib), "Gaming Recipe library: its gaming card shows under Learned, the general card does not");
      await p.evaluate(() => window.MeridianKnowledge.close());
      const rq = await p.evaluate(() => G4.agentRequest("fps drops after ten minutes of play in a game"));
      ok(/L-game1/.test(rq.messages[rq.messages.length - 1].content) && /Meridian agent in Meridian Gaming/.test(rq.messages[0].content) && rq.used.indexOf("L-game1") >= 0, "Gaming agent: the model gets its gaming card with the agent layer");
      const rq2 = await p.evaluate(() => G4.agentRequest("frobctl run fails with error: wobble mismatch"));
      ok(rq2.used.indexOf("L-test1") < 0, "Gaming agent: a card that is not about gaming does not reach Gaming's model");
    } else if (app === "www_nullcloud") {
      const n = await p.evaluate(() => window.MeridianKnowledge.stats().total);
      await p.evaluate(() => go("about")); await p.waitForTimeout(300);   /* 2.5.0 Y: the line is on About (gear menu) */
      const en = await p.evaluate(() => document.body.innerText);
      ok(en.indexOf("Recipe library: loaded (" + n + " cards) · Learned cards: 1") >= 0, "NullCloud About line (en)", (en.match(/Recipe library[^\n]*/) || [""])[0]);
      await p.evaluate(() => { prefs.lang = "hr"; render(); }); await p.waitForTimeout(200);
      const hr = await p.evaluate(() => document.body.innerText);
      ok(hr.indexOf("Recipe library: loaded (" + n + " cards) · Learned cards: 1") >= 0, "NullCloud About line stays English with an old Croatian setting saved");
      await p.evaluate(() => { prefs.lang = "en"; render(); });
      ok(/L-test1/.test(await p.evaluate(() => nmCards("ask", "frobctl run fails with wobble mismatch"))), "NullCloud Ask gets the learned card");
      ok(!/L-test1/.test(await p.evaluate(() => nmCards("summary", "frobctl run fails with wobble mismatch"))), "NullCloud Summary does not");
    } else {
      /* the offline model runs through quietRetry (Termux); catch the prompt instead */
      await p.evaluate(() => { window.__prompts = []; window.quietRetry = function (script, done) { window.__prompts.push(script); done("MODEL test.gguf\nfrobctl reset\nexit 0"); }; });
      await p.evaluate(f => window.pmOpenFix(f, null), FAIL); await p.waitForTimeout(300);
      const t = await sheetText(p);
      ok(/Learned card L-test1 matched/.test(t) && !/NO CARD in your library/.test(t) && !/No card matched/.test(t), "Parallel fix sheet: 'Learned card L-test1 matched'");
      await p.evaluate(() => document.getElementById("pmfixask").click()); await p.waitForTimeout(300);
      const pr = await p.evaluate(() => window.__prompts[0] || "");
      ok(/L-test1/.test(pr) && /Use the learned card.{0,6}s Method/.test(pr) && !/NO CARD matched/.test(pr), "Parallel offline model prompt carries the learned card");
      await p.evaluate(f => { prefs.lang = "hr"; window.pmOpenFix(f, null); }, FAIL); await p.waitForTimeout(200);
      ok(/L-test1/.test(await sheetText(p)) && !/Pronađena/.test(await sheetText(p)), "Parallel fix sheet stays English with an old Croatian setting saved");
      await p.evaluate(f => { prefs.lang = "en"; localStorage.setItem("m-learned", "[]"); window.pmOpenFix(f, null); }, FAIL); await p.waitForTimeout(200);
      const none = await sheetText(p);
      ok(/NO CARD in your library/.test(none) && /No card matched, so it may only/.test(none), "Parallel without a learned card keeps the NO CARD text");
    }
    const wide = await p.evaluate(() => document.documentElement.scrollWidth);
    ok(wide <= 340, app + ": no sideways scroll at 340 px", "scrollWidth=" + wide);
    /* Parallel fetches config.json, which Chrome refuses on file:// pages; that happens before this change too */
    const fresh = errs.filter(e => !/Fetch API cannot load file:.*config\.json/.test(e));
    ok(!fresh.length, app + ": no console errors", fresh.slice(0, 3).join(" | "));
    await p.close();
  }
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
