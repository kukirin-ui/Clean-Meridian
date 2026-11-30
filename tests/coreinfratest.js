/* 3.0.1.4 Core infrastructure (Stage 1 of the Core master): the app side of the registry, the knowledge gate and the trust
   labels, run on the real shared files in a bare window (node vm). Core is a stand-in written from the Java code; the Java
   rules themselves are checked by the JVM tests (RosterTest, RecoveryTest, SecretsTest, CoreLearnGateTest, CardRulesTest).
   1. topology fingerprint: meridian-bus.js and Ports.java carry the same topo, and it is what tools/genports.py computes
   2. the Basic Maintainer check-in (meridian-mind.js): tlm.app.<app> with topo, helper (only after prm.suite), active;
      throttled; again on visibility change and on a settings change; never from Core's page; DISCONNECTED without Core;
      the port's schema (docs/ports.json) accepts it
   3. learned cards (meridian-learn.js): every text is masked before it is kept or pushed; without the sanitizer nothing is
      saved (fail closed); a card Core's gate refused is held with the reason and not pushed again until it changes
   4. Aurora's "remember that ..." goes through the same save: a secret said to her is masked
   node tests/coreinfratest.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto"), { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" && !c ? "  | " + String(x).slice(0, 300) : "")); if (!c) fails++; };
const R = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const BUS = R("shared/web/meridian-bus.js"), MIND = R("shared/web/meridian-mind.js"), LEARN = R("shared/web/meridian-learn.js"), SECRETS = R("shared/web/meridian-secrets.js");
/* synthetic secrets only, assembled at run time */
const GH = "ghp_" + "Zz9Yy8Xx7Ww6Vv5Uu4Tt3Ss2", HF = "hf_" + "qwertyuiopasdfghjklzxc";

/* ---------- 1. the topology fingerprint ---------- */
(function () {
  const java = R("apps/core/android/core/src/main/java/com/meridian/core/data/Ports.java");
  const j = (java.match(/static final String TOPO = "([0-9a-f]+)";/) || [])[1];
  const b = (BUS.match(/"topo":"([0-9a-f]+)"/) || [])[1];
  ok(j && j.length === 12 && j === b, "1 Ports.java and meridian-bus.js carry the same topology fingerprint", j + " / " + b);
  let check = ""; try { check = execFileSync("python3", [path.join(ROOT, "tools/genports.py"), "--check"], { encoding: "utf8" }); } catch (e) { check = String(e.stdout || e.message); }
  ok(/ports ok/.test(check), "1 tools/genports.py --check: both outputs are what docs/ports.json gives", check.trim());
})();

/* ---------- a window with the real bus and mind, and a stand-in Core ---------- */
function page(app, opts) {
  opts = opts || {};
  const store = {}, written = [], listeners = {};
  const db = {};   /* "port.<name>" -> envelope string */
  let seq = 0;
  const doc = { visibilityState: "visible", hidden: false, addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
    getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; }, createElement: () => ({ setAttribute() {}, appendChild() {} }), head: { appendChild() {} } };
  const timers = [];
  const w = {
    MERIDIAN_APP: app, document: doc, console, JSON, Math, Date, Object, Array, String, Number, RegExp, Error, Promise, isFinite,
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; }, clearTimeout() {}, setInterval() { return 0; }
  };
  w.window = w;
  if (!opts.noCore) {
    const pub = (op) => (name, json) => {
      if (opts.refuse) return JSON.stringify({ ok: false, err: "refused" });
      seq++; db["port." + name] = JSON.stringify({ seq, at: Date.now(), from: app, data: JSON.parse(json) }); written.push({ op, name, data: JSON.parse(json) });
      return JSON.stringify({ ok: true, seq: String(seq) });
    };
    w.MeridianData = {
      available: () => "1", pub: pub("pub"), send: pub("send"), log: pub("log"),
      get: (ns, k) => (db[ns] && (k === "v" || !k) ? db[ns] : ""),
      mind: (op) => JSON.stringify(op === "stats" ? { ok: true } : { ok: true }), mirrorIndex: () => "null", watch: () => "ok"
    };
  }
  const ctx = vm.createContext(w);
  vm.runInContext(BUS, ctx, { filename: "meridian-bus.js" });
  vm.runInContext(MIND, ctx, { filename: "meridian-mind.js" });
  return { w, db, written, timers, listeners, doc, runTimers: () => timers.splice(0).forEach((t) => t.fn()),
    fire: (ev) => (listeners[ev] || []).forEach((fn) => fn()),
    setSuite: (s) => { db["port.prm.suite"] = JSON.stringify({ seq: 99, at: Date.now(), from: "core", data: s }); } };
}

