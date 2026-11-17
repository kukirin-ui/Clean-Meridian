/* Meridian Codegen: Code on request for Parallel (window.MeridianCodegen, see /home gen-contract "Code on request").
   The model writes a program and its tests; MeridianSandbox runs the tests; a failure goes to Diagnose
   (MeridianDiag.fixCase) and the fix is run again, at most 5 rounds. Code is called working only when the Sandbox ran
   its tests with exit 0; otherwise the last attempt comes back with its failures listed.

   The model is Chat's, reached through Meridian Core like Chat and NullCloud do it: the engine's address from the
   prm.engine port (Chat owns it), the request sent by Core's work service (MeridianWork "http"), the answer read from
   the tlm.work.parallel port. Online: the API platform saved in Parallel (APIs page), sent the same way through Core.

   Size: up to 1000 lines in one go. Above that (or when the local model's context is too small for one go) the model
   first lists the parts (one module/file each), then writes one part at a time; each part is tested in the Sandbox
   (with the parts before it) before the next is written. Up to 5000 lines in total.
   Tests are the specification: a fix may change program files, never the test files written in round 1.
   Each part (one go: the whole program) gets one focused skill card from the ICM router (meridian-router.js, kind "code")
   as a strict contract; report.contracts and the library cards' tools ("card:<id>": version) record which version. */
