/* Aurora, the assistant (3.0.10), in a real app page (Chat): the first meeting asks your name and keeps it in Core, she does
   not introduce herself twice, "I'll continue alone" gets "No problem … I'm here", she says what is on the screen, a question
   goes to Chat's model with the screen as its context, and without a model she says so plainly. She speaks up once per thing,
   never while you type. The Command deck has "Talk to Aurora".
   3.0.12: her round button above the orb; a tap on the page folds her into it and it brings her back; a conversation that
   ended closes by itself 3 s after her last word; the first meeting is on unless turned off (aurora/intro, the Voice studio).
   node tests/assistanttest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 260) : "")); if (!c) fails++; };

(async () => {
  /* Chat's pages without WebGL (their plain picture); Core's page needs WebGL2, so it opens in a second browser */
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const bh = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const ctxh = await bh.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const errs = [];
  const store = {};
  await ctx.exposeFunction("__keep", (k, v) => { store[k] = v; });
  const open = async (model) => {
    const p = await ctx.newPage(); p.on("pageerror", e => errs.push(String(e)));
    await p.addInitScript(() => { window.__auroraFresh = true; });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(() => { try { localStorage.setItem("m-dock", "open"); } catch (e) { } });   /* 3.0.17: the orbs live in the drawer; this test taps them */
    await p.addInitScript(([seed, model]) => {
      const st = Object.assign({}, seed);
      window.__sent = [];
      window.MeridianData = { available: () => "1", get: (n, k) => st[n + "/" + k] || "", put: (n, k, v) => { st[n + "/" + k] = v; window.__keep(n + "/" + k, v); return "ok"; },
        list: () => "{}", since: () => JSON.stringify({ rows: [], next: "", more: false }), del: () => "ok", send: () => "" };
      /* Core's work service: the model answers (or Core finds no model free) a moment later, on port tlm.work.chat */
      window.MeridianWork = { available: () => "1", app: () => "chat", lease: () => "ok", cancel: () => "ok",
        start: (kind, id, json) => { window.__sent.push(JSON.parse(json)); setTimeout(() => {
          const d = model ? { state: "done", kind: "http", text: JSON.stringify({ choices: [{ message: { content: "<think>x</think>Open Models and tap Download next to a small model." } }] }) }
                          : { state: "error", kind: "http", text: "", err: "no-model: no model free for \"aurora\" (8080 down, 8081 down, 8082 down, 8083 down): going on without one" };
          st["port.tlm.work.chat/" + id] = JSON.stringify({ seq: 1, at: Date.now(), from: "core", data: d }); }, 300); return "ok"; } };
    }, [store, model]);
    await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html"));
    return p;
  };
  const text = p => p.evaluate(() => { const t = document.querySelector("#mau .mau-t"); return t ? t.textContent : ""; });
  const type = async (p, s) => { await p.fill("#mau .mau-in input", s); await p.press("#mau .mau-in input", "Enter"); await p.waitForTimeout(200); };

  /* she starts after the first frame and an idle moment, then waits 2.5 s with Core (3.0.12): up to 8 s for her first word */
  let p = await open(true); await p.waitForFunction(() => { const t = document.querySelector("#mau .mau-t"); return t && /What should I call you/.test(t.textContent); }, null, { timeout: 8000 }).catch(() => { });
  ok(/I'm Aurora/.test(await text(p)) && /What should I call you\?/.test(await text(p)), "the first meeting: she introduces herself and asks your name", await text(p));
  await type(p, "my name is Alen");
  ok(store["auralis/name"] === "Alen", "your name is kept in Core (the same name her voice uses)", store["auralis/name"]);
  ok(/Nice to meet you, Alen\./.test(await text(p)) && /show you around/.test(await text(p)), "she greets you by name and offers the tour", await text(p));
  await type(p, "okay thanks, I'll continue alone");
  ok(/^No problem, Alen\. If you need anything, I'm here\.$/.test(await text(p)), "\"I'll continue alone\": no problem, I'm here", await text(p));
  const met = open(true).then(async (q) => { await q.waitForTimeout(2600); return q; });   /* the next page opens meanwhile */
  await p.evaluate(() => MeridianAurora.open()); await p.mouse.click(30, 120); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelector("#mau-btn").classList.contains("wait") && getComputedStyle(document.querySelector("#mau")).visibility === "hidden"), "a tap on the page folds her into her button: the page is yours");
  ok(await p.evaluate(() => { const b = document.querySelector("#mau-btn").getBoundingClientRect(), o = document.querySelector("#mdk-orb").getBoundingClientRect(); return b.bottom <= o.top && Math.abs((b.left + b.right) / 2 - (o.left + o.right) / 2) < 4; }), "her button sits just above the orb");
  await p.click("#mau-btn", { force: true }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.querySelector("#mau-btn").classList.contains("wait") && getComputedStyle(document.querySelector("#mau")).visibility !== "hidden" && /^Yes, Alen\?/.test(document.querySelector("#mau .mau-t").textContent)), "her button brings her back as she was");
  await p.evaluate(() => MeridianAurora.close()); await p.close();

  p = await met;
  ok(!(await p.evaluate(() => !!document.querySelector("#mau"))), "met once: she does not introduce herself again");
  await p.evaluate(() => MeridianAurora.open());
  ok(/^Yes, Alen\?/.test(await text(p)), "opened: \"Yes, Alen?\"", await text(p));
  await type(p, "what is this?");
  ok(/^You are in Chat/.test(await text(p)), "\"what is this\": what is on the screen, in the app's own words", await text(p));
  await type(p, "how do I get a model on the phone?");
  await p.waitForTimeout(1600);
  const sent = await p.evaluate(() => window.__sent.pop());
  const body = sent && JSON.parse(sent.body || "{}");
  ok(sent && sent.job === "aurora" && sent.path === "/v1/chat/completions" && !sent.url && body.messages && /Screen now: Chat/.test(body.messages[0].content) && /user's name is Alen/.test(body.messages[0].content), "a question goes to a model through Core (job aurora, Core picks the server), with the screen and your name", sent && JSON.stringify({ job: sent.job, path: sent.path, url: sent.url }));
  ok(/^Open Models and tap Download/.test(await text(p)), "the model's answer is hers (its thinking left out)", await text(p));
  await type(p, "yes"); await p.waitForTimeout(1600);
  ok(!/Let me think|show you around/.test(await text(p)), "a bare yes with nothing offered does not restart the tour, nor stays thinking", await text(p));
  ok(await p.evaluate(() => { MeridianAurora.close(); MeridianDeck.open(); return [...document.querySelectorAll(".mdk-row")].some(t => /Talk to Aurora/.test(t.textContent)); }), "the Command deck has Talk to Aurora");
  await p.evaluate(() => MeridianDeck.close());
  /* Chat's model gets her facts: what the question is about, read now; nothing for small talk */
  await p.evaluate(() => MeridianData.put("health", "maint", JSON.stringify({ needYou: 1, summary: "1 needs you", items: [{ id: "search", title: "Search is off" }] })));
  const fx = await p.evaluate(() => MeridianAurora.facts("the search is broken, how do I fix it?"));
  ok(fx.what.join() === "Health" && /Search is off/.test(fx.lines[0]), "a question about a problem: she gives Health's real state", JSON.stringify(fx));
  ok(await p.evaluate(() => MeridianAurora.facts("hi, how are you").lines.length === 0), "small talk: nothing from her");
  const own = await p.evaluate(() => { if (!window.MeridianLearn) return "no MeridianLearn"; MeridianAurora.hear("Aurora, remember that Samsung blocks the GPU governor even with the helper.", true);
    const c = MeridianLearn.all().find(x => x.from === "owner"); return c ? { t: document.querySelector("#mau .mau-t").textContent, m: MeridianLearn.forModel("Samsung GPU governor blocked", 3000).text } : "not saved"; });
  ok(own && /^Saved as a card from you: Samsung blocks/.test(own.t) && /\[from the owner/.test(own.m), "\"remember that …\": a card from you, and the model sees it as your experience", JSON.stringify(own).slice(0, 300));
  const gc = await p.evaluate(async () => { const c = await gatherContext("the search is broken, how do I fix it?", 4, false, false, true); return { has: /What Aurora sees on this phone now/.test(c.text), aurora: c.aurora }; });
  ok(gc.has && gc.aurora.length === 1 && gc.aurora[0].what === "Health", "Chat's context for the model carries her facts, and the answer keeps them for \"Aurora checked\"", JSON.stringify(gc));
  await p.close();

  p = await open(false); await p.waitForTimeout(2600);
  await p.evaluate(() => MeridianAurora.open()); await type(p, "how do I get a model on the phone?"); await p.waitForTimeout(1600);
  ok(/no model is running/.test(await text(p)) && /show you around/.test(await text(p)), "no model running: she says so plainly, and what she can do", await text(p));
  await p.evaluate(() => MeridianAurora.close());
  /* she speaks up once per thing, never while you type */
  await p.evaluate(() => { MeridianData.put("health", "maint", JSON.stringify({ needYou: 1, summary: "1 needs you", items: [{ id: "termuxperm", title: "Termux does not let Meridian run commands" }] })); });
  await p.evaluate(() => { const i = document.createElement("input"); i.id = "__t"; document.body.appendChild(i); i.focus(); MeridianAurora.check(); });
  ok(!(await p.evaluate(() => !!document.querySelector("#mau"))), "not while you type");
  await p.evaluate(() => { document.getElementById("__t").remove(); MeridianAurora.check(); });
  ok(/Is everything okay\? Health has something that needs you: Termux/.test(await text(p)), "Health needs you: she asks if everything is okay and says what", await text(p));
  await p.evaluate(() => { MeridianAurora.close(); const s = MeridianAurora.state(); s.lastNotice = 0; MeridianData.put("aurora", "state", JSON.stringify(s)); MeridianAurora.check(); });
  ok(!(await p.evaluate(() => !!document.querySelector("#mau"))), "and she does not say the same thing twice");
  /* the first meeting turned off (the Voice studio): not met yet, she does not introduce herself, a tap on her is a plain hello */
  const off = await p.evaluate(() => { MeridianData.put("aurora", "intro", "off"); const s = MeridianAurora.state(); s.met = 0; MeridianData.put("aurora", "state", JSON.stringify(s));
    MeridianAurora.open(); return document.querySelector("#mau .mau-t").textContent; });
  ok(/^Yes, Alen\?/.test(off), "first meeting turned off: no introduction, a tap on her is a plain hello", off);
  /* a conversation that ended (only "Close" left to tap) closes by itself 3 s after her last word; Core's page opens meanwhile */
  const p3 = p; await p3.evaluate(() => MeridianAurora.hear("okay thanks, I'll continue alone", true));
  const bye = await text(p3), ended = p3.waitForTimeout(3300).then(() => p3.evaluate(() => !document.querySelector("#mau")));

  /* the tour in Core: what is not done yet comes first, with its place shown on the screen; it moves on when you did it */
  p = await ctxh.newPage(); p.on("pageerror", e => errs.push(String(e)));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(() => { try { localStorage.setItem("m-dock", "open"); } catch (e) { } });   /* 3.0.17: the orbs live in the drawer; this test taps them */
  await p.addInitScript(() => { const st = { "auralis/name": "Alen", "aurora/state": JSON.stringify({ met: 1 }), "setup/state": JSON.stringify({ steps: [{ id: "termux", title: "Termux: commands", why: "Meridian runs its tools in Termux.", state: "needs" }, { id: "translator", title: "The Croatian translator (optional)", why: "", state: "optional" }] }) };
    window.MeridianData = { available: () => "1", get: (n, k) => st[n + "/" + k] || "", put: (n, k, v) => { st[n + "/" + k] = v; return "ok"; }, list: () => "{}", since: () => JSON.stringify({ rows: [] }), del: () => "ok", send: () => "" }; window.__st = st; });
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await p.waitForTimeout(3000);
  ok(/^No problem, Alen\./.test(bye) && await ended, "the conversation ended: she closes by herself 3 s after her last word", bye); await p3.close();
  await p.evaluate(() => { if (window.HubNative) HubNative.setup = undefined; MeridianAurora.tour(); }); await p.waitForTimeout(600);
  ok(/Still to do: Termux\./.test(await text(p)) && await p.evaluate(() => !!document.querySelector("#mau-ring")), "Core's tour starts with what is not done (an optional step is not counted), its place ringed", await text(p));
  await p.evaluate(() => { __st["setup/state"] = JSON.stringify({ steps: [{ id: "termux", state: "done", title: "T" }] }); MeridianAurora.hear("next"); }); await p.waitForTimeout(500);
  ok(/This orb is in all five apps/.test(await text(p)), "done is skipped: next the orb", await text(p));
  await p.evaluate(() => MeridianDeck.open()); await p.waitForFunction(() => /That is the Command deck/.test((document.querySelector("#mau .mau-t") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
  ok(/That is the Command deck/.test(await text(p)), "it moves on when you opened the deck, not when she stopped talking", await text(p));
  ok(await p.evaluate(() => { const m = document.querySelector("#mau"); return m.classList.contains("top") && m.getBoundingClientRect().top < 60; }), "over the open deck her words move to the top, both are seen");
  /* 3.0.11 (the owner's report): in the deck she reports Health, "Show me" shows it with the deck closed (not behind it),
     and a tap on the page afterwards leaves no ring or shade behind */
  await p.evaluate(() => { MeridianAurora.close(); const s = MeridianAurora.state(); s.tour = false; s.lastNotice = 0; s.told = {}; MeridianData.put("aurora", "state", JSON.stringify(s));
    MeridianData.put("health", "maint", JSON.stringify({ needYou: 1, summary: "One thing needs you.", items: [{ id: "search", title: "Search by meaning could not be started." }] }));
    MeridianDeck.open(); });
  await p.evaluate(() => { const i = document.activeElement; if (i && i.blur) i.blur(); MeridianAurora.check(); }); await p.waitForTimeout(300);
  ok(/Health has something that needs you/.test(await text(p)), "in the deck she says Health needs you", await text(p));
  await p.evaluate(() => [...document.querySelectorAll("#mau .mau-c button")].find((b) => /Show me/.test(b.textContent)).click()); await p.waitForTimeout(900);
  await p.waitForFunction(() => document.getElementById("prefs").classList.contains("on"), null, { timeout: 4000 }).catch(() => {});   /* Settings opens after the deck has closed */
  const shown = await p.evaluate(() => { const r = document.querySelector("#mau-ring"); return { deck: !!document.querySelector(".mdk-veil,.mdk-gv"), ring: !!r && getComputedStyle(r).display !== "none", prefs: document.getElementById("prefs").classList.contains("on") }; });
  ok(!shown.deck && shown.ring && shown.prefs, "\"Show me\": the deck is closed and Health is ringed in Settings", JSON.stringify(shown));
  /* 3.0.32 her window is taller (the owner's design): the tap goes to the page, beside her window, wherever she stands */
  const pt = await p.evaluate(() => { const r = document.getElementById("mau").getBoundingClientRect(); return { x: 30, y: r.top > 120 ? Math.round(r.top / 2) : Math.round((r.bottom + innerHeight) / 2) }; });
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.querySelector("#mau-ring") && document.querySelector("#mau-btn").classList.contains("wait")), "a tap on the page: she folds, and her ring and its shade go with her");
  await p.close();

  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close(); await bh.close();
  console.log(fails ? fails + " failed" : "all ok"); process.exit(fails ? 1 : 0);
})();
