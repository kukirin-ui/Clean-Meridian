/* 3.0.00 work between the apps goes through Core, and Core opens the app that gets it (Wake): a ```build block in Chat
   (any model, Me mode) goes to Parallel's cmd port with wake; Parallel runs Code on request, sends progress without wake and
   the result with wake + release; Chat shows it, gives the answer that asked its outcome, and the model goes on with the
   program. MeridianBus.work leaves opening to the app only when Core cannot wake (cap.now without wake: an older Core).
   Two real pages (Chat and Parallel); a stand-in Core keeps each page's ports and a relay carries every send to the other
   page and tells it (Core's change notice), recording wake and release as Core's Wake would act on them.
   node tests/wakebuildtest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 260).replace(/\n/g, " ") : "")); if (!c) fails++; };

/* one page's side of the stand-in Core: its ports, and what it sent (the relay takes it) */
function core(o) {
  const S = window.__store = {}, out = window.__out = [];
  let seq = 0;
  const env = (from, data) => JSON.stringify({ seq: Date.now() * 10 + (++seq), at: Date.now(), from: from, data: data });
  if (o.wake) S["port.cap.now"] = { v: env("core", { level: "shell", shell: true, root: false, wake: true }) };
  window.__deliver = function (ns, key, e) { (S[ns] = S[ns] || {})[key] = e; setTimeout(function () { if (window.__meridianData) window.__meridianData(ns); }, 5); };
  window.MeridianData = new Proxy({
    available: () => "1",
    send: (name, v) => { out.push({ name: name, data: JSON.parse(v) }); return JSON.stringify({ ok: true, seq: String(++seq) }); },
    pub: (name, v) => { (S["port." + name] = S["port." + name] || {}).v = env(o.app, JSON.parse(v)); return JSON.stringify({ ok: true }); },
    log: () => JSON.stringify({ ok: true }),
    take: (name, key) => { const ns = "port." + name; if (!key) delete S[ns]; else if (S[ns]) delete S[ns][key]; return JSON.stringify({ ok: true }); },
    get: (ns, k) => (S[ns] || {})[k] || "",
    list: (ns) => JSON.stringify(S[ns] || {}),
    watch: () => "ok"
  }, { get: (t, k) => k in t ? t[k] : (typeof k === "string" ? function () { return ""; } : undefined) });
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  const open = async (file, app, inits) => {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    p.on("pageerror", e => errs.push(app + ": " + e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    for (const f of inits) await p.addInitScript(f[0], f[1]);
    await p.goto("file://" + path.join(ROOT, "out/assets", file, "index.html")); await p.waitForTimeout(900);
    return p;
  };
  const chat = await open("www", "chat", [[core, { app: "chat", wake: true }], [() => {
    try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
    window.__mf.over["MeridianPhone.hasProviderKey"] = function () { return true; };
    window.__mf.over["MeridianPhone.agentStart"] = function () { const id = "t" + Date.now(); setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: "Online answer about the program." } }); }, 30); return id; };
  }], [chatSeed, { x: { choice: "local", web: "off", me: true, mesh: { on: true, models: [model("m2", "Only 2B", 2)] } }, chats: [{ id: "c1", title: "T", updated: Date.now(), messages: [] }] }]]);
  await chat.evaluate(() => { window.meshLoad = function () { return Promise.resolve({ ok: false, msg: "llama-server exited (code 1)" }); }; });
  const par = await open("www_parallel", "parallel", [[core, { app: "parallel", wake: true }]]);
  /* Parallel's model and Sandbox stand in: Code on request answers at once with a proven program (its own tests: tests/codegen*) */
  await par.evaluate(() => {
    window.MeridianSandbox = Object.assign({}, window.MeridianSandbox || {}, { installed: function () { return Promise.resolve({ python: true }); } });
    window.MeridianCodegen = { sources: function () { return { local: { name: "L" }, online: null, core: true }; }, estimate: function () { return Promise.resolve({ tokens: 10, seconds: 1 }); }, cancel: function () { },
      write: function (prompt, o) { window.__asked = { prompt: prompt, lang: o.lang }; o.onProgress({ step: "write" });
        return new Promise(function (res) { setTimeout(function () { o.onProgress({ step: "sandbox", round: 1 }); res({ ok: true, rounds: 2, files: [{ path: "main.py", text: "print(sum([1, 2, 3]))\n" }, { path: "test_main.py", text: "import subprocess\n" }], report: { note: "Working.", episodes: [{ id: "e-1" }], examples: ["e-9"] } }); }, 2300); }); } };
  });

  /* the relay: Core's port store and change notice between the two pages; what Wake would act on is recorded */
  const pages = { chat: chat, parallel: par }, sent = [];
  let relayOn = true;
  const relay = (async () => {
    let n = 0;
    while (relayOn) {
      for (const from of Object.keys(pages)) {
        let out = []; try { out = await pages[from].evaluate(() => window.__out.splice(0)); } catch (e) { out = []; }
        for (const m of out) {
          sent.push({ from: from, name: m.name, data: m.data });
          const to = (m.name.match(/^cmd\.(\w+)$/) || [])[1];
          if (!pages[to]) continue;
          const key = String(++n).padStart(12, "0"), e = JSON.stringify({ seq: n, at: Date.now(), from: from, data: m.data });
          await pages[to].evaluate(a => window.__deliver(a[0], a[1], a[2]), ["port." + m.name, key, e]);
        }
      }
      await new Promise(r => setTimeout(r, 80));
    }
  })();

  /* a model's answer in Me mode had a ```build block: the chain runs it through Core */
  await chat.evaluate(() => {
    const reply = "I will have it built.\n```build python\nA program that prints the sum of 1, 2 and 3.\n```";
    localStorage.setItem("meridian-train", JSON.stringify([{ t: Date.now(), role: "code-py", model: "Only 2B", prompt: "make me a sum program", reply: reply, outcome: null }]));
    const c = curChat(); c.messages.push({ role: "user", content: "make me a sum program", ts: Date.now() }, { role: "assistant", content: reply, ts: Date.now() }); saveChats(chats);
    meChain = 0; runBuild(buildJob(reply), true);
  });
  await chat.waitForFunction(() => curChat().messages.some(m => m.role === "user" && /^Result of building `python` in Parallel/.test(m.content)), null, { timeout: 20000 }).catch(() => null);
  await chat.waitForFunction(() => !busy, null, { timeout: 20000 }).catch(() => null); await chat.waitForTimeout(400);

  const req = sent.find(s => s.from === "chat" && s.name === "cmd.parallel" && s.data.kind === "codegen") || { data: {} };
  ok(req.data.wake === true && req.data.lang === "python" && /sum of 1, 2 and 3/.test(req.data.request || ""),
    "Chat sends the build to Parallel's cmd port through Core, with wake (Core opens Parallel)", JSON.stringify(req.data));
  const asked = await par.evaluate(() => window.__asked || null);
  ok(asked && asked.lang === "python" && /sum of 1, 2 and 3/.test(asked.prompt), "Parallel takes it and runs Code on request with the request and language", JSON.stringify(asked));
  const prog = sent.filter(s => s.from === "parallel" && s.data.kind === "codegen-progress"), res = (sent.find(s => s.from === "parallel" && s.data.kind === "codegen-result") || { data: {} }).data;
  ok(prog.length >= 1 && prog.every(s => !s.data.wake), "progress goes back to Chat without wake (it shows when Chat is open)", prog.map(s => s.data.text).join(" | "));
  ok(res.ok === true && res.wake === true && res.release === true && /meridian-builds\//.test(res.saved || "") && res.files.some(f => f.path === "main.py") && res.episodes === 1,
    "the result goes back with wake (Core brings Chat back) and release (Core may close Parallel), saved in Termux", JSON.stringify(Object.assign({}, res, { files: (res.files || []).map(f => f.path) })));
  const after = await chat.evaluate(() => {
    const m = curChat().messages, line = m.find(x => x.build), cont = m.find(x => x.role === "user" && /^Result of building/.test(x.content));
    return { line: line && line.content, cont: cont && cont.content, row: trainAll()[0], builds: Object.keys(builds()).length };
  });
  ok(/Parallel built it/.test(after.line || "") && /meridian-builds/.test(after.line || ""), "Chat's build line says it works and where it is saved", after.line);
  ok(after.row && after.row.outcome === "pass" && /parallel sandbox .*tests passed/.test(after.row.ev || ""), "the answer that asked for the build gets its outcome, with the Sandbox as evidence", JSON.stringify(after.row));
  ok(/works: its tests passed/.test(after.cont || "") && /print\(sum\(\[1, 2, 3\]\)\)/.test(after.cont || "") && after.builds === 0, "the model goes on with the program itself (Me mode chain), nothing left pending", (after.cont || "").slice(0, 160));

  /* the Doctor's plan goes the same way, and the apps open nothing themselves when Core can */
  const doc = await chat.evaluate(() => { window.__mf.calls.length = 0; const id = MeridianDoctor.sendPlan({ from: "chat", ids: ["pkg-update"], area: "termux" }); return { id: id, opened: window.__mf.calls.filter(c => c.method === "openApp").length }; });
  await chat.waitForTimeout(300);
  const dp = (sent.find(s => s.name === "cmd.parallel" && s.data.kind === "doctor-plan") || { data: {} }).data;
  ok(!!doc.id && dp.wake === true && doc.opened === 0, "a Doctor plan goes through Core with wake; Chat does not open Parallel itself", JSON.stringify({ wake: dp.wake, opened: doc.opened }));
  /* an older Core (cap.now without wake): the app still opens Parallel itself, as before */
  const old = await chat.evaluate(() => { delete window.__store["port.cap.now"]; window.__mf.calls.length = 0; const r = MeridianBus.work("parallel", { kind: "codegen", id: "x1", request: "r", lang: "python" }); return { ok: r.ok, opened: window.__mf.calls.filter(c => c.method === "openApp").map(c => c.args[0]) }; });
  ok(old.ok && old.opened[0] === "com.meridian.parallel", "with a Core that cannot wake, the app opens the other app itself (the old way)", JSON.stringify(old));

  relayOn = false; await relay;
  if (errs.length) ok(false, "page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
