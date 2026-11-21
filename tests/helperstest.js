/* 3.0.00: the family's model-free helpers and their switches (Core > Helpers & heat limits).
   The real scripts run in a bare window (node vm); Core is a stand-in that answers prm.suite and mind.reason.
   1. MeridianMind: helperOn follows prm.suite, and is true without it (a standalone app keeps its helper).
   2. Chat's Concierge: a question with a tested answer is answered from knowledge (no model); a moved-on reward raises
      its arm, "Ask a model" lowers it; with Chat's helper off every message goes to a model.
   3. Gaming's Tuner: a frame rate that drops and stays down is an anomaly the Reasoner explains; with Gaming's helper off
      the session is recorded and not judged, and nothing reaches the Reasoner.
   node tests/helperstest.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

function windowWith(suite, calls) {
  const store = {};
  const w = {
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    document: { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; }, hidden: false,
      createElement: () => ({ setAttribute() {}, appendChild() {} }), head: { appendChild() {} } },
    MeridianBus: { read: (p) => (p === "prm.suite" && suite.v ? { data: suite.v } : null), subscribe() {} },
    MeridianData: {
      mind: (op, json) => {
        const a = JSON.parse(json); calls.push({ op, a });
        if (op === "stats") return JSON.stringify({ ok: true });
        if (op === "reason" && a.op === "solve") return JSON.stringify({ ok: true, status: "check", top: [{ kind: "fault", strategy: "diagnose", what: ["thermal"], p: 0.6, why: "heat" }, { kind: "fault", strategy: "diagnose", what: ["models"], p: 0.4, why: "models" }], visited: [], hops: 3 });
        return JSON.stringify({ ok: true });
      },
      mirrorIndex: () => "null"
    },
    Math, JSON, Date, console, setTimeout, clearTimeout, setInterval() { return 0; }, Promise, Object, Array, String, Number, RegExp, Error, isFinite
  };
  w.window = w;
  return vm.createContext(w);
}
function load(ctx, rel) { vm.runInContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), ctx, { filename: rel }); }

/* 1. the switch, as every app reads it */
{
  const suite = { v: null }, calls = [], ctx = windowWith(suite, calls);
  load(ctx, "shared/web/meridian-mind.js");
  const M = ctx.window.MeridianMind;
  ok(M.helperOn("gaming") === true, "no prm.suite yet: every helper is on");
  suite.v = { helpers: { core: true, chat: true, parallel: true, gaming: false, nullcloud: true }, heat: { on: true, batt: 42, cpu: 85, gpu: 80, ap: 75 }, safe: { on: true, batt: 38, cpu: 70, gpu: 65, ap: 60 }, at: 1 };
  ok(M.helperOn("gaming") === false && M.helperOn("chat") === true, "Gaming's switch off touches only Gaming");
  M.setSuite({ helpers: { gaming: true } });
  const set = calls.filter((c) => c.op === "suite").pop();
  ok(set && set.a.set.helpers.gaming === true, "setSuite goes to Core's mind.suite", JSON.stringify(set && set.a));
  M.reason({ family: "x" });
  ok(calls.some((c) => c.op === "reason" && c.a.op === "solve"), "reason asks Core's Reasoner");
}

/* 2. Chat's Concierge */
{
  const suite = { v: { helpers: { chat: true }, heat: {}, safe: {} } }, calls = [], ctx = windowWith(suite, calls);
  load(ctx, "shared/web/meridian-mind.js");
  const W = ctx.window, card = { id: "fix-1", title: "Termux pkg install permission denied", body: "Run termux-setup-storage, then pkg install again: the permission denied error comes from storage access.", trust: "VERIFIED" };
  W.MeridianMind.search = () => [{ card, score: 9 }];
  load(ctx, "apps/chat/web/cognitive.js");
  const C = W.ChatMind, q = "termux says permission denied when i run pkg install";
  /* a sure arm for this kind of message (the sceptical start is covered by the arm itself) */
  const r0 = C.route(q);
  W.localStorage.setItem("chatMind.kanswer.v1", JSON.stringify({ [r0.intent + "|hi|VERIFIED"]: [60, 1], [r0.intent + "|mid|VERIFIED"]: [60, 1] }));
  const a = C.answerFromKnowledge(q);
  ok(a && /No model was needed/.test(a.text) && a.used[0].id === "fix-1", "a tested answer is given from knowledge, no model", a && a.key);
  C.knowledgeResult(a.key, 0);
  const arm = JSON.parse(W.localStorage.getItem("chatMind.kanswer.v1"))[a.key];
  ok(arm[1] > 1.9, "Ask a model teaches it that this was not enough", JSON.stringify(arm));
  ok(calls.some((c) => c.op === "outcome" && c.a.action === "kanswer" && c.a.reward === 0), "and Core hears it (learner chat)");
  ok(C.sameQuestion("why does pkg install say permission denied", "pkg install permission denied why"), "the same question asked again is recognised");
  suite.v.helpers.chat = false;
  ok(C.answerFromKnowledge(q) === null, "Chat's helper off: the message goes to a model");
}

/* 3. Gaming's Tuner */
{
  const suite = { v: { helpers: { gaming: true }, heat: { on: true, batt: 41 }, safe: {} } }, calls = [], ctx = windowWith(suite, calls);
  ctx.window.gpApps = () => [];
  load(ctx, "shared/web/meridian-mind.js");
  load(ctx, "apps/gaming/web/gaming-helper.js");
  const G = ctx.window.GHelper;
  const series = []; for (let i = 0; i < 60; i++) series.push({ t: i * 5, fps: i < 30 ? 60 + (i % 3) : 41 + (i % 2), max: 20, tb: 35 + i * 0.1 });
  const s = { pkg: "com.game", key: "m=keep,fps=0,gm=0,hz=0,ds=0", start: 1, dur: 300, fps: 50, low1: 40, p99: 25, series, modelsRan: true, bat: { start: 35, max: 41, slope: 0.6 }, restarts: [] };
  G.addSession(s);
  ok(s.anomaly && s.anomaly.causes.indexOf("thermal") >= 0 && s.anomaly.causes.indexOf("models") >= 0, "the drop is found, with what was there at that moment", JSON.stringify(s.anomaly && s.anomaly.causes));
  ok(s.anomaly && s.anomaly.t >= 140 && s.anomaly.t <= 200, "found where it starts, not at one slow window", s.anomaly && s.anomaly.t);
  ok(calls.some((c) => c.op === "reason" && c.a.family === "gaming:fps-drop"), "and the Reasoner is asked");
  suite.v.helpers.gaming = false; calls.length = 0;
  const s2 = Object.assign({}, s, { start: 2, anomaly: null, verdict: "" });
  G.addSession(s2);
  ok(/not judged/.test(s2.verdict) && !s2.anomaly && !calls.some((c) => c.op === "reason"), "Gaming's helper off: recorded, not judged, nothing to the Reasoner", s2.verdict);
}

console.log(fails ? fails + " failed" : "all ok");
process.exit(fails ? 1 : 0);
