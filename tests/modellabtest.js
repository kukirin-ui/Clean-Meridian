/* 3.0.00: Chat's Model Lab (apps/chat/web/model-lab.js) in a bare window (node vm); Core's work service is a stand-in model.
   1. The checks: right tool + exact arguments, the instruction rules, strict JSON, and llama-server's stream with timings.
   2. The tool test end to end: a stand-in that is right with 10 tools and picks a distractor for 4 prompts with 40 gives
      100% → 80%, seconds per call and the answer's length, and Core hears the result.
   3. The imported results from the 10 / 40 tool runs show up, and a Hugging Face file of the same model gets its badge.
   node tests/modellabtest.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const recs = {}, outcomes = [];
const el = () => ({ outerHTML: "", querySelectorAll: () => [], setAttribute() {}, appendChild() {} });
const w = {
  document: { getElementById: () => null, createElement: el, head: el(), querySelectorAll: () => [] },
  MeridianMind: { outcome: (o) => outcomes.push(o) },
  MeridianBus: { read: (port, id) => (recs[id] ? { data: recs[id] } : null) },
  MeridianWork: {
    start: (kind, id, json) => {
      const o = JSON.parse(json), body = JSON.parse(o.body);
      const user = body.messages.filter((m) => m.role === "user").pop().content;
      const cases = w.ModelLab.cases.tools, tc = cases.find((c) => c[0] === user);
      const many = body.tools && body.tools.length === 40, idx = cases.indexOf(tc);
      /* wrong only with 40 tools, on the first 4 prompts: it picks a distractor */
      const call = many && idx < 4 ? { name: "search_files", arguments: JSON.stringify({ query: "x" }) } : { name: tc[1], arguments: JSON.stringify(tc[2]) };
      recs[id] = { state: "done", code: 200, ms: many ? 5300 : 4300, text: JSON.stringify({ choices: [{ message: { content: "", tool_calls: [{ function: call }] } }], usage: { completion_tokens: 70 } }) };
      return "ok";
    }, cancel() {}
  },
  meshModels: () => [{ id: "m1", name: "LFM3-1.7B-Q4_K_M" }],
  meshLoad: () => Promise.resolve({ ok: true }),
  saveX() {}, setTimeout, clearTimeout, setInterval, clearInterval, Promise, JSON, Math, Date, Object, Array, String, Number, RegExp, console, btoa, unescape, encodeURIComponent
};
w.window = w;
const ctx = vm.createContext(w);
vm.runInContext("var X = { mesh: { loaded: 'm1' } };", ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "apps/chat/web/model-lab.js"), "utf8"), ctx, { filename: "model-lab.js" });
const L = w.ModelLab;

/* 1 */
ok(L.scoreTool({ name: "set_brightness", args: { level: "40" } }, ["", "set_brightness", { level: 40 }]), "a number given as text is the same number");
ok(!L.scoreTool({ name: "set_brightness", args: { level: 40, extra: 1 } }, ["", "set_brightness", { level: 40 }]), "an extra argument fails");
ok(!L.scoreTool({ name: "web_search", args: { query: "llama.cpp" } }, ["", "web_search", { query: "llama.cpp vulkan" }]), "inexact arguments fail");
ok(L.checkFollow("- a\n- b\n- c", "bullets3") && !L.checkFollow("- a\n- b", "bullets3"), "exactly three bullets");
ok(L.checkFollow("RED, GREEN, BLUE", "caps") && !L.checkFollow("Red", "caps"), "all capitals");
ok(L.checkFollow("51", "n51") && !L.checkFollow("It is 51", "n51"), "a number only");
ok(L.checkJson('```json\n{"name":"Ana","age":31}\n```', { name: "Ana", age: 31 }) && !L.checkJson('{"name":"Ana","age":"31"}', { name: "Ana", age: 31 }), "JSON values, with types");
const s = L.sse('data: {"content":"Hi"}\n\ndata: {"content":" there"}\n\ndata: {"content":"","stop":true,"timings":{"prompt_per_second":734,"predicted_per_second":109.2}}\n');
ok(s.tokens === 2 && s.text === "Hi there" && s.timings.predicted_per_second === 109.2, "the stream: tokens, text and llama.cpp's own timings");

/* 3 (before the run replaces nothing: the imported model has another name) */
ok(/tools 95%→95%/.test(L.badge("LiquidAI/LFM3-1.7B-GGUF")), "a Hugging Face repo of a measured model gets its badge", L.badge("LiquidAI/LFM3-1.7B-GGUF"));
ok(L.badge("some/unknown-7B-GGUF") === "", "an unknown model has none");

/* 2 */
vm.runInContext("X.lab.tab = 'tests';", ctx);
const startBtn = { getAttribute: () => "tools", set onclick(f) { this.f = f; } };
w.document.getElementById = (id) => (id === "mlab" ? { outerHTML: "", querySelectorAll: (q) => (q === "[data-mlab-run]" ? [startBtn] : []) } : null);
L.wire();
startBtn.f();
(function wait(n) {
  const r = vm.runInContext("X.lab.results['LFM3-1.7B-Q4_K_M']", ctx);
  if ((!r || !r.tools) && n < 200) return setTimeout(() => wait(n + 1), 50);
  ok(r && r.tools && r.tools.s10 === 100 && r.tools.s40 === 80, "10 tools → 40 tools: 100% → 80%", r && JSON.stringify(r.tools));
  ok(r && r.tools.sec10 === 4.3 && r.tools.sec40 === 5.3 && r.tools.out === 70, "seconds per call and answer tokens are kept");
  ok(outcomes.some((o) => o.learner === "chat" && o.action === "model:tools" && Math.abs(o.reward - 0.8) < 1e-9), "Core hears it (learner chat, model:tools)");
  console.log(fails ? fails + " failed" : "all ok");
  process.exit(fails ? 1 : 0);
})(0);
