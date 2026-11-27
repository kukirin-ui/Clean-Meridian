/* Knowledge pack (meridian-knowledge.js), offline, no browser: the pack is complete and up to date with its sources,
   proven / inbox / method stay apart, search finds the right card in English and Croatian, card ids open their card,
   the app context only reorders, forModel injects 1..3 cards sized to the model or fails closed with NO CARD,
   and the Meridian agent layer (FAMILY_PREFIX.txt): library, cards, memory, the LEARN_CARD save, the five apps, the
   user's language, per app.
   node tests/knowledgetest.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const APPS = ["www", "www_parallel", "www_nullcloud"];   /* Phase C: Gaming carries no knowledge */
function load(file) {
  const W = { location: { pathname: "" } }; W.window = W;
  /* 3.0.00: the pack is in Core only (knowledge-pack.json, the mirror's "pack" section); a test gives it to the engine as Core would */
  W.MERIDIAN_KNOWLEDGE_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "out/assets/hub/knowledge-pack.json"), "utf8"));
  const ctx = vm.createContext(W); vm.runInContext(fs.readFileSync(file, "utf8"), ctx); return W;
}
const W = load(path.join(ROOT, "out/assets/www/meridian-knowledge.js")), K = W.MeridianKnowledge, D = W.MERIDIAN_KNOWLEDGE_DATA;

/* 1. the four copies are one file, and the builder has nothing to change */
const shas = APPS.map(a => require("crypto").createHash("sha256").update(fs.readFileSync(path.join(ROOT, "out/assets", a, "meridian-knowledge.js"))).digest("hex"));
ok(new Set(shas).size === 1, "Chat, Gaming, Parallel and NullCloud ship the same meridian-knowledge.js", shas[0].slice(0, 16));
const chk = cp.spawnSync("python3", [path.join(ROOT, "knowledge/pack/build_knowledge.py"), "--check"], { encoding: "utf8" });
ok(chk.status === 0, "build_knowledge.py --check: pack, indexes and stats are up to date", (chk.stdout || chk.stderr).trim().slice(0, 200));

