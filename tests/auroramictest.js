/* Aurora's microphone and ears in the apps (3.0.15), on shared/web/meridian-voice.js and meridian-aurora.js themselves, with
   Core played by a stand-in that answers the way Core's Auralis does. Alen (S26): "she does not answer to 'Aurora' and the
   microphone button cannot be pressed / does nothing". What is checked here, off the phone:
     - a finger's tap on her microphone listens and shows it (red, "Listening…"), her own voice is stopped first (else Core
       takes what you say for her echo and drops it);
     - one tap, a sentence and a pause is enough: the sentence Core writes is taken without a second tap (before, it was lost);
     - a second tap still ends the sentence, and the answer reaches one callback once;
     - what went wrong is said in Core's words (microphone not allowed), and ears that never start end with a reason, not
       silence (10 s);
     - her ears come back in an app after an update when you had them on (Core's PendingIntent: MeridianData.auralisResume),
       at most every 30 s, and never when you had turned them off;
     - her button moves off a page control it would cover (it took Parallel's Stop's taps), and stays put where nothing is;
     - "what's new" and questions about Meridian are answered from the release history Core keeps in its Mind (context cards
       meridian-*), read from Core each time.
   node tests/auroramictest.js */
const path = require("path"), fs = require("fs"), os = require("os");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 260) : "")); if (!c) fails++; };
const PAGE = '<!doctype html><html><head><meta name="viewport" content="width=device-width"></head><body style="margin:0;height:1400px;background:#000">'
  + '<div id="row" style="position:fixed;right:8px;bottom:220px;display:none"><button id="stop" style="width:90px;height:48px">Stop</button></div></body></html>';
const FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "maumic-")), "page.html");
fs.writeFileSync(FILE, PAGE);

/* Core's Auralis, played: state {on, wanted, why}; ptt down:true answers ok once the ears are "on"; a heard sentence is written
   when the test says so (as Core does when its speech gate ends the turn) */
