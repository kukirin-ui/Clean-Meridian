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
  /* a method this stand-in does not have is named in the evidence (diag: lines), then behaves as before (undefined) */
  const known = {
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
  window.MeridianData = new Proxy(known, { get: (t, k) => { if (!(k in t) && typeof k === "string") { try { console.debug("diag:MeridianData." + k + " is not in mindtest's stand-in"); } catch (e) { } } return t[k]; } });
};
(async () => {
  /* every step is bounded and leaves evidence (tests/pwdiag.js): a failure names the step, the scripts that ran, the page's
     console and errors, and the JavaScript stack of a page that stopped answering; the trace files are CI artifacts */
  const D = require("./pwdiag");
  /* MINDTEST_VARIANT measures the cause (brief W2; one change per variant): A motion on, B reduced motion (the default:
     what the test runs), C reduced motion and ?nogl, D motion on with the GPU off (--disable-gpu --disable-software-rasterizer) */
  const V = process.env.MINDTEST_VARIANT || "B";
  const args = ["--allow-file-access-from-files"].concat(V === "D" ? ["--disable-gpu", "--disable-software-rasterizer"] : []);
  const b = await chromium.launch(launchOpts({ args }));
  const d = await D.open(b, "mindtest" + (process.env.MINDTEST_RUN ? "-" + V + "-" + process.env.MINDTEST_RUN : ""));
  const stop = async (why) => { await d.fail(why); console.log("FAIL " + why); await D.bound(b.close(), 15000); process.exit(1); };
  /* a context of its own: no storage, cache or service worker from another test. Reduced motion, as a phone set to reduce
     animations, like porttest and bustest: Chat's living background (mfx-gl.js, WebGL2, up to 120 frames a second, bloom)
     is drawn in software (SwiftShader, in Chrome's GPU process) on a runner without a GPU. With the cores busy the GPU process
     falls behind and the page's main thread waits on it (asleep, not running JavaScript), so load, ChatMind and paint() did
     not answer for minutes. On the box with every core busy: motion on 3 of 3 stuck; WebGL off or reduced motion 4 of 4
     passed in 3 s (CI counts in docs/architecture/ci-flakes-3.0.15.md). The test checks the router and Core's Mind, not the
     background; reduced motion draws it once, still. */
  const ctx = await d.context(Object.assign({ viewport: { width: 360, height: 760 } }, V === "B" || V === "C" ? { reducedMotion: "reduce" } : {}));
  const p = await d.watch(await ctx.newPage(), "chat"); const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(CORE);
  /* navigation is not readiness: wait until the document commits, then for Chat's own boot marker (MeridianBoot "ready",
     written after its first paint) and ChatMind; the load event is not awaited (images and effects may still come) */
  d.step("goto (commit)");
  const t0 = Date.now();
  const nav = await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html") + (V === "C" ? "?nogl" : ""), { waitUntil: "commit", timeout: 30000 }).then(() => "", e => e.message.split("\n")[0]);
  if (nav) return stop("Chat's document did not commit: " + nav);
  d.step("wait for MeridianBoot ready and ChatMind");
  const ready = await p.waitForFunction(() => (window.MeridianBoot && (MeridianBoot.state === "ready" || MeridianBoot.state === "failed")) && window.ChatMind && typeof ChatMind.route === "function", null, { timeout: 45000, polling: 100 }).then(() => true, () => false);
  const boot = await D.bound(p.evaluate(() => window.MeridianBoot ? { state: MeridianBoot.state, errors: MeridianBoot.errors, last: MeridianBoot.marks.slice(-3) } : null), 10000, "the page's main thread did not answer in 10 s");
  if (!ready || !boot || boot.state !== "ready") { d.step("env " + await D.envLine(p)); return stop("Chat did not become ready in " + (Date.now() - t0) + " ms | boot: " + JSON.stringify(boot) + " | errors: " + errs.join(" | ")); }
  const tReady = Date.now() - t0;
  d.step("ready");
  /* where it ran, once per run (also in the failure evidence) */
  console.log("env variant=" + V + " chatmind_ms=" + tReady + " " + await D.envLine(p));
  /* the evaluations below each answer in milliseconds; a bound turns a stuck page into evidence instead of a hung job */
  const ev = async (what, fn, arg) => { d.step(what); const r = await D.bound(p.evaluate(fn, arg), 30000, what); if (r && r.timedOut) await stop("the page did not answer: " + what); return r; };
  const r = await ev("route, context and a correction", () => {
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
  const gate = await ev("paint the start screen", () => { view = { name: "room", id: "" }; paint(); return (document.querySelector(".x-mindgate") || {}).textContent || ""; });
  ok(/Core's Mind · 4 known \(2 verified\): 1 fixes, 1 learned, 2 cards · 1 sources · ledger 12/.test(gate), "Chat's start screen shows Core's Mind from the mirror", gate);
  ok(!errs.length, "no page errors", errs.join(" | "));
  if (fails) await d.fail(fails + " check(s) failed"); else await d.close();
  await D.bound(b.close(), 15000); console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
