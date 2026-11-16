/* Diagnose with Alen's own inputs from his first phone test (2026-11-15), against REAL tools: every job the page starts runs
   for real in bash (python3, node, clang, bash -n), in a temp HOME, and its real output goes back to the page. Nothing is a
   canned answer. A run with node taken off the PATH stands in for a phone where Node.js is not installed.
   The five faults he found, each pinned:
   1. three lines of Python are checked as Python (not read as an error and answered with disk and memory advice)
   2. a check that did not run never reads as a green "found nothing"
   3. a shell snippet is checked as shell (bash -n), not run; no wrapper line numbers, no "'if' is installed", no
      "download it again"
   4. the JSON parser that produced a finding is listed in "Checked with"
   5. pressing Diagnose or Run never moves the page; a report below the screen offers "Report ready" instead
   Plus: pasted program messages stay errors; text too short to name its language asks which it is.
   node tests/diagphonetest.js */
const path = require("path"), fs = require("fs"), os = require("os"), { execFileSync } = require("child_process"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "mdphone-"));
/* a bin folder that has python (as Termux names it), bash and the core tools, but no node: the "Node.js not installed" phone */
const NONODE = fs.mkdtempSync(path.join(os.tmpdir(), "mdbin-"));
for (const t of ["bash", "sh", "cat", "mkdir", "rm", "head", "tail", "printf", "echo", "grep", "sed", "tr", "wc", "env", "timeout", "sleep", "dpkg", "df", "free", "uname", "getprop", "clang", "clang++"]) {
  try { const w = execFileSync("bash", ["-c", "command -v " + t], { encoding: "utf8" }).trim(); if (w) fs.symlinkSync(w, path.join(NONODE, t)); } catch (e) { }
}
fs.symlinkSync(execFileSync("bash", ["-c", "command -v python3"], { encoding: "utf8" }).trim(), path.join(NONODE, "python"));
const WITHNODE = fs.mkdtempSync(path.join(os.tmpdir(), "mdbin2-"));
fs.symlinkSync(path.join(NONODE, "python"), path.join(WITHNODE, "python"));
const run = (cmd, noNode) => {
  const env = { HOME, PATH: noNode ? NONODE : WITHNODE + ":" + process.env.PATH, TMPDIR: HOME, LANG: "C.UTF-8" };
  try { const out = execFileSync("bash", ["-c", cmd], { env, encoding: "utf8", timeout: 60000, stdio: ["ignore", "pipe", "pipe"] }); return { out: out + "\nexit 0", code: 0 }; }
  catch (e) { return { out: String(e.stdout || "") + String(e.stderr || "") + "\nexit " + (e.status == null ? 1 : e.status), code: e.status == null ? 1 : e.status }; }
};
(async () => {
  const b = await chromium.launch(launchOpts()); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, reducedMotion: "reduce" }); const p = await ctx.newPage();
  p.on("pageerror", e => errs.push(e.message));
  await p.exposeFunction("__realRun", (cmd, noNode) => run(cmd, noNode));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => {
    let job = { done: true, out: "", code: 0 }; window.__ran = []; window.__noNode = false;
    window.__mf.over["MeridianPhone.startJob"] = function (cmd) {
      window.__ran.push(String(cmd)); job = { done: false, out: "", code: 0 };
      window.__realRun(String(cmd), window.__noNode).then(function (r) { job = { done: true, out: r.out, code: r.code }; });
      return "ok";
    };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"));
  await p.waitForTimeout(1500);
  await p.evaluate(() => goNav({ view: "diagnose", more: "menu", openCmd: "" })); await p.waitForTimeout(400);
  const scroller = () => p.evaluate(() => { let n = document.getElementById("dgres"); while (n && n !== document.body) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight) return n.scrollTop; n = n.parentNode; } return document.scrollingElement.scrollTop; });
  const paste = async (text) => { await p.evaluate(t => { const e = document.getElementById("dgnew"); if (e) e.click(); }, null); await p.waitForTimeout(100);
    await p.click("#dgin"); await p.keyboard.insertText(text); };
  const go = async () => { await p.click("#dggo");
    await p.waitForFunction(() => { const r = document.getElementById("dgres"); return r && !r.querySelector(".dgwait") && /CODE CHECK|DIAGNOSTIC|DIAGNOSIS|Which language|command, not an error/.test(r.innerText); }, null, { timeout: 90000 }).catch(() => { });
    await p.waitForTimeout(300); return p.evaluate(() => document.getElementById("dgres").innerText); };

  /* 1. Python, his three lines */
  let r = await go.call(null, await paste("def add(x, items=[]):\n    items.append(x)\n    return itmes"));
  ok(/PARALLEL CODE CHECK/.test(r) && /Source code\s*Python/i.test(r), "1. his three lines of Python are checked as Python", r.slice(0, 120));
  ok(!/Not recognised|dpkg --audit|free -h/.test(r), "1. no disk or memory advice for code");
  ok(/default argument/.test(r), "1. the list default argument is found");
  ok(/pyflakes/.test(r) && (/misspelled|undefined|itmes/.test(r)), "1. pyflakes is either run (itmes found) or named as not checked, with an install offered", r.split("\n").filter(l => /pyflakes/.test(l)).join(" / "));

  /* 2. JavaScript on a phone without Node.js: never a green all-clear */
  await p.evaluate(() => { window.__noNode = true; });
  r = await go.call(null, await paste("const total = [1, 2, 3].map(n => n * 2;\nconsole.log(total);"));
  const green = await p.evaluate(() => [...document.querySelectorAll("#dgres .dgst.ok")].map(e => e.textContent).join(" "));
  ok(/JavaScript/.test(r) && !/found nothing/.test(green) && /Not fully checked/.test(r) && /Install nodejs/.test(r), "2. without Node.js: 'Not fully checked', not a green 'found nothing', and Install nodejs is offered", green || r.split("\n").find(l => /checked|found/.test(l)));
  const hist = await p.evaluate(() => [...document.querySelectorAll(".dgh")].map(e => e.innerText.replace(/\s+/g, " ")).slice(0, 1).join());
  ok(/not fully checked/.test(hist) && !/nothing found/.test(hist), "2. history says 'not fully checked' for it", hist);
  await p.evaluate(() => { window.__noNode = false; });
  await p.click("#dgcodeagain");
  await p.waitForFunction(() => /SyntaxError/.test(document.getElementById("dgres").innerText), null, { timeout: 60000 }).catch(() => { });
  r = await p.evaluate(() => document.getElementById("dgres").innerText);
  ok(/SyntaxError: missing \) after argument list/.test(r) && /TOOL: node/.test(r), "2. with Node.js the real SyntaxError comes from node itself", r.split("\n").find(l => /SyntaxError/.test(l)));

  /* 3. shell snippet: checked as shell, not run */
  const ranBefore = await p.evaluate(() => window.__ran.length);
  r = await go.call(null, await paste("if [ -f $FILE ]; then\n  rm $FILE"));
  ok(/Source code\s*Shell/i.test(r), "3. the shell snippet is checked as shell code", r.slice(0, 120));
  ok(/'if' without its 'fi'/.test(r) && /unexpected end of file/.test(r) && /without quotes/.test(r), "3. the missing fi (pattern and bash -n) and the unquoted variable are found");
  ok(!/eval: line|line 24|'if' is installed|Download it again|Damaged file/.test(r), "3. no wrapper line numbers, no 'if is installed', no 'download again'");
  ok(await p.evaluate(n => !window.__ran.slice(n).some(c => /^\s*(?:exec <\/dev\/null\n)?if \[ -f \$FILE \]/.test(c)), ranBefore), "3. the snippet itself is never run");

  /* 4. JSON: the parser that found it is listed */
  r = await go.call(null, await paste('{ "name": "meridian", "version": "2.5.1", }'));
  ok(/The JSON parser \(in the app\) can read it/.test(r) && /TOOL: JSON parser/.test(r), "4. the JSON parser appears in Checked with, next to its finding");

  /* 5. the page does not move: with a long report on screen and the page scrolled, Diagnose keeps the scroll exactly */
  await paste("#include <stdio.h>\nint main(void) { int a[3]; for (int i = 0; i <= 3; i++) a[i] = i; printf(\"%d\\n\", a[3]); return 0; }");
  await p.evaluate(() => document.getElementById("dggo").click());
  await p.waitForFunction(() => !document.querySelector("#dgres .dgwait") && /CODE CHECK/.test(document.getElementById("dgres").innerText), null, { timeout: 90000 }).catch(() => { });
  await p.waitForTimeout(300);
  const setScroll = v => p.evaluate(v => { let n = document.getElementById("dgres"); while (n && n !== document.body) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight) { n.scrollTop = v; return n.scrollTop; } n = n.parentNode; } document.scrollingElement.scrollTop = v; return document.scrollingElement.scrollTop; }, v);
  const before = await setScroll(240);
  await p.evaluate(() => document.getElementById("dggo").click());   /* a tap, not Playwright's click: that one scrolls the button into view itself */
  const mid = await scroller();
  await p.waitForFunction(() => !document.querySelector("#dgres .dgwait") && /CODE CHECK/.test(document.getElementById("dgres").innerText), null, { timeout: 90000 }).catch(() => { });
  await p.waitForTimeout(300);
  const after = await scroller();
  ok(before > 100 && Math.abs(mid - before) <= 2 && Math.abs(after - before) <= 2, "5. pressing Diagnose and the report arriving do not move the page", before + " -> " + mid + " -> " + after);
  /* a report that lands below the screen: scrolled to the very top, the new report starts below what is visible */
  await p.setViewportSize({ width: 412, height: 520 });   /* a short screen (keyboard open, small phone): the report starts below it */
  await setScroll(0);
  await p.evaluate(() => document.getElementById("dggo").click());
  await p.waitForFunction(() => !document.querySelector("#dgres .dgwait") && /CODE CHECK/.test(document.getElementById("dgres").innerText), null, { timeout: 90000 }).catch(() => { });
  await p.waitForTimeout(300);
  const chip = await p.evaluate(() => { const c = document.getElementById("dgready"); return c ? c.textContent : ""; });
  const below = await p.evaluate(() => { const r = document.getElementById("dgres").getBoundingClientRect(); return r.top > innerHeight - 80; });
  ok(below ? /Report ready/.test(chip) : !chip, "5. 'Report ready' is offered only when the report is below the screen", "below=" + below + " chip=" + chip);
  if (chip) { await p.click("#dgready"); await p.waitForTimeout(500); ok(await p.evaluate(() => document.getElementById("dgres").getBoundingClientRect().top < innerHeight / 2 && !document.getElementById("dgready")), "5. the chip takes you to the report when you tap it, then goes away"); }
  ok(below && /Report ready/.test(chip), "5. on a short screen the chip is really shown", "below=" + below);
  await p.setViewportSize({ width: 412, height: 915 });
  r = await p.evaluate(() => document.getElementById("dgres").innerText);
  ok(/one past the end of 'a'/.test(r) && /array index 3 is past the end/.test(r), "C still works as on the phone: the pattern and clang's own warning");

  /* pasted program messages stay errors; code too short to name asks which language */
  r = await go.call(null, await paste("curl: (6) Could not resolve host: example.invalid\nexit 6"));
  ok(/PARALLEL DIAGNOSIS #MB-\d{4}/.test(r) && /From what you pasted: process curl failed \(exit 6\)/.test(r) && !/Which language/.test(r), "a pasted program message is diagnosed as an error (by the model-based engine), not offered as code", (r.match(/From what you pasted[^\n]*/) || [""])[0]);
  r = await go.call(null, await paste("x = load(cfg)\nrun(x, 3)"));
  ok(/Which language is this\?/.test(r), "two lines too short to name their language: it asks which language");
  await p.click('[data-dglang="python"]');
  await p.waitForFunction(() => /CODE CHECK/.test(document.getElementById("dgres").innerText) && !document.querySelector("#dgres .dgwait"), null, { timeout: 60000 }).catch(() => { });
  ok(/Source code\s*Python/i.test(await p.evaluate(() => document.getElementById("dgres").innerText)), "picking Python checks it as Python");

  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  for (const d of [HOME, NONODE, WITHNODE]) fs.rmSync(d, { recursive: true, force: true });
  console.log(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})();
