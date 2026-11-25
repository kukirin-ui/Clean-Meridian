/* 3.0.00: Chat's answer speed (docs/claude_handoff_v1.md, section 3), checked in the page and with the start script run in
   a real shell against a stand-in llama-server that refuses the flags a test names (REFUSE="-rea --x").
   1. Thinking per request: plain chat sends enable_thinking false, reasoning_effort "none", cache_prompt and a 1024-token
      cap; with the model's Thinking switch on, only code or a diagnosis the router is sure of (0.6) thinks, capped at 2048.
   2. A reply that is all thinking (empty content, text in reasoning_content) is asked once more with thinking off.
   3. Small talk is answered directly: no web, no cards, no ESCALATE hint; a local model's web query is keywords.
   4. The start script: thinking off is -rea off, stepping down to --reasoning-budget 0, then the template switch, each with
      a NOTE; thinking on has a budget. A refused flag goes alone (adapters, speculative decoding and the rest stay);
      --mlock/--no-mmap are -lm now, with the old flags for an older build.
   5. The route chip says "suggested models"; Stop pressed by the owner reads "Stopped by you."
   node tests/answerspeedtest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

/* a scratch HOME with stand-ins: llama-server refuses each flag in REFUSE the way llama.cpp's common/arg.cpp says it */
function shellRun(script, env) {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "aspeed-")), bin = path.join(T, "bin");
  fs.mkdirSync(bin); fs.mkdirSync(path.join(T, ".meridian"));
  const w = (n, s) => { fs.writeFileSync(path.join(bin, n), "#!/bin/sh\n" + s + "\n"); fs.chmodSync(path.join(bin, n), 0o755); };
  w("llama-server", 'echo "ARGS $*" >> "$HOME/args.log"\nfor r in $REFUSE; do for a in "$@"; do [ "$a" = "$r" ] && { echo "error: invalid argument: $r"; exit 1; }; done; done\ntouch "$HOME/up"; sleep 4');
  w("curl", 'case "$*" in *health*) [ -f "$HOME/up" ] && echo "{\\"status\\":\\"ok\\"}";; *props*) echo "{\\"n_ctx\\":8192}";; *lora-adapters*) echo "[]";; esac; true');
  ["setsid", "termux-wake-lock", "pkill", "taskset"].forEach((n) => w(n, n === "setsid" ? '"$@"' : "true"));
  w("nohup", '"$@"');
  fs.writeFileSync(path.join(T, "s.sh"), script);
  let out = ""; try { out = execFileSync("sh", [path.join(T, "s.sh")], { env: Object.assign({}, process.env, { HOME: T, PATH: bin + ":" + process.env.PATH }, env || {}), timeout: 90000 }).toString(); } catch (e) { out = String(e.stdout || "") + "\nEXIT " + e.status; }
  let args = ""; try { args = fs.readFileSync(path.join(T, "args.log"), "utf8"); } catch (e) { }
  return { out, args, last: args.trim().split("\n").pop() || "" };
}

