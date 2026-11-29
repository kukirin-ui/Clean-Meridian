/* Aurora (3.0.00): a sentence, spoken or typed, becomes one action (MeridianDeck.command). On a page with real controls:
   a slider whose steps stand for values (1 … 5k, like Parallel's generator), a Start button, an Auto feed switch, a
   Delete all button that must never be pressed by voice. Opening sheets, Pulse pages, other apps' pages; finding a
   card; reading the brief; a question goes to Chat; a poor match is not pressed. Nothing leaves the page.
   node tests/auroratest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { withCorePack } = require("./corepack");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage();
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await withCorePack(p);
  await p.addInitScript(() => { window.__sent = []; });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(1500);
  await p.evaluate(() => {
    const d = document.createElement("section"); d.id = "panel";
    d.innerHTML = '<div class="row"><b>Program size</b><input id="sz" type="range" min="0" max="10" step="1" value="2">'
      + '<span>1</span><span>5</span><span>10</span><span>25</span><span>50</span><span>100</span><span>250</span><span>500</span><span>1k</span><span>2.5k</span><span>5k</span></div>'
      + '<div class="row"><label><input id="af" type="checkbox"> Auto feed</label></div>'
      + '<button id="go" type="button">Start</button><button id="del" type="button">Delete all</button>';
    document.body.appendChild(d);
    window.__pressed = []; d.addEventListener("click", e => { const t = e.target.closest("button"); if (t) __pressed.push(t.id); });
    if (window.MeridianBus) { const s0 = MeridianBus.send; MeridianBus.send = function (port, msg) { __sent.push([port, msg]); return { ok: true }; }; }
  });
  const say = t => p.evaluate(t => { const r = MeridianDeck.command(t); return r; }, t);

  let r = await say("Aurora, set program size to 500");
  ok(r.done && await p.evaluate(() => document.getElementById("sz").value === "7"), "\"set program size to 500\": the slider's step that stands for 500", JSON.stringify(r));
  r = await say("Aurora set program size to one thousand");
  ok(r.done && await p.evaluate(() => document.getElementById("sz").value === "8"), "a number in words (one thousand: the 1k step)");
  r = await say("turn on auto feed");
  ok(r.done && await p.evaluate(() => document.getElementById("af").checked), "\"turn on auto feed\" switches it on");
  r = await say("turn on auto feed");
  ok(r.done && await p.evaluate(() => document.getElementById("af").checked), "said again, it stays on (not switched back off)");
  r = await say("Aurora, press start");
  ok(r.done && await p.evaluate(() => __pressed.join() === "go"), "\"press start\" presses Start");
  r = await say("Aurora, press delete all");
  ok(!r.done && r.what === "risky" && await p.evaluate(() => __pressed.indexOf("del") < 0), "\"press delete all\" is refused: that one you press yourself");
  r = await say("press the purple elephant");
  ok(!r.done && await p.evaluate(() => __pressed.length === 1), "a control that is not there is not guessed");

  r = await say("Aurora, open the flight recorder");
  ok(r.done && await p.evaluate(() => /Flight recorder/.test((document.querySelector(".mdk-sheet") || {}).textContent || "")), "\"open the flight recorder\"");
  r = await say("show me the knowledge tree");
  ok(r.done && await p.evaluate(() => !!document.querySelector(".mdk-gv")), "\"show me the knowledge tree\"");
  await p.evaluate(() => { document.querySelectorAll(".mdk-gv").forEach(x => x._mdkClose ? x._mdkClose() : x.remove()); MeridianDeck.close(); });
  r = await say("open radar");
  ok(r.done && await p.evaluate(() => !!document.querySelector(".mdk-pv") && document.querySelector('[data-pt="radar"]').classList.contains("on")), "\"open radar\": Pulse on its Radar page");
  await p.evaluate(() => { const x = document.querySelector(".pv-x"); if (x) x.click(); });
  r = await say("Aurora, go to Parallel tools");
  const go = await p.evaluate(() => __sent.filter(s => s[0] === "cmd.parallel").map(s => s[1]));
  ok(r.done && go.length && go[go.length - 1].kind === "deck-go" && /tools/i.test(go[go.length - 1].page), "\"go to Parallel tools\": Parallel is asked to open its Tools page", JSON.stringify(go).slice(0, 200));

  r = await say("Aurora, find the card about wake lock");
  ok(r.done && await p.evaluate(() => (document.querySelector(".mdk-veil .mdk-q") || {}).value === "wake lock"), "\"find the card about wake lock\": card search with those words");
  await p.evaluate(() => MeridianDeck.close());

  r = await say("Aurora, what is the weather on the phone?");
  ok(r.what === "ask", "a question is not mistaken for the phone's status: it goes to Chat", JSON.stringify(r));
  r = await say("How hot is the phone?");
  ok(r.what === "phone", "\"how hot is the phone\": the phone's status, from Core");

  /* Auralis: what Core's ears heard (auralis/heard) runs here as a command, once, in the page in front.
     3.0.12: only while Core's microphone is on (auralis/state); with it off the page does not ask Core what was heard */
  await p.evaluate(() => { const db = {}; window.__gets = []; window.MeridianData = { available: () => "1", get: (n, k) => { __gets.push(n + "/" + k); return (db[n + "/" + k]) || ""; }, put: (n, k, v) => { db[n + "/" + k] = v; return "ok"; } }; });
  const hear = h => p.evaluate(h => MeridianData.put("auralis", "heard", JSON.stringify(Object.assign({ at: Date.now() }, h))), h);
  await p.waitForTimeout(5600); await p.evaluate(() => { __gets.length = 0; }); await p.waitForTimeout(2000);
  ok(await p.evaluate(() => !__gets.some(k => k === "auralis/heard" || k === "auralis/wake")), "microphone off: nothing heard is asked of Core", await p.evaluate(() => __gets.join()));
  await p.evaluate(() => MeridianData.put("auralis", "state", JSON.stringify({ on: true }))); await p.waitForTimeout(5600);
  await hear({ id: 10, text: "set program size to", final: false, addressed: true }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => /set program size to/.test((document.querySelector(".mdk-heard") || {}).textContent || "")), "while you speak, what she has so far is shown");
  await hear({ id: 10, text: "set program size to fifty", final: true, addressed: true }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => document.getElementById("sz").value === "4" && !document.querySelector(".mdk-heard")), "when you stop, the sentence runs as a command", await p.evaluate(() => document.getElementById("sz").value));
  await p.evaluate(() => { document.getElementById("sz").value = "2"; }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => document.getElementById("sz").value === "2"), "it runs once, not again on every look");
  await hear({ id: 11, text: "set program size to five", final: true, addressed: true, at: Date.now() - 60000 }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => document.getElementById("sz").value === "2"), "something said a minute ago is not run now");
  await hear({ id: 12, text: "", final: true, addressed: false }); await p.waitForTimeout(700);
  await hear({ id: 13, text: "set program size to five", final: true, addressed: true }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => document.getElementById("sz").value === "1"), "after a turn that was nothing, the next one still runs");
  await hear({ id: 14, text: "set program size to fifty", final: true, addressed: false }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => document.getElementById("sz").value === "1"), "a sentence not said to her is never run");
  await hear({ id: 15, text: "set program size to", final: false, addressed: false }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => !document.querySelector(".mdk-heard")), "nor shown");

  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
