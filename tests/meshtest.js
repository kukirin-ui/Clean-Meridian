/* Chat to-do 4: mesh models per conversation, and the Local models sheet in English.
   Phone size 340 x 740, shared bridge mock tests/bridges.js. The router is checked through the model file the mesh asks
   Termux to load (the mock's startJob records it; the mock never answers READY, so nothing really loads).
   node tests/meshtest.js      (needs the Node playwright package) */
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
  /* three test models (Chat has no built-in models since 2.4.5); Alpha is the smallest, Gamma next, Beta the biggest */
  await p.addInitScript(chatSeed, { x: { mesh: { models: [model("a1", "Alpha 4B", 4), model("b1", "Beta 9B", 9), model("c1", "Gamma 4.5B", 4.5)] } } });
  const url = "file://" + path.join(ROOT, "out/assets/www/index.html");
  await p.goto(url); await p.waitForTimeout(800);
  const closeSheet = async () => { while (await p.$("#xsclose")) { await p.click("#xsclose"); await p.waitForTimeout(150); } };
  const menu = async () => { await closeSheet(); if (!(await p.isVisible('[data-xgo="new"]'))) { await p.click("#xmenu"); await p.waitForTimeout(200); } };
  const openChat = async id => { await menu(); await p.click('[data-open="' + id + '"]'); await p.waitForTimeout(250); };
  const openMesh = async () => { await p.evaluate(() => { drawerOpen = false; xsheet = "mesh"; paint(); }); await p.waitForTimeout(300); };
  const scope = () => p.evaluate(() => (document.getElementById("xmeshscope") || {}).textContent || "");

  // 1. no conversation yet: the boxes are the default for new chats; switch on local models here
  await openMesh();
  ok(/Default for new chats \(3 on\)/.test(await scope()), "no chat open: the sheet edits the default", await scope());
  await p.evaluate(() => { setChoice("local"); paint(); }); await p.waitForTimeout(200);   /* the old "use local models" switch is the Tweaks page's model choice since 7b582ed */
  await closeSheet();


  const X = () => p.evaluate(() => JSON.parse(localStorage.getItem("mchat-v17")));
  const chat = id => p.evaluate(i => JSON.parse(localStorage.getItem("m-chat-threads")).find(c => c.id === i), id);
  /* the "In mesh" box of a model, found by its name on the card */
  /* 3.0.32 the models are tiles: a tap opens the model's card */
  const openCard = name => p.evaluate(n => { const t = Array.from(document.querySelectorAll("[data-xmtile]")).find(b => b.title === n); const open = Array.from(document.querySelectorAll(".x-tilesheet .x-cardh b")).some(b => b.textContent === n); if (t && !open) t.click(); }, name);
  const shut = () => p.evaluate(() => { const c = document.querySelector("[data-xmtileclose]"); if (c) c.click(); });
  const box = async (name) => { await openCard(name); const v = await box0(name); await shut(); return v; };
  const tick = async (name) => { await openCard(name); await tick0(name); await p.waitForTimeout(60); await shut(); };
  const box0 = name => p.evaluate(n => { const card = Array.from(document.querySelectorAll(".x-card")).find(c => (c.querySelector(".x-cardh b") || {}).textContent === n); const cb = card && card.querySelector("[data-xmon]"); return cb ? cb.checked : null; }, name);
  const tick0 = name => p.evaluate(n => { const card = Array.from(document.querySelectorAll(".x-card")).find(c => (c.querySelector(".x-cardh b") || {}).textContent === n); card.querySelector("[data-xmon]").click(); }, name);
  const loadedFile = async text => {
    await p.evaluate(() => { window.__mf.calls.length = 0; });
    await closeSheet(); await p.fill("#draft", text); await p.click("#send");
    await p.waitForFunction(() => !document.getElementById("stop") && !!document.getElementById("send"), null, { timeout: 20000 });
    /* 3.0.39 a start writes ~/.meridian/ports/<port>/start.sh (base64) and runs it detached: the model is read from that file */
    return p.evaluate(() => { for (const c of window.__mf.calls) { if (c.method !== "startJob") continue; const m = String(c.args[0]).match(/printf %s '([A-Za-z0-9+\/=]+)' \| base64 -d > "\$HOME\/\.meridian\/ports\/8080\/start\.sh"/); if (!m) continue; const t = decodeURIComponent(escape(atob(m[1]))); const f = t.split("\n").find(l => /^F=/.test(l)); if (f) return f; } return ""; });
  };

  /* two conversations, made the normal way: a first message in each (the mock never loads a model, so each gets a short error reply) */
  await loadedFile("first message");
  const ca = await p.evaluate(() => view.id);
  await menu(); await p.click('[data-xgo="new"]'); await p.waitForTimeout(250);
  await loadedFile("first message");
  const cb = await p.evaluate(() => view.id);
  ok(ca && cb && ca !== cb, "two conversations made", ca + " " + cb);

  // 2. chat A: untick Alpha 4B -> saved to chat A only
  await openChat(ca); await openMesh();
  ok(/This chat uses the default \(3 on\)/.test(await scope()), "chat A starts with the default", await scope());
  await tick("Alpha 4B"); await p.waitForTimeout(200);
  const a1 = await chat(ca), x1 = await X();
  ok(a1.meshOn && a1.meshOn.a1 === false && a1.meshOn.b1 === true, "chat A saved its own choice", JSON.stringify(a1.meshOn));
  ok(x1.mesh.models.find(m => m.id === "a1").on === true, "the default did not change");
  ok(/This chat: its own models \(2 on\)/.test(await scope()) && (await box("Alpha 4B")) === false, "chat A shows its own models", await scope());

  // 3. chat B still uses the default
  await openChat(cb); await openMesh();
  ok((await box("Alpha 4B")) === true && /uses the default/.test(await scope()), "chat B keeps the default");

  // 4. reload and reopen chat A: the choice is restored
  /* The test browser commits localStorage in batches, so a reload can lose the newest writes, even after a wait (the app
     itself never reloads its page). The saved state is read before the reload and put back before the page runs, so the
     test checks what the app restores from its saved state, not the browser's timing. */
  await p.waitForTimeout(600);
  const saved = await p.evaluate(() => { const o = {}; ["mchat-v17", "m-chat-threads", "m-chat-cfg"].forEach(k => { const v = localStorage.getItem(k); if (v != null) o[k] = v; }); return o; });
  await p.addInitScript(s => { if (sessionStorage.getItem("__reloadSeed")) return; sessionStorage.setItem("__reloadSeed", "1"); for (const k in s) localStorage.setItem(k, s[k]); }, saved);
  await p.reload(); await p.waitForTimeout(800);
  await openChat(ca); await openMesh();
  ok((await box("Alpha 4B")) === false && (await box("Beta 9B")) === true, "chat A's choice is back after a reload");

  // 5. the level router uses the conversation's models: "hi" goes to the smallest model that is on
  const fa = await loadedFile("hi");
  ok(/Gamma-4\.5B/.test(fa) && !/Alpha-4B/.test(fa), "chat A: the router skips the unticked 4B", fa);
  await openChat(cb);
  const fb = await loadedFile("hi");
  ok(/Alpha-4B/.test(fb), "chat B: the router uses the 4B", fb);

  // 6. Back to the default
  await openChat(ca); await openMesh();
  await p.click("#xmeshreset"); await p.waitForTimeout(200);
  ok(!(await chat(ca)).meshOn && (await box("Alpha 4B")) === true, "Back to the default clears chat A's choice");

  // 7. Make this the default: chat A without Gamma becomes the default; a new chat starts with it
  await tick("Gamma 4.5B"); await p.waitForTimeout(150);
  await p.click("#xmeshdef"); await p.waitForTimeout(200);
  ok((await X()).mesh.models.find(m => m.id === "c1").on === false, "Make this the default saves it for new chats");
  await menu(); await p.click('[data-xgo="new"]'); await p.waitForTimeout(250);
  await openMesh();
  ok((await box("Gamma 4.5B")) === false && /uses the default \(2 on\)/.test(await scope()), "a new chat starts with the new default", await scope());
  ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 340, "no sideways scroll at 340 px (English)");

  // 8. English only: an old Croatian setting must still give the English sheet and help window
  await p.evaluate(() => { window.prefs = Object.assign(window.prefs || {}, { lang: "hr" }); });
  await openMesh();
  await p.evaluate(() => document.querySelectorAll("details.x-mset, details.pg-d").forEach(d => { d.open = true; }));
  await p.evaluate(() => { const t = document.querySelector("[data-xmtile]"); if (t) t.click(); }); await p.waitForTimeout(100);   /* 3.0.32 a model's card opens from its tile */
  const hrModels = await p.evaluate(() => document.getElementById("app").innerText);
  await p.evaluate(() => { const c = document.querySelector("[data-xmtileclose]"); if (c) c.click(); });
  await p.evaluate(() => { pipeState().fixer = X.mesh.models[0].id; X.llamaPort = 8080; PhonePage.section("run"); paint(); });   /* Tweaks › llama.cpp › Run (3.0.35) */
  const hr = hrModels + await p.evaluate(() => (document.querySelector(".x-sheet") || document.body).innerText);
  /* the per-model llama.cpp settings live on the Tweaks page since 7b582ed */
  ok(/Essentials/i.test(hr) && /Threads/.test(hr) && /Load now/.test(hr) && !/Tko odgovara|Dretve/.test(hr), "an old Croatian setting still shows the English sheet");
  await p.evaluate(() => document.querySelector('[data-xhelp^="threads"]').click()); await p.waitForTimeout(200);
  ok(/Threads \(-t\)/.test(await p.evaluate(() => document.getElementById("xhelp").innerText)), "and the English help window");
  await p.evaluate(() => document.getElementById("xhclose").click());

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
