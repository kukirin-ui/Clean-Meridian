/* Knowledge pack in the apps: Chat, Gaming, Parallel and NullCloud load meridian-knowledge.js with their own app context,
   Core does not; each app opens the offline recipe library from its own menu (search in English and Croatian, card ids,
   helper and status filters, one card); Chat's "Ask with this card" fills the message and the card reaches the model;
   Parallel runs a card command only through askRun; Gaming's failed benchmark shows the matching card. Phone 340 x 740,
   shared bridge mock tests/bridges.js. Optional: SHOTS=<dir> saves screenshots at 390 x 844.
   node tests/knowledgeapps.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { withCorePack } = require("./corepack");   /* 3.0.00: the pack is in Core; this plays Core's mirror */
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.SHOTS || "";
const VW = SHOTS ? 390 : 340, VH = SHOTS ? 844 : 740;
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const APPS = { www: "chat", www_parallel: "parallel", www_nullcloud: "nullcloud" };   /* Phase C: Gaming carries no knowledge */

function fakes() {
  const T = window.__t = { reqs: [], answers: [] };
  const over = window.__mf.over;
  over["MeridianPhone.hasProviderKey"] = function () { return true; };
  over["MeridianPhone.webGet"] = function () { return "ERR offline"; };
  over["MeridianPhone.agentStart"] = function (json) {
    const req = JSON.parse(json), id = "t" + T.reqs.length; T.reqs.push(req);
    const content = T.answers.shift() || "Plain answer.";
    setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: content } }); }, 30);
    return id;
  };
}

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  const shot = async (p, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + ".png") }); } };
  for (const dir of Object.keys(APPS)) {
    const app = APPS[dir];
    const p = await b.newPage({ viewport: { width: VW, height: VH }, reducedMotion: "reduce" });
    const errs = [];
    p.on("pageerror", e => errs.push("pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error" && !/config\.json|ERR_FILE_NOT_FOUND|net::/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await withCorePack(p);
    if (app === "chat") { await p.addInitScript(fakes); await p.addInitScript(chatSeed, { x: { choice: "", web: "off" } }); }
    await p.goto("file://" + path.join(ROOT, "out/assets", dir, "index.html")); await p.waitForTimeout(1200);
    const info = await p.evaluate(() => { const K = window.MeridianKnowledge; return K ? { app: K.app, v: K.version, n: K.stats().total, browse: typeof K.browse } : null; });
    ok(info && info.app === app && info.v === "2026-11-18" && info.n > 250 && info.browse === "function", app + ": the pack loads with app context '" + app + "'", JSON.stringify(info));

    /* 2026-11-12: the agent layer this app's models get names this app, and the app loads meridian-learn.js (memory) */
    const ag = await p.evaluate(() => ({ a: window.MeridianKnowledge.agent({ size: "small" }), p: window.MeridianKnowledge.prefixSmall, ml: !!(window.MeridianLearn && window.MeridianLearn.fromReply) }));
    const NAME = { chat: "Meridian Chat", gaming: "Meridian Gaming", parallel: "Parallel", nullcloud: "NullCloud" }[app];
    ok(ag.a.indexOf("You are the Meridian agent in " + NAME + ",") === 0 && ag.p === ag.a && ag.ml, app + ": the agent layer names " + NAME + " (data-app), and meridian-learn.js is loaded");

    /* open the library from the app's own menu */
    if (app === "chat") { await p.evaluate(() => { drawerOpen = true; paint(); }); await p.waitForTimeout(150); await p.click('[data-xgo="kpack"]'); }
    else if (app === "nullcloud") { await p.evaluate(() => go("about")); await p.waitForTimeout(300); await p.click("[data-kpack]"); }
    else { await p.click('nav [data-view="tools"], [data-view="tools"]'); await p.waitForTimeout(400); await p.click("[data-kpack]"); }
    await p.waitForTimeout(250);
    ok(await p.evaluate(() => !!document.getElementById("mkb") && document.querySelectorAll("#mkb .mkit").length > 10), app + ": Recipe library opens from the app's menu with the card list");
    if (app === "chat" || app === "parallel") await shot(p, app + "-library");
    const search = async q => { await p.fill("#mkb input", q); await p.waitForTimeout(300); return p.evaluate(() => [...document.querySelectorAll("#mkb .mkit")].map(x => x.querySelector(".mkid").textContent)); };
    let ids = await search("t16");
    ok(ids[0] === "t16-phantom-process-killer", app + ": card id 't16' finds T16 first", ids.slice(0, 2).join(","));
    ids = await search("termux greška signal 9 ubija posao");
    ok(ids.indexOf("t16-phantom-process-killer") >= 0 && ids.indexOf("t16-phantom-process-killer") < 3, app + ": a Croatian search finds T16", ids.slice(0, 3).join(","));
    if (app === "gaming") {
      ids = await search("vulkan gpu slow");
      ok(/^(m07|m18)/.test(ids[0] || ""), "gaming: 'vulkan gpu slow' puts a Gaming card first", ids.slice(0, 3).join(","));
      await shot(p, "gaming-library-vulkan");
    }
    await search("");
    await p.click('#mkb [data-mks="inbox"]'); await p.waitForTimeout(200);
    const badges = await p.evaluate(() => [...document.querySelectorAll("#mkb .mkit .mkbadge")].map(x => x.className));
    ok(badges.length && badges.every(c => /inbox/.test(c)), app + ": the Inbox filter shows only unreviewed cards", badges.length);
    await p.click('#mkb [data-mks=""]'); await p.click('#mkb [data-mkh="meridian"]'); await p.waitForTimeout(200);
    const mer = await p.evaluate(() => [...document.querySelectorAll("#mkb .mkit .mkid")].map(x => x.textContent));
    ok(mer.length >= 19 && mer.every(id => /^m\d/.test(id)), app + ": the Meridian helper lists the Meridian cards", mer.length);
    await p.click('#mkb [data-mkh=""]');
    await search("m11"); await p.click("#mkb .mkit"); await p.waitForTimeout(200);
    const card = await p.evaluate(() => document.querySelector("#mkb .mkcard").innerText);
    ok(/Change the theme/.test(card) && /Verify:/.test(card) && !/Inbox: unreviewed|Inbox: nepregledano/.test(card), app + ": a code-checked Meridian card (M11, proven) opens with Steps and Verify, no inbox note");
    await p.click("#mkb [data-mkback]");
    await search("t16"); await p.click("#mkb .mkit"); await p.waitForTimeout(200);
    const card2 = await p.evaluate(() => document.querySelector("#mkb .mkcard").innerText);
    ok(/Verify:/.test(card2) && /Inbox: unreviewed|Inbox: nepregledano/.test(card2), app + ": an inbox card (T16) opens with Verify and the inbox note");
    const nCalls = await p.evaluate(() => window.__mf.calls.length);
    await p.click("#mkb [data-mkcopy]"); await p.waitForTimeout(100);
    const cc = await p.evaluate(n => window.__mf.calls.slice(n).map(c => c.bridge + "." + c.method).join(","), nCalls);
    ok(/MeridianPhone\.(clip|copy)/.test(cc), app + ": Copy card goes through the app's own clipboard bridge", cc.slice(0, 80));
    const wide = await p.evaluate(() => document.getElementById("mkb").scrollWidth);
    ok(wide <= VW, app + ": no sideways scroll in the library at " + VW + " px", wide);
    if (app === "parallel" || app === "nullcloud") await shot(p, app + "-card-m11");

    if (app === "chat") {
      await p.click('#mkb [data-mkback]'); await search("t16"); await p.click("#mkb .mkit"); await p.waitForTimeout(150);
      await shot(p, "chat-card-t16");
      await p.click("#mkb [data-mkask]"); await p.waitForTimeout(200);
      const draft = await p.evaluate(() => document.getElementById("draft").value);
      ok(!(await p.$("#mkb")) && /^Card t16-phantom-process-killer: /.test(draft), "chat: 'Ask with this card' closes the library and fills the message", draft.slice(0, 60));
      await p.evaluate(() => { __t.answers = ["Card T16 (INBOX, unreviewed). Android's phantom process killer stops the job.\n\n1. Android 14+: Developer options > Disable child process restrictions.\n2. Then run `termux-wake-lock` and start the build again.\n\nVerify: the job survives. Card id: t16-phantom-process-killer"]; });
      await p.fill("#draft", "Termux build dies with [Process completed (signal 9) - press Enter]");
      await p.click("#send"); await p.waitForTimeout(300);
      if (await p.$('[data-pgchat="online"]')) await p.click('[data-pgchat="online"]');   /* 2.6.19: the model board, Chat answers online */
      await p.waitForFunction(() => !!document.getElementById("send") && !document.getElementById("stop"), null, { timeout: 10000 }).catch(() => null); await p.waitForTimeout(400);
      const req = await p.evaluate(() => JSON.stringify((__t.reqs[__t.reqs.length - 1] || {}).messages || []));
      ok(/--- CARD t16-phantom-process-killer \[INBOX \(unreviewed\)\] ---/.test(req) && (req.match(/--- CARD /g) || []).length <= 3, "chat: the model gets the T16 card (1..3 cards, never the library)", (req.match(/--- CARD [^\s]+/g) || []).join(","));
      ok(req.length < 40000, "chat: the request stays small", req.length);
      const meta = await p.evaluate(() => document.getElementById("msgs").innerText);
      ok(/t16-phantom-process-killer/.test(meta), "chat: the answer shows the card it used");
      await shot(p, "chat-turn-card-hit");
      await p.evaluate(() => { __t.answers = ["Paris."]; });
      await p.fill("#draft", "what is the capital of France?"); await p.click("#send");
      await p.waitForFunction(() => !!document.getElementById("send") && !document.getElementById("stop"), null, { timeout: 10000 }).catch(() => null); await p.waitForTimeout(300);
      const req2 = await p.evaluate(() => JSON.stringify((__t.reqs[__t.reqs.length - 1] || {}).messages || []));
      ok(!/--- CARD /.test(req2), "chat: an off-topic question gets no card");
    }
    if (app === "parallel") {
      await p.evaluate(() => { window.__runs = []; window.askRun = function (t, c, d, w) { window.__runs.push([t, c, w]); }; });
      await p.click('#mkb [data-mkback]'); await search("t17"); await p.click("#mkb .mkit"); await p.waitForTimeout(150);
      const nRun = await p.evaluate(() => document.querySelectorAll("#mkb [data-mkrun]").length);
      ok(nRun >= 1, "parallel: a card's commands have Run buttons", nRun);
      await p.click("#mkb [data-mkrun]"); await p.waitForTimeout(200);
      const runs = await p.evaluate(() => window.__runs);
      ok(runs.length === 1 && runs[0][0] === "t17-termux-storage-not-set-up" && runs[0][1] === "termux-setup-storage" && !(await p.$("#mkb")), "parallel: Run goes through askRun with the card id (nothing runs by itself)", JSON.stringify(runs[0] || []));
    }
    if (app === "gaming") {
      await p.click('#mkb [data-mkclose]');
      const c = await p.evaluate(() => { const x = G4.benchCard("llama-bench is not installed. In Termux: pkg install llama-cpp NOBENCH"); return x && x.id; });
      ok(c === "m18-gaming-model-benchmark-fails", "gaming: a failed benchmark (no llama-bench) matches card M18", c);
      const v = await p.evaluate(() => { const x = G4.benchCard("llama-bench -m model.gguf -ngl 99\nggml_vulkan: No devices found\nllama-bench: error", true); return x && x.id; });
      ok(/^(m07|r19)-/.test(v || ""), "gaming: a Vulkan 'No devices found' run matches a Vulkan / GPU offload card (M07 or proven R19)", v);
      const n = await p.evaluate(() => G4.benchCard("llama-bench -m x.gguf\nSegmentation fault", true));
      ok(n === null || /^(m18|m07|r19)/.test(n.id), "gaming: an unknown failure shows no unrelated card", n && n.id);
      const html = await p.evaluate(() => { G4.bn.err = "llama-bench is not installed. In Termux: pkg install llama-cpp"; G4.bn.errCard = G4.benchCard(G4.bn.err); return G4.benchHtml ? G4.benchHtml() : ""; });
      if (html) ok(/Recipe card M18/.test(html) && /data-kcard="m18-gaming-model-benchmark-fails"/.test(html), "gaming: the benchmark card shows 'Recipe card M18' with Open card");
    }
    ok(!errs.length, app + ": no page errors", errs.join(" | ").slice(0, 300));
    await p.close();
  }
  /* 3.0.00: the pack is in Core only (its mirror serves it to every app); no app carries a copy. Core's page reads it for the
     Knowledge tree; it still sends no prompts to a model. */
  const hub = await b.newPage({ viewport: { width: VW, height: VH } });
  await hub.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await hub.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "reduce" })); } catch (e) { } });   /* the still 3D menu: this part reads the Knowledge tree */
  await hub.goto("file://" + path.join(ROOT, "out/assets/hub/index.html"), { timeout: 60000 }); await hub.waitForTimeout(800);
  ok(fs.existsSync(path.join(ROOT, "out/assets/hub/knowledge-pack.json")) && ["www", "www_gaming", "www_parallel", "www_nullcloud"].every(d => !fs.existsSync(path.join(ROOT, "out/assets", d, "knowledge-pack.json"))),
     "the pack is in Core only: no app carries a copy");
  ok(["www", "www_parallel", "www_nullcloud", "hub"].every(d => fs.statSync(path.join(ROOT, "out/assets", d, "meridian-knowledge.js")).size < 200000),
     "the apps carry the engine only, not the pack");
  await b.close();
  console.log(fails ? "\n" + fails + " FAILED" : "\nall passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
