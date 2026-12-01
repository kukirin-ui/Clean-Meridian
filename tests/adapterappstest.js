/* Adapters and the Translator in the other apps (3.0.00). Two checks, Core faked at its JS edge (MeridianWork.start,
   MeridianBus.read) and Chat's server faked behind it (GET /lora-adapters, POST /chat/completions):
   1. Parallel: MeridianCodegen.askJob asks the server's adapter list with a GET (empty body, job "fix", path
      /lora-adapters: Core picks the server) and its request names the
      fixer adapter at scale 1, the other at 0.
   2. NullCloud: a Croatian question goes to the model in English as job "read" (3.0.30: Core picks the server, so the
      request carries no adapter list), and the answer comes back in Croatian (Translator faked).
   node tests/adapterappstest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 220).replace(/\n/g, " ") : "")); if (!c) fails++; };
const LIST = JSON.stringify([{ id: 0, path: "/m/Qwen3.5-2B.fixer-shell.lora.gguf", scale: 0 }, { id: 1, path: "/m/Qwen3.5-2B.chat.lora.gguf", scale: 0 }]);

function fakeCore(a) {
  const list = a.list, topic = a.topic;
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
  const T = window.__t = { specs: [], recs: {}, subs: [] };
  window.MeridianWork = { available: function () { return "1"; }, cancel: function () { } };
  if (topic === "tlm.work.parallel") window.MeridianData = Object.assign(window.MeridianData || {}, { available: function () { return "1"; } });
  window.MeridianWork.start = function (kind, id, spec) {
    const s = JSON.parse(spec); T.specs.push(s);
    const get = s.body === "";
    let text = get ? list : JSON.stringify({ choices: [{ message: { content: "Answer in English." } }] });
    if (!get && s.stream) text = 'data: {"choices":[{"delta":{"content":"Answer in English."}}]}\n\ndata: [DONE]\n';
    setTimeout(function () { T.recs[id] = { state: "done", code: 200, text: text }; T.subs.forEach(function (f) { try { f(); } catch (e) { } }); }, 50);
    return "ok";
  };
  const hook = function () {
    if (!window.MeridianBus) { setTimeout(hook, 20); return; }
    const read0 = window.MeridianBus.read;
    const sub0 = window.MeridianBus.subscribe;
    window.MeridianBus.subscribe = function (t, f) { if (t === topic) { T.subs.push(f); return function () { }; } return sub0.apply(this, arguments); };
    window.MeridianBus.read = function (t, id) { if (t === topic) return T.recs[id] ? { data: T.recs[id] } : { data: { state: "running" } }; return read0.apply(this, arguments); };
  };
  hook();
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));

  /* 1. Parallel */
  let p = await b.newPage();
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakeCore, { list: LIST, topic: "tlm.work.parallel" });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await p.waitForTimeout(1200);
  const r1 = await p.evaluate(() => Promise.race([new Promise(function (r) { setTimeout(function () { r({ timeout: true, specs: __t.specs }); }, 15000); }), MeridianCodegen.askJob("fix", "Qwen", [{ role: "user", content: "fix it" }], {}).then(function (r) {
    const post = __t.specs.find(function (s) { return s.body; });
    return { ok: r.ok, err: r.err, n: __t.specs.map(function (s) { return (s.body ? "POST " : "GET ") + (s.job ? s.job + " " + s.path : s.url); }).join(" ; "), get: __t.specs.some(function (s) { return s.body === "" && s.job === "fix" && s.path === "/lora-adapters" && !s.url; }), lora: post ? JSON.parse(post.body).lora : null };
  })]));
  ok(r1.get && JSON.stringify(r1.lora) === '[{"id":0,"scale":1},{"id":1,"scale":0}]', "Parallel: GET /lora-adapters, then the request names the fixer adapter", JSON.stringify(r1));
  await p.close();

  /* 2. NullCloud */
  p = await b.newPage();
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakeCore, { list: LIST, topic: "tlm.work.nullcloud" });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_nullcloud/index.html")); await p.waitForTimeout(1200);
  const r2 = await p.evaluate(() => {
    window.MeridianLang = { ready: function () { return true; },
      forModel: function (t) { return Promise.resolve({ ok: true, from: "hr", text: "EN(" + t + ")" }); },
      forOwner: function (t, f) { return Promise.resolve({ ok: true, text: "HR(" + t + ")" }); } };
    window.coreReady = function () { return true; };
    state.route = { via: "core", job: "read" };   /* 3.0.30: NullCloud sends a job; Core picks the server */
    return Promise.race([new Promise(function (r) { setTimeout(function () { r({ timeout: true, specs: __t.specs }); }, 15000); }), llmStream([{ role: "system", content: "rules" }, { role: "user", content: "Kako ugasiti telefon?" }], 200, function () { }).then(function (r) {
      const post = __t.specs.find(function (s) { return s.body; }), body = post ? JSON.parse(post.body) : {};
      return { text: r.text, sent: (body.messages || [])[1] && body.messages[1].content, lora: body.lora || null, job: post && post.job };
    })]);
  });
  ok(r2.sent === "EN(Kako ugasiti telefon?)" && r2.text === "HR(Answer in English.)" && r2.job === "read" && r2.lora === null,
    "NullCloud: the question goes in English as job \"read\" (Core picks the server, so no adapter list), the answer comes back in Croatian", JSON.stringify(r2));

  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
