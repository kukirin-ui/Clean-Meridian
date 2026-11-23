/* Chat · Adapters page (3.0.00). Two checks:
   1. 14 adapter cards; a command that failed in Chat (trainOutcome) and Parallel's failed code task (from Core's
      evr.adapter inbox) land in the history; "Weakest first" puts code-py on top with its error and the app.
   2. What it knows: knowledge_net.json from the phone (Termux job) shows on the net card: rows and the branch.
   node tests/adapterspagetest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 260).replace(/\n/g, " ") : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 820 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
    window.__mf.over["MeridianPhone.startJob"] = function () { window.__lj = { done: true, code: 0, out: '{"slot":"net","rows":51,"items":17,"cards":6,"branches":{"5.11 Web, HTTP, and REST APIs":51},"built":"2026-11-23"}\nKN_END\n' }; return "ok"; };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(window.__lj || {}); }; });
  await p.addInitScript(chatSeed, { x: { choice: "online", web: "off" } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);

  await p.evaluate(() => {
    const now = Date.now();
    window.MeridianBus = Object.assign(window.MeridianBus || {}, { inbox: function (n) { return n === "evr.adapter" ? [
      { seq: 7, from: "parallel", at: now - 3600e3, data: { slot: "code-py", kind: "fail", job: "parallel code", err: "test_main.py: AssertionError: 3 != 4", at: now - 3600e3 } },
      { seq: 8, from: "parallel", at: now - 1800e3, data: { slot: "code-c", kind: "pass", job: "parallel code", at: now - 1800e3 } }] : []; } });
    trainLog({ t: now, role: "code-py", prompt: "Output of `write ~/a.py`", reply: "x", outcome: null });
    trainOutcome(false, "CHECK FAILED (py): SyntaxError: invalid syntax");
    xsheet = "adapters"; paint();
  });
  await p.waitForTimeout(800);
  const r1 = await p.evaluate(() => {
    const cards = Array.from(document.querySelectorAll(".ad-card")), first = cards[0];
    first.click(); return new Promise(res => setTimeout(() => res({ n: cards.length, first: first.getAttribute("data-adopen"), text: document.querySelector(".ad-card.open").innerText }), 300));
  });
  ok(r1.n === 14 && r1.first === "code-py" && /AssertionError: 3 != 4/.test(r1.text) && /SyntaxError/.test(r1.text) && /parallel/.test(r1.text) && /0 ✓ · 2 ✗/.test(r1.text),
    "14 cards; code-py weakest first with both failures (Chat's and Parallel's) and the app", r1.first + " | " + r1.text);

  await p.click('[data-adopen="net"]'); await p.waitForTimeout(300);
  const t2 = await p.evaluate(() => document.querySelector('.ad-card.open').innerText);
  ok(/51 training rows from 17 verified items, 6 cards/.test(t2) && /5\.11 Web, HTTP, and REST APIs/.test(t2), "net card: what it knows, from knowledge_net.json", t2);

  if (errs.length) ok(false, "page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
