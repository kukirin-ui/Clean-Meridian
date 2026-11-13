/* The family's shared data in Meridian Core (window.MeridianData -> content://com.meridian.core.data) in the pages:
   - Gaming publishes its commands (tune controls and power profiles with options, each the Core script its Apply runs) and shows
     what others ran there (its inbox), then clears it; it watches its inbox (no polling)
   - Chat: "gaming: list", "gaming: <command> <option>" runs through Chat's own Core client (MeridianAsync.run, the same call as
     Gaming's Apply) and leaves the result in Gaming's inbox; a NullCloud request goes to NullCloud's inbox, nothing is opened;
     Chat's current model is written to Core
   - NullCloud reads Chat's model from Core and takes the note from its inbox
   - learned cards: Core's list joins the app's own; a saved card goes to Core
   The mock behaves like the provider: synchronous calls, a change notice for a watched namespace.
   Phone size 340 x 740, shared bridge mock tests/bridges.js.   node tests/datatest.js   (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

function data(seed) {
  const db = seed || {}, log = [], watched = [];
  window.__db = db; window.__dblog = log; window.__watched = watched;
  const ns = n => (db[n] = db[n] || {});
  const notify = n => { if (watched.indexOf(n) >= 0) setTimeout(function () { if (window.__meridianData) window.__meridianData(n); }, 5); };
  window.MeridianData = {
    available: function () { return "1"; },
    get: function (n, k) { log.push(["get", n, k]); return ns(n)[k] || ""; },
    put: function (n, k, v) { log.push(["put", n, k]); ns(n)[k] = v; notify(n); return "ok"; },
    del: function (n, k) { delete ns(n)[k]; notify(n); return "ok"; },
    list: function (n) { log.push(["list", n]); return JSON.stringify(ns(n)); },
    add: function (n, v) { log.push(["add", n]); const k = Date.now() + "-" + Object.keys(ns(n)).length; ns(n)[k] = v; notify(n); return k; },
    clear: function (n) { log.push(["clear", n]); db[n] = {}; notify(n); return "ok"; },
    watch: function (n) { watched.push(n); return "ok"; }
  };
  window.__runs = [];
  window.MeridianAsync = { state: function () { return "1"; }, live: function () {}, run: function (id, s) { window.__runs.push(s); setTimeout(function () { window.__coreAsync(id, { ok: 1, code: 0, out: "done", err: "" }); }, 10); } };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  async function page(app, seed, extra) {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    p.on("pageerror", e => errs.push(app + " pageerror: " + e.message));
    p.on("console", m => { if (m.type() === "error") errs.push(app + ": " + m.text().slice(0, 160)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(data, seed);
    if (extra) await p.addInitScript(extra.fn, extra.arg);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"), { timeout: 60000 }); await p.waitForTimeout(1500);
    return p;
  }

  // Gaming
  {
    const p = await page("www_gaming", { "inbox.gaming": { "1-0": JSON.stringify({ kind: "result", from: "chat", title: "Performance restriction 0,0", ok: true }) } });
    const r = await p.evaluate(() => { tune.access = tune.access || {}; tune.access.core = true; corePublish(true); return { cmds: JSON.parse(window.__db.commands.gaming || "{}"), toast: (document.querySelector(".toast") || document.getElementById("toast") || {}).textContent || "", inbox: window.__db["inbox.gaming"], watched: window.__watched }; });
    const names = Object.keys(r.cmds), first = r.cmds[names[0]] || {};
    ok(names.length >= 3 && first.opts && Object.values(first.opts).every(s => typeof s === "string" && s.length > 10), "Gaming publishes its commands in Core", names.slice(0, 5).join(", "));
    ok(/Chat ran Performance restriction 0,0 here: done/.test(r.toast) && !Object.keys(r.inbox).length, "Gaming shows what Chat ran there and clears its inbox", r.toast);
    ok(r.watched.indexOf("inbox.gaming") >= 0, "Gaming watches its inbox (no polling)");
    await p.close();
  }

  // Chat
  {
    const cmds = { restrict: { title: "Performance restriction", opts: { "default": "#core\nsettings delete global restricted_device_performance", "0,0": "#core\nsettings put global restricted_device_performance 0,0" }, labels: "default=Default, 0,0=Off" } };
    const p = await page("www", { commands: { gaming: JSON.stringify(cmds) } }, { fn: chatSeed, arg: { chats: [{ id: "c1", title: "Test", updated: Date.now(), messages: [] }] } });
    await p.evaluate(() => { if (!view.id) view.id = JSON.parse(localStorage.getItem("m-chat-threads"))[0].id; });
    const last = () => p.evaluate(() => { const c = JSON.parse(localStorage.getItem("m-chat-threads")).find(x => x.id === view.id) || {}; const m = (c.messages || []).filter(x => x.role === "assistant").pop(); return m ? m.content : ""; });
    const say = async t => { if (await p.$("#xsclose")) await p.click("#xsclose"); await p.fill("#draft", t); await p.click("#send"); await p.waitForTimeout(600); return last(); };
    let a = await say("gaming: list");
    ok(/restrict — Performance restriction \(default=Default, 0,0=Off\)/.test(a), "Chat lists Gaming's commands from Core");
    a = await say("gaming: restrict 0,0");
    const runs = await p.evaluate(() => window.__runs);
    ok(runs.length === 1 && /restricted_device_performance 0,0/.test(runs[0]), "Chat runs the command with its own Core client (MeridianAsync.run)");
    ok(/^_Gaming · restrict 0,0 through Core: done in \d+ ms\._/.test(a), "Chat shows the result", a.split("\n")[0]);
    const inbox = await p.evaluate(() => Object.values(window.__db["inbox.gaming"] || {}).map(JSON.parse));
    ok(inbox.length === 1 && inbox[0].from === "chat" && inbox[0].ok === true && /Performance restriction 0,0/.test(inbox[0].title), "the result waits in Gaming's inbox in Core");
    a = await say("gaming: turbo on");
    ok(/No command gaming turbo on/.test(a), "an unknown command says so");
    await say("nullcloud summarize https://example.com/a");
    const r = await p.evaluate(() => ({ notes: Object.values(window.__db["inbox.nullcloud"] || {}).map(JSON.parse), opened: window.__mf.calls.filter(c => /openNullCloud|openApp/.test(c.method)).length, brain: window.__db.brain && window.__db.brain.chat }));
    ok(r.notes.length === 1 && r.notes[0].url === "https://example.com/a" && r.notes[0].subject === "nullcloud:action=summary" && r.opened === 0, "a NullCloud request goes to NullCloud's inbox, nothing opened", JSON.stringify(r.notes[0]));
    ok(/Left for NullCloud: https:\/\/example.com\/a/.test(await last()), "Chat says where it went");
    ok(typeof r.brain === "string", "Chat's current model is written to Core (brain)");
    ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 340, "Chat fits 340 px");
    await p.close();
  }

  // NullCloud
  {
    const p = await page("www_nullcloud", { brain: { chat: JSON.stringify({ url: "http://127.0.0.1:8080/v1", name: "Big 4B" }) }, "inbox.nullcloud": { "1-0": JSON.stringify({ kind: "note", from: "chat", url: "https://example.com/a", text: "https://example.com/a", subject: "nullcloud:action=summary" }) } },
      { fn: () => { window.__shared = []; Object.defineProperty(window, "ncShared", { configurable: true, set: function (f) { this.__ncs = function (t, s) { window.__shared.push([t, s]); return f(t, s); }; }, get: function () { return this.__ncs; } }); } });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ brain: readBrain(), shared: window.__shared, inbox: window.__db["inbox.nullcloud"], watched: window.__watched }));
    ok(r.brain && r.brain.name === "Big 4B", "NullCloud reads Chat's model from Core", JSON.stringify(r.brain));
    ok(r.shared.length === 1 && r.shared[0][0] === "https://example.com/a" && !Object.keys(r.inbox).length, "NullCloud takes the note from its inbox and clears it");
    ok(r.watched.indexOf("inbox.nullcloud") >= 0, "NullCloud watches its inbox");
    await p.evaluate(() => { MeridianData.add("inbox.nullcloud", JSON.stringify({ kind: "note", from: "chat", url: "https://example.com/b", text: "https://example.com/b" })); });
    await p.waitForTimeout(300);
    ok((await p.evaluate(() => window.__shared.length)) === 2, "a note arriving while NullCloud is open is taken at once (change notice)");
    await p.close();
  }

  // learned cards through Core
  {
    const p = await page("www_parallel", { learned: { cards: JSON.stringify([{ id: "L-core1", title: "From Core", intent: "x", cat: "dev", at: 1 }]) } });
    const r = await p.evaluate(() => {
      const before = MeridianLearn.all().map(c => c.id);
      MeridianLearn.save({ title: "Fix pip ssl error", intent: "pip install fails with SSL error", context: "Termux", method: "pkg install openssl", cat: "dev", sources: ["https://example.com"] });
      return { before: before, core: JSON.parse(window.__db.learned.cards).map(c => c.id) };
    });
    ok(r.before.indexOf("L-core1") >= 0, "Core's learned cards join the app's own", r.before.join(","));
    ok(r.core.length === 2 && r.core.indexOf("L-core1") >= 0, "a saved card goes to Core with the others", r.core.join(","));
    await p.close();
  }

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