(async () => {
  const MD = fs.mkdtempSync(path.join(os.tmpdir(), "aspeed-models-"));
  const big = path.join(MD, "Qwen3.5-4B-Q4_K_M.gguf"), ad = path.join(MD, "Qwen3.5-4B.chat.lora.gguf");
  fs.writeFileSync(big, "GGUF....blk.0.attn_q.weight"); fs.writeFileSync(ad, "GGUF");
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "auto", mesh: { on: true, models: [model("a1", "Qwen3.5-4B", 4, { file: big, bytes: 2.7e9 })], loaded: "a1" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);

  /* 1. thinking per request */
  const R = await p.evaluate(() => {
    const bodies = []; window.MeridianWork = Object.assign({}, window.MeridianWork || {}, { start: (k, id, j) => { bodies.push(JSON.parse(JSON.parse(j).body)); return "ok"; }, available: () => "1", cancel: () => { } });
    const m = X.mesh.models[0], req = { messages: [{ role: "user", content: "hi" }], baseUrl: "http://127.0.0.1:8080/v1" };
    m.tune = Object.assign({}, m.tune, { think: false }); turnRoute = { intent: "code", conf: 0.9 }; coreAnswerNow(req, null, cfg, m);
    m.tune = Object.assign({}, m.tune, { think: true }); turnRoute = { intent: "chat", conf: 0.9 }; coreAnswerNow(req, null, cfg, m);
    turnRoute = { intent: "code", conf: 0.4 }; coreAnswerNow(req, null, cfg, m);
    turnRoute = { intent: "code", conf: 0.8 }; coreAnswerNow(req, null, cfg, m);
    coreAnswerNow(Object.assign({}, req, { noThink: true }), null, cfg, m);
    m.tune = Object.assign({}, m.tune, { think: false }); turnRoute = null;
    return bodies.map((x) => ({ t: x.chat_template_kwargs && x.chat_template_kwargs.enable_thinking, e: x.reasoning_effort || "", n: x.max_tokens, c: x.cache_prompt }));
  });
  const off = (x) => x && x.t === false && x.e === "none" && x.n === 1024 && x.c === true;
  ok(off(R[0]) && off(R[1]) && off(R[2]) && off(R[4]), "plain chat, a model with Thinking off, an unsure route and a retry never think; 1024-token cap, prompt cache", JSON.stringify(R));
  ok(R[3] && R[3].t === true && !R[3].e && R[3].n === 2048, "Thinking on and code at 0.8: the model thinks, capped at 2048", JSON.stringify(R[3]));

  /* 1b. a maths or logic word problem thinks too (with the model's Thinking switch on); plain chat with a number does not */
  const TM = await p.evaluate(() => {
    const bodies = []; window.MeridianWork = Object.assign({}, window.MeridianWork || {}, { start: (k, id, j) => { bodies.push(JSON.parse(JSON.parse(j).body)); return "ok"; }, available: () => "1", cancel: () => { } });
    const m = X.mesh.models[0], keep = m.tune; m.tune = Object.assign({}, m.tune, { think: true }); turnRoute = { intent: "question", conf: 0.9 };
    const ask = (q) => coreAnswerNow({ messages: [{ role: "user", content: q + "\n\nmaterial with 1 2 3" }], baseUrl: "http://127.0.0.1:8080/v1" }, null, cfg, m);
    ask("A train goes 120 km in 1.5 hours. How far does it go in 4 hours?"); ask("koliko je jabuka ostalo ako ih je bilo 12 a pojeo sam 5?"); ask("I have 2 cats, say hi to them");
    m.tune = Object.assign({}, keep, { think: false }); ask("How many apples are left if I had 12 and ate 5?"); m.tune = keep; turnRoute = null; live = null; busy = false;
    return bodies.map((b) => b.chat_template_kwargs && b.chat_template_kwargs.enable_thinking);
  });
  ok(TM.join(",") === "true,true,false,false", "a word problem in English or Croatian thinks (Thinking on); a chat line with a number and Thinking off do not", TM.join(","));

  /* 2. all thinking, no answer: one retry with thinking off */
  const T2 = await p.evaluate(async () => {
    const rec = { state: "done", text: JSON.stringify({ choices: [{ message: { content: "", reasoning_content: "Let me think..." } }], usage: {} }) };
    const r1 = coreResult(rec); const seen = []; const orig = window.coreAnswerNow;
    window.coreAnswerNow = function (req) { seen.push(!!req.noThink); return Promise.resolve(seen.length === 1 ? { ok: false, thinkingOnly: true } : { ok: true, content: "Fine." }); };
    const r2 = await coreAnswer({ messages: [] }, null, cfg, null); window.coreAnswerNow = orig;
    userStop = true; const st = coreResult({ state: "cancelled" }).message; userStop = false; const st2 = coreResult({ state: "cancelled" }).message;
    return { r1, r2, seen, st, st2 };
  });
  ok(T2.r1.thinkingOnly && T2.r2.ok && T2.r2.content === "Fine." && T2.seen.join() === "false,true", "an answer that is all thinking is asked once more with thinking off", JSON.stringify(T2.seen));
  ok(T2.st === "Stopped by you." && T2.st2 === "Stopped.", "Stop pressed by the owner reads 'Stopped by you.'");

  /* 3. small talk and the web query */
  const S = await p.evaluate(async () => {
    const webs = []; window.__mf.over["MeridianPhone.webGet"] = function (u) { webs.push(u); return "ERR offline"; };
    const a = await gatherContext("Kako si?", 4, false, false, true), c = await gatherContext("hi, how are you?", 4, false, false, true);
    return { a: a.small && !a.text && !a.web, c: c.small && !c.text, webs: webs.length,
      kw: webKeywords("Can you please search the web for how to write a polite email to my landlord?"), kh: webKeywords("molim te pretraži kako ugasiti phantom process killer") };
  });
  ok(S.a && S.c && S.webs === 0, "small talk (kako si, how are you) is answered directly: no cards, no web", JSON.stringify(S));
  ok(S.kw === "how write polite email landlord" || (!/please|search|can you/i.test(S.kw) && /polite email landlord/.test(S.kw)), "the web query is the message's keywords", S.kw);

  /* 4. the start script */
  const sc = await p.evaluate((ad) => {
    const m = X.mesh.models[0]; X.mesh.adapters = [{ file: ad, slot: "chat" }];
    m.tune = Object.assign({}, m.tune, { think: false, kvu: "on", extra: "--made-up-flag 7" }); const a = meshScript(m);
    m.tune = Object.assign({}, m.tune, { think: true, extra: "" }); const on = meshScript(m);
    m.tune = Object.assign({}, m.tune, { think: false, mlock: "on" }); const lm = meshScript(m), lm2 = (m.tune.mmap = "off", meshOpts(meshTuneFor(m)));
    m.tune = Object.assign({}, m.tune, { mlock: "", mmap: "" });
    return { a, on, lm, lm2 };
  }, ad);
  let valid = true; try { fs.writeFileSync(path.join(os.tmpdir(), "aspeed-start.sh"), sc.a); execFileSync("sh", ["-n", path.join(os.tmpdir(), "aspeed-start.sh")]); } catch (e) { valid = false; }
  ok(valid, "the start script is valid shell");
  const r0 = shellRun(sc.a.replace("--made-up-flag 7", ""));
  ok(/READY/.test(r0.out) && /-rea off/.test(r0.last) && !/reasoning-budget/.test(r0.last), "thinking off: -rea off (the current llama-server switch)", r0.last.slice(0, 200));
  const r1 = shellRun(sc.a, { REFUSE: "-rea --made-up-flag" });
  ok(/READY/.test(r1.out) && /--reasoning-budget 0/.test(r1.last) && !/-rea off/.test(r1.last) && !/made-up-flag/.test(r1.last) && /--lora/.test(r1.last) && /--kv-unified/.test(r1.last) && /--spec-type/.test(r1.last) && !/adapters did not load/.test(r1.out),
    "a refused flag goes alone: -rea steps down to --reasoning-budget 0, the unknown flag goes; adapters, speculative decoding and the rest stay", r1.out.split("\n").filter((l) => /NOTE/.test(l)).join(" / "));
  const r2 = shellRun(sc.a, { REFUSE: "-rea --reasoning-budget" });
  ok(/READY/.test(r2.out) && /--chat-template-kwargs \{"enable_thinking":false\}/.test(r2.last) && /NOTE[^\n]*--reasoning-budget/.test(r2.out), "an older build: the template switch, said in a NOTE", r2.last.slice(0, 220));
  const r3 = shellRun(sc.on, { REFUSE: "--reasoning-budget" });
  ok(/--reasoning-budget 1024/.test(r3.args.split("\n")[0]) && /READY/.test(r3.out) && !/reasoning/.test(r3.last) && /--lora/.test(r3.last), "thinking on: a 1024-token thinking budget; a build without budgets starts without the flag only", r3.last.slice(0, 160));
  const r4 = shellRun(sc.lm, { REFUSE: "-lm" });
  ok(/-lm mmap\+mlock/.test(r4.args.split("\n")[0]) && /--mlock/.test(r4.last) && !/-lm /.test(r4.last) && /older than --load-mode/.test(r4.out) && /-lm mlock/.test(sc.lm2), "mlock/no-mmap are -lm now; an older build gets --mlock", r4.last.slice(0, 160));

  /* 5. the route chip */
  const chip = await p.evaluate(() => ChatMind.chips({ route: { intent: "research", conf: 0.7, plan: { slots: "1+2" } } }, 0));
  ok(/suggested models 1\+2/.test(chip) && !/· models /.test(chip), "the route chip says 'suggested models'", chip.replace(/<[^>]+>/g, "").slice(0, 80));
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