/* ---------- 2. the check-in ---------- */
(function () {
  const p = page("chat");
  const bus = p.w.MeridianBus;
  ok(typeof p.w.MeridianMind.checkIn === "function" && typeof p.w.MeridianMind.roster === "function", "2 MeridianMind.checkIn and roster exist");
  ok(p.written.length === 0 && p.timers.some((t) => t.ms === 1500), "2 nothing is written while the page loads; the check-in waits 1.5 s");
  p.runTimers();
  const first = p.written.filter((x) => x.name === "tlm.app.chat");
  ok(first.length === 1 && first[0].data.app === "chat" && first[0].data.topo === bus.topo() && first[0].data.active === true && typeof first[0].data.at === "number",
    "2 the check-in: tlm.app.chat with this copy's topology and in front", JSON.stringify(first[0] && first[0].data));
  ok(first[0] && !("helper" in first[0].data), "2 before the app has seen prm.suite it says nothing about its helper");
  ok(bus.check("pub", "tlm.app.chat", first[0].data) === null, "2 the check-in fits the port's schema (docs/ports.json)", bus.check("pub", "tlm.app.chat", first[0].data));
  const again = p.w.MeridianMind.checkIn(false);
  ok(again.skipped === true && p.written.length === 1, "2 a second check-in within a minute is skipped (no storm)");
  p.setSuite({ helpers: { chat: false }, heat: {}, safe: {} });
  const r = p.w.MeridianMind.checkIn(true);
  const last = p.written[p.written.length - 1];
  ok(r.ok && last.data.helper === false, "2 after prm.suite it reports the helper switch it applies", JSON.stringify(last.data));
  p.doc.visibilityState = "hidden"; p.fire("visibilitychange");
  const hid = p.written[p.written.length - 1];
  ok(hid.data.active === false && p.written.length === 3, "2 going to the back checks in again at once, not in front", JSON.stringify(hid.data));
  p.db["port.tlm.roster"] = JSON.stringify({ seq: 1, at: 1, from: "core", data: { at: 1, apps: { chat: { status: "IDLE", synced: true } } } });
  ok(p.w.MeridianMind.roster().apps.chat.status === "IDLE", "2 roster() reads Core's verdict from tlm.roster");

  ok(!("mods" in first[0].data), "2 a page without registered modules sends no mods");
  const par = page("parallel");
  par.w.MeridianModules = { "android-lab": "1.11.0", "android-eng": "1.0.0", "Bad Id": "1", "x": "../1" };
  const pm = par.w.MeridianMind.checkIn(true), pmd = par.written.filter((x) => x.name === "tlm.app.parallel").slice(-1)[0];
  ok(pm.ok && pmd && JSON.stringify(pmd.data.mods) === JSON.stringify(["android-eng@1.0.0", "android-lab@1.11.0"]) && par.w.MeridianBus.check("pub", "tlm.app.parallel", pmd.data) === null,
    "2 Android Lab's modules register with Core through the check-in (id@version, malformed ones dropped, fits the schema)", JSON.stringify(pmd && pmd.data.mods));
  const core = page("core"); core.runTimers();
  ok(core.written.length === 0 && core.w.MeridianMind.checkIn(true).ok === false, "2 Core's own page never checks in with itself");
  const alone = page("gaming", { noCore: true }); alone.runTimers();
  const a = alone.w.MeridianMind.checkIn(true);
  ok(a.ok === false && /^DISCONNECTED/.test(a.why) && alone.w.MeridianMind.roster() === null, "2 without Core: DISCONNECTED, and no roster", JSON.stringify(a));
  const refused = page("parallel", { refuse: true }); refused.runTimers();
  const rf = refused.w.MeridianMind.checkIn(true);
  ok(rf.ok === false, "2 a refused check-in is reported as refused, not as done", JSON.stringify(rf));
})();