function core(o) {
  const db = {}; window.__calls = []; window.__o = o;
  window.MERIDIAN_APP = o.app || "chat"; localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" }));
  window.__db = db;
  window.__heard = (text, addressed) => { db["auralis/heard"] = JSON.stringify({ id: Date.now(), text, final: true, addressed: addressed !== false, at: Date.now() }); };
  window.MeridianData = { available: () => "1", get: (n, k) => db[n + "/" + k] || "", put: (n, k, v) => { db[n + "/" + k] = v; return "ok"; }, list: () => "{}", watch: () => "ok",
    auralis: (op, j) => { __calls.push(op);
      if (op === "state") return JSON.stringify(Object.assign({ ok: true, on: true, wanted: true, models: { voice: { ready: true } } }, __o.state || {}));
      if (op === "ptt") return __o.pttFails ? '{"ok":false,"why":"not listening"}' : '{"ok":true}';
      return '{"ok":true}'; },
    mind: (op, j) => { __calls.push("mind." + op); const a = JSON.parse(j);
      if (op !== "query") return '{"ok":false}';
      return JSON.stringify({ ok: true, hits: (__o.docs || []).filter(h => !a.kinds || a.kinds.indexOf(h.kind) >= 0) }); } };
  if (o.resume) MeridianData.auralisResume = () => { __calls.push("auralisResume"); return '{"ok":true,"act":"START"}'; };
  if (o.listenScreen) MeridianData.auralisListen = () => { __calls.push("auralisListen"); return "ok"; };
}
async function app(b, o) {
  const ctx = await b.newContext({ viewport: { width: 384, height: 832 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.errs = errs;
  if (o.clock) await p.clock.install();
  await p.addInitScript(core, o);
  await p.goto("file://" + FILE);
  if (o.row) await p.evaluate(() => { document.getElementById("row").style.display = "block"; window.__stops = 0; document.getElementById("stop").addEventListener("click", () => __stops++); });
  for (const f of ["meridian-voice.js", "meridian-deck.js", "meridian-aurora.js"]) await p.addScriptTag({ path: path.join(ROOT, "shared/web", f) });
  if (o.clock) await p.clock.runFor(600); else await p.waitForTimeout(400);
  return p;
}
const calls = p => p.evaluate(() => __calls.slice());

(async () => {
  const b = await chromium.launch(launchOpts({}));

  /* 1. one tap, a sentence, a pause */
  let p = await app(b, { state: { on: true } });
  await p.evaluate(() => { MeridianAurora.say("Hello there, I am talking right now.", []); window.__heardBy = []; const h0 = MeridianAurora.hear; });
  await p.waitForTimeout(200);
  await p.tap("#mau .mau-mic"); await p.waitForTimeout(150);
  let c = await calls(p);
  ok(c.indexOf("hush") >= 0 && c.indexOf("hush") < c.lastIndexOf("ptt"), "a tap on her microphone stops her own voice first, then holds to talk", c.join(","));
  ok(await p.evaluate(() => document.querySelector("#mau .mau-mic").classList.contains("on") && /Listening/.test(document.querySelector("#mau input").placeholder)), "the microphone shows that it listens");
  ok(await p.evaluate(() => MeridianVoice.listening()), "MeridianVoice is listening");
  await p.evaluate(() => __heard("what is this screen"));
  await p.waitForTimeout(700);
  ok(await p.evaluate(() => !MeridianVoice.busy() && !document.querySelector("#mau .mau-mic").classList.contains("on")), "the sentence Core wrote after a pause is taken without a second tap");
  ok(await p.evaluate(() => /You are in Chat/.test(document.querySelector("#mau .mau-t").textContent)), "and Aurora answers it (\"what is this screen\")", await p.evaluate(() => document.querySelector("#mau .mau-t").textContent));
  c = await calls(p);
  ok(c.filter(x => x === "ptt").length >= 2, "push to talk is let go when the sentence came");

  /* 2. two taps: the second ends the sentence, one callback once */
  await p.evaluate(() => { window.__got = []; MeridianVoice.listen(function (t, e) { __got.push(["first", t, e]); }); });
  await p.waitForTimeout(100);
  const st = await p.evaluate(() => MeridianVoice.listen(function (t, e) { __got.push(["second", t, e]); }));
  ok(st === "thinking", "a second call ends the sentence (thinking)", st);
  await p.evaluate(() => __heard("open gaming"));
  await p.waitForTimeout(600);
  let got = await p.evaluate(() => __got);
  ok(got.length === 1 && got[0][0] === "second" && got[0][1] === "open gaming", "what was said reaches the second tap's callback, once", JSON.stringify(got));
  ok(p.errs.length === 0, "no page errors", p.errs.join("; "));
  await p.context().close();

  /* 3. Core's words when the microphone is not allowed: Core's page, start refused */
  p = await app(b, { app: "core", state: { on: false, wanted: false } });
  await p.evaluate(() => { window.HubNative = { auralis: (op, j) => { __calls.push("hub." + op); if (op === "state") return JSON.stringify({ ok: true, on: false }); if (op === "start") return '{"ok":false,"why":"permission"}'; return '{"ok":true}'; } }; });
  await p.evaluate(() => MeridianAurora.open()); await p.waitForTimeout(200);
  await p.tap("#mau .mau-mic"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => /allow the microphone/i.test(document.querySelector("#mau .mau-t").textContent) && !document.querySelector("#mau .mau-mic").classList.contains("on")), "microphone not allowed: she says so in Core's words, the button is not left listening", await p.evaluate(() => document.querySelector("#mau .mau-t").textContent));
  await p.context().close();

  /* 4. ears that never start: a reason after 10 s, not silence */
  p = await app(b, { state: { on: false, wanted: false }, pttFails: true, listenScreen: true, clock: true });
  await p.evaluate(() => { window.__got = []; MeridianVoice.listen(function (t, e) { __got.push([t, e]); }); });
  c = await calls(p);
  ok(c.indexOf("auralisListen") >= 0, "Core's ears off, no PendingIntent wanted: Core's start screen is opened (it asks for the microphone)", c.join(","));
  await p.clock.runFor(11000);
  got = await p.evaluate(() => __got);
  ok(got.length === 1 && got[0][0] === "" && /did not start/.test(got[0][1] || ""), "ears that never start end with a reason", JSON.stringify(got));
  ok(await p.evaluate(() => !MeridianVoice.busy()), "and the microphone is free again");
  await p.context().close();

  /* 5. her ears come back in an app after an update (Core's PendingIntent), at most every 30 s, only when you wanted them */
  p = await app(b, { state: { on: false, wanted: true }, resume: true, clock: true });
  await p.clock.runFor(5000);
  c = await calls(p);
  ok(c.filter(x => x === "auralisResume").length === 1, "wanted and off: the app sends Core's PendingIntent once", c.join(","));
  await p.evaluate(() => MeridianVoice.resume()); c = await calls(p);
  ok(c.filter(x => x === "auralisResume").length === 1, "not again within 30 s");
  await p.evaluate(() => { window.__o.state = { on: false, wanted: true }; }); await p.clock.runFor(31000);
  await p.evaluate(() => MeridianVoice.resume()); c = await calls(p);
  ok(c.filter(x => x === "auralisResume").length === 2, "again after 30 s when they are still off");
  await p.evaluate(() => { window.__o.state = { on: false, wanted: false }; }); await p.clock.runFor(31000);
  await p.evaluate(() => MeridianVoice.resume()); c = await calls(p);
  ok(c.filter(x => x === "auralisResume").length === 2, "never when you turned them off (Stop)");
  await p.evaluate(() => { window.__o.state = { on: false, wanted: true }; });
  await p.evaluate(() => { window.__got = []; MeridianVoice.listen(function (t, e) { __got.push([t, e]); }); });
  c = await calls(p);
  ok(c.filter(x => x === "auralisResume").length === 3 && c.indexOf("auralisListen") < 0, "the microphone in an app after an update: Core's PendingIntent, no screen opened", c.join(","));
  await p.context().close();

  /* 6. (3.0.17) her button lives in the dock, never over the page: with the drawer closed only its narrow tab is on the edge,
     so a page control at the bottom right (Parallel's Stop) is free; opened, her button opens her and sits above the orb */
  p = await app(b, { row: true });
  const r6 = await p.evaluate(() => {
    const s = document.getElementById("stop").getBoundingClientRect(), x = s.left + s.width - 20, y = s.top + s.height / 2;
    const top = document.elementFromPoint(x, y), d = document.getElementById("m-dock");
    return { top: top && top.id, shut: !!d && d.classList.contains("shut"), inDock: !!document.querySelector("#m-dock #mau-btn") };
  });
  ok(r6.top === "stop" && r6.shut && r6.inDock, "her button is in the closed dock: the page's Stop is free", JSON.stringify(r6));
  await p.tap("#stop"); ok(await p.evaluate(() => __stops === 1), "a tap on Stop presses Stop");
  await p.tap("#m-dock .mdock-tab"); await p.waitForTimeout(450);
  await p.tap("#mau-btn"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !!document.querySelector("#mau.on")), "the dock opened, her button opens her");
  ok(await p.evaluate(() => { const m = document.getElementById("mau-btn").getBoundingClientRect(), o = document.getElementById("mdk-orb").getBoundingClientRect(); return m.bottom <= o.top; }), "her button sits above the orb in the dock");
  await p.context().close();

  /* 7. what's new, from the release history Core keeps (context cards meridian-*), read from Core each time */
  const docs = [
    { id: "meridian-whats-new", kind: "ctx", title: "What's new in Meridian (the latest 3 releases)", text: "Meridian Family 3.0.1.4 (2026-11-30). Repro Lab keeps evidence you can trust. Proven means proven.\nMeridian Family 3.0.13 (2026-11-29). Android Lab.", trust: "SOURCE" },
    { id: "meridian-rel-3-0-1-4", kind: "ctx", title: "Meridian 3.0.1.4: what this release brought", text: "Meridian Family 3.0.1.4 (2026-11-30). Repro Lab keeps evidence you can trust. Every run is pass, fail or unresolved.", trust: "SOURCE" },
    { id: "c-other", kind: "ctx", title: "someone else's context", text: "Repro Lab is great", trust: "UNVERIFIED" }];
  p = await app(b, { docs });
  await p.evaluate(() => MeridianAurora.hear("Aurora, what's new?")); await p.waitForTimeout(200);
  let t = await p.evaluate(() => document.querySelector("#mau .mau-t").textContent);
  ok(/^What's new: Meridian Family 3\.0\.1\.4/.test(t) && /3\.0\.13/.test(t), "\"what's new\": the newest releases, from Core's release cards", t);
  c = await calls(p);
  ok(c.indexOf("mind.query") >= 0, "asked of Core's Mind at the question (nothing kept in the page)");
  await p.evaluate(() => MeridianAurora.hear("what does repro lab do in meridian")); await p.waitForTimeout(300);
  t = await p.evaluate(() => document.querySelector("#mau .mau-t").textContent);
  ok(/From Meridian's release notes: Meridian Family 3\.0\.1\.4/.test(t) && !/someone else/.test(t), "a question about Meridian with no model: answered from the release card (not another app's context)", t);
  await p.context().close();

  /* 8. 3.0.40 Aurora's manual (meridian-man-*): about Meridian it comes before the release notes and the family's cards */
  const man = docs.concat([{ id: "meridian-man-troubleshooting-core-is-not-allowed-to-run-termux-commands", kind: "ctx", title: "Meridian troubleshooting: Core is not allowed to run Termux commands",
    text: "Android must allow Core to run commands in Termux. Core › Settings › Termux › Connect Termux (once). If it is still refused: Android Settings › Apps › Meridian Core › Permissions.", trust: "SOURCE" }]);
  p = await app(b, { docs: man });
  await p.evaluate(() => MeridianAurora.hear("why can't core run termux commands")); await p.waitForTimeout(300);
  t = await p.evaluate(() => document.querySelector("#mau .mau-t").textContent);
  ok(/^From Meridian's manual: Android must allow Core to run commands in Termux\. Core › Settings › Termux › Connect Termux/.test(t), "a problem with no model: answered from the manual, with where to tap", t);
  await p.evaluate(() => MeridianAurora.hear("Aurora, what's new?")); await p.waitForTimeout(200);
  t = await p.evaluate(() => document.querySelector("#mau .mau-t").textContent);
  ok(/^What's new: Meridian Family 3\.0\.1\.4/.test(t), "\"what's new\" still comes from the release notes, not the manual", t);
  await p.context().close();

  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
