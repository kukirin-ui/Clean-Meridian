/* Parallel's Diagnose page: one field and one button; the result is four blocks (what happened, likely cause, the fix as
   a locked command, Run and re-check); the fix runs only on Run, then the failed command is run again and the page says
   fixed or not; Use last failed command takes the Console's last error; commands are locked until Edit.
   node tests/diagnosetest.js */
const path = require("path"), { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" }); const p = await ctx.newPage();
  p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  /* a fake Termux: "python app.py" fails until flask is installed with pip */
  await p.addInitScript(() => {
    let job = { done: true, out: "", code: 0 }; window.__ran = []; let flask = false;
    window.__mf.over["MeridianPhone.startJob"] = function (cmd) {
      cmd = String(cmd); window.__ran.push(cmd);
      if (/pip install/.test(cmd)) flask = true;
      if (/python app\.py/.test(cmd) && !flask) job = { done: true, out: "Traceback (most recent call last):\nModuleNotFoundError: No module named 'flask'\nexit 1", code: 1 };
      else if (/make broken/.test(cmd)) job = { done: true, out: "make: *** No rule to make target 'broken'.  Stop.\nexit 2", code: 2 };
      else job = { done: true, out: "fine\nexit 0", code: 0 };
      return "ok";
    };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"), { timeout: 60000 });
  await p.waitForFunction(() => document.documentElement.classList.contains("mfx-on"), null, { timeout: 8000 }).catch(() => { }); await p.waitForTimeout(500);
  const nav = await p.evaluate(() => [...document.querySelectorAll('nav[aria-label="Main"] button')].map(x => x.getAttribute("data-view")).join(","));
  ok(/(^|,)diagnose(,|$)/.test(nav) && !/(^|,)build(,|$)/.test(nav), "the tab bar has Diagnose in place of Build", nav);
  await p.evaluate(() => document.querySelector('nav button[data-view="diagnose"]').click()); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.getElementById("dgin") && !!document.getElementById("dggo") && document.getElementById("dglast").disabled && !document.getElementById("dgrun")), "one field, Diagnose, and Use last failed command (off while nothing failed)");
  const ran0 = await p.evaluate(() => window.__ran.length);
  await p.evaluate(() => { const t = document.getElementById("dgin"); t.value = "$ python app.py\nTraceback (most recent call last):\nModuleNotFoundError: No module named 'flask'"; t.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("dggo").click(); });
  await p.waitForTimeout(300);
  const res = await p.evaluate(() => ({ n: document.querySelectorAll("#dgres .dgb").length, heads: [...document.querySelectorAll("#dgres .dgb .pmkick")].map(x => x.innerText.replace(/\s+/g, " ").trim()).join(" | "),
    cmd: (document.querySelector("#dgres .pmfcmd") || {}).textContent, cause: document.querySelectorAll("#dgres .dgb")[1].innerText, script: (document.getElementById("dgscript") || {}).value || "",
    locked: !!(document.getElementById("dgscript") || {}).readOnly, ps: !!document.querySelector("#dgres .cmdlock .cmdps"), run: !!document.getElementById("dgrun") }));
  ok(res.n === 4 && /1 ?WHAT HAPPENED \| 2 ?LIKELY CAUSE \| 3 ?THE FIX \| 4 ?RUN AND RE-CHECK/i.test(res.heads), "the result is the four blocks, in order", res.heads);
  ok(res.cmd === "$ python app.py" && /flask/.test(res.cause), "it shows the command and names the cause", res.cause.replace(/\n/g, " ").slice(0, 80));
  ok(/pip install/.test(res.script) && /flask/.test(res.script) && res.locked && res.ps && res.run, "the fix is a locked $ command with Run under it", res.script.replace(/\n/g, " ; "));
  ok(await p.evaluate(n => window.__ran.length === n, ran0), "nothing ran before Run");
  /* a stray keystroke does not change a locked command; Edit unlocks it */
  await p.evaluate(() => document.querySelector(".winbody").scrollTop = 99999);
  await p.focus("#dgscript"); await p.keyboard.type("XX");
  const same = await p.evaluate(() => document.getElementById("dgscript").value);
  await p.evaluate(() => document.querySelector("#dgres [data-cmdedit]").click());
  ok(same === res.script && await p.evaluate(() => !document.getElementById("dgscript").readOnly && /Lock/.test(document.querySelector("#dgres [data-cmdedit]").textContent)), "typing on a locked command changes nothing; Edit unlocks it");
  await p.evaluate(() => document.querySelector("#dgres [data-cmdedit]").click());
  await p.evaluate(() => document.getElementById("dgrun").click());
  await p.waitForFunction(() => !!document.querySelector("#dgres .dgv"), null, { timeout: 20000 }).catch(() => { });
  const v = await p.evaluate(() => ({ cls: (document.querySelector("#dgres .dgv") || {}).className || "", text: (document.querySelector("#dgres .dgv") || {}).textContent || "", ran: window.__ran.join(" ## ") }));
  ok(/\bok\b/.test(v.cls) && /^Fixed/.test(v.text) && /pip install/.test(v.ran), "Run runs the fix, checks the command again and says Fixed", v.text);
  /* a failure with no known fix: the last failed command comes from the Console, and a fix that does not help says so */
  await p.evaluate(() => exec("Console", "make broken", function () { })); await p.waitForTimeout(1500);
  await p.evaluate(() => goNav({ view: "diagnose", more: "menu", openCmd: "" })); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.getElementById("dglast").disabled), "after a failure, Use last failed command is on");
  await p.evaluate(() => document.getElementById("dglast").click()); await p.waitForTimeout(300);
  const last = await p.evaluate(() => ({ field: document.getElementById("dgin").value, cmd: (document.querySelector("#dgres .pmfcmd") || {}).textContent, n: document.querySelectorAll("#dgres .dgb").length, run: !!document.getElementById("dgrun") }));
  ok(/^\$ make broken\n/.test(last.field) && last.cmd === "$ make broken" && last.n === 4, "it fills the field with that command and its error and diagnoses it", last.field.split("\n")[0]);
  if (last.run) {
    await p.evaluate(() => document.getElementById("dgrun").click());
    await p.waitForFunction(() => !!document.querySelector("#dgres .dgv"), null, { timeout: 20000 }).catch(() => { });
    const v2 = await p.evaluate(() => ({ cls: (document.querySelector("#dgres .dgv") || {}).className || "", text: (document.querySelector("#dgres .dgv") || {}).textContent || "", again: !!document.getElementById("dgagain") }));
    ok(/\ber\b/.test(v2.cls) && /^Not fixed/.test(v2.text) && v2.again, "a fix that does not help says Not fixed and offers to diagnose the new error", v2.text);
  } else ok(false, "an unknown error still gets a read-only diagnosis to run");
  /* only a command, no error text: it asks for the error */
  await p.evaluate(() => { const t = document.getElementById("dgin"); t.value = "$ ls"; t.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("dggo").click(); });
  await p.waitForTimeout(200);
  ok(await p.evaluate(() => /error text/.test((document.querySelector(".toast") || {}).textContent || "")), "a command with no error text asks for the error");
  /* Plan: the tools to install are under Plan, steps are locked $ commands */
  await p.evaluate(() => goNav({ view: "plan", more: "menu", openCmd: "" })); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelectorAll("#pmcats details[data-bcat]").length >= 5 && !!document.querySelector("#pmcats details[data-bcat] .pmit[data-shelf]")), "Plan lists the tools to install (the old Build page)");
  await p.evaluate(() => showSteps(["pkg install -y git", "git --version"])); await p.waitForTimeout(200);
  ok(await p.evaluate(() => [...document.querySelectorAll("#steps textarea[data-step]")].every(t => t.readOnly && t.parentNode.classList.contains("cmdlock") && !!t.parentNode.querySelector(".cmdps")) && document.querySelectorAll("#steps textarea[data-step]").length === 2), "plan steps are locked $ commands");
  ok(!errs.length, "no page errors", errs.join(" | ").slice(0, 300));
  await b.close(); console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