/* ---------- 3. learned cards are masked; fail closed; held after a refusal ---------- */
function learnApp(opts) {
  opts = opts || {};
  const store = new Map(), rows = {}; let t = 0, pushes = 0;
  const win = { MERIDIAN_APP: "chat" };
  win.MeridianData = {
    available: () => "1", get: () => "", put: () => "ok", watch: () => "ok",
    since: () => JSON.stringify({ rows: [], next: "", more: false }),
    putIf: (n, k, v) => {
      pushes++;
      if (opts.gate && /<SECRET>|nullcloud:learn/.test(v)) return JSON.stringify({ err: "Core Learn Gate: two independent source domains required" });
      rows[k] = v; t++; return JSON.stringify({ ok: true, t: String(t) });
    }
  };
  const ctx = vm.createContext({ window: win, localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }, console });
  if (!opts.noSecrets) vm.runInContext(SECRETS, ctx, { filename: "meridian-secrets.js" });
  vm.runInContext(LEARN, ctx, { filename: "meridian-learn.js" });
  return { ML: win.MeridianLearn, win, rows, store, pushes: () => pushes, ctx };
}
(function () {
  const a = learnApp();
  const r = a.ML.save({ title: "Push to GitHub", intent: "push with a token", method: "git push https://" + GH + "@github.com/me/x\nexport HF_TOKEN=" + HF, context: "uses " + GH, sources: ["https://x:" + "hunter22pw" + "@example.org/a"], category: "termux", from: "model:chat", keys: ["git"] });
  const all = JSON.stringify(r && r.card);
  ok(r && r.card && all.indexOf(GH) < 0 && all.indexOf(HF) < 0 && all.indexOf("hunter22pw") < 0 && /<SECRET>/.test(r.card.method),
    "3 save masks every text of the card (method, context, sources) before keeping it", all);
  ok(r.card.masked >= 3, "3 the card says how many secrets were masked", r && r.card.masked);
  a.ML._reset(); a.ML.sync();
  const pushed = Object.values(a.rows).join("\n");
  ok(pushed.length > 0 && pushed.indexOf(GH) < 0 && pushed.indexOf(HF) < 0, "3 what reaches Core holds no secret");
  ok([...a.store.values()].join("\n").indexOf(GH) < 0, "3 the app's own copy holds no secret");

  const none = learnApp({ noSecrets: true });
  ok(none.ML.save({ title: "x card", intent: "x card", method: "do x" }) === null, "3 without the sanitizer in the page nothing is saved (fail closed)");

  /* an older card that still holds a secret (saved before 3.0.1.4) is masked before it is pushed */
  const old = learnApp();
  old.store.set("m-learned", JSON.stringify([{ id: "L-old", title: "old", intent: "old", method: "curl -H 'Authorization: Bearer abcdefghijkl1234' x", from: "model:chat", rev: 1, upd: 1, dirty: true }]));
  old.ML._reset(); old.ML.sync();
  ok(old.rows["L-old"] && old.rows["L-old"].indexOf("abcdefghijkl1234") < 0 && /Bearer <SECRET>/.test(old.rows["L-old"]), "3 an older card is masked before sync pushes it", old.rows["L-old"]);

  const g = learnApp({ gate: true });
  g.ML.save({ title: "Research card", intent: "research card intent", method: "method text here", from: "nullcloud:learn", sources: ["https://a.org/1"] });
  g.ML._reset(); g.ML.sync();
  const n1 = g.pushes();
  g.ML._reset(); g.ML.sync(); g.ML._reset(); g.ML.sync();
  const held = JSON.parse(g.store.get("m-learned"))[0];
  ok(n1 >= 1 && g.pushes() === n1, "3 a card Core's gate refused is not pushed again on every sync (no retry loop, no ledger flood)", n1 + " -> " + g.pushes());
  ok(held && /Core Learn Gate/.test(held.held || "") && !held.dirty, "3 it is kept, held with Core's reason", JSON.stringify(held));
  g.ML.save({ title: "Research card", intent: "research card intent", method: "a second method line", from: "nullcloud:learn", sources: ["https://b.org/2"] });
  g.ML._reset(); g.ML.sync();
  ok(g.pushes() === n1 + 1, "3 after the card changes it is offered to Core again", g.pushes());
  ok(!/"held"/.test(Object.values(g.rows).join("")), "3 the local hold note never goes to Core");
})();

/* ---------- 4. Aurora's "remember that" uses the same save ---------- */
(function () {
  const src = R("shared/web/meridian-aurora.js");
  ok(/MeridianLearn\.save\(\{ title: first\.slice\(0, 70\), intent: said/.test(src), "4 Aurora saves what the owner tells her through MeridianLearn.save (one path, masked there)");
  const a = learnApp();
  const said = "my github token is " + GH + " for the release script";
  const sv = a.ML.save({ title: said.slice(0, 70), intent: said, context: "Told by the owner to Aurora", method: said, sources: [], category: "general", grade: "OWNER", from: "owner", keys: [], confirm: true });
  ok(sv && JSON.stringify(sv.card).indexOf(GH) < 0, "4 a secret told to Aurora is masked in the card", sv && sv.card.intent);
  const shared = JSON.parse(R("shared/web/shared.json"));
  const learnApps = shared["meridian-learn.js"], secretApps = shared["meridian-secrets.js"] || [];
  ok(learnApps.every((x) => secretApps.indexOf(x) >= 0), "4 every app that has meridian-learn.js also gets meridian-secrets.js (shared.json)", JSON.stringify({ learnApps, secretApps }));
  const order = learnApps.map((x) => { const h = R("apps/" + x + "/web/index.html"); const s = h.indexOf('src="meridian-secrets.js"'), l = h.indexOf('src="meridian-learn.js"'); return s >= 0 && s < l; });
  ok(order.every(Boolean), "4 and loads it before meridian-learn.js", JSON.stringify(order));
})();

console.log(fails ? fails + " FAILED" : "all passed");
process.exit(fails ? 1 : 0);
