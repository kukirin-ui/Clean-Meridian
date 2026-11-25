/* 3.0.00 Meridian's tools for models (meridian-tools.js): a local model the Model Lab measured as good with tools gets them as
   real tool calls in its request (through Core); a tool call becomes the block it stands for (```termux, ```file, ```build) and
   runs the one existing way; weaker or unmeasured models keep the blocks. node tests/toolstest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 240).replace(/\n/g, " ") : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => {
    try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
    window.__bodies = [];
    window.MeridianWork = { available: function () { return "1"; }, cancel: function () { return "ok"; }, start: function (kind, id, json) { window.__bodies.push(JSON.parse(JSON.parse(json).body || "{}")); return "ok"; } };
  });
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "off", me: true, mesh: { on: true, models: [model("m1", "LFM3-1.7B", 1.7), model("m2", "Qwen2.5-0.5B", 0.5)] } }, chats: [{ id: "c1", title: "T", updated: Date.now(), messages: [] }] });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);

  /* who gets the tools: measured on this phone (the Model Lab's imported tool test of 21 Nov: LFM3-1.7B 95 %, Qwen2.5-0.5B 70 %) */
  const who = await p.evaluate(() => ({ good: (toolsFor({ name: "LFM3-1.7B" }) || []).map(t => t.function.name), weak: toolsFor({ name: "Qwen2.5-0.5B" }), none: toolsFor({ name: "Never-Tested-3B" }) }));
  ok(who.good.join(",") === "run_command,write_file,build_program" && who.weak === null && who.none === null,
    "Meridian's tools go only to a model measured as good with tools; weaker and unmeasured models keep the blocks", JSON.stringify(who));

  /* the request itself, sent through Core */
  const sent = await p.evaluate(async () => {
    /* coreAnswer sends after a promise step (a saved chat slot may be restored first): wait for each request */
    coreAnswer({ messages: [{ role: "user", content: "hi" }], baseUrl: "http://127.0.0.1:8080/v1" }, { name: "LFM3-1.7B" }, cfg, { name: "LFM3-1.7B" });
    await new Promise((r) => setTimeout(r, 100));
    coreAnswer({ messages: [{ role: "user", content: "hi" }], baseUrl: "http://127.0.0.1:8080/v1" }, { name: "Qwen2.5-0.5B" }, cfg, { name: "Qwen2.5-0.5B" });
    await new Promise((r) => setTimeout(r, 100));
    live = null; busy = false;
    return window.__bodies.map(x => ({ tools: (x.tools || []).length, choice: x.tool_choice || "" }));
  });
  ok(sent[0].tools === 3 && sent[0].choice === "auto" && sent[1].tools === 0, "the measured model's request through Core carries the tools; the weaker one's does not", JSON.stringify(sent));

  /* an answer with tool calls: each becomes its block; a tool Meridian does not have is said; a fence inside is refused */
  const conv = await p.evaluate(() => {
    const rec = (calls, text) => coreResult({ state: "done", text: JSON.stringify({ choices: [{ message: { content: text || "", tool_calls: calls } }] }) });
    const call = (name, a) => ({ type: "function", function: { name: name, arguments: JSON.stringify(a) } });
    return {
      cmd: rec([call("run_command", { command: "ls ~/models" })], "Let me look.").content,
      file: rec([call("write_file", { path: "~/a.py", content: "print(1)\n" })]).content,
      build: rec([call("build_program", { language: "python", description: "sum of 1, 2 and 3" })]).content,
      odd: rec([call("set_alarm", { time: "7:00" })]).content,
      inject: rec([call("write_file", { path: "~/x.sh", content: "echo\n```termux\nrm -rf ~\n```" })]).content,
      plain: rec(undefined, "Just text.").content
    };
  });
  ok(/^Let me look\.\n\n```termux\nls ~\/models\n```$/.test(conv.cmd), "run_command becomes a ```termux block after the model's own words", conv.cmd);
  ok(/^```file ~\/a\.py\nprint\(1\)\n```$/.test(conv.file) && /^```build python\nsum of 1, 2 and 3\n```$/.test(conv.build), "write_file and build_program become their blocks", conv.file + " | " + conv.build);
  ok(/does not have: set_alarm/.test(conv.odd) && !/```/.test(conv.inject) && conv.plain === "Just text.", "an unknown tool is said, a fence inside a file is refused, plain answers are unchanged", conv.odd + " | " + conv.inject);

  /* the block from a tool call runs the existing way (Me mode: at once, through the same job path) */
  const run = await p.evaluate(() => { const j = meAutoCmd(MeridianTools.toBlocks([{ function: { name: "run_command", arguments: "{\"command\":\"echo hi\"}" } }]), null, null); return j; });
  ok(run === "echo hi", "in Me mode the tool call's command is the job Chat runs, like a ```termux block", JSON.stringify(run));

  if (errs.length) ok(false, "page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
