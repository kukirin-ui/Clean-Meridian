/* Chat end to end, the way a person uses it, with a simulated phone (tests/bridges.js plus a scripted model that answers
   through MeridianPhone.agentStart, a file picker and voice). Phone size 340 x 740. Covers: the first send asks Local or
   Online; an online answer; Stop; a text file, a .zip and a photo from +; memory, instructions and a project (with its own
   instructions) going into the request; saved prompts; Search the web once; new chat, the chat list, search in it; a code
   block's Copy; a link for NullCloud; voice; Connect Termux when a Termux job cannot start; Delete all chats.
   node tests/chatflow.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const DDG = '<table><tr><td><a rel="nofollow" href="https://example.org/a" class="result-link">Solar result</a></td></tr><tr><td class="result-snippet">Panels and batteries</td></tr></table>';

function fakes(ddg) {
  const T = window.__t = { reqs: [], answers: [], hold: false, cancels: [], web: [] };
  const over = window.__mf.over;
  over["MeridianPhone.hasProviderKey"] = function () { return true; };
  over["MeridianPhone.webGet"] = function (u) { T.web.push(u); return /duckduckgo/.test(u) ? ddg : "ERR offline"; };
  over["MeridianPhone.meshReadPage"] = function () { return "Page text."; };
  over["MeridianPhone.agentStart"] = function (json) {
    const req = JSON.parse(json), id = "t" + T.reqs.length;
    T.reqs.push(req);
    if (T.hold) return id;
    const content = T.answers.shift() || "Plain answer.";
    setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: content } }); }, 30);
    return id;
  };
  over["MeridianPhone.agentCancel"] = function (id) { T.cancels.push(id); setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: false, message: "cancelled", cancelled: true } }); }, 20); return "ok"; };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakes, DDG);
  await p.addInitScript(chatSeed, { x: { choice: "", web: "off" } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const W = ms => p.waitForTimeout(ms || 150);
  const toast = () => p.evaluate(() => { const t = document.querySelector(".toast, #toast, .mf-toast"); return t ? t.textContent : ""; });
  const lastReq = () => p.evaluate(() => { const r = __t.reqs[__t.reqs.length - 1]; return r ? JSON.stringify(r.messages) : ""; });
  const sheet = async k => { await p.evaluate(k => { drawerOpen = false; xsheet = k; paint(); }, k); await W(); };
  const closeSheet = async () => { await p.evaluate(() => { xsheet = null; drawerOpen = false; paint(); }); await W(); };
  const send = async (text, answers) => {
    await closeSheet();
    await p.evaluate(a => { __t.answers = a || []; }, answers);
    await p.fill("#draft", text); await p.click("#send");
    await p.waitForFunction(() => !document.getElementById("stop") && !!document.getElementById("send"), null, { timeout: 15000 }).catch(() => null);
    await W(300);
  };
  const dialogOk = async value => { await p.waitForSelector(".mf-yes", { timeout: 3000 }); if (value != null) await p.fill(".mf-in", value); await p.click(".mf-yes"); await W(200); };

  /* 1. the first send asks for the model: since 45ce482 the Phone page is the one model picker (local models, Online only with a key) */
  await p.fill("#draft", "hello"); await p.click("#send"); await W(200);
  ok(await p.evaluate(() => xsheet === "phone" && pickSend && !!document.querySelector('[data-pgchat="online"]')), "the first send opens the Phone page to pick the model (Online only with a key)");
  await p.click('[data-pgchat="online"]'); await p.waitForFunction(() => !!document.getElementById("send") && !document.getElementById("stop"), null, { timeout: 8000 }).catch(() => null); await W(300);
  ok(await p.evaluate(() => X.choice === "online" && curChat() && curChat().messages.length === 2 && curChat().title === "hello"), "Online is kept and the message goes out; the chat is named after it");
  ok(/hello/.test(await lastReq()) && await p.evaluate(() => __t.reqs[0].messages[0].role === "system"), "the request has the rules as a system message and the message");
  ok(await p.evaluate(() => /Plain answer\./.test(document.getElementById("msgs").innerText)), "the answer shows");

  /* 2. Stop */
  await p.evaluate(() => { __t.hold = true; }); await closeSheet();
  await p.fill("#draft", "a long one"); await p.click("#send"); await W(250);
  ok(!!(await p.$("#stop")), "while it answers, Send turns into Stop");
  await p.click("#stop"); await p.waitForFunction(() => !!document.getElementById("send"), null, { timeout: 5000 }).catch(() => null); await W(200);
  ok(await p.evaluate(() => __t.cancels.length === 1 && !busy), "Stop cancels the answer and Send is back");
  await p.evaluate(() => { __t.hold = false; });

  /* 3. files from + */
  const pickFile = async (kind, ev) => {
    await closeSheet(); await p.click("#xplus"); await W();
    await p.click('[data-xpick="' + kind + '"]'); await W(100);
    await p.evaluate(e => window.__meridianEvent(Object.assign({ type: "attach-picked", ok: true }, e)), ev); await W(400);
  };
  ok(await p.evaluate(() => { xsheet = "plus"; paint(); return document.querySelectorAll("[data-xpick]").length >= 2; }), "+ offers the pickers");
  await pickFile("file", { name: "notes.txt", mime: "text/plain", size: 24, b64: Buffer.from("Meeting moved to Friday.").toString("base64") });
  ok(await p.evaluate(() => pendingAtt.length === 1 && /notes\.txt/.test(document.querySelector(".x-attchip").textContent) && __mf.calls.some(c => c.method === "pickAttach")), "a text file becomes a chip above the box");
  await send("what changed?");
  ok(/Attached files:[\s\S]*Meeting moved to Friday/.test(await lastReq()), "the file's text goes with the message");
  ok(await p.evaluate(() => X.files.some(f => f.name === "notes.txt")), "and it is kept in Files");
  const zip = "UEsDBBQAAAAAANOJaF26UEoKCAAAAAgAAAAFAAAAYS50eHRhbHBoYSAxClBLAwQUAAAAAADTiWhdX6CnPgkAAAAJAAAACAAAAHNyYy9iLnB5cHJpbnQoMikKUEsBAhQDFAAAAAAA04loXbpQSgoIAAAACAAAAAUAAAAAAAAAAAAAAIABAAAAAGEudHh0UEsBAhQDFAAAAAAA04loXV+gpz4JAAAACQAAAAgAAAAAAAAAAAAAAIABKwAAAHNyYy9iLnB5UEsFBgAAAAACAAIAaQAAAFoAAAAAAA==";
  await pickFile("file", { name: "proj.zip", mime: "application/zip", size: 120, b64: zip });
  const zchip = await p.evaluate(() => (document.querySelector(".x-attchip") || {}).textContent || "");
  ok(/proj\.zip/.test(zchip), "a .zip becomes a chip with its file count", zchip);
  await send("read the zip");
  ok(/Archive proj\.zip[\s\S]*alpha 1[\s\S]*print\(2\)/.test(await lastReq()), "the zip's text files go with the message");
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDK+mmyAAAAABJRU5ErkJggg==";
  await pickFile("image", { name: "shot.png", mime: "image/png", size: 80, b64: png });
  ok(await p.evaluate(() => pendingAtt.length === 1 && !!document.querySelector(".x-attchip img")), "a photo shows as a thumbnail");
  await send("what is this?");
  ok(await p.evaluate(() => { const m = __t.reqs[__t.reqs.length - 1].messages; const u = m[m.length - 1]; return Array.isArray(u.content) && u.content.some(x => x.type === "image_url" && /^data:image\//.test(x.image_url.url)); }), "the photo goes to the online model as an image");
  await p.evaluate(() => { xsheet = "plus"; paint(); }); await W(); await p.click('[data-xpick="file"]'); await W(100);
  await p.evaluate(() => window.__meridianEvent({ type: "attach-picked", ok: true, name: "x.bin", mime: "application/octet-stream", size: 4, b64: "AAECAw==" })); await W(400);
  ok(await p.evaluate(() => pendingAtt.length === 0), "a binary file is refused with a note", await toast());

  /* 4. memory, instructions, project */
  await sheet("memory"); await p.fill("#xmemnew", "My phone is a Galaxy S26"); await p.click("#xmemadd"); await W();
  ok(await p.evaluate(() => X.memory.length === 1), "Memory: a fact is added");
  await sheet("instructions"); await p.fill("#xinst", "Answer in short sentences."); await p.click("#xinstsave"); await W();
  ok(await p.evaluate(() => X.instructions === "Answer in short sentences." && xsheet === null), "Instructions: saved");
  await closeSheet();
  ok(await p.evaluate(() => { const r = document.querySelector(".x-ribbon"); return !r || r.getBoundingClientRect().height > 20; }), "no empty band above the chat");
  await sheet("projects"); await p.click("#xpnew"); await dialogOk("Garden");
  ok(await p.evaluate(() => X.projects.some(x => x.name === "Garden") && proj() && proj().name === "Garden"), "Projects: a new project is made and active");
  await p.evaluate(() => { proj().instructions = "Plants need water on Tuesdays."; saveX(); });
  await p.evaluate(() => { openNewChat(); }); await W();
  await send("plan my week");
  const rq = await lastReq();
  ok(/Galaxy S26/.test(rq) && /short sentences/.test(rq) && /Tuesdays/.test(rq), "memory, instructions and the project's instructions go into the request");
  ok(await p.evaluate(() => curChat().project === proj().id && /Garden/.test(document.querySelector(".x-ribbon").innerText)), "the new chat belongs to the project; the chip above the chat says so");
  await sheet("projects"); await p.click("#xpnone"); await W();
  ok(await p.evaluate(() => !X.activeProject), "No project turns it off");

  /* 5. prompts */
  await sheet("prompts"); await p.fill("#xprt", "Review"); await p.fill("#xprx", "Review this code for bugs."); await p.click("#xpradd"); await W();
  ok(await p.evaluate(() => X.prompts.some(x => x.title === "Review")), "Prompts: saved");
  await sheet("prompts"); await p.evaluate(() => { const b = Array.from(document.querySelectorAll("[data-xprompt]")).find(x => X.prompts.find(p => p.id === x.getAttribute("data-xprompt")).title === "Review"); b.click(); }); await W();
  ok(await p.evaluate(() => /Review this code for bugs\./.test(document.getElementById("draft").value)), "Use puts the prompt in the box");

  /* 6. search the web once (also when web search is off in Settings) */
  await p.evaluate(() => { draft = ""; xsheet = "plus"; paint(); }); await W(); await p.click("#xwebonce"); await W();
  await send("solar panels at home");
  ok(await p.evaluate(() => __t.web.some(u => /duckduckgo/.test(u))) && /Solar result/.test(await lastReq()), "Search the web once: the results go with the message");

  /* 7. new chat, the list, search */
  await p.evaluate(() => { drawerOpen = true; paint(); }); await W(); await p.click('[data-xgo="new"]'); await W();
  const before = await p.evaluate(() => chats.length);
  ok(await p.evaluate(() => !curChat() || !curChat().messages.length), "New chat opens an empty chat");
  await p.evaluate(() => { drawerOpen = true; paint(); }); await W();
  const rows = await p.evaluate(() => document.querySelectorAll("[data-open]").length);
  ok(rows === before, "the menu lists every chat", rows + " of " + before);
  await p.fill("#xsearch", "zip"); await W();
  ok(await p.evaluate(() => document.querySelectorAll("[data-open]").length === 1 && document.activeElement.id === "xsearch"), "search finds the chat and keeps typing in the box");
  await p.click("[data-open]"); await W();
  ok(await p.evaluate(() => curChat() && /read the zip/.test(document.getElementById("msgs").innerText) && !drawerOpen), "a chat from the list opens");

  /* 8. a code block's Copy */
  await send("show code", ["Here:\n```js\nconsole.log(1)\n```"]);
  await p.click("[data-copy]"); await W();
  ok(await p.evaluate(() => __mf.clip() === "console.log(1)" || /console\.log\(1\)/.test(__mf.clip())), "Copy on a code block copies the code");

  /* 9. a link for NullCloud */
  await p.evaluate(() => { window.__inbox = []; window.MeridianData = { available: () => "1", send: (port, v) => { __inbox.push([port, v]); return JSON.stringify({ ok: true, seq: __inbox.length }); }, pub: () => JSON.stringify({ ok: true, seq: 1 }), get: () => "", put: () => "ok", list: () => "{}", watch: () => "ok" }; });
  await send("nullcloud summarize https://example.org/article");
  ok(await p.evaluate(() => __inbox.length === 1 && __inbox[0][0] === "cmd.nullcloud" && /Left for NullCloud/.test(document.getElementById("msgs").innerText)), "nullcloud summarize <link> leaves it for NullCloud");

  /* 10. voice */
  await closeSheet(); await p.click("#xmic"); await W();
  ok(await p.evaluate(() => listening && __mf.calls.some(c => c.method === "startMeshListen")), "the mic starts listening");
  await p.evaluate(() => { window.meridianMesh.onSpeech("water the plants", true); }); await W();
  await p.click("#xmic"); await W();
  ok(await p.evaluate(() => !listening && /water the plants/.test(document.getElementById("draft").value)), "speech lands in the box; a second tap stops");
  /* 10b. 3.0.1.4: the phone's speech service gives no word in 6 s: Chat hands the microphone to Aurora's ears in Core */
  await p.evaluate(() => { draft = ""; window.__mv = []; window.MeridianData = Object.assign({}, window.MeridianData || {}, { auralis: () => '{"ok":true}' });
    window.MeridianVoice = Object.assign({}, window.MeridianVoice || {}, { listen: function (cb) { __mv.push(cb); return "listening"; } }); });
  await p.click("#xmic"); await W(6400);
  ok(await p.evaluate(() => listening && __mv.length === 1 && __mf.calls.some(c => c.method === "stopMeshListen")), "no word from the phone's speech service in 6 s: Core's ears take over");
  await p.evaluate(() => __mv[0]("turn off the lights", null)); await W();
  ok(await p.evaluate(() => !listening && /turn off the lights/.test(document.getElementById("draft").value)), "what Core heard lands in the box");

  /* 11. Connect Termux when a Termux job cannot start */
  await p.evaluate(() => { draft = ""; __mf.over["MeridianPhone.startJob"] = function () { return "setup"; }; termuxRun("echo hi"); }); await W(300);
  ok(await p.evaluate(() => xsheet === "tconnect" && /Connect Termux/.test(document.body.innerText)), "a Termux job that cannot start opens Connect Termux");
  /* Termux reopens Chat (meridian_linked); the shell's test job is answered, so the sheet closes */
  await p.evaluate(() => { __mf.over["MeridianPhone.startJob"] = function () { window.__lj = { done: true, out: "MERIDIAN_TERMUX_OK\n", code: 0 }; return "ok"; }; __mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(window.__lj || { done: false }); }; window.meridianLinked(); });
  await W(2200);
  ok(await p.evaluate(() => xsheet !== "tconnect"), "when Termux answers, the sheet closes", await toast());
  await p.evaluate(() => { delete __mf.over["MeridianPhone.startJob"]; delete __mf.over["MeridianPhone.jobStatus"]; });

  /* 12. delete all chats */
  await sheet("settings"); await p.click("#xwipe"); await dialogOk(null);
  ok(await p.evaluate(() => chats.length <= 1 && (!curChat() || !curChat().messages.length)), "Delete all chats empties the list");

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));

  /* 3.0.00: a key Parallel moved into Chat: CloudGate's seat is Gemini with a key, Chat's own Groq seat has none. Chat takes
     it into its settings and tells CloudGate its online seat: provider, address and model, never a key */
  const q = await b.newPage({ viewport: { width: 340, height: 740 } });
  await q.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await q.addInitScript(() => { window.__seats = []; const o = window.__mf.over;
    o["MeridianPhone.hasProviderKey"] = p => p === "gemini" ? "1" : "";
    o["MeridianCloud.setSeat"] = j => { window.__seats.push(JSON.parse(j)); return '{"ok":true}'; };
    o["MeridianCloud.seat"] = () => JSON.stringify({ ok: true, provider: "gemini", name: "Gemini", model: "gemini-3.8-flash", key: true }); });
  await q.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await q.waitForTimeout(900);
  const seat = await q.evaluate(() => ({ s: window.__seats[window.__seats.length - 1], prov: cfg.provider }));
  ok(seat.prov === "gemini" && seat.s && seat.s.provider === "gemini" && seat.s.model === "gemini-3.8-flash" && /^https:\/\/generativelanguage\.googleapis\.com\//.test(seat.s.base) && !("key" in seat.s),
    "Chat takes the moved key's seat and tells CloudGate its online seat, never a key", JSON.stringify(seat.s));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
