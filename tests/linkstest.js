/* Links (3.0.00). Two checks in Chat:
   1. the Hugging Face sheet shows the model sites; a tap opens the page over the app (MeridianWeb.open, a Custom Tab).
   2. without MeridianWeb (an older build) the same tap opens it in the browser (MeridianPhone.open); GitHub's sheet has
      the code sites.  node tests/linkstest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 220) : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 360, height: 780 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
    window.__opened = []; window.MeridianWeb = { has: function () { return "1"; }, open: function (u) { window.__opened.push(["tab", u]); return "ok"; } };
    window.__mf.over["MeridianPhone.open"] = function (u) { window.__opened.push(["browser", u]); return ""; }; });
  await p.addInitScript(chatSeed, { x: { choice: "online", web: "off" } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);

  await p.evaluate(() => { xsheet = "hf"; paint(); }); await p.waitForTimeout(300);
  const n = await p.evaluate(() => document.querySelectorAll(".x-sheet [data-mlink]").length);
  await p.click('[data-mlink*="library=gguf"]'); await p.waitForTimeout(200);
  const o1 = await p.evaluate(() => window.__opened.slice());
  ok(n >= 6 && o1.length === 1 && o1[0][0] === "tab" && /huggingface\.co\/models\?library=gguf/.test(o1[0][1]), "HF sheet: model sites; a tap opens over the app", JSON.stringify({ n, o1 }));

  await p.evaluate(() => { delete window.MeridianWeb; window.__opened = []; xsheet = "gh"; paint(); }); await p.waitForTimeout(300);
  await p.click('[data-mlink="https://github.com"]'); await p.waitForTimeout(200);
  const o2 = await p.evaluate(() => window.__opened.slice());
  ok(o2.length === 1 && o2[0][0] === "browser" && o2[0][1] === "https://github.com", "older build: the browser opens it; GitHub sheet has the code sites", JSON.stringify(o2));

  if (errs.length) ok(false, "page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
