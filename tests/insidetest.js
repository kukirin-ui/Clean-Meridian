/* 3.0.33 Core's black hole is a way in: when the zoom arrives, the inside opens as its own page (the Knowledge tree) with
   Core's learning systems as their own constellation; the old inside cards stay hidden; closing the page flies back out. */
const path = require("path"), { chromium } = require("playwright"); const { launchOpts } = require("./chrome.js");
let fails = 0; const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await (await b.newContext({ viewport: { width: 380, height: 820 } })).newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })));
  await p.goto("file://" + path.join(__dirname, "../out/assets/hub/index.html")); await p.waitForTimeout(3500);
  await p.evaluate(() => { const r = document.getElementById("reveal"); if (r) r.remove();
    window.MERIDIAN_KNOWLEDGE_DATA = { cards: [{ id: "c1", title: "Android basics", body: "**Branch:** 5.1 Mobile systems\nx", status: "proven" }] };
    window.__opts = null; const t = MeridianDeck.tree; MeridianDeck.tree = function (f, o) { window.__opts = o; return t.apply(this, arguments); };
    MeridianGraph.dive(1); });
  await p.waitForTimeout(3000);
  const a = await p.evaluate(() => ({ open: !!document.querySelector(".mdk-gv"), sys: window.__opts && window.__opts.extra ? window.__opts.extra().nodes.map((n) => n.label) : [],
    hidden: Array.from(document.querySelectorAll("#mgi > *")).every((e) => getComputedStyle(e).opacity === "0") }));
  ok(a.open, "the zoom arriving opens the Knowledge tree as the inside page");
  ok(a.sys[0] === "Learning systems" && a.sys.includes("Trust Ledger") && a.sys.includes("Reasoner"), "Core's learning systems are a constellation beside the tree", a.sys.slice(0, 5).join(", "));
  ok(a.hidden, "the old inside cards stay hidden");
  await p.evaluate(() => { const x = Array.from(document.querySelectorAll(".mdk-gv button")).find((b) => /Close/.test(b.textContent)); x.click(); });
  await p.waitForTimeout(3000);
  ok(await p.evaluate(() => !document.querySelector(".mdk-gv") && MeridianGraph.zoom() === 0), "closing it flies back out to the page");
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close(); console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
