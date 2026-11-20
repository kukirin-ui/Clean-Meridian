/* 2.5.0 Y: NullCloud end to end with a simulated phone (tests/bridges.js plus a fake Termux, model server, page fetch,
   PDF picker, downloads and Core). Phone size 340 x 740. Covers the family header (clock, network line, gear menu,
   About, Privacy), Settings (accent dots, theme, language kept across a restart), Model (download with progress, the
   model starts, stop, a .gguf you already have, mode switch), Read (a link, pasted text, PDF, all 11 actions, Ask with
   a question, Translate with a language, a long page in parts, Stop), Library (save, search, open, delete), a link
   shared from Chat through NullCloud's cmd port in Core, and model calls through Core.   node tests/nullcloudtest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

/* the simulated phone: everything NullCloud's native side answers, with the same callbacks the app gets */
const PHONE = () => {
  const S = window.__ph = { engine: false, llm: [], fetch: [], jobs: [], stops: [], dl: null, saved: [], mode: "local", core: [] };
  const later = (f, ms) => setTimeout(f, ms || 30);
  const over = window.__mf.over;
  over["NC.health"] = function (url) { if (!S.engine) return "0"; return /\/props$/.test(url) ? '200|{"model_path":"/sdcard/m/Qwen3.5-4B-Q4.gguf","n_ctx":4096}' : "200"; };
  over["NC.fetch"] = function (id, url) { S.fetch.push(url); later(function () {
    if (/html.duckduckgo.com/.test(url)) return window.ncFetched(id, { status: 200, url: url, html: '<html><body><div class="result"><a class="result__a" href="https://example.org/research">Solar research source</a></div></body></html>' });
    if (/fail/.test(url)) return window.ncFetched(id, { status: 0, error: "offline" });
    const big = /long/.test(url);
    const body = big ? Array.from({ length: 900 }, function (_, i) { return "<p>Paragraph " + i + " about solar panels and batteries on small houses.</p>"; }).join("") : "<p>" + "Solar panels turn light into power. Batteries keep it for the night. ".repeat(6) + "</p>";
    window.ncFetched(id, { status: 200, url: url, html: "<html><head><title>Solar at home</title></head><body><article>" + body + "</article></body></html>" }); }); };
  over["NC.llm"] = function (id, url, body) { const b = JSON.parse(body); S.llm.push({ id: id, url: url, body: b });
    if (S.hold) return;   // a long answer that the test stops
    const words = ["Solar ", "panels ", "make ", "power."];
    words.forEach(function (w, i) { later(function () { window.ncTok(id, 'data: {"choices":[{"delta":{"content":' + JSON.stringify(w) + '}}]}\n'); }, 10 + i * 10); });
    later(function () { window.ncTok(id, "data: [DONE]\n"); window.ncLlmDone(id, 200, ""); }, 70); };
  over["NC.stop"] = function (id) { S.stops.push(id); later(function () { window.ncLlmDone(id, 0, "Stopped."); }); return "ok"; };
  over["NC.termuxJob"] = function (id, script) { S.jobs.push(script); later(function () { S.engine = true; window.ncJob(id, JSON.stringify({ out: "READY" })); }, 40); return "sent"; };
  over["NC.termux"] = function (script) { S.jobs.push(script); if (/pkill/.test(script)) S.engine = false; return "sent"; };
  over["NC.download"] = function (url, file) { S.dl = { url: url, file: file, n: 0 }; return "77"; };
  over["NC.dlStatus"] = function () { S.dl.n++; return JSON.stringify(S.dl.n < 2 ? { status: 2, done: 1e9, total: 3e9 } : { status: 8, done: 3e9, total: 3e9 }); };
  over["NC.pickPdf"] = function () { later(function () { window.ncPdfText(JSON.stringify({ name: "manual.pdf", pages: 3, text: "How to fit a solar panel. Step one: check the roof. ".repeat(5) })); }); };
  over["NC.pickModel"] = function () { later(function () { window.ncModel(JSON.stringify({ name: "Mine-1B.gguf", size: 8e8, path: "/storage/emulated/0/Download/Mine-1B.gguf" })); }); };
  over["NC.saveText"] = function (name, text) { S.saved.push(name); return "Download/" + name; };
  over["NC.clip"] = function () { return S.clip || ""; };
  over["NC.brain"] = function () { return ""; };
  over["NC.installed"] = function (pkg) { return pkg === "com.meridian.chat" ? "0" : "1"; };
};

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(PHONE);
  const URL0 = "file://" + path.join(ROOT, "out/assets/www_nullcloud/index.html");
  await p.goto(URL0); await p.waitForTimeout(700);
  const W = ms => p.waitForTimeout(ms || 150);
  const click = async sel => { await p.click(sel); await W(); };
  const toastText = () => p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");

  /* 1. the family header */
  const head = await p.evaluate(() => ({ clock: document.getElementById("clock").textContent, net: document.getElementById("carrierline").textContent, gear: !!document.querySelector("#openset .meridian-pulse"), conn: !!document.querySelector("[data-mshell-conn]"), set: !!document.querySelector("[data-mshell-set]"), title: !!document.querySelector(".titlestack") }));
  ok(/\d{1,2}:\d{2}/.test(head.clock) && head.net.length > 0, "the header shows the clock and the network line", head.clock + " · " + head.net);
  ok(head.gear && head.conn && !head.set && !head.title, "accent gear and the Core pill, as in Gaming and Parallel");
  await click("#openset");
  const items = await p.evaluate(() => Array.from(document.querySelectorAll("#setmenu button")).map(b => b.textContent));
  ok(!(await p.evaluate(() => document.getElementById("setmenu").hidden)) && items.join(",") === "About,Privacy,App preferences", "the gear opens About, Privacy, App preferences", items.join(","));
  await click('[data-menu="about"]');
  ok(await p.evaluate(() => state.view === "about" && document.getElementById("setmenu").hidden && /NullCloud turns a link/.test(document.getElementById("main").innerText)), "About opens and the menu closes");
  await click("#openset"); await click('[data-menu="privacy"]');
  ok(await p.evaluate(() => state.view === "privacy" && document.querySelectorAll(".policycard").length === 5), "Privacy shows five cards");
  ok(await p.evaluate(() => ncBack() && state.view === "settings"), "Back from Privacy goes to Settings");
  await click("#openset");
  await p.mouse.click(170, 600); await W();
  ok(await p.evaluate(() => document.getElementById("setmenu").hidden), "a tap outside closes the menu");

  /* 2. settings */
  await p.evaluate(() => go("settings")); await W();
  ok(await p.evaluate(() => document.querySelectorAll(".mfam-sw > button").length === 7 && document.querySelectorAll(".mfam-g").length === 2), "Settings: Look and Feel, seven colour dots");
  await click('.mfam-sw [data-mfam-v="violet"]'); await click('[data-mfam-k="theme"][data-mfam-v="light"]');
  ok(await p.evaluate(() => prefs.accent === "violet" && document.querySelector(".mfam-sw .on").getAttribute("data-mfam-v") === "violet" && document.documentElement.getAttribute("data-theme") === "light"), "accent and theme apply at once");
  ok(await p.evaluate(() => !document.querySelector('[data-mfam-k="lang"]')), "English only: Settings has no language row");
  await p.reload(); await W(700);
  ok(await p.evaluate(() => prefs.accent === "violet" && prefs.theme === "light"), "settings are kept across a restart");
  await p.evaluate(() => { prefs.lang = "en"; prefs.theme = "oled"; prefs.accent = "teal"; savePrefs(); applySkin(); go("home"); }); await W();

  /* 3. model: download, start, stop, own .gguf, mode */
  await p.evaluate(() => { cfg.mode = "solo"; saveCfg(); checkEngine(); go("tools"); }); await W();
  ok(await p.evaluate(() => state.engine === "off"), "no model running at the start");
  await click("[data-dl]");
  await p.waitForTimeout(1700);
  ok(await p.evaluate(() => !!document.querySelector(".bar i") && /\d+%/.test(document.getElementById("main").innerText)), "a download shows its progress");
  await p.waitForTimeout(1700);
  ok(await p.evaluate(() => !!cfg.model && /MeridianModels/.test(cfg.model.path) && __ph.jobs.length > 0), "a finished download becomes the model and starts it", await p.evaluate(() => cfg.model && cfg.model.file));
  ok(await p.evaluate(() => __ph.jobs.some(j => /setsid nohup llama-server/.test(j) && /--port 8083/.test(j)) && __ph.jobs.every(j => !/setsid nohup llama-server/.test(j) || !/--port 8081/.test(j))), "NullCloud standalone server uses dedicated port 8083");
  await W(300); await p.evaluate(() => checkEngine()); await W();
  ok(await p.evaluate(() => state.engine === "ready"), "the model answers: Ready");
  await p.evaluate(() => go("home")); await W();
  ok(/Ready/.test(await p.evaluate(() => document.querySelector(".nmst").innerText)), "Home shows the model as Ready");
  await p.evaluate(() => stopEngine()); await W();
  ok(await p.evaluate(() => state.engine === "off" && __ph.jobs.some(j => /pgrep -x llama-server/.test(j) && /--port 8083/.test(j))), "Stop model targets only NullCloud's port 8083");
  const familyPort = await p.evaluate(() => {
    cfg.mode = "auto";
    state.brain = { url: "http://127.0.0.1:8080/v1", file: "/models/chat.gguf", reading: { file: "/models/reader.gguf", name: "Reader" }, tune: {} };
    const script = familyScript(readingOf(state.brain), state.brain.tune);
    const url = endpoint();
    state.brain = { url: "http://127.0.0.1:8080/v1", file: "/models/chat.gguf", tune: {} };
    const fallbackUrl = endpoint();
    const fallbackScript = familyScript(state.brain, state.brain.tune);
    cfg.mode = "solo"; state.brain = null;
    return { url, script, fallbackUrl, fallbackScript };
  });
  ok(familyPort.url === "http://127.0.0.1:8083/v1" && /--port 8083/.test(familyPort.script) && !/--port 8080 /.test(familyPort.script), "Family reading model uses 8083 and leaves Chat on 8080");
  ok(familyPort.fallbackUrl === "http://127.0.0.1:8083/v1" && /--port 8083/.test(familyPort.fallbackScript), "Family mode also isolates Chat's primary model on 8083 when no reader is configured");
  await p.evaluate(() => go("tools")); await W();
  await p.evaluate(() => { const d = document.getElementById("pickmodel").closest("details"); if (d) d.open = true; });   /* 2.5.2: the file picker is under "Or choose a file" */
  await click("#pickmodel"); await W(200);
  ok(await p.evaluate(() => !!state.pickedModel && /Mine-1B/.test(document.getElementById("main").innerText)), "Pick a .gguf shows the file");
  const mp = await p.$("#mpath");
  if (mp) { await p.fill("#mpath", "/storage/emulated/0/Download/Mine-1B.gguf"); await click("#usemodel"); await W(300); }
  ok(await p.evaluate(() => cfg.model && cfg.model.file === "Mine-1B.gguf" && state.engine !== "off"), "Use this model starts the .gguf you already have", await p.evaluate(() => state.engine));
  await p.evaluate(() => checkEngine()); await W();
  const modes = await p.$$("[data-cmode]");
  if (modes.length) { await p.evaluate(() => document.querySelector('[data-cmode]:not(.on)') && document.querySelector('[data-cmode]:not(.on)').click()); await W(); }
  ok(modes.length === 2, "the mode switch has Auto and Always standalone");
  await p.evaluate(() => { cfg.mode = "solo"; saveCfg(); __ph.engine = true; checkEngine(); }); await W();

  /* 4. read: a link with every action */
  const run = async (action, src, extra) => {
    await p.evaluate(a => { state.output = ""; go("read"); state.action = a; render(); }, action); await W();
    if (src !== null) { await p.fill("#src", src); }
    if (extra) await extra();
    const n0 = await p.evaluate(() => __ph.llm.length);
    await click("#run"); await p.waitForTimeout(500);
    return p.evaluate(n0 => ({ out: state.output, calls: __ph.llm.slice(n0), running: state.running }), n0);
  };
  const ACTIONS = await p.evaluate(() => ACTIONS);
  for (const a of ACTIONS) {
    const r = await run(a, "https://example.org/solar", a === "ask" ? async () => { await p.fill("#q", "How do batteries help?"); } : a === "translate" ? async () => { await p.fill("#lang", "Hrvatski"); } : null);
    const task = r.calls.length ? r.calls[r.calls.length - 1].body.messages[1].content : "";
    const extraOk = a === "ask" ? /How do batteries help\?/.test(task) : a === "translate" ? /Hrvatski/.test(task) : true;
    ok(r.out === "Solar panels make power." && !r.running && /Solar panels turn light/.test(task) && extraOk, "Read a link: " + a, r.out || (r.calls.length + " calls"));
  }
  ok(await p.evaluate(() => __ph.fetch.length >= 11), "each run opened the page", await p.evaluate(() => __ph.fetch.length));
  await p.evaluate(() => { state.action = "ask"; go("read"); }); await W(); await p.fill("#src", "https://example.org/solar"); await p.fill("#q", "");
  const nAsk = await p.evaluate(() => __ph.llm.length); await click("#run");
  ok(await p.evaluate(n => __ph.llm.length === n, nAsk) && /question/i.test(await toastText()), "Ask without a question says so and sends nothing", await toastText());
  const long = await run("summary", "https://example.org/long");
  ok(long.calls.length >= 3 && long.out === "Solar panels make power.", "a long page is read in parts, then summed up", long.calls.length + " model calls");

  /* Auto Read: separate from Manual, classifies locally, creates a structured source-only task, and can auto-save. */
  await p.evaluate(() => { cfg.readerMode = "auto"; cfg.autoSave = false; saveCfg(); go("read"); });
  ok(await p.evaluate(() => !!document.querySelector('[data-reader-mode="auto"].on') && !document.querySelector('[data-run]')), "Auto Read is a distinct reading mode; Manual actions are hidden");
  const auto = await run("summary", "https://example.org/solar");
  const autoTask = auto.calls.length ? auto.calls[0].body.messages[1].content : "";
  ok(auto.calls.length === 1 && /AUTOMATIC READING PLAN/.test(autoTask) && /Executive summary/.test(autoTask) && /Key findings/.test(autoTask), "Auto Read builds a structured report prompt", autoTask.slice(-240));
  ok(await p.evaluate(() => state.last && state.last.action === "auto" && state.readerPlan && state.readerPlan.kind), "Auto Read records its detected source type and action", await p.evaluate(() => state.readerPlan && state.readerPlan.kind));
  await click('[data-auto-save="toggle"]');
  await run("summary", "https://example.org/solar");
  ok(await p.evaluate(() => cfg.autoSave && state.library.some(x => x.action === "auto")), "Auto-save stores completed Auto Read reports in the local Library");
  await p.evaluate(() => { cfg.readerMode = "manual"; cfg.autoSave = false; saveCfg(); state.library = []; saveLibrary(); go("read"); });

  const bad = await run("summary", "https://example.org/fail");
  ok(!bad.calls.length && /open the page/i.test(await toastText()), "a page that does not open is reported", await toastText());

  /* paste, PDF */
  await p.evaluate(() => { __ph.clip = "Batteries store the power from solar panels so a small house has light at night and on cloudy days."; go("read"); }); await W();
  await click("#pastebtn");
  ok(await p.evaluate(() => /Batteries store/.test(document.getElementById("src").value)), "Paste puts the copied text in");
  const pasted = await run("keypoints", null);
  ok(pasted.out === "Solar panels make power." && /Batteries store/.test(pasted.calls[0].body.messages[1].content), "pasted text is read");
  await p.evaluate(() => go("read")); await W();
  await click("#pickpdf"); await W(200);
  ok(await p.evaluate(() => state.pdf && state.pdf.name === "manual.pdf" && /manual\.pdf/.test(document.getElementById("main").innerText)), "PDF: the picked file shows in the reader");
  const pdfRun = await run("howto", null);
  ok(pdfRun.out === "Solar panels make power." && /fit a solar panel/.test(pdfRun.calls[0].body.messages[1].content), "the PDF text is read");
  await click("#clearpdf");
  ok(await p.evaluate(() => !state.pdf), "Clear removes the PDF");

  /* stop */
  await p.evaluate(() => { __ph.hold = true; state.action = "summary"; go("read"); }); await W();
  await p.fill("#src", "https://example.org/solar"); await click("#run"); await W(300);
  ok(await p.evaluate(() => state.running && !!document.getElementById("stoprun")), "a run shows Stop");
  await click("#stoprun"); await W(200);
  ok(await p.evaluate(() => !state.running && __ph.stops.length === 1), "Stop ends the run and stops the model call");
  await p.evaluate(() => { __ph.hold = false; });

  /* 5. library */
  await run("summary", "https://example.org/solar");
  await p.evaluate(() => document.getElementById("savelib").click()); await W();
  await run("bullets", "Wind turbines turn moving air into power for farms and towns near the coast.");
  await p.evaluate(() => document.getElementById("savelib").click()); await W();
  await p.evaluate(() => go("library")); await W();
  ok(await p.evaluate(() => document.querySelectorAll("[data-lib]").length === 2), "Save to Library keeps both reads");
  await p.fill("#libq", "wind"); await W();
  ok(await p.evaluate(() => document.querySelectorAll("[data-lib]").length === 1 && document.activeElement.id === "libq"), "search finds one and keeps typing in the box", await p.evaluate(() => document.querySelectorAll("[data-lib]").length + " " + document.activeElement.id + " " + state.libQuery));
  await click("[data-lib]");
  ok(await p.evaluate(() => !!state.openItem && /Solar panels make power/.test(document.getElementById("main").innerText)), "a saved read opens");
  await click("#libfile");
  ok(await p.evaluate(() => __ph.saved.length === 1), "Save file writes a copy");
  await click("#libdel");
  ok(await p.evaluate(() => state.library.length === 1 && !state.openItem), "Delete removes it");
  await p.reload(); await W(700);
  ok(await p.evaluate(() => { loadLibrary(); return state.library.length === 1; }), "the Library is kept across a restart");

  /* 6. a link shared from Chat, and model calls through Core */
  await p.evaluate(() => {
    /* NullCloud's cmd port as Core keeps it: {seq, at, from, data} */
    const box = { "000000000001": JSON.stringify({ seq: 1, at: 1, from: "chat", data: { kind: "note", from: "chat", url: "https://example.org/from-chat" } }) };
    window.MeridianData = { available: () => "1", list: (ns) => ns === "port.cmd.nullcloud" ? JSON.stringify(box) : "{}", take: (port, k) => { if (k) delete box[k]; return JSON.stringify({ ok: true }); }, get: () => "", put: () => "ok", watch: () => "ok" };
    ncInbox();
  }); await W(300);
  ok(await p.evaluate(() => state.view === "read" && /from-chat/.test(state.src)), "a link shared from Chat opens in the reader", await toastText());
  await p.evaluate(() => {
    window.__work = {};
    window.MeridianWork = { available: () => "1", start: (kind, id, json) => { __work[id] = { state: "running", text: "" }; setTimeout(() => { __work[id] = { state: "done", code: 200, text: 'data: {"choices":[{"delta":{"content":"Through Core."}}]}\n' }; window.__meridianData("port.tlm.work.nullcloud"); }, 60); return "ok"; }, cancel: () => "ok" };
    /* Core's job entries: the keyed port tlm.work.nullcloud, {seq, at, from, data} */
    window.MeridianData.get = (ns, id) => ns === "port.tlm.work.nullcloud" && __work[id] ? JSON.stringify({ seq: 1, at: 1, from: "core", data: __work[id] }) : "";
    __ph.engine = true; checkEngine();
  });
  const viaCore = await run("summary", "https://example.org/solar");
  ok(viaCore.out === "Through Core." && !viaCore.calls.length, "with Core the model call goes through Core", JSON.stringify(viaCore) + await toastText() + await p.evaluate(() => JSON.stringify(window.__work)));

  /* 7. model-free Research Desk, Core references, and hard OFF policy */
  await p.evaluate(() => { go("research"); });
  ok(await p.evaluate(() => !!document.getElementById("r-search") && !!document.getElementById("r-power")), "Research Desk exposes topic search and independent power control");
  const llmBeforeResearch = await p.evaluate(() => __ph.llm.length);
  const fetchBeforeResearch = await p.evaluate(() => __ph.fetch.length);
  await p.evaluate(() => NullCloudResearch.setPower("off"));
  const offFetchCount = await p.evaluate(() => __ph.fetch.length);
  await p.evaluate(() => NullCloudResearch.search("solar energy research"));
  ok(await p.evaluate(n => cfg.powerMode === "off" && __ph.fetch.length === n.fetch && __ph.llm.length === n.llm, { fetch: offFetchCount, llm: llmBeforeResearch }), "OFF blocks Fetcher and model work");
  await p.evaluate(() => NullCloudResearch.setPower("manual"));
  await p.evaluate(() => NullCloudResearch.search("solar energy research"));
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => state.research.sources.length === 1 && state.research.sources[0].url === "https://example.org/research" && __ph.llm.length === 0+llmBeforeResearch), "Fetcher searches, fetches and stores a source without invoking the model", await p.evaluate(() => JSON.stringify({sources:state.research.sources.length,fetch:__ph.fetch.slice(-2)})));
  await p.evaluate(() => { cfg.autoSave = true; saveCfg(); });
  await p.evaluate(() => NullCloudResearch.generate("auto", {}));
  await p.waitForFunction(() => !NullCloudResearch.state.busy, null, { timeout: 10000 });
  ok(await p.evaluate(() => !!state.research.report && /Sources/.test(state.research.report) && /https:\/\/example\.org\/research/.test(state.research.report)), "Research report is generated from the selected sources and retains provenance");
  ok(await p.evaluate(() => state.library.some(x => x.kind === "Research · auto")), "opt-in auto-save places the completed report in Library");
  ok(await p.evaluate(() => !!document.getElementById("r-pages") && !!document.getElementById("r-style") && !!document.getElementById("r-focus")), "Blog Builder exposes page count, audience/style and focus controls");
  await p.evaluate(() => { state.research.selected = state.research.sources.map(x=>x.id); });
  const beforeCards = await p.evaluate(() => MeridianLearn.all().length);
  await p.evaluate(() => NullCloudResearch.sendToCore());
  ok(await p.evaluate(n => MeridianLearn.all().length > n, beforeCards), "model-free Core bridge stores source-provenance reference cards");
  ok(await p.evaluate(() => {
    const cards=MeridianLearn.all().filter(x => String(x.from||"").indexOf("nullcloud:")===0);
    return cards.some(x => x.from==="nullcloud:fetcher" && x.grade==="UNFILLED" && x.sources && x.sources.includes("https://example.org/research") && /Fetched/.test(x.context||""))
      && cards.some(x => x.from==="nullcloud:research" && /AI synthesis/.test(x.context||""));
  }), "Core bridge preserves source URL, unverified status and the separate AI synthesis record");
  await p.evaluate(() => NullCloudResearch.setPower("off"));
  ok(await p.evaluate(() => cfg.powerMode === "off" && state.engine === "off"), "OFF stops NullCloud's standalone engine and preserves sandbox data");
  await p.evaluate(() => NullCloudResearch.setPower("manual"));

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
