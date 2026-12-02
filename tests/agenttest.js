/* The Meridian agent layer in the four model apps (2026-11-12): any model in Chat, Gaming, Parallel or NullCloud gets the same
   layer (meridian-knowledge.js agent(): the user's language, the library, memory, LEARN_CARD, the five apps, OPEN_APP), the
   recipe cards (RAG) and the learned cards (memory); a LEARN_CARD in a reply becomes a learned card (never proven, secrets,
   personal data, prices, incomplete blocks and copies refused); OPEN_APP gives an Open button that opens the app only on a tap;
   a card saved in one app is in the others through Core's shared data. Part 1 runs without a browser.
   Phone size 340 x 740, shared bridge mock tests/bridges.js.  node tests/agenttest.js   (SHOTS=dir saves screenshots) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."), A = d => path.join(ROOT, "out/assets", d);
const SHOTS = process.env.SHOTS || "";
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const LEARN = (title, method, extra) => "LEARN_CARD\nTitle: " + title + "\nIntent: " + (extra && extra.intent || "keep " + title.toLowerCase()) + "\nContext: Galaxy S26, Termux\nMethod: " + method
  + "\nSources: " + (extra && extra.sources || "UNFILLED") + "\nCategory: " + (extra && extra.cat || "termux") + "\nEND_CARD";

/* ---------- part 1: meridian-learn.js with the pack, no browser ---------- */
(function () {
  const store = {}, W = { location: { pathname: "" }, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
  W.window = W; const ctx = vm.createContext(W);
  /* 3.0.00: the pack is in Core only (knowledge-pack.json, the mirror's "pack" section); a test gives it to the engine as Core would */
  W.MERIDIAN_KNOWLEDGE_DATA = JSON.parse(fs.readFileSync(A("hub/knowledge-pack.json"), "utf8"));
  vm.runInContext(fs.readFileSync(A("www/meridian-knowledge.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(A("www/meridian-secrets.js"), "utf8"), ctx);   /* 3.0.15: loaded before meridian-learn.js in every page */
  vm.runInContext(fs.readFileSync(A("www/meridian-learn.js"), "utf8"), ctx);
  const ML = W.MeridianLearn, K = W.MeridianKnowledge;
  const copies = ["www", "www_parallel", "www_nullcloud"].map(d => fs.readFileSync(A(d + "/meridian-learn.js"), "utf8"));
  ok(copies.every(c => c === copies[0]), "meridian-learn.js is one file in Chat, Parallel and NullCloud");
  ok(!fs.existsSync(A("www_gaming/meridian-learn.js")) && !fs.existsSync(A("www_gaming/meridian-knowledge.js")), "Phase C: Gaming carries no knowledge and no learned cards");
  /* 2026-11-16: Core carries meridian-learn.js for the owner's Merge review of the shared cards; it has no model.
     3.0.00: the pack is in Core only (its mirror serves it); Core's page has the engine for the Knowledge tree, never prompts */
  const hubLearn = fs.existsSync(A("hub/meridian-learn.js")) ? fs.readFileSync(A("hub/meridian-learn.js"), "utf8") : "";
  const hubJs = ["index.html", "hub.js", "core.js", "hub-knowledge.js"].map(f => fs.existsSync(A("hub/" + f)) ? fs.readFileSync(A("hub/" + f), "utf8") : "").join("\n");
  ok(fs.existsSync(A("hub/knowledge-pack.json")) && hubLearn === copies[0] && !/forModel|fromReply|agentRequest/.test(hubJs), "Core (hub) holds the pack and no model; its meridian-learn.js is the same file, and it sends no prompts");

  let r = ML.fromReply("Evo rješenja.\n\n```\n" + LEARN("Wake lock for long llama runs", "termux-wake-lock\nllama-server -m model.gguf\ntermux-wake-unlock", { sources: "https://wiki.termux.com/wiki/Termux-wake-lock, a forum post I remember" }) + "\n```\nOPEN_APP: parallel", { app: "chat", verified: ["https://wiki.termux.com/wiki/Termux-wake-lock"] });
  const c1 = r.saved[0] && r.saved[0].card;
  ok(r.saved.length === 1 && !r.rejected.length && c1 && /^L-/.test(c1.id), "LEARN_CARD is saved as a learned card", c1 && c1.id);
  ok(r.clean === "Evo rješenja." && !/LEARN_CARD|END_CARD|OPEN_APP|```/.test(r.clean), "the block, its fence and OPEN_APP leave the shown answer", JSON.stringify(r.clean));
  ok(c1 && c1.intent && /Galaxy S26/.test(c1.context) && /Saved by the model in Meridian Chat/.test(c1.context) && /wake-unlock/.test(c1.method) && c1.category === "termux" && c1.from === "model:chat", "ICM layout: Intent, Context, Method, category, from");
  ok(c1 && c1.grade === "E1" && c1.sources[0] === "https://wiki.termux.com/wiki/Termux-wake-lock" && /^unverified: /.test(c1.sources[1]), "a source counts only when it was in the conversation; others stay 'unverified:'", JSON.stringify(c1 && c1.sources));
  ok(c1 && !("status" in c1) && !/proven/i.test(JSON.stringify(c1)) && /Tier:\*\* learned/.test(ML.toMd(c1)), "never proven: tier learned", ML.toMd(c1).split("\n")[2]);
  ok(r.open.length === 1 && r.open[0].pkg === "com.meridian.parallel", "OPEN_APP: parallel → Parallel");
  ok(ML.all().some(x => x.id === c1.id) && K.browse && true, "the card is in MeridianLearn.all()");
  /* the same card again: improved, not duplicated */
  r = ML.fromReply(LEARN("Wake lock for long llama runs", "termux-wake-lock\ncheck with termux-wake-lock status in the notification"), { app: "gaming" });
  ok(r.saved.length === 1 && r.saved[0].merged && ML.all().length === 1 && /notification/.test(ML.all()[0].method), "a close card is improved, not duplicated", ML.all().length + " cards");
  r = ML.fromReply(LEARN("No sources card", "pkg install foo\nfoo --version"), { app: "parallel" });
  ok(r.saved[0] && r.saved[0].card.grade === "UNFILLED" && !r.saved[0].card.sources.length, "Sources: UNFILLED → grade UNFILLED, no sources");
  const n0 = ML.all().length;
  const bad = [
    ["incomplete (no Method)", "LEARN_CARD\nTitle: Something new\nIntent: something\nEND_CARD", "incomplete"],
    ["incomplete (no Title or Intent)", "LEARN_CARD\nMethod: run this and that\nEND_CARD", "incomplete"],
    ["password", LEARN("Login to my box", "ssh me@box then password: hunter2secret"), "secret"],
    ["API key", LEARN("Use the API", "export KEY=sk-abcdefghijklmnopqrstuvwx and call it"), "secret"],
    ["GitHub token", LEARN("Push with a token", "git push https://ghp_abcdefghijklmnopqrstuvwxyz0123@github.com"), "secret"],
    ["private key", LEARN("Key file", "-----BEGIN OPENSSH PRIVATE KEY----- paste it into ~/.ssh"), "secret"],
    ["e-mail", LEARN("Mail me", "write to alen.example@gmail.com with the log"), "personal data"],
    ["phone number", LEARN("Call support", "call +385 91 234 5678 and ask for a reset"), "personal data"],
    ["price", LEARN("Cheap host", "rent a GPU box for 20 EUR a month and run it"), "price"]
  ];
  bad.forEach(b => { const x = ML.fromReply(b[1], { app: "chat" }); ok(!x.saved.length && x.rejected.length === 1 && x.rejected[0].why === b[2] && !/LEARN_CARD/.test(x.clean), "refused: " + b[0], x.rejected[0] && x.rejected[0].why); });
  ok(ML.all().length === n0, "nothing saved by the refused blocks");
  const ssh = ML.fromReply(LEARN("ssh to GitHub with a key", "ssh-keygen -t ed25519\nssh -T git@github.com"), { app: "parallel" });
  ok(ssh.saved.length === 1, "git@github.com in a command is not personal data");
  /* a copy of a card the model was given this turn is not new knowledge */
  const t18 = K.card("t18-pkg-unable-to-locate-package");
  const steps = (t18.body.match(/- \*\*Steps:\*\*([\s\S]*?)- \*\*Why/) || [])[1] || t18.body;
  const cp = ML.fromReply(LEARN("Unable to locate package fix", steps.replace(/^\s*\d+\.\s*/gm, "")), { app: "chat", injected: ["t18-pkg-unable-to-locate-package"] });
  ok(!cp.saved.length && /^copy of T18/.test((cp.rejected[0] || {}).why || ""), "a restatement of an injected pack card (T18) is refused", (cp.rejected[0] || {}).why);
  const own = ML.fromReply(LEARN("Unable to locate package fix", steps.replace(/^\s*\d+\.\s*/gm, "")), { app: "chat", injected: [] });
  ok(own.saved.length === 1, "the same text without that card in the turn is saved (the copy check is per turn)");
  /* family handoff: named apps, never this app, nothing opens by itself */
  const h = ML.fromReply("Za to otvori Gaming, a naredbu pokreni u Parallelu.\nOPEN_APP: nullcloud", { app: "gaming" });
  ok(h.open.map(f => f.id).join() === "nullcloud", "OPEN_APP marker; 'otvori Gaming' inside Gaming is not offered", h.open.map(f => f.id).join());
  const h2 = ML.fromReply("Open Parallel and run it there. Then go to Meridian Core.", { app: "chat" });
  ok(h2.open.map(f => f.id).join() === "parallel,core", "'Open Parallel' / 'go to Meridian Core' without the marker", h2.open.map(f => f.id).join());
  const chips = ML.chipsHtml(h2.open, { lang: "en", cls: "ghost" });
  ok(/data-ml-open="com.meridian.parallel"/.test(chips) && /Open Parallel/.test(chips) && /data-ml-open="com.meridian.core"/.test(chips) && /type="button"/.test(chips), "chipsHtml: one Open button per app", chips.slice(0, 120));
  ok(ML.chipsHtml([], {}) === "" && ML.openApp("com.evil.app") === false, "no buttons for nothing; openApp refuses a package outside the family");
  /* honesty pass: no save or button the reply did not really carry */
  const n1 = ML.all().length;
  const cut = ML.fromReply("Evo.\nLEARN_CARD\nTitle: Half written fix\nIntent: fix the mirror\nMethod: termux-change-repo\npkg upd", { app: "chat" });
  ok(!cut.saved.length && cut.rejected[0] && cut.rejected[0].why === "incomplete", "a reply cut off before END_CARD / Category is not saved", cut.rejected[0] && cut.rejected[0].why);
  const noInt = ML.fromReply("LEARN_CARD\nTitle: Only a title here\nMethod: run this and then that\nEND_CARD", { app: "chat" });
  ok(!noInt.saved.length && noInt.rejected[0].why === "incomplete", "no Intent → incomplete");
  const tpl = ML.fromReply("LEARN_CARD\nTitle: short title\nIntent: what it is for\nContext: phone, app, versions, when it applies\nMethod: the steps, one per line\nSources: UNFILLED\nCategory: general\nEND_CARD", { app: "parallel" });
  ok(!tpl.saved.length && tpl.rejected[0].why === "template", "the echoed template is not a card", tpl.rejected[0] && tpl.rejected[0].why);
  ok(ML.all().length === n1, "nothing saved by the cut, Intent-less or template blocks");
  const pre = ML.fromReply(LEARN("Exact source only", "pkg install foo\nfoo --version", { sources: "https://wiki.termux.com/wiki/Termux-wake-lock-extra, https://wiki.termux.com/wiki/Termux-wake-lock/#top" }), { app: "chat", verified: ["https://wiki.termux.com/wiki/Termux-wake-lock"] });
  const pc = pre.saved[0] && pre.saved[0].card;
  ok(pc && pc.grade === "E1" && /^unverified: /.test(pc.sources[0]) && pc.sources[1] === "https://wiki.termux.com/wiki/Termux-wake-lock/#top", "evidence only for the exact URL the app used (a longer path stays unverified)", JSON.stringify(pc && pc.sources));
  const neg = ML.fromReply("Don't open Gaming for this, and do not go to Core. Ne idi u Parallel. Open NullCloud and paste the page.", { app: "chat" });
  ok(neg.open.map(f => f.id).join() === "nullcloud", "\"don't open X\" / \"ne idi u X\" gives no button", neg.open.map(f => f.id).join());
  ML.fail(pc.id, "did not work on the phone");
  ML.fromReply(LEARN("Exact source only", "pkg install foo\nfoo --version"), { app: "chat" });
  ok(ML.all().find(x => x.id === pc.id).failed, "the same text again does not clear a failure mark");
  ML.fromReply(LEARN("Exact source only", "pkg install foo\nfoo --version\npkg reinstall foo when the version is wrong"), { app: "chat" });
  ok(!ML.all().find(x => x.id === pc.id).failed, "a save that adds a new method line clears it");
  const lf = ML.forModel("exact source only", 3000);
  ok(/NOT reviewed/.test(lf.text) && /\[learned, evidence (E1|UNFILLED)\]/.test(lf.text) && !/follow them/.test(lf.text), "learned cards go to a model marked unreviewed with their evidence", lf.text.split("\n")[0].slice(0, 90));
  const lo = K.turn("how do I fix exact source only", { app: "chat", modelB: 7 });
  ok(lo.used.length && lo.used.every(id => /^L-/.test(id)) && /^INDEX SEARCH: NO CARD in the recipe library/.test(lo.context) && /Learned cards/.test(lo.context), "only a learned card matched: the model is told there is NO CARD in the library", lo.used.join(","));
  /* the learned card is memory for the next turn of any model */
  const tr = K.turn("wake lock for long llama runs on termux", { app: "nullcloud", modelB: 7 });
  ok(tr.used.some(id => /^L-/.test(id)) && /Learned cards \(saved by the models/.test(tr.context) && /You are the Meridian agent in NullCloud/.test(tr.system), "turn(): learned cards come back as memory with the agent layer", tr.used.join(","));
})();

/* ---------- part 2: the four apps in the browser ---------- */
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { withCorePack } = require("./corepack");
const { chatSeed } = require("./chatseed");
/* Core's shared data: one store the test carries from app to app (each page starts with what the earlier apps saved) */
let CORE = { aurora: { state: JSON.stringify({ met: 1 }) } };   /* Aurora already met, in Core (her first meeting is assistanttest's) */
function coreMock(start) {
  const db = window.__coreDb = start || {};
  window.MeridianData = { available: () => "1", get: (n, k) => (db[n] || {})[k] || "", put: (n, k, v) => { (db[n] = db[n] || {})[k] = v; return "ok"; },
    del: () => "ok", list: n => JSON.stringify(db[n] || {}), add: () => "", clear: () => "ok", watch: () => "ok" };
}
const keepCore = async p => { CORE = await p.evaluate(() => window.__coreDb); };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, n + ".png") }); } };
  const page = async (dir, inits) => {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    p.errs = [];
    p.on("pageerror", e => p.errs.push("pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error" && !/config\.json|ERR_FILE_NOT_FOUND|net::/.test(m.text())) p.errs.push(m.text().slice(0, 200)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await withCorePack(p);   /* 3.0.00: the pack comes from Core's mirror */
    /* every toast text, so a test does not depend on how long a toast stays */
    for (const f of inits || []) await p.addInitScript(f[0], f[1]);
    await p.goto("file://" + A(dir + "/index.html")); await p.waitForTimeout(900);
    /* every toast text, so a test does not depend on how long a toast stays */
    await p.evaluate(() => { window.__toasts = []; const t0 = window.toast; if (typeof t0 === "function") window.toast = function (m) { window.__toasts.push(String(m)); return t0.apply(this, arguments); }; });
    return p;
  };
  const opens = p => p.evaluate(() => window.__mf.calls.filter(c => c.method === "openApp").map(c => c.args[0]));

  /* ===== Chat ===== */
  {
    const fakes = () => {
      window.__t = { reqs: [], answers: [] };
      window.__mf.over["MeridianPhone.hasProviderKey"] = function () { return "1"; };
      window.__mf.over["MeridianPhone.agentStart"] = function (json) {
        const req = JSON.parse(json), id = "t" + window.__t.reqs.length; window.__t.reqs.push(req.messages);
        const content = window.__t.answers.shift() || "(no scripted answer)";
        setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: content } }); }, 30);
        return id;
      };
    };
    const p = await page("www", [[() => localStorage.clear(), null], [coreMock, CORE], [fakes, null], [chatSeed, { x: { choice: "online", web: "off", engine: "ddg" } }]]);
    const ask = async (text, answers) => {
      await p.evaluate(a => { window.__t.answers = a; window.__t.reqs = []; window.__toasts = []; }, answers);
      if (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(150); }
      await p.fill("#draft", text); await p.click("#send");
      await p.waitForFunction(() => !window.__t.answers.length && !document.getElementById("stop") && !!document.getElementById("send"), null, { timeout: 20000 });
      await p.waitForTimeout(400);
      return p.evaluate(() => ({ msgs: window.__t.reqs[0] || [], learned: JSON.parse(localStorage.getItem("m-learned") || "[]"), toast: window.__toasts.join(" | "),
        last: (Array.from(document.querySelectorAll(".x-ai .x-body")).pop() || {}).innerText || "" }));
    };
    let r = await ask("Bok! Kako si danas?", ["Bok Alene! Dobro sam. Što radimo danas?"]);
    const sys = (r.msgs[0] || {}).role === "system" ? r.msgs[0].content : "";
    ok(/^You are the Meridian agent in Meridian Chat/.test(sys) && /Croatian when he writes Croatian/.test(sys) && !/Reply in English\./.test(sys), "Chat: the system message is the agent layer, in the user's language (not 'Reply in English')", sys.slice(0, 80));
    ok(["Meridian Core", "Meridian Gaming", "Parallel", "NullCloud", "LEARN_CARD", "OPEN_APP", "Recipe library", "~/meridian-library/learned/"].every(w => sys.indexOf(w) >= 0) && /HOW TO TALK/.test(sys), "Chat: library, memory, save rule, five apps and the old talk rules all in the system message");
    ok(r.last === "Bok Alene! Dobro sam. Što radimo danas?", "Chat: small talk in Croatian is answered as is");
    r = await ask("pkg install fails with E: Unable to locate package llama-cpp", ["To je kartica T18: prvo `pkg update`, pa ponovo instaliraj.\n\n" + LEARN("Repo change before llama-cpp install", "termux-change-repo\npick a mirror\npkg update && pkg install llama-cpp") + "\nOPEN_APP: parallel"]);
    const user = (r.msgs.filter(m => m.role === "user").pop() || {}).content || "";
    ok(/--- CARD t18/.test(user) && /INDEX SEARCH found/.test(user) && user.indexOf("You are the Meridian agent") < 0, "Chat: RAG: the card goes with the question, the layer is not sent twice");
    const lc = r.learned.find(c => /Repo change/.test(c.title));
    ok(lc && lc.from === "model:chat" && lc.grade === "UNFILLED" && /Learned card saved: L-/.test(r.toast), "Chat: LEARN_CARD saved as learned, toast", r.toast);
    ok(lc && /Repo change/.test(await p.evaluate(() => MeridianData.get("learned", "cards"))), "Chat: the card is in Core's shared data too");
    ok(!/LEARN_CARD|OPEN_APP/.test(r.last) && /kartica T18/.test(r.last), "Chat: the shown answer has no LEARN_CARD or OPEN_APP lines");
    ok(!(await opens(p)).length && !!(await p.$('.x-ai [data-ml-open="com.meridian.parallel"]')), "Chat: 'Open Parallel' button under the answer; nothing opened by itself");
    await shot(p, "chat-open-parallel-learned");
    await p.click('[data-ml-open="com.meridian.parallel"]'); await p.waitForTimeout(150);
    ok((await opens(p)).join() === "com.meridian.parallel", "Chat: a tap opens Parallel (MeridianPhone.openApp)");
    r = await ask("how do I keep my ssh login", ["Sure.\n" + LEARN("My ssh login", "ssh alen@host and type password: tajna12345")]);
    ok(!r.learned.some(c => /My ssh login/.test(c.title)) && /Card not saved \(secret\)/.test(r.toast), "Chat: a card with a password is refused, toast says so", r.toast);
    r = await ask("remember this fix", ["Ok.\nLEARN_CARD\nTitle: Half a card\nEND_CARD"]);
    ok(!r.learned.some(c => /Half a card/.test(c.title)) && /incomplete/.test(r.toast), "Chat: an incomplete block is refused", r.toast);
    ok(!p.errs.length, "Chat: no console errors", p.errs.slice(0, 2).join(" | "));
    await keepCore(p); await p.close();
  }

  /* ===== Gaming has no agent and no cards (Phase C); a card saved in Chat is the one the others must see ===== */
  let gamingCard = "";
  {
    const g = await page("www_gaming", [[() => localStorage.clear(), null], [coreMock, CORE]]);
    await g.click('nav [data-view="tools"], [data-view="tools"]'); await g.waitForTimeout(400);
    ok(!(await g.$("[data-g4agent]")) && !(await g.$("[data-kpack]")) && !(await g.evaluate(() => !!window.MeridianLearn || !!window.MeridianKnowledge)), "Gaming: no Meridian agent, no recipe library, no cards");
    ok(!g.errs.length, "Gaming: no console errors", g.errs.slice(0, 2).join(" | "));
    await keepCore(g); await g.close();
    const p = await page("www", [[coreMock, CORE]]);
    gamingCard = await p.evaluate(() => { MeridianLearn.save({ title: "Game profile for hot phones", intent: "phone overheats while gaming", context: "Gaming", method: "lower the frame rate in the game profile", cat: "phone", sources: ["https://example.com"] }); const c = MeridianLearn.all().find(x => x.title === "Game profile for hot phones"); return c ? c.id : ""; });
    ok(!!gamingCard, "Chat: a learned card is saved for the others", gamingCard);
    await keepCore(p); await p.close();
  }

  /* ===== Parallel: fix sheet, plan (online), Console assistant ===== */
  {
    const p = await page("www_parallel", [[() => localStorage.clear(), null], [coreMock, CORE]]);
    const shared = await p.evaluate(() => MeridianLearn.all().map(c => c.id));
    ok(gamingCard && shared.indexOf(gamingCard) >= 0, "Parallel: the card Chat saved is here through Core", shared.join(","));
    await p.evaluate(() => { window.__prompts = []; window.quietRetry = function (script, done) { window.__prompts.push(script); if (/llama-cli/.test(script)) done("MODEL test.gguf\npkg update\n" + "LEARN_CARD\nTitle: Mirror first\nIntent: fix unable to locate\nContext: Termux\nMethod: termux-change-repo then pkg update\nSources: UNFILLED\nCategory: termux\nEND_CARD\nOPEN_APP: chat\nexit 0"); }; });
    await p.evaluate(() => window.pmOpenFix({ cmd: "pkg install llama-cpp", out: "E: Unable to locate package llama-cpp\nexit 100" }, null)); await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById("pmfixask").click()); await p.waitForTimeout(300);
    const pr = await p.evaluate(() => window.__prompts.find(s => /llama-cli/.test(s)) || "");
    ok(/You are the Meridian agent in Parallel/.test(pr) && /Croatian/.test(pr) && /CARD (t18|n56-unable-to-locate-package-in-termux)\b/.test(pr) && /LEARN_CARD/.test(pr), "Parallel fix sheet: the offline model gets the agent layer and the card", (pr.match(/CARD [\w-]+/) || [""])[0]);
    const ans = await p.evaluate(() => document.getElementById("pmfixans").innerHTML);
    ok(!/LEARN_CARD/.test(ans) && /data-ml-open="com.meridian.chat"/.test(ans) && (await p.evaluate(() => MeridianLearn.all().some(c => c.title === "Mirror first" && c.from === "model:parallel"))), "Parallel fix sheet: card saved, block hidden, 'Open Meridian Chat'");
    ok(await p.evaluate(() => window.__prompts.some(s => /meridian-library\/learned/.test(s) && /LEARN_SAVED/.test(s))), "Parallel: the learned card is written to ~/meridian-library/learned through Termux");
    await shot(p, "parallel-fix-open-chat");
    /* plan with the online model (3.0.00: Chat's online seat, through Chat) */
    await p.evaluate(() => {
      window.__ask = [];
      window.__mf.over["MeridianCloud.seat"] = () => JSON.stringify({ ok: true, provider: "groq", name: "Groq", model: "openai/gpt-oss-120b", key: true });
      window.__mf.over["MeridianCloud.start"] = function (id, json) { window.__ask.push({ t: id, goal: JSON.parse(json).messages[0].content }); return "ok"; };
      window.localPlan = () => null;
      if (!document.getElementById("goal")) { const g = document.createElement("textarea"); g.id = "goal"; document.body.appendChild(g); }
      if (!document.getElementById("steps")) { const s = document.createElement("div"); s.id = "steps"; document.body.appendChild(s); }
      document.getElementById("goal").value = "zork the quux frobnicator"; planOnline();
    }); await p.waitForTimeout(100);
    const a0 = await p.evaluate(() => window.__ask[0]);
    ok(a0 && /Task: You are the Meridian agent in Parallel/.test(a0.goal) && /zork the quux/.test(a0.goal), "Parallel plan: the online model gets the one-line agent layer first");
    await p.evaluate(t => window.__meridianCloud(t, JSON.stringify({ ok: true, text: "ANSWER: Ovo čita NullCloud.\nOPEN_APP: nullcloud" })), a0 && a0.t); await p.waitForTimeout(100);
    ok(/data-ml-open="com.meridian.nullcloud"/.test(await p.evaluate(() => (document.getElementById("planans") || {}).innerHTML || "")), "Parallel plan: OPEN_APP in the answer gives 'Open NullCloud'");
    /* Phase C: the hidden mesh is gone from Parallel */
    ok(await p.evaluate(() => typeof meshOrchestrator === "undefined" && typeof meshCatchAnswer === "undefined"), "Parallel: the hidden mesh is removed");
    /* the Console assistant (one command): the one-line layer */
    const src = fs.readFileSync(A("www_parallel/index.html"), "utf8");
    ok(/var sys = \(window\.pmAgent \? window\.pmAgent\("mini"\)/.test(src) && /var goal = \(window\.pmAgent \? window\.pmAgent\("mini"\)/.test(src), "Parallel Console assistant: offline and online prompts start with the one-line layer");
    ok(await p.evaluate(() => window.pmAgent("mini").indexOf("\n") < 0 && window.pmAgent("small").length < 1300), "Parallel: mini is one line, small fits llama-cli's context");
    ok(!p.errs.length, "Parallel: no console errors", p.errs.slice(0, 2).join(" | "));
    await keepCore(p); await p.close();
  }

  /* ===== NullCloud: Ask over a page ===== */
  {
    const PH = () => {
      const S = window.__ph = { engine: true, llm: [] }, over = window.__mf.over, later = (f, ms) => setTimeout(f, ms || 20);
      over["NC.health"] = url => /\/props$/.test(url) ? '200|{"model_path":"/sdcard/m/Qwen3.5-4B-Q4.gguf","n_ctx":4096}' : "200";
      over["NC.fetch"] = (id, url) => { later(() => window.ncFetched(id, { status: 200, url: url, html: "<html><head><title>Termux mirrors</title></head><body><article><p>" + "Termux uses mirrors. Run termux-change-repo to pick one, then pkg update. ".repeat(6) + "</p></article></body></html>" })); };
      over["NC.llm"] = (id, url, body) => { S.llm.push(JSON.parse(body));
        const text = "Prema izvoru: termux-change-repo pa pkg update.\nOPEN_APP: parallel\nLEARN_CARD\nTitle: Pick a Termux mirror from the page\nIntent: fix pkg errors from a dead mirror\nContext: Termux on Android\nMethod: termux-change-repo\npkg update\nSources: https://example.org/mirrors\nCategory: termux\nEND_CARD";
        later(() => { window.ncTok(id, "data: " + JSON.stringify({ choices: [{ delta: { content: text } }] }) + "\n"); window.ncTok(id, "data: [DONE]\n"); window.ncLlmDone(id, 200, ""); }, 30); };
      over["NC.termux"] = () => "sent"; over["NC.termuxJob"] = () => "sent";
    };
    const p = await page("www_nullcloud", [[() => localStorage.clear(), null], [coreMock, CORE], [PH, null]]);
    ok(gamingCard && (await p.evaluate(() => MeridianLearn.all().map(c => c.id))).indexOf(gamingCard) >= 0, "NullCloud: the card Chat saved is here through Core");
    await p.evaluate(() => { cfg.mode = "solo"; saveCfg(); checkEngine(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { state.output = ""; go("read"); state.action = "ask"; render(); }); await p.waitForTimeout(200);
    await p.fill("#src", "https://example.org/mirrors"); await p.fill("#q", "pkg install fails with E: Unable to locate package, what now?");
    await p.click("#run"); await p.waitForFunction(() => !state.running, null, { timeout: 10000 }); await p.waitForTimeout(300);
    const call = await p.evaluate(() => __ph.llm[__ph.llm.length - 1]);
    const ns = call ? call.messages[0].content : "", nu = call ? call.messages[1].content : "";
    ok(/^You are the Meridian agent in NullCloud/.test(ns) && /Croatian/.test(ns) && /Use only the SOURCE text/.test(ns), "NullCloud: the answer's system message is the agent layer plus the reading rules");
    ok(/RECIPE LIBRARY/.test(nu) && /CARD (t18|n56-unable-to-locate-package-in-termux)\b/.test(nu) && nu.indexOf("You are the Meridian agent") < 0, "NullCloud: RAG: the card goes with the task, the layer not twice", (nu.match(/CARD [\w-]+/g) || []).join(" "));
    const out = await p.evaluate(() => document.getElementById("out").innerText);
    ok(/Prema izvoru/.test(out) && !/LEARN_CARD|OPEN_APP/.test(out) && !!(await p.$('[data-ml-open="com.meridian.parallel"]')), "NullCloud: answer shown without the block, with 'Open Parallel'");
    const nl = await p.evaluate(() => MeridianLearn.all().find(c => /Pick a Termux mirror/.test(c.title)));
    ok(nl && nl.from === "model:nullcloud" && nl.grade === "E1", "NullCloud: LEARN_CARD saved; the page it read counts as its source (E1)", nl && nl.grade);
    await shot(p, "nullcloud-open-parallel");
    ok(!(await opens(p)).length, "NullCloud: nothing opened by itself");
    await p.click('[data-ml-open="com.meridian.parallel"]'); await p.waitForTimeout(150);
    ok((await opens(p)).join() === "com.meridian.parallel", "NullCloud: a tap opens Parallel");
    ok(!p.errs.length, "NullCloud: no console errors", p.errs.slice(0, 2).join(" | "));
    await keepCore(p); await p.close();
  }

  /* ===== Chat again: the cards the other apps saved, in the Recipe library's Learned filter ===== */
  {
    const p = await page("www", [[() => localStorage.clear(), null], [coreMock, CORE], [chatSeed, { x: { choice: "online", web: "off" } }]]);
    await p.evaluate(() => openPack("")); await p.waitForTimeout(300);
    const learnedChip = await p.$('#mkb [data-mks="learned"]');
    ok(!!learnedChip, "Chat: the Recipe library has the Learned filter");
    if (learnedChip) { await learnedChip.click(); await p.waitForTimeout(200); }
    const lib = await p.evaluate(() => (document.getElementById("mkb") || document.body).innerText);
    ok(/Game profile for hot phones/.test(lib) && /Pick a Termux mirror/.test(lib), "Chat: cards saved in Gaming and NullCloud show under Learned (shared through Core)");
    await shot(p, "chat-library-learned-shared");
    await keepCore(p); await p.close();
  }
  await b.close();
  console.log(fails ? "\n" + fails + " FAILED" : "\nall passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
