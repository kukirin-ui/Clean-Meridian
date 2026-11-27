/* meridian-cards.js (3.0.00) in Chat's real page: the owner's edits count at once, and trust comes from what happened:
   a link alone is never PROVEN; the source check makes a correction VERIFIED only when the page says it; a Sandbox-proven
   fix that used a card (MeridianLibrary.put -> Core outcome -> the Mind's arm) makes it PROVEN; nothing is deleted.
   node tests/cardstest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { withCorePack } = require("./corepack");   /* 3.0.00: the pack is in Core; this plays Core's mirror */
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 260) : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 360, height: 760 } });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await withCorePack(p);
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(1500);
  const id = "r1-big-moe-model-on-a-small-gpu-llama-cpp";

  const r = await p.evaluate(id => {
    const C = MeridianCards, o = {};
    o.found = C.find("my big moe model does not fit on a small gpu", 5).some(c => c.id === id);
    o.status0 = C.card(id).status;
    /* a correction with a link: SOURCE, never PROVEN by the link */
    C.correct(id, "Start --n-cpu-moe at the number of layers, then lower it step by step until VRAM is nearly full", "https://example.org/moe");
    o.afterLink = C.card(id).corrected.trust; o.statusLink = C.card(id).status;
    /* the page does not say it: stays SOURCE with the reason */
    const no = C.checkSource(id, () => "<html><body><p>Cooking pasta: boil water, add salt.</p></body></html>");
    o.noVerified = no.verified; o.noWhy = no.why; o.trustNo = C.card(id).corrected.trust;
    /* the page says it: VERIFIED, with the quote kept */
    const yes = C.checkSource(id, () => "<html><body><script>var x=1</script><p>Tip: start --n-cpu-moe at the number of layers of the model, then lower it step by step until VRAM is nearly full and there is no OOM.</p></body></html>");
    o.yes = yes.verified; o.quote = C.card(id).corrected.quote; o.trustYes = C.card(id).corrected.trust;
    o.trustText = C.trustOf(id).why.join(" | ");
    /* offline: not checked, the reason says so */
    const keep = window.MeridianOffline; window.MeridianOffline = () => "The internet switch is off";
    o.offline = C.checkSource(id).why; window.MeridianOffline = keep;
    /* a Sandbox-proven fix that used the card: Core's outcome, then the Mind's arm makes it PROVEN */
    const sent = []; const keepMind = window.MeridianMind;
    window.MeridianMind = Object.assign({}, keepMind || {}, { outcome: x => { sent.push(x); return { ok: true }; }, mirror: () => ({ arms: [{ key: "parallel:card-proven:" + id + "|python", mean: 1, n: 1 }, { key: "chat:card-proven:" + id + "|js", mean: 1, n: 1 }] }) });
    o.libPut = typeof MeridianLibrary.put;
    return { o, sent };
  }, id);
  const { o } = r;
  ok(o.found, "a card is found from a description, not its name");
  ok(o.afterLink === "SOURCE" && o.statusLink === o.status0, "a correction with a link is SOURCE; the link alone changes no status", JSON.stringify(o));
  ok(o.noVerified === false && /key words/.test(o.noWhy) && o.trustNo === "SOURCE", "a page that does not say it leaves it SOURCE, with the reason", o.noWhy);
  ok(o.yes === true && o.trustYes === "VERIFIED" && /n-cpu-moe/.test(o.quote) && !/var x/.test(o.quote), "a page that says it makes it VERIFIED and keeps the quote", o.quote);
  ok(/source says it/.test(o.trustText), "the card's trust says why", o.trustText);
  ok(/Not checked: The internet switch is off/.test(o.offline), "offline, nothing is fetched and the reason says so", o.offline);

  /* MeridianLibrary.put of a proven fix credits the cards it used */
  const sent = await p.evaluate(async id => {
    const sent = []; window.MeridianMind.outcome = x => { sent.push(x); return { ok: true }; };
    const hadData = !!window.MeridianData; window.MeridianData = window.MeridianData || {};
    const keep = window.MeridianData.lib; window.MeridianData.lib = () => JSON.stringify({ ok: true, id: "fix-1" });
    await MeridianLibrary.put({ kind: "fix", tier: "proven", lang: "python", error: { signature: "NameError x", text: "NameError: x" }, wrong: "print(x)", fixed: "x=1\nprint(x)", file: "a.py", line: 1, lines: 1, test: { cmd: "python3 a.py", hash: "h" }, tools: { ["card:" + id]: "abcd1234", "python": "3.12" }, source: "diagnose" });
    await MeridianLibrary.put({ kind: "lesson", tier: "failed", lang: "python", error: { signature: "E", text: "E" }, wrong: "a", tried: "b", file: "a.py", line: 1, outcome: "refused", tools: { ["card:" + id]: "x" }, source: "diagnose" });
    window.MeridianData.lib = keep; if (!hadData) delete window.MeridianData;
    return sent;
  }, id);
  ok(sent.length === 1 && sent[0].learner === "chat" && sent[0].action === "card-proven:" + id && sent[0].card === id && sent[0].reward === 1, "a proven fix credits each card it used; a lesson credits nothing", JSON.stringify(sent));
  const pr = await p.evaluate(id => { MeridianCards.apply(true); const c = MeridianCards.card(id); return { s: c.status, n: c.provenRuns, why: MeridianCards.trustOf(id).why.join(" | ") }; }, id);
  ok(pr.s === "proven" && pr.n === 2 && /2 Sandbox-proven fixes used it/.test(pr.why), "the Mind's arm makes the card PROVEN, and says how", JSON.stringify(pr));

  /* nothing is deleted: hide is undone, and the correction keeps the old answer */
  const h = await p.evaluate(id => { const C = MeridianCards; C.hide(id); const gone = !C.cards().some(c => c.id === id); C.unhide(id); return { gone, back: C.cards().some(c => c.id === id), was: /\*\*Was:\*\*/.test(C.card(id).body) }; }, id);
  ok(h.gone && h.back && h.was, "hide is undone by unhide, and the old answer stays as Was", JSON.stringify(h));

  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
