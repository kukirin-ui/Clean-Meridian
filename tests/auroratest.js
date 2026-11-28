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

  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