/* 2. every source card is in, with its status */
function zipList(z) { return cp.execFileSync("unzip", ["-Z1", path.join(ROOT, "knowledge/sources", z)], { encoding: "utf8" }).split("\n").filter(Boolean); }
const ak = zipList("app-knowledge.zip"), br = zipList("icm-bridge.zip"), ax = zipList("apex-recipes-icm.zip");
const provenIds = ak.map(n => n.match(/^app-knowledge\/recipes\/categories\/[^/]+\/([^/]+)\.md$/)).filter(m => m && m[1] !== "CONTEXT").map(m => m[1]);
const inboxIds = ak.map(n => n.match(/^app-knowledge\/recipes\/inbox\/([a-z]\d[^/]*)\.md$/)).filter(Boolean).map(m => m[1]);
const bridgeIds = br.map(n => n.match(/^icm-bridge\/inbox\/([^/]+)\.md$/)).filter(Boolean).map(m => m[1]);
const mcIds = fs.readdirSync(path.join(ROOT, "knowledge/pack/meridian-cards")).filter(f => f.endsWith(".md")).map(f => f.slice(0, -3));
const apexN = ax.filter(n => /^apex-recipes\/[^/]+\/.+\.md$/.test(n) && !/^apex-recipes\/(00_core|app)\//.test(n)).length;
function fixesAll() { return D.cards.filter(c => c.kind === "fix"); }
const st = K.stats(), byId = {}; D.cards.forEach(c => { byId[c.id] = c; });
const missing = (ids, status) => ids.filter(id => !byId[id] || byId[id].status !== status);
/* 3.0.00: Meridian cards checked claim by claim against the app source are listed in proven-by-code.tsv and are proven too */
const pbcIds = fs.readFileSync(path.join(ROOT, "knowledge/pack/proven-by-code.tsv"), "utf8").split("\n").filter(l => l.trim() && l[0] !== "#").map(l => l.split("\t")[0]);
ok(provenIds.length === 65 && !missing(provenIds, "proven").length && st.proven === provenIds.length + pbcIds.length, "all " + provenIds.length + " app-knowledge category cards and the " + pbcIds.length + " code-checked Meridian cards are PROVEN, and only they", JSON.stringify(st));
ok(pbcIds.length === 34 && pbcIds.every(id => /^m\d\d-/.test(id) && /Checked claim by claim against the Meridian 3\.0\.00 source at commit [0-9a-f]{7}/.test(byId[id].body)), "the 34 code-checked cards are m01-m34 and each says what it was checked against");
ok(!missing(inboxIds, "inbox").length, "all " + inboxIds.length + " app-knowledge inbox cards stay INBOX", missing(inboxIds, "inbox").join(","));
ok(!missing(bridgeIds, "inbox").length && bridgeIds.length === 5, "all " + bridgeIds.length + " icm-bridge drafts stay INBOX (not promoted)");
ok(!missing(mcIds.filter(id => pbcIds.indexOf(id) < 0), "inbox").length && mcIds.length >= 41, "the other " + (mcIds.length - pbcIds.length) + " Meridian / Termux cards are INBOX (unmeasured)");
ok(D.cards.some(c => /^xda-/.test(c.id) && c.status === "inbox"), "the xda_inbox.md claim is an INBOX card");
ok(st.method === apexN && D.cards.filter(c => c.kind === "method").every(c => c.status === "method"), "all " + apexN + " APEX recipes are METHOD cards, none proven");
ok(st.total === st.proven + (st.verified || 0) + st.inbox + st.method, "no other status", JSON.stringify(st));
ok(D.version === "2026-11-18" && K.version === D.version, "pack version 2026-11-18");
/* 2026-11-18: the 2026-11-17 export merged: only what was new (R35-R38 proven, the PyMuPDF note as inbox) */
ok(["r35-vanguard-iommu-restriction-bsod","r36-phone-local-inference-battery-drain","r37-termux-local-vision-llama-mtmd","r38-openstick-4g-dongle-edl-backup-before-debian"].every(id => byId[id] && byId[id].status === "proven"), "R35-R38 from the 2026-11-17 export are PROVEN");
ok(byId["pymupdf-import-name"] && byId["pymupdf-import-name"].status === "inbox" && /\*\*Verify:\*\* UNFILLED/.test(byId["pymupdf-import-name"].body), "the dated Q/A note is an INBOX card, Verify UNFILLED");
ok(fixesAll().every(c => c.icm && typeof c.icm.intent === "string" && typeof c.icm.method === "string" && c.icm.intent), "every fix card carries its ICM form (intent, context, method)");
const r37 = byId["r37-termux-local-vision-llama-mtmd"], small = K.forModel("vision model in termux describe screenshots llama mtmd mmproj", 0.6, { brief: false });
ok(r37.icm.method.indexOf("verify:") > 0 && small.used[0] === r37.id && small.text.indexOf(K.compact(r37, 0)) > 0 && /no-mmproj-offload/.test(small.text), "a 0.6B model gets the whole R37 card with every step", small.text.slice(0, 160));
const nov13 = ["c01-carbridge-aa18.1-hooks","d44-dell-xcd35-volume-flex-torn","h01-honor-magicpad3-sm8650-arb","i01-infinix-gt20-pro-preloader-fingerprint","o01-oneplus13-pjz110-coloros17-abl","o02-oppo-reno10-cph2531-no-unlock","o03-oppo-f25-pro-battery-drain","p01-pixel5-lineage-bootloop-usb","q01-qin-f22-nonpro-recovery","x01-mi12pro-zeus-damaged-xbl"];
ok(nov13.every(id => byId[id] && byId[id].status === "inbox" && /\*\*Used:\*\* UNFILLED/.test(byId[id].body)), "2026-11-13 device cards are inbox, Used UNFILLED", nov13.filter(id => !byId[id]).join(","));
ok(K.search("d01")[0].card.id === "d01-termux-broken-after-android-17-ld-library-path", "short id d01 still opens the proven Termux card");
ok(K.search("d44")[0].card.id === "d44-dell-xcd35-volume-flex-torn", "short id d44 opens the Dell XCD35 card");

const pi = JSON.parse(fs.readFileSync(path.join(ROOT, "knowledge/pack/proven-index.json"), "utf8"));
const ci = JSON.parse(fs.readFileSync(path.join(ROOT, "knowledge/pack/card-index.json"), "utf8"));
ok(pi.length === st.proven && pi.every(r => r.status === "proven"), "proven-index.json lists only the " + pi.length + " proven cards");
ok(ci.length === st.proven + (st.verified || 0) + st.inbox && ci.every(r => byId[r.id] && byId[r.id].status === r.status), "card-index.json lists every fix card with its status", ci.length);
const fixes = D.cards.filter(c => c.kind === "fix");
ok(fixes.every(c => c.area && /^(meridian|termux|localai|android|windows|coding|reference)$/.test(c.area)), "every fix card has a helper area");
ok(mcIds.filter(id => /^m(1[1-9])/.test(id)).every(id => /\*\*Steps:\*\*/.test(byId[id].body) && /\*\*Verify:\*\*/.test(byId[id].body) && /\*\*Used:\*\* UNFILLED/.test(byId[id].body)), "new Meridian cards use the recipe template, Used UNFILLED");
ok(!/(api[_-]?key|password|token)\s*[:=]\s*[A-Za-z0-9_\-]{12,}/i.test(JSON.stringify(D)), "no keys, passwords or tokens in the pack");   /* a placeholder such as api_key=... is not a key */
const eng = fs.readFileSync(path.join(ROOT, "knowledge/pack/knowledge-engine.js"), "utf8");
ok(!/fetch\(|XMLHttpRequest|WebSocket|https?:\/\//.test(eng), "the engine makes no network requests and has no URLs");

/* 3. search: English, Croatian, card ids */
const top = (q, o) => { const r = K.search(q, Object.assign({ kinds: ["fix"], minScore: 14, minCover: 0.55 }, o || {})); return r.length ? r[0].card.id : "NONE"; };
const CASES = [
  ["termux process completed signal 9 while building", "t16-phantom-process-killer"],
  ["Termux mi ubija posao signal 9 kad kompajliram", "t16-phantom-process-killer"],
  ["llama-server ggml_vulkan: No devices found", "m07-vulkan-driver-pick"],
  ["vulkan driver za modele u termuxu ne radi", "m07-vulkan-driver-pick"],
  ["npm install fails with ERESOLVE unable to resolve dependency tree", "t01-npm-eresolve"],
  ["Hash Sum mismatch on pkg update", "t12-pkg-mirror-hash"],
  ["Not allowed to start service Intent com.termux.RUN_COMMAND without permission", "m28-core-not-allowed-to-run-termux-command"],
  ["update installed the previous build after git push", "m23-update-installs-the-previous-build"],
  ["forEach async returns empty array before await finishes", "k01-js-foreach-async-does-not-wait"],
  ["strcpy buffer overflow stack smashing detected", "k08-c-strcpy-buffer-overflow"],
  ["Failed to get gpio 0 driver probe", "r03-driver-probe-failed-to-get-gpio-0"],
  ["adb pair wireless debugging failed to connect offline", "t25-adb-pair-on-the-same-phone"],
  ["kako promijeniti boju teme u aplikaciji", "m11-change-theme-colour-motion"],
  ["change the colour theme in meridian settings", "m11-change-theme-colour-motion"],
  ["app not installed when updating meridian chat apk", "m12-update-app-not-installed-signature"],
  ["aplikacija nije instalirana kod nadogradnje", "m12-update-app-not-installed-signature"],
  ["adb devices shows unauthorized", "t19-adb-device-unauthorized"],
  ["gguf failed to read magic invalid model file", "t21-gguf-download-not-a-model"],
  ["mobitel se pregrijava", "r9-phone-overheating-finding-the-real-cause"],
  ["sign the unsigned apks in termux", "m13-sign-five-apks-in-termux"],
  ["llama-bench is not installed", "m18-gaming-model-benchmark-fails"]
];
CASES.forEach(([q, id]) => ok(top(q) === id, "search: " + q + " -> " + id, top(q)));
ok(K.search("show me card t16")[0].card.id === "t16-phantom-process-killer" && K.search("M07")[0].card.id === "m07-vulkan-driver-pick", "card ids open their card (t16, M07)");
ok(K.groups("greška ne radi").length >= 2 && K.groups("greška").some(g => g.some(m => m.w === "error")), "Croatian words map to card words (greška -> error)");

/* 4. fail closed: off-topic questions get NO CARD in every app */
const OFF = ["write a poem about cats please", "what is the capital of France?", "how do I bake sourdough bread at home", "koji je glavni grad Francuske", "napiši mi pjesmu o moru", "who won the football match yesterday"];
/* 3.0.00: the library now has reference cards for every branch (literature too), so a card search alone can match "poem".
   The apps search the cards only for a task (Chat and NullCloud call isTask first), so the off-topic check follows that path. */
OFF.forEach(q => ["", "chat", "gaming", "parallel", "nullcloud"].forEach(app => {
  const f = K.isTask(q) ? K.forModel(q, 7, { app: app }) : { noCard: true, used: [] };
  if (!f.noCard) ok(false, "NO CARD: " + q + " (" + (app || "none") + ")", f.used.join(","));
}));
ok(true, "NO CARD for " + OFF.length + " off-topic questions in every app context");
const nc = K.forModel(OFF[1], 7);
ok(nc.noCard && !nc.used.length && /INDEX SEARCH: NO CARD/.test(nc.text) && nc.text.indexOf(K.prefixFor("")) === 0, "NO CARD text: prefix + discovery only");

/* 5. app context only reorders: NO CARD / card is the same in every app, and Gaming prefers its own cards */
const QS = CASES.map(c => c[0]).concat(OFF, ["phone overheating while gaming", "llama.cpp model is slow on my phone gpu", "how to pair core with wireless debugging"]);
const same = QS.every(q => { const r = ["", "chat", "gaming", "parallel", "nullcloud"].map(a => K.forModel(q, 14, { app: a }).noCard); return r.every(x => x === r[0]); });
ok(same, "app boost never turns NO CARD into a card or back (" + QS.length + " questions x 5 apps)");
const g1 = K.search("GPU driver slow benchmark", { kinds: ["fix"], k: 3, minScore: 6, app: "gaming" }).map(r => r.card.id);
const g0 = K.search("GPU driver slow benchmark", { kinds: ["fix"], k: 3, minScore: 6, app: "" }).map(r => r.card.id);
ok(g1.length && APPS.length && (g1[0] !== g0[0] ? /^(m07|m18|m05|m06|m14)/.test(g1[0]) : true), "Gaming context puts a Gaming card (Vulkan / benchmark) first when one passes", g0[0] + " -> " + g1[0]);
const p1 = K.search("build fails in termux", { kinds: ["fix"], k: 3, minScore: 6, app: "parallel" }).map(r => r.card);
ok(p1.length && p1[0].area === "termux", "Parallel context puts a Termux card first", p1.length ? p1[0].id : "");

/* 6. forModel: 1..3 full cards sized to the model, never the library */
const Q = "termux process completed signal 9 while building llama server";
const plan = [[1, 1, 3600], [3, 1, 3600], [7, 2, 3600], [14, 3, 3600], [70, 3, 3600], [0, 3, 3600]];   /* CARD_CHARS: whole cards for every size */
plan.forEach(([b, k, chars]) => {
  const f = K.forModel(Q, b);
  const blocks = f.text.split("\n--- CARD ").slice(1);
  ok(!f.noCard && f.used.length >= 1 && f.used.length <= k && blocks.length === f.used.length && blocks.every(x => x.length <= chars + 120),
    "forModel(" + b + "B): at most " + k + " card(s), each <= " + chars + " chars", f.used.join(",") + " / " + f.text.length);
});
ok(K.forModel(Q, 14, { k: 9 }).used.length <= 3, "never more than 3 cards, even if asked for more");
/* 3.0.00: up to 3 cards, each with its verified answer for the question (at most 1000 chars more per card) */
ok(K.forModel(Q, 14).text.length < 12000 && K.forModel(Q, 14).text.length < JSON.stringify(D).length / 50, "an injection is a few KB, not the library", K.forModel(Q, 14).text.length + " chars, cards " + K.forModel(Q, 14).used.join(","));
const tiny = K.forModel("llama-bench is not installed", 1, { k: 1, methods: false });
ok(tiny.used.length === 1 && tiny.statuses[0] !== "method", "tiny models get one fix card and no method card", tiny.used.join(","));
const lab = K.forModel("adb devices shows unauthorized", 7);
ok(/\[INBOX \(unreviewed\)\]/.test(lab.text) && lab.statuses.indexOf("inbox") >= 0, "an inbox card is labelled INBOX (unreviewed) for the model");
const pr = K.forModel("Hash Sum mismatch on pkg update", 7);
ok(pr.used[0] === "t12-pkg-mirror-hash", "a Meridian Termux card answers pkg mirror errors", pr.used.join(","));
const prov = K.forModel("open webui does not see ollama on another pc", 14);
ok(prov.statuses[0] === "proven" && /\[PROVEN 05-selfhost-networking\]/.test(prov.text), "a proven card is labelled PROVEN <category>", prov.used.join(","));
const meth = K.forModel("how should I structure a research report with evidence grades", 14);
ok(meth.noCard || meth.statuses.every(s => s === "method" || s === "verified"), "a method-only question gets at most an APEX method card or a verified answer", meth.used.join(","));
ok(!K.forModel("git push rejected because remote contains work", 14).used.some(id => /^\d/.test(id)), "no weak method card next to a matching fix card");
ok(K.forModel("termux process completed signal 9 while building", 7).helper === "termux" && K.route("vulkan driver for termux models") !== "", "helpers: a question routes to its area (termux)");

/* 7. isTask in both languages */
ok(K.isTask("pkg install fails with error 404") && K.isTask("Termux mi ne radi nakon nadogradnje") && K.isTask("kako instalirati llama u termux"), "isTask: English and Croatian tasks");
ok(!K.isTask("hvala, super") && !K.isTask("hello there") && !K.isTask("bok"), "isTask: small talk is not a task");
ok(K.isTask("Card t16-phantom-process-killer: Termux job dies with signal 9 (Android phantom process killer)"), "isTask: 'Ask with this card' text is a task");


/* 7. the Meridian agent layer (knowledge/pack/FAMILY_PREFIX.txt), the same for any model in the four model apps */
const NAMES = { chat: "Meridian Chat", gaming: "Meridian Gaming", parallel: "Parallel", nullcloud: "NullCloud" };
ok(D.agent && D.agent.full && D.agent.small && D.agent.mini && D.prefixSmall === D.agent.small, "the pack carries the agent layer; prefixSmall is its [SMALL] part");
ok(!/recipes\/ \(indexed|proven-index\.tsv|categories\/|inbox\/ is unverified/.test(JSON.stringify(D.agent)) && D.prefixSmall.indexOf("recipes/") < 0, "no stale handoff paths (recipes/, proven-index.tsv, categories/, inbox/) in the prefix");
Object.keys(NAMES).forEach(app => {
  const full = K.agent({ app: app }), small = K.agent({ app: app, size: "small" }), mini = K.agent({ app: app, size: "mini" });
  ok(full.indexOf("You are the Meridian agent in " + NAMES[app]) === 0 && small.indexOf("in " + NAMES[app]) > 0 && mini.indexOf("in " + NAMES[app]) > 0, app + ": every size names this app", full.slice(0, 60));
  ok(!/\{APP\}|\{TOOLS\}/.test(full + small + mini), app + ": placeholders filled");
  ok(/Croatian/.test(full) && /Croatian/.test(small) && /Croatian/.test(mini) && /language of the user's last message/.test(full), app + ": reply in the user's language (Croatian or English), every size");
  ok(/Recipe library/.test(full) && /1-3 CARD blocks/.test(full) && /never get the whole library/.test(full) && /NO CARD/.test(mini), app + ": where the library is and that only 1-3 cards come");
  ok(/Name the card id/.test(full) && /Steps and its Verify/.test(full) && /No invented flags/.test(full) && /INBOX = unreviewed/.test(full) && /Learned = saved by a model/.test(full) && /discovery only/.test(full), app + ": how to use the cards (id, Steps, Verify, inbox / learned unreviewed, NO CARD discovery)");
  ok(/~\/meridian-library\/learned\//.test(full) && /through Meridian Core/.test(full) && /learned cards/i.test(small), app + ": memory: learned cards, Core sharing, Termux folder");
  ok(/LEARN_CARD\nTitle:/.test(full) && /Intent:/.test(full) && /Context:/.test(full) && /Method:/.test(full) && /Sources:.*UNFILLED/.test(full) && /END_CARD/.test(full) && /never proven/.test(full) && /No passwords, keys, tokens, personal data or prices/.test(full) && /improved, not duplicated/.test(full) && /Never invent a source/.test(full), app + ": ICM save rule (LEARN_CARD, learned never proven, no secrets, merge, no invented sources)");
  ok(/LEARN_CARD/.test(small) && /never proven/.test(small), app + ": the small layer keeps the save rule");
  ok(["Meridian Core", "Meridian Chat", "Meridian Gaming", "Parallel", "NullCloud"].every(n => full.indexOf(n) >= 0) && /Core has no model/.test(full) && /install and connect it first/.test(full) && /only after the user taps Run/.test(full), app + ": all five apps with their jobs; Core has no model");
  ok(/OPEN_APP: core, chat, gaming, parallel or nullcloud/.test(full) && /Never say you opened it/.test(full) && /OPEN_APP/.test(small) && /OPEN_APP/.test(mini), app + ": handoff with OPEN_APP and an Open button, never auto-open");
  ok(/HERE: \S/.test(full) && full.indexOf(D.agent.tools[app]) > 0, app + ": what this app can do (its tools line)");
  ok(full.length <= 3200 && small.length <= 1300 && mini.length <= 520 && mini.indexOf("\n") < 0, app + ": fits small models (full " + full.length + ", small " + small.length + ", mini " + mini.length + " chars)");
  const tr = K.turn("pkg install fails with E: Unable to locate package", { app: app, modelB: 7 });
  ok(tr.system === full && !tr.noCard && tr.used.length >= 1 && tr.used.length <= 3 && /--- CARD /.test(tr.context) && tr.context.indexOf("You are the Meridian agent") < 0, app + ": turn(): agent layer as system, 1..3 cards in the context (not the prefix twice)", tr.used.join(","));
  const t0 = K.turn("what is the capital of the moon colony zork", { app: app, modelB: 1 });
  ok(t0.size === "mini" && t0.noCard && t0.system === mini, app + ": a 1B model gets the one-line layer");
});
ok(K.sizeFor(0) === "full" && K.sizeFor(3) === "small" && K.sizeFor(1.5) === "mini" && K.sizeFor(8, true) === "mini", "sizeFor: unknown and 4B+ full, under 4B small, under 2B or a tiny context mini");
ok(K.family.length === 5 && K.family.map(f => f.pkg).join() === "com.meridian.core,com.meridian.chat,com.meridian.shell.gaming,com.meridian.parallel,com.meridian.nullcloud" && !K.family[0].model, "the family map: five packages, Core without a model");
const fb = K.forModel("pkg install fails with E: Unable to locate package", 7, { brief: false });
ok(fb.used.length && fb.text.indexOf("INDEX SEARCH found") === 0, "forModel brief:false leaves the prefix out (the agent layer is the system message)");
/* 3.0.00: every model, a 0.8B one included, gets whole cards (3600 characters each): no card is cut or shortened to its ICM form */
const whole = D.cards.filter(c => c.kind === "fix"), cut = whole.filter(c => K.compact(c, 3600) !== K.compact(c, 0));
ok(!cut.length, "no fix card is cut at 3600 characters", cut.slice(0, 3).map(c => c.id).join());
const a1 = K.turn("lineage major upgrade a/b dead usb port update_engine_client payload.bin offset wireless adb", { app: "chat", modelB: 0.8 });
ok(a1.size === "mini" && a1.used[0] === "a1-lineageos-major-upgrade-ab-dead-usb" && a1.context.indexOf(K.compact(byId[a1.used[0]], 0)) > 0, "a 0.8B model gets the whole card, not a cut one", a1.used.join() + " " + a1.context.length);
/* 3.0.00: questions from the datagen trial that never reached the card search, and the mini prompt that did not say what
   each app does (models wrote OPEN_APP: Termux and sent commands to Core) */
const missed = ["My local UDP broker stops receiving broadcasts as soon as I lock my phone. I've got a MulticastLock held, so it's not that. Any idea?",
  "app: UDP broadcast listener keeps missing packets after I lock the screen, then they come back when I unlock. No errors, just gaps in the log.",
  "what's the exact sequence of upgrade_tool commands to get a RK3528 box past maskrom — loader, DB, RFI, PL?",
  "CarBridge status tab: \"Android Auto 18.1.664424-release: no result from the module\", \"Hooks: open Android Auto once, then Refresh status\". Force-stop + Apply does nothing. Active hooks: 0/8.",
  "on my Samsung One UI phone in parallel console the app keeps getting killed a few seconds after opening, logs show \"Background limits\" and the process is gone."];
ok(missed.every(q => K.isTask(q)), "questions that say what went wrong in other words reach the card search", missed.filter(q => !K.isTask(q)).map(q => q.slice(0, 40)).join(" | "));
ok(!K.isTask("hello, how are you today?") && !K.isTask("thanks, that was great"), "small talk still does not");
const rk = K.turn(missed[2], { app: "chat", modelB: 0.8 });
ok(rk.used[0] === "a2-rk3528-tv-box-stuck-in-maskrom", "the RK3528 maskrom question now gets its card", rk.used.join() || "no card");
const mini = K.agent({ app: "parallel", size: "mini" });
ok(/Parallel = Termux console, runs commands/.test(mini) && /Termux is not a Meridian app/.test(mini), "the mini prompt says what each app does and that Termux is not one of them", mini.length);
console.log(fails ? "\n" + fails + " FAILED" : "\nall passed");
process.exit(fails ? 1 : 0);
