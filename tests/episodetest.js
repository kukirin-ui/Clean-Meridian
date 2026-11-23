/* 3.0.00 the record is Core's: work goes to Core's Mind as episodes (Core: Episodes.java, Mind.episode / Mind.episodes).
   Chat's answers and runs, the teacher's fixes and Parallel's Sandbox repairs and Code on request parts all land in one store;
   a result comes later by id; work Core could not take is sent again; the training export reads every app's work from Core.
   A stand-in Core (same rules as Episodes.java) answers MeridianData.mind. node tests/episodetest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 260).replace(/\n/g, " ") : "")); if (!c) fails++; };

/* the stand-in Core: the episode rules of Episodes.java and the two Mind operations; app = the calling app */
function fakeCore(app) {
  const C = window.__core = { eps: [], calls: [], away: false, n: 0 };
  const norm = s => String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
  const trust = (rw, ev) => { const e = !!String(ev || "").trim(); return e && rw >= 0.999 ? "VERIFIED" : e && rw >= 0 && rw <= 0.001 ? "UNVERIFIED" : !e && rw >= 0.5 ? "INFERRED" : "UNVERIFIED"; };
  const mind = function (op, json) {
    const a = JSON.parse(json || "{}"); C.calls.push({ op: op, a: a });
    if (C.away) return "";
    if (op === "stats") return JSON.stringify({ ok: true });
    if (op === "episode") {
      const rw = a.reward == null ? -1 : a.reward;
      if (a.id && a.prompt == null) {
        const e = C.eps.find(x => x.id === a.id); if (!e) return JSON.stringify({ ok: false, why: "no episode " + a.id });
        if (e.app !== app) return JSON.stringify({ ok: false, why: "an app gives the result of its own episodes only" });
        e.reward = rw; e.evidence = a.evidence || ""; e.trust = trust(rw, e.evidence); return JSON.stringify({ ok: true, id: e.id, trust: e.trust });
      }
      if (!/^[a-z][a-z0-9-]{0,31}$/.test(a.slot || "") || !String(a.prompt || "").trim() || !String(a.reply || "").trim()) return JSON.stringify({ ok: false, why: "slot, prompt and reply are required" });
      const key = a.slot + "|" + norm(a.prompt) + "|" + norm(a.reply), same = C.eps.find(x => x.key === key);
      if (same) return JSON.stringify({ ok: true, id: same.id, dup: "exact" });
      const e = { n: ++C.n, id: "e-" + C.n, app: app, slot: a.slot, model: a.model || "", teacher: a.teacher || "", prompt: a.prompt, reply: a.reply, reward: rw, evidence: a.evidence || "", trust: trust(rw, a.evidence), key: key, at: Date.now() };
      C.eps.push(e); return JSON.stringify({ ok: true, id: e.id, trust: e.trust });
    }
    if (op === "episodes" && a.q) {   /* the most similar work (Core: BM25 over prompts), with Core's filters */
      const words = s => (String(s).toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 1);
      const qw = words(a.q), rank = ["UNVERIFIED", "INFERRED", "SOURCE", "OBSERVED", "VERIFIED"];
      const rows = C.eps.filter(e => (!a.slot || e.slot === a.slot) && rank.indexOf(e.trust) >= rank.indexOf(a.minTrust || "UNVERIFIED"))
        .map(e => ({ e: e, s: words(e.prompt).filter(w => qw.indexOf(w) >= 0).length })).filter(x => x.s > 0).sort((x, y) => y.s - x.s).slice(0, a.limit || 10);
      return JSON.stringify({ ok: true, rows: rows.map(x => Object.assign({}, x.e, { key: undefined })) });
    }
    if (op === "episodes") {
      const since = a.since || 0, lim = a.limit || 100, rows = C.eps.filter(e => e.n > since).slice(0, lim);
      return JSON.stringify({ ok: true, rows: rows.map(e => Object.assign({}, e, { key: undefined })), next: rows.length ? rows[rows.length - 1].n : since, more: rows.length >= lim });
    }
    return JSON.stringify({ ok: false, why: "unknown" });
  };
  window.MeridianData = new Proxy({ mind: mind }, { get: (t, k) => k in t ? t[k] : (typeof k === "string" ? function () { return ""; } : undefined) });
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));

  /* ---------- Chat ---------- */
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push("chat: " + e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakeCore, "chat");
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "off", me: true, mesh: { on: true, models: [model("m2", "Only 2B", 2)] } }, chats: [{ id: "c1", title: "T", updated: Date.now(), messages: [] }] });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);

  const c1 = await p.evaluate(() => {
    localStorage.setItem("meridian-train", "[]"); __core.eps = []; __core.n = 0;
    trainLog({ t: Date.now(), role: "android", model: "Only 2B", prompt: "fix storage permission", reply: "Run:\n```termux\ntermux-setup-storage\n```", outcome: null });
    const sent = JSON.parse(JSON.stringify(__core.eps));
    const row = trainOutcome(true, "", "termux-setup-storage", "termux exit 0 · termux-setup-storage");
    return { sent: sent, after: __core.eps[0], eid: (trainAll()[0] || {}).eid, row: !!row };
  });
  ok(c1.sent.length === 1 && c1.sent[0].slot === "android" && c1.sent[0].reward === -1 && c1.eid === c1.sent[0].id,
    "Chat: an answer goes to Core as an episode at once (result not known yet)", JSON.stringify(c1.sent[0]));
  ok(c1.row && c1.after.reward === 1 && c1.after.trust === "VERIFIED" && /termux exit 0/.test(c1.after.evidence),
    "Chat: the run's result follows by id, with the run as evidence: VERIFIED in Core", JSON.stringify({ reward: c1.after.reward, trust: c1.after.trust, ev: c1.after.evidence }));

  const c2 = await p.evaluate(() => {
    __core.away = true;
    trainLog({ t: Date.now(), role: "chat", model: "Only 2B", prompt: "what is a GGUF file", reply: "A model file format for llama.cpp.", outcome: "unknown" });
    const kept = trainAll().slice(-1)[0], n0 = __core.eps.length;
    __core.away = false;
    trainLog({ t: Date.now(), role: "fixer-shell", model: "Seat 1", teacher: "Seat 1", prompt: "make backup work", reply: "```termux\nsh b.sh\n```", outcome: "pass", ev: "termux exit 0 · sh b.sh" });
    trainLog({ t: Date.now(), role: "Bad Slot!", prompt: "x", reply: "y", outcome: "unknown" });
    const calls = __core.calls.length; trainSync(); const again = __core.calls.length - calls;
    return { keptNoId: !kept.eid, n0: n0, eps: __core.eps.map(e => e.slot + ":" + e.trust), bad: trainAll().slice(-1)[0].bad || "", again: again };
  });
  ok(c2.keptNoId && c2.eps.indexOf("chat:UNVERIFIED") >= 0 && c2.eps.indexOf("fixer-shell:VERIFIED") >= 0,
    "Chat: work Core could not take stays with Chat and is sent on the next write; the teacher's passing fix is VERIFIED", JSON.stringify(c2.eps));
  ok(/slot/.test(c2.bad) && c2.again === 0, "Chat: a row Core refuses for what it is is marked, not sent again and again", JSON.stringify({ bad: c2.bad, again: c2.again }));
  /* a Core older than episodes: rows wait for the new Core, they are not marked refused */
  const c2b = await p.evaluate(() => {
    const real = MeridianData.mind; window.MeridianData = new Proxy({ mind: function (op, j) { return op === "episode" ? JSON.stringify({ ok: false, why: "unknown Mind method mind.episode" }) : real(op, j); } }, { get: (t, k) => k in t ? t[k] : function () { return ""; } });
    trainLog({ t: Date.now(), role: "net", prompt: "open port 8080", reply: "```termux\nss -ltn\n```", outcome: "unknown" });
    const r = trainAll().slice(-1)[0]; window.MeridianData = new Proxy({ mind: real }, { get: (t, k) => k in t ? t[k] : function () { return ""; } });
    trainSync(); const r2 = trainAll().slice(-1)[0];
    return { bad: r.bad || "", eid: r.eid || "", later: r2.eid || "" };
  });
  ok(!c2b.bad && !c2b.eid && !!c2b.later, "Chat: with a Core older than episodes, rows wait and go once the new Core answers", JSON.stringify(c2b));
  /* Core away with many rows waiting: one call per pass, not one per row (each is a blocking call on the page) */
  const c2c = await p.evaluate(() => {
    __core.away = true; const a = trainAll();
    for (let i = 0; i < 40; i++) a.push({ t: Date.now(), role: "chat", prompt: "q" + i, reply: "a" + i, outcome: "unknown" });
    localStorage.setItem("meridian-train", JSON.stringify(a));
    const n0 = __core.calls.length; trainSync(); const calls = __core.calls.length - n0;
    __core.away = false; trainSync();
    return { calls: calls, left: trainAll().filter(r => !r.eid && !r.bad).length };
  });
  ok(c2c.calls === 1 && c2c.left === 0, "Chat: Core away stops the pass at the first call; all rows go once it is back", JSON.stringify(c2c));

  /* the export reads every app's work from Core (Parallel's too), leaves failed work out, writes per slot in parts */
  const c3 = await p.evaluate(async () => {
    __core.eps.push({ n: ++__core.n, id: "e-p1", app: "parallel", slot: "code-py", model: "sandbox", teacher: "", prompt: "This Python program fails.", reply: "a.py\n```python\nprint(1)\n```", reward: 1, evidence: "sandbox c1: passed", trust: "VERIFIED", at: Date.now() });
    __core.eps.push({ n: ++__core.n, id: "e-f1", app: "chat", slot: "code-sh", model: "m", teacher: "", prompt: "p", reply: "bad", reward: 0, evidence: "termux exit 1", trust: "UNVERIFIED", at: Date.now() });
    const cmds = []; window.termuxRun = function (cmd) { cmds.push(cmd); return Promise.resolve({ ok: true, out: "PART_OK" }); };
    await trainExport();
    const files = {}; cmds.forEach(c => { const f = (c.match(/train_([a-z-]+)_\d+\.jsonl/) || [])[1], b64 = (c.match(/printf %s '([^']*)'/) || [])[1]; if (f && b64) files[f] = (files[f] || "") + decodeURIComponent(escape(atob(b64))); });
    return { slots: Object.keys(files).sort(), py: files["code-py"] || "", sh: files["code-sh"] || "" };
  });
  const py = (c3.py.split("\n")[0] ? JSON.parse(c3.py.split("\n")[0]) : {});
  ok(c3.slots.indexOf("code-py") >= 0 && py.app === "parallel" && py.trust === "VERIFIED" && py.outcome === "pass" && !c3.sh,
    "Chat's export: every app's episodes from Core (Parallel's repair included), failed work left out", JSON.stringify({ slots: c3.slots, py: py.app + " " + py.trust }));
  /* worked examples: a turn's context carries the most similar VERIFIED work for its slot, never unverified work */
  const c4 = await p.evaluate(async () => {
    __core.eps = []; __core.n = 0;
    const put = (slot, prompt, reply, trust) => __core.eps.push({ n: ++__core.n, id: "e-" + __core.n, app: "chat", slot: slot, model: "m", teacher: "", prompt: prompt, reply: reply, reward: trust === "VERIFIED" ? 1 : -1, evidence: trust === "VERIFIED" ? "termux exit 0" : "", trust: trust, at: 1 });
    put("android", "termux storage permission denied when opening Download", "Run:\n```termux\ntermux-setup-storage\n```", "VERIFIED");
    put("android", "termux storage permission denied unverified guess", "```termux\nchmod 777 /sdcard\n```", "UNVERIFIED");
    put("android", "termux storage permission denied huge answer", "x".repeat(2000), "VERIFIED");
    curRole = "android";
    const big = await gatherContext("termux says storage permission denied in Download", 8, false, false);
    const tiny = await gatherContext("termux says storage permission denied in Download", 1, false, true);
    return { big: big.text, ex: big.examples, tiny: tiny.text, tinyEx: tiny.examples };
  });
  ok(/Worked examples from Core/.test(c4.big) && /termux-setup-storage/.test(c4.big) && !/chmod 777/.test(c4.big) && c4.ex.indexOf("e-1") >= 0,
    "a turn carries the most similar VERIFIED work as worked examples; unverified work never", JSON.stringify(c4.ex));
  ok(c4.tinyEx.length === 1 && c4.tinyEx[0] === "e-1" && !/xxxxxxxxxx/.test(c4.tiny),
    "a tiny model gets one example within its room; an answer too long for it is skipped, not cut", JSON.stringify(c4.tinyEx));

  if (errs.length) ok(false, "page errors", errs.join(" | "));

  /* ---------- Parallel: a proven repair reaches Core even when the disk copy fails ---------- */
  const q = await b.newPage({ viewport: { width: 380, height: 800 }, reducedMotion: "reduce" });
  const errs2 = []; q.on("pageerror", e => errs2.push("parallel: " + e.message));
  await q.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await q.addInitScript(fakeCore, "parallel");
  await q.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await q.waitForTimeout(900);
  const r1 = await q.evaluate(async () => {
    const S = window.MeridianSandbox; if (!S) return { none: true };
    window.__mf.over["MeridianPhone.startJob"] = function () { return "error"; };   /* Termux not reachable: the files cannot be kept */
    const cs = { id: "case-ep1", lang: "python", error: { text: "NameError: name 'totl' is not defined" }, expect: "6",
      files: [{ path: "main.py", clean: "print(sum([1,2,3]))\n", broken: "totl = 0\nprint(total)\n" }] };
    const res = await Promise.race([S.keep(cs, [{ path: "main.py", text: "total = sum([1,2,3])\nprint(total)\n" }], "model:Qwen"), new Promise(r => setTimeout(() => r({ timeout: true }), 8000))]);
    const e = __core.eps[0] || {};
    const same = S.episode("python", "write hello", S.fenced([{ path: "h.py", text: "print('hi')\n" }], "python"), "sandbox: tests passed after 1 run(s)", "local");
    return { kept: res.ok, ep: res.episode, slot: e.slot, trust: e.trust, ev: e.evidence, model: e.model, prompt: e.prompt, reply: e.reply, part: same.ok && __core.eps[1].slot };
  });
  ok(!r1.none && r1.slot === "code-py" && r1.trust === "VERIFIED" && /sandbox case-ep1: passed/.test(r1.ev) && r1.model === "model:Qwen" && !!r1.ep,
    "Parallel: a repair the Sandbox proved is a VERIFIED episode in Core, even when the files could not be kept on disk", JSON.stringify({ kept: r1.kept, slot: r1.slot, trust: r1.trust, ev: r1.ev, ep: r1.ep }));
  ok(/^This Python program fails\.\n\nError:\nNameError/.test(r1.prompt || "") && /Expected output:\n6/.test(r1.prompt) && /Fix it\. Reply with every file you change, in full\.$/.test(r1.prompt) && /^main\.py\n```python\ntotal = sum/.test(r1.reply || ""),
    "Parallel: the episode has the training form proven_to_train used (failing program and error -> changed files)", (r1.prompt || "").slice(0, 120));
  ok(r1.part === "code-py", "Parallel: a Code on request part goes to Core the same way (its slot by language)", r1.part);
  if (errs2.length) ok(false, "page errors", errs2.join(" | "));

  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
