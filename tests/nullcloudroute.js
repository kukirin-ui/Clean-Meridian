/* 2.6.58: where NullCloud's model calls go (docs/ports.json prm.engine, tlm.work gate; Core's ModelGate).
   1. Auto mode: Chat's first free server (8080 main, 8081 helper, 8082 judge), through Meridian Core, even when
      NullCloud's own 8083 runs.
   2. All of Chat's servers busy: the call still goes to Core (Core holds it and asks on the phone); NullCloud shows
      Core's gate ("waiting" -> "allowed") and the answer arrives when Core sends it.
   3. NullCloud's own 8083 only when Chat has no server running, or all are busy and there is no Core to ask.
   4. Busy, no Core, no own model: nothing is sent and NullCloud says why.
   5. Always standalone: Chat's servers are never used.
   Simulated phone: tests/bridges.js plus fake llama-servers and a fake Core.   node tests/nullcloudroute.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const PHONE = () => {
  /* servers: port -> "free" | "busy" | "off" | "loading"; 8083 is NullCloud's own */
  const S = window.__ph = { servers: { 8080: "free", 8081: "off", 8082: "off", 8083: "off" }, llm: [], core: [], ada: [], gate: null, coreOn: true };
  const later = (f, ms) => setTimeout(f, ms || 30);
  const over = window.__mf.over;
  over["NC.health"] = function (url) {
    const m = String(url).match(/:(\d+)\/(\w+)/); if (!m) return "0";
    const st = S.servers[m[1]] || "off";
    if (st === "off") return "0";
    if (m[2] === "health") return st === "loading" ? "503|{\"status\":\"loading model\"}" : "200|{\"status\":\"ok\"}";
    if (m[2] === "slots") return '200|[{"id":0,"is_processing":' + (st === "busy") + ',"params":{}}]';
    if (m[2] === "props") return '200|{"model_path":"/sdcard/m/srv-' + m[1] + '.gguf","default_generation_settings":{"n_ctx":' + (m[1] === "8083" ? 4096 : 16384) + '}}';
    return "200";
  };
  over["NC.fetch"] = function (id, url) { later(function () { window.ncFetched(id, { status: 200, url: url, html: "<html><head><title>Solar</title></head><body><article><p>" + "Solar panels turn light into power on small houses. ".repeat(6) + "</p></article></body></html>" }); }); };
  over["NC.llm"] = function (id, url, body) { S.llm.push(url); later(function () { window.ncTok(id, 'data: {"choices":[{"delta":{"content":"Direct."}}]}\n'); window.ncLlmDone(id, 200, ""); }, 40); };
  over["NC.installed"] = function () { return "1"; };
  over["NC.brain"] = function () { return ""; };
  over["NC.clip"] = function () { return ""; };
  /* Chat's engine on the prm.engine port, and Core's job entries on tlm.work.nullcloud */
  const engine = { v: 1, url: "http://127.0.0.1:8080/v1", name: "Chat-Main-8B", file: "/sdcard/m/main.gguf", ctx: 16384,
    helper: { url: "http://127.0.0.1:8081/v1", name: "Helper-4B", ctx: 8192, up: true }, judge: { url: "http://127.0.0.1:8082/v1", name: "Judge-4B", ctx: 8192, up: true } };
  const work = window.__work = {};
  const env = d => JSON.stringify({ seq: 1, at: 1, from: d.from, data: d.data });
  window.MeridianData = {
    available: () => S.coreOn ? "1" : "0",
    get: (ns, k) => ns === "port.prm.engine" ? env({ from: "chat", data: engine }) : ns === "port.tlm.work.nullcloud" && work[k] ? env({ from: "core", data: work[k] }) : "",
    put: () => "ok", list: () => "{}", watch: () => "ok", take: () => JSON.stringify({ ok: true })
  };
  const tell = () => window.__meridianData && window.__meridianData("port.tlm.work.nullcloud");
  window.MeridianWork = {
    available: () => S.coreOn ? "1" : "0", cancel: () => "ok",
    start: function (kind, id, json) {
      const j = JSON.parse(json);
      /* 3.0.00 the adapter list on Chat's server, read through Core before a model call (meridian-adapters.js): its own list */
      if (/\/lora-adapters$/.test(j.url)) { S.ada.push(j.url); work[id] = { state: "done", code: 200, text: '[{"id":0,"path":"/m/base.chat.lora.gguf","scale":0}]' }; later(tell, 5); return "ok"; }
      S.core.push(j.url);
      const port = (j.url.match(/:(\d+)\//) || [])[1];
      const held = port !== "8083" && S.servers[port] === "busy";
      work[id] = held ? { state: "running", text: "", gate: { port: Number(port), state: "waiting", role: "main model" } } : { state: "running", text: "" };
      later(tell, 10);
      const answer = function () { work[id] = { state: "done", code: 200, text: 'data: {"choices":[{"delta":{"content":"Core:' + port + '"}}]}\n' }; tell(); };
      if (held) S.gate = function () { work[id] = { state: "running", text: "", gate: { port: Number(port), state: "allowed", role: "main model" } }; tell(); later(answer, 60); };
      else later(answer, 60);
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
  const setup = (o) => p.evaluate(o => { Object.assign(__ph.servers, o.servers); __ph.coreOn = o.core !== false; __ph.core = []; __ph.ada = []; __ph.llm = []; __ph.gate = null; cfg.mode = o.mode || "auto"; saveCfg(); state.route = null; state.output = ""; checkEngine(); }, o);
  const run = async () => {
    await p.evaluate(() => { go("read"); state.action = "summary"; render(); }); await W();
    await p.fill("#src", "https://example.org/solar");
    await p.click("#run"); await W(450);
    return p.evaluate(() => ({ out: state.output, core: __ph.core.slice(), ada: __ph.ada.slice(), direct: __ph.llm.slice(), route: state.route && state.route.port, running: state.running, meta: state.meta && state.meta.route }));
  };

  ok(await p.evaluate(() => cfg.mode === "auto"), "a new install starts in Auto");

  /* 1. Chat's models first, even when NullCloud's own one runs */
  await setup({ servers: { 8080: "free", 8081: "off", 8082: "off", 8083: "free" } });
  let r = await run();
  ok(r.out === "Core:8080" && r.core.length === 1, "Chat's free model comes first, even with NullCloud's own 8083 running", JSON.stringify(r));
  ok(r.ada.length === 1 && /:8080\/lora-adapters$/.test(r.ada[0]), "the adapter list is read through Core, from the server that answers", JSON.stringify(r.ada));

  /* own 8083 only as the fallback */
  await setup({ servers: { 8080: "off", 8081: "off", 8082: "off", 8083: "free" } });
  r = await run();
  ok(r.out === "Core:8083" && /:8083\/v1\/chat\/completions$/.test(r.core[0] || ""), "Chat has no model running: NullCloud's own 8083, through Core", JSON.stringify(r));
  ok(/8083/.test(r.meta || ""), "the result says which model answered", r.meta);

  await setup({ servers: { 8080: "busy", 8081: "off", 8082: "off", 8083: "free" }, core: false });
  r = await run();
  ok(r.out === "Direct." && /:8083\//.test(r.direct[0] || ""), "Chat busy and no Core to ask: NullCloud's own 8083", JSON.stringify(r));

  /* Chat's free server, through Core */
  await setup({ servers: { 8080: "free", 8081: "off", 8082: "off", 8083: "off" } });
  r = await run();
  ok(r.out === "Core:8080" && /:8080\/v1\/chat\/completions$/.test(r.core[0] || ""), "no own model: Chat's free main model (8080) through Core", JSON.stringify(r));
  ok(/main model \(8080\)/.test(r.meta || ""), "the result names Chat's main model", r.meta);

  await setup({ servers: { 8080: "busy", 8081: "free", 8082: "free", 8083: "off" } });
  r = await run();
  ok(r.out === "Core:8081", "8080 busy: the first free one (helper, 8081)", JSON.stringify(r));

  await setup({ servers: { 8080: "loading", 8081: "off", 8082: "free", 8083: "off" } });
  r = await run();
  ok(r.out === "Core:8082", "8080 loading, 8081 off: judge (8082)", JSON.stringify(r));

  /* 3. all busy: Core holds the call and asks; NullCloud shows it, the answer comes after Allow */
  await setup({ servers: { 8080: "busy", 8081: "busy", 8082: "off", 8083: "free" } });
  r = await run();
  const held = await p.evaluate(() => ({ status: state.status, running: state.running }));
  ok(r.core.length === 1 && /:8080\//.test(r.core[0]) && held.running && /Allow now or Deny/.test(held.status), "all busy (own 8083 running too): the call waits in Core for Chat and NullCloud says Core asked on the phone", JSON.stringify(held));
  await p.evaluate(() => __ph.gate()); await W(400);
  ok(await p.evaluate(() => state.output === "Core:8080" && !state.running), "after Allow the answer arrives", await p.evaluate(() => state.output + " " + state.status));

  /* 4. busy and no Core: nothing is sent */
  await setup({ servers: { 8080: "busy", 8081: "off", 8082: "off", 8083: "off" }, core: false });
  r = await run();
  ok(!r.core.length && !r.direct.length && /Meridian Core is not installed/.test(await toastText()), "busy without Core: nothing is sent, and NullCloud says why", JSON.stringify(r) + " " + await toastText());

  /* without Core a free Chat server is used directly */
  await setup({ servers: { 8080: "free", 8081: "off", 8082: "off", 8083: "off" }, core: false });
  r = await run();
  ok(r.out === "Direct." && /:8080\//.test(r.direct[0] || ""), "without Core a free Chat model is used directly", JSON.stringify(r));

  /* 5. always standalone: never Chat's servers */
  await setup({ servers: { 8080: "free", 8081: "free", 8082: "free", 8083: "off" }, mode: "solo" });
  r = await run();
  ok(!r.core.length && !r.direct.length && /No model is running/.test(await toastText()), "Always standalone never uses Chat's servers", JSON.stringify(r));

  /* the Model page lists Chat's servers with their state */
  await setup({ servers: { 8080: "busy", 8081: "free", 8082: "off", 8083: "off" } });
  await p.evaluate(() => go("tools")); await W();
  const page = await p.evaluate(() => document.getElementById("main").innerText);
  ok(/main model · 8080/.test(page) && /busy/.test(page) && /helper model · 8081/.test(page) && /free/.test(page) && /Through Meridian Core/.test(page), "Model page: Chat's servers, free or busy, through Core", page.slice(0, 300).replace(/\n/g, " / "));
  ok(await p.evaluate(() => !!document.getElementById("enginego") && !!document.getElementById("chatreader")), "Model page keeps NullCloud's own model controls beside Chat's");

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
