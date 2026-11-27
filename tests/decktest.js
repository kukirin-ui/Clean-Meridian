/* meridian-deck.js (3.0.00) in a real page: the orb, the Command deck (search, press, pin), the Task tray across the family,
   and the live 3D views (Family map, Knowledge graph, Evidence, Flight recorder). Nothing leaves the page.
   node tests/decktest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

function fakes() {
  const now = Date.now();
  const work = { "port.tlm.work.parallel": { j1: JSON.stringify({ seq: 3, at: now, data: { state: "running", kind: "termux", text: "building llama.cpp", at: now - 9000 } }) },
                 "port.tlm.work.chat": { j2: JSON.stringify({ seq: 4, at: now, data: { state: "done", kind: "http", text: "answer", at: now - 60000 } }) } };
  window.MeridianData = { available: () => "1", get: () => "", put: () => "ok", list: n => JSON.stringify(work[n] || {}), watch: () => "ok",
    send: () => JSON.stringify({ ok: true, seq: 1 }), pub: () => JSON.stringify({ ok: true, seq: 1 }) };
  window.__eps = [
    { app: "parallel", slot: "worker-shell", prompt: "termux storage permission denied", reply: "termux-setup-storage", reward: 1, trust: "VERIFIED", evidence: "exit 0", at: now - 5000 },
    { app: "chat", slot: "chat", prompt: "termux storage", reply: "chmod", reward: 0, trust: "UNVERIFIED", evidence: "exit 1", at: now - 4000 }];
  window.__opened = []; window.__mf.over["MeridianPhone.openApp"] = function (pk) { window.__opened.push(pk); return "ok"; };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 360, height: 760 } });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakes);
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(1200);
  await p.evaluate(() => { if (window.MeridianMind) MeridianMind.episodes = function () { return { ok: true, rows: __eps }; }; });

  ok(await p.evaluate(() => !!document.getElementById("mdk-orb") && !!window.MeridianDeck), "the orb is on the page");
  ok(await p.evaluate(() => document.getElementById("mdk-orb").classList.contains("busy") && document.querySelector("#mdk-orb b").textContent === "1"), "the orb shows 1 job running in the family");

  /* the Command deck */
  await p.click("#mdk-orb"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector(".mdk-sheet .mdk-q")), "a tap opens the Command deck");
  const n = await p.evaluate(() => document.querySelectorAll(".mdk-row").length);
  ok(n >= 5, "it lists this screen's actions, the views and the other apps", n);
  ok(await p.evaluate(() => !Array.from(document.querySelectorAll(".mdk-row .mdk-t")).some(e => /^(delete|remove|wipe|send)\b/i.test(e.textContent))), "nothing that cannot be undone is offered");
  await p.fill(".mdk-q", "knowledge"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => /Knowledge graph/.test(document.querySelector(".mdk-row").textContent)), "search finds the Knowledge graph first");
  await p.click(".mdk-row .mdk-pin"); await p.waitForTimeout(100);
  ok(await p.evaluate(() => (JSON.parse(localStorage.getItem("meridian-deck")).pins.chat || []).indexOf("Knowledge graph") >= 0), "a star pins it as a shortcut");
  await p.fill(".mdk-q", "parallel"); await p.waitForTimeout(100); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
  ok(await p.evaluate(() => __opened.indexOf("com.meridian.parallel") >= 0), "Enter opens Parallel through Core's bridge");

  /* the Task tray */
  await p.evaluate(() => MeridianDeck.tray()); await p.waitForTimeout(200);
  const t = await p.evaluate(() => document.querySelector(".mdk-sheet").textContent);
  ok(/Parallel · termux · running/.test(t) && /building llama\.cpp/.test(t) && /Chat · http · done/.test(t), "the tray shows every app's work, running first", t);

  /* the live graph views */
  await p.evaluate(() => MeridianDeck.close());
  await p.evaluate(() => { const g = window.__gh = document.createElement("div"); g.style.cssText = "position:fixed;inset:0"; document.body.appendChild(g);
    window.__g = MeridianDeck.graph(g, { nodes: [{ id: "a" }, { id: "b" }, { id: "c" }], links: [{ source: "a", target: "b" }, { source: "b", target: "c" }] }); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => __g.nodes() === 3 && __gh.querySelector("canvas").width > 0), "the 3D graph draws its nodes");
  await p.evaluate(() => __gh.remove());
  await p.evaluate(() => { document.querySelectorAll(".mdk-gv").forEach(e => e.remove()); });
  await p.evaluate(() => MeridianDeck.open()); await p.fill(".mdk-q", "family map"); await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector(".mdk-gv canvas") && /Family map/.test(document.querySelector(".mdk-gv .top b").textContent)), "Family map opens as a live view");
  await p.click(".mdk-gv .mdk-x");
  await p.evaluate(() => MeridianDeck.evidence((window.MERIDIAN_KNOWLEDGE_DATA.cards[0] || {}).id)); await p.waitForTimeout(300);
  ok(await p.evaluate(() => /1 passed · 1 failed · 0 open/.test(document.querySelector(".mdk-gv .top b").textContent)), "Evidence counts this phone's passes and failures for a card",
     await p.evaluate(() => document.querySelector(".mdk-gv .top b").textContent));
  await p.click(".mdk-gv .mdk-x");
  await p.evaluate(() => { MeridianDeck.open(); }); await p.fill(".mdk-q", "flight"); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelectorAll(".mdk-ev").length >= 3), "the Flight recorder lays jobs and episodes on one timeline", await p.evaluate(() => document.querySelectorAll(".mdk-ev").length));

  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
