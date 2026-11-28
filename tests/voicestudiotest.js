/* Aurora's Voice studio (3.0.00, shared/web/meridian-voice-studio.js) on Core's own page: Settings opens it, and every
   step goes to Aurora's engine in Termux as a meridian-voice command, through Core (here played: MeridianWork records
   the command and answers it in tlm.work.core, like Core's WorkService). Voice (presets, the mix, Save), Better (A or B,
   the next pair from your choice), Words (say a word: her closest versions, the stress by ear, Keep; or write how it
   sounds). What reaches the shell is checked to be quoted. Nothing leaves the page.
   node tests/voicestudiotest.js */
const path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function fakeCore() {
  const db = {}; window.__cmds = [];
  const put = (n, k, v) => { (db[n] = db[n] || {})[k] = v; };
  /* Auralis in Core, played: its state, what it learned, a proposal, revisions, the ledger */
  const aur = window.__aur = { on: false, learning: true, revision: 2, applied: {}, calls: [] };
  const auralis = (op, j) => { const a = JSON.parse(j || "{}"); aur.calls.push(op + " " + j);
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
    if (op === "state") return JSON.stringify({ ok: true, models: { ears: { title: "ears", ready: !!aur.dl, mb: 72, busy: false }, voice: { title: "voice", ready: !!aur.vdl, mb: 148, busy: false }, wake: { title: "wake", ready: !!aur.wdl, mb: 5, busy: false } }, wake: { on: aur.wake !== false, high: !!aur.high }, voice: { ready: !!aur.vdl, speaking: false, bargeIn: aur.barge !== false }, echoCanceller: true, ears: { status: aur.dl ? "ready" : "missing" }, on: aur.on, learning: aur.learning, level: -30, floor: -55, endSilenceMs: aur.applied.endSilenceMs || 700, echoCanceller: true, revision: aur.revision,
      lastTurn: aur.on ? { at: 1, ms: 2400, decision: "HOLD", reasons: ["LOW_SNR"] } : null });
    if (op === "profile") return JSON.stringify({ ok: true, profile: { revision: aur.revision, identity: { PITCH_ST: { median: -4.2, mad: 1, n: 3, conf: 0.8 } } }, revisions: [1] });
    if (op === "proposals") return JSON.stringify({ ok: true, proposals: aur.applied.endSilenceMs ? [] : [{ key: "endSilenceMs", value: 650, why: "your long pauses are 400 ms" }] });
    if (op === "approve") { aur.applied[a.key] = a.value; aur.revision++; return '{"ok":true}'; }
    if (op === "rollback") { aur.applied = {}; aur.revision++; return '{"ok":true}'; }
    if (op === "reset") { aur.reset = true; return '{"ok":true}'; }
    if (op === "ledger") return JSON.stringify({ ok: true, ledger: [{ at: Date.now(), type: "SAMPLE_ACCEPTED", detail: "2.4 s, voiced 40%", revision: 2 }] });
    return '{"ok":false}'; };
  window.HubNative = new Proxy({}, { get: (t, k) => k === "auralis" ? auralis : () => "" });
  window.MeridianData = { available: () => "1", get: (n, k) => (db[n] || {})[k] || "", put: (n, k, v) => { put(n, k, v); return "ok"; }, del: () => "ok",
    list: n => JSON.stringify(db[n] || {}), watch: () => "ok", mind: () => "{}", lib: () => "{}", care: () => "{}", health: () => "{}", constitution: () => "{}" };
  const answers = s => {
    if (/config get/.test(s)) return "{}";
    if (/word list/.test(s)) return "{}";
    if (/word set/.test(s)) return JSON.stringify({ Alen: "/ˈɑːlɛn/" });
    if (/learn stop/.test(s)) return JSON.stringify({ word: "Alen", kept: "ælɪn", options: [{ ipa: "ˈælɪn", how: "en-us" }, { ipa: "ˈalɛn", how: "hr" }, { ipa: "ˈɑːlən", how: "de" }] });
    if (/config set/.test(s)) return "{}";
    return "";
  };
  window.MeridianWork = { available: () => "1", app: () => "core", cancel: () => "ok",
    start: (kind, id, json) => { const s = JSON.parse(json).script; __cmds.push(s);
      setTimeout(() => put("port.tlm.work.core", id, JSON.stringify({ data: { state: "done", kind: "termux", text: answers(s), code: 0, at: Date.now() } })), 60); return "ok"; } };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });
  await p.addInitScript(fakeCore);
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await p.waitForTimeout(1500);
  const last = re => p.evaluate(r => __cmds.filter(s => new RegExp(r).test(s)).pop() || "", re.source);
  const tap = async sel => { await p.click(sel); await p.waitForTimeout(250); };

  ok(await p.evaluate(() => !!document.getElementById("vsopen")), "Core's Settings has Open Voice studio, next to the Theme Studio");
  await p.evaluate(() => document.getElementById("vsopen").click()); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector(".vs-view") && /config get/.test(__cmds.join("|"))), "it opens the studio, which asks Aurora for her voice");
  ok(await p.evaluate(() => /Aoede/.test(document.querySelector(".vs-body").textContent) && /Isabella/.test(document.querySelector(".vs-body").textContent)), "with no saved voice she is Aurora as made: Aoede and Isabella");

  /* Voice: a preset plays; Save makes it hers */
  await tap('[data-vs-pre="1"]');
  ok(/preview/.test(await last(/preview/)) && /af_bella/.test(await last(/preview/)), "a preset plays at once (Bella)");
  await tap("[data-vs-save]");
  const saved = await last(/config set/);
  ok(/af_bella/.test(saved), "Save sends her new voice to the engine", saved);

  /* Better: A or B; picking B makes B hers and the next pair starts from it */
  await tap('[data-vs-tab="better"]');
  await tap('[data-vs-ab-play="a"]'); const pa = await last(/preview/);
  await tap('[data-vs-ab-play="b"]'); const pb = await last(/preview/);
  ok(pa !== pb, "A and B are two different versions of her", pa.slice(0, 80) + " / " + pb.slice(0, 80));
  const bBlend = await p.evaluate(() => JSON.stringify(MeridianVoiceStudio._state().ab.b.blend));
  await tap('[data-vs-ab-pick="b"]');
  const after = await p.evaluate(() => ({ a: JSON.stringify(MeridianVoiceStudio._state().ab.a.blend), round: MeridianVoiceStudio._state().round }));
  ok(after.a === bBlend && after.round === 1 && /config set/.test(await last(/config set/)) && (await last(/config set/)).indexOf(Object.keys(JSON.parse(bBlend))[0]) >= 0, "B is better: B is saved, and the next pair starts from it", JSON.stringify(after));

  /* Words: say it, her closest versions, the stress, Keep */
  await tap('[data-vs-tab="words"]');
  await p.fill(".vs-word", "Alen");
  await tap("[data-vs-rec]");
  ok(/learn start/.test(await last(/learn/)), "Say it starts the microphone");
  await tap("[data-vs-rec]"); await p.waitForTimeout(300);
  ok(/learn stop 'Alen'/.test(await last(/learn stop/)), "Done: she learns from the recording, for the word Alen");
  ok(await p.evaluate(() => document.querySelectorAll(".vs-opt").length === 3) && /"ph":"ˈælɪn"/.test(await last(/preview/)), "her three closest versions are listed, and the first is played");
  await tap('[data-vs-o-pick="1"]');
  ok(/"ph":"ˈalɛn"/.test(await last(/preview/)), "picking the Croatian one plays it");
  const st = await p.evaluate(() => [...document.querySelectorAll("[data-vs-st]")].map(b => b.getAttribute("data-vs-st")));
  ok(st.length === 2 && st[0] === "ˈalɛn" && st[1] === "aˈlɛn", "the stress on each syllable, to try by ear", JSON.stringify(st));
  await p.evaluate(() => document.querySelector('[data-vs-st="ˈalɛn"]').click()); await p.waitForTimeout(200);
  await tap("[data-vs-keep]");
  const kept = await last(/word set/);
  ok(/word set 'Alen' '\/ˈalɛn\/'/.test(kept), "Keep saves it in her dictionary: Alen, said A-len", kept);

  /* the commands reach the shell quoted, whatever is in them */
  const nasty = await p.evaluate(() => { __cmds.length = 0; document.querySelector(".vs-word").value = "it's $(reboot)"; document.querySelector(".vs-how").value = "a`id`b"; document.querySelector("[data-vs-how-keep]").click(); return __cmds[0]; });
  const args = execFileSync("bash", ["-c", nasty.replace(/^meridian-voice /, "printf '%s\\n' ")]).toString().trim().split("\n");
  ok(args.length === 4 && args[0] === "word" && args[1] === "set" && args[2] === "it's $(reboot)" && args[3] === "a`id`b", "a word and how it sounds reach the engine as plain words; nothing in them runs", JSON.stringify(args));

  /* the change log: every change, with Undo */
  await tap('[data-vs-tab="words"]');
  const log = await p.evaluate(() => JSON.parse(MeridianData.get("voice", "changes") || "[]"));
  ok(log.some(c => c.kind === "voice") && log.some(c => c.kind === "word" && c.what === "Alen"), "every change is in the log: her voice saved, the word Alen", JSON.stringify(log).slice(0, 200));
  ok(await p.evaluate(() => /Changes/.test(document.querySelector(".vs-body").textContent) && !!document.querySelector("[data-vs-undo]")), "the log is shown, each with Undo");
  const n0 = log.length, lastWord = log.map((c, i) => [c, i]).filter(x => x[0].kind === "word" && x[0].what === "Alen").pop();
  await p.evaluate(i => document.querySelector('[data-vs-undo="' + i + '"]').click(), lastWord[1]); await p.waitForTimeout(1000);
  const undoCmd = await last(/word (del|set)/);
  ok(lastWord[0].before ? /word set/.test(undoCmd) : /word del 'Alen'/.test(undoCmd), "Undo a word: it goes back to what it was (or is forgotten if it was new)", undoCmd);
  ok(await p.evaluate(n => JSON.parse(MeridianData.get("voice", "changes")).length === n - 1, n0), "and leaves the log", await p.evaluate(n => n + " -> " + MeridianData.get("voice", "changes"), n0));
  const lv = (await p.evaluate(() => JSON.parse(MeridianData.get("voice", "changes")))).map((c, i) => [c, i]).filter(x => x[0].kind === "voice").pop();
  await tap('[data-vs-tab="voice"]');
  await p.evaluate(i => document.querySelector('[data-vs-undo="' + i + '"]').click(), lv[1]); await p.waitForTimeout(1000);
  const back = await last(/config set/);
  ok(JSON.stringify(JSON.parse(back.replace(/^meridian-voice config set '/, "").replace(/'$/, "")).blend) === JSON.stringify((lv[0].before || { blend: { af_aoede: 0.6, bf_isabella: 0.4 } }).blend), "Undo her voice: the voice before is saved again", back.slice(0, 160));

  /* Ears: Auralis in Core */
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
  ok(/about 72 MB/.test(await body()) && /nothing you say leaves the phone/.test(await body()), "speech to text: says the one download, its size, and that nothing leaves the phone", await body());
  await tap('[data-vs-model="download"]'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => __aur.dl) && /ready/.test(await body()), "Download asks Core for it; then it is ready", await body());
  await p.evaluate(() => MeridianData.put("auralis", "heard", JSON.stringify({ id: 3, text: "open gaming", final: true, at: Date.now() }))); await p.waitForTimeout(800);
  ok(/She heard\s*open gaming/.test(await body()), "what she heard is shown", await body());
  ok(/Say "Aurora"/.test(await body()) && /about 5 MB/.test(await body()), "the wake word: what it does and its size", await body());
  await tap('[data-vs-wmodel="download"]'); await p.waitForTimeout(700);
  ok(/Only what you say to her runs/.test(await body()), "with it: says plainly that only what is said to her runs", await body());
  await tap('[data-vs-wake="on"]');
  ok(await p.evaluate(() => __aur.wake === false) && /Wake word: off/.test(await body()), "the wake word can be turned off");
  await tap('[data-vs-wake="high"]');
  ok(await p.evaluate(() => __aur.high === true) && /may wake by mistake/.test(await body()), "sensitivity: high says it may wake by mistake");
  const pt = await p.$('[data-vs-ptt="1"]'); const bx = await pt.boundingBox();
  await p.mouse.move(bx.x + 10, bx.y + 10); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(150);
  ok(await p.evaluate(() => JSON.stringify(__aur.ptt) === "[true,false]"), "hold to talk: down while held, up when let go", await p.evaluate(() => JSON.stringify(__aur.ptt)));
  ok(/without Termux/.test(await body()), "her voice in Core: what it gives and its size", await body());
  await tap('[data-vs-vmodel="download"]'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => __aur.vdl) && /she speaks from Core/.test(await body()), "Download her voice; then she speaks from Core");
  await tap('[data-vs-hear="1"]');
  ok(await p.evaluate(() => /Aurora/.test(__aur.said || "")), "Hear her: Core speaks a test line");
  await tap('[data-vs-barge="1"]');
  ok(await p.evaluate(() => __aur.barge === false) && /ignored/.test(await body()), "speaking over her can be set to be ignored");
  ok(await p.evaluate(() => (__aur.vchanged || 0) >= 1 && /Alen/.test(MeridianData.get("auralis", "words")) && JSON.stringify(JSON.parse(MeridianData.get("auralis", "voice")).blend) === JSON.stringify(MeridianVoiceStudio._state().saved.blend)), "her mix and her words are kept in Core too (the same voice from Core)", await p.evaluate(() => MeridianData.get("auralis", "voice") + " " + MeridianData.get("auralis", "words")));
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
