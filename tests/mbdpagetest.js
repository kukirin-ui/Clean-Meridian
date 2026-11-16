/* Parallel's Diagnose page on the model-based engine (meridian-mbd.js). The Termux bridge is a stand-in:
   part 1 answers each job from a small simulated world (the analyzer's JSON, check exit codes), part 2 runs the page's own
   SETUP and COLLECT commands for real in bash in a temporary HOME (python3, gzip and the shipped tools/diag scripts).
   Checked:
   - a pasted error becomes evidence; the analyzer is offered as a COLLECT bubble and nothing runs before its tap
   - the analyzer's JSON is fed to the engine and the diagnoses and the engine's explain() text are shown
   - the next check is a CHECK bubble with its command and why; its exit status is recorded as pass/fail
   - REPAIR appears only once the engine offers one (after a check confirmed it), labelled REPAIR, with confirmedBy, and
     runs only on its tap; after it, the confirming check is offered again
   - MeridianPhone.netEvidence (mocked) feeds android:net observations, with no Termux command
   - every Termux job follows exactly one tap; the page never scrolls or navigates by itself
   - 340 px: no horizontal overflow
   NODE_PATH=/opt/npm-tools/node_modules node tests/mbdpagetest.js */
const path = require("path"), fs = require("fs"), os = require("os"), { execFileSync } = require("child_process"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "mbdpage-"));
fs.mkdirSync(path.join(HOME, "app"));
fs.writeFileSync(path.join(HOME, "app", "server.py"), "import os\n\ndef main():\n    return undefined_name\n");
const realRun = (cmd) => {
  const env = { HOME, PATH: process.env.PATH, TMPDIR: HOME, LANG: "C.UTF-8" };
  try { const out = execFileSync("bash", ["-c", cmd], { env, cwd: HOME, encoding: "utf8", timeout: 240000, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }); return { out: out + "\nexit 0", code: 0 }; }
  catch (e) { return { out: String(e.stdout || "") + String(e.stderr || "") + "\nexit " + (e.status == null ? 1 : e.status), code: e.status == null ? 1 : e.status }; }
};

