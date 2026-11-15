/* Debugger engine test: meridian-debug.js against the real tools, no browser.
   Each tool that is installed here is driven through a real session; a tool that is missing is
   reported as skipped, never as passed. */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path");
const { spawn, spawnSync } = require("child_process");

require(path.join(__dirname, "..", "apps", "parallel", "web", "meridian-debug.js"));
const D = globalThis.MeridianDebug;

const FIX = path.join(__dirname, "debug");
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "mdbg-home-"));
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "mdbg-work-"));
for (const f of fs.readdirSync(FIX)) fs.copyFileSync(path.join(FIX, f), path.join(WORK, f));
const ENV = Object.assign({}, process.env, { HOME });
const BASE = path.join(HOME, D.HOME_DIR);

let pass = 0, fail = 0, skip = 0;
function ok(cond, name, extra) {
  if (cond) { pass++; console.log("  ok   " + name); }
  else { fail++; console.log("  FAIL " + name + (extra ? "\n       " + extra : "")); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const has = (bin) => spawnSync("sh", ["-c", "command -v " + bin], { env: ENV }).status === 0;
const sh = (script) => spawnSync("sh", ["-c", script], { env: ENV, encoding: "utf8" });
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return false; } };

class Live {
  constructor(s, opt) {
    this.s = s; this.raw = ""; this.done = false;
    this.job = spawn("sh", ["-c", D.startScript(s, opt)], { env: ENV });
    const take = (b) => { this.raw += b; D.feed(s, String(b)); };
    this.job.stdout.on("data", take); this.job.stderr.on("data", take);
    this.job.on("close", () => { D.feed(s, "\n"); this.done = true; });
  }
  async until(pred, ms) {
    const end = Date.now() + (ms || 20000);
    while (Date.now() < end) { if (pred(this.s.view, this)) return true; await sleep(50); }
    return false;
  }
  async act(kind, arg, pred, ms) {
    const a = D.action(this.s, kind, arg);
    if (a.error) throw new Error(a.error);
    const r = sh(D.sendScript(this.s.id, a.lines));
    if (!/__MD_SENT__/.test(r.stdout)) throw new Error("send failed: " + r.stdout + r.stderr);
    return await this.until((v) => {
      const d = D.due(this.s);
      if (d) sh(D.sendScript(this.s.id, d));
      return !(a.n in this.s.pending) && (!pred || pred(v));
    }, ms);
  }
  pid() { try { return +fs.readFileSync(path.join(BASE, this.s.id, "pid"), "utf8"); } catch (e) { return 0; } }
}

function session(id, file, tool, slot) {
  const full = path.join(WORK, file);
  return D.createSession({ id, file: full, tool, slot, source: fs.readFileSync(full, "utf8") });
}
const names = (v) => v.locals.map((l) => l.name + "=" + l.value).join(" ");
const base = (p) => path.basename(String(p || ""));

