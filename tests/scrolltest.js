/* A change in a Chat sheet redraws the page; the scroll of the sheet and of the page, an open section and the control
   you used stay where they were. The messages list stays put when you scrolled up, and follows the newest message when
   you were at the bottom. Phone size 340 x 740, shared bridge mock tests/bridges.js.
   node tests/scrolltest.js      (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  const msgs = []; for (let k = 0; k < 40; k++) msgs.push({ role: k % 2 ? "assistant" : "user", content: "Message " + k + " " + "text ".repeat(40), ts: 1 });
  await p.addInitScript(chatSeed, {
    x: { choice: "local", mesh: { on: true, models: [model("a1", "Alpha 1B", 1), model("b1", "Beta 4B", 4), model("c1", "Gamma 9B", 9)] } },
    chats: [{ id: "ca", title: "Long chat", updated: Date.now(), messages: msgs }]
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const closeSheet = async () => { while (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(150); } };
  const menu = async () => { await closeSheet(); if (!(await p.isVisible('[data-xgo="new"]'))) { await p.click("#xmenu"); await p.waitForTimeout(200); } };
  const sheetTop = () => p.evaluate(() => { const s = document.querySelector(".x-sheet"); return s ? s.scrollTop : -1; });

  // 1. Local models: scroll to the second model's In mesh box and untick it
  await p.evaluate(() => { drawerOpen = false; xsheet = "mesh"; paint(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const cb = document.querySelector('[data-xmon="1"]'); cb.scrollIntoView({ block: "center" }); });
  await p.waitForTimeout(150);
  const before = await sheetTop();
  await p.click('[data-xmon="1"]'); await p.waitForTimeout(300);
  const after = await sheetTop();
  ok(before > 100 && Math.abs(after - before) <= 2, "ticking a box keeps the sheet's scroll", before + " -> " + after);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-xmon") === "1"), "focus stays on the box you used");

  // 2. the second model's settings panel: scroll inside it to Backend and change it (that redraws)
  await p.evaluate(() => { const card = document.querySelector('[data-xmon="1"]').closest(".x-card"); card.querySelector("details.x-mset > summary").click(); });
  await p.waitForTimeout(250);
  await p.evaluate(() => { const sel = document.querySelector('[data-xmt="1|backend"]'), d = sel.closest("details"); d.scrollTop = Math.max(0, sel.getBoundingClientRect().top - d.getBoundingClientRect().top - 90 + d.scrollTop); });
  await p.waitForTimeout(100);
  const panelTop = () => p.evaluate(() => { const d = document.querySelector('[data-xmt="1|backend"]').closest("details"); return d ? d.scrollTop : -1; });
  const b2 = await panelTop(), s2 = await sheetTop();
  await p.focus('[data-xmt="1|backend"]');
  await p.selectOption('[data-xmt="1|backend"]', "cpu"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const d = document.querySelector('[data-xmt="1|backend"]').closest("details"); return !!(d && d.open); }), "the settings panel stays open after the change");
  const a2 = await panelTop();
  ok(b2 > 50 && Math.abs(a2 - b2) <= 2 && Math.abs((await sheetTop()) - s2) <= 2, "the panel and the sheet keep their scroll", "panel " + b2 + " -> " + a2);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-xmt") === "1|backend"), "focus stays on Backend");
  await p.evaluate(() => { const d = document.querySelector('[data-xmt="1|backend"]').closest("details"); d.open = false; });

  // 3. typing in a field keeps the cursor across a redraw
  await p.evaluate(() => { const f = document.getElementById("xmlook"); f.scrollIntoView({ block: "center" }); });
  await p.click("#xmlook"); await p.keyboard.type("/sdcard/Down");
  await p.evaluate(() => paint()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.id === "xmlook"), "a field keeps focus across a redraw");

  // 4. Online (BYOK): a redraw keeps the sheet's scroll
  await closeSheet(); await p.evaluate(() => { xsheet = "online"; paint(); }); await p.waitForTimeout(300);
  const panel = await p.evaluate(() => { const e = document.querySelector(".x-sheet"); if (!e || e.scrollHeight <= e.clientHeight + 20) return -1; e.scrollTop = 300; return e.scrollTop; });
  await p.evaluate(() => paint()); await p.waitForTimeout(200);
  const panel2 = await p.evaluate(() => { const e = document.querySelector(".x-sheet"); return e ? e.scrollTop : -1; });
  ok(panel > 100 && Math.abs(panel2 - panel) <= 2, "Online (BYOK) keeps its scroll across a redraw", panel + " -> " + panel2);
  await p.evaluate(() => { xsheet = null; paint(); });

  // 5. messages: scrolled up stays up; at the bottom follows the bottom
  await menu(); await p.click('[data-open="ca"]'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById("msgs").scrollTop = 200; });
  await p.evaluate(() => paint()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => Math.abs(document.getElementById("msgs").scrollTop - 200) <= 2), "scrolled-up messages stay put");
  await p.evaluate(() => { const m = document.getElementById("msgs"); m.scrollTop = m.scrollHeight; });
  await p.evaluate(() => paint()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => { const m = document.getElementById("msgs"); return m.scrollHeight - m.scrollTop - m.clientHeight < 4; }), "at the bottom the list follows the newest message");

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
