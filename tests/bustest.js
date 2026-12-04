/* Phase B: the port bus between the real app pages. Chat, NullCloud, Parallel and Gaming open in one browser and share a
   stand-in for Meridian Core's data provider (localStorage, which file:// pages share; a write in one page is announced in
   the others like Core's ContentObserver notice). The stand-in records the calling app as Core does; the full write rules
   are Core's (PortRules.java, JVM tests) and tests/portparity.js proves the apps check the same.
   3.0.15 (CI flakes): Core's provider answers at once in every app; Chromium's localStorage between separate tabs does not
   (each tab is its own renderer and a write reaches the others later, seconds later on a loaded CI runner: reproduced here
   with every core busy, 7 of 8 runs failed). So the other three pages are opened by Chat's page (window.open): one browsing
   context group, one renderer, one localStorage, and a write is there for every page the moment it is made, as with Core;
   and a write notifies every page directly (Core's ContentObserver), not through Chromium's storage event.
   The rows are this run's own (fc|<run>|…), every write is reported to the test (exposeBinding), and each step waits for
   its condition (bounded), never for a fixed time.
   node tests/bustest.js   (after python3 tools/assemble.py) */
const path = require("path"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const PAGES = { gaming: "out/assets/www_gaming/index.html", chat: "out/assets/www/index.html", parallel: "out/assets/www_parallel/index.html", nullcloud: "out/assets/www_nullcloud/index.html" };

function fakeCore(RUN) {
  /* one localStorage key per row ("fc|<run>|<ns>|<k>"), so pages never overwrite each other's rows and no other run's rows count */
  const P = "fc|" + RUN + "|";
  const rowKey = (ns, k) => P + ns + "|" + k;
  const nsOf = (key) => { const r = key.slice(P.length); return r.slice(0, r.lastIndexOf("|")); };
  function rows(ns) { const o = {}; for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (key.indexOf(P + ns + "|") === 0 && nsOf(key) === ns) o[key.slice((P + ns + "|").length)] = localStorage.getItem(key); } return o; }
  const watched = {};
  /* Core tells every app that watches a namespace; here every page of the run is in one list kept by Chat's page (the
     opener), and a write notifies each of them directly, like Core's ContentObserver, not through Chromium's storage event */
  let root = null; try { root = window.opener && window.opener.__fcRoot; } catch (e) { }
  const R = window.__fcRoot = root || { wins: [] }; R.wins.push(window);
  window.__fcHear = function (ns) { if (watched[ns] && window.__meridianData) window.__meridianData(ns); };
  window.__fcCore = function (ns, k, v) { localStorage.setItem(rowKey(ns, k), v); notify(ns); };
  const me = () => String(window.MERIDIAN_APP || "");
  const port = (n) => (window.MeridianBus && MeridianBus.ports().ports || {})[n];
  function notify(ns) { R.wins.forEach(function (w) { try { if (!w.closed) w.setTimeout(function () { w.__fcHear(ns); }, 0); } catch (e) { } }); }
  function write(op, name, json, key) {
    const ns = "port." + name, p = port(name);
    if (!p) return JSON.stringify({ ok: false, why: "undeclared" });
    if ((op === "pub" || op === "take") && p.owner !== me()) return JSON.stringify({ ok: false, why: "not owner" });
    if (op === "take") { Object.keys(rows(ns)).forEach(function (k) { if (!key || k === key) localStorage.removeItem(rowKey(ns, k)); }); notify(ns); return JSON.stringify({ ok: true }); }
    const seq = Number(localStorage.getItem(rowKey("portseq", name)) || 0) + 1; localStorage.setItem(rowKey("portseq", name), String(seq));
    const env = '{"seq":' + seq + ',"at":' + Date.now() + ',"from":"' + me() + '","data":' + json + "}";
    localStorage.setItem(rowKey(ns, op === "pub" ? "v" : String(seq).padStart(12, "0")), env);
    try { if (window.__busWrote) window.__busWrote(me(), op, name, seq); } catch (e) { }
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
}
(async () => {
  const D = require("./pwdiag");
  const RUN = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), P = "fc|" + RUN + "|";
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const d = await D.open(b, "bustest");
  const ctx = await d.context({ viewport: { width: 360, height: 780 }, reducedMotion: "reduce" });
  const errs = [], writes = [];
  /* every write the stand-in Core takes, from which app, in order: the evidence when a step fails */
  await ctx.exposeBinding("__busWrote", (src, app, op, name, seq) => { writes.push(app + " " + op + " " + name + "#" + seq); d.step("bus " + app + " " + op + " " + name + " seq " + seq); });
  await ctx.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await ctx.addInitScript(fakeCore, RUN);
  const pg = {};
  const stop = async (why) => { await d.fail(why); console.log("FAIL " + why); await D.bound(b.close(), 15000); process.exit(1); };
  /* wait (bounded) until fn(arg) in that page gives a value good() accepts; returns the last value seen either way */
  const until = async (page, fn, arg, good, ms) => {
    const end = Date.now() + (ms || 10000); let v;
    for (;;) {
      v = await D.bound(page.evaluate(fn, arg), 15000, "the page did not answer");
      if (v && v.timedOut) { await stop("a page stopped answering: " + v.timedOut); }
      if (good(v) || Date.now() > end) return v;
      await new Promise(r => setTimeout(r, 50));
    }
  };
  /* an app's page is ready when its bus and Mind are there and its own first check-in is written (meridian-mind.js, 1.5 s) */
  const readyApp = (page, app) => until(page, (a) => !!(window.MeridianBus && window.MeridianMind && document.readyState !== "loading" && MeridianBus.read("tlm.app." + a)), app, (v) => v === true, 30000);
  const chatP = await d.watch(await ctx.newPage(), "chat"); chatP.on("pageerror", e => errs.push("chat: " + e.message));
  const nav = await chatP.goto("file://" + path.join(ROOT, PAGES.chat), { waitUntil: "commit", timeout: 30000 }).then(() => "", e => e.message.split("\n")[0]);
  if (nav) return stop("Chat's page did not commit: " + nav);
  if (!(await readyApp(chatP, "chat"))) return stop("Chat's page did not become ready");
  pg.chat = chatP;
  console.log("env " + await D.envLine(chatP));
  for (const app of ["gaming", "parallel", "nullcloud"]) {
    const [p] = await Promise.all([ctx.waitForEvent("page", { timeout: 30000 }), chatP.evaluate((u) => { window.open(u, "_blank"); }, "file://" + path.join(ROOT, PAGES[app]))]);
    await d.watch(p, app); p.on("pageerror", e => errs.push(app + ": " + e.message));
    if (!(await readyApp(p, app))) return stop(app + "'s page did not become ready");
    pg[app] = p;
  }
  /* the precondition of this design: Chat can reach every other page's window directly (one browsing context group) */
  const group = await Promise.all(["gaming", "parallel", "nullcloud"].map((a) => pg[a].evaluate(() => { try { return !!(window.opener && window.opener.document && window.opener.MERIDIAN_APP === "chat"); } catch (e) { return false; } })));
  ok(group.every(Boolean), "the four pages share one browsing context group (one storage, as Core's provider is one)", group.join());
  /* only this run's rows are cleared (the first check-ins), nothing else */
  await pg.chat.evaluate((pre) => Object.keys(localStorage).filter((k) => k.indexOf(pre) === 0).forEach((k) => localStorage.removeItem(k)), P);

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
  const got = await until(pg.nullcloud, () => window.__got, null, (g) => g.length >= 2);
  ok(got.join(",") === "1:Qwen3.5-4B,2:K2-Horizon-4B", "NullCloud's subscriber gets the current value, then the change (seq 1, 2)", got.join(","));

  /* cmd ports: anyone sends, only the owner reads and takes; the sender is the one Core saw
     (NullCloud and Parallel take their requests as soon as Core tells them; paused here so the test can look first) */
  await pg.nullcloud.evaluate(() => { window.__ncInbox = ncInbox; ncInbox = function () { }; });
  await pg.parallel.evaluate(() => { window.__docInbox = doctorInbox; doctorInbox = function () { }; });
  r = await pg.chat.evaluate(() => MeridianBus.send("cmd.nullcloud", { kind: "note", from: "gaming", url: "https://example.org/a", text: "https://example.org/a", ts: Date.now() }));
  ok(r.ok, "Chat sends a note to NullCloud's cmd port");
  const box = await pg.nullcloud.evaluate(() => MeridianBus.inbox("cmd.nullcloud").map(function (e) { return e.data.kind + "/" + e.data.from; }));
  ok(box.join() === "note/chat", "NullCloud sees it from chat, even though the note claimed gaming", box.join());
  r = await pg.chat.evaluate(() => MeridianBus.take("cmd.nullcloud"));
  ok(!r.ok && /only nullcloud/.test(r.why), "Chat cannot clear NullCloud's requests", r.why);
  await pg.nullcloud.evaluate(() => { window.ncShared = function (u) { window.__shared = u; }; ncInbox = window.__ncInbox; ncInbox(); });
  const shared = await pg.nullcloud.evaluate(() => [window.__shared || "", MeridianBus.inbox("cmd.nullcloud").length]);
  ok(shared[0] === "https://example.org/a" && shared[1] === 0, "NullCloud takes the note and opens it", JSON.stringify(shared));

  /* the Doctor: a plan to Parallel, other requests left in place, the result back to the sender */
  await pg.nullcloud.evaluate(() => MeridianBus.send("cmd.parallel", { kind: "other", ts: 1 }));
  /* 3.0.32 Parallel can open the plan and render the Doctor (which clears doctor.plan) between two looks: every plan it
     opens is noted here, so the check sees it whenever it happened (this was the "none" flake in CI) */
  await pg.parallel.evaluate(() => { window.__opened = []; if (typeof openDoctor === "function" && !window.__od) { window.__od = openDoctor; openDoctor = function (a, p) { if (p) window.__opened.push(p.id + "/" + p.from + " (opened)"); return window.__od.apply(this, arguments); }; } });
  const planId = await pg.nullcloud.evaluate(() => MeridianDoctor.sendPlan({ from: "nullcloud", ids: ["dns-auto"], area: "net", note: "test" }));
  /* Parallel may take the plan by itself first (doctorInbox runs when Core wakes it, and opens the Doctor with it): either
     way it is Parallel that has it, exactly once */
  const plans = await until(pg.parallel, () => MeridianDoctor.inbox("parallel", "doctor-plan").map(function (p) { return p.id + "/" + p.from; })
    .concat(window.__opened.splice(0)), null, (v) => v.length >= 1);
  ok(plans.length === 1 && plans[0].indexOf(planId + "/nullcloud") === 0, "Parallel gets NullCloud's plan", plans.join() || "none");
  const left = await pg.parallel.evaluate(() => MeridianBus.inbox("cmd.parallel").map(function (e) { return e.data.kind; }));
  ok(left.join() === "other", "only the plan was taken; the other request stays", left.join());
  await pg.parallel.evaluate((id) => MeridianDoctor.sendResult({ id: id, from: "nullcloud" }, "Private DNS to Automatic fixed it.", true), planId);
  /* NullCloud takes it by itself as soon as Core tells it (its handler runs again) */
  const res = await until(pg.nullcloud, () => { if (typeof ncInbox === "function") ncInbox(); return [String(state.doctor || ""), MeridianBus.inbox("cmd.nullcloud").length]; }, null, (v) => /fixed\./.test(v[0]) && v[1] === 0);
  ok(/fixed\. Private DNS to Automatic fixed it/.test(res[0]) && res[1] === 0, "the result comes back to NullCloud, which shows it and takes it", JSON.stringify(res));

  /* tlm.app.<app>: each app checks itself in; the family drawer sees who is here */
  const t0 = Date.now();
  for (const app of Object.keys(pg)) await pg[app].evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); });
  /* this step's check-ins only: a row from before the visibility change does not count */
  const fam = await until(pg.chat, (t) => ["gaming", "parallel", "nullcloud"].map(function (a) { const e = MeridianBus.read("tlm.app." + a); return a + ":" + (e && e.at >= t ? e.from : "-"); }), t0, (v) => v.join() === "gaming:gaming,parallel:parallel,nullcloud:nullcloud");
  let famWhy = "";
  if (fam.join() !== "gaming:gaming,parallel:parallel,nullcloud:nullcloud") {
    for (const a of ["gaming", "parallel", "nullcloud"]) if (fam.indexOf(a + ":" + a) < 0) famWhy += " " + a + "=" + await pg[a].evaluate(() => { let r; try { r = MeridianMind.checkIn(true); } catch (e) { r = { threw: String(e) }; } const e = MeridianBus.read("tlm.app." + MERIDIAN_APP); return JSON.stringify({ checkIn: r, own: e ? e.from : null }); });
    famWhy += " | writes: " + writes.filter(w => / tlm\.app\./.test(w)).slice(-8).join(", ");
  }
  ok(fam.join() === "gaming:gaming,parallel:parallel,nullcloud:nullcloud", "every app checked in on its own port", fam.join() + famWhy);
  r = await pg.chat.evaluate(() => MeridianBus.publish("tlm.app.gaming", { app: "gaming" }));
  ok(!r.ok, "Chat cannot check in for Gaming");

  /* cap.now: Core's record reaches the access layer in every app */
  await pg.chat.evaluate((pre) => __fcCore("port.cap.now", "v", JSON.stringify({ seq: 1, at: Date.now(), from: "core", data: { level: "root", shell: true, root: true } })), P);
  const cap = await until(pg.gaming, () => [document.documentElement.getAttribute("data-cap"), MeridianCap.root()], null, (v) => v[0] === "root" && v[1] === true);
  ok(cap[0] === "root" && cap[1] === true, "Gaming applies Core's cap.now at once (rooted phone)", cap.join());

  /* second batch: Core's job entries (keyed), the watch state, Gaming's profiles, the Doctor's lessons */
  await pg.chat.evaluate((pre) => __fcCore("port.tlm.work.chat", "j1", JSON.stringify({ seq: 1, at: Date.now(), from: "core", data: { state: "done", kind: "http", text: "Through Core.", code: 200 } })), P);
  const job = await until(pg.chat, () => { const r = coreRecord("j1"); return r && r.state + " " + r.text; }, null, (v) => v === "done Through Core.");
  ok(job === "done Through Core.", "Chat reads its job entry from tlm.work.chat by job id", String(job));
  r = await pg.chat.evaluate(() => MeridianBus.publish("tlm.work.chat", { state: "done" }));
  ok(!r.ok, "no app writes job entries (Core's port)", r.why);
  await pg.chat.evaluate((pre) => __fcCore("port.tlm.watch", "v", JSON.stringify({ seq: 3, at: Date.now(), from: "core", data: { on: true, game: "com.example.game" } })), P);
  const gs = await until(pg.gaming, () => { MeridianPhone.profilesStatus = function () { return "{}"; }; window.gpCore = function () { return true; }; const st = gpStatus(); return st.watch + " " + st.active; }, null, (v) => v === "true com.example.game");
  ok(gs === "true com.example.game", "Gaming shows Core's watch state from tlm.watch", gs);
  await pg.gaming.evaluate(() => gpPublish([{ pkg: "com.example.game", rotate: true }, { name: "no package" }]));
  const games = await pg.chat.evaluate(() => { const e = MeridianBus.read("prm.games"); return e ? e.from + " " + e.data.map(function (p) { return p.pkg; }).join() : ""; });
  ok(games === "gaming com.example.game", "Gaming publishes its profiles on prm.games (a profile without a package is left out)", games);
  await pg.parallel.evaluate(() => MeridianBus.publish("prm.doctor", { "net:dns": { area: "net", problem: "dns", fixes: { "net-pdns-auto": { ok: 1, fail: 0 } } } }));
  const doc = await pg.chat.evaluate(() => { const e = MeridianBus.read("prm.doctor"); return e ? e.from + " " + Object.keys(e.data).join() : ""; });
  ok(doc === "parallel net:dns", "Parallel records the Doctor's lessons on prm.doctor; Chat reads them", doc);
  r = await pg.chat.evaluate(() => MeridianBus.publish("prm.doctor", {}));
  ok(!r.ok && /does not own/.test(r.why), "Chat cannot overwrite the Doctor's lessons", r.why);

  /* no app writes the old shared names any more */
  const old = await pg.chat.evaluate((pre) => Object.keys(localStorage).filter(function (k) { return k.indexOf(pre) === 0 && /^(brain|family|inbox\.|work\.|doctor\||gaming\||core\|watch\|)/.test(k.slice(pre.length)); }), P);
  ok(!old.length, "nothing was written to the retired names (brain, family, inbox.*, work.*, doctor, gaming, core watch)", old.join());
  ok(!errs.length, "no page errors", errs.join(" | "));
  if (fails) await d.fail(fails + " check(s) failed"); else await d.close();
  await D.bound(b.close(), 15000);
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
