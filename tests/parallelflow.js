/* Parallel end to end with a simulated phone: Termux is a real shell in a temporary home (the bridge calls go to a small
   local server that runs them for real). Phone size 340 x 740.
   - Console: a command runs and shows its output and exit code; a missing command (exit 127) gets the fix help; Stop ends
     a long command; "? ..." asks the online model for commands
   - Files: new file, write and save, rename, new folder, delete, all checked on the disk
   - Online models (3.0.00): the keys Parallel saved move into Chat once and Parallel's file is emptied; Plan asks Chat's
     online seat through Chat (no key in the request) and the reply becomes an answer and steps
   node tests/parallelflow.js */
const fs = require("fs");
const os = require("os");
const http = require("http");
const path = require("path");
const { spawn, execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "pflow-"));
fs.mkdirSync(path.join(HOME, "bin")); fs.mkdirSync(path.join(HOME, "models"));
fs.writeFileSync(path.join(HOME, "bin/llama-cli"), "#!/bin/sh\nprintf 'NO CARD\\n```sh\\nls -la\\n```\\n'\n", { mode: 0o755 });
fs.writeFileSync(path.join(HOME, "models/small.gguf"), "GGUF");
const real = p => String(p).replace(/^\$HOME/, HOME).replace(/^~/, HOME).replace(/^\/data\/data\/com\.termux\/files\/home/, HOME);
let job = { done: true, out: "", code: 0 }, child = null;
const srv = http.createServer((q, res) => {
  let body = ""; q.on("data", d => body += d); q.on("end", () => {
    const a = JSON.parse(body || "{}"); let out = "";
    try {
      if (q.url === "/start") { job = { done: false, out: "", code: 0 }; child = spawn("bash", ["-c", a.script], { detached: true, cwd: HOME, env: Object.assign({}, process.env, { HOME, PATH: path.join(HOME, "bin") + ":" + process.env.PATH }) });
        child.stdout.on("data", d => job.out += d); child.stderr.on("data", d => job.out += d); child.on("close", c => { job.done = true; job.code = c == null ? 130 : c; job.out += "\nexit " + job.code; child = null; }); out = "ok"; }
      else if (q.url === "/status") out = JSON.stringify(job);
      else if (q.url === "/cancel") { if (child) try { process.kill(-child.pid, "SIGINT"); } catch (e) {} out = "ok"; }
      else if (q.url === "/entries") { const d = real(a.dir); out = fs.readdirSync(d, { withFileTypes: true }).map(e => e.name + (e.isDirectory() ? "/" : "")).sort().join("\n") + "\nexit 0"; }
      else if (q.url === "/readFile") out = fs.readFileSync(real(a.path), "utf8") + "\nexit 0";
      else if (q.url === "/writeFile") { fs.writeFileSync(real(a.path), a.body); out = "exit 0"; }
      else if (q.url === "/makeDir") { fs.mkdirSync(real(a.path)); out = "exit 0"; }
      else if (q.url === "/renamePath") { fs.renameSync(real(a.from), real(a.to)); out = "exit 0"; }
      else if (q.url === "/removePath") { fs.rmSync(real(a.path), { recursive: true }); out = "exit 0"; }
    } catch (e) { out = String(e.message) + "\nexit 1"; }
    res.writeHead(200, { "Access-Control-Allow-Origin": "*", "Content-Type": "text/plain" }); res.end(out);
  });
});
(async () => {
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const PORT = srv.address().port;
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files", "--disable-web-security"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error" && !/net::ERR/.test(m.text())) errs.push(m.text().slice(0, 160)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(port => {
    const call = function (u, o) { const x = new XMLHttpRequest(); x.open("POST", "http://127.0.0.1:" + port + u, false); x.send(JSON.stringify(o || {})); return x.responseText; };
    const o = window.__mf.over;
    o["MeridianPhone.startJob"] = function (s) { return call("/start", { script: s }); };
    o["MeridianPhone.jobStatus"] = function () { return call("/status"); };
    o["MeridianPhone.cancelJob"] = function () { return call("/cancel"); };
    o["MeridianPhone.entries"] = function (d) { return call("/entries", { dir: d }); };
    o["MeridianPhone.readFile"] = function (f) { return call("/readFile", { path: f }); };
    o["MeridianPhone.writeFile"] = function (f, s) { return call("/writeFile", { path: f, body: s }); };
    o["MeridianPhone.makeDir"] = function (f) { return call("/makeDir", { path: f }); };
    o["MeridianPhone.renamePath"] = function (a, c) { return call("/renamePath", { from: a, to: c }); };
    o["MeridianPhone.removePath"] = function (f) { return call("/removePath", { path: f }); };
    /* Parallel's API platforms from before 3.0.00, and Chat's side of the cloud gate */
    window.__plat = JSON.stringify({ active: { base: "https://api.groq.com/openai/v1", model: "openai/gpt-oss-120b", key: "sk-old-groq" }, items: [{ base: "https://api.anthropic.com/v1/", model: "claude-haiku-5-5", key: "sk-ant-old" }] });
    o["MeridianPhone.savePlatforms"] = function (j) { window.__plat = j; return "ok"; };
    o["MeridianPhone.loadPlatforms"] = function () { return window.__plat; };
    window.__chat = { keys: {}, seat: null, sent: [] };
    o["MeridianCloud.adopt"] = function (j) { const a = JSON.parse(j); if (!__chat.keys[a.provider]) __chat.keys[a.provider] = a.key; if (!__chat.seat) __chat.seat = a; return '{"ok":true,"kept":"moved"}'; };
    o["MeridianCloud.seat"] = function () { const t = __chat.seat; return JSON.stringify(t ? { ok: true, provider: t.provider, name: t.name, model: t.model, key: true } : { ok: false, why: "Choose an online provider in Chat (Settings, Online)." }); };
    o["MeridianCloud.start"] = function (id, j) { __chat.sent.push(j); setTimeout(function () { window.__meridianCloud(id, JSON.stringify({ ok: true, text: "ANSWER: These show the biggest folders.\n1. du -sh ~/* | sort -h\n$ ls -la" })); }, 30); return "ok"; };
  }, PORT);
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await p.waitForTimeout(900);
  const W8 = ms => p.waitForTimeout(ms || 200);
  /* Wait for the block of *this* command, then for its own exit line.
     The old wait matched any trailing "exit N" on the last block, so a previous "exit 0"
     could be read before the new command's block existed (missing command showed "hello from termux"). */
  const runLine = async (cmd, wait) => {
    await p.evaluate(() => goNav({ view: "console", more: "menu", openCmd: "" })); await W8();
    const before = await p.evaluate(() => blocks.length);
    await p.fill("#line", cmd); await p.click("#dockrun");
    if (wait !== false) {
      await p.waitForFunction(n => blocks.length > n, before, { timeout: 8000 }).catch(() => null);
      await p.waitForFunction(c => {
        const s = blocks[blocks.length - 1] || {};
        return s.cmd === c && /\nexit -?\d+\s*$/.test(s.out || "");
      }, cmd, { timeout: 15000 }).catch(() => null);
    }
    await W8(300);
    return p.evaluate(() => { const s = blocks[blocks.length - 1] || {}; return { cmd: s.cmd, out: s.out || "" }; });
  };
  const dialogOk = async value => { await p.waitForSelector(".mf-yes", { timeout: 3000 }); if (value != null) await p.fill(".mf-in", value); await p.click(".mf-yes"); await W8(300); };

  /* Console */
  let r = await runLine("echo hello from termux");
  ok(/hello from termux/.test(r.out) && /exit 0\s*$/.test(r.out), "a command runs and shows its output and exit 0", r.out.slice(-60));
  r = await runLine("frobnicate-not-a-tool --x");
  ok(/exit 127/.test(r.out) && !/hello from termux/.test(r.out), "a missing command ends with exit 127", r.out.slice(-60));
  ok(/not found|install|did you mean|pkg/i.test(await p.evaluate(() => document.getElementById("main").innerText)), "and the fix help shows");
  await runLine("sleep 30; echo late", false); await W8(600);
  ok(await p.evaluate(() => busy), "a long command keeps running");
  await p.click("#stopjob"); await p.waitForFunction(() => !busy, null, { timeout: 10000 }).catch(() => null); await W8(300);
  ok(await p.evaluate(() => !busy && !/late/.test((blocks[blocks.length - 1] || {}).out || "")), "Stop ends it", await p.evaluate(() => busy + " " + JSON.stringify((blocks[blocks.length - 1] || {}).out).slice(-120)));
  await runLine("? list my files", false); await p.waitForFunction(() => /ls -la/.test(document.getElementById("main").innerText), null, { timeout: 15000 }).catch(() => null);
  ok(/ls -la/.test(await p.evaluate(() => document.getElementById("main").innerText)), "\"? ...\" asks the phone's model (llama-cli in Termux) and shows its command", await p.evaluate(() => document.getElementById("main").innerText.slice(-300).replace(/\n/g, " / ")));

  /* Files */
  await p.evaluate(() => goNav({ view: "files", more: "menu", openCmd: "" })); await W8(500);
  await p.click("#newfile"); await dialogOk("notes.txt");
  ok(fs.existsSync(path.join(HOME, "notes.txt")), "New file makes it in the home folder");
  await p.fill("#editor", "line one\nline two"); await p.click("#savefile"); await W8();
  ok(fs.readFileSync(path.join(HOME, "notes.txt"), "utf8") === "line one\nline two", "Save writes the text to the disk");
  await p.click("#renamefile"); await dialogOk("todo.txt");
  ok(fs.existsSync(path.join(HOME, "todo.txt")) && !fs.existsSync(path.join(HOME, "notes.txt")), "Rename renames it on the disk");
  await p.evaluate(() => { editing = false; render(); }); await W8(400);
  await p.click("#newdir"); await dialogOk("projects");
  ok(fs.statSync(path.join(HOME, "projects")).isDirectory(), "New folder makes the folder");
  await W8(400);
  const listed = await p.evaluate(() => Array.from(document.querySelectorAll("#filelist [data-name]")).map(b => b.getAttribute("data-name")));
  ok(listed.includes("todo.txt") && listed.includes("projects/") && listed.includes("models/"), "the list shows what is on the disk", listed.join(" "));
  await p.evaluate(() => { const b = document.querySelector('#filelist [data-name="todo.txt"]'); b.click(); }); await W8(400);
  ok(/line two/.test(await p.evaluate(() => (document.getElementById("editor") || {}).value || "")), "a file opens with its text");
  await p.click("#deletefile"); await dialogOk(null);
  ok(!fs.existsSync(path.join(HOME, "todo.txt")), "Delete removes it from the disk");

  /* Online models (3.0.00): the old keys are in Chat now, Parallel's file is empty, Plan asks through Chat */
  const moved = await p.evaluate(() => ({ keys: __chat.keys, seat: __chat.seat && __chat.seat.provider, plat: window.__plat }));
  ok(moved.keys.groq === "sk-old-groq" && moved.keys.custom === "sk-ant-old" && moved.seat === "groq" && !/sk-/.test(moved.plat), "the saved keys moved into Chat (Anthropic as Chat's Custom) and Parallel's file is empty", JSON.stringify(moved.keys));
  await p.evaluate(() => goNav({ view: "tools", more: "menu", openCmd: "" })); await W8(300);
  ok(/Groq · openai\/gpt-oss-120b, set up in Chat/.test(await p.evaluate(() => document.getElementById("main").innerText)) && !!(await p.$("[data-openchat]")), "Tools shows Chat's online seat and an Open Chat button");
  await p.evaluate(() => { localPlan = () => null; goNav({ view: "build", more: "", openCmd: "" }); }); await W8(300);
  await p.evaluate(() => { if (!document.getElementById("goal")) { const g = document.createElement("textarea"); g.id = "goal"; document.body.appendChild(g); } if (!document.getElementById("steps")) { const s = document.createElement("div"); s.id = "steps"; document.body.appendChild(s); } document.getElementById("goal").value = "show the biggest folders"; planOnline(); });
  await p.waitForFunction(() => planSteps.length === 2, null, { timeout: 5000 }).catch(() => null);
  const sent = await p.evaluate(() => __chat.sent.join(" ")), stepsText = await p.evaluate(() => ((document.getElementById("planans") || {}).innerText || "") + " " + document.getElementById("steps").innerText);
  ok(/in Termux\. If they want something installed/.test(sent) && /show the biggest folders/.test(sent) && !/sk-/.test(sent), "Plan sends the Termux prompt and the job through Chat, with no key");
  const cmds = await p.evaluate(() => planSteps.map(x => x.cmd));
  ok(/These show the biggest folders/.test(stepsText) && cmds.join("|") === "du -sh ~/* | sort -h|ls -la", "the reply becomes the answer and the steps (numbering and $ removed)", JSON.stringify(cmds));
  ok(!/sk-/.test(await p.evaluate(() => document.body.innerText + Array.from(document.querySelectorAll("input,textarea")).map(i => i.value).join(" "))), "no key anywhere on the page");

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close(); srv.close();
  fs.rmSync(HOME, { recursive: true, force: true });
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
