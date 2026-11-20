/* NullCloud end to end: Reader, PDF, all 11 actions, Library, shared Core/Chat bridge, Suite links and model-free UI. node tests/nullcloudtest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

/* the simulated phone: everything NullCloud's native side answers, with the same callbacks the app gets */
const PHONE = () => {
  const S = window.__ph = { engine: true, core: [], fetch: [], stops: [], saved: [], inbox: {}, work: {}, reply: "Solar panels make power." };
  const later = (f, ms) => setTimeout(f, ms || 30);
  const over = window.__mf.over;
  over["NC.health"] = function (url) { if (!S.engine) return "0"; return /\/props$/.test(url) ? '200|{"model_path":"/models/local-chat.gguf","n_ctx":4096}' : "200"; };
  over["NC.fetch"] = function (id, url) { S.fetch.push(url); later(function () {
    if (/fail/.test(url)) return window.ncFetched(id, { status: 0, error: "offline" });
    const big = /long/.test(url);
    const body = big ? Array.from({ length: 900 }, function (_, i) { return "<p>Paragraph " + i + " about solar panels and batteries on small houses.</p>"; }).join("") : "<p>" + "Solar panels turn light into power. Batteries keep it for the night. ".repeat(6) + "</p>";
    window.ncFetched(id, { status: 200, url: url, html: "<html><head><title>Solar at home</title></head><body><article>" + body + "</article></body></html>" }); }); };
  over["NC.pickPdf"] = function () { later(function () { window.ncPdfText(JSON.stringify({ name: "manual.pdf", pages: 3, text: "How to fit a solar panel. Step one: check the roof. ".repeat(5) })); }); };
  over["NC.saveText"] = function (name, text) { S.saved.push(name); return "Download/" + name; };
  over["NC.clip"] = function () { return S.clip || ""; };
  over["NC.installed"] = function () { return "1"; };
  window.MeridianData = {
    available: function () { return "1"; },
    get: function (ns, key) {
      if (ns === "port.prm.engine" && key === "v") return JSON.stringify({ seq: 1, at: 1, from: "chat", data: { url: "http://127.0.0.1:8080/v1", name: "Meridian Chat", file: "/models/local-chat.gguf", ctx: 4096, reader: { url: "http://127.0.0.1:8081/v1", name: "Chat Reader", ctx: 2048 } } });
      if (ns === "port.tlm.work.nullcloud") return S.work[key] ? JSON.stringify(S.work[key]) : "";
      return "";
    },
    list: function (ns) { return ns === "port.cmd.nullcloud" ? JSON.stringify(S.inbox) : "{}"; },
    take: function (ns, key) { delete S.inbox[key]; return JSON.stringify({ ok: true }); },
    watch: function () { return "ok"; }, put: function () { return "ok"; }
  };
  window.MeridianWork = {
    available: function () { return "1"; },
    start: function (kind, id, json) {
      const req = JSON.parse(json); S.core.push({ id: id, kind: kind, url: req.url, body: req.body });
      S.work[id] = { seq: 1, at: 1, from: "core", data: { state: "running", text: "" } };
      later(function () {
        if (S.hold) return;
        const chunk = "data: " + JSON.stringify({ choices: [{ delta: { content: S.reply } }] }) + "\n";
        S.work[id] = { seq: 2, at: 2, from: "core", data: { state: "done", code: 200, text: chunk } };
        window.__meridianData("port.tlm.work.nullcloud");
      }, 45);
      return "ok";
    },
    cancel: function (id) { S.stops.push(id); S.work[id] = { seq: 3, at: 3, from: "core", data: { state: "cancelled", code: 0, err: "Stopped." } }; window.__meridianData("port.tlm.work.nullcloud"); return "ok"; }
  };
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
  ok(await p.evaluate(() => state.view === "about" && document.getElementById("setmenu").hidden && /NullCloud turns links/.test(document.getElementById("main").innerText)), "About opens and the menu closes");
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

  /* 3. NullCloud has no local model catalogue; Chat supplies inference. */
  await p.evaluate(() => { checkEngine(); go("tools"); }); await W();
  ok(await p.evaluate(() => state.engine === "ready" && chatEndpoint() === "http://127.0.0.1:8081/v1" && coreBridgeReady()), "Tools detects Chat reader endpoint through the shared Core bridge");
  ok(await p.evaluate(() => !/model catalogue|Download model|Local model|\.gguf/i.test(document.getElementById("main").innerText) && !document.querySelector("[data-dl], #pickmodel, #usemodel, #enginego") && !/8083/.test(document.documentElement.innerHTML)), "model controls and the former standalone endpoint are absent");
  ok(await p.evaluate(() => !!document.querySelector('[data-openpkg="com.meridian.chat"]') && !!document.querySelector('[data-openpkg="com.meridian.core"]')), "Tools keeps the Meridian app links");
  ok(await p.evaluate(() => typeof readView === "function" && typeof libraryView === "function" && typeof toolsView === "function"), "Reader, Library and Tools views are restored");
  await p.evaluate(() => go("home")); await W();

  /* 4. read: a link with every action */
  const run = async (action, src, extra) => {
    await p.evaluate(a => { state.output = ""; go("read"); state.action = a; render(); }, action); await W();
    if (src !== null) { await p.fill("#src", src); }
    if (extra) await extra();
    const n0 = await p.evaluate(() => __ph.core.length);
    await click("#run"); await p.waitForTimeout(500);
    return p.evaluate(n0 => ({ out: state.output, calls: __ph.core.slice(n0), running: state.running }), n0);
  };
  const ACTIONS = await p.evaluate(() => ACTIONS);
  for (const a of ACTIONS) {
    const r = await run(a, "https://example.org/solar", a === "ask" ? async () => { await p.fill("#q", "How do batteries help?"); } : a === "translate" ? async () => { await p.fill("#lang", "Hrvatski"); } : null);
    const task = r.calls.length ? r.calls[r.calls.length - 1].body.messages[1].content : "";
    const extraOk = a === "ask" ? /How do batteries help\?/.test(task) : a === "translate" ? /Hrvatski/.test(task) : true;
    ok(r.out === "Solar panels make power." && !r.running && r.calls.length === 1 && r.calls[0].kind === "http" && /Solar panels turn light/.test(task) && extraOk, "Read a link through Core: " + a, r.out || (r.calls.length + " calls"));
  }
  ok(await p.evaluate(() => __ph.fetch.length >= 11), "each run opened the page", await p.evaluate(() => __ph.fetch.length));
  await p.evaluate(() => { state.action = "ask"; go("read"); }); await W(); await p.fill("#src", "https://example.org/solar"); await p.fill("#q", "");
  const nAsk = await p.evaluate(() => __ph.core.length); await click("#run");
  ok(await p.evaluate(n => __ph.core.length === n, nAsk) && /question/i.test(await toastText()), "Ask without a question says so and sends nothing", await toastText());
  const long = await run("summary", "https://example.org/long");
  ok(long.calls.length >= 3 && long.out === "Solar panels make power." && long.calls.every(c => c.kind === "http"), "a long page is read in parts through Core, then summed up", long.calls.length + " Core calls");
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
  ok(await p.evaluate(() => !state.running && __ph.stops.length === 1), "Stop cancels the Core model job");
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
    /* Core shared cmd port: the standard {seq, at, from, data} envelope. */
    __ph.inbox["000000000001"] = JSON.stringify({ seq: 1, at: 1, from: "chat", data: { kind: "note", from: "chat", url: "https://example.org/from-chat" } });
    ncInbox();
  }); await W(300);
  ok(await p.evaluate(() => state.view === "read" && /from-chat/.test(state.src)), "a link shared from Chat opens in the reader", await toastText());
  await p.evaluate(() => { __ph.reply = "Through Core."; __ph.engine = true; checkEngine(); });
  const viaCore = await run("summary", "https://example.org/solar");
  ok(viaCore.out === "Through Core." && viaCore.calls.length === 1 && viaCore.calls[0].kind === "http", "with Core the model call goes through MeridianWork", JSON.stringify(viaCore));

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