(async () => {
  const b = await chromium.launch(launchOpts()); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 412, height: 700 }, reducedMotion: "reduce" }); const p = await ctx.newPage();
  p.on("pageerror", e => errs.push(e.message));
  await p.exposeFunction("__realRun", cmd => realRun(cmd));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => {
    /* the Console's folder is ~/app, so the pasted error has a project folder */
    localStorage.setItem("pm-sess", JSON.stringify({ ids: ["s1"], cwd: { s1: "/data/data/com.termux/files/home/app" } }));
    let job = { done: true, out: "", code: 0 };
    window.__ran = []; window.__real = false; window.__reply = null; window.__netCalls = 0;
    window.__mf.over["MeridianPhone.startJob"] = function (cmd) {
      cmd = String(cmd); window.__ran.push(cmd);
      if (window.__real && cmd.indexOf("@@MBD") >= 0) {
        job = { done: false, out: "", code: 0 };
        window.__realRun(cmd.replace(/^exec <\/dev\/null\n/, "")).then(r => { job = { done: true, out: r.out, code: r.code }; });
        return "ok";
      }
      const r = typeof window.__reply === "function" && cmd.indexOf("@@MBD") >= 0 ? window.__reply(cmd) : { out: "", code: 0 };
      job = { done: true, out: r.out + "\nexit " + r.code, code: r.code }; return "ok";
    };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
    /* Android's own measurement: the first call starts it, the next ones answer */
    /* bridges.js answers "" for a method it does not know, whatever the override says: put netEvidence on the bridge */
    const P0 = window.MeridianPhone;
    window.MeridianPhone = new Proxy(P0, { get: function (t, k) { return k === "netEvidence" ? window.__mf.over["MeridianPhone.netEvidence"] : t[k]; } });
    window.__mf.over["MeridianPhone.netEvidence"] = function () {
      window.__netCalls++;
      if (window.__netCalls === 1) return JSON.stringify({ state: "running" });
      return JSON.stringify({ state: "done", ts: 1763240000, transport: { wifi: true, cell: false, vpn: false }, privateDns: { mode: "hostname", host: "dns.example", active: true },
        dnsServers: ["10.0.0.1"], resolve: window.__dnsBad ? { host: "github.com", ok: false, ms: 3000, error: "UnknownHostException: github.com" } : { host: "github.com", ok: true, ms: 23, error: null }, connect: { ip: "1.1.1.1", port: 443, ok: true, ms: 41, error: null } });
    };
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"), { timeout: 60000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => goNav({ view: "diagnose", more: "menu", openCmd: "" })); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!window.MeridianMBD && !!window.MERIDIAN_DIAG_TOOLS && /^[0-9a-f]{12}$/.test(window.MERIDIAN_DIAG_TOOLS.version)), "the page has the engine and the packed diagnosis tools");

  const mbdJobs = () => p.evaluate(() => window.__ran.filter(c => c.indexOf("@@MBD") >= 0).length);
  const scroller = () => p.evaluate(() => { let n = document.getElementById("dgres"); while (n && n !== document.body) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight) return n.scrollTop; n = n.parentNode; } return document.scrollingElement.scrollTop; });
  const setScroll = v => p.evaluate(v => { let n = document.getElementById("dgres"); while (n && n !== document.body) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight) { n.scrollTop = v; return n.scrollTop; } n = n.parentNode; } document.scrollingElement.scrollTop = v; return document.scrollingElement.scrollTop; }, v);
  const report = () => p.evaluate(() => { const R = document.getElementById("dgres"); return { text: R.innerText, html: R.innerHTML,
    bubbles: [...R.querySelectorAll(".mbb")].map(x => ({ key: x.getAttribute("data-mbkey"), label: x.querySelector(".mbl").textContent, title: x.querySelector(".mbbh b").textContent, cmd: (x.querySelector("textarea[data-mbcmd]") || {}).value || "", locked: !!(x.querySelector("textarea[data-mbcmd]") || {}).readOnly, why: (x.querySelector(".mbwhy") || {}).textContent || "", run: !!x.querySelector("[data-mbrun]:not([disabled])") })),
    diag: [...R.querySelectorAll(".mbdx li")].map(x => x.innerText.replace(/\s+/g, " ")), explain: (R.querySelector(".mbexplain") || {}).textContent || "",
    repair: !!R.querySelector(".mbrepair"), checks: [...R.querySelectorAll(".mbchecks li")].map(x => x.innerText.replace(/\s+/g, " ")) }; });
  /* tap a bubble's Run the way a finger does (el.click(): Playwright's own click would scroll it into view first) */
  const tap = async key => { await p.evaluate(k => document.querySelector('#dgres [data-mbrun="' + k + '"]').click(), key);
    await p.waitForFunction(k => { const b = document.querySelector('#dgres [data-mbrun="' + k + '"]'); return !b || !/Running/.test(b.textContent); }, key, { timeout: 240000 }).catch(() => { });
    await p.waitForTimeout(200); };

  /* 1. paste an error: evidence from the paste and from Android, the COLLECT bubbles, nothing runs */
  await p.click("#dgin"); await p.keyboard.insertText("$ node server.js\nnode:internal/modules/cjs/loader:1228\nError: Cannot find module 'express'\nexit 1");
  await p.evaluate(() => document.getElementById("dggo").click());
  await p.waitForFunction(() => /PARALLEL DIAGNOSIS/.test((document.getElementById("dgres") || {}).innerText || ""), null, { timeout: 10000 }).catch(() => { });
  await p.waitForFunction(() => /Android network \(measured/.test(document.getElementById("dgres").innerText), null, { timeout: 8000 }).catch(() => { });
  await p.waitForTimeout(1500);
  let r = await report();
  ok(/PARALLEL DIAGNOSIS #MB-\d{4}/.test(r.text) && /From what you pasted: .*server\.js failed \(exit 1\)/.test(r.text), "a pasted error becomes evidence: the program that failed, with its exit status", (r.text.match(/From what you pasted[^\n]*/) || [""])[0]);
  const an = r.bubbles.find(x => x.key === "analyze"), mo = r.bubbles.find(x => x.key === "monitor");
  ok(!!an && an.label === "COLLECT" && /python3 "\$d\/analyze\.py" "\$HOME"'\/app' --json/.test(an.cmd) && an.locked && an.run, "the analyzer is offered for the project folder as a COLLECT bubble with its full command", an && an.cmd.split("\n").pop());
  ok(!!mo && /python3 "\$d\/monitor\.py" once --json/.test(mo.cmd), "the phone monitor is offered as a COLLECT bubble too");
  ok(await mbdJobs() === 0, "nothing ran in Termux before a tap", await mbdJobs());
  ok(await p.evaluate(() => window.__netCalls >= 2) && /Android network \(measured by the app, no Termux command\)/.test(r.text) && /github\.com resolved in 23 ms/.test(r.text) && /1\.1\.1\.1:443 connected in 41 ms/.test(r.text) && /Private DNS: hostname \(dns\.example\), active/.test(r.text) && /DNS servers: 10\.0\.0\.1/.test(r.text), "netEvidence is measured without a command and what was measured is shown", (r.text.match(/Android network[^\n]*/) || [""])[0].slice(0, 200));
  ok(/working: net\.dns \(android:net\)/.test(r.explain) && /working: net\.reach \(android:net\)/.test(r.explain) && /working: android\.net \(android:net\)/.test(r.explain), "the Android measurement is fed to the engine as android:net observations", r.explain.split("\n").filter(l => /android:net/.test(l)).join(" / "));
  ok(!r.repair && !r.bubbles.some(x => x.label === "REPAIR"), "no REPAIR before any check has confirmed a fault");

  /* 2. tap the analyzer: its JSON is fed; diagnoses and explain() are shown; the page does not move */
  await setScroll(300); const top0 = await scroller();
  const nav0 = await p.evaluate(() => view);
  await p.evaluate(() => { window.__reply = function (cmd) {
    if (/analyze\.py/.test(cmd)) return { out: '@@MBD-META {"folder":"/data/data/com.termux/files/home/app","languages":["js"],"tools_ran":["node-check","js-imports"],"tools_missing":["eslint"],"total":2,"failing":1}\n'
      + '@@MBD-OBS [{"source":"import-check:node","component":"code.js.import","kind":"diagnostic","ok":false,"severity":"error","file":"server.js","line":1,"col":17,"code":"MODULE_NOT_FOUND","message":"Cannot find module \'express\'","evidence":"require(\'express\')","ts":1763240000},'
      + '{"source":"compiler:node","component":"code.js.syntax","kind":"probe","ok":true,"severity":"info","file":null,"line":null,"col":null,"code":null,"message":"node --check passed","evidence":"","ts":1763240000}]', code: 0 };
    return { out: "", code: 1 }; }; });
  const before = await mbdJobs();
  await tap("analyze");
  r = await report();
  ok(await mbdJobs() === before + 1, "one tap ran exactly one job");
  ok(/Project analysers \(analyze\.py\): 2 observations, 1 failing\. Tools that ran: node-check, js-imports; not installed: eslint/.test(r.text), "the analyzer's result is shown: what ran, what is missing, what failed", (r.text.match(/Project analysers[^\n]*/) || [""])[0]);
  ok(r.diag.length >= 1 && /Top diagnosis/i.test(r.diag[0]) && /\d+%/.test(r.diag[0]), "the engine's top diagnoses are shown with their probability", r.diag.slice(0, 3).join(" ; "));
  ok(/failing: code\.js\.import \(import-check:node at server\.js:1/.test(r.explain) && /Diagnoses \(minimal sets/.test(r.explain), "explain() is shown as the engine's reasoning, with the analyzer's evidence in it", r.explain.split("\n").slice(0, 3).join(" / "));
  const top1 = await scroller();
  ok(Math.abs(top1 - top0) <= 1 && top0 > 50, "running the analyzer and its answer arriving did not scroll the page", top0 + " -> " + top1);
  ok(await p.evaluate(() => view) === nav0 && nav0 === "diagnose", "nothing navigated away from Diagnose", nav0);

  /* 3. the CHECK loop: the world's truth is "the project's dependencies are not installed"; each check's exit status
        comes from that truth. REPAIR appears only once the engine offers one. */
  const FAILS = new Set(["check.project.deps.npm"]);
  let guard = 0, sawRepairBeforeConfirm = false, checkShown = null; const moved = [];
  while (guard++ < 30) {
    r = await report();
    if (r.repair) break;
    const ck = r.bubbles.find(x => x.label === "CHECK");
    if (!ck) break;
    if (!checkShown) checkShown = ck;
    const id = ck.key.slice(6);
    await p.evaluate(fail => { window.__reply = function (cmd) { return { out: "@@MBD-RC " + (fail ? 1 : 0), code: 0 }; }; }, FAILS.has(id));
    await setScroll(200 + guard); const s0 = await scroller();
    const n = await mbdJobs(); await tap(ck.key);
    if (Math.abs((await scroller()) - s0) > 1) moved.push(id + ": " + s0 + " -> " + (await scroller()));
    ok(await mbdJobs() === n + 1, "CHECK " + id + ": one tap, one job, answered " + (FAILS.has(id) ? "fail" : "pass"));
    r = await report();
    if (r.repair && !r.checks.some(c => /failed/.test(c))) sawRepairBeforeConfirm = true;
  }
  ok(!!checkShown && checkShown.label === "CHECK" && /^# CHECK: /.test(checkShown.cmd) && /timeout 30 bash <<'MBD_CHECK'/.test(checkShown.cmd) && /@@MBD-RC \$\?/.test(checkShown.cmd) && /It separates the suspects/.test(checkShown.why), "the next check is a CHECK bubble with its command (time-limited, exit status echoed) and the engine's why", checkShown && checkShown.title);
  ok(!moved.length, "no CHECK tap or its answer scrolled the page", moved.join(" ; "));
  ok(r.checks.length >= 1 && r.checks.every(c => /passed|failed \(exit 1\)/.test(c)), "each check's pass or fail is recorded from its exit status", r.checks.join(" ; "));
  ok(r.repair && !sawRepairBeforeConfirm, "REPAIR appears only after a check confirmed the fault", r.checks.join(" ; "));
  const rb = await p.evaluate(() => { const s = document.querySelector("#dgres .mbrepair"); return s ? { text: s.innerText, labels: [...s.querySelectorAll(".mbl")].map(x => x.textContent), cmds: [...s.querySelectorAll("textarea[data-mbcmd]")].map(x => x.value), keys: [...s.querySelectorAll("[data-mbrun]")].map(x => x.getAttribute("data-mbrun")) } : null; });
  ok(!!rb && rb.labels.length >= 1 && rb.labels.every(l => l === "REPAIR") && /project\.deps/.test(rb.text) && /Confirmed by:/.test(rb.text) && /check check\.project\.deps\.npm failed/.test(rb.text), "REPAIR is labelled REPAIR and names what confirmed it", rb && rb.text.replace(/\s+/g, " ").slice(0, 220));
  ok(!!rb && /^cd "\$HOME"'\/app' \|\| exit 1$/m.test(rb.cmds[0]) && /^npm install$/m.test(rb.cmds[0]), "the repair runs in the project folder and its command is shown in full", rb && rb.cmds[0]);
  const nr = await mbdJobs(); await p.waitForTimeout(600);
  ok(await mbdJobs() === nr, "REPAIR does not run without its tap");
  await p.evaluate(() => { window.__reply = function () { return { out: "added 64 packages\n@@MBD-RC 0", code: 0 }; }; });
  await tap(rb.keys[0]);
  r = await report();
  ok(await mbdJobs() === nr + 1 && r.bubbles.some(x => x.label === "CHECK AGAIN" && x.key === "recheck:check.project.deps.npm") && /Ran \(exit 0\)/.test(r.text), "after the repair ran, the check that confirmed it is offered again (and does not run by itself)");
  await p.evaluate(() => { window.__reply = function () { return { out: "@@MBD-RC 0", code: 0 }; }; });
  await tap("recheck:check.project.deps.npm");
  r = await report();
  ok(r.checks.some(c => /again: .*passed/.test(c)) && /check check\.project\.deps\.npm passed/.test(r.explain), "the check run again is recorded, and the engine sees it passed", r.checks.slice(-1)[0]);

  /* 3b. Measure again (no Termux command): name resolution now fails on the phone; the engine gets it as android:net */
  const nj = await mbdJobs(), calls0 = await p.evaluate(() => window.__netCalls);
  await p.evaluate(() => { window.__dnsBad = true; document.querySelector('#dgres [data-mbnet]').click(); });
  await p.waitForFunction(() => /github\.com did not resolve/.test(document.getElementById("dgres").innerText), null, { timeout: 8000 }).catch(() => { });
  r = await report();
  ok(await mbdJobs() === nj && await p.evaluate(n => window.__netCalls > n, calls0) && /github\.com did not resolve \(UnknownHostException: github\.com\)/.test(r.text) && /failing: net\.dns \(android:net: UnknownHostException/.test(r.explain), "Measure again asks Android again (no Termux job) and a failed lookup reaches the engine as android:net", r.explain.split("\n").filter(l => /net\.dns/.test(l)).join(" / ").slice(0, 200));

  /* 4. 340 px: nothing is wider than the screen */
  await p.setViewportSize({ width: 340, height: 740 }); await p.waitForTimeout(300);
  const ov = await p.evaluate(() => { const R = document.getElementById("dgres"), rr = R.getBoundingClientRect(); const wide = [...R.querySelectorAll("*")].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.right > rr.right + 1; }).map(e => e.tagName + "." + e.className);
    return { doc: document.documentElement.scrollWidth, win: innerWidth, res: R.scrollWidth - R.clientWidth, wide: wide.slice(0, 5) }; });
  ok(ov.doc <= ov.win && ov.res <= 0 && !ov.wide.length, "340 px: no horizontal overflow on the page or in the report", JSON.stringify(ov));
  await p.setViewportSize({ width: 412, height: 700 });

  /* 5. the real thing: the page's own SETUP and COLLECT commands run in bash in a temporary HOME */
  const py = (() => { try { return execFileSync("bash", ["-c", "command -v python3 && command -v gzip"], { encoding: "utf8" }).trim(); } catch (e) { return ""; } })();
  if (!py) console.log("skip part 5: python3 or gzip is not installed here");
  else {
    await p.evaluate(() => { window.__real = true; document.getElementById("dgnew").click(); });
    await p.click("#dgin"); await p.keyboard.insertText("$ python server.py\nNameError: name 'undefined_name' is not defined\nexit 1");
    await p.evaluate(() => document.getElementById("dggo").click()); await p.waitForTimeout(1200);
    await tap("monitor");
    r = await report();
    const su = r.bubbles.find(x => x.key === "setup");
    ok(!!su && su.label === "SETUP" && /tools are not set up/.test(r.text) && /base64 -d \| gzip -dc > "\$d\/analyze\.py\.new"/.test(su.cmd), "without the tools in Termux, COLLECT says so and offers SETUP (shown in full, not run)", (r.text.match(/Phone state[^\n]*/) || [""])[0]);
    await tap("setup");
    ok(fs.existsSync(path.join(HOME, ".meridian/diag/analyze.py")) && fs.readFileSync(path.join(HOME, ".meridian/diag/monitor.py"), "utf8") === fs.readFileSync(path.join(ROOT, "tools/diag/monitor.py"), "utf8"), "SETUP writes the shipped tools byte for byte into ~/.meridian/diag");
    r = await report();
    ok(!r.bubbles.some(x => x.key === "setup"), "after SETUP the SETUP bubble is gone; COLLECT waits for its own tap");
    await tap("monitor");
    r = await report();
    ok(/Phone state \(monitor\.py\): \d+ observations, \d+ failing/.test(r.text) && /monitor:/.test(r.explain), "the real monitor.py runs and its observations reach the engine", (r.text.match(/Phone state[^\n]*/) || [""])[0]);
    await tap("analyze");
    r = await report();
    ok(/Project analysers \(analyze\.py\): \d+ observations/.test(r.text) && /Tools that ran: [^.]*py-compile/.test(r.text), "the real analyze.py runs on ~/app and its result reaches the engine", (r.text.match(/Project analysers[^\n]*/) || [""])[0]);
    ok(/server\.py/.test(r.explain), "the analyzer's finding in server.py is in the engine's evidence", r.explain.split("\n").filter(l => /server\.py/.test(l)).join(" / ").slice(0, 200));
  }
  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close(); console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
