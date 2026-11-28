/* Meridian's voice in the apps (3.0.00, shared/web/meridian-voice.js): Core runs `meridian-voice` in Termux. Here Core is
   played: MeridianWork.start records the job and answers it in tlm.work.<app>, the way Core's WorkService does.
   The microphone in the Command deck, Speak answers (one setting, in Core), the brief read aloud, Chat reading a finished
   answer once, and the text reaching the shell as one quoted word whatever it holds. Nothing leaves the page.
   node tests/voicetest.js */
const path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function core() {
  const db = {}; window.__jobs = []; window.__heard = "Aurora, open the flight recorder";
  const put = (n, k, v) => { (db[n] = db[n] || {})[k] = v; };
  window.MeridianData = { available: () => "1", get: (n, k) => (db[n] || {})[k] || "", put: (n, k, v) => { put(n, k, v); return "ok"; }, del: () => "ok",
    list: n => JSON.stringify(db[n] || {}), watch: () => "ok" };
  window.MeridianWork = { available: () => "1", app: () => window.__app || "chat", cancel: () => "ok",
    start: (kind, id, json) => { const s = JSON.parse(json).script; __jobs.push(s);
      const out = /listen stop/.test(s) ? __heard : "";
      setTimeout(() => put("port.tlm.work." + MeridianWork.app(), id, JSON.stringify({ seq: 1, data: { state: "done", kind: "termux", text: out, code: 0, at: Date.now() } })), 120);
      return "ok"; } };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));

  /* without Core's work service there is no voice to offer: no microphone, no Voice section */
  let p = await b.newPage();
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { window.__noWork = true; Object.defineProperty(window, "MeridianWork", { value: undefined, writable: true }); });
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
  ok(await p.evaluate(() => document.querySelector(".mdk-mic").classList.contains("on") && /listen start/.test(__jobs.join("|"))), "a tap starts listening (meridian-voice listen start, through Core)");
  await p.click(".mdk-mic"); await p.waitForTimeout(700);
  const heard = await p.evaluate(() => ({ sheet: (document.querySelector(".mdk-sheet") || {}).textContent || "", said: __jobs.filter(s => /meridian-voice say/.test(s)) }));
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
  const before = await p.evaluate(() => __jobs.length);
  await p.evaluate(() => { let c = curChat(); if (!c) { c = { id: "t1", title: "t", updated: Date.now(), messages: [] }; chats.unshift(c); view = { name: "room", id: c.id }; } c.messages.push({ role: "assistant", ts: Date.now() + 5, content: "**Done.** The build passed. See `make test` and https://example.com/x" }); });
  await p.waitForTimeout(2200);
  const said = await p.evaluate(b0 => __jobs.slice(b0).filter(s => /meridian-voice say/.test(s)), before);
  ok(said.length === 1 && /Done\. The build passed\. See make test and a link/.test(said[0]), "Chat reads a finished answer once, in plain words (no markdown, no address)", JSON.stringify(said));
  await p.evaluate(() => { curChat().messages.push({ role: "assistant", ts: Date.now() + 5, content: "_Parallel · writing and testing it…_" }); });
  await p.waitForTimeout(1500);
  ok(await p.evaluate(b0 => __jobs.slice(b0).filter(s => /meridian-voice say/.test(s)).length === 1, before), "a status line is not read");

  /* what reaches the shell is one quoted word, whatever the text holds */
  const nasty = "It's done; rm -rf ~ $(reboot) `id` \"quoted\" & more";
  const [script, spoken] = await p.evaluate(t => { __jobs.length = 0; MeridianVoice.say(t); return [__jobs[0], MeridianVoice.plain(t)]; }, nasty);
  const echoed = execFileSync("bash", ["-c", script.replace(/^meridian-voice /, "printf '%s\\n' ")]).toString().trim().split("\n");
  ok(echoed.length === 2 && echoed[0] === "say" && echoed[1] === spoken && /\$\(reboot\)/.test(echoed[1]), "the text reaches meridian-voice as one argument; nothing in it runs", JSON.stringify(echoed));

  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
