/* The Debugger page end to end, on a 340 x 740 phone screen, with a simulated phone: Termux is a real bash in a temporary
   home and Meridian Core's job runner is imitated closely (several jobs at once, only the tail of a job's output is kept,
   cancel sends TERM to the job's shell and its children). The debuggers are the real ones: python3 -m pdb, node inspect,
   lldb or gdb. Numbers in brackets are the items of the hardening checklist.   node tests/debugflow.js */
const fs = require("fs"), os = require("os"), http = require("http"), path = require("path"), cp = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0; const skipped = [];
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (!c && x !== undefined && x !== "" ? "  | " + String(x).slice(0, 600) : "")); if (!c) fails++; };
const skip = (n, why) => { console.log("SKIP " + n + "  | " + why); skipped.push(n); };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "dflow-home-")), WORK = fs.mkdtempSync(path.join(os.tmpdir(), "dflow-work-"));
for (const f of fs.readdirSync(path.join(__dirname, "debug"))) fs.copyFileSync(path.join(__dirname, "debug", f), path.join(WORK, f));
fs.writeFileSync(path.join(WORK, "wide.py"), "text = '" + "wide ".repeat(80) + "'\nprint(len(text))\n");
const BASE = path.join(HOME, ".meridian-debug");
const has = (b) => cp.spawnSync("bash", ["-c", "command -v " + b]).status === 0;
/* a PATH without the C tools, for the missing-tool case */
const BARE = fs.mkdtempSync(path.join(os.tmpdir(), "dflow-bin-"));
for (const dir of ["/usr/local/bin", "/usr/bin", "/bin"]) { let names = []; try { names = fs.readdirSync(dir); } catch (e) { } for (const n of names) { if (/^(lldb|gdb|clang)/.test(n)) continue; try { fs.symlinkSync(path.join(dir, n), path.join(BARE, n)); } catch (e) { } } }
const state = { bare: false, hang: false };
const envNow = () => Object.assign({}, process.env, { HOME, PATH: state.bare ? BARE : process.env.PATH });
const CAP = 40000;
const work = {}; let phone = { done: true, out: "", code: 0 }, phoneChild = null; const every = [];
/* the debugger's own jobs among everything the page starts (the page also reads the phone on its own) */
const started = { get length() { return every.filter((j) => /__MD_|\.meridian-debug|^pkg install/.test(j.script)).length; }, slice: (n) => every.filter((j) => /__MD_|\.meridian-debug/.test(j.script)).slice(n), every: (f) => every.filter((j) => /__MD_|\.meridian-debug/.test(j.script)).every(f), last: () => every.filter((j) => /__MD_|\.meridian-debug/.test(j.script)).slice(-1)[0] };
function tail(s) { return s.length <= CAP ? s : "[earlier output trimmed]\n" + s.slice(s.length - CAP); }
function startWork(id, script) {
  const rec = work[id] = { state: "running", text: "", code: 0, err: "", sb: "" };
  const c = cp.spawn("bash", ["-c", script], { cwd: HOME, env: envNow() });
  rec.child = c;
  const take = (d) => { rec.sb += d; if (rec.sb.length > CAP * 2) rec.sb = rec.sb.slice(rec.sb.length - CAP); rec.text = tail(rec.sb); };
  c.stdout.on("data", take); c.stderr.on("data", take);
  c.on("close", (code, sig) => { const n = code == null ? 143 : code; rec.sb += "\nexit " + n + "\n"; rec.text = tail(rec.sb); rec.code = n; rec.state = rec.cancelled ? "cancelled" : "done"; rec.child = null; });
}
function cancelWork(id) { const rec = work[id]; if (!rec || !rec.child) return; rec.cancelled = true; const pid = rec.child.pid; cp.spawnSync("bash", ["-c", "kill -TERM " + pid + " 2>/dev/null; pkill -TERM -P " + pid + " 2>/dev/null; true"]); }
const srv = http.createServer((q, res) => {
  let body = ""; q.on("data", (d) => body += d); q.on("end", () => {
    const a = JSON.parse(body || "{}"); let out = "";
    try {
      if (q.url === "/work/start") { every.push({ via: "core", script: a.script }); startWork(a.id, a.script); out = "ok"; }
      else if (q.url === "/work/get") { const r = work[a.id]; out = r ? JSON.stringify({ state: r.state, text: r.text, code: r.code, err: r.err }) : "null"; }
      else if (q.url === "/work/cancel") { cancelWork(a.id); out = "ok"; }
      else if (q.url === "/start") {
        every.push({ via: "phone", script: a.script });
        if (state.hang) { phone = { done: false, out: "", code: 0, hung: true }; phoneChild = null; res.writeHead(200, { "Access-Control-Allow-Origin": "*", "Content-Type": "text/plain" }); res.end("ok"); return; }
        phone = { done: false, out: "", code: 0 };
        phoneChild = cp.spawn("bash", ["-c", a.script], { cwd: HOME, env: envNow() });
        const mine = phone;
        phoneChild.stdout.on("data", (d) => mine.out += d); phoneChild.stderr.on("data", (d) => mine.out += d);
        phoneChild.on("close", (c) => { mine.done = true; mine.code = c == null ? 130 : c; mine.out += "\nexit " + mine.code; });
        out = "ok";
      }
      else if (q.url === "/status") out = JSON.stringify(phone);
      else if (q.url === "/cancel" && phone.hung) { phone.done = true; phone.code = 130; phone.out = "\nexit 130"; out = "ok"; }
      else if (q.url === "/cancel") { if (phoneChild) { try { cp.spawnSync("pkill", ["-TERM", "-P", String(phoneChild.pid)]); phoneChild.kill("SIGTERM"); } catch (e) { } } out = "ok"; }
    } catch (e) { out = String(e.message); }
    res.writeHead(200, { "Access-Control-Allow-Origin": "*", "Content-Type": "text/plain" }); res.end(out);
  });
});
const ps = () => cp.spawnSync("ps", ["-eo", "pid,stat,args"], { encoding: "utf8" }).stdout;
const leftovers = () => ps().split("\n").filter((l) => (l.indexOf(HOME) >= 0 || l.indexOf(WORK) >= 0 || /sleep 31337/.test(l)) && !/ps -eo/.test(l));
const folders = () => { try { return fs.readdirSync(BASE); } catch (e) { return []; } };

