/* Chat's local answers on a small model: the request fits the real context, the rules go as a system message,
   repeated rules are taken out, a context error steps up to the next bigger model in plain words, a chat template that
   refuses the system message gets the rules in the first user message, Phone and model shows the real context and the
   last prompt tokens, and a context change restarts llama-server.
   Phone size 340 x 740, shared bridge mock tests/bridges.js; a fake llama-server load answers READY with NCTX, and the
   model answers are scripted.   node tests/contexttest.js   (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { withCorePack } = require("./corepack");   /* 3.0.00: the pack is in Core; this plays Core's mirror */
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");

/* runs after bridges.js: Termux loads a model and reports its context; the model answers from a script */
function fakes() {
  window.__t = { reqs: [], answers: [], jobs: [], nctx: 2048 };
  let job = { done: true, out: "ok\n", code: 0 };
  window.__mf.over["MeridianPhone.startJob"] = function (script) {
    window.__t.jobs.push(String(script));
    job = /(^|\n)F=/.test(String(script)) ? { done: true, out: "READY\nBACKEND gpu\nNCTX " + window.__t.nctx + "\n", code: 0 } : { done: true, out: "ok\n", code: 0 };
    return "ok";
  };
  window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
  window.__mf.over["MeridianPhone.hasProviderKey"] = function () { return "1"; };
  window.__mf.over["MeridianPhone.agentStart"] = function (json) {
    const req = JSON.parse(json), id = "t" + window.__t.reqs.length;
    window.__t.reqs.push(req.messages);
    let a = window.__t.answers.shift(); if (a == null) a = "(no scripted answer)";
    const result = typeof a === "string" ? { ok: true, content: a } : a;
    setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: result }); }, 30);
    return id;
  };
}
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const est = list => Math.ceil(list.reduce((n, x) => n + String(typeof x.content === "string" ? x.content : JSON.stringify(x.content)).length + 8, 0) / 3.2);

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await withCorePack(p);
  await p.addInitScript(fakes);
  /* a long earlier conversation, so the history has to be cut to fit 2048 tokens */
  const long = [];
  for (let k = 0; k < 16; k++) long.push({ role: k % 2 ? "assistant" : "user", content: "Earlier message " + k + ": " + "words ".repeat(330), ts: 1 });
  await p.addInitScript(chatSeed, {
    x: { choice: "local", web: "off", mesh: { on: true, models: [model("t1", "Tiny 1.1B", 1.1), model("g1", "Big 4B", 4)] } },
    chats: [{ id: "ca", title: "Long chat", updated: Date.now(), messages: long }],
    /* one online seat that does not stay in, so only the local model answers */
    cfg: { activeSeat: "clerk", seats: [{ id: "clerk", name: "Clerk", stay: false, mode: "online", provider: "groq", model: "openai/gpt-oss-120b" }] }
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const closeSheet = async () => { while (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(150); } };
  const menu = async () => { await closeSheet(); if (!(await p.isVisible('[data-xgo="new"]'))) { await p.click("#xmenu"); await p.waitForTimeout(200); } };
  async function ask(text, answers) {
    await p.evaluate(a => { window.__t.answers = a; window.__t.reqs = []; window.__t.jobs = []; }, answers);
    await closeSheet(); await p.fill("#draft", text); await p.click("#send");
    await p.waitForFunction(() => !window.__t.answers.length && !document.getElementById("stop") && !!document.getElementById("send"), null, { timeout: 20000 });
    await p.waitForTimeout(300);
    return p.evaluate(() => ({ reqs: window.__t.reqs, jobs: window.__t.jobs, X: JSON.parse(localStorage.getItem("mchat-v17")),
      last: (JSON.parse(localStorage.getItem("m-chat-threads")).find(c => c.id === view.id).messages.filter(m => m.role === "assistant").pop() || {}).content || "" }));
  }
  const mod = (r, id) => r.X.mesh.models.find(m => m.id === id);

  // 1. "hi" on Tiny (real context 2048): the request fits, the rules are one short system message, the history is cut
  await menu(); await p.click('[data-open="ca"]'); await p.waitForTimeout(250);
  let reply = "Hi! How can I help?";
  let r = await ask("hi", [{ ok: true, content: reply, tokens: 1400 }]);
  const m0 = r.reqs[0] || [];
  ok(/Tiny-1\.1B/.test(r.jobs.join("\n")) && /-np 1/.test(r.jobs.join("\n")), "Tiny is loaded, with one slot (-np 1)");
  ok(m0[0] && m0[0].role === "system" && !/TREE PROTOCOL|\[Instructions/.test(m0[0].content) && m0[0].content.split("\n").length <= 4, "the rules are a short system message", m0[0] ? m0[0].content.split("\n").length + " lines" : "none");
  ok(!m0.some(x => x.role === "user" && /\[Instructions for the whole chat\]/.test(x.content)), "no '[Instructions for the whole chat]' label in user text");
  ok(est(m0) <= 2048 - 512 - 600, "the request fits 2048 tokens with room for the reply and the native part", "about " + est(m0) + " tokens, " + m0.length + " messages");
  ok(m0.length < long.length + 2, "the oldest history was cut", m0.length + " of " + (long.length + 2) + " messages");
  ok(r.last === reply, "the answer is shown as given");
  const t1 = mod(r, "t1");
  ok(t1.nctx === 2048, "the real context is read from llama-server (NCTX)", "nctx=" + t1.nctx);
  ok(t1.lastPrompt && t1.lastPrompt.tokens === 1400 - Math.ceil(reply.length / 3.2) && typeof t1.overhead === "number", "prompt tokens and the native overhead are learned from the reply", JSON.stringify({ lastPrompt: t1.lastPrompt, overhead: t1.overhead }));

  // 2. a reply that starts by repeating the rules: only the real answer is shown
  r = await ask("hello there", ["[Instructions for the whole chat]\nTalk like a friendly person. Answer the message directly and briefly. A greeting gets a short greeting back.\nHello! What would you like to do?"]);
  ok(r.last === "Hello! What would you like to do?", "repeated rules are taken out", JSON.stringify(r.last));

  // 3. Tiny's context is too small: Big 4B answers, the note is in plain words, no JSON
  const ERR = 'HTTP 400: {"error":{"code":400,"message":"request (2071 tokens) exceeds the available context size (2048 tokens), try increasing it","type":"exceed_context_size_error","n_prompt_tokens":2071,"n_ctx":2048}}';
  r = await ask("hi", [{ ok: false, message: ERR }, "Answer from the big model."]);
  ok(/^_Tiny 1\.1B's context was too small \(2048 tokens\); Big 4B answered\._/.test(r.last) && /Answer from the big model\./.test(r.last), "step-up to Big 4B with a plain-words note", JSON.stringify(r.last.slice(0, 100)));
  ok(!/\{|exceed_context_size_error|HTTP 400/.test(r.last), "no raw error shown");
  ok(/Big-4B/.test(r.jobs.join("\n")), "Big 4B was loaded");
  const t1b = mod(r, "t1");
  ok(t1b.lastPrompt && t1b.lastPrompt.exact && t1b.lastPrompt.tokens === 2071, "the error's prompt token count is kept as exact", JSON.stringify(t1b.lastPrompt));

  // 4. no bigger model: a plain message, no JSON. From here "Who answers" is locked to Big 4B, whose server reports 4096.
  await p.evaluate(() => { window.__t.nctx = 4096; });
  await p.evaluate(() => { drawerOpen = false; xsheet = "mesh"; paint(); }); await p.waitForTimeout(300);
  /* "Who answers" is slot 1 on the Tweaks page since 7b582ed: Big 4B as 1 locks it */
  await p.evaluate(() => { const i = X.mesh.models.findIndex(m => m.id === "g1"); document.querySelector('[data-pwput="8080|' + X.mesh.models[i].id + '"]').click(); });
  await p.waitForTimeout(200); await closeSheet();
  /* since 7b582ed a chosen model is never swapped: its full context grows once and the model reloads, with a plain-words note */
  r = await ask("hi", [{ ok: false, message: ERR.replace('"n_ctx":2048', '"n_ctx":4096').replace("(2048 tokens)", "(4096 tokens)") }, "Answer with more room."]);
  ok(/^_Big 4B's context was raised to 8192 tokens; Big 4B answered\._/.test(r.last) && /Answer with more room\./.test(r.last) && !/\{|exceed_context_size_error|HTTP 400/.test(r.last), "the chosen model keeps answering: its context grows once, said in plain words", JSON.stringify(r.last));

  // 5. a chat template that refuses a second system message: the rules move into the first user message, once per model
  r = await ask("hi", [{ ok: false, message: 'HTTP 500: {"error":{"message":"Conversation roles must alternate user/assistant/user/assistant/..."}}' }, "Fine, thanks."]);
  const second = r.reqs[1] || [];
  ok(r.last === "Fine, thanks." && second.length && second[0].role !== "system", "template refusal: asked again without the system message", second[0] ? second[0].role : "none");
  ok(second.some(x => x.role === "user" && /^You are (the )?Meridian/.test(x.content)), "the rules are at the top of the first user message, no label");
  ok(mod(r, "g1").sysInUser === true, "remembered for that model");

  // 6. Tweaks › llama.cpp › Run shows the real context and the last prompt tokens (3.0.35)
  await closeSheet(); await p.evaluate(() => { PhonePage.section("run"); X.llamaPort = 8080; xsheet = "phone"; paint(); }); await p.waitForTimeout(300);
  const ph = await p.evaluate(() => ({ c: (document.getElementById("xctxline") || {}).textContent || "", l: (document.getElementById("xpromptline") || {}).textContent || "" }));
  ok(/Context: 4096 tokens \(read from llama-server; setting 8192\)/.test(ph.c), "Phone and model: real context", ph.c);
  ok(/Last answer: /.test(ph.l), "Phone and model: last answer's prompt tokens", ph.l);

  // 7. changing Context on the loaded model restarts llama-server with it, and says so
  await closeSheet(); await p.evaluate(() => { drawerOpen = false; xsheet = "mesh"; paint(); PhonePage.section("run"); paint(); }); await p.waitForTimeout(300);   /* Tweaks › llama.cpp (3.0.00) */
  await p.evaluate(() => { window.__t.jobs = []; window.__t.nctx = 6144; });
  const idx = await p.evaluate(() => JSON.parse(localStorage.getItem("mchat-v17")).mesh.models.findIndex(m => m.id === "g1"));
  await p.evaluate(i => { const el = document.querySelector('[data-xmt="' + i + '|ctx"]'); el.value = "6144"; el.dispatchEvent(new Event("change")); }, idx);
  const toast1 = await p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
  await p.waitForTimeout(1500);
  const jobs = await p.evaluate(() => window.__t.jobs.join("\n"));
  const toast2 = await p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
  ok(/Restarting Big 4B with context 6144/.test(toast1), "says it restarts", toast1);
  ok(/Big-4B/.test(jobs) && / -c 6144 /.test(jobs), "llama-server restarted with -c 6144");
  ok(/Big 4B restarted\. Real context: 6144 tokens\./.test(toast2), "reports the real context after the restart", JSON.stringify(toast2));

  ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 340, "no sideways scroll at 340 px");
  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
