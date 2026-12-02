/* meridian-deck.js (3.0.00) in a real page: the orb, the Command deck (search, press, pin), the Task tray across the family,
   the tiles each app has (Find a card, Knowledge tree, Apps and pages, Running tasks, Flight recorder; Gaming: no knowledge), the Knowledge
   tree and its editor, Evidence, Back and scroll, the daily merge. Nothing leaves the page.
   node tests/decktest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { withCorePack } = require("./corepack");   /* 3.0.00: the pack is in Core; this plays Core's mirror */
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function fakes() {
  const now = Date.now();
  const work = { "port.tlm.work.parallel": { j1: JSON.stringify({ seq: 3, at: now, data: { state: "running", kind: "termux", text: "building llama.cpp", at: now - 9000 } }) },
                 "port.tlm.work.chat": { j2: JSON.stringify({ seq: 4, at: now, data: { state: "done", kind: "http", text: "answer", at: now - 60000 } }) } };
  window.MeridianData = { available: () => "1", get: () => "", put: () => "ok", list: n => JSON.stringify(work[n] || {}), watch: () => "ok",
    send: () => JSON.stringify({ ok: true, seq: 1 }), pub: () => JSON.stringify({ ok: true, seq: 1 }) };
  window.__eps = [
    { app: "parallel", slot: "worker-shell", prompt: "termux storage permission denied", reply: "termux-setup-storage", reward: 1, trust: "VERIFIED", evidence: "exit 0", at: now - 5000 },
    { app: "chat", slot: "chat", prompt: "termux storage", reply: "chmod", reward: 0, trust: "UNVERIFIED", evidence: "exit 1", at: now - 4000 }];
  window.__opened = []; window.__mf.over["MeridianPhone.openApp"] = function (pk) { window.__opened.push(pk); return "ok"; };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 360, height: 760 } });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(() => { try { localStorage.setItem("m-dock", "open"); } catch (e) { } });   /* 3.0.17: the orbs live in the drawer; this test taps them */ await withCorePack(p);
  await p.addInitScript(fakes);
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(1200);
  await p.evaluate(() => { if (window.MeridianMind) MeridianMind.episodes = function () { return { ok: true, rows: __eps }; }; });

  ok(await p.evaluate(() => !!document.getElementById("mdk-orb") && !!window.MeridianDeck), "the orb is on the page");
  /* the Deck asks Core after the first frame and an idle moment (3.0.12, up to 2 s): wait for the ring, up to 5 s */
  await p.waitForFunction(() => { const o = document.getElementById("mdk-orb"); return o && o.classList.contains("busy"); }, null, { timeout: 5000 }).catch(() => { });
  ok(await p.evaluate(() => document.getElementById("mdk-orb").classList.contains("busy") && !/^[1-9]$/.test(document.querySelector("#mdk-orb b").textContent)), "the orb turns its ring while a job runs in the family, with no count (a number is only for what waits for you)");

  /* the Command deck */
  await p.click("#mdk-orb"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector(".mdk-sheet .mdk-q")), "a tap opens the Command deck");
  const n = await p.evaluate(() => document.querySelectorAll(".mdk-row").length);
  ok(n >= 5, "it lists this screen's actions and the other apps", n);
  ok(await p.evaluate(() => !Array.from(document.querySelectorAll(".mdk-row .mdk-t")).some(e => /^(delete|remove|wipe|send)\b/i.test(e.textContent))), "nothing that cannot be undone is offered");
  await p.fill(".mdk-q", "settings"); await p.waitForTimeout(150);
  const pinned = await p.evaluate(() => document.querySelector(".mdk-row .mdk-t").firstChild.textContent);
  ok(/settings/i.test(pinned), "search finds this screen's action", pinned);
  await p.click(".mdk-row .mdk-pin"); await p.waitForTimeout(100);
  ok(await p.evaluate(t => (JSON.parse(localStorage.getItem("meridian-deck")).pins.chat || []).indexOf(t) >= 0, pinned), "a star pins it as a shortcut");
  await p.fill(".mdk-q", "parallel"); await p.waitForTimeout(100); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
  ok(await p.evaluate(() => __opened.indexOf("com.meridian.parallel") >= 0), "Enter opens Parallel through Core's bridge");

  /* the Task tray */
  await p.evaluate(() => MeridianDeck.tray()); await p.waitForTimeout(200);
  const t = await p.evaluate(() => document.querySelector(".mdk-sheet").textContent);
  ok(/Parallel · termux · running/.test(t) && /building llama\.cpp/.test(t) && /Chat · http · done/.test(t), "the tray shows every app's work, running first", t);

  /* the live graph views */
  await p.evaluate(() => MeridianDeck.close());
  await p.evaluate(() => { const g = window.__gh = document.createElement("div"); g.style.cssText = "position:fixed;inset:0"; document.body.appendChild(g);
    window.__g = MeridianDeck.graph(g, { nodes: [{ id: "a" }, { id: "b" }, { id: "c" }], links: [{ source: "a", target: "b" }, { source: "b", target: "c" }] }); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => __g.nodes() === 3 && __gh.querySelector("canvas").width > 0), "the 3D graph draws its nodes");
  await p.evaluate(() => __gh.remove());
  await p.evaluate(() => { document.querySelectorAll(".mdk-gv").forEach(e => e.remove()); });
  await p.evaluate(() => MeridianDeck.open()); await p.fill(".mdk-q", "port map"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !Array.from(document.querySelectorAll(".mdk-row .mdk-t")).some(e => /port map|family map/i.test(e.textContent)) && !/Port|Family map/.test(document.querySelector(".mdk-tiles").textContent)), "no port map in the deck: it is shortcuts, not ports");
  await p.evaluate(() => MeridianDeck.close());
  await p.evaluate(() => MeridianDeck.evidence((window.MERIDIAN_KNOWLEDGE_DATA.cards[0] || {}).id)); await p.waitForTimeout(300);
  ok(await p.evaluate(() => /1 passed · 1 failed · 0 open/.test(document.querySelector(".mdk-gv .top b").textContent)), "Evidence counts this phone's passes and failures for a card",
     await p.evaluate(() => document.querySelector(".mdk-gv .top b").textContent));
  await p.click(".mdk-gv .mdk-x");
  await p.evaluate(() => { MeridianDeck.open(); }); await p.click('.mdk-tile[data-tile="5"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelectorAll(".mdk-ev").length >= 3), "the Flight recorder lays jobs and episodes on one timeline", await p.evaluate(() => document.querySelectorAll(".mdk-ev").length));
  await p.evaluate(() => MeridianDeck.close());

  /* 3.0.00 fixes: a long list scrolls inside its sheet; Android Back closes the deck's top layer first, then the app's own back */
  await p.evaluate(() => MeridianDeck.close());
  await p.evaluate(() => { MeridianDeck.open(); const l = document.querySelector(".mdk-veil .mdk-list"); for (let i = 0; i < 80; i++) { const r = document.createElement("button"); r.className = "mdk-row"; r.textContent = "row " + i; l.appendChild(r); } });
  await p.waitForTimeout(400);
  const sc = await p.evaluate(() => { const l = document.querySelector(".mdk-veil .mdk-list"), s = document.querySelector(".mdk-sheet").getBoundingClientRect(); l.scrollTop = 600; return { h: l.clientHeight, sh: l.scrollHeight, top: l.scrollTop, bottom: s.bottom, vh: innerHeight }; });
  ok(sc.sh > sc.h && sc.top > 0 && sc.bottom <= sc.vh + 1, "a long list scrolls inside the sheet, and the sheet stays on screen", JSON.stringify(sc));
  ok(await p.evaluate(() => meridianBack() === "true" && !document.querySelector(".mdk-veil")), "Back closes the open sheet first");
  await p.evaluate(() => { window.__own = 0; window.meridianBack = function () { __own++; return "false"; }; });
  ok(await p.evaluate(() => meridianBack() === "false" && __own === 1), "with nothing of the deck open, Back is the app's own (assigned after the deck loaded)");
  const tr = await p.evaluate(() => { const v = MeridianDeck.tree(); v.graph.select("t:5"); const a = document.querySelector(".mdk-gv .info").textContent; v.graph.select("b:5.4"); const b = document.querySelector(".mdk-gv .info").textContent; v.el._mdkClose(); return { a, b }; });
  ok(/Computing and AI/.test(tr.a) && /branches/.test(tr.a), "the tree's top branches carry their names, not numbers", tr.a.slice(0, 120));
  ok(/% tested or checked/.test(tr.b), "a branch says how much of it is tested or checked (its ring)", tr.b.slice(0, 120));
  await p.evaluate(() => MeridianDeck.tree()); await p.waitForTimeout(300);
  await p.evaluate(() => MeridianDeck.evidence((window.MERIDIAN_KNOWLEDGE_DATA.cards[0] || {}).id)); await p.waitForTimeout(200);
  ok(await p.evaluate(() => { const n0 = document.querySelectorAll(".mdk-gv").length; const r1 = meridianBack(); const n1 = document.querySelectorAll(".mdk-gv").length; const r2 = meridianBack(); const n2 = document.querySelectorAll(".mdk-gv").length; return n0 === 2 && r1 === "true" && n1 === 1 && r2 === "true" && n2 === 0 && __own === 1; }),
     "Back closes live views one at a time, top first, without reaching the app");
  await p.evaluate(() => MeridianDeck.open()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => { meridianBack(); return !document.querySelector(".mdk-veil") && !!document.getElementById("mdk-orb"); }), "after Back the orb is there and opens the deck again");
  await p.click("#mdk-orb"); await p.waitForTimeout(250);
  ok(await p.evaluate(() => /Command deck/.test((document.querySelector(".mdk-sheet") || {}).textContent || "")), "a tap on the orb after Back opens the Command deck itself");
  await p.evaluate(() => MeridianDeck.close());

  /* 3.0.00 the Knowledge tree editor: find a card from a few words, correct it, add Q&A; it counts at once */
  await p.evaluate(() => MeridianDeck.open()); await p.fill(".mdk-q", "big moe model does not fit my small gpu"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => Array.from(document.querySelectorAll(".mdk-sec")).some(e => e.textContent === "Cards") && Array.from(document.querySelectorAll(".mdk-row small")).some(e => /Tested, works|Checked against a source|Not reviewed yet/.test(e.textContent))), "a few words about a card find it in the Command deck, under Cards");
  await p.evaluate(() => MeridianDeck.close());
  await p.evaluate(() => MeridianDeck.tree()); await p.waitForTimeout(300);
  ok(await p.evaluate(() => /Knowledge tree/.test(document.querySelector(".mdk-gv .top b").textContent)), "the Knowledge tree opens as a live view");
  await p.evaluate(() => meridianBack());
  const cid = "r1-big-moe-model-on-a-small-gpu-llama-cpp";
  await p.evaluate(id => MeridianDeck.card(id), cid); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelectorAll(".mdk-acts button").length === 6), "a card shows Correct, Q&A, I tested it, Move, Evidence, Hide");
  await p.click('.mdk-acts [data-a="correct"]'); await p.waitForTimeout(120);
  await p.fill(".mdk-form textarea", "x"); await p.click(".mdk-go"); await p.waitForTimeout(80);
  ok(await p.evaluate(() => !document.querySelector(".mdk-err").hidden), "an empty correction is refused with the reason");
  await p.fill(".mdk-form textarea", "Lower --n-cpu-moe step by step; puffinmark"); await p.fill('.mdk-form input[type=url]', "https://github.com/ggml-org/llama.cpp/pull/15077");
  await p.click(".mdk-go"); await p.waitForTimeout(250);
  ok(await p.evaluate(id => /puffinmark/.test(MeridianCards.card(id).body) && MeridianKnowledge.search("lower n-cpu-moe step by step puffinmark").some(h => h.card.id === id), cid), "the correction counts at once in the card and in search");
  ok(await p.evaluate(() => /Was:/.test(document.querySelector(".mdk-sheet").textContent) && /Tested, works|Checked against a source|Not reviewed yet|Source given/.test(document.querySelector(".mdk-trust").textContent)), "the card shows the old answer as Was, and its trust in plain words");
  await p.click('.mdk-acts [data-a="qa"]'); await p.waitForTimeout(100);
  await p.fill('.mdk-form input[data-k="0"]', "How far should I lower n-cpu-moe?"); await p.fill(".mdk-form textarea", "Until VRAM is nearly full."); await p.click(".mdk-go"); await p.waitForTimeout(200);
  ok(await p.evaluate(id => MeridianCards.card(id).qa.some(x => x.by === "owner"), cid), "a new Q&A is on the card");
  await p.click('.mdk-acts [data-a="tested"]'); await p.waitForTimeout(150);
  ok(await p.evaluate(id => MeridianCards.card(id).status === "proven" && /Tested, works/.test(document.querySelector(".mdk-trust").textContent), cid), "I tested it makes the card PROVEN (\"Tested, works\")");
  await p.evaluate(() => MeridianDeck.close());

  /* 3.0.00 the daily merge: clear duplicates merge by themselves (with Undo), look-alikes wait for the owner, edits never merge */
  const dm = await p.evaluate(() => {
    const L = MeridianLearn, o = {};
    L.save({ title: "Termux storage permission denied fix", intent: "termux storage permission denied fix", method: "run termux-setup-storage", fp: "test:a1" });
    L.save({ title: "Termux storage permission denied fix", intent: "termux storage permission denied fix", method: "termux-setup-storage then allow", fp: "test:a2" });
    L.save({ title: "Gradle daemon memory too low on phone build", intent: "gradle build out of memory android phone", method: "org.gradle.jvmargs=-Xmx1g", fp: "test:b1" });
    L.save({ title: "Gradle build memory phone", intent: "gradle memory low", method: "lower workers", fp: "test:b2" });
    const before = L.all().filter(c => !c.deleted).length;
    o.r = MeridianDeck.daily(true);
    o.after = L.all().filter(c => !c.deleted).length; o.before = before;
    o.quiet = MeridianDeck.daily(false);   /* the same day: nothing */
    localStorage.setItem("meridian-daily", JSON.stringify(Object.assign(JSON.parse(localStorage.getItem("meridian-daily")), { at: 1 })));
    o.nothingNew = MeridianDeck.daily(false);   /* a day later, nothing new: nothing */
    o.w = MeridianDeck.waiting();
    o.editsKept = L.all().filter(c => c.target && !c.deleted).length;
    return o;
  });
  ok(dm.r && dm.r.merged >= 1 && dm.after === dm.before - dm.r.merged, "the daily pass merges clear duplicates by themselves", JSON.stringify(dm));
  ok(dm.quiet === null && dm.nothingNew && dm.nothingNew.quiet === true && dm.nothingNew.merged === 0, "the same day, or nothing new: nothing happens", JSON.stringify([dm.quiet, dm.nothingNew]));
  ok(dm.editsKept >= 3, "the owner's card edits are never merged by themselves", dm.editsKept);
  await p.evaluate(() => MeridianDeck.open()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => /merged by themselves today/.test(document.querySelector(".mdk-list").textContent) && /Waiting for you/.test(document.querySelector(".mdk-list").textContent)), "Waiting for you is at the top of the Command deck");
  await p.evaluate(() => { MeridianDeck.close(); MeridianDeck.merged(); }); await p.waitForTimeout(120);
  const und = await p.evaluate(() => { const n0 = MeridianLearn.all().filter(c => !c.deleted).length; document.querySelector("[data-u]").click(); return { n0, n1: MeridianLearn.all().filter(c => !c.deleted).length }; });
  ok(und.n1 === und.n0 + 1, "Undo puts both cards back", JSON.stringify(und));
  await p.evaluate(() => MeridianDeck.close());

  /* the tiles a person needs: Find a card (own words), Knowledge tree (with its own search), Apps and pages */
  await p.evaluate(() => MeridianDeck.open()); await p.waitForTimeout(120);
  ok(await p.evaluate(() => Array.from(document.querySelectorAll(".mdk-tile span")).map(e => e.textContent).join("|") === "Pulse|Find a card|Knowledge tree|Apps and pages|Running tasks|Flight recorder"), "the tiles: Pulse, Find a card, Knowledge tree, Apps and pages, Running tasks, Flight recorder",
     await p.evaluate(() => Array.from(document.querySelectorAll(".mdk-tile span")).map(e => e.textContent).join("|")));
  await p.click('.mdk-tile[data-tile="1"]'); await p.waitForTimeout(150);
  await p.fill(".mdk-sheet .mdk-q", "phone has little free ram, run a small local model in termux"); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.querySelectorAll(".mdk-sheet [data-c]").length > 0 && /Tested, works|Checked against a source|Not reviewed yet/.test(document.querySelector(".mdk-sheet .mdk-list").textContent)), "Find a card: own words find cards, the status in plain words");
  await p.click(".mdk-sheet [data-c]"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelectorAll(".mdk-acts button").length === 6), "a found card opens ready to change");
  await p.evaluate(() => MeridianDeck.close());
  await p.evaluate(() => MeridianDeck.tree()); await p.waitForTimeout(250);
  await p.fill(".mdk-vfind .mdk-q", "llama server prompt cache prefill"); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.querySelectorAll(".mdk-vres [data-c]").length > 0), "the Knowledge tree has its own search");
  await p.evaluate(() => meridianBack());
  await p.evaluate(() => MeridianDeck.pages()); await p.waitForTimeout(120);
  ok(await p.evaluate(() => { const t = document.querySelector(".mdk-sheet").textContent; return /Core/.test(t) && /Parallel/.test(t) && /You are here/.test(t); }), "Apps and pages lists the apps; a tap opens one");
  await p.click('.mdk-sheet [data-app="parallel"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => __opened.filter(x => x === "com.meridian.parallel").length >= 2), "a tap on an app in Apps and pages opens it");

  /* one row of tiles, one list that scrolls, pins as a section; pins of things that no longer exist are dropped */
  await p.evaluate(() => { localStorage.setItem("meridian-deck", JSON.stringify({ pins: { chat: ["Settings", "Family map", "Knowledge graph"] } })); MeridianDeck.open(); });
  await p.waitForTimeout(200);
  const lay = await p.evaluate(() => {
    const t = Array.from(document.querySelectorAll(".mdk-tile")).map(e => Math.round(e.getBoundingClientRect().top));
    const secs = Array.from(document.querySelectorAll(".mdk-sec")).map(e => e.textContent);
    const rows = {}; t.forEach(y => rows[y] = (rows[y] || 0) + 1); const counts = Object.values(rows);
    return { oneRow: counts.every(c => c === counts[0]), strip: !!document.querySelector(".mdk-chips"), secs, pins: JSON.parse(localStorage.getItem("meridian-deck")).pins.chat };
  });
  ok(lay.oneRow && !lay.strip && lay.secs.filter(x => x !== "Waiting for you" && x !== "Running now")[0] === "Pinned" && lay.pins.join("|") === "Settings", "tiles in a full grid (one row, or 3 by 2; never 4 + 1), no strip, Pinned first (after Waiting for you); old pins of removed things are dropped", JSON.stringify(lay));
  await p.evaluate(() => MeridianDeck.close());

  /* across the family: a question goes to Chat (cmd.chat, kind ask); this app's pages go to Core (deck.pages); a page of
     another app is asked for on that app's own port (cmd.<app>, kind deck-go) and taken there: the tap opens it (3.0.12: no
     wake, Core does not open it a second time) */
  const fam = await p.evaluate(() => {
    const sent = [], put = {};
    const D = window.MeridianData; D.send = (n, v) => { sent.push([n, JSON.parse(v)]); return JSON.stringify({ ok: true, seq: 1 }); };
    D.put = (n, k, v) => { put[n + "|" + k] = v; return "ok"; };
    window.__sent = sent; window.__put = put; return true;
  });
  await p.evaluate(() => MeridianDeck.open()); await p.fill(".mdk-q", "how do I free memory before loading a model?"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => /^Ask Chat: how do I free memory/.test(document.querySelector(".mdk-row .mdk-t").textContent)), "a question in the search is offered to Chat first");
  await p.click(".mdk-row"); await p.waitForTimeout(100);
  const ask = await p.evaluate(() => __sent.filter(x => x[0] === "cmd.chat").map(x => x[1])[0]);
  ok(ask && ask.kind === "ask" && /free memory/.test(ask.text) && ask.from === "chat", "Ask Chat sends the question on Chat's own port (kind ask)", JSON.stringify(ask));
  ok(await p.evaluate(() => Object.keys(__put).some(k => /^deck\.pages\|chat$/.test(k))), "the Deck tells Core this app's pages (deck.pages)");
  await p.evaluate(() => { MeridianData.list = n => n === "deck.pages" ? JSON.stringify({ gaming: JSON.stringify({ at: Date.now(), pages: ["Hardware", "Battery"] }) }) : "{}"; MeridianDeck.pages(); });
  await p.waitForTimeout(120);
  ok(await p.evaluate(() => !!document.querySelector('[data-pg-app="gaming"][data-pg="Battery"]')), "Apps and pages shows the other apps' pages");
  await p.click('[data-pg-app="gaming"][data-pg="Battery"]'); await p.waitForTimeout(100);
  const go = await p.evaluate(() => Object.assign({}, __sent.filter(x => x[0] === "cmd.gaming").map(x => x[1])[0] || {}, { opened: __opened.indexOf("com.meridian.shell.gaming") >= 0 }));
  ok(go && go.kind === "deck-go" && go.page === "Battery" && !go.wake && go.opened, "a page of another app: a request on its port (no wake), and the tap opens the app", JSON.stringify(go));
  /* this app taking a page another app asked for */
  const took = await p.evaluate(async () => {
    let taken = 0; MeridianBus.inbox = n => n === "cmd.chat" ? [{ key: "k1", data: { kind: "deck-go", page: "Settings" } }] : []; MeridianBus.take = () => { taken++; return { ok: true }; };
    const clicked = [], orig = HTMLElement.prototype.click; HTMLElement.prototype.click = function () { clicked.push((this.getAttribute("aria-label") || this.textContent || "").trim()); };
    document.dispatchEvent(new Event("visibilitychange")); await new Promise(r => setTimeout(r, 1200));
    HTMLElement.prototype.click = orig;
    return { taken, pressed: clicked.filter(x => /^settings$/i.test(x))[0] || "" };
  });
  ok(took.taken === 1 && took.pressed === "Settings", "a page asked for by another app is taken once and opened here", JSON.stringify(took));
  await p.evaluate(() => MeridianDeck.close());

  /* the phone in the Command deck: Core's reading as chips, hot in red; a tap opens Pulse on Morning */
  await p.evaluate(() => { window.__ph = MeridianPulse.phone; window.__br = MeridianPulse.brief; MeridianPulse.phone = () => ({ temp: 47, hot: true, ram: 0.62, tight: false, at: Date.now() }); MeridianPulse.brief = () => ({ due: true, lines: [{ kind: "radar", tab: "radar", text: "2 new in the Radar: x" }] }); MeridianDeck.close(); MeridianDeck.open(); });
  await p.waitForTimeout(150);
  const ph = await p.evaluate(() => { const c = document.querySelector(".mdk-sheet .mdk-status .mdk-ph"); return { t: c && c.textContent, bad: !!(c && c.querySelector(".mdk-chip.bad")), brief: /Morning brief/.test(document.querySelector(".mdk-list").textContent) }; });
  ok(/47°/.test(ph.t) && /62%/.test(ph.t) && ph.bad, "the Command deck shows the phone from Core: heat and memory, hot in red", JSON.stringify(ph));
  ok(ph.brief, "the morning brief waits for you at the top of the Command deck");
  await p.click(".mdk-sheet .mdk-ph"); await p.waitForTimeout(250);
  ok(await p.evaluate(() => !!document.querySelector(".mdk-pv") && document.querySelector('[data-pt="morning"]').classList.contains("on") && /2 new in the Radar/.test(document.querySelector(".pv-brief").textContent)), "a tap on the phone opens Pulse on Morning, the brief first");
  await p.evaluate(() => { document.querySelector(".pv-x").click(); MeridianPulse.phone = __ph; MeridianPulse.brief = __br; });

  /* a model that was not running is not a failed step; what runs shows first in the Command deck, the orb has no count for it */
  await p.evaluate(() => { window.__jobs = MeridianData.list; MeridianData.list = (ns) => ns === "port.tlm.work.chat" ? JSON.stringify({
      a: JSON.stringify({ data: { state: "failed", kind: "work", text: "http error: ConnectException: Failed to connect to /127.0.0.1:8080", at: Date.now() - 60000 } }),
      b: JSON.stringify({ data: { state: "running", kind: "model", text: "answering", at: Date.now() - 14 * 60000 } }) }) : __jobs.call(MeridianData, ns); MeridianDeck.recorder(); });
  await p.waitForTimeout(200);
  const off = await p.evaluate(() => { const t = document.querySelector(".mdk-sheet").textContent; return { off: /model offline/.test(t) && /port 8080 was not running/.test(t), bad: !!document.querySelector('.mdk-ev.bad [data-why], .mdk-ev .mdk-why') && /Failed to connect/.test([...document.querySelectorAll(".mdk-ev.bad")].map(x => x.textContent).join(" ")) }; });
  ok(off.off && !off.bad, "a model that was not running shows as model offline, not as a failed step", JSON.stringify(off));
  await p.evaluate(() => { MeridianDeck.close(); MeridianDeck.open(); });
  await p.waitForTimeout(200);
  const rn = await p.evaluate(() => ({ t: document.querySelector(".mdk-list").textContent, b: getComputedStyle(document.querySelector("#mdk-orb b")).display }));
  ok(/Running now/.test(rn.t) && /No news for 14 min/.test(rn.t), "the Command deck shows what runs, first, and a run with no news for 10 min says so", rn.t.slice(0, 160));
  await p.evaluate(() => { MeridianData.list = __jobs; MeridianDeck.close(); });

  /* Why it failed: Core's Reasoner on a failed step, and the cards that may help */
  await p.evaluate(() => { window.__asked = null; MeridianMind.reason = c => { __asked = c; return { ok: true, status: "ranked", top: [{ kind: "diagnosis", what: ["storage permission"], p: 0.72, why: "the same failure was fixed by termux-setup-storage on this phone", check: "ls ~/storage" }, { kind: "analogy", what: ["wrong path"], p: 0.2, why: "a similar fix" }], next: { id: "ls ~/storage", component: "storage permission" } }; }; });
  await p.evaluate(() => MeridianDeck.why({ app: "parallel", family: "termux", what: "termux failed: cp: cannot stat storage/downloads: Permission denied", text: "termux storage permission denied cp cannot stat" }));
  await p.waitForTimeout(150);
  const why = await p.evaluate(() => ({ asked: __asked, t: document.querySelector(".mdk-sheet").textContent }));
  ok(why.asked && why.asked.family === "termux" && /storage permission/.test(why.t) && /72%/.test(why.t) && /ls ~\/storage/.test(why.t), "Why it failed: Core's Reasoner's most likely causes, how sure, the check", JSON.stringify(why).slice(0, 200));
  ok(/Cards that may help/.test(why.t), "Why it failed: the cards that may help");
  await p.evaluate(() => MeridianDeck.close());
  /* the Flight recorder offers Why for a failed step */
  await p.evaluate(() => { const real = MeridianMind.episodes; MeridianMind.episodes = () => ({ ok: true, rows: [{ app: "parallel", slot: "worker-shell", prompt: "termux storage", reply: "x", reward: 0, trust: "UNVERIFIED", evidence: "exit 1", at: Date.now() }] }); window.__realEp = real; MeridianDeck.recorder(); });
  await p.waitForTimeout(150);
  ok(await p.evaluate(() => !!document.querySelector(".mdk-sheet [data-why]")), "the Flight recorder offers Why did it fail? on a failed step");
  const rf = await p.evaluate(() => { const b = document.querySelector('.mdk-fbar [data-f="failed"]'); b.click(); const n = document.querySelectorAll(".mdk-sheet .mdk-ev").length, bad = document.querySelectorAll(".mdk-sheet .mdk-ev.bad").length; document.querySelector('.mdk-fbar [data-f="all"]').click(); return { n, bad, all: document.querySelectorAll(".mdk-sheet .mdk-ev").length, day: !!document.querySelector(".mdk-day") }; });
  ok(rf.n >= 1 && rf.n === rf.bad && rf.all >= rf.n && rf.day, "the Flight recorder: by day, and Failed shows only the failed steps", JSON.stringify(rf));
  await p.evaluate(() => { MeridianMind.episodes = __realEp; MeridianDeck.close(); });

  /* a card from any text: select text, the chip offers a new card or a correction */
  await p.evaluate(() => { const d = document.createElement("p"); d.id = "seltest"; d.textContent = "To stop Android killing Termux during a long build, run termux-wake-lock first."; document.body.appendChild(d); const r = document.createRange(); r.selectNodeContents(d); const s2 = getSelection(); s2.removeAllRanges(); s2.addRange(r); });
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => !!document.querySelector(".mdk-selchip [data-s=new]") && !!document.querySelector(".mdk-selchip [data-s=fix]")), "selecting text offers Make a card and Correct a card");
  await p.click('.mdk-selchip [data-s="new"]'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => /termux-wake-lock/.test(document.querySelector(".mdk-form textarea").value)), "Make a card starts from the selected text");
  await p.click(".mdk-go"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => MeridianLearn.all().some(c => /stop Android killing Termux/.test(c.title) && !c.target)), "the new card is in the learned library");
  await p.evaluate(() => { getSelection().removeAllRanges(); document.getElementById("seltest").remove(); MeridianDeck.close(); });

  /* Gaming has no knowledge: the same deck, with only what Gaming has */
  const g = await b.newPage({ viewport: { width: 360, height: 760 } });
  g.on("pageerror", e => errs.push("gaming: " + e.message));
  await g.addInitScript({ path: path.join(__dirname, "bridges.js") }); await g.addInitScript(() => { try { localStorage.setItem("m-dock", "open"); } catch (e) { } });   /* 3.0.17: the orbs live in the drawer; this test taps them */ await g.addInitScript(fakes);
  await g.goto("file://" + path.join(ROOT, "out/assets/www_gaming/index.html")); await g.waitForTimeout(1200);
  await g.click("#mdk-orb"); await g.waitForTimeout(300);
  const gt = await g.evaluate(() => ({ tiles: Array.from(document.querySelectorAll(".mdk-tile span")).map(e => e.textContent).join("|"), ph: document.querySelector(".mdk-sheet .mdk-q").placeholder }));
  ok(gt.tiles === "Pulse|Apps and pages|Running tasks|Flight recorder" && !/card/i.test(gt.ph), "Gaming: the same deck, without the knowledge tiles and nothing about cards", JSON.stringify(gt));
  ok(await g.evaluate(() => { meridianBack(); return !document.querySelector(".mdk-veil"); }), "Gaming: Back closes the deck");

  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