function unit() {
  console.log("engine, no tools");
  ok(D.LIMIT === 2, "session limit is 2");
  ok(D.langOf("/a/b.py") === "python" && D.langOf("x.mjs") === "javascript" && D.langOf("x.cpp") === "cpp" && D.langOf("x.txt") === null, "language from file name");
  ok(D.createSession({ id: "a1", file: "/x/y z.py" }).file === "/x/y z.py", "a path with a space is accepted");
  ok(!!D.createSession({ id: "a1", file: "/x/a';rm -rf ~;'.py" }).error, "a path with quotes is refused");
  ok(!!D.createSession({ id: "a1", file: "/x/a\nq.py" }).error, "a path with a newline is refused");
  ok(!!D.createSession({ id: "a1", file: "rel.py" }).error, "a relative path is refused");
  ok(!!D.createSession({ id: "../x", file: "/x/a.py" }).error, "a bad session id is refused");
  ok(!!D.createSession({ id: "a1", file: "/x/a.kt" }).error, "an unsupported language is refused");
  ok(!!D.createSession({ id: "a1", file: "/x/a.py", tool: "gdb" }).error, "a debugger for the wrong language is refused");
  const s = D.createSession({ id: "a1", file: "/x/a.py" });
  ok(!!D.action(s, "break", { line: "3; import os" }).error, "a breakpoint line that is not a number is refused");
  ok(D.action(s, "eval", "a\nq").lines.join("\n").indexOf("p a q") >= 0, "an expression is forced onto one line");
  ok(D.sendScript("a1", ["it's"]).indexOf("'it'\\''s'") >= 0, "pipe lines are shell-quoted");
  ok(D.sendScript("bad id", ["x"]) === null, "no send script for a bad id");
  let p = D.parseProbe("c", "__MD_TOOL__:lldb:\n__MD_TOOL__:gdb:\n__MD_TOOL__:clang:\n");
  ok(!p.ok && p.install === "pkg install -y lldb clang", "missing tools name their packages", JSON.stringify(p));
  p = D.parseProbe("c", "__MD_TOOL__:lldb:\n__MD_TOOL__:gdb:/usr/bin/gdb\n__MD_TOOL__:clang:/usr/bin/clang\n");
  ok(p.ok && p.tool === "gdb", "gdb is used only when lldb is missing");
  p = D.parseProbe("python", "");
  ok(!p.ok && p.unknown && !p.install, "an unfinished tool check is not reported as missing tools");
  ok(D.jsNames("function add(a, b) {\n  const c = a + b;\n", 2).join(",") === "c,a,b", "JavaScript names near a line");
  const k = D.createSession({ id: "k1", file: "/x/a.py" });
  D.feed(k, "__MD_READY__\n__MD_EXIT__:137\n");
  ok(k.view.status === "killed" && k.view.note === "Android stopped the session", "exit status 137 reads as Android stopping the session");
  const j = D.createSession({ id: "j1", file: "/x/a.py" });
  ok(D.jobLost(j) && j.view.note === "Android stopped the session", "a job that vanishes reads as Android stopping the session");
  ok(D.open({ file: "/x/a.py", line: 3 }) === false, "open() says no when the page is not there");
  let got = null; D.onOpen((r) => { got = r; });
  ok(D.open({ file: "/x/a.py", line: "7" }) === true && got.line === 7 && got.lang === "python", "open() hands file, line and language to the page");
  D.onOpen(null);
}

async function live(tool, bin, file, bpLine, nextLine, slot) {
  console.log(tool + ", live session");
  if (!has(bin)) { skip++; console.log("  SKIP " + bin + " is not installed here"); return; }
  const s = session(tool + "a", file, tool, slot || 0);
  const L = new Live(s);
  ok(await L.until(() => L.s.ready), "session starts and the debugger is ready for input");
  const folder = path.join(BASE, s.id);
  ok((fs.statSync(folder).mode & 0o077) === 0, "private folder is closed to other users");
  ok(fs.statSync(path.join(folder, "in")).isFIFO(), "pipe exists in the private folder");

  await L.act("start", { breakpoints: [{ line: bpLine }] }, (v) => v.status === "paused");
  ok(s.view.status === "paused" && s.view.line >= 1, "paused at the program's entry", JSON.stringify(s.view).slice(0, 300));
  await L.act("continue", null, (v) => v.status === "paused" && v.line === bpLine);
  ok(s.view.line === bpLine && base(s.view.file) === file && s.view.func === "add", "runs to the breakpoint in add()", JSON.stringify([s.view.file, s.view.line, s.view.func, s.view.note]));
  ok(/\ba=2\b/.test(names(s.view)) && /\bb=3\b/.test(names(s.view)), "local variables a and b", names(s.view));
  ok(s.view.stack.length >= 2 && s.view.stack[0].func === "add" && s.view.stack[1].line >= 5, "call stack: add() called from the top", JSON.stringify(s.view.stack));
  await L.act("over", null, (v) => v.line === nextLine);
  ok(s.view.line === nextLine, "step over moves one line");
  ok(/\bc=5\b/.test(names(s.view)), "local variable c after the step", names(s.view));
  await L.act("eval", "a + b * 10");
  ok(s.view.evals.length === 1 && /^32$/.test(s.view.evals[0].value), "evaluate a + b * 10", JSON.stringify(s.view.evals));
  await L.act("clear", { line: bpLine });
  ok(s.breakpoints.length === 0, "breakpoint cleared");
  await L.act("out", null, (v) => v.status === "paused" && (tool === "pdb" ? /about to return/.test(v.note) : v.func !== "add"));
  if (tool === "pdb") {
    ok(/about to return/.test(s.view.note), "step out stops at the function's return and says so (pdb's own behaviour)", s.view.note);
    await L.act("over", null, (v) => v.func !== "add");
  }
  ok(s.view.func !== "add" && s.view.status === "paused", "step out returns to the caller", JSON.stringify([s.view.func, s.view.line, s.view.status]));
  await L.act("continue", null, (v) => v.status === "finished");
  ok(s.view.status === "finished", "continue runs to the end", JSON.stringify([s.view.status, s.view.note, s.pending, L.raw.slice(-500)]));
  ok(/result 5/.test(s.view.output), "the program's own output is kept", JSON.stringify(s.view.output.slice(-200)));

  const pid = L.pid();
  const r = sh(D.stopScript(s));
  ok(/__MD_STOPPED__/.test(r.stdout), "stop script runs");
  await L.until(() => L.done, 8000);
  ok(L.done && !alive(pid), "debugger process is gone after Stop");
  ok(!fs.existsSync(folder), "private folder is removed after Stop");
}

