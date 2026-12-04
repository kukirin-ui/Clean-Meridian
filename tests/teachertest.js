/* 3.0.32: Me mode runs only commands that read by themselves (1f09d04), so the failing command here is a read (cat of a
   missing file) and so is the teacher's fix; anything else waits for a tap, which is not what this test is about.
   Chat 3.0.00 Teacher: the online seat teaches the local adapters. A Me mode command fails, the teacher's fix runs and
   passes, and that becomes a "pass" training row with the teacher's name; when its fix fails too, the normal flow goes on.
   In the background a better teacher answer is saved (outcome "teacher") and nothing is shown. A job's outcome goes to
   the answer that holds it. The Instructions sheet keeps the settings; the Adapters page offers the teacher's items.
   node tests/teachertest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 240).replace(/\n/g, " ") : "")); if (!c) fails++; };

function fakes() {
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
  const T = window.__t = { reqs: [], jobs: [], teacherFix: "echo fixed-by-teacher", verdict: "BETTER" };
  const over = window.__mf.over;
  over["MeridianPhone.hasProviderKey"] = function () { return true; };
  over["MeridianPhone.agentStart"] = function (json) {
    const req = JSON.parse(json), id = "t" + T.reqs.length, sys = String(req.messages[0].content || ""); T.reqs.push(req);
    const content = /teacher of a small local model/.test(sys) ? "Run this:\n```termux\n" + T.teacherFix + "\n```\nThat fixes it."
      : /VERDICT/.test(sys) ? "VERDICT: " + T.verdict + "\n---\nThe teacher's own full answer."
      : "Online answer.";
    setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: content } }); }, 20);
    return id;
  };
  let job = null;
  over["MeridianPhone.startJob"] = function (cmd) { T.jobs.push(cmd); const bad = /broken-cmd|teacher-also-broken/.test(cmd); job = { done: true, code: bad ? 1 : 0, out: bad ? "bash: not found\n" : "fine\n" }; return "ok"; };
  over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job || {}); };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakes);
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "off", me: true, mesh: { on: true, models: [model("m2", "Only 2B", 2)] } }, chats: [{ id: "c1", title: "Test", updated: Date.now(), messages: [] }] });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  await p.evaluate(() => { window.meshLoad = function () { return Promise.resolve({ ok: false, msg: "llama-server exited (code 1)" }); }; });

  /* the helpers are the Teacher's own, not a same-named function elsewhere in chat.js */
  const own = await p.evaluate(() => ({
    trace: typeof jobTrace === "function" && jobTrace({ label: "write ~/a.py (checked in the sandbox)" }) === "~/a.py" && jobTrace({ cmd: "pkg install x\nls" }) === "pkg install x",
    seat: !!teacherSeat(), items: (window.teacherItemSlots || []).length
  }));
  ok(own.trace && own.seat && own.items >= 9, "Teacher helpers are in place, the online seat with a key is the teacher", JSON.stringify(own));

  /* a job's outcome goes to the answer that holds it, not to an older open row */
  const att = await p.evaluate(() => {
    localStorage.setItem("meridian-train", JSON.stringify([
      { t: 1, role: "chat", prompt: "old", reply: "an old answer with no command", outcome: null },
      { t: 2, role: "android", prompt: "fix storage", reply: "Run:\n```termux\ntermux-setup-storage\n```", outcome: "unknown" }]));
    const r = trainOutcome(true, "", "termux-setup-storage"), a = trainAll();
    return { role: r && r.role, old: a[0].outcome, now: a[1].outcome, none: trainOutcome(false, "", "never-proposed") };
  });
  ok(att.role === "android" && att.old === null && att.now === "pass" && att.none === null, "a job's outcome goes to the answer that proposed it", JSON.stringify(att));

  /* 1: Me mode command fails → the teacher's fix runs, passes, becomes a training row, and the chain goes on */
  const setFail = async (fix) => p.evaluate((fix) => {
    __t.reqs = []; __t.jobs = []; __t.teacherFix = fix;
    X.me = true; X.teacher = true; meChain = 0;
    localStorage.setItem("meridian-train", JSON.stringify([{ t: Date.now(), role: "code-sh", model: "Only 2B", prompt: "make my backup script work", reply: "```termux\ncat broken-cmd.log\n```", outcome: null }]));
    const c = curChat(); c.messages.push({ role: "user", content: "make my backup script work", ts: Date.now() }, { role: "assistant", content: "```termux\ncat broken-cmd.log\n```", ts: Date.now() });
    saveChats(chats); paint();
    runTermux("cat broken-cmd.log", true);
  }, fix);
  await setFail("echo fixed-by-teacher");
  await p.waitForFunction(() => trainAll().some(r => r.teacher) && !busy, null, { timeout: 15000 }).catch(() => null); await p.waitForTimeout(800);
  const r1 = await p.evaluate(() => {
    const a = trainAll(), t = a.find(r => r.teacher), msgs = curChat().messages, treq = __t.reqs.find(q => /teacher of a small local model/.test(q.messages[0].content));
    return { t: t, first: a[0].outcome, jobs: __t.jobs.slice(0, 2), fixed: msgs.some(m => m.teacher && /Teacher \(.+\) fixed it/.test(m.content)),
      hint: treq ? treq.messages[treq.messages.length - 1].content : "", usd: treq ? ("maxUsdPerTurn" in treq) : false, chain: meChain,
      cont: msgs.some(m => m.role === "user" && /^Output of `echo fixed-by-teacher` \(exit 0\)/.test(m.content)) };
  });
  ok(r1.first === "fail" && r1.t && r1.t.outcome === "pass" && r1.t.role === "code-sh" && /fixed-by-teacher/.test(r1.t.reply) && r1.t.prompt === "make my backup script work",
    "a failed Me mode command: the teacher's fix passes and is a pass row for the same slot and prompt", JSON.stringify(r1.t));
  ok(/broken-cmd/.test(r1.jobs[0]) && /fixed-by-teacher/.test(r1.jobs[1]) && r1.fixed && r1.cont && r1.chain >= 1,
    "the teacher's command ran, the chat says who fixed it, the chain goes on with its output", JSON.stringify({ jobs: r1.jobs, fixed: r1.fixed, cont: r1.cont, chain: r1.chain }));
  ok(/For the teacher only/.test(r1.hint) && /broken-cmd/.test(r1.hint) && /exit 1/.test(r1.hint) && r1.usd, "the teacher sees the failed attempt and its output, with the cost limit", r1.hint);
  const leak = await p.evaluate(() => (trainAll().find(r => r.teacher) || {}).reply || "");
  ok(!/For the teacher only|broken-cmd/.test(leak), "the training row holds no trace of the private hint", leak);

  /* 1b: the teacher's fix fails too → no teacher row, the normal flow with the reason */
  await setFail("cat teacher-also-broken.log");
  await p.waitForFunction(() => curChat().messages.some(m => m.role === "user" && /^Output of `cat broken-cmd\.log` \(exit 1\)/.test(m.content)), null, { timeout: 15000 }).catch(() => null);
  await p.waitForFunction(() => !busy, null, { timeout: 15000 }).catch(() => null); await p.waitForTimeout(300);
  const r2 = await p.evaluate(() => ({ teach: trainAll().filter(r => r.teacher).length, jobs: __t.jobs.slice(0, 2), log: JSON.parse(localStorage.getItem("meridian-chat-melog") || "[]").slice(-4).map(e => e.how).join(" / ") }));
  ok(r2.teach === 0 && /teacher-also-broken/.test(r2.jobs[1] || "") && /teacher/.test(r2.log), "the teacher's fix fails too: no training row, the local model gets the output as before", JSON.stringify(r2));

  /* 1c: teacher off → nothing is asked */
  const r3 = await p.evaluate(async () => {
    X.teacher = false; __t.reqs = []; __t.jobs = [];
    localStorage.setItem("meridian-train", JSON.stringify([{ t: Date.now(), role: "code-sh", prompt: "p", reply: "```termux\ncat broken-cmd.log\n```", outcome: null }]));
    runTermux("cat broken-cmd.log", true); await new Promise(r => setTimeout(r, 1500));
    return __t.reqs.filter(q => /teacher of a small local model/.test(q.messages[0].content)).length;
  });
  await p.waitForFunction(() => !busy, null, { timeout: 15000 }).catch(() => null);
  ok(r3 === 0, "Teacher off: a failure goes on as before, no request to the teacher", r3);

  /* 2: background */
  const r4 = await p.evaluate(async () => {
    X.teacherBg = true; localStorage.setItem("meridian-train", "[]"); const n0 = curChat().messages.length;
    __t.verdict = "BETTER"; teacherBackground("android", "how do I free storage", "delete things"); await new Promise(r => setTimeout(r, 400));
    __t.verdict = "SAME"; teacherBackground("android", "how do I list files", "ls"); await new Promise(r => setTimeout(r, 400));
    X.teacherBg = false; teacherBackground("android", "q3", "a3"); await new Promise(r => setTimeout(r, 300));
    return { rows: trainAll(), shown: curChat().messages.length - n0 };
  });
  ok(r4.rows.length === 1 && r4.rows[0].outcome === "teacher" && r4.rows[0].reply === "The teacher's own full answer." && r4.rows[0].role === "android" && r4.shown === 0,
    "background: a better teacher answer is saved for the slot, SAME and switched off save nothing, nothing shown", JSON.stringify(r4));

  /* settings in the Instructions sheet */
  const r5 = await p.evaluate(() => {
    X.teacher = false; X.teacherBg = false; xsheet = "instructions"; paint();
    const has = !!document.getElementById("xteach") && !!document.getElementById("xteachseat") && !!document.getElementById("xteachbg");
    document.getElementById("xteach").checked = true; document.getElementById("xteachbg").checked = true; document.getElementById("xinstsave").click();
    return { has: has, t: X.teacher, bg: X.teacherBg, saved: JSON.parse(localStorage.getItem("mchat-v17") || "{}").teacher };
  });
  ok(r5.has && r5.t && r5.bg && r5.saved === true, "Instructions › Teacher, seat and background are there and saved", JSON.stringify(r5));

  /* 3: Adapters page offers the teacher's items, the request asks for the library's form, the parts are saved */
  const r6 = await p.evaluate(async () => {
    const html = window.MeridianAdapterPage ? MeridianAdapterPage.body() : "";
    __t.reqs = []; const saved = [];
    window.termuxRun = function (cmd) { saved.push(cmd); const m = cmd.match(/\/(teacher_[\w-]+\.txt)"/); return Promise.resolve({ ok: true, out: "SAVED /x/" + (m ? m[1] : "") }); };
    __mf.over["MeridianPhone.agentStart"] = function (json) { const req = JSON.parse(json), id = "i" + __t.reqs.length; __t.reqs.push(req);
      setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: '{"id":"x-1","question":"What does pkg do?"}' } }); }, 10); return id; };
    await teacherItems("android");
    const q = __t.reqs[0] || { messages: [{}, {}] };
    return { button: /Ask the teacher for 50 items/.test(html), parts: __t.reqs.length, saved: saved.length, sys: /source/.test(q.messages[0].content) && /key_facts/.test(q.messages[0].content),
      branch: /5\.6 Termux/.test(q.messages[1].content), again: /What does pkg do/.test((__t.reqs[1] || { messages: [{}, {}] }).messages[1].content || "") };
  });
  ok(r6.button && r6.parts === 5 && r6.saved === 5 && r6.sys && r6.branch && r6.again, "Adapters page: 50 items in 5 parts in the library's form, saved, no repeats asked", JSON.stringify(r6));

  if (errs.length) ok(false, "page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
