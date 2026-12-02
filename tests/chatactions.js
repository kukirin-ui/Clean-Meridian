/* Chat: Copy under each message, and Rename / Delete (with Undo) for one chat in the chat list. Phone size 340 x 740.
   - Copy under your message copies what you wrote; Copy under an answer copies the answer without tool calls; it shows "Copied"
   - a long press on a chat in the list opens Rename and Delete under it; a plain tap still opens the chat
   - Rename keeps your name, also after the first message; Delete removes the chat, Undo puts it back in its place
   - deleting the open chat leaves an empty chat; after 5 seconds Undo is gone and the delete stays
   - on a touch screen (3.0.00): a long press keeps the menu open although Android's own long press (contextmenu) and the click
     that ends the press reach the button the menu drew; the chat is not opened
   node tests/chatactions.js */
const path = require("path");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const CHATS = [
  { id: "c1", title: "Solar panels", updated: 3, seat: "seat1", project: "", messages: [
    { role: "user", content: "How big a panel for a phone?" },
    { role: "assistant", content: "About 20 W.<tool_call>{\"name\":\"x\"}</tool_call>", seat: "Seat 1" }] },
  { id: "c2", title: "Kernel build", updated: 2, seat: "seat1", project: "", messages: [{ role: "user", content: "hi" }, { role: "assistant", content: "Hello." }] },
  { id: "c3", title: "Recipes", updated: 1, seat: "seat1", project: "", messages: [{ role: "user", content: "x" }, { role: "assistant", content: "y" }] }
];