async function intoStep(tool, bin, file) {
  if (!has(bin)) return;
  const s = session(tool + "i", file, tool);
  const L = new Live(s);
  await L.until(() => L.s.ready);
  const callLine = tool === "pdb" || tool === "node" ? 5 : 7;
  await L.act("start", { breakpoints: [{ line: callLine }] }, (v) => v.status === "paused");
  if (s.view.line !== callLine) await L.act("continue", null, (v) => v.line === callLine);
  await L.act("into", null, (v) => v.func === "add");
  ok(s.view.func === "add", tool + ": step into enters add()", JSON.stringify([s.view.func, s.view.line]));
  sh(D.stopScript(s)); await L.until(() => L.done, 8000);
  ok(s.view.status === "stopped", tool + ": a session the user stopped reads as stopped", s.view.status + " " + s.view.note);
}

async function snapshot(tool, bin, file, line) {
  if (!has(bin)) return;
  const s = session(tool + "s", file, tool);
  const r = sh(D.snapshotScript(s, line, { secs: 30 }));
  D.feed(s, r.stdout + r.stderr + "\n");
  ok(s.view.status === "paused" && s.view.line === line && s.view.func === "add", tool + ": one pass stops at the breakpoint", JSON.stringify([s.view.status, s.view.line, s.view.func, s.view.note]) + r.stdout.slice(-400));
  ok(/\ba=2\b/.test(names(s.view)) && s.view.stack.length >= 2, tool + ": one pass shows local variables and the stack", names(s.view));
  ok(!fs.existsSync(path.join(BASE, s.id)), tool + ": one pass leaves no folder");
}

