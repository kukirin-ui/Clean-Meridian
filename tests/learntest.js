/* Chat to-do 2: web answer when no card, NEED_WEB, learned cards. Phone size 340 x 740, shared bridge mock tests/bridges.js.
   The mock's webGet answers a fake DuckDuckGo page and agentStart answers with scripted model replies.
   node tests/learntest.js      (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
const DDG = '<table><tr><td><a rel="nofollow" href="https://example.org/a" class="result-link">Result A</a></td></tr><tr><td class="result-snippet">Snippet A</td></tr>'
  + '<tr><td><a rel="nofollow" href="https://example.org/b" class="result-link">Result B</a></td></tr><tr><td class="result-snippet">Snippet B</td></tr></table>';

/* runs after bridges.js: fake search results and a scripted model on top of the shared mock */
function fakes(ddg) {
  window.__t = { web: [], reqs: [], answers: [] };
  window.__mf.over["MeridianPhone.webGet"] = function (u) { window.__t.web.push(u); return /duckduckgo/.test(u) ? ddg : "ERR offline"; };
  window.__mf.over["MeridianPhone.meshReadPage"] = function () { return "Page body text for the test."; };
  window.__mf.over["MeridianPhone.hasProviderKey"] = function () { return "1"; };
  window.__mf.over["MeridianPhone.agentStart"] = function (json) {
    const req = JSON.parse(json), id = "t" + window.__t.reqs.length;
    const last = req.messages[req.messages.length - 1].content;
    window.__t.reqs.push(typeof last === "string" ? last : JSON.stringify(last));
    const content = window.__t.answers.shift() || "(no scripted answer)";
    setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: content } }); }, 30);
    return id;
  };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakes, DDG);
  /* online answers, web search auto; Chat starts with these settings (tests/chatseed.js) */
  await p.addInitScript(chatSeed, { x: { choice: "online", web: "auto", engine: "ddg" } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);

  let fails = 0;
  const ok = (cond, name, extra) => { console.log((cond ? "ok   " : "FAIL ") + name + (extra ? "  | " + extra : "")); if (!cond) fails++; };
  const closeSheet = async () => { if (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(200); } };
  async function ask(text, answers) {
    await p.evaluate(a => { window.__t.answers = a; window.__t.web = []; window.__t.reqs = []; for (const k in window.__mf.files) delete window.__mf.files[k]; }, answers);
    await closeSheet(); await p.fill("#draft", text); await p.click("#send");
    /* the turn is over when every scripted answer is used and Send is back instead of Stop */
    await p.waitForFunction(() => !window.__t.answers.length && !document.getElementById("stop") && !!document.getElementById("send"), null, { timeout: 20000 });
    await p.waitForTimeout(400);
    return p.evaluate(() => ({ web: window.__t.web.filter(u => /duckduckgo/.test(u)).length, reqs: window.__t.reqs, files: Object.keys(window.__mf.files),
      learned: JSON.parse(localStorage.getItem("m-learned") || "[]") }));
  }

  // 1. no card for the question: one search, the web-answer rule, a learned card saved with the cited source (E1)
  let r = await ask("Who designed the Eiffel Tower?", ["The engineers Maurice Koechlin and Émile Nouguier of Gustave Eiffel's company [1]."]);
  ok(r.web === 1, "no-card question searches once", "searches=" + r.web);
  ok(/No recipe card covers this question/.test(r.reqs[0] || ""), "prompt carries the web-answer rule");
  ok(!/INDEX SEARCH: NO CARD/.test(r.reqs[0] || ""), "no 'discovery only' NO CARD text next to web results");
  ok(r.learned.length === 1 && r.learned[0].grade === "E1" && r.learned[0].sources.join() === "https://example.org/a", "learned card saved, cited source only, E1", JSON.stringify(r.learned.map(c => [c.id, c.grade, c.category, c.sources])));
  ok(r.files.some(f => /meridian-library\/learned\/general\/.+\.md$/.test(f)) && r.files.some(f => /learned\/INDEX\.md$/.test(f)), "card and INDEX.md written to ~/meridian-library/learned", r.files.join(" "));

  // 2. a skill card matches (explained simply -> U-31, picked by the ICM router since a41020e) but is guidance only: it goes to
  //    the model and the search still runs ("sea level" alone no longer pulls U-31: the router reads the task, not one word)
  r = await ask("What is the boiling point of ethanol at sea level, explained simply for a child?", ["Ethanol boils at about 78 °C at sea level [1][2]."]);
  ok(/ICM router:/.test(r.reqs[0] || "") && /U-31/.test(r.reqs[0] || ""), "ethanol: the skill card still goes to the model");
  ok(r.web === 1 && /No recipe card covers this question/.test(r.reqs[0] || ""), "ethanol: the skill card does not block the search", "searches=" + r.web);
  ok(r.learned.length === 2 && r.learned[0].grade === "E2", "ethanol: learned card saved with two cited sources, E2", JSON.stringify(r.learned.map(c => [c.id, c.grade])));

  // 3. the first question again: the learned card goes to the model, no search
  r = await ask("Who designed the Eiffel Tower?", ["Koechlin and Nouguier, from the learned card."]);
  ok(r.web === 0 && /Learned cards \(saved by the models/.test(r.reqs[0] || ""), "learned card used, no search", "searches=" + r.web);

  // 4. small talk: no search and no NEED_WEB hint
  r = await ask("hi, how are you?", ["Fine, thanks!"]);
  ok(r.web === 0 && !/NEED_WEB/.test(r.reqs[0] || ""), "small talk does not search", "searches=" + r.web);

  // 5. NEED_WEB: exactly one search and one retry, even when the retry asks again
  /* 3.0.00: a question with no card is searched before the model, so the hint is for a question a card only half answers */
  r = await ask("Who designed the Eiffel Tower, and how tall is it?", ["NEED_WEB: zagreb tram network length", "NEED_WEB: again please"]);
  ok(/NEED_WEB: <search words>/.test(r.reqs[0] || ""), "first prompt has the NEED_WEB hint");
  ok(r.web === 1 && r.reqs.length === 2, "NEED_WEB gives one search and one retry", "searches=" + r.web + " turns=" + r.reqs.length);
  ok(/Web results \(DuckDuckGo/.test(r.reqs[1] || "") && !/NEED_WEB: <search words>/.test(r.reqs[1] || ""), "the retry has the results and no hint");
  ok(!/NEED_WEB: again/.test(await p.evaluate(() => document.body.innerText)), "the NEED_WEB line is not shown");

  // 6. an answer that cites no source saves nothing
  r = await ask("Who won the 2026 Tour de France?", ["A rider won it."]);
  ok(r.web === 1 && r.learned.length === 2, "uncited web answer saves no card", "cards=" + r.learned.length);

  // 7. the Web sheet counts the learned cards; nothing sideways at 340 px
  await closeSheet(); await p.click("#xplus"); await p.waitForTimeout(200);
  /* 3.0.17: the Aurora and Deck drawer starts closed (as on the phone): its narrow tab must not cover the Web button */
  ok(await p.evaluate(() => { const d = document.getElementById("m-dock"), w = document.querySelector("[data-xgo=web]"); if (!w) return false; const r = w.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return (!d || d.classList.contains("shut")) && !!hit && !!hit.closest("[data-xgo=web]"); }), "the drawer is closed and nothing covers the Web button");
  await p.click("[data-xgo=web]"); await p.waitForTimeout(300);
  ok(/Learned cards: 2/.test(await p.evaluate(() => document.body.innerText)), "Web sheet shows 'Learned cards: 2'");
  const wide = await p.evaluate(() => document.documentElement.scrollWidth);
  ok(wide <= 340, "no sideways scroll at 340 px", "scrollWidth=" + wide);

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