(async () => {
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const PORT = srv.address().port;
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files", "--disable-web-security"] }));
  const errs = [];
  async function openPage(coreOn) {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errs.push("pageerror: " + e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/net::ERR/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(([port, coreOn]) => {
      const call = function (u, o) { const x = new XMLHttpRequest(); x.open("POST", "http://127.0.0.1:" + port + u, false); x.send(JSON.stringify(o || {})); return x.responseText; };
      const o = window.__mf.over;
      o["MeridianPhone.startJob"] = function (s) { return call("/start", { script: s }); };
      o["MeridianPhone.jobStatus"] = function () { return call("/status"); };
      o["MeridianPhone.cancelJob"] = function () { return call("/cancel"); };
      window.__core = coreOn ? "1" : "0";
      window.MeridianWork = { available: function () { return window.__core; }, start: function (kind, id, json) { return call("/work/start", { id: id, script: JSON.parse(json).script }); }, cancel: function (id) { return call("/work/cancel", { id: id }); } };
      /* Core's job entries: the keyed port tlm.work.parallel, stored as {seq, at, from, data} */
      window.MeridianData = { available: function () { return "1"; }, get: function (ns, id) { if (ns !== "port.tlm.work.parallel") return ""; const r = call("/work/get", { id: id }); return r === "null" || !r ? "" : JSON.stringify({ seq: 1, at: Date.now(), from: "core", data: JSON.parse(r) }); }, put: function () { return "ok"; }, watch: function () { return "ok"; } };
      /* [25] every job the page starts, and every sheet whose Run was pressed */
      window.__jobs = []; window.__sheets = [];
      document.addEventListener("click", function (ev) { const t = ev.target && ev.target.closest ? ev.target.closest("#askrun") : null; if (t) { const box = document.getElementById("askcmd"); window.__sheets.push(box ? box.value : ""); } }, true);
      window.addEventListener("DOMContentLoaded", function () {
        const real = window.jobOpen;
        window.jobOpen = function (cmd, meta, opt) { window.__jobs.push({ cmd: String(cmd), sheets: window.__sheets.length }); return real(cmd, meta, opt); };
      });
    }, [PORT, coreOn]);
    await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"));
    await p.waitForTimeout(900);
    return p;
  }
  const W = (p, ms) => p.waitForTimeout(ms || 150);
  const status = (p) => p.evaluate(() => { const e = document.getElementById("dbgstatus"); return e ? e.textContent : ""; });
  const note = (p) => p.evaluate(() => { const e = document.getElementById("dbgnote"); return e ? e.textContent : ""; });
  const waitStatus = async (p, re, ms) => { const end = Date.now() + (ms || 25000); let s = ""; while (Date.now() < end) { s = await status(p); if (re.test(s)) { const busy = await p.evaluate(() => !!document.querySelector('#dbgroot [data-dbg="stop"]') && !document.querySelector('#dbgroot [data-dbg="stop"]').disabled && document.querySelector('#dbgroot [data-dbg="continue"]').disabled && /Paused|fault/.test(document.getElementById("dbgstatus").textContent)); if (!busy) return s; } await W(p, 120); } return s; };
  const sheetOpen = (p) => p.evaluate(() => { const s = document.getElementById("sheet"); return !!s && !s.hidden && !!document.getElementById("askrun"); });
  const sheetText = (p) => p.evaluate(() => { const s = document.getElementById("sheet"); const box = document.getElementById("askcmd"); return { cmd: box ? box.value : "", text: s ? s.textContent : "" }; });
  const sheetRun = async (p) => { for (let i = 0; i < 40 && !(await sheetOpen(p)); i++) await W(p, 100); await p.click("#askrun"); await W(p, 200); };
  const sheetBack = async (p) => { for (let i = 0; i < 40 && !(await sheetOpen(p)); i++) await W(p, 100); await p.click("#askback"); await W(p, 150); };
  const tapBtn = async (p, k) => { await p.click('#dbgroot [data-dbg="' + k + '"]'); await W(p, 150); };
  const lastToast = (p) => p.evaluate(() => { const t = document.getElementById("toast") || document.querySelector(".toast"); return t ? t.textContent : ""; });
  const goDebug = async (p) => { await p.evaluate(() => goNav({ view: "debug", more: "menu", openCmd: "", editing: false })); await W(p, 250); };
  const openFile = async (p, file, accept) => {
    await p.evaluate(() => { const t = document.querySelector('#dbgroot [data-dbg="tab"][data-i="-1"]'); if (t) t.click(); }); await W(p);
    await p.fill("#dbgpath", file); await tapBtn(p, "open");
    if (accept !== false) { await sheetRun(p); for (let i = 0; i < 60 && !(await p.$("#dbgsrc")); i++) await W(p, 100); }
  };
  const tapLine = async (p, n) => { await p.evaluate((n) => { const src = document.getElementById("dbgsrc"); const el = src.querySelector('.dbgln[data-n="' + n + '"]'); src.scrollTop = el.offsetTop; }, n); await p.click('#dbgsrc .dbgln[data-n="' + n + '"]'); await W(p); };
  const vars = (p) => p.evaluate(() => Array.from(document.querySelectorAll("#dbgroot .dbgrep .dgsec")).filter((s) => /^Variables/.test(s.querySelector("h3").textContent)).map((s) => Array.from(s.querySelectorAll(".dbgkv")).map((k) => k.querySelector("b").textContent + "=" + k.querySelector("span").textContent).join(" ")).join(""));
  const layout = (p) => p.evaluate(() => {
    const root = document.getElementById("dbgroot"), bad = [], doc = document.documentElement;
    /* 44 px as laid out (the size every Parallel button has); on screen at the app's 0.8 start size that is 35 px, above the project's 32 px floor */
    Array.from(root.querySelectorAll("button, input")).forEach((el) => { const r = el.getBoundingClientRect(); if (r.width && r.height && (el.offsetHeight < 44 || r.height < 32)) bad.push(el.textContent.slice(0, 20) + " " + el.offsetHeight + "/" + Math.round(r.height)); });
    const wide = Array.from(root.querySelectorAll("*")).filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.right > window.innerWidth + 1 && !el.closest(".dbgsrc") && !el.closest(".dbgout"); }).map((el) => el.className || el.tagName).slice(0, 4);
    const moving = Array.from(root.querySelectorAll("*")).filter((el) => { const c = getComputedStyle(el); return (c.animationName && c.animationName !== "none") || parseFloat(c.transitionDuration) > 0; }).length;
    return { small: bad, sideways: doc.scrollWidth > doc.clientWidth + 1 || document.body.scrollWidth > window.innerWidth + 1, wide: wide, moving: moving };
  });

  /* ================================================================ with Meridian Core */
  if (!has("python3")) { skip("the whole page flow", "python3 is not installed here"); }
  else {
    let p = await openPage(true);
    await p.evaluate(() => goNav({ view: "tools", more: "menu", openCmd: "" })); await W(p, 300);
    ok(await p.evaluate(() => !!document.querySelector('[data-go="debug"]')), "[29] the Tools page has a Debugger tile");
    await p.click('[data-go="debug"]'); await W(p, 300);
    ok(await p.evaluate(() => view === "debug" && document.getElementById("pagetitle").textContent === "Debugger" && !!document.querySelector(".winbackpill, #moreback, [data-winback]")), "[29] it opens the Debugger in Parallel's own window, with a labelled Back button");
    ok(/step line by line, in up to 2 sessions/.test(await p.evaluate(() => document.getElementById("dbgmode").textContent)), "[18] with Core the page says stepping is available, in up to 2 sessions");
    let lay = await layout(p);
    ok(!lay.sideways && lay.wide.length === 0 && lay.small.length === 0, "[27] start screen at 340 px: no sideways scroll, every button and field is 44 px tall as laid out (at least 32 px on screen at the start size)", JSON.stringify(lay));

    /* ---- [25] nothing runs before its sheet's Run */
    await openFile(p, path.join(WORK, "sample.py"), false);
    let sh = await sheetText(p);
    ok((await sheetOpen(p)) && /tail -n \+1/.test(sh.cmd) && /Nothing is changed and nothing is run/.test(sh.text) && started.length === 0, "[25] opening a file first shows the read-only command and its purpose; nothing has run", sh.text.slice(0, 200) + " jobs " + started.length);
    await sheetBack(p);
    ok(started.length === 0 && !(await p.$("#dbgsrc")), "[25] closing the sheet runs nothing");
    await p.evaluate(() => { const t = document.querySelector('#dbgroot [data-dbg="close"]'); if (t) t.click(); }); await W(p);
    await openFile(p, path.join(WORK, "sample.py"));
    ok(started.length === 1 && (await p.evaluate(() => document.querySelectorAll("#dbgsrc .dbgln").length)) === 6, "after Run the file's 6 lines are shown", String(started.length));
    ok(await p.evaluate(() => { const s = document.getElementById("dbgsrc"); return !s.isContentEditable && !s.querySelector("textarea, input, [contenteditable]") && getComputedStyle(s).userSelect === "none"; }), "[28] the source view is not editable and its text is not selected by a scroll or a long press");
    await tapLine(p, 2); await tapBtn(p, "bp");
    ok(await p.evaluate(() => document.querySelector('#dbgsrc .dbgln[data-n="2"]').classList.contains("bp")), "tapping a line and Breakpoint marks the line");
    await p.evaluate(() => { window.__before = window.__jobs.length; });
    await tapBtn(p, "start");
    sh = await sheetText(p);
    ok(/-u -m pdb/.test(sh.cmd) && /\.meridian-debug/.test(sh.cmd) && /Continue sends c/.test(sh.text) && /removed/.test(sh.text) && started.length === 1, "[25] Start debugging shows the whole session script, what each button will send and when the folder is removed; nothing has run", sh.text.slice(0, 300));
    await p.evaluate(() => { const box = document.getElementById("askcmd"); box.removeAttribute("readonly"); box.value = box.value + "\necho changed"; });
    await p.click("#askrun"); await W(p, 300);
    ok(started.length === 1 && /was changed, so nothing was run/.test(await lastToast(p)), "[25] a session script that was changed in the sheet is not run", await lastToast(p));
    await tapBtn(p, "start"); await sheetRun(p);
    let st = await waitStatus(p, /Paused at line 1/);
    ok(/Paused at line 1/.test(st), "the session starts and pauses at the first line", st + " | " + await note(p));
    ok(folders().length === 1 && (fs.statSync(path.join(BASE, folders()[0])).mode & 0o077) === 0, "[23] one private folder exists under Termux's home, closed to others", folders().join(","));
    await tapBtn(p, "continue"); st = await waitStatus(p, /Paused at line 2 in add\(\)/);
    ok(/Paused at line 2 in add\(\)/.test(st) && /a=2/.test(await vars(p)) && /b=3/.test(await vars(p)), "Continue stops at the breakpoint, with the variables a and b", st + " | " + await vars(p));
    ok(await p.evaluate(() => { const c = document.querySelector("#dbgsrc .dbgln.cur"); return !!c && c.getAttribute("data-n") === "2" && c.getAttribute("aria-current") === "true"; }), "the current line is marked in the source view");
    ok(await p.evaluate(() => Array.from(document.querySelectorAll("#dbgroot .dbgfr b")).map((x) => x.textContent).join(",").indexOf("add,(top level)") === 0), "the call stack shows add() and its caller");
    lay = await layout(p);
    ok(!lay.sideways && lay.wide.length === 0 && lay.small.length === 0, "[27] a paused session at 340 px: no sideways scroll, every button is 44 px tall as laid out (at least 32 px on screen at the start size)", JSON.stringify(lay));
    ok(lay.moving === 0, "[28] with motion off nothing in the Debugger animates or transitions", String(lay.moving));
    await tapBtn(p, "over"); st = await waitStatus(p, /Paused at line 3/);
    ok(/Paused at line 3/.test(st) && /c=5/.test(await vars(p)), "Step over moves to line 3 and shows c", st);
    /* ---- [17] evaluate goes through a sheet every time */
    const jobsBefore = started.length;
    await p.fill("#dbgexpr", "a + b * 10"); await tapBtn(p, "eval");
    sh = await sheetText(p);
    ok(sh.cmd === "p a + b * 10" && /changes the program/.test(sh.text) && started.length === jobsBefore, "[17] Evaluate shows the debugger command and its warning first; nothing has run", sh.cmd);
    await sheetRun(p);
    for (let i = 0; i < 50 && !/32/.test(await p.evaluate(() => document.querySelector("#dbgroot .dbgrep").textContent)); i++) await W(p, 100);
    ok(await p.evaluate(() => Array.from(document.querySelectorAll("#dbgroot .dbgkv")).some((k) => k.querySelector("b").textContent === "a + b * 10" && k.querySelector("span").textContent === "32")), "[17] after Run the value 32 is shown");

    /* ---- [18] two sessions, a third refused */
    await openFile(p, path.join(WORK, has("node") ? "sample.js" : "side.py"));
    await tapBtn(p, "start"); await sheetRun(p);
    st = await waitStatus(p, /Paused at line/);
    ok(/Paused at line/.test(st) && folders().length === 2, "[18] a second session runs beside the first", st + " " + folders().length);
    ok(await p.evaluate(() => document.querySelectorAll('#dbgroot .dbgtabs [data-dbg="tab"]').length === 3), "[18] each session has its own tab");
    await openFile(p, path.join(WORK, "side.py"));
    const n3 = started.length;
    await tapBtn(p, "start"); await W(p, 300);
    ok(/Two debug sessions are already running/.test(await lastToast(p)) && started.length === n3 && !(await sheetOpen(p)), "[18] a third session is refused, with the limit explained, and nothing runs", await lastToast(p));
    await p.click('#dbgroot [data-dbg="tab"][data-i="0"]'); await W(p, 200);
    ok(/Paused at line 3/.test(await status(p)) && /c=5/.test(await vars(p)), "[18] the first session kept its own state");
    /* the Console is not blocked by debug sessions, and they do not count against its limit */
    ok(await p.evaluate(() => !busy && JOBS.filter((j) => j.kind === "debug").length === 2 && JOBS.filter((j) => j.kind === "console").length === 0), "[18] debug sessions are their own kind of job: the Console is not busy and its limit of 4 is untouched");

    /* ---- [20] the app goes to the background and comes back */
    await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
    await W(p, 1500);
    await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
    await W(p, 300);
    ok(/Paused at line 3/.test(await status(p)) && folders().length === 2, "[20] after the app was in the background the sessions are still there");
    /* ---- [20] Core stops answering */
    await p.evaluate(() => { window.__core = "0"; }); await W(p, 1300);
    ok(/Meridian Core is not answering/.test(await note(p)), "[20] when Core stops answering the page says so", await note(p));
    await tapBtn(p, "out"); st = await waitStatus(p, /Paused at line 3/, 20000); await W(p, 400);
    ok(/about to return/.test(await note(p)) && started.last().via === "phone", "[20] a step still works, sent through Parallel's own link to Termux", st + " | " + await note(p) + " via " + started.last().via);
    await p.evaluate(() => { window.__core = "1"; }); await W(p, 1300);
    ok(!/not answering/.test(await note(p)), "[20] the notice goes away when Core is back");

    /* ---- Stop one session */
    const dirA = folders().slice();
    await tapBtn(p, "stop");
    for (let i = 0; i < 80 && folders().length > 1; i++) await W(p, 100);
    st = await waitStatus(p, /Stopped/);
    ok(/Stopped/.test(st) && folders().length === 1 && /folder is removed/.test(await note(p)), "[23] Stop ends that session and removes its folder; the other session is untouched", st + " " + folders().join(","));
    ok(await p.evaluate(() => !!document.querySelector('#dbgroot [data-dbg="again"]') && !document.querySelector('#dbgroot [data-dbg="continue"]')), "after Stop the step buttons are gone and Debug again is offered");

    /* ---- [23] leaving the Debugger ends the sessions */
    await p.evaluate(() => goNav({ view: "console", more: "menu", openCmd: "" }));
    for (let i = 0; i < 100 && (folders().length > 0 || leftovers().length > 0); i++) await W(p, 100);
    ok(folders().length === 0 && leftovers().length === 0, "[23][24] leaving the Debugger ends its sessions: no folder and no process is left", folders().join(",") + " " + leftovers().join(" ; "));
    ok(/left the Debugger/.test(await lastToast(p)), "[23] and the user is told", await lastToast(p));

    /* ---- [21] signal 9 */
    await goDebug(p);
    await p.click('#dbgroot [data-dbg="tab"][data-i="0"]'); await W(p);
    await tapBtn(p, "again"); await tapBtn(p, "start"); await sheetRun(p);
    await waitStatus(p, /Paused at line 1/);
    let pid = +fs.readFileSync(path.join(BASE, folders()[0], "pid"), "utf8");
    process.kill(pid, "SIGKILL");
    st = await waitStatus(p, /Android stopped the session/, 15000);
    ok(st === "Android stopped the session" && /background-process limit/.test(await note(p)) && !/crash/i.test((await note(p)).replace("not a crash of your program", "")), "[21] signal 9 is shown as \"Android stopped the session\", with Android's background-process limit as the reason", st + " | " + await note(p));
    for (let i = 0; i < 50 && folders().length; i++) await W(p, 100);
    ok(folders().length === 0, "[24] and the folder is removed");

    /* ---- [20] Termux is killed: every process of the job dies at once */
    await tapBtn(p, "again"); await tapBtn(p, "start"); await sheetRun(p);
    await waitStatus(p, /Paused at line 1/);
    pid = +fs.readFileSync(path.join(BASE, folders()[0], "pid"), "utf8");
    for (const id of Object.keys(work)) if (work[id].child) { try { process.kill(work[id].child.pid, "SIGKILL"); } catch (e) { } }
    process.kill(pid, "SIGKILL");
    st = await waitStatus(p, /Android stopped the session/, 15000);
    ok(st === "Android stopped the session", "[20] when Termux is killed the page shows that Android stopped the session, not a crash", st);
    await tapBtn(p, "again");
    for (let i = 0; i < 100 && /Android stopped the session/.test(await status(p)); i++) await W(p, 100);   /* "again" has cleared the stopped session (slow runners) */
    /* fix B (parallel CI lane): let every job of the killed Termux end in the test's fake before the next start */
    for (let i = 0; i < 100 && Object.keys(work).some(id => work[id].state === "running" && work[id].child && work[id].child.exitCode === null && work[id].child.signalCode === null); i++) await W(p, 100);
    await W(p, 1500);
    await tapBtn(p, "start"); await sheetRun(p);
    st = await waitStatus(p, /Paused at line 1/);
    ok(/Paused at line 1/.test(st) && folders().length === 1, "[23] the next session removes the folder the killed one left behind", st + " " + folders().join(",") + " | note: " + (await note(p)).slice(0, 200) + " | jobs: " + Object.keys(work).map(id => id + ":" + work[id].state + (work[id].cancelled ? "(cancelled)" : "")).join(",") + " | last job text: " + (Object.values(work).slice(-1)[0] || {}).text.slice(-300));

    /* ---- [23] Parallel is closed with a session running and opened again */
    const liveId = folders()[0]; if (!liveId) throw new Error("[23] no live session to continue with (see above)"); pid = +fs.readFileSync(path.join(BASE, liveId, "pid"), "utf8");
    const all = await p.evaluate(() => ({ jobs: window.__jobs, sheets: window.__sheets }));
    await p.reload(); await p.waitForTimeout(2600);
    for (let i = 0; i < 60 && folders().length; i++) await W(p, 100);
    let gone = true; try { process.kill(pid, 0); } catch (e) { gone = false; }
    ok(folders().length === 0 && !gone && leftovers().length === 0, "[23] opening Parallel again ends the session that was left running: no duplicate process, no stale pipe", folders().join(",") + leftovers().join(";"));

    /* ---- [25] every debugger job had its sheet */
    const sessionScripts = all.sheets.filter((s) => /__MD_READY__/.test(s));
    const idOf = (s) => (/\.meridian-debug\/([a-z0-9]+)"/.exec(s) || [])[1] || "";
    const okIds = sessionScripts.map(idOf);
    const dbgJobs = all.jobs.filter((j) => /__MD|meridian-debug/.test(j.cmd));
    const bad = dbgJobs.filter((j) => { const shown = all.sheets.slice(0, j.sheets); return !(shown.indexOf(j.cmd) >= 0 || okIds.indexOf(idOf(j.cmd)) >= 0 && shown.some((s) => /__MD_READY__/.test(s) && idOf(s) === idOf(j.cmd))); });
    ok(dbgJobs.length > 10 && bad.length === 0, "[25] of " + dbgJobs.length + " debugger jobs that reached jobOpen, every one was either shown in a sheet whose Run was pressed, or belongs to a session whose sheet was accepted before it", bad.map((j) => j.cmd.slice(0, 120)).join(" || "));
    ok(started.every((j) => !/hunter2/.test(j.script)), "[26] no script carries a value from the user's program");

    /* ---- [6][9][10] a fault, a flood and odd output on the page */
    await goDebug(p);
    await openFile(p, path.join(WORK, "boom.py"));
    await tapBtn(p, "start"); await sheetRun(p); await waitStatus(p, /Paused at line 1/);
    await tapBtn(p, "continue"); st = await waitStatus(p, /fault/);
    ok(/Stopped at a fault, line 3 in half\(\)/.test(st) && /ZeroDivisionError/.test(await note(p)) && /d=0/.test(await vars(p)), "[6] an uncaught exception is shown at its line with the variables there", st + " | " + await note(p));
    await tapBtn(p, "stop"); await waitStatus(p, /Stopped|fault/); await W(p, 800);
    await openFile(p, path.join(WORK, "flood.py"));
    await tapLine(p, 8); await tapBtn(p, "bp");
    await tapBtn(p, "start"); await sheetRun(p); await waitStatus(p, /Paused at line 1/);
    const t0 = Date.now(); await tapBtn(p, "continue"); st = await waitStatus(p, /Paused at line 8/, 40000);
    const outInfo = await p.evaluate(() => { const o = document.getElementById("dbgout"); const t1 = performance.now(); document.getElementById("dbgroot").getBoundingClientRect(); return { lines: o ? o.textContent.split("\n").length : 0, chars: o ? o.textContent.length : 0, box: o ? o.scrollHeight > o.clientHeight : false, ms: performance.now() - t1 }; });
    ok(/Paused at line 8/.test(st) && outInfo.lines <= 402 && outInfo.chars < 70000 && /marker=42/.test(await vars(p)), "[9] after 100 000 lines of output the page shows the stop, at most 400 lines of output and the variables (" + (Date.now() - t0) + " ms)", st + JSON.stringify(outInfo));
    lay = await layout(p);
    ok(!lay.sideways && outInfo.box, "[9][27] long output scrolls inside its own box; the page does not scroll sideways");
    await tapBtn(p, "stop"); await W(p, 1200);
    await openFile(p, path.join(WORK, "wide.py"));
    lay = await layout(p);
    ok(!lay.sideways && lay.wide.length === 0 && (await p.evaluate(() => { const s = document.getElementById("dbgsrc"); return s.scrollWidth > s.clientWidth; })), "[27] a 400-character source line scrolls inside the source box; the page does not scroll sideways", JSON.stringify(lay));
    await p.evaluate(() => goNav({ view: "home", more: "menu", openCmd: "" }));
    for (let i = 0; i < 80 && (folders().length || leftovers().length); i++) await W(p, 100);

    /* ---- hand-over from Diagnose */
    const took = await p.evaluate((f) => window.MeridianDebug.open({ file: f, line: 3, lang: "python" }), path.join(WORK, "sample.py"));
    await W(p, 300);
    sh = await sheetText(p);
    ok(took === true && (await p.evaluate(() => view === "debug")) && (await sheetOpen(p)) && /tail -n \+1/.test(sh.cmd), "MeridianDebug.open({file, line, lang}) opens the Debugger on the file and asks before reading it");
    await sheetRun(p); for (let i = 0; i < 50 && !(await p.$("#dbgsrc")); i++) await W(p, 100);
    ok(await p.evaluate(() => { const l = document.querySelector('#dbgsrc .dbgln[data-n="3"]'); return !!l && l.classList.contains("bp") && l.classList.contains("sel"); }), "the line it was given is already a breakpoint");

    /* ---- [4] a missing tool */
    if (has("clang") && (has("lldb") || has("gdb"))) {
      state.bare = true;
      for (let i = 0; i < 3; i++) { await p.evaluate(() => { const t = document.querySelector('#dbgroot [data-dbg="tab"][data-i="0"]'); if (t) t.click(); }); await W(p); await p.evaluate(() => { const t = document.querySelector('#dbgroot [data-dbg="close"]'); if (t) t.click(); }); await W(p); }
      await openFile(p, path.join(WORK, "sample.c"));
      const nb = started.length;
      await tapBtn(p, "start"); await sheetRun(p);
      st = await waitStatus(p, /Did not start/, 15000);
      ok(/Did not start/.test(st) && /lldb and clang are not installed in Termux\. Nothing was started\./.test(await note(p)) && folders().length === 0, "[4] with the C tools missing the session does not start half-way, and says which tools are missing", st + " | " + await note(p));
      ok(await p.evaluate(() => { const i = document.querySelector('#dbgroot [data-dbg="install"]'); return !!i && i.getAttribute("data-cmd") === "pkg install -y lldb clang"; }), "[4] the page offers pkg install -y lldb clang");
      const n1 = started.length;
      await tapBtn(p, "install");
      sh = await sheetText(p);
      ok(sh.cmd === "pkg install -y lldb clang" && started.length === n1, "[4] the install is shown in a sheet first and has not run", sh.cmd);
      await sheetBack(p);
      state.bare = false;
    } else skip("[4] missing C tools on the page", "clang with lldb or gdb is not installed here");
    await p.context().close();
  }

  /* ================================================================ without Meridian Core */
  if (has("python3")) {
    const p = await openPage(false);
    const n0 = started.length;
    await goDebug(p);
    ok(/Without Meridian Core only one command runs at a time/.test(await p.evaluate(() => document.getElementById("dbgmode").textContent)) && /Stepping line by line needs Meridian Core/.test(await p.evaluate(() => document.getElementById("dbgmode").textContent)), "[19] without Core the page explains why stepping is not offered");
    await openFile(p, path.join(WORK, "sample.py"));
    ok(await p.evaluate(() => !document.querySelector('#dbgroot [data-dbg="start"]') && !!document.querySelector('#dbgroot [data-dbg="once"]') && document.querySelector('#dbgroot [data-dbg="once"]').disabled && !!document.getElementById("dbgnocore")), "[19] there is no Start debugging: one Run to a line, off until a line is chosen");
    await tapLine(p, 2);
    const n1 = started.length;
    await tapBtn(p, "once");
    let sh = await sheetText(p);
    ok(/-u -m pdb/.test(sh.cmd) && /once under pdb until line 2/.test(sh.text) && started.length === n1, "[19][25] Run to line 2 shows the whole one-pass script and its purpose first", sh.text.slice(0, 200));
    await sheetBack(p);
    await tapBtn(p, "once"); await sheetRun(p);
    let st = await waitStatus(p, /Paused at line 2/, 30000);
    ok(/Paused at line 2 in add\(\)/.test(st) && /a=2/.test(await vars(p)) && /stepping needs Meridian Core/.test(await note(p)), "[19] the run stops at line 2 and shows the variables; the note says stepping needs Core", st + " | " + await note(p));
    ok(await p.evaluate(() => !document.querySelector('#dbgroot [data-dbg="continue"]') && !document.querySelector('#dbgroot [data-dbg="over"]') && !document.querySelector('#dbgroot [data-dbg="eval"]') && !!document.querySelector('#dbgroot [data-dbg="again"]')), "[19] no step, continue or evaluate button is offered after the one pass");
    ok(folders().length === 0 && leftovers().length === 0 && started.slice(n0).every((j) => j.via === "phone"), "[19][24] the one pass ran through Parallel's own single slot and left no folder and no process", folders().join(",") + leftovers().join(";"));
    const lay = await layout(p);
    ok(!lay.sideways && lay.small.length === 0, "[27] the one-pass result at 340 px: no sideways scroll, buttons 44 px as laid out", JSON.stringify(lay));
    if (has("clang") && (has("lldb") || has("gdb"))) {
      await openFile(p, path.join(WORK, "sample.c"));
      await tapLine(p, 3); await tapBtn(p, "once");
      sh = await sheetText(p);
      ok(/__MD_TOOL__:probe:lldb/.test(sh.cmd) && /Nothing is changed and nothing is installed/.test(sh.text), "[19][3] a C file first asks to check which debugger is installed", sh.text.slice(0, 160));
      await sheetRun(p);
      for (let i = 0; i < 60 && !(await sheetOpen(p)); i++) await W(p, 100);
      sh = await sheetText(p);
      ok(/-g -O0/.test(sh.cmd) && /Builds sample\.c with debug information/.test(sh.text), "[3] then the one-pass sheet shows the -g -O0 build before it runs", sh.text.slice(0, 160));
      await sheetRun(p);
      st = await waitStatus(p, /Paused at line 3/, 40000);
      ok(/Paused at line 3 in add\(\)/.test(st) && /a=2/.test(await vars(p)), "[19] the C program runs to line 3 and shows its variables", st + " | " + await note(p));
    }
    /* [12] a program that reads input is refused up front */
    fs.writeFileSync(path.join(WORK, "asks.py"), "name = input('who? ')\nprint('hello', name)\n");
    await openFile(p, path.join(WORK, "asks.py"));
    await tapLine(p, 2);
    const n2 = started.length;
    await tapBtn(p, "once"); await W(p, 300);
    ok(/reads from the keyboard/.test(await note(p)) && !(await sheetOpen(p)) && started.length === n2, "[12] a Python program that reads input is refused before anything runs, with the reason", await note(p));
    /* a job that Termux never answers: the page gives up, says so, and frees Parallel's one slot for the next command */
    state.hang = true;
    await openFile(p, path.join(WORK, "side.py"), false); await sheetRun(p);
    let msg = "";
    for (let i = 0; i < 400 && !/took too long/.test(msg); i++) { await W(p, 100); msg = await p.evaluate(() => document.getElementById("dbgroot").textContent); }
    state.hang = false;
    ok(/Reading the file took too long/.test(msg), "a read that Termux never answers ends with a plain message after 30 seconds");
    for (let i = 0; i < 300 && (await p.evaluate(() => JOBS.length)) > 0; i++) await W(p, 100);
    ok((await p.evaluate(() => JOBS.length)) === 0, "and Parallel's single job slot is free again afterwards");
    await p.context().close();
  }

  ok(errs.length === 0, "no page errors", errs.slice(0, 3).join(" ; "));
  await b.close(); srv.close();
  cp.spawnSync("bash", ["-c", "pkill -f " + JSON.stringify(HOME) + "; pkill -f 'sleep 31337'; true"]);
  for (const d of [HOME, WORK, BARE]) fs.rmSync(d, { recursive: true, force: true });
  console.log("\ndebugflow: " + (fails ? fails + " failed" : "all ok") + (skipped.length ? ", " + skipped.length + " skipped (" + skipped.join("; ") + ")" : ""));
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
