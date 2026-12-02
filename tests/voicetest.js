/* Meridian's voice in the apps (3.0.00, shared/web/meridian-voice.js): one engine, Aurora's, in Meridian Core (Auralis).
   Here Core is played: MeridianData.auralis records each request and answers it the way Core's Auralis does (hold to
   talk puts what was said in auralis/heard).
   The microphone in the Command deck, Speak answers (one setting, in Core), the brief read aloud, Chat reading a finished
   answer once, and the text reaching the shell as one quoted word whatever it holds. Nothing leaves the page.
   node tests/voicetest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function core() {
  const db = {}; window.__calls = []; window.__said = []; window.__heard = "aurora open the flight recorder"; let id = 0;
  const put = (n, k, v) => { (db[n] = db[n] || {})[k] = v; };
  window.MeridianData = { available: () => "1", get: (n, k) => (db[n] || {})[k] || "", put: (n, k, v) => { put(n, k, v); return "ok"; }, del: () => "ok",
    list: n => JSON.stringify(db[n] || {}), watch: () => "ok",
    auralis: (op, j) => { const a = JSON.parse(j || "{}"); __calls.push(op + " " + j);
      if (op === "state") return JSON.stringify({ ok: true, on: true, models: { voice: { ready: true } } });
      if (op === "say") { __said.push(a.text); return '{"ok":true}'; }
      if (op === "ptt" && a.down === false) setTimeout(() => put("auralis", "heard", JSON.stringify({ id: ++id, text: __heard, final: true, addressed: true, at: Date.now() })), 150);
      return '{"ok":true}'; } };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));

  /* without Core there is no voice to offer: no microphone, no Voice section */
  let p = await b.newPage();
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });   /* as below: no software-drawn wallpaper */
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(1200);
  await p.evaluate(() => MeridianDeck.open()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !document.querySelector(".mdk-mic") && !/Speak answers/.test(document.querySelector(".mdk-list").textContent)), "without Core there is no microphone and no Voice section");
  await p.close();

  p = await b.newPage();
  /* the live wallpaper off: this test browser draws WebGL in software and can give up under it (not the phone) */
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(core);
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(1500);

  /* push to talk: tap, speak, tap; the words land in the search */
  await p.evaluate(() => MeridianDeck.open()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !!document.querySelector(".mdk-qwrap .mdk-mic")), "the Command deck's search has a microphone");
  await p.click(".mdk-mic"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelector(".mdk-mic").classList.contains("on") && __calls.some(c => /^ptt .*"down":true/.test(c))), "a tap: Core listens (hold to talk, in Core's Auralis)");
  await p.click(".mdk-mic"); await p.waitForTimeout(900);
  const heard = await p.evaluate(() => ({ sheet: (document.querySelector(".mdk-sheet") || {}).textContent || "", said: __said.slice() }));
  ok(/Flight recorder/.test(heard.sheet), "the next tap stops it, and what was said is done: \"Aurora, open the flight recorder\"", heard.sheet.slice(0, 120));
  ok(heard.said.some(s => /Opening flight recorder/.test(s)), "she says what she did", JSON.stringify(heard.said));
  await p.evaluate(() => { MeridianDeck.close(); MeridianDeck.open(); });

  /* Speak answers: one setting, kept in Core */
  await p.evaluate(() => { document.querySelector(".mdk-q").value = ""; document.querySelector(".mdk-q").dispatchEvent(new Event("input")); });
  ok(await p.evaluate(() => /Speak answers: off/.test(document.querySelector(".mdk-list").textContent)), "the Voice section: Speak answers is off at first");
  await p.evaluate(() => { [...document.querySelectorAll(".mdk-row")].find(r => /Speak answers/.test(r.textContent)).click(); });
  await p.waitForTimeout(200);
  ok(await p.evaluate(() => JSON.parse(MeridianData.get("voice", "prefs")).speak === true && /Speak answers: on/.test(document.querySelector(".mdk-list").textContent)), "a tap turns it on, in Core (the same in every app)");

  /* Chat reads a finished answer once; an old one and a status line are not read */
  const before = await p.evaluate(() => __said.length);
  await p.evaluate(() => { let c = curChat(); if (!c) { c = { id: "t1", title: "t", updated: Date.now(), messages: [] }; chats.unshift(c); view = { name: "room", id: c.id }; } c.messages.push({ role: "assistant", ts: Date.now() + 5, content: "**Done.** The build passed. See `make test` and https://example.com/x" }); });
  await p.waitForTimeout(2200);
  const said = await p.evaluate(b0 => __said.slice(b0), before);
  ok(said.length === 1 && /Done\. The build passed\. See make test and a link/.test(said[0]), "Chat reads a finished answer once, in plain words (no markdown, no address)", JSON.stringify(said));
  await p.evaluate(() => { curChat().messages.push({ role: "assistant", ts: Date.now() + 5, content: "_Parallel · writing and testing it…_" }); });
  await p.waitForTimeout(1500);
  ok(await p.evaluate(b0 => __said.slice(b0).length === 1, before), "a status line is not read");

  /* the text goes to Core as data (JSON), never as a command line: nothing in it can run */
  const nasty = "It's done; rm -rf ~ $(reboot) `id` \"quoted\" & more";
  const got = await p.evaluate(t => { __said.length = 0; MeridianVoice.say(t); return [__said[0], MeridianVoice.plain(t), __calls.filter(c => /^say /.test(c)).pop()]; }, nasty);
  ok(got[0] === got[1] && /\$\(reboot\)/.test(got[0]) && JSON.parse(got[2].slice(4)).text === got[1], "the text reaches Core as data, whole; nothing in it runs", JSON.stringify(got));
  ok(await p.evaluate(() => !window.MeridianWork || !__calls.some(c => /meridian-voice/.test(c))), "no Termux anywhere in the voice");

  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
