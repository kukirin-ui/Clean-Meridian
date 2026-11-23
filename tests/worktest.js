/* Long work runs in Meridian Core's work service (window.MeridianWork -> com.meridian.core WorkService), results in Core's shared
   data (the tlm.work.<app> port), so closing an app no longer kills it:
   - Chat: a local model answer goes to Core (http to the model on this phone), not to the app's own agent; an answer that
     finished while Chat was closed is added to its chat when Chat is opened again
   - NullCloud: the model stream goes through Core; the text that grows in Core reaches the reader as it grows; Stop cancels in Core
   - Parallel: a console command runs as a Core Termux job (stream); its output grows in the console and ends with "exit N";
     a command that finished while Parallel was closed shows in the console when it is opened again
   - Gaming: with Core, Watch starts Core's watch (and stops Gaming's own), the profiles go to Core's shared data
   - without Core, every app uses its own runner as before
   The Core mock keeps its data in sessionStorage, so a reload is "the app was closed and opened again".
   Phone size 340 x 740, shared bridge mock tests/bridges.js.   node tests/worktest.js   (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

function core(on) {
  if (!on) return;
  let db = {};
  try { db = JSON.parse(sessionStorage.getItem("core-db") || "{}"); } catch (e) {}
  const save = () => { try { sessionStorage.setItem("core-db", JSON.stringify(db)); } catch (e) {} };
  const watched = [];
  const ns = n => (db[n] = db[n] || {});
  const notify = n => { save(); if (watched.indexOf(n) >= 0) setTimeout(function () { if (window.__meridianData) window.__meridianData(n); }, 5); };
  window.__db = db;
  window.MeridianData = {
    available: function () { return "1"; },
    get: function (n, k) { return ns(n)[k] || ""; },
    put: function (n, k, v) { ns(n)[k] = v; notify(n); return "ok"; },
    del: function (n, k) { delete ns(n)[k]; notify(n); return "ok"; },
    list: function (n) { return JSON.stringify(ns(n)); },
    add: function (n, v) { const k = Date.now() + "-" + Object.keys(ns(n)).length; ns(n)[k] = v; notify(n); return k; },
    clear: function (n) { db[n] = {}; notify(n); return "ok"; },
    watch: function (n) { if (watched.indexOf(n) < 0) watched.push(n); return "ok"; }
  };
  window.__starts = []; window.__cancels = [];
  /* Core's job entry: the keyed port tlm.work.<app>, stored as {seq, at, from, data} (docs/ports.json) */
  window.__env = function (rec) { return JSON.stringify({ seq: Date.now(), at: Date.now(), from: "core", data: rec }); };
  window.__set = function (app, id, rec) { window.MeridianData.put("port.tlm.work." + app, id, window.__env(Object.assign({ kind: "x", text: "", code: 0, err: "", ms: 5, at: Date.now() }, rec))); };
  window.MeridianWork = {
    available: function () { return "1"; },
    app: function () { return ""; },
    start: function (kind, id, json) {
      const o = JSON.parse(json || "{}");
      /* 3.0.00 the adapter list on Chat's server, read through Core before a model call (meridian-adapters.js): Core answers
         it from the server; it is not the work under test, so it is answered here and not listed in __starts */
      if (kind === "http" && /\/lora-adapters$/.test(o.url || "")) {
        const app = /www_nullcloud/.test(location.href) ? "nullcloud" : /www_parallel/.test(location.href) ? "parallel" : /www_gaming/.test(location.href) ? "gaming" : "chat";
        window.__adapterReads = (window.__adapterReads || []).concat([o.url]);
        setTimeout(function () { window.__set(app, id, { state: "done", kind: "http", code: 200, text: "[]" }); }, 5);
        return "ok";
      }
      window.__starts.push({ kind: kind, id: id, o: o }); if (window.__run) setTimeout(function () { window.__run(kind, id, o); }, 5); return "ok";
    },
    /* the next work Core is asked to start after n were started (a model call may first wait for its adapter list) */
    next: function (n) { return new Promise(function (res) { (function w(k) { if (window.__starts.length > n || k > 300) res(window.__starts[n]); else setTimeout(function () { w(k + 1); }, 10); })(0); }); },
    cancel: function (id) { window.__cancels.push(id); return "ok"; }
  };
}

