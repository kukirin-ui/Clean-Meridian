/* Phase B: the port bus between the real app pages. Chat, NullCloud, Parallel and Gaming open in one browser and share a
   stand-in for Meridian Core's data provider (localStorage, which file:// pages share; a write in one page is announced in
   the others like Core's ContentObserver notice). The stand-in records the calling app as Core does; the full write rules
   are Core's (PortRules.java, JVM tests) and tests/portparity.js proves the apps check the same.
   node tests/bustest.js   (after python3 tools/assemble.py) */
const path = require("path"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const PAGES = { gaming: "out/assets/www_gaming/index.html", chat: "out/assets/www/index.html", parallel: "out/assets/www_parallel/index.html", nullcloud: "out/assets/www_nullcloud/index.html" };

function fakeCore() {
  /* one localStorage key per row ("fc|<ns>|<k>"), so pages never overwrite each other's rows */
  const P = "fc|";
  const rowKey = (ns, k) => P + ns + "|" + k;
  const nsOf = (key) => { const r = key.slice(P.length); return r.slice(0, r.lastIndexOf("|")); };
  function rows(ns) { const o = {}; for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (key.indexOf(P + ns + "|") === 0 && nsOf(key) === ns) o[key.slice((P + ns + "|").length)] = localStorage.getItem(key); } return o; }
  const watched = {};
  const me = () => String(window.MERIDIAN_APP || "");
  const port = (n) => (window.MeridianBus && MeridianBus.ports().ports || {})[n];
  function notify(ns) { setTimeout(function () { if (watched[ns] && window.__meridianData) window.__meridianData(ns); }, 0); }
  function write(op, name, json, key) {
    const ns = "port." + name, p = port(name);
    if (!p) return JSON.stringify({ ok: false, why: "undeclared" });
    if ((op === "pub" || op === "take") && p.owner !== me()) return JSON.stringify({ ok: false, why: "not owner" });
    if (op === "take") { Object.keys(rows(ns)).forEach(function (k) { if (!key || k === key) localStorage.removeItem(rowKey(ns, k)); }); notify(ns); return JSON.stringify({ ok: true }); }
    const seq = Number(localStorage.getItem(rowKey("portseq", name)) || 0) + 1; localStorage.setItem(rowKey("portseq", name), String(seq));
    const env = '{"seq":' + seq + ',"at":' + Date.now() + ',"from":"' + me() + '","data":' + json + "}";
    localStorage.setItem(rowKey(ns, op === "pub" ? "v" : String(seq).padStart(12, "0")), env);
    notify(ns); return JSON.stringify({ ok: true, seq: seq });
  }
  window.MeridianData = new Proxy({
    available: () => "1",
    get: (ns, k) => localStorage.getItem(rowKey(ns, k)) || "",
    list: (ns) => JSON.stringify(rows(ns)),
    put: (ns, k, v) => { if (ns.indexOf("port.") === 0) return ""; localStorage.setItem(rowKey(ns, k), v); notify(ns); return "ok"; },
    watch: (ns) => { watched[ns] = 1; return true; },
    pub: (n, j) => write("pub", n, j), send: (n, j) => write("send", n, j), log: (n, j) => write("log", n, j), take: (n, k) => write("take", n, null, k)
  }, { get: (t, k) => k in t ? t[k] : function () { return ""; } });
  /* another page wrote a row: Core would notify every app watching that namespace */
  window.addEventListener("storage", function (e) {
    if (!e.key || e.key.indexOf(P) !== 0) return;
    const ns = nsOf(e.key); if (watched[ns] && window.__meridianData) window.__meridianData(ns);
  });
}
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, reducedMotion: "reduce" });
  const errs = [];
  await ctx.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await ctx.addInitScript(fakeCore);
  const pg = {};
  const settle = () => pg.chat.waitForTimeout(350);   /* Chromium shares localStorage between pages with a short delay; Core's provider does not */
  for (const app of Object.keys(PAGES)) {
    const p = await ctx.newPage(); p.on("pageerror", e => errs.push(app + ": " + e.message));
    await p.goto("file://" + path.join(ROOT, PAGES[app])); await p.waitForTimeout(700); pg[app] = p;
  }
  await pg.chat.evaluate(() => localStorage.clear());

  /* prm.engine: Chat owns its engine, NullCloud uses it */
  const eng = { v: 1, url: "http://127.0.0.1:8080/v1", name: "Qwen3.5-4B", file: "/sdcard/m.gguf", mmproj: "", ctx: 8192, mesh: true, at: Date.now() };
  let r = await pg.chat.evaluate((e) => MeridianBus.publish("prm.engine", e), eng);
  ok(r.ok && r.seq === 1, "Chat publishes its engine on prm.engine", JSON.stringify(r));
  const seen = await pg.nullcloud.evaluate(() => { const b = readBrain(); return b && b.url + " " + b.name; });
  ok(seen === "http://127.0.0.1:8080/v1 Qwen3.5-4B", "NullCloud finds Chat's engine through the port", String(seen));
  r = await pg.nullcloud.evaluate((e) => MeridianBus.publish("prm.engine", e), eng);
  ok(!r.ok && /does not own/.test(r.why), "NullCloud cannot write Chat's engine", r.why);
  r = await pg.chat.evaluate(() => MeridianBus.publish("prm.engine", { url: "x" }));
  ok(!r.ok && /name is missing/.test(r.why), "a value that breaks the schema is refused in the app that made it", r.why);
  r = await pg.chat.evaluate(() => MeridianBus.publish("tlm.secret", {}));
  ok(!r.ok && /undeclared/.test(r.why), "an undeclared port is refused", r.why);

  /* subscribe: NullCloud hears the next change at once, with a higher seq */
  await pg.nullcloud.evaluate(() => { window.__got = []; MeridianBus.subscribe("prm.engine", function (d, e) { window.__got.push(e.seq + ":" + d.name); }); });
  await pg.chat.evaluate((e) => MeridianBus.publish("prm.engine", Object.assign({}, e, { name: "K2-Horizon-4B" })), eng);
  await pg.nullcloud.waitForTimeout(300);
  const got = await pg.nullcloud.evaluate(() => window.__got);
  ok(got.join(",") === "1:Qwen3.5-4B,2:K2-Horizon-4B", "NullCloud's subscriber gets the current value, then the change (seq 1, 2)", got.join(","));

  /* cmd ports: anyone sends, only the owner reads and takes; the sender is the one Core saw
     (NullCloud and Parallel take their requests as soon as Core tells them; paused here so the test can look first) */
  await pg.nullcloud.evaluate(() => { window.__ncInbox = ncInbox; ncInbox = function () { }; });
  await pg.parallel.evaluate(() => { window.__docInbox = doctorInbox; doctorInbox = function () { }; });
  r = await pg.chat.evaluate(() => MeridianBus.send("cmd.nullcloud", { kind: "note", from: "gaming", url: "https://example.org/a", text: "https://example.org/a", ts: Date.now() }));
  ok(r.ok, "Chat sends a note to NullCloud's cmd port");
  await settle();
  const box = await pg.nullcloud.evaluate(() => MeridianBus.inbox("cmd.nullcloud").map(function (e) { return e.data.kind + "/" + e.data.from; }));
  ok(box.join() === "note/chat", "NullCloud sees it from chat, even though the note claimed gaming", box.join());
  r = await pg.chat.evaluate(() => MeridianBus.take("cmd.nullcloud"));
  ok(!r.ok && /only nullcloud/.test(r.why), "Chat cannot clear NullCloud's requests", r.why);
  await pg.nullcloud.evaluate(() => { window.ncShared = function (u) { window.__shared = u; }; ncInbox = window.__ncInbox; ncInbox(); });
  const shared = await pg.nullcloud.evaluate(() => [window.__shared || "", MeridianBus.inbox("cmd.nullcloud").length]);
  ok(shared[0] === "https://example.org/a" && shared[1] === 0, "NullCloud takes the note and opens it", JSON.stringify(shared));

  /* the Doctor: a plan to Parallel, other requests left in place, the result back to the sender */
  await pg.nullcloud.evaluate(() => MeridianBus.send("cmd.parallel", { kind: "other", ts: 1 }));
  const planId = await pg.nullcloud.evaluate(() => MeridianDoctor.sendPlan({ from: "nullcloud", ids: ["dns-auto"], area: "net", note: "test" }));
  await settle();
  const plans = await pg.parallel.evaluate(() => MeridianDoctor.inbox("parallel", "doctor-plan").map(function (p) { return p.id + "/" + p.from; }));
  await settle();
  ok(plans.length === 1 && plans[0] === planId + "/nullcloud", "Parallel gets NullCloud's plan", plans.join());
  const left = await pg.parallel.evaluate(() => MeridianBus.inbox("cmd.parallel").map(function (e) { return e.data.kind; }));
  ok(left.join() === "other", "only the plan was taken; the other request stays", left.join());
  await pg.parallel.evaluate((id) => MeridianDoctor.sendResult({ id: id, from: "nullcloud" }, "Private DNS to Automatic fixed it.", true), planId);
  await settle();
  /* NullCloud takes it by itself as soon as Core tells it (its handler runs again) */
  await pg.nullcloud.evaluate(() => { if (typeof ncInbox === "function") ncInbox(); });
  const res = await pg.nullcloud.evaluate(() => [String(state.doctor || ""), MeridianBus.inbox("cmd.nullcloud").length]);
  ok(/fixed\. Private DNS to Automatic fixed it/.test(res[0]) && res[1] === 0, "the result comes back to NullCloud, which shows it and takes it", JSON.stringify(res));

  /* tlm.app.<app>: each app checks itself in; the family drawer sees who is here */
  for (const app of Object.keys(pg)) await pg[app].evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); });
  /* Chromium shares localStorage between pages with a short delay (Core's provider does not): wait for the rows, up to
     4 s, instead of a fixed 400 ms that a slow CI runner sometimes misses for the heaviest page (Parallel) */
  const famOf = () => pg.chat.evaluate(() => ["gaming", "parallel", "nullcloud"].map(function (a) { const e = MeridianBus.read("tlm.app." + a); return a + ":" + (e ? e.from : "-"); }));
  let fam = await famOf();
  for (let i = 0; i < 20 && fam.join() !== "gaming:gaming,parallel:parallel,nullcloud:nullcloud"; i++) { await pg.chat.waitForTimeout(200); fam = await famOf(); }
  let famWhy = "";
  if (fam.join() !== "gaming:gaming,parallel:parallel,nullcloud:nullcloud") {
    /* what the missing app's own page says (its check-in now and its own copy of the row), so a failure here has evidence */
    for (const a of ["gaming", "parallel", "nullcloud"]) if (fam.indexOf(a + ":" + a) < 0) famWhy += " " + a + "=" + await pg[a].evaluate(() => { let r; try { r = MeridianMind.checkIn(true); } catch (e) { r = { threw: String(e) }; } const e = MeridianBus.read("tlm.app." + MERIDIAN_APP); return JSON.stringify({ checkIn: r, own: e ? e.from : null }); });
  }
  ok(fam.join() === "gaming:gaming,parallel:parallel,nullcloud:nullcloud", "every app checked in on its own port", fam.join() + famWhy);
  r = await pg.chat.evaluate(() => MeridianBus.publish("tlm.app.gaming", { app: "gaming" }));
  ok(!r.ok, "Chat cannot check in for Gaming");

  /* cap.now: Core's record reaches the access layer in every app */
  await pg.chat.evaluate(() => localStorage.setItem("fc|port.cap.now|v", JSON.stringify({ seq: 1, at: Date.now(), from: "core", data: { level: "root", shell: true, root: true } })));
  await pg.gaming.waitForTimeout(400);
  const cap = await pg.gaming.evaluate(() => [document.documentElement.getAttribute("data-cap"), MeridianCap.root()]);
  ok(cap[0] === "root" && cap[1] === true, "Gaming applies Core's cap.now at once (rooted phone)", cap.join());

  /* second batch: Core's job entries (keyed), the watch state, Gaming's profiles, the Doctor's lessons */
  await pg.chat.evaluate(() => localStorage.setItem("fc|port.tlm.work.chat|j1", JSON.stringify({ seq: 1, at: Date.now(), from: "core", data: { state: "done", kind: "http", text: "Through Core.", code: 200 } })));
  await settle();
  const job = await pg.chat.evaluate(() => { const r = coreRecord("j1"); return r && r.state + " " + r.text; });
  ok(job === "done Through Core.", "Chat reads its job entry from tlm.work.chat by job id", String(job));
  r = await pg.chat.evaluate(() => MeridianBus.publish("tlm.work.chat", { state: "done" }));
  ok(!r.ok, "no app writes job entries (Core's port)", r.why);
  await pg.chat.evaluate(() => localStorage.setItem("fc|port.tlm.watch|v", JSON.stringify({ seq: 3, at: Date.now(), from: "core", data: { on: true, game: "com.example.game" } })));
  await settle();
  const gs = await pg.gaming.evaluate(() => { MeridianPhone.profilesStatus = function () { return "{}"; }; window.gpCore = function () { return true; }; const st = gpStatus(); return st.watch + " " + st.active; });
  ok(gs === "true com.example.game", "Gaming shows Core's watch state from tlm.watch", gs);
  await pg.gaming.evaluate(() => gpPublish([{ pkg: "com.example.game", rotate: true }, { name: "no package" }]));
  await settle();
  const games = await pg.chat.evaluate(() => { const e = MeridianBus.read("prm.games"); return e ? e.from + " " + e.data.map(function (p) { return p.pkg; }).join() : ""; });
  ok(games === "gaming com.example.game", "Gaming publishes its profiles on prm.games (a profile without a package is left out)", games);
  await pg.parallel.evaluate(() => MeridianBus.publish("prm.doctor", { "net:dns": { area: "net", problem: "dns", fixes: { "net-pdns-auto": { ok: 1, fail: 0 } } } }));
  await settle();
  const doc = await pg.chat.evaluate(() => { const e = MeridianBus.read("prm.doctor"); return e ? e.from + " " + Object.keys(e.data).join() : ""; });
  ok(doc === "parallel net:dns", "Parallel records the Doctor's lessons on prm.doctor; Chat reads them", doc);
  r = await pg.chat.evaluate(() => MeridianBus.publish("prm.doctor", {}));
  ok(!r.ok && /does not own/.test(r.why), "Chat cannot overwrite the Doctor's lessons", r.why);

  /* no app writes the old shared names any more */
  const old = await pg.chat.evaluate(() => Object.keys(localStorage).filter(function (k) { return /^fc\|(brain|family|inbox\.|work\.|doctor\||gaming\||core\|watch\|)/.test(k); }));
  ok(!old.length, "nothing was written to the retired names (brain, family, inbox.*, work.*, doctor, gaming, core watch)", old.join());
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
