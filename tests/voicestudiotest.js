/* Aurora's Voice studio (3.0.00, shared/web/meridian-voice-studio.js) on Core's own page: Settings opens it, and every
   step goes to the one engine, Aurora's in Meridian Core (Auralis; here played: HubNative.auralis records each request and
   answers as Core does). Voice (presets, the mix, Save), Better (A or B, the next pair from your choice), Words (say a
   word: her three closest ways, the stress by ear, Keep; or write how it sounds), the change log with Undo, Ears.
   No Termux anywhere. Nothing leaves the page.
   node tests/voicestudiotest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function fakeCore() {
  const db = {};
  const put = (n, k, v) => { (db[n] = db[n] || {})[k] = v; };
  const get = (n, k) => (db[n] || {})[k] || "";
  /* Auralis in Core, played: her voice, learning a word, its state, what it learned, a proposal, revisions, the ledger */
  const aur = window.__aur = { on: false, learning: true, revision: 2, applied: {}, calls: [], vdl: true, previews: [] };
  const auralis = (op, j) => { const a = JSON.parse(j || "{}"); aur.calls.push(op + " " + j);
    if (op === "preview") { aur.previews.push(a); return '{"ok":true}'; }
    if (op === "learnstop") { aur.stopped = (aur.stopped || 0) + 1; return '{"ok":true}'; }
    if (op === "learn" && String(a.word).toLowerCase() === "silent") { aur.learnWord = a.word; put("auralis", "learned", JSON.stringify({ word: "silent", state: "listening", at: Date.now() })); return '{"ok":true}'; }   /* nothing will be heard */
    if (op === "learn") { aur.learnWord = a.word; const w = a.word.toLowerCase();
      setTimeout(() => put("auralis", "learned", JSON.stringify({ word: w, state: "working", at: Date.now() })), 150);
      setTimeout(() => put("auralis", "learned", JSON.stringify({ word: w, state: "done", at: Date.now(), options: [
        { id: "o0", ipa: "ˈalen", how: "hr", pick: 0, stress: [{ id: "s0x0", ipa: "ˈalen" }, { id: "s0x1", ipa: "alˈen" }] },
        { id: "o1", ipa: "ˈælɛn", how: "en", pick: 0, stress: [{ id: "s1x0", ipa: "ˈælɛn" }, { id: "s1x1", ipa: "ælˈɛn" }] },
        { id: "o2", ipa: "ˈalən", how: "nl", pick: 0, stress: [{ id: "s2x0", ipa: "ˈalən" }] }] })), 500);
      return '{"ok":true}'; }
    if (op === "learnplay") { aur.played = a.id; return '{"ok":true}'; }
    if (op === "keep") { const m = JSON.parse(get("auralis", "words") || "{}"); m[a.word] = "/" + a.ipa + "/"; put("auralis", "words", JSON.stringify(m)); return '{"ok":true}'; }
    if (op === "soundsof") return JSON.stringify({ ok: true, ipa: "ˈɑlɛn" });
    if (op === "start") { aur.on = true; return '{"ok":true}'; }
    if (op === "stop") { aur.on = false; return '{"ok":true}'; }
    if (op === "learning") { aur.learning = a.on; return '{"ok":true}'; }
    if (op === "download") { if (a.id === "voice") aur.vdl = true; else if (a.id === "wake") aur.wdl = true; else aur.dl = true; return '{"ok":true}'; }
    if (op === "say") { aur.said = a.text; return '{"ok":true}'; }
    if (op === "wake") { if ("on" in a) aur.wake = a.on; if ("high" in a) aur.high = a.high; return '{"ok":true}'; }
    if (op === "ptt") { (aur.ptt = aur.ptt || []).push(a.down); return '{"ok":true}'; }
    if (op === "bargein") { aur.barge = a.on; return '{"ok":true}'; }
    if (op === "voicechanged") { aur.vchanged = (aur.vchanged || 0) + 1; return '{"ok":true}'; }
    if (op === "unmodel") { aur.un = true; return '{"ok":true}'; }
    if (op === "state") return JSON.stringify({ ok: true, models: { ears: { title: "ears", ready: !!aur.dl, mb: 72, busy: false }, voice: { title: "voice", ready: !!aur.vdl, mb: 148, busy: false }, wake: { title: "wake", ready: !!aur.wdl, mb: 5, busy: false } }, wake: { on: aur.wake !== false, high: !!aur.high }, voice: { ready: !!aur.vdl, speaking: false, bargeIn: aur.barge !== false }, echoCanceller: true, ears: { status: aur.dl ? "ready" : "missing" }, on: aur.on, learning: aur.learning, level: -30, floor: -55, endSilenceMs: aur.applied.endSilenceMs || 700, revision: aur.revision,
      lastTurn: aur.on ? { at: 1, ms: 2400, decision: "HOLD", reasons: ["LOW_SNR"] } : null });
    if (op === "profile") return JSON.stringify({ ok: true, profile: { revision: aur.revision, identity: { PITCH_ST: { median: -4.2, mad: 1, n: 3, conf: 0.8 } } }, revisions: [1] });
    if (op === "proposals") return JSON.stringify({ ok: true, proposals: aur.applied.endSilenceMs ? [] : [{ key: "endSilenceMs", value: 650, why: "your long pauses are 400 ms" }] });
    if (op === "approve") { aur.applied[a.key] = a.value; aur.revision++; return '{"ok":true}'; }
    if (op === "rollback") { aur.applied = {}; aur.revision++; return '{"ok":true}'; }
    if (op === "reset") { aur.reset = true; return '{"ok":true}'; }
    if (op === "ledger") return JSON.stringify({ ok: true, ledger: [{ at: Date.now(), type: "SAMPLE_ACCEPTED", detail: "2.4 s, voiced 40%", revision: 2 }] });
    return '{"ok":false}'; };
  window.HubNative = new Proxy({}, { get: (t, k) => k === "auralis" ? auralis : () => "" });
  window.MeridianData = { available: () => "1", get: get, put: (n, k, v) => { put(n, k, v); return "ok"; }, del: () => "ok",
    list: n => JSON.stringify(db[n] || {}), watch: () => "ok", mind: () => "{}", lib: () => "{}", care: () => "{}", health: () => "{}", constitution: () => "{}" };
}

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });
  await p.addInitScript(fakeCore);
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await p.waitForTimeout(1500);
  const lastPreview = () => p.evaluate(() => JSON.stringify(__aur.previews[__aur.previews.length - 1] || {}));
  const voiceSaved = () => p.evaluate(() => JSON.parse(MeridianData.get("auralis", "voice") || "{}"));
  const tap = async sel => { await p.click(sel); await p.waitForTimeout(250); };

  ok(await p.evaluate(() => !!document.getElementById("vsopen")), "Core's Settings has Open Voice studio, next to the Theme Studio");
  await p.evaluate(() => document.getElementById("vsopen").click()); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector(".vs-view")), "it opens the studio");
  ok(await p.evaluate(() => /Aoede/.test(document.querySelector(".vs-body").textContent) && /Isabella/.test(document.querySelector(".vs-body").textContent)), "with no saved voice she is Aurora as made: Aoede and Isabella");
  ok(await p.evaluate(() => !document.querySelector('[data-vs-set="pitch"]') && !!document.querySelector('[data-vs-set="speed"]')), "the voice has what the engine does: the mix and the speed");
  /* 3.0.12: Aurora's first meeting: on until you turn it off here (Core data aurora/intro, read by all five apps) */
  ok(await p.evaluate(() => /First meeting: on/.test((document.querySelector("[data-vs-intro]") || {}).textContent || "")), "the Voice tab has her first meeting, on by default");
  await tap("[data-vs-intro]");
  ok(await p.evaluate(() => MeridianData.get("aurora", "intro") === "off" && /First meeting: off/.test(document.querySelector("[data-vs-intro]").textContent)), "a tap turns it off, kept in Core for every app");
  await tap("[data-vs-intro]");
  ok(await p.evaluate(() => MeridianData.get("aurora", "intro") === "on"), "and on again");

  /* Voice: a preset plays; Save makes it hers (kept in Core, for every app) */
  await tap('[data-vs-pre="1"]');
  ok(/af_bella/.test(await lastPreview()), "a preset plays at once (Bella), through Core", await lastPreview());
  await tap("[data-vs-save]");
  ok(/af_bella/.test(JSON.stringify((await voiceSaved()).blend)) && await p.evaluate(() => __aur.vchanged >= 1), "Save keeps her new voice in Core and tells the engine");

  /* Better: A or B; picking B makes B hers and the next pair starts from it */
  await tap('[data-vs-tab="better"]');
  await tap('[data-vs-ab-play="a"]'); const pa = await lastPreview();
  await tap('[data-vs-ab-play="b"]'); const pb = await lastPreview();
  ok(pa !== pb, "A and B are two different versions of her", pa.slice(0, 80) + " / " + pb.slice(0, 80));
  const bBlend = await p.evaluate(() => JSON.stringify(MeridianVoiceStudio._state().ab.b.blend));
  await tap('[data-vs-ab-pick="b"]');
  const after = await p.evaluate(() => ({ a: JSON.stringify(MeridianVoiceStudio._state().ab.a.blend), round: MeridianVoiceStudio._state().round }));
  ok(after.a === bBlend && after.round === 1 && JSON.stringify((await voiceSaved()).blend) === bBlend, "B is better: B is saved, and the next pair starts from it", JSON.stringify(after));

  /* Words: say it, her three closest ways, the stress, Keep */
  await tap('[data-vs-tab="words"]');
  /* 3.0.10: Say it can be stopped, and gives up by itself when nothing is heard (it used to wait for ever) */
  await p.fill(".vs-word", "Silent"); await tap("[data-vs-rec]");
  ok(await p.evaluate(() => !!document.querySelector("[data-vs-rec-stop]")), "while she waits for the word there is a Stop");
  await tap("[data-vs-rec-stop]");
  ok(await p.evaluate(() => __aur.stopped === 1 && !!document.querySelector("[data-vs-rec]")), "Stop: Core stops waiting and Say it is back");
  await tap("[data-vs-rec]"); await p.waitForTimeout(12800);
  ok(await p.evaluate(() => __aur.stopped === 2 && !!document.querySelector("[data-vs-rec]")), "nothing heard in 12 s: she stops by herself and says why");
  await p.fill(".vs-word", "Alen");
  await tap("[data-vs-rec]");
  ok(await p.evaluate(() => __aur.on && __aur.learnWord === "Alen"), "Say it: Core listens for the word (starting the microphone if it was off)");
  await p.waitForTimeout(1200);
  ok(await p.evaluate(() => document.querySelectorAll(".vs-opt").length === 3), "her three closest ways are listed");
  await tap('[data-vs-o-pick="1"]');
  ok(await p.evaluate(() => __aur.played === "o1"), "picking the second plays it (the sound Core made while learning)");
  const st = await p.evaluate(() => [...document.querySelectorAll("[data-vs-st]")].length);
  ok(st === 2, "the stress on each syllable, to try by ear", st);
  await tap('[data-vs-st="1"]');
  ok(await p.evaluate(() => __aur.played === "s1x1"), "a stress plays at once");
  await tap('[data-vs-o-pick="0"]');
  await tap("[data-vs-keep]");
  ok(await p.evaluate(() => JSON.parse(MeridianData.get("auralis", "words")).alen === "/ˈalen/"), "Keep: she says Alen this way, in Core, in every app", await p.evaluate(() => MeridianData.get("auralis", "words")));
  await p.evaluate(() => { document.querySelector(".vs-word").value = "Termux"; document.querySelector(".vs-how").value = "Term-ux"; document.querySelector("[data-vs-how-keep]").click(); }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => JSON.parse(MeridianData.get("auralis", "words")).termux === "/ˈɑlɛn/" && __aur.calls.some(c => /^soundsof .*Term-ux/.test(c))), "written how it sounds: Core finds its sounds and keeps them");

  /* the change log: every change, with Undo */
  await tap('[data-vs-tab="words"]');
  const log = await p.evaluate(() => JSON.parse(MeridianData.get("voice", "changes") || "[]"));
  ok(log.some(c => c.kind === "voice") && log.some(c => c.kind === "word" && c.what === "alen"), "every change is in the log: her voice saved, the word Alen", JSON.stringify(log).slice(0, 200));
  ok(await p.evaluate(() => /Changes/.test(document.querySelector(".vs-body").textContent) && !!document.querySelector("[data-vs-undo]")), "the log is shown, each with Undo");
  const n0 = log.length, lastWord = log.map((c, i) => [c, i]).filter(x => x[0].kind === "word" && x[0].what === "alen").pop();
  await p.evaluate(i => document.querySelector('[data-vs-undo="' + i + '"]').click(), lastWord[1]); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !("alen" in JSON.parse(MeridianData.get("auralis", "words")))), "Undo a new word: it is forgotten again");
  ok(await p.evaluate(n => JSON.parse(MeridianData.get("voice", "changes")).length === n - 1, n0), "and leaves the log");
  const lv = (await p.evaluate(() => JSON.parse(MeridianData.get("voice", "changes")))).map((c, i) => [c, i]).filter(x => x[0].kind === "voice").pop();
  await tap('[data-vs-tab="voice"]');
  await p.evaluate(i => document.querySelector('[data-vs-undo="' + i + '"]').click(), lv[1]); await p.waitForTimeout(400);
  ok(JSON.stringify((await voiceSaved()).blend) === JSON.stringify((lv[0].before || { blend: { af_aoede: 0.6, bf_isabella: 0.4 } }).blend), "Undo her voice: the voice before is hers again", JSON.stringify(await voiceSaved()));

  /* Ears: Auralis in Core (listening was started to learn the word; here it starts off) */
  await p.evaluate(() => { __aur.on = false; });
  await tap('[data-vs-tab="ears"]');
  const body = () => p.evaluate(() => document.querySelector(".vs-body").textContent);
  ok(/Not listening/.test(await body()), "Ears: says plainly when she is not listening", await body());
  await tap('[data-vs-ear="start"]'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => __aur.on) && /microphone dot/.test(await body()), "Start listening starts Auralis, and says Android shows the microphone dot", await body());
  ok(/kept aside: too quiet for the room/.test(await body()), "the last turn and why it was not learned from, in plain words", await body());
  ok(/Pitch/.test(await body()) && /sure 80%/.test(await body()), "what she learned of your voice, with how sure she is");
  await tap('[data-vs-approve="endSilenceMs"]');
  ok(await p.evaluate(() => __aur.applied.endSilenceMs === 650), "a suggestion is used only when you approve it");
  await tap('[data-vs-rev="1"]');
  ok(await p.evaluate(() => __aur.calls.some(c => /^rollback .*"revision":1/.test(c))), "go back to an earlier revision");
  await tap('[data-vs-reset="1"]');
  ok(await p.evaluate(() => !__aur.reset), "forgetting everything needs a second tap");
  await tap('[data-vs-reset="1"]');
  ok(await p.evaluate(() => __aur.reset === true), "the second tap forgets it");
  await tap('[data-vs-ear="learning"]');
  ok(await p.evaluate(() => __aur.learning === false), "learning can be turned off");
  ok(/setup brings it by itself/.test(await body()) && /about 72 MB/.test(await body()) && /nothing you say leaves the phone/.test(await body()), "speech to text: Core's setup brings it, its size, nothing leaves the phone", await body());
  await tap('[data-vs-model="download"]'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => __aur.dl) && /ready/.test(await body()), "Download asks Core for it; then it is ready", await body());
  await p.evaluate(() => MeridianData.put("auralis", "heard", JSON.stringify({ id: 3, text: "open gaming", final: true, at: Date.now() }))); await p.waitForTimeout(800);
  ok(/She heard\s*open gaming/.test(await body()), "what she heard is shown", await body());
  ok(/Say "Aurora"/.test(await body()) && /about 5 MB/.test(await body()) && /setup brings it/.test(await body()), "the wake word: what it does, its size, setup brings it", await body());
  await tap('[data-vs-wmodel="download"]'); await p.waitForTimeout(700);
  ok(/Only what you say to her runs/.test(await body()), "with it: says plainly that only what is said to her runs", await body());
  await tap('[data-vs-wake="on"]');
  ok(await p.evaluate(() => __aur.wake === false) && /Wake word: off/.test(await body()), "the wake word can be turned off");
  await tap('[data-vs-wake="high"]');
  ok(await p.evaluate(() => __aur.high === true) && /may wake by mistake/.test(await body()), "sensitivity: high says it may wake by mistake");
  const pt = await p.$('[data-vs-ptt="1"]'); const bx = await pt.boundingBox();
  await p.mouse.move(bx.x + 10, bx.y + 10); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(150);
  ok(await p.evaluate(() => JSON.stringify(__aur.ptt) === "[true,false]"), "hold to talk: down while held, up when let go", await p.evaluate(() => JSON.stringify(__aur.ptt)));
  ok(/she speaks from Core/.test(await body()), "her voice is in Core");
  await tap('[data-vs-hear="1"]');
  ok(await p.evaluate(() => /Aurora/.test(__aur.said || "")), "Hear her: Core speaks a test line");
  await tap('[data-vs-barge="1"]');
  ok(await p.evaluate(() => __aur.barge === false) && /ignored/.test(await body()), "speaking over her can be set to be ignored");
  ok(await p.evaluate(() => (__aur.vchanged || 0) >= 1 && /termux/.test(MeridianData.get("auralis", "words")) && JSON.stringify(JSON.parse(MeridianData.get("auralis", "voice")).blend) === JSON.stringify(MeridianVoiceStudio._state().saved.blend)), "her mix and her words are kept in Core too (the same voice from Core)", await p.evaluate(() => MeridianData.get("auralis", "voice") + " " + MeridianData.get("auralis", "words")));
  await tap('[data-vs-model="unmodel"]');
  ok(await p.evaluate(() => !__aur.un), "removing the model needs a second tap");
  await tap('[data-vs-model="unmodel"]');
  ok(await p.evaluate(() => __aur.un === true), "the second tap removes it");
  await tap('[data-vs-ear="stop"]');
  ok(await p.evaluate(() => !__aur.on), "Stop listening frees the microphone");
  await tap(".vs-close");
  ok(await p.evaluate(() => !document.querySelector(".vs-view")), "Close");
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