(function () {
  "use strict";
  if (window.MeridianCodegen) return;
  var W = window;
  var MAX_ROUNDS = 5, ONE_GO = 1000, MAX_LINES = 5000, TOK_PER_LINE = 10;
  var SPEED_KEY = "pm-codegen-tps";

  /* ---------- per-language layout: fixed names, so the Sandbox commands never come from the model ---------- */
  var L = {
    python: { ext: "py", main: "main.py", test: "test_main.py", isTest: /(^|\/)test_[\w-]*\.py$/, build: "", cmd: "for t in test_*.py; do python3 \"$t\" || exit 1; done",
      rule: "main.py ends with if __name__ == \"__main__\": main(). Other modules are imported by main.py. test_main.py imports the program and checks it with plain assert statements; it prints OK at the end." },
    javascript: { ext: "js", main: "main.js", test: "test.js", isTest: /(^|\/)test\.js$/, build: "", cmd: "node test.js",
      rule: "CommonJS. main.js exports its functions (module.exports) and runs main() only when require.main === module. test.js uses require('assert') and prints OK at the end." },
    typescript: { ext: "ts", main: "main.ts", test: "test.ts", isTest: /(^|\/)test\.ts$/, build: "tsc --strict --target es2020 --module commonjs --outDir out *.ts", cmd: "node out/test.js",
      rule: "main.ts exports its functions and runs main() only when require.main === module (declare const require: any; declare const module: any). test.ts imports from ./main, checks with if/throw and prints OK at the end. No npm packages." },
    c: { ext: "c", main: "main.c", test: "test.c", isTest: /(^|\/)test\.c$/, build: "cc -std=c11 -O0 -Wall -DTESTING -o test_bin *.c -lm", cmd: "./test_bin",
      rule: "Every .c file is compiled together with -DTESTING. main() of the program is inside #ifndef TESTING. test.c has its own main() inside #ifdef TESTING, declares (or includes a .h for) the functions it checks, and returns 1 on a failed check. It prints OK at the end." },
    cpp: { ext: "cpp", main: "main.cpp", test: "test.cpp", isTest: /(^|\/)test\.cpp$/, build: "c++ -std=c++17 -O0 -Wall -DTESTING -o test_bin *.cpp", cmd: "./test_bin",
      rule: "Every .cpp file is compiled together with -DTESTING. main() of the program is inside #ifndef TESTING. test.cpp has its own main() inside #ifdef TESTING, declares (or includes a .h for) what it checks, and returns 1 on a failed check. It prints OK at the end." },
    go: { ext: "go", main: "main.go", test: "main_test.go", isTest: /_test\.go$/, build: "", cmd: "go test ./...",
      rule: "One package main in the folder (go.mod is added for you: module app). Tests in main_test.go use the testing package." },
    rust: { ext: "rs", main: "src/main.rs", test: "tests/test.rs", isTest: /^tests\//, build: "", cmd: "cargo test --offline -q",
      rule: "Cargo.toml is added for you (package app, no dependencies). The logic is in src/lib.rs (and modules it declares); src/main.rs calls it. tests/test.rs uses app::... and #[test] functions." },
    lua: { ext: "lua", main: "main.lua", test: "test.lua", isTest: /(^|\/)test\.lua$/, build: "", cmd: "L=$(command -v lua5.4 || command -v lua || command -v lua5.3); \"$L\" test.lua",
      rule: "main.lua returns a module table and runs main only when it is the script started (if not pcall(debug.getlocal, 4, 1) then main() end). test.lua loads it with dofile(\"main.lua\"), checks with assert and prints OK at the end." },
    ruby: { ext: "rb", main: "main.rb", test: "test.rb", isTest: /(^|\/)test\.rb$/, build: "", cmd: "ruby test.rb",
      rule: "main.rb runs main only when __FILE__ == $0. test.rb uses require_relative \"main\" and minitest/autorun." },
    bash: { ext: "sh", main: "main.sh", test: "test.sh", isTest: /(^|\/)test\.sh$/, build: "", cmd: "bash test.sh",
      rule: "main.sh defines functions and runs main only when [[ \"${BASH_SOURCE[0]}\" == \"$0\" ]]. test.sh sources main.sh, checks results and exits 1 on a failed check; it prints OK at the end." }
  };
  var EXTRA_FILES = {   /* files the layout needs that the model does not write */
    go: [{ path: "go.mod", text: "module app\n\ngo 1.21\n" }],
    rust: [{ path: "Cargo.toml", text: "[package]\nname = \"app\"\nversion = \"0.1.0\"\nedition = \"2021\"\n\n[dependencies]\n" }]
  };
  function timeoutFor(lang) { return /^(rust|go|cpp|typescript)$/.test(lang) ? 300 : 120; }

  /* ---------- premium: the gates from the contract when Core's switch is off ---------- */
  function premium() { try { return W.MeridianPremium ? W.MeridianPremium.on() : true; } catch (e) { return true; } }
  function capLines(n) { n = Math.max(1, Math.min(MAX_LINES, Number(n) || 250)); return premium() ? n : Math.min(n, 100); }   /* from 1 line: a real bug is often 1-3 lines */

  /* ---------- the model ---------- */
  function engine() {   /* Chat's engine (prm.engine): { url, name, ctx, tune } or null */
    try { var e = W.MeridianBus && MeridianBus.read("prm.engine"); if (e && e.data && e.data.url) return e.data; } catch (x) { }
    return null;
  }
  function platform() {   /* the API platform saved in Parallel: { base, model, key } or null */
    var a = null;
    try { if (typeof W.apiSecret === "function" && W.apiSecret()) a = { base: W.apiBase(), model: W.apiModel(), key: W.apiSecret() }; } catch (e) { a = null; }
    if (!a) { try { var p = JSON.parse(W.MeridianPhone && MeridianPhone.loadPlatforms ? MeridianPhone.loadPlatforms() || "{}" : "{}"); if (p && p.active && p.active.key) a = { base: String(p.active.base || "").replace(/\/+$/, ""), model: p.active.model || "", key: p.active.key }; } catch (e) { a = null; } }
    return a && /^https:\/\//.test(a.base) ? a : null;
  }
  function core() { try { return !!(W.MeridianWork && W.MeridianBus && String(MeridianWork.available()) === "1"); } catch (e) { return false; } }
  function sources() {
    var e = engine(), p = platform();
    return { core: core(), local: e ? { name: e.name || "Chat's model", url: e.url, ctx: Number(e.ctx) || 8192 } : null, online: p ? { name: p.model || "online model", base: p.base } : null };
  }

  var live = {};   /* job id -> true while Core works on it, for cancel() */
  var stopped = false;
  function rec(id) { try { var e = MeridianBus.read("tlm.work.parallel", id); return e ? e.data : null; } catch (x) { return null; } }
  /* one request through Core's work service; resolves { ok, text, code, err, ms } */
  function coreHttp(url, body, headers) {
    return new Promise(function (resolve) {
      if (!core()) { resolve({ ok: false, err: "Meridian Core is needed to reach the model (install or open Core)." }); return; }
      var id = "cg" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), done = false, unsub = null, tick = 0;
      function check() {
        if (done) return; var r = rec(id); if (!r || r.state === "running") return;
        done = true; delete live[id]; clearInterval(tick); if (unsub) { try { unsub(); } catch (e) { } }
        resolve({ ok: r.state === "done" && !(r.code >= 400), text: String(r.text || ""), code: r.code || 0, err: r.state === "cancelled" ? "Stopped." : String(r.err || (r.code >= 400 ? "HTTP " + r.code : "")), ms: r.ms || 0 });
      }
      var spec = { url: url, body: JSON.stringify(body) }; if (headers) spec.headers = JSON.stringify(headers);
      if (String(MeridianWork.start("http", id, JSON.stringify(spec))) !== "ok") { resolve({ ok: false, err: "Meridian Core did not take the request." }); return; }
      live[id] = true;
      try { unsub = MeridianBus.subscribe("tlm.work.parallel", check); } catch (e) { }
      tick = setInterval(check, 1500);   /* change notices can be missed while the WebView sleeps */
    });
  }
  /* ask(messages, { via: "local"|"online", maxTokens }) -> { ok, text, err, tps, model } */
  function ask(messages, o) {
    o = o || {};
    if (o.via === "online") {
      var p = platform(); if (!p) return Promise.resolve({ ok: false, err: "No API platform is saved (APIs page)." });
      var anth = /api\.anthropic\.com/.test(p.base), model = p.model || (anth ? "" : "openai/gpt-oss-120b");
      var sys = messages.filter(function (m) { return m.role === "system"; }).map(function (m) { return m.content; }).join("\n");
      var body = anth ? { model: model, max_tokens: o.maxTokens || 4096, system: sys, messages: messages.filter(function (m) { return m.role !== "system"; }) }
        : { model: model, messages: messages, temperature: 0.2, max_tokens: o.maxTokens || 4096 };
      var hdr = anth ? { "x-api-key": p.key, "anthropic-version": "2023-06-01", "Content-Type": "application/json" } : { Authorization: "Bearer " + p.key, "Content-Type": "application/json" };
      return coreHttp(p.base + (anth ? "/messages" : "/chat/completions"), body, hdr).then(function (r) { return parse(r, model, anth); });
    }
    var e = engine(); if (!e) return Promise.resolve({ ok: false, err: "Chat's model is not shared yet: open Chat and load a model." });
    var url = String(e.url).replace(/\/+$/, ""); if (!/\/v1$/.test(url)) url += "/v1";
    var b = { model: e.name || "local", messages: messages, stream: false, temperature: 0.2, max_tokens: o.maxTokens || 2048, cache_prompt: true, chat_template_kwargs: { enable_thinking: false } };
    return coreHttp(url + "/chat/completions", b).then(function (r) { var a = parse(r, e.name || "Chat's model", false); if (a.tps) remember(a.tps, a.model); return a; });
  }
  function parse(r, model, anth) {
    if (!r.ok) return { ok: false, err: r.err || "The model did not answer.", model: model };
    try {
      var j = JSON.parse(r.text || "{}"), text = anth ? ((j.content || [])[0] || {}).text : (((j.choices || [])[0] || {}).message || {}).content;
      var tps = j.timings && j.timings.predicted_per_second ? Number(j.timings.predicted_per_second) : 0;
      if (!tps && j.usage && j.usage.completion_tokens && r.ms > 0) tps = j.usage.completion_tokens / (r.ms / 1000);
      text = String(text || "").replace(/<think>[\s\S]*?(<\/think>|$)/g, "");
      return text.trim() ? { ok: true, text: text, tps: tps, model: model } : { ok: false, err: "The model's answer was empty.", model: model };
    } catch (e) { return { ok: false, err: "The answer was not readable.", model: model }; }
  }
  function remember(tps, model) { try { localStorage.setItem(SPEED_KEY, JSON.stringify({ tps: Math.round(tps * 10) / 10, model: model, at: Date.now() })); } catch (e) { } }

  /* ---------- speed and the time estimate for a local model ---------- */
  /* tok/s from: Chat's speed test if Chat shares it in prm.engine, then the last Code run with the same model, then a short
     test request now. Each answer says where its number came from. */
  function speed() {
    var e = engine(); if (!e) return Promise.resolve({ tps: 0, source: "" });
    var t = e.tune || {}, n = Number(t.tg || e.tg || (e.bench && e.bench.tg)) || 0;
    if (n > 0) return Promise.resolve({ tps: n, source: "Chat's speed test" });
    try { var s = JSON.parse(localStorage.getItem(SPEED_KEY) || "null"); if (s && s.tps > 0 && s.model === (e.name || "Chat's model")) return Promise.resolve({ tps: s.tps, source: "measured on an earlier Code run" }); } catch (x) { }
    return ask([{ role: "user", content: "Write the numbers 1 to 60 separated by spaces." }], { via: "local", maxTokens: 96 })
      .then(function (a) { return a.ok && a.tps ? { tps: a.tps, source: "a short test just now" } : { tps: 0, source: "", err: a.err }; });
  }
  function testLines(lines) { return Math.max(30, Math.round(lines * 0.3)); }
  /* estimate(lines) -> { tokens, tps, seconds, source } (seconds 0 when the speed is unknown) */
  function estimate(lines) {
    lines = capLines(lines);
    var tokens = (lines + testLines(lines)) * TOK_PER_LINE;
    return speed().then(function (s) { return { lines: lines, tokens: tokens, tps: s.tps, seconds: s.tps ? Math.round(tokens / s.tps) : 0, source: s.source, err: s.err || "" }; });
  }

  /* ---------- reading the model's files ---------- */
  function safePath(p) { return /^[\w][\w.\/-]{0,120}$/.test(p) && p.split("/").indexOf("..") < 0; }
  function filesOf(text) {
    var out = [], re = /^#{2,4}\s*FILE:\s*`?([^\s`]+)`?\s*\n+```[^\n]*\n([\s\S]*?)\n```/gm, m;
    while ((m = re.exec(String(text)))) if (safePath(m[1])) out.push({ path: m[1], text: m[2] + "\n" });
    return out;
  }
  function merge(base, add) {   /* add replaces files with the same path */
    var map = {}, order = [];
    base.concat(add).forEach(function (f) { if (!(f.path in map)) order.push(f.path); map[f.path] = f.text; });
    return order.map(function (p) { return { path: p, text: map[p] }; });
  }
  function lineCount(files) { return files.reduce(function (n, f) { return n + String(f.text).split("\n").length - 1; }, 0); }
  function tail(s, n) { s = String(s || ""); return s.length > n ? "…" + s.slice(-n) : s; }

  /* ---------- prompts ---------- */
  function sysPrompt(lang) {
    var c = L[lang];
    return "You write complete, working " + lang + " programs and their tests for Termux on Android (no root, no network, no input from the user).\n"
      + "Programs are deterministic: no clock, no randomness without a fixed seed, no network, no reading stdin.\n"
      + "Layout: " + c.rule + "\nThe test command is: " + (c.build ? c.build + " && " : "") + c.cmd + "\n"
      + "Write every file in full, each as:\n### FILE: <path>\n```" + lang + "\n<the whole file>\n```\nNo text between files except a one-line note at the end.";
  }
  function writePrompt(prompt, lang, lines) {
    var c = L[lang];
    /* small sizes are a ceiling, not a target ("about 5 lines" invites padding); the layout's guard lines cannot fit in 1 */
    var size = lines < 100 ? "with its own code in at most " + lines + (lines === 1 ? " line" : " lines") + " (the layout lines asked for below do not count)" : "in about " + lines + " lines (" + c.main + " plus modules if useful)";
    return "Task: " + prompt + "\n\nWrite the program " + size + " and the tests in " + c.test
      + " (about " + testLines(lines) + " lines) that check its real behaviour.";
  }
  function planPrompt(prompt, lang, lines, partLines) {
    return "Task: " + prompt + "\n\nThe program will be about " + lines + " lines of " + lang + ", too big to write in one go. Split it into parts of at most "
      + partLines + " lines, one file (module) each, the entry file (" + L[lang].main + ") last. Reply with one line per part and nothing else:\n"
      + "PART <path> | <lines> | <what it does and the functions/types it offers to the other parts>";
  }
  function partPrompt(prompt, lang, part, plan, sigs, k) {
    var c = L[lang], test = k === plan.length - 1 ? c.test : testName(lang, part.path, k);
    return "Task of the whole program: " + prompt + "\n\nParts (in order):\n" + plan.map(function (p, i) { return (i + 1) + ". " + p.path + " (" + p.lines + " lines): " + p.what; }).join("\n")
      + (sigs ? "\n\nWhat the parts already written offer (they are written and tested; do not rewrite them):\n" + sigs : "")
      + "\n\nNow write part " + (k + 1) + ": " + part.path + " (about " + part.lines + " lines), and its tests in " + test + ". Write only these two files.";
  }
  /* tests of a part that is not the last: next to the main test file, named so the language's test rule finds them */
  function testName(lang, path, k) {
    var base = path.replace(/^.*\//, "").replace(/\.\w+$/, "");
    if (lang === "python") return "test_" + base + ".py";
    if (lang === "go") return base + "_test.go";
    if (lang === "rust") return "tests/" + base + ".rs";
    return L[lang].test;   /* one test file per language: each part's tests replace the last part's, the earlier parts stay tested by the final run */
  }
  function sigsOf(files, lang) {   /* the lines that declare what a file offers, so a part's prompt stays small */
    var rx = { python: /^(def |class |[A-Z_]+ =)/, javascript: /^(function |class |module\.exports|exports\.|const [A-Z_]+ =)/, typescript: /^(export |function |class |interface |type )/,
      c: /^[\w][\w\s\*]*\([^;{]*\)\s*\{?\s*$|^(typedef|struct|#define)/, cpp: /^[\w][\w\s\*:<>,&]*\([^;{]*\)\s*(const)?\s*\{?\s*$|^(class|struct|typedef|using|#define|namespace)/,
      go: /^(func |type |var |const )/, rust: /^(pub |mod |use )/, lua: /^(local function |function |M\.[\w]+ =)/, ruby: /^\s*(def |class |module )/, bash: /^[\w-]+\s*\(\)\s*\{?/ }[lang];
    return files.filter(function (f) { return !L[lang].isTest.test(f.path); }).map(function (f) {
      return "-- " + f.path + "\n" + String(f.text).split("\n").filter(function (l) { return rx && rx.test(l); }).slice(0, 60).join("\n");
    }).join("\n");
  }
  function planOf(text, lang, total) {
    var parts = [];
    String(text).split("\n").forEach(function (l) {
      var m = l.match(/^\s*PART\s+`?([^\s`|]+)`?\s*\|\s*(\d+)\s*\|\s*(.+)$/); if (!m || !safePath(m[1]) || L[lang].isTest.test(m[1])) return;
      parts.push({ path: m[1], lines: Math.max(20, Math.min(ONE_GO, Number(m[2]))), what: m[3].trim().slice(0, 300) });
    });
    if (!parts.length) return [];
    var main = parts.filter(function (p) { return p.path === L[lang].main; });   /* the entry file goes last, as asked */
    parts = parts.filter(function (p) { return p.path !== L[lang].main; }).concat(main);
    var sum = parts.reduce(function (n, p) { return n + p.lines; }, 0);
    if (sum > total) parts.forEach(function (p) { p.lines = Math.max(20, Math.floor(p.lines * total / sum)); });
    return parts.slice(0, 12);
  }

  /* ---------- the Sandbox and Diagnose ---------- */
  function sandboxRun(lang, files) {
    var S = W.MeridianSandbox; if (!S || !S.run) return Promise.resolve({ ok: false, exit: -1, out: "", err: "The Sandbox module (meridian-sandbox.js) is missing.", ms: 0, phase: "build", missing: true });
    var c = L[lang];
    return Promise.resolve(S.run({ lang: lang, files: merge(EXTRA_FILES[lang] || [], files), build: c.build, cmd: c.cmd, timeoutS: timeoutFor(lang), buildTimeoutS: timeoutFor(lang) * 2, memMB: 1024 }))
      .then(function (r) { r = r || {}; r.ok = !!r.ok && Number(r.exit) === 0 && !r.timedOut; return r; }, function (e) { return { ok: false, exit: -1, err: String(e && e.message || e), ms: 0, phase: "run" }; });
  }
  function errText(r) { return (r.timedOut ? "Timed out after " + Math.round((r.ms || 0) / 1000) + " s.\n" : "") + tail(String(r.err || "") + (r.out ? "\n" + r.out : ""), 4000); }
  /* Diagnose fixes a failure; only program files are taken from its answer (the tests are the specification) */
  function fix(lang, files, r, via, prompt) {
    var D = W.MeridianDiag, c = L[lang];
    var cs = { id: "code-" + Date.now().toString(36), lang: lang, size: lineCount(files), files: files.map(function (f) { return { path: f.path, clean: "", broken: f.text }; }),
      run: { build: c.build, cmd: c.cmd }, expect: "", faults: [], error: { tool: r.phase === "build" ? "build" : "test", exit: Number(r.exit), text: errText(r) }, created: Date.now(), source: "code" };
    var viaDiag = D && typeof D.fixCase === "function"
      ? Promise.resolve(D.fixCase(cs)).then(function (a) { return a && a.files && a.files.length ? { files: a.files, by: "Diagnose", note: a.note || "" } : null; }, function () { return null; })
      : Promise.resolve(null);
    return viaDiag.then(function (a) {
      if (a) return a;
      /* Diagnose not loaded or no answer: the same model gets the error and the files (said so in the report) */
      return ask([{ role: "system", content: sysPrompt(lang) }, { role: "user", content: "Task: " + prompt + "\n\nThe tests fail. Fix the program, not the tests.\n\nError:\n" + errText(r) + "\n\nFiles:\n"
        + files.map(function (f) { return "### FILE: " + f.path + "\n```" + lang + "\n" + f.text + "```"; }).join("\n") + "\n\nWrite only the program files you change, in full." }],
        { via: via, maxTokens: Math.min(8192, lineCount(files) * 12 + 600) }).then(function (m) { return m.ok ? { files: filesOf(m.text), by: "the model (Diagnose was not available)", note: "" } : { files: [], by: "", note: m.err }; });
    }).then(function (a) {
      var keep = (a.files || []).filter(function (f) { return !c.isTest.test(f.path); });
      return { files: keep, by: a.by, note: a.note + (keep.length < (a.files || []).length ? " Changes to the tests were left out." : "") };
    });
  }
  /* round loop for one set of files: run, fix, run again; at most MAX_ROUNDS runs. -> { ok, files, attempts, proven } */
  function prove(lang, files, via, prompt, part, emit) {
    var attempts = [], proven = [];
    function round(n, cur, prevFail) {
      if (stopped) return Promise.resolve({ ok: false, files: cur, attempts: attempts, proven: proven, stopped: true });
      emit({ step: "sandbox", round: n, part: part });
      return sandboxRun(lang, cur).then(function (r) {
        var a = { part: part, round: n, ok: r.ok, phase: r.phase || "run", exit: r.exit, ms: r.ms || 0, timedOut: !!r.timedOut, out: tail(r.out, 1500), err: tail(r.err, 1500) };
        attempts.push(a); emit({ step: "result", attempt: a });
        if (r.ok) { if (prevFail) proven.push({ before: prevFail.files, after: cur, error: prevFail.error }); return { ok: true, files: cur, attempts: attempts, proven: proven }; }
        if (r.missing || (r.error && r.exit == null) || n >= MAX_ROUNDS) return { ok: false, files: cur, attempts: attempts, proven: proven };
        emit({ step: "fix", round: n, part: part });
        return fix(lang, cur, r, via, prompt).then(function (fx) {
          a.fixedBy = fx.by; a.note = fx.note;
          if (!fx.files.length) return { ok: false, files: cur, attempts: attempts, proven: proven };
          return round(n + 1, merge(cur, fx.files), { files: cur, error: errText(r) });
        });
      });
    }
    return round(1, files, null);
  }

  /* ---------- the ICM router: one focused skill card (a strict contract) per part, or none ---------- */
  var ROUTE_MS = 2500;
  function contract(prompt, lang, part) {
    var R = W.MeridianRouter, none = { text: "", used: [] };
    if (!R || typeof R.route !== "function") return Promise.resolve(none);
    var late = new Promise(function (res) { setTimeout(function () { res(null); }, ROUTE_MS); });   /* never holds the run back */
    return Promise.race([Promise.resolve(R.route(prompt, { kind: "code", lang: lang, part: part || null })), late])
      .then(function (r) { return r && !r.empty ? { text: "\n\nSkill card for this part (picked by the ICM router):\n" + r.text, used: r.used } : none; }, function () { return none; });
  }
  /* a passing part that relied on cards is kept in the Sandbox's proven/ folder with those cards' versions, so that
     MeridianRouter.recheck can run its tests again when one of the cards changes (an older chunk must not break silently) */
  function keepPart(lang, files, used, label) {
    var S = W.MeridianSandbox; if (!used.length || !S || typeof S.keep !== "function") return;
    var c = L[lang], all = merge(EXTRA_FILES[lang] || [], files);
    var cs = { id: ("code-" + Date.now().toString(36) + "-" + label).replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 64), lang: lang, size: lineCount(all),
      files: all.map(function (f) { return { path: f.path, clean: f.text, broken: f.text }; }), run: { build: c.build, cmd: c.cmd, timeoutS: timeoutFor(lang), buildTimeoutS: timeoutFor(lang) * 2, memMB: 1024 },
      expect: "", faults: [], error: null, source: "code", cards: used, created: Date.now() };
    Promise.resolve(S.keep(cs, all)).catch(function () { });
  }

  /* ---------- cards for MeridianLibrary (source "code"): one per fix the Sandbox proved ---------- */
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); }
  function signature(err) {
    var line = String(err || "").split("\n").map(function (l) { return l.trim(); }).filter(function (l) { return /error|exception|assert|fail|panic|undefined|expected/i.test(l); })[0] || String(err || "").trim().split("\n")[0] || "";
    return line.replace(/(\/[\w.-]+)+\//g, "").replace(/0x[0-9a-f]+/gi, "0x").replace(/\d+/g, "N").replace(/(["'`]).*?\1/g, "$1X$1").slice(0, 160);
  }
  function cardsOf(lang, proven, files) {
    var c = L[lang], testText = files.filter(function (f) { return c.isTest.test(f.path); }).map(function (f) { return f.text; }).join("\n");
    return proven.map(function (p) {
      var best = null;
      p.after.forEach(function (f) {
        var old = (p.before.filter(function (b) { return b.path === f.path; })[0] || {}).text; if (old == null || old === f.text) return;
        var a = old.split("\n"), b = f.text.split("\n"), s = 0, e1 = a.length, e2 = b.length;
        while (s < a.length && s < b.length && a[s] === b[s]) s++;
        while (e1 > s && e2 > s && a[e1 - 1] === b[e2 - 1]) { e1--; e2--; }
        var d = { file: f.path, line: s + 1, wrong: a.slice(s, e1).join("\n"), fixed: b.slice(s, e2).join("\n") };
        if (!best || d.wrong.length + d.fixed.length < best.wrong.length + best.fixed.length) best = d;
      });
      if (!best) return null;
      return { kind: "fix", tier: "proven", lang: lang, error: { signature: signature(p.error), text: tail(p.error, 1200) }, wrong: best.wrong.slice(0, 4000), fixed: best.fixed.slice(0, 4000),
        file: best.file, line: best.line, lines: best.fixed.split("\n").length, test: { cmd: (c.build ? c.build + " && " : "") + c.cmd, hash: hash(testText) },
        tools: W.MeridianRouter && p.cards ? W.MeridianRouter.toolsOf(p.cards) : {}, source: "code", app: "parallel", at: Date.now() };   /* "card:<id>": version of the part's contract */
    }).filter(Boolean);
  }
  function putCards(cards) {
    var ML = W.MeridianLibrary; if (!ML || !ML.put || !cards.length) return Promise.resolve([]);
    return Promise.all(cards.map(function (cd) { return Promise.resolve(ML.put(cd)).then(function (r) { return r && r.id ? r.id : null; }, function () { return null; }); }))
      .then(function (ids) { return ids.filter(Boolean); });
  }

  /* ---------- write ---------- */
  /* write(prompt, { lang, maxLines, via: "local"|"online", onProgress }) -> Promise<{ ok, files, rounds, report }> */
  function write(prompt, o) {
    o = o || {}; stopped = false;
    var lang = L[o.lang] ? o.lang : "python", lines = capLines(o.maxLines), emit = typeof o.onProgress === "function" ? function (x) { try { o.onProgress(x); } catch (e) { } } : function () { };
    var src = sources(), via = o.via === "online" ? "online" : o.via === "local" ? "local" : src.local ? "local" : "online";
    /* contracts: [{ part, cards: [{ id, version, src }] }], the router cards each part was written with (one-go: part "") */
    var report = { lang: lang, lines: lines, via: via, model: via === "online" ? (src.online || {}).name : (src.local || {}).name, parts: [], attempts: [], failures: [], cards: [], contracts: [], note: "" };
    function finish(ok, files, note) {
      report.note = note || ""; report.lines = lineCount(files);
      if (!ok) { var last = report.attempts[report.attempts.length - 1]; report.failures = last && !last.ok ? [(last.part ? last.part + ": " : "") + (last.timedOut ? "timed out" : (last.phase === "build" ? "build failed" : "tests failed") + " (exit " + last.exit + ")") + (last.err || last.out ? "\n" + tail(last.err || last.out, 800) : "")] : [note || "Not proven in the Sandbox."]; }
      return { ok: ok, files: files, rounds: report.attempts.length, report: report };
    }
    if (!String(prompt || "").trim()) return Promise.resolve(finish(false, [], "Describe the program first."));
    if (!src.core) return Promise.resolve(finish(false, [], "Meridian Core is needed: the model is reached through Core."));
    if (via === "local" && !src.local) return Promise.resolve(finish(false, [], "Chat's model is not shared yet: open Chat and load a model, or choose Online."));
    if (via === "online" && !src.online) return Promise.resolve(finish(false, [], "No API platform is saved in Parallel (APIs page)."));
    var proven = [];
    /* Diagnose (meridian-diag-fix.js) asks Chat's engine first by itself; when Online was chosen here, its fixes use the
       online model too, for the length of this run (MeridianDiag.fix.setModel; the default order comes back after) */
    var DF = W.MeridianDiag && W.MeridianDiag.fix, plugged = false;
    if (via === "online" && DF && typeof DF.setModel === "function") {
      DF.setModel(function (p) { return ask([{ role: "system", content: p.system }, { role: "user", content: p.user }], { via: "online", maxTokens: 4096 }).then(function (a) { if (!a.ok) throw new Error(a.err); return a.text; }); });
      plugged = true;
    }
    function unplug(x) { if (plugged) { try { DF.setModel(null); } catch (e) { } plugged = false; } return x; }
    function done(r, files) {
      var cards = r.ok ? cardsOf(lang, proven, files) : [];
      return putCards(cards).then(function (ids) {
        report.cards = ids;
        var note = r.ok ? "The tests pass in the Sandbox." + (cards.length ? "" : " It passed without a fix, so there was no fix to keep as a card.")
          : r.stopped ? "Stopped. The last attempt is shown; it is not proven." : "Not working after " + report.attempts.length + " Sandbox runs. The last attempt is shown with its failures; do not use it as working code.";
        return finish(r.ok, files, note);
      });
    }
    /* the local model: one go only when the program and its tests fit its context */
    var budget = via === "local" ? Math.floor(((src.local.ctx || 8192) - 1500) / (TOK_PER_LINE * 1.3)) : ONE_GO;
    var oneGo = Math.max(100, Math.min(ONE_GO, budget));
    if (lines <= oneGo) {
      emit({ step: "write", part: "" });
      var kn0 = null;
      return contract(prompt, lang, null).then(function (kn) {
        kn0 = kn; report.contracts.push({ part: "", cards: kn.used });
        return ask([{ role: "system", content: sysPrompt(lang) }, { role: "user", content: writePrompt(prompt, lang, lines) + kn.text }], { via: via, maxTokens: Math.min(16384, (lines + testLines(lines)) * 14 + 400) });
      }).then(function (m) {
          return oneRun(m);
        }).then(unplug, function (e) { unplug(); throw e; });
      function oneRun(m) {
          if (!m.ok) return finish(false, [], m.err);
          var files = filesOf(m.text);
          if (!files.length) return finish(false, [], "The model's answer had no files in the asked form.");
          if (!files.some(function (f) { return L[lang].isTest.test(f.path); })) return finish(false, files, "The model wrote no tests (" + L[lang].test + "), so nothing could be proven.");
          return prove(lang, files, via, prompt, "", emit).then(function (r) {
            report.attempts = r.attempts; proven = r.proven; proven.forEach(function (p) { p.cards = kn0.used; });
            if (r.ok) keepPart(lang, r.files, kn0.used, "all");
            return done(r, r.files);
          });
      }
    }
    /* in parts: the plan, then one part at a time, each tested before the next */
    emit({ step: "plan" });
    return ask([{ role: "system", content: sysPrompt(lang) }, { role: "user", content: planPrompt(prompt, lang, lines, oneGo) }], { via: via, maxTokens: 800 }).then(function (m) {
      if (!m.ok) return finish(false, [], m.err);
      var plan = planOf(m.text, lang, lines);
      if (!plan.length) return finish(false, [], "The model did not list the parts in the asked form.");
      report.parts = plan.map(function (p) { return { path: p.path, lines: p.lines, what: p.what, ok: null }; });
      var files = [];
      function next(k) {
        if (k >= plan.length) return done({ ok: true }, files);
        if (stopped) return done({ ok: false, stopped: true }, files);
        emit({ step: "write", part: plan[k].path, k: k, of: plan.length });
        var kn = null;
        return contract(prompt, lang, { path: plan[k].path, what: plan[k].what, k: k, of: plan.length }).then(function (x) {
          kn = x; report.parts[k].cards = x.used; report.contracts.push({ part: plan[k].path, cards: x.used });
          return ask([{ role: "system", content: sysPrompt(lang) }, { role: "user", content: partPrompt(prompt, lang, plan[k], plan, sigsOf(files, lang), k) + x.text }],
            { via: via, maxTokens: Math.min(16384, (plan[k].lines + testLines(plan[k].lines)) * 14 + 400) });
        }).then(function (a) {
          if (!a.ok) return finish(false, files, "Part " + plan[k].path + ": " + a.err);
          var got = filesOf(a.text);
          if (!got.length) return finish(false, files, "Part " + plan[k].path + ": the answer had no files in the asked form.");
          return prove(lang, merge(files, got), via, prompt, plan[k].path, emit).then(function (r) {
            r.proven.forEach(function (p) { p.cards = kn.used; });
            report.attempts = report.attempts.concat(r.attempts); proven = proven.concat(r.proven); report.parts[k].ok = r.ok;
            files = r.files;
            if (r.ok) keepPart(lang, files, kn.used, "p" + (k + 1));
            if (!r.ok) return done(r, files);
            return next(k + 1);
          });
        });
      }
      return next(0);
    }).then(unplug, function (e) { unplug(); throw e; });
  }
  function cancel() { stopped = true; Object.keys(live).forEach(function (id) { try { MeridianWork.cancel(id); } catch (e) { } }); }

  W.MeridianCodegen = { write: write, estimate: estimate, sources: sources, cancel: cancel, langs: function () { return Object.keys(L); }, limits: { oneGo: ONE_GO, max: MAX_LINES, rounds: MAX_ROUNDS, tokPerLine: TOK_PER_LINE } };
})();
