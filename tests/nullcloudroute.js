/* 3.0.30: where NullCloud's model calls go (docs/ports.json models; Core's ModelGate).
   1. With Core (Auto): every reading is a job ("read"; Studio's writing "write"). NullCloud never names a port to Core
      and never probes Chat's servers: Core picks (8080, else the first free of 8081, 8082, 8083) and says which.
   2. Core finds no model free (no-model): the reading goes on without one: the page's key sentences, and a card of 3-5
      questions and answers with its source goes to Core through the shared learned cards.
   3. No Core: only NullCloud's own server on 8083, asked directly; none running: nothing is sent and NullCloud says why.
   4. Always standalone: only 8083, directly, even with Core.
   Simulated phone: tests/bridges.js plus a fake llama-server and a fake Core.   node tests/nullcloudroute.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const PHONE = () => {
  /* servers: port -> "free" | "off"; 8083 is NullCloud's own. Core's choice is scripted: S.pick = the port Core answers
     with, or 0 for "no model free" */
  const S = window.__ph = { servers: { 8083: "off" }, llm: [], core: [], gate: null, coreOn: true, pick: 8080 };
  const later = (f, ms) => setTimeout(f, ms || 30);
  const over = window.__mf.over;
  over["NC.health"] = function (url) {
    const m = String(url).match(/:(\d+)\/(\w+)/); if (!m) return "0";
    const st = S.servers[m[1]] || "off";
    if (st === "off") return "0";
    if (m[2] === "health") return "200|{\"status\":\"ok\"}";
    if (m[2] === "props") return '200|{"model_path":"/sdcard/m/own-' + m[1] + '.gguf","default_generation_settings":{"n_ctx":4096}}';
    return "200";
  };
  over["NC.fetch"] = function (id, url) { later(function () { window.ncFetched(id, { status: 200, url: url, html: "<html><head><title>Solar</title></head><body><article><p>Solar panels turn light into electricity using photovoltaic cells on many roofs today. The efficiency of a typical panel is about 20 percent in recent years for most homes. The inverter converts direct current into alternating current for the home and the grid. Cleaning panels twice a year keeps output close to the rated value for owners. Solar power is the cheapest new electricity in most markets of the world now.</p></article></body></html>" }); }); };
  over["NC.llm"] = function (id, url, body) { S.llm.push(url); later(function () { window.ncTok(id, 'data: {"choices":[{"delta":{"content":"Direct."}}]}\n'); window.ncLlmDone(id, 200, ""); }, 40); };
  over["NC.installed"] = function () { return "1"; };
  over["NC.brain"] = function () { return ""; };
  over["NC.clip"] = function () { return ""; };
  const engine = { v: 1, url: "http://127.0.0.1:8080/v1", name: "Chat-Main-8B", file: "/sdcard/m/main.gguf", ctx: 16384,
    helper: { url: "http://127.0.0.1:8081/v1", name: "Helper-4B", ctx: 8192, up: true }, judge: { url: "http://127.0.0.1:8082/v1", name: "Judge-4B", ctx: 8192, up: false } };
  const work = window.__work = {};
  const store = window.__store = {};
  const env = d => JSON.stringify({ seq: 1, at: 1, from: d.from, data: d.data });
  window.MeridianData = {
    available: () => S.coreOn ? "1" : "0",
    get: (ns, k) => ns === "port.prm.engine" ? env({ from: "chat", data: engine }) : ns === "port.tlm.work.nullcloud" && work[k] ? env({ from: "core", data: work[k] }) : (store[ns + "/" + k] || ""),
    put: (ns, k, v) => { store[ns + "/" + k] = v; return "ok"; }, list: () => "{}", watch: () => "ok", take: () => JSON.stringify({ ok: true })
  };
  const tell = () => window.__meridianData && window.__meridianData("port.tlm.work.nullcloud");
  window.MeridianWork = {
    available: () => S.coreOn ? "1" : "0", cancel: () => "ok",
    start: function (kind, id, json) {
      const j = JSON.parse(json); S.core.push(j);
      work[id] = { state: "running", text: "" };
      later(tell, 10);
      later(function () {
        if (!S.pick) work[id] = { state: "error", code: 0, text: "", err: "no-model: no model free for \"read\" (8080 busy, 8081 down, 8082 down, 8083 down): going on without one", route: { job: j.job, port: 0, tried: ["8080 busy", "8081 down", "8082 down", "8083 down"] } };
        else work[id] = { state: "done", code: 200, text: 'data: {"choices":[{"delta":{"content":"Core:' + S.pick + '"}}]}\n', route: { job: j.job, port: S.pick, tried: [S.pick + " up"] } };
        tell();
      }, 60);
      return "ok";
    }
  };
};

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(PHONE);
  await p.goto("file://" + path.join(ROOT, "out/assets/www_nullcloud/index.html")); await p.waitForTimeout(800);
  const W = ms => p.waitForTimeout(ms || 150);
  const toastText = () => p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
  const setup = (o) => p.evaluate(o => { Object.assign(__ph.servers, o.servers); __ph.coreOn = o.core !== false; __ph.pick = o.pick == null ? 8080 : o.pick; __ph.core = []; __ph.llm = []; cfg.mode = o.mode || "auto"; saveCfg(); state.route = null; state.output = ""; checkEngine(); }, o);
  const run = async () => {
    await p.evaluate(() => { go("read"); state.action = "summary"; render(); }); await W();
    await p.fill("#src", "https://example.org/solar");
    await p.click("#run"); await W(450);
    return p.evaluate(() => ({ out: state.output, core: __ph.core.slice(), direct: __ph.llm.slice(), route: state.route && state.route.port, running: state.running, meta: state.meta && state.meta.route }));
  };

  ok(await p.evaluate(() => cfg.mode === "auto"), "a new install starts in Auto");

  /* 1. with Core: a job, never a port; Core's choice is shown */
  await setup({ servers: { 8083: "free" }, pick: 8080 });
  let r = await run();
  ok(r.out === "Core:8080" && r.core.length === 1 && r.core[0].job === "read" && r.core[0].path === "/v1/chat/completions" && !r.core[0].url && r.core[0].stream === true, "a reading is job \"read\" through Core, even with NullCloud's own 8083 running", JSON.stringify(r));
  ok(!r.direct.length && /main model \(8080\)/.test(r.meta || ""), "nothing goes to a model directly, and the result names the model Core picked", r.meta);
  ok(!JSON.parse(r.core[0].body || "{}").lora, "a chain job carries no adapter list (the server is Core's choice)");

  await setup({ servers: { 8083: "off" }, pick: 8081 });
  r = await run();
  ok(r.out === "Core:8081" && /helper model \(8081\)/.test(r.meta || ""), "Core picked the helper: NullCloud shows it", JSON.stringify(r));

  await setup({ servers: { 8083: "free" }, pick: 8083 });
  r = await run();
  ok(r.out === "Core:8083" && /own model \(8083\)/.test(r.meta || ""), "Core picked NullCloud's own 8083 last: shown as NullCloud's own", JSON.stringify(r));

  /* 2. no model free: read without one, and a card of questions and answers goes to the learned cards (Core checks it) */
  await setup({ servers: { 8083: "off" }, pick: 0 });
  r = await run();
  const nm = await p.evaluate(() => { const L = window.MeridianLearn, c = L ? L.all().filter(x => x.from === "nullcloud:read")[0] : null; return { out: state.output, route: state.meta && state.meta.route, card: c ? { qa: (c.qa || []).length, src: c.sources, every: (c.qa || []).every(x => /\?$/.test(x.q) && c.context.indexOf(x.a) >= 0) } : null }; });
  ok(/^- /.test(nm.out) && /Solar panels turn light/.test(nm.out), "no model free: the page's key sentences, without a model", nm.out.slice(0, 160));
  ok(nm.card && nm.card.qa >= 3 && nm.card.qa <= 5 && nm.card.every && nm.card.src[0] === "https://example.org/solar", "a card of 3-5 questions and answers with its source, every answer in its excerpt", JSON.stringify(nm.card));
  ok(/without one/.test(nm.route || "") && /Meridian Core to check/.test(await toastText()), "NullCloud says it read without a model and sent the card to Core", (nm.route || "") + " | " + await toastText());

  /* 3. no Core: only NullCloud's own 8083, directly */
  await setup({ servers: { 8083: "free" }, core: false });
  r = await run();
  ok(r.out === "Direct." && /:8083\/v1\/chat\/completions$/.test(r.direct[0] || "") && !r.core.length, "no Core: NullCloud's own 8083, asked directly", JSON.stringify(r));

  await setup({ servers: { 8083: "off" }, core: false });
  r = await run();
  ok(!r.core.length && !r.direct.length && /No model is running/.test(await toastText()), "no Core and no own model: nothing is sent, and NullCloud says why", JSON.stringify(r) + " " + await toastText());

  /* 4. always standalone: only 8083, directly, even with Core */
  await setup({ servers: { 8083: "free" }, mode: "solo" });
  r = await run();
  ok(r.core.length === 1 && r.core[0].url === "http://127.0.0.1:8083/v1/chat/completions" && !r.core[0].job && !r.direct.length, "Always standalone: NullCloud's own 8083 only (through Core, which lets an app name only its own server)", JSON.stringify(r));

  /* the Model page lists Chat's servers from Chat's engine record (through Core), without probing them */
  await setup({ servers: { 8083: "off" }, pick: 8080 });
  await p.evaluate(() => go("tools")); await W();
  const page = await p.evaluate(() => document.getElementById("main").innerText);
  ok(/main model · 8080/.test(page) && /helper model · 8081/.test(page) && /loaded in Chat/.test(page) && /judge model · 8082/.test(page) && /not running/.test(page) && /Through Meridian Core/.test(page), "Model page: Chat's servers from its engine record, through Core", page.slice(0, 300).replace(/\n/g, " / "));
  ok(await p.evaluate(() => !!document.getElementById("enginego") && !!document.getElementById("chatreader")), "Model page keeps NullCloud's own model controls beside Chat's");

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