async function edges() {
  console.log("edges");
  if (has("python3")) {
    let s = session("pye", "boom.py", "pdb"), L = new Live(s);
    await L.until(() => L.s.ready);
    await L.act("start", {}, (v) => v.status === "paused");
    await L.act("continue", null, (v) => v.status === "exception");
    ok(s.view.status === "exception" && /ZeroDivisionError/.test(s.view.note), "Python exception is reported as the program's exception", s.view.status + " " + s.view.note);
    ok(/before/.test(s.view.output), "output before the exception is kept");
    sh(D.stopScript(s)); await L.until(() => L.done, 8000);

    s = session("pyk", "sample.py", "pdb"); L = new Live(s);
    await L.until(() => L.s.ready);
    await L.act("start", {}, (v) => v.status === "paused");
    const pid = L.pid(); process.kill(pid, "SIGKILL");
    await L.until(() => L.done, 8000);
    ok(s.view.status === "killed" && s.view.note === "Android stopped the session", "signal 9 on the debugger reads as Android stopping the session", s.view.status + " " + s.view.note);
    ok(!fs.existsSync(path.join(BASE, s.id)), "folder is removed after a kill");

    s = session("pyi", "sample.py", "pdb"); L = new Live(s, { idleSecs: 2 });
    await L.until(() => L.s.ready);
    await L.until(() => L.done, 12000);
    ok(s.view.status === "stopped" && /idle/.test(s.view.note), "an idle session stops itself", s.view.status + " " + s.view.note);
    ok(!fs.existsSync(path.join(BASE, s.id)), "folder is removed after the idle timeout");

    const gone = sh(D.sendScript("pyi", ["n"]));
    ok(/__MD_GONE__/.test(gone.stdout) && gone.status === 3, "sending to a session that is gone says so and does not hang");

    const a = session("pya", "sample.py", "pdb"), b = session("pyb", "sample.py", "pdb");
    const LA = new Live(a), LB = new Live(b);
    await LA.until(() => a.ready); await LB.until(() => b.ready);
    await LA.act("start", { breakpoints: [{ line: 2 }] }, (v) => v.status === "paused");
    await LB.act("start", {}, (v) => v.status === "paused");
    await LA.act("continue", null, (v) => v.line === 2);
    ok(a.view.line === 2 && b.view.line === 1, "two sessions keep separate state", a.view.line + " " + b.view.line);
    const pa = LA.pid(), pb = LB.pid();
    fs.mkdirSync(path.join(BASE, "dead1")); fs.writeFileSync(path.join(BASE, "dead1", "pid"), "999999\n");
    let sw = sh(D.sweepScript(true));
    ok(/__MD_SWEPT__:1/.test(sw.stdout) && alive(pa) && alive(pb), "sweep of dead folders leaves running sessions alone", sw.stdout);
    sw = sh(D.sweepScript(false));
    await LA.until(() => LA.done && LB.done, 10000);
    ok(/__MD_SWEPT__:2/.test(sw.stdout) && !alive(pa) && !alive(pb) && !fs.existsSync(BASE), "leaving the page ends every session and removes every folder", sw.stdout + sw.stderr);
  }
  if (has("node")) {
    const a = session("nja", "sample.js", "node", 0), b = session("njb", "sample.js", "node", 1);
    const LA = new Live(a), LB = new Live(b);
    await LA.until(() => a.ready); await LB.until(() => b.ready);
    await LA.act("start", {}, (v) => v.status === "paused"); await LB.act("start", {}, (v) => v.status === "paused");
    ok(a.view.status === "paused" && b.view.status === "paused", "two JavaScript sessions run side by side on separate ports", a.view.status + "/" + a.view.note + " " + b.view.status + "/" + b.view.note);
    const kids = spawnSync("pgrep", ["-P", String(LA.pid())], { encoding: "utf8" }).stdout.trim().split(/\s+/).filter(Boolean).map(Number);
    sh(D.stopScript(a)); sh(D.stopScript(b));
    await LA.until(() => LA.done && LB.done, 10000);
    await sleep(300);
    ok(kids.length > 0 && kids.every((k) => !alive(k)), "node inspect's child process is gone after Stop", JSON.stringify(kids));
  }
  if (has("clang") && (has("lldb") || has("gdb"))) {
    const tool = has("lldb") ? "lldb" : "gdb";
    const s = session("cbad", "broken.c", tool), L = new Live(s);
    await L.until(() => L.done, 15000);
    ok(s.view.status === "failed" && /build failed/i.test(s.view.note), "a build error is reported as a failed build", s.view.status + " " + s.view.note);
    ok(!fs.existsSync(path.join(BASE, s.id)), "folder is removed after a failed build");
  }
}

(async () => {
  unit();
  await live("pdb", "python3", "sample.py", 2, 3);
  await live("node", "node", "sample.js", 2, 3);
  if (has("clang")) {
    await live("lldb", "lldb", "sample.c", 3, 4);
    await live("gdb", "gdb", "sample.c", 3, 4);
  } else { skip += 2; console.log("  SKIP clang is not installed here: lldb and gdb sessions not run"); }
  console.log("step into, and Stop");
  await intoStep("pdb", "python3", "sample.py"); await intoStep("node", "node", "sample.js");
  if (has("clang")) { await intoStep("lldb", "lldb", "sample.c"); await intoStep("gdb", "gdb", "sample.c"); }
  console.log("one pass without Core");
  await snapshot("pdb", "python3", "sample.py", 2); await snapshot("node", "node", "sample.js", 2);
  if (has("clang")) { await snapshot("lldb", "lldb", "sample.c", 3); await snapshot("gdb", "gdb", "sample.c", 3); }
  await edges();
  const left = spawnSync("pgrep", ["-af", WORK], { encoding: "utf8" }).stdout.trim();
  ok(left === "", "no process from any test session is left running", left);
  ok(!fs.existsSync(BASE) || fs.readdirSync(BASE).length === 0, "no session folder is left behind");
  fs.rmSync(HOME, { recursive: true, force: true }); fs.rmSync(WORK, { recursive: true, force: true });
  console.log("\ndebugtest: " + pass + " passed, " + fail + " failed, " + skip + " skipped");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
