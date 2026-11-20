/* Chat to-do 3: a LESSON line from the model is also saved as a learned card (category = the lesson's branch),
   and the same lesson again improves that card instead of adding a second one. Phone size 340 x 740,
   shared bridge mock tests/bridges.js with a scripted model.   node tests/lessontest.js   (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");

function fakes() {
  window.__t = { answers: [] };
  window.__mf.over["MeridianPhone.hasProviderKey"] = function () { return "1"; };
  window.__mf.over["MeridianPhone.agentStart"] = function () {
    const id = "t" + Date.now(), content = window.__t.answers.shift() || "(no scripted answer)";
    setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: content } }); }, 30);
    return id;
  };
}
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakes);
  /* online answers, web search off; Chat starts with these settings (tests/chatseed.js) */
  await p.addInitScript(chatSeed, { x: { choice: "online", web: "off", engine: "ddg" } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  const closeSheet = async () => { while (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(150); } };
  async function ask(text, answer) {
    await p.evaluate(a => { window.__t.answers = [a]; for (const k in window.__mf.files) delete window.__mf.files[k]; }, answer);
    await closeSheet(); await p.fill("#draft", text); await p.click("#send");
    await p.waitForFunction(() => !window.__t.answers.length && !document.getElementById("stop") && !!document.getElementById("send"), null, { timeout: 20000 });
    await p.waitForTimeout(700);   /* lessons are written 300 ms after the answer */
    return p.evaluate(() => ({ files: Object.keys(window.__mf.files), learned: JSON.parse(localStorage.getItem("m-learned") || "[]") }));
  }
  const LESSON = "Run termux-wake-lock before a long build, or Android stops it when the screen is off.";

  let r = await ask("Why does my long build in Termux stop when the screen turns off?", "Android pauses Termux in the background.\n\nLESSON [5]: " + LESSON);
  ok(r.files.some(f => /meridian-library\/lessons\/5\/.+\.md$/.test(f)), "the lesson file is still written to lessons/5", r.files.join(" "));
  ok(r.learned.length === 1 && r.learned[0].method === LESSON && r.learned[0].category === "branch-5" && r.learned[0].from === "lesson", "the lesson is a learned card, category branch-5", JSON.stringify(r.learned.map(c => [c.id, c.category, c.grade, c.from])));
  ok(r.files.some(f => /meridian-library\/learned\/branch-5\/.+\.md$/.test(f)) && r.files.some(f => /learned\/INDEX\.md$/.test(f)), "card and INDEX.md written to learned/branch-5");
  const shown = await p.evaluate(() => document.body.innerText);
  ok(!/LESSON \[5\]/.test(shown), "the LESSON line is not shown in the answer");

  r = await ask("My Termux build stops when the screen is off, why?", "Same cause as before.\n\nLESSON [5]: " + LESSON);
  /* uses is counted per app since the shared library (meridian-learn.js): { chat: 2 } */
  const usesOf = c => c && c.uses && typeof c.uses === "object" ? Object.values(c.uses).reduce((a, b) => a + b, 0) : (c || {}).uses;
  ok(r.learned.length === 1 && usesOf(r.learned[0]) === 2, "the same lesson again improves the card, no duplicate", "cards=" + r.learned.length + " uses=" + JSON.stringify((r.learned[0] || {}).uses));

  r = await ask("Hello there, tell me about llama.cpp threads", "Use as many threads as fast cores.\n\nLESSON [1.2]: Set llama threads to the number of fast cores you pin.");
  ok(r.learned.length === 2 && r.learned[0].category === "branch-1.2", "a different lesson is a second card in its own branch", JSON.stringify(r.learned.map(c => c.category)));

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
