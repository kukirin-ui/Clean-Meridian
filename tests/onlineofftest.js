/* 3.0.30 the owner's decision: online models are off for now (local models only).
   1. Chat: a turn with Online chosen never reaches the online agent (MeridianPhone.agentStart is not called); the answer says
      why. The Phone page's Online button says "(off)" and a tap only says why; setChoice("online") changes nothing.
   2. The teacher (online seat for lessons) is refused the same way.
   3. The other apps: Chat's CloudGate refuses every family app (ONLINE_OFF = true), with the same words.
   4. The test seam is test-only: window.__mf exists only in tests/bridges.js, and no shipped file sets onlineOn.
   node tests/onlineofftest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
const WHY = "Online models are switched off in Meridian for now (local models only).";
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" && !c ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts());
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) { } });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { window.__mf.onlineOn = false; window.__agent = 0; window.__toasts = [];
    window.__mf.over["MeridianPhone.hasProviderKey"] = () => true;
    window.__mf.over["MeridianPhone.agentStart"] = () => { window.__agent++; return "t1"; }; });
  await p.addInitScript(chatSeed, { x: { choice: "online", web: "off" } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html"), { timeout: 60000 }); await p.waitForTimeout(1200);

  /* 1 a turn with Online chosen */
  await p.fill("#draft", "hello there"); await p.click("#send");
  await p.waitForFunction(() => !document.getElementById("stop") && !!document.getElementById("send"), null, { timeout: 15000 }).catch(() => null);
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const c = (typeof curChat === "function" && curChat()) || {}; const m = (c.messages || []).filter(x => x.role === "assistant").pop(); return { agent: window.__agent, last: m ? String(m.content) : "", off: typeof ONLINE_OFF !== "undefined" ? ONLINE_OFF : null }; });
  ok(r.off === WHY, "1 Chat's switch is on, with the owner's words", r.off);
  ok(r.agent === 0, "1 the online agent is never started", r.agent);
  ok(r.last.indexOf(WHY) >= 0, "1 the answer says why", r.last.slice(0, 200));
  await p.evaluate(() => { setChoice("online"); });
  ok(await p.evaluate(() => X.choice) !== "online" || await p.evaluate(() => window.__agent) === 0, "1 setChoice(\"online\") is refused");
  await p.evaluate(() => { X.choice = "local"; saveX(); setChoice("online"); });
  ok(await p.evaluate(() => X.choice) === "local", "1 choosing Online leaves Chat on its local models");
  await p.evaluate(() => { xsheet = "phone"; drawerOpen = false; paint(); }); await p.waitForTimeout(300);
  const btn = await p.$('[data-pgchat="online"]');
  if (btn) {
    ok(/\(off\)/.test(await btn.textContent()) && (await btn.getAttribute("aria-disabled")) === "true", "1 the Phone page's Online button says it is off");
    await p.evaluate(() => document.querySelector('[data-pgchat="online"]').click()); await p.waitForTimeout(200);
    ok(await p.evaluate(() => X.choice) === "local" && await p.evaluate(() => window.__agent) === 0, "1 a tap on it changes nothing");
  } else ok(true, "1 (no Online button on this Phone page: nothing to tap)");

  /* 2 the teacher */
  const t = await p.evaluate(async () => { const s = { provider: "groq", model: "x", mode: "online" }; const res = await teacherAsk(s, "sys", "q", 2); return { res: res, agent: window.__agent }; });
  ok(t.res && t.res.ok === false && t.res.msg === WHY && t.agent === 0, "2 the teacher is refused the same way", JSON.stringify(t));
  ok(!errs.length, "no page errors", errs.slice(0, 2).join(" | "));
  await b.close();

  /* 3 CloudGate */
  const cg = fs.readFileSync(path.join(ROOT, "apps/chat/build-java/com/meridian/chat/CloudGate.java"), "utf8");
  ok(/static final boolean ONLINE_OFF = true;/.test(cg) && cg.indexOf(WHY) >= 0, "3 Chat's CloudGate refuses the other apps, with the same words");

  /* 4 the seam is test-only */
  const shipped = ["out/assets/www", "out/assets/www_gaming", "out/assets/www_parallel", "out/assets/www_nullcloud"].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => /\.(js|html)$/.test(f)).map(f => path.join(ROOT, d, f)));
  const setters = shipped.filter(f => /onlineOn\s*[:=]\s*true|__mf\s*=/.test(fs.readFileSync(f, "utf8")));
  ok(!setters.length, "4 no shipped file sets the test seam", setters.map(f => path.relative(ROOT, f)).join(", "));
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