(async () => {
  const b = await chromium.launch(launchOpts());
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce", hasTouch: false });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { choice: "online" }, chats: CHATS });
  await p.goto("file://" + path.join(__dirname, "..", "out/assets/www/index.html")); await p.waitForTimeout(900);
  const W = ms => p.waitForTimeout(ms || 150);
  const titles = () => p.evaluate(() => chats.map(c => c.title).join(","));
  const drawer = async () => { await p.evaluate(() => { xsheet = null; drawerOpen = true; rowMenu = null; paint(); }); await W(); };
  const longPress = async id => { const l = p.locator('[data-open="' + id + '"]'); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.mouse.move(r.x + 20, r.y + r.height / 2); await p.mouse.down(); await W(650); await p.mouse.up(); await W(); };

  /* Copy */
  await p.evaluate(() => { view = { name: "room", id: "c1" }; paint(); }); await W();
  const n = await p.locator("[data-xcopymsg]").count();
  ok(n === 2, "every message has a Copy button", n);
  await p.click('[data-xcopymsg="0"]'); await W();
  ok(await p.evaluate(() => __mf.clip()) === "How big a panel for a phone?", "Copy under your message copies what you wrote");
  await p.click('[data-xcopymsg="1"]'); await W();
  const clip = await p.evaluate(() => __mf.clip());
  ok(clip === "About 20 W.", "Copy under an answer copies the answer, without tool calls", clip);
  ok(await p.evaluate(() => document.querySelector('[data-xcopymsg="1"]').textContent) === "Copied", "the button says Copied");
  await W(1300);
  ok(await p.evaluate(() => document.querySelector('[data-xcopymsg="1"]').textContent) === "Copy", "and Copy again a moment later");

  /* long press: Rename, Delete */
  await drawer();
  await p.click('[data-open="c2"]'); await W();
  ok(await p.evaluate(() => view.id === "c2" && !drawerOpen && !rowMenu), "a plain tap on a chat opens it");
  await drawer(); await longPress("c3");
  ok(await p.evaluate(() => rowMenu === "c3" && drawerOpen && view.id === "c2" && !!document.querySelector('[data-xren="c3"]') && !!document.querySelector('[data-xdel="c3"]')),
    "a long press opens Rename and Delete under that chat (and does not open it)");
  await p.click('[data-xren="c3"]'); await p.waitForSelector(".mf-yes", { timeout: 3000 }); await p.fill(".mf-in", "My recipes"); await p.click(".mf-yes"); await W(250);
  ok(await titles() === "Solar panels,Kernel build,My recipes" && await p.evaluate(() => JSON.parse(localStorage.getItem("m-chat-threads")).find(c => c.id === "c3").title) === "My recipes",
    "Rename gives the chat your name, and it is saved", await titles());

  await drawer(); await longPress("c2");
  await p.click('[data-xdel="c2"]'); await W();
  ok(await titles() === "Solar panels,My recipes" && await p.evaluate(() => !!document.querySelector(".x-undo") && view.id === ""), "Delete removes the open chat, leaves an empty chat and offers Undo", await titles());
  await p.click("#xundo"); await W();
  ok(await titles() === "Solar panels,Kernel build,My recipes" && await p.evaluate(() => view.id === "c2" && !document.querySelector(".x-undo")), "Undo puts it back in its place and opens it again", await titles());

  await drawer(); await longPress("c1"); await p.click('[data-xdel="c1"]'); await W();
  ok(await p.evaluate(() => view.id === "c2"), "deleting a chat that is not open keeps the open one");
  await W(5300);
  ok(await p.evaluate(() => !document.querySelector(".x-undo") && !JSON.parse(localStorage.getItem("m-chat-threads")).some(c => c.id === "c1")), "after 5 seconds Undo is gone and the delete stays");

  /* a renamed empty chat keeps its name after the first message */
  await p.evaluate(() => { chats.unshift({ id: "c9", title: "New chat", updated: Date.now(), messages: [], seat: cfg.activeSeat, project: "" }); view = { name: "room", id: "c9" }; paint(); });
  await drawer(); await longPress("c9"); await p.click('[data-xren="c9"]'); await p.waitForSelector(".mf-yes"); await p.fill(".mf-in", "Trip plan"); await p.click(".mf-yes"); await W(200);
  await p.evaluate(() => { __mf.over["MeridianPhone.agentStart"] = function () { setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: "a1", result: { ok: true, content: "Sure." } }); }, 30); return "a1"; }; drawerOpen = false; paint(); });
  await p.fill("#draft", "Plan a trip to Split"); await p.click("#send"); await W(800);
  ok(await p.evaluate(() => chats.find(c => c.id === "c9").title) === "Trip plan", "a name you gave stays after the first message");

  /* touch, as on the phone: finger down, Android's contextmenu while it is held, finger up (a click follows) */
  const tctx = await b.newContext({ viewport: { width: 360, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  const tp = await tctx.newPage(); tp.on("pageerror", e => errs.push("pageerror: " + e.message));
  await tp.addInitScript({ path: path.join(__dirname, "bridges.js") }); await tp.addInitScript(chatSeed, { x: { choice: "online" }, chats: CHATS });
  await tp.goto("file://" + path.join(__dirname, "..", "out/assets/www/index.html")); await tp.waitForTimeout(900);
  const cdp = await tctx.newCDPSession(tp);
  const touchHold = async id => {
    const l = tp.locator('[data-open="' + id + '"]'); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); const pt = [{ x: r.x + 30, y: r.y + r.height / 2 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt }); await tp.waitForTimeout(540);
    await tp.evaluate(i => document.querySelector('[data-open="' + i + '"]').dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })), id);
    await tp.waitForTimeout(200); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await tp.waitForTimeout(300);
  };
  await tp.evaluate(() => { xsheet = null; drawerOpen = true; rowMenu = null; view = { name: "room", id: "c1" }; paint(); }); await tp.waitForTimeout(200);
  await touchHold("c3");
  ok(await tp.evaluate(() => rowMenu === "c3" && drawerOpen && view.id === "c1" && !!document.querySelector('[data-xdel="c3"]')),
    "touch: a long press keeps Rename and Delete open, and does not open the chat", await tp.evaluate(() => JSON.stringify({ rowMenu, drawerOpen, view: view.id })));
  await tp.tap('[data-xdel="c3"]'); await tp.waitForTimeout(200);
  ok(await tp.evaluate(() => !chats.some(c => c.id === "c3")), "touch: Delete then removes that chat");
  await tp.tap('[data-open="c2"]'); await tp.waitForTimeout(200);
  ok(await tp.evaluate(() => view.id === "c2" && !drawerOpen), "touch: a plain tap still opens a chat");
  await tctx.close();

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