/* headless Chromium can drop a file:// page's localStorage on reload: the page's data is carried over through sessionStorage */
function keep() { try { const k = JSON.parse(sessionStorage.getItem("ls-keep") || "null"); if (k) { Object.keys(k).forEach(n => localStorage.setItem(n, k[n])); sessionStorage.removeItem("ls-keep"); } } catch (e) {} }
const reopen = async p => { await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } sessionStorage.setItem("ls-keep", JSON.stringify(o)); }); await p.reload(); };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  async function open(app, withCore, extra, ctx) {
    const c = ctx || await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await c.newPage();
    p.on("pageerror", e => errs.push(app + " pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error") errs.push(app + ": " + m.text().slice(0, 160)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(keep);
    await p.addInitScript(core, withCore);
    await p.addInitScript({ path: path.join(__dirname, "fakeports.js") });   /* Core's port methods (prm.games, tlm.watch) */
    for (const e of extra || []) await p.addInitScript(e.fn, e.arg);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"), { timeout: 60000 }); await p.waitForTimeout(1200);
    return { p: p, ctx: c };
  }

  // Chat: a local answer through Core
  {
    const seed = { fn: chatSeed, arg: { x: { choice: "local", web: "off", mesh: { on: true, models: [model("g1", "Big 4B", 4)] } }, chats: [{ id: "ca", title: "Test", updated: Date.now(), messages: [] }],
      cfg: { activeSeat: "clerk", seats: [{ id: "clerk", name: "Clerk", stay: false, mode: "online", provider: "groq", model: "openai/gpt-oss-120b" }] } } };
    const fakes = { fn: () => {
      window.__agent = 0;
      window.__mf.over["MeridianPhone.startJob"] = function (s) { window.__job = /(^|\n)F=/.test(String(s)) ? { done: true, out: "READY\nBACKEND gpu\nNCTX 4096\n", code: 0 } : { done: true, out: "ok\n", code: 0 }; return "ok"; };
      window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(window.__job || { done: true, out: "", code: 0 }); };
      window.__mf.over["MeridianPhone.agentStart"] = function () { window.__agent++; return "x"; };
    } };
    const auto = { fn: () => { window.__run = function (kind, id, o) { if (kind !== "http" || window.__hold) return; window.__set("chat", id, { state: "running", kind: "http" }); setTimeout(function () { window.__set("chat", id, { state: "done", kind: "http", code: 200, text: JSON.stringify({ choices: [{ message: { content: "Answer from Core." } }], usage: { total_tokens: 120, prompt_tokens: 100 } }) }); }, 40); }; } };
    const { p, ctx } = await open("www", true, [seed, fakes, auto]);
    const closeSheet = async () => { while (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(150); } };
    await p.evaluate(() => { if (!view.id) view.id = "ca"; });
    const last = () => p.evaluate(() => { const c = JSON.parse(localStorage.getItem("m-chat-threads")).find(x => x.id === "ca") || {}; const m = (c.messages || []).filter(x => x.role === "assistant").pop(); return m ? m.content : ""; });
    await closeSheet(); await p.fill("#draft", "hi"); await p.click("#send");
    await p.waitForFunction(() => !document.getElementById("stop"), null, { timeout: 15000 }).catch(() => null); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ s: window.__starts, agent: window.__agent }));
    const h = r.s.find(x => x.kind === "http") || { o: {} };
    ok(h.o.url === "http://127.0.0.1:8080/v1/chat/completions" && JSON.parse(h.o.body || "{}").stream === false && r.agent === 0, "Chat sends a local answer to Core, not to its own agent", h.o.url);
    ok(await last() === "Answer from Core.", "the answer from Core is shown", await last());
    await ctx.close();
  }
  // Chat reopen with one page: reload keeps sessionStorage (Core's data) and localStorage (the pending answer)
  {
    const seed = { fn: chatSeed, arg: { x: { choice: "local", web: "off", mesh: { on: true, models: [model("g1", "Big 4B", 4)] } }, chats: [{ id: "ca", title: "Test", updated: Date.now(), messages: [] }],
      cfg: { activeSeat: "clerk", seats: [{ id: "clerk", name: "Clerk", stay: false, mode: "online", provider: "groq", model: "openai/gpt-oss-120b" }] } } };
    const fakes = { fn: () => {
      window.__mf.over["MeridianPhone.startJob"] = function (s) { window.__job = /(^|\n)F=/.test(String(s)) ? { done: true, out: "READY\nBACKEND gpu\nNCTX 4096\n", code: 0 } : { done: true, out: "ok\n", code: 0 }; return "ok"; };
      window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(window.__job || { done: true, out: "", code: 0 }); };
    } };
    const { p, ctx } = await open("www", true, [seed, fakes]);
    await p.evaluate(() => { if (!view.id) view.id = "ca"; });
    while (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(150); }
    await p.fill("#draft", "long question"); await p.click("#send"); await p.waitForTimeout(500);
    const id = await p.evaluate(() => (window.__starts.filter(x => x.kind === "http").pop() || {}).id);
    await p.evaluate(i => { window.__set("chat", i, { state: "running", kind: "http" }); }, id);
    // Chat closes; Core finishes the answer in the meantime
    await p.evaluate(i => { const db = JSON.parse(sessionStorage.getItem("core-db") || "{}"); db["port.tlm.work.chat"][i] = JSON.stringify({ seq: 99, at: Date.now(), from: "core", data: { state: "done", kind: "http", code: 200, text: JSON.stringify({ choices: [{ message: { content: "Done while closed." } }] }), err: "", ms: 9000, at: Date.now() } }); sessionStorage.setItem("core-db", JSON.stringify(db)); }, id);
    await reopen(p); await p.waitForTimeout(1500);
    const msgs = await p.evaluate(() => (JSON.parse(localStorage.getItem("m-chat-threads")).find(x => x.id === "ca") || {}).messages || []);
    const m = msgs.filter(x => x.role === "assistant").pop() || {};
    ok(/^_Finished while Chat was closed \(Big 4B\)\._\n\nDone while closed\.$/.test(m.content || ""), "an answer that finished while Chat was closed is added when Chat opens again", String(m.content || "").slice(0, 80));
    ok(!(await p.evaluate(() => JSON.parse(localStorage.getItem("m-core-pending") || "[]").length)), "nothing left pending");
    await ctx.close();
  }

  // NullCloud: the stream through Core
  {
    const { p, ctx } = await open("www_nullcloud", true);
    const sse = ["data: {\"choices\":[{\"delta\":{\"content\":\"Hello\"}}]}\n", "data: {\"choices\":[{\"delta\":{\"content\":\" world\"}}]}\n", "data: [DONE]\n"];
    const r = await p.evaluate(async sse => {
      const seen = [];
      const n0 = window.__starts.length;
      const run = llmStream([{ role: "user", content: "x" }], 50, function (t) { seen.push(t); });
      const s = await MeridianWork.next(n0), id = s.id;
      window.__set("nullcloud", id, { state: "running", kind: "http", text: sse[0], code: 200 });
      await new Promise(r => setTimeout(r, 40));
      window.__set("nullcloud", id, { state: "running", kind: "http", text: sse[0] + sse[1], code: 200 });
      await new Promise(r => setTimeout(r, 40));
      window.__set("nullcloud", id, { state: "done", kind: "http", text: sse.join(""), code: 200 });
      const res = await run;
      return { s: s, seen: seen, res: res };
    }, sse);
    ok(r.s.kind === "http" && r.s.o.stream === true && /\/chat\/completions$/.test(r.s.o.url), "NullCloud streams the model answer through Core", r.s.o.url);
    ok(r.seen.join("|") === "Hello|Hello world" && r.res.ok && r.res.text === "Hello world", "the text grows in the reader as it grows in Core", r.seen.join("|"));
    const c = await p.evaluate(async () => {
      const n0 = window.__starts.length;
      const run = llmStream([{ role: "user", content: "y" }], 50, function () {});
      const id = (await MeridianWork.next(n0)).id;
      window.__set("nullcloud", id, { state: "running", kind: "http" });
      stopRun();
      window.__set("nullcloud", id, { state: "cancelled", kind: "http" });
      const res = await run;
      return { cancels: window.__cancels, id: id, res: res };
    }).catch(e => ({ err: String(e) }));
    ok(c.cancels && c.cancels[0] === c.id && !c.res.ok, "Stop cancels the answer in Core", JSON.stringify(c).slice(0, 160));
    await ctx.close();
  }

  // Parallel: a console command as a Core Termux job
  {
    const linked = { fn: () => {
      window.__mf.over["MeridianPhone.startJob"] = function () { window.__native = (window.__native || 0) + 1; return "ok"; };
      /* Parallel's quiet background jobs (status reads) end at once; console commands are driven by the test */
      window.__run = function (kind, id) { if (kind !== "termux") return; const pend = JSON.parse(localStorage.getItem("p-core-pending") || "[]"); if (!pend.some(x => x.id === id)) window.__set("parallel", id, { state: "done", kind: "termux", text: "\nexit 0\n", code: 0 }); };
    } };
    const { p, ctx } = await open("www_parallel", true, [linked]);
    const waitJob = () => p.evaluate(async () => { for (let i = 0; i < 40; i++) { const pend = JSON.parse(localStorage.getItem("p-core-pending") || "[]"); if (pend.length) return pend[pend.length - 1].id; await new Promise(r => setTimeout(r, 100)); } return ""; });
    await p.evaluate(() => { bond = "termux"; exec("Console", "echo hi"); });
    const jid = await waitJob();
    const r = await p.evaluate(async jid => {
      const s = window.__starts.find(x => x.id === jid) || { o: {} };
      window.__set("parallel", jid, { state: "running", kind: "termux", text: "hi\n" });
      await new Promise(r => setTimeout(r, 900));
      const mid = blocks[blocks.length - 1].out;
      window.__set("parallel", jid, { state: "done", kind: "termux", text: "hi\nbye\n\nexit 0\n", code: 0 });
      await new Promise(r => setTimeout(r, 900));
      return { s: s, mid: mid, end: blocks[blocks.length - 1].out, busy: busy, native: window.__native || 0 };
    }, jid);
    ok(r.s.kind === "termux" && r.s.o.stream === true && /echo hi/.test(r.s.o.script || "") && !r.native, "a console command runs as a Core Termux job", (r.s.o.script || "").slice(0, 60));
    ok(/^hi/.test(r.mid) && /bye/.test(r.end) && !r.busy, "its output grows in the console and the run ends", JSON.stringify([r.mid.slice(0, 20), r.end.slice(-20)]));
    // closed while running, finished in Core, opened again
    await p.evaluate(() => { exec("Console", "sleep 60"); });
    const id = await waitJob();
    await p.evaluate(i => { window.__set("parallel", i, { state: "running", kind: "termux" }); const db = JSON.parse(sessionStorage.getItem("core-db")); db["port.tlm.work.parallel"][i] = JSON.stringify({ seq: 99, at: Date.now(), from: "core", data: { state: "done", kind: "termux", text: "slept\n\nexit 0\n", code: 0, err: "", ms: 60000, at: Date.now() } }); sessionStorage.setItem("core-db", JSON.stringify(db)); }, id);
    await reopen(p); await p.waitForTimeout(1800);
    const back = await p.evaluate(() => ({ last: (blocks[blocks.length - 1] || {}).out || "", cmd: (blocks[blocks.length - 1] || {}).cmd, pend: JSON.parse(localStorage.getItem("p-core-pending") || "[]").length }));
    ok(/slept/.test(back.last) && back.cmd === "sleep 60" && !back.pend, "a command that finished while Parallel was closed shows in the console", JSON.stringify(back).slice(0, 120));
    /* sessions side by side: with Core, two sessions run at once, each with its own run bar and Stop; output goes to its own session */
    const par = await p.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const lastId = () => window.__starts.filter(x => x.kind === "termux" && /SESSION/.test(x.o.script || "")).map(x => x.id);
      bond = "termux"; view = "console";
      sessions.length = 1; sessionNames.length = 1; sessionIx = 0; blocks = sessions[0]; blocks.length = 0;
      exec("Console", "echo SESSION-A; sleep 30"); await wait(200);
      const a = lastId()[0];
      sessions.push([]); sessionNames.push(""); sessionIx = 1; blocks = sessions[1]; render();
      const busyB0 = busy;
      exec("Console", "echo SESSION-B"); await wait(200);
      const b = lastId()[1];
      window.__set("parallel", a, { state: "running", kind: "termux", text: "A-out\n" });
      window.__set("parallel", b, { state: "running", kind: "termux", text: "B-out\n" });
      await wait(900);
      const midA = sessions[0][sessions[0].length - 1].out, midB = sessions[1][sessions[1].length - 1].out;
      const tabs = [...document.querySelectorAll("[data-ses]")].map(e => e.innerText);
      const bar = !!document.getElementById("stopjob");
      window.__set("parallel", b, { state: "done", kind: "termux", text: "B-out\nB-end\n\nexit 0\n", code: 0 });
      await wait(900);
      const afterB = { busyB: busy, aRun: !!sessions[0].__job, endB: sessions[1][sessions[1].length - 1].out, endA: sessions[0][sessions[0].length - 1].out };
      sessionIx = 0; blocks = sessions[0]; render();
      document.getElementById("stopjob").click();
      const cancelled = window.__cancels.slice(-1)[0];
      window.__set("parallel", a, { state: "cancelled", kind: "termux", text: "A-out\n" });
      await wait(900);
      return { a, b, busyB0, midA, midB, tabs, bar, afterB, cancelled, aDone: !sessions[0].__job, jobs: JOBS.filter(h => h.kind === "console").length, other: JOBS.map(h => h.kind).join(",") };
    });
    ok(par.a && par.b && par.a !== par.b && par.busyB0 === false, "with Core, a second session starts its own Core job while the first runs", JSON.stringify([par.a, par.b, par.busyB0]));
    ok(/A-out/.test(par.midA) && !/B-out/.test(par.midA) && /B-out/.test(par.midB) && !/A-out/.test(par.midB), "each session's output grows in its own session", JSON.stringify([par.midA, par.midB]));
    ok(par.tabs.every(x => /●/.test(x)) && par.bar, "both tabs show a running dot, and this session has its own Stop", par.tabs.join(" | "));
    ok(!par.afterB.busyB && par.afterB.aRun && /B-end/.test(par.afterB.endB) && !/B-end/.test(par.afterB.endA), "session B finishes while A keeps running", JSON.stringify(par.afterB).slice(0, 160));
    ok(par.cancelled === par.a && par.aDone && par.jobs === 0, "Stop in session A ends only A's job", JSON.stringify([par.cancelled, par.aDone, par.jobs]));
    const full = await p.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      sessions.length = 0; sessionNames.length = 0;
      for (let i = 0; i < 5; i++) { sessions.push([]); sessionNames.push(""); }
      const ids = [];
      for (let i = 0; i < 5; i++) { sessionIx = i; blocks = sessions[i]; exec("Console", "echo SESSION-" + i + "; sleep 30"); await wait(60); }
      const toastText = (document.querySelector(".toast") || {}).textContent || "";
      const running = sessions.filter(x => x.__job).length;
      JOBS.slice().forEach(h => { window.__set("parallel", h.id, { state: "done", kind: "termux", text: "\nexit 0\n", code: 0 }); });
      await wait(900);
      return { running, toastText, left: JOBS.filter(h => h.kind === "console").length, other: JOBS.map(h => h.kind).join(",") };
    });
    ok(full.running === 4 && /4 commands are already running/.test(full.toastText) && full.left === 0, "a fifth command is refused with a plain note while four run", JSON.stringify(full));
    await ctx.close();
  }
  {
    const { p, ctx } = await open("www_parallel", false, [{ fn: () => { window.__cmds = []; window.__mf.over["MeridianPhone.startJob"] = function (c) { window.__cmds.push(String(c)); return "ok"; }; window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify({ done: true, out: "\nexit 0", code: 0 }); }; } }]);
    await p.evaluate(() => { bond = "termux"; exec("Console", "echo hi"); });
    await p.waitForTimeout(2500);
    const n = await p.evaluate(() => window.__cmds.filter(c => /echo hi/.test(c)).length);
    ok(n === 1, "Parallel without Core: its own runner as before");
    /* without Core: one command at a time across sessions, said plainly */
    const one = await p.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify({ done: false, out: "still" }); };
      sessions.length = 1; sessionNames.length = 1; sessionIx = 0; blocks = sessions[0]; blocks.length = 0; view = "console";
      exec("Console", "sleep 30"); await wait(700);
      sessions.push([]); sessionNames.push(""); sessionIx = 1; blocks = sessions[1]; render();
      const note = (document.getElementById("log") || document.body).innerText;
      const before = window.__cmds.length;
      exec("Console", "echo second"); await wait(300);
      return { busyB: busy, note: /Session 1 is running a command\. Without Meridian Core only one command runs at a time/.test(note), started: window.__cmds.length - before, toast: (document.querySelector(".toast") || {}).textContent || "" };
    });
    ok(one.busyB && one.note && one.started === 0 && /Without Meridian Core only one command runs at a time/.test(one.toast), "without Core, a second session waits and is told why", JSON.stringify(one).slice(0, 200));
    await ctx.close();
  }

  // Gaming: Watch through Core
  {
    const { p, ctx } = await open("www_gaming", true, [{ fn: () => { window.__mf.over["MeridianPhone.profilesLoad"] = function () { return localStorage.getItem("g-profiles") || "[]"; }; } }]);
    const r = await p.evaluate(() => {
      gpSave([{ pkg: "com.game", label: "Game", kill: [], dnd: true, brightness: 200, rotate: false, timeout: 300000 }]);
      const n = window.__mf.calls.length;
      const d = document.createElement("div"); d.id = "gptest"; d.innerHTML = profilesPage(); document.body.prepend(d); bindProfiles();
      document.getElementById("gpwatch").click();
      return { starts: window.__starts, profiles: JSON.stringify(window.__portRows("prm.games")), native: window.__mf.calls.slice(n).filter(c => c.method === "profilesWatch").map(c => c.args[0]) };
    });
    const w = r.starts.find(s => s.kind === "watch");
    ok(/"from":"gaming"/.test(r.profiles || "") && /com\.game/.test(r.profiles || ""), "the game profiles are on Gaming's prm.games port in Core");
    ok(w && w.o.on === true && r.native.join() === "0", "Watch starts Core's watch and stops Gaming's own", JSON.stringify({ w: w, native: r.native }));
    const st = await p.evaluate(() => { window.__portPut("tlm.watch", { on: true, game: "com.game" }, "core"); return gpStatus(); });
    ok(st.watch === true && st.active === "com.game", "Gaming shows Core's watch and the active game", JSON.stringify(st));
    const off = await p.evaluate(() => { const n = window.__starts.length; gpSave([]); return window.__starts.slice(n).filter(s => s.kind === "watch").map(s => s.o.on); });
    ok(off.join() === "false", "deleting the last profile switches Core's watch off");
    await ctx.close();
  }

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
