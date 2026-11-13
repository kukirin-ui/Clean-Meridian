/* Chat knows which of the five apps are on the phone (meridian-family.js) and every family path answers plainly instead of
   failing: 1 app (Chat only, no Core, no shared data), 3 apps (Chat + Core + Gaming, helper down, then up), 5 apps (Parallel
   installed but not commandable). Also: the model's RUN_COMMAND line becomes a Run button that waits for a yes, OPEN_APP for a
   missing app shows "not installed" instead of a button, and a Core call that never answers ends with a message, not a hang.
   Desktop Chromium at 340 x 740 with tests/bridges.js; not the phone.   node tests/familytest.js   (needs playwright) */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 160) : "")); if (!c) fails++; };
const PK = { core: "com.meridian.core", chat: "com.meridian.chat", gaming: "com.meridian.shell.gaming", parallel: "com.meridian.parallel", nullcloud: "com.meridian.nullcloud" };

function mocks(o) {
  window.__mf.over["MeridianPhone.appInstalled"] = function (p) { return (o.installed || []).indexOf(p) >= 0; };
  window.__runs = []; window.__confirm = 0;
  window.confirm = function () { window.__confirm++; return o.yes !== false; };
  if (o.data) {
    const db = o.db || {};
    window.__db = db;
    const ns = n => (db[n] = db[n] || {});
    window.MeridianData = { available: function () { return "1"; }, get: function (n, k) { return ns(n)[k] || ""; }, put: function (n, k, v) { ns(n)[k] = v; return "ok"; },
      del: function () { return "ok"; }, list: function (n) { return JSON.stringify(ns(n)); }, add: function (n, v) { const k = "k" + Object.keys(ns(n)).length; ns(n)[k] = v; return k; },
      clear: function () { return "ok"; }, watch: function () { return "ok"; } };
  }
  if (o.async) window.MeridianAsync = { state: function () { return window.__helper ? "1" : "0"; }, live: function () {},
    run: function (id, s) { window.__runs.push(s); if (!window.__silent) setTimeout(function () { window.__coreAsync(id, { ok: 1, code: 0, out: "done", err: "" }); }, 10); } };
  window.__helper = !!o.helper;
}
const CMDS = { restrict: { title: "Performance restriction", opts: { "0,0": "#core\nsettings put global restricted_device_performance 0,0" }, labels: "0,0=Off" } };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  async function chat(o) {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    p.on("pageerror", e => errs.push("pageerror: " + e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(mocks, o);
    await p.addInitScript(chatSeed, { chats: [{ id: "c1", title: "Test", updated: Date.now(), messages: [] }] });
    await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html"), { timeout: 60000 });
    await p.waitForTimeout(1300);
    await p.evaluate(() => { if (!view.id) view.id = "c1"; });
    p.last = () => p.evaluate(() => { const c = JSON.parse(localStorage.getItem("m-chat-threads")).find(x => x.id === view.id) || {}; const m = (c.messages || []).filter(x => x.role === "assistant").pop(); return m ? m.content : ""; });
    p.say = async t => { if (await p.$("#xsclose")) await p.click("#xsclose"); await p.fill("#draft", t); await p.click("#send"); await p.waitForTimeout(500); return p.last(); };
    return p;
  }

  // 1 app: Chat alone (no Core, no shared data, no Core client)
  {
    const p = await chat({ installed: [] });
    const r = await p.evaluate(() => ({ list: MeridianRoster.roster().map(a => a.id + ":" + a.state).join(","), line: MeridianRoster.promptLine("full") }));
    ok(r.list === "core:missing,chat:self,gaming:missing,parallel:missing,nullcloud:missing", "1 app: the roster sees only Chat", r.list);
    ok(/Gaming NOT INSTALLED/.test(r.line) && /Core is missing/.test(r.line) && /No app commands are ready/.test(r.line), "1 app: the model is told what is missing", r.line);
    const brief = await p.evaluate(() => [roomBrief(activeSeat(), false), roomBrief(activeSeat(), true)]);
    ok(brief.every(x => /APPS ON THIS PHONE/.test(x) && /Gaming NOT INSTALLED/.test(x)), "1 app: the live roster is in the model's brief (full and small)");
    ok(/1 of the 5/.test(await p.say("family: apps")), "1 app: family: apps says 1 of 5");
    ok(/1 of the 5/.test(await p.say("which apps are installed?")), "1 app: the plain question gets the roster too");
    ok(/Gaming is not installed on this phone, so Chat did not run anything/.test(await p.say("gaming: list")), "1 app: gaming: says not installed");
    ok(/Parallel is not installed/.test(await p.say("parallel: plan")), "1 app: parallel: says not installed");
    ok(/NullCloud is not installed on this phone, so nothing was sent/.test(await p.say("nullcloud summary https://example.com/a")), "1 app: a NullCloud request says not installed");
    ok(/Meridian Core is not installed/.test(await p.say("core: status")), "1 app: core: status says Core is missing");
    const cat = await p.say("family: commands");
    ok(/not now: Gaming is not installed/.test(cat) && /Parallel does not publish|Parallel is not installed/.test(cat), "1 app: the catalog marks what is not ready and why");
    const pr = await p.evaluate(() => MeridianRoster.proposals("Try this.\nRUN_COMMAND: gaming: restrict 0,0"));
    ok(!pr.cmds.length && /Gaming is not installed/.test(pr.refused[0]) && pr.clean === "Try this.", "1 app: a model's RUN_COMMAND for a missing app is refused, not offered", pr.refused[0]);
    const html = await p.evaluate(() => { const c = chats.find(x => x.id === view.id); c.messages.push({ role: "assistant", content: "Use Gaming.", open: ["gaming"], ts: Date.now(), seat: "M" }); paint(); return document.getElementById("main").innerHTML; });
    ok(!/data-ml-open="com.meridian.shell.gaming"/.test(html) && /Meridian Gaming is not installed on this phone/.test(html), "1 app: OPEN_APP to a missing app shows 'not installed', no Open button");
    ok((await p.evaluate(() => window.__mf.calls.filter(c => /openApp|openNullCloud/.test(c.method)).length)) === 0, "1 app: nothing was opened");
    await p.context().close();
  }

  // 3 apps: Chat + Core + Gaming; shared data on, helper first down
  {
    const p = await chat({ installed: [PK.core, PK.gaming], data: true, async: true, helper: false, db: { commands: { gaming: JSON.stringify(CMDS) } } });
    const list = await p.evaluate(() => MeridianRoster.roster().filter(a => a.installed).map(a => a.id).join(","));
    ok(list === "core,chat,gaming", "3 apps: the roster sees Core, Chat, Gaming", list);
    ok(/3 of the 5/.test(await p.say("family: apps")) , "3 apps: family: apps says 3 of 5");
    let a = await p.say("gaming: restrict 0,0");
    ok(/helper is not running/.test(a) && (await p.evaluate(() => window.__runs.length)) === 0, "3 apps: helper down → plain message, nothing run", a);
    await p.evaluate(() => { window.__helper = true; });
    a = await p.say("gaming: restrict 0,0");
    ok(/^_Gaming · restrict 0,0 through Core: done/.test(a) && (await p.evaluate(() => window.__runs.length)) === 1, "3 apps: helper up → the Gaming command runs through Core", a.split("\n")[0]);
    ok(/NullCloud is not installed/.test(await p.say("nullcloud: summary https://example.com/b")), "3 apps: nullcloud: (colon form) says not installed, not 'no commands from NullCloud'");
    // Core never answers: ends with a message, the chat is usable again
    await p.evaluate(() => { window.__silent = true; });
    const r = await p.evaluate(() => coreRunTimed("echo x", 300));
    ok(r.ok === 0 && /No answer from Meridian Core in 1 s/.test(r.err), "3 apps: a Core call that never answers times out with a message", r.err);
    await p.context().close();
  }

  // 5 apps: Parallel installed but not commandable; the model's Run button waits for a yes
  {
    const p = await chat({ installed: Object.values(PK), data: true, async: true, helper: true, db: { commands: { gaming: JSON.stringify(CMDS) } } });
    ok(/5 of the 5/.test(await p.say("family: apps")), "5 apps: family: apps says 5 of 5");
    let a = await p.say("parallel: plan build llama");
    ok(/Parallel is installed but does not publish commands yet/.test(a) && /Nothing ran/.test(a), "5 apps: Parallel says it is not commandable yet", a);
    const line = await p.evaluate(() => MeridianRoster.promptLine("full"));
    ok(/RUN_COMMAND/.test(line) && /gaming: <command> <option>/.test(line) && /Parallel cannot be commanded yet/.test(line), "5 apps: the model gets the ready commands and the Parallel limit", line);
    await p.evaluate(() => { const c = chats.find(x => x.id === view.id); const pr = MeridianRoster.proposals("Lower the limit.\nRUN_COMMAND: gaming: restrict 0,0"); c.messages.push({ role: "assistant", content: pr.clean, cmds: pr.cmds, ts: Date.now(), seat: "M" }); paint(); });
    ok((await p.evaluate(() => window.__runs.length)) === 0, "5 apps: a proposed command does not run by itself");
    await p.click('[data-xruncmd="gaming: restrict 0,0"]'); await p.waitForTimeout(600);
    const st = await p.evaluate(() => ({ runs: window.__runs.length, confirm: window.__confirm }));
    ok(st.confirm === 1 && st.runs === 1 && /^_Gaming · restrict 0,0 through Core: done/.test(await p.last()), "5 apps: Run asks for a yes, then runs through Core", JSON.stringify(st));
    ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 340, "5 apps: Chat fits 340 px");
    await p.context().close();
  }
  // a declined confirm runs nothing
  {
    const p = await chat({ installed: Object.values(PK), data: true, async: true, helper: true, yes: false, db: { commands: { gaming: JSON.stringify(CMDS) } } });
    await p.evaluate(() => { const c = chats.find(x => x.id === view.id); c.messages.push({ role: "assistant", content: "x", cmds: ["gaming: restrict 0,0"], ts: Date.now(), seat: "M" }); paint(); });
    await p.click('[data-xruncmd="gaming: restrict 0,0"]'); await p.waitForTimeout(400);
    ok((await p.evaluate(() => window.__runs.length)) === 0, "a No on the confirm runs nothing");
    await p.context().close();
  }

  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
