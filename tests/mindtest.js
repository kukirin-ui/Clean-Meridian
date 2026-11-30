/* 3.0.00: Chat on Core's Mind. The Intelligence Router reads a message with no model; the Context Engine brings Core's
   knowledge from the mirror with its trust labels; a correction teaches the router and reaches Core as an outcome; Chat's
   start screen shows Core's Mind.   node tests/mindtest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const CORE = () => {
  const M = window.__mind = { outcomes: [], mirrorReads: 0 };
  const mirror = { version: 3, at: 1, cards: [
    { id: "c-1", kind: "card", title: "Termux pkg install permission denied", body: "Run termux-setup-storage, then pkg update; the denial comes from storage access, not from pkg.", trust: "VERIFIED", app: "parallel", hits: "4" },
    { id: "c-2", kind: "card", title: "Game stutter after ten minutes", body: "Sustained heat: CPU big cores step down. Lower the frame cap before the stutter starts.", trust: "OBSERVED", app: "gaming", hits: "2" }
  ], fixes: [{ id: "f-1", kind: "fix", title: "ModuleNotFoundError: No module named requests", body: "pip could not find requests\nChange: pip install requests", trust: "VERIFIED", lang: "python", hits: 3 }],
  lessons: [], learned: [{ id: "L-7", kind: "learned", title: "Termux storage access", body: "Grant storage with termux-setup-storage", trust: "UNVERIFIED" }],
  docs: [{ id: "d-1", title: "Android thermal HAL", url: "https://source.android.com/", trust: "SOURCE" }], arms: [], trust: { records: 12, head: "ab", ok: true } };
  window.MeridianData = {
    available: () => "1", put: () => "ok", list: () => "{}", watch: () => "ok", take: () => '{"ok":true}',
    get: (ns) => ns === "port.tlm.mind" ? JSON.stringify({ seq: 3, at: 1, from: "core", data: { version: 3, at: 1 } }) : "",
    mirrorIndex: () => JSON.stringify({ version: 3, sections: { cards: 1, fixes: 1, lessons: 1, learned: 1, docs: 1, arms: 1, trust: 1, care: 1 } }),
    mirrorSection: (n) => { M.mirrorReads++; return JSON.stringify(mirror[n] || []); },
    mind: (op, json) => {
      const a = JSON.parse(json || "{}");
      if (op === "outcome") { M.outcomes.push(a); return JSON.stringify({ ok: true, mean: 0.5 }); }
      if (op === "query") return JSON.stringify({ ok: true, hits: [] });
      if (op === "stats") return JSON.stringify({ ok: true });
      return JSON.stringify({ ok: false, why: "not in this test" });
    }
  };
};
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 360, height: 760 } }); const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(CORE);
  /* the test needs Chat's scripts (ChatMind), not every image: wait for the document and ChatMind (60 s, like porttest).
     CI once timed out waiting for "load" on a page byte-identical to one that passed; if "load" is late again, the
     resources still pending are printed so the next occurrence names its cause */
  const pend = new Map();
  p.on("request", r => pend.set(r, Date.now())); p.on("requestfinished", r => pend.delete(r)); p.on("requestfailed", r => pend.delete(r));
  const t0 = Date.now();
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html"), { waitUntil: "domcontentloaded", timeout: 60000 });
  const ready = await p.waitForFunction(() => window.ChatMind && typeof ChatMind.route === "function", null, { timeout: 60000 }).then(() => true, () => false);
  if (!ready) {
    /* say where Chat's page stopped: a page that still answers names the scripts that ran; one that does not is busy */
    const where = await Promise.race([p.evaluate(() => ({ state: document.readyState, scripts: [...document.scripts].length,
      ran: ["MeridianVoice", "MeridianAurora", "ChatMind", "MeridianDeck", "MeridianPulse", "MeridianTheme"].map(k => k + ":" + (k in window)).join(" ") })),
      new Promise(r => setTimeout(() => r("the page's main thread did not answer in 10 s"), 10000))]);
    console.log("FAIL Chat's page never defined ChatMind | " + JSON.stringify(where) + " | errors: " + errs.join(" | ") + " | pending: " + [...pend.keys()].map(r => r.url().replace(/^.*\/out\/assets\//, "")).slice(0, 8).join(", "));
    await b.close(); process.exit(1);
  }
  const loaded = await p.waitForLoadState("load", { timeout: 30000 }).then(() => true, () => false);
  if (!loaded || Date.now() - t0 > 15000) console.log("note: Chat's page took " + (Date.now() - t0) + " ms" + (loaded ? "" : " and had not fired load") + "; pending: " + [...pend.keys()].map(r => r.url().replace(/^.*\/out\/assets\//, "")).slice(0, 8).join(", "));
  await p.waitForTimeout(1000);
  const r = await p.evaluate(() => {
    const k = (t) => ChatMind.route(t).intent;
    const routes = { greet: k("hey"), diag: k("termux says permission denied when I run pkg install"), research: k("research and compare the newest speculative decoding papers"), code: k("```py\ndef f(x): return x\n``` why does this fail?"), write: k("write a blog post about local AI on phones") };
    const rt = ChatMind.route("termux says permission denied when I run pkg install");
    const cx = ChatMind.context("termux pkg install permission denied", rt, 2400, "");
    const fx = ChatMind.context("ModuleNotFoundError no module named requests", ChatMind.route("python says ModuleNotFoundError: No module named requests"), 2400, "");
    /* a correction: Chat thought this was a question; it was writing. After it, the same kind of message is writing. */
    const msg = "give me a long text about the history of android phones";
    const before = ChatMind.route(msg).intent;
    ChatMind.correct(msg, before, "write"); ChatMind.correct("give me a long text about the history of gaming", "question", "write");
    const after = ChatMind.route("give me a long text about the history of tablets").intent;
    return { routes, slots: rt.plan.slots, cx, fx, before, after, outcomes: __mind.outcomes.slice(), reads: __mind.mirrorReads };
  });
  ok(r.routes.greet === "chat" && r.routes.diag === "diagnose" && r.routes.research === "research" && r.routes.code === "code" && r.routes.write === "write",
    "the router tells conversation, diagnosis, research, code and writing apart without a model", JSON.stringify(r.routes));
  ok(r.slots === "1+2+3", "a diagnosis suggests all three model slots", r.slots);
  ok(/\[VERIFIED\] Termux pkg install permission denied/.test(r.cx.text) && r.cx.used.some(u => u.id === "c-1"), "Core's verified card reaches the prompt with its trust label", r.cx.text.slice(0, 120));
  ok(/\[VERIFIED\] ModuleNotFoundError: No module named requests/.test(r.fx.text), "a proven fix from the one library reaches the prompt too (fixes section of the mirror)", r.fx.text.slice(-120));
  ok(r.reads === 8, "the mirror's sections are read once each, not per question", r.reads + " section reads");
  ok(r.after === "write", "after a correction the router learns the new kind", r.before + " -> " + r.after);
  ok(r.outcomes.some(o => o.learner === "chat" && o.action === "route:write" && o.reward === 1) && r.outcomes.some(o => o.reward === 0),
    "the correction reaches Core as outcomes (one success, one miss)", r.outcomes.length + " outcomes");
  const gate = await p.evaluate(() => { view = { name: "room", id: "" }; paint(); return (document.querySelector(".x-mindgate") || {}).textContent || ""; });
  ok(/Core's Mind · 4 known \(2 verified\): 1 fixes, 1 learned, 2 cards · 1 sources · ledger 12/.test(gate), "Chat's start screen shows Core's Mind from the mirror", gate);
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close(); console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
