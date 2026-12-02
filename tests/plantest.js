/* 2.5.0 K: Parallel's Plan. A job that names several things gets every recipe, merged (one install line, each package once);
   no 8-step cap; the plan runs on the Plan page with a state per step; a failed step gets the Console's fix and runs again;
   installs only add what is missing; the Console runs every line as typed (help comes after exit 127 or with "?").
   node tests/plantest.js */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts()); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" }); const p = await ctx.newPage();
  p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  /* a fake Termux: "sqlite3 --version" fails once with command not found, everything else works */
  await p.addInitScript(() => {
    let job = { done: true, out: "", code: 0 }; window.__ran = []; let failedOnce = false;
    window.__mf.over["MeridianPhone.startJob"] = function (cmd) {
      window.__ran.push(String(cmd));
      if (/@@END/.test(cmd)) {   /* a read-only probe (Check first, or a diagnosis): answer each check */
        const ids = [...String(cmd).matchAll(/^md (\S+) /gm)].map(m => m[1]);
        job = { done: true, code: 0, out: ids.map(id => "@@MD " + id + "\n" + (id === "pf.space" ? "9000000" : id === "pf.net" ? "up" : /^pf\.tool/.test(id) ? (/command -v rustc /.test(String(cmd).split("md " + id + " ")[1].split("\n")[0]) ? "no" : "yes") : "") + "\n@@RC 0").join("\n") + "\n@@END\nexit 0" };
        return "ok";
      }
      if (/^exec <\/dev\/null\nexplode-now/.test(cmd) || /explode-now/.test(cmd) && !/@@/.test(cmd)) { job = { done: true, out: "weird: something exploded\nexit 3", code: 3 }; return "ok"; }
      if (/sqlite3 --version/.test(cmd) && !/pkg install/.test(cmd) && !failedOnce) { failedOnce = true; job = { done: true, out: "bash: sqlite3: command not found\nexit 127", code: 127 }; }
      else job = { done: true, out: "fine\nexit 0", code: 0 };
      return "ok";
    };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"), { timeout: 60000 });
  await p.waitForFunction(() => document.documentElement.classList.contains("mfx-on"), null, { timeout: 8000 }).catch(() => { }); await p.waitForTimeout(500);
  const merged = await p.evaluate(() => { const st = localPlan("a flask website with git and sqlite"); return st; });
  ok(Array.isArray(merged) && merged.length >= 3, "a job naming three things gets one merged plan", merged && merged.length + " steps");
  const inst = (merged || []).filter(s => /^pkg install -y /.test(s));
  ok(inst.length === 1 && /python/.test(inst[0]) && /git/.test(inst[0]) && /sqlite/.test(inst[0]), "one install line with each package once", inst.join(" / "));
  ok((merged || []).filter(s => /^pkg update/.test(s)).length <= 1, "at most one catalog refresh");
  ok(/dpkg -s "\$p"/.test(await p.evaluate(() => onlyMissing("pkg install -y git python"))), "installs only add what is missing");
  const many = await p.evaluate(() => { showSteps(Array.from({ length: 12 }, (_, i) => "echo step " + i)); return planSteps.length; });
  ok(many === 12, "no 8-step cap (a plan keeps all 12 steps)", String(many));
  /* write and run a plan on the Plan page */
  await p.evaluate(() => { const el = [...document.querySelectorAll("nav button")].find(e => e.innerText.trim() === "Plan"); el.click(); });
  await p.waitForTimeout(500);
  await p.evaluate(() => { const g = document.getElementById("goal"); g.value = "check sqlite"; showSteps(["pkg install -y sqlite", "sqlite3 --version", "echo done"]); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelectorAll("#steps .pstep").length === 3 && !!document.getElementById("runplan") && !!document.getElementById("planfix")), "the steps show as cards with Run this step, Run from here and the fix switch");
  await p.evaluate(() => document.getElementById("runplan").click());
  await p.waitForFunction(() => !planRun, null, { timeout: 30000 }).catch(() => { });
  await p.waitForTimeout(400);
  const st = await p.evaluate(() => ({ view: view, states: planSteps.map(s => s.st + ":" + s.txt), ran: window.__ran.map(r => r.slice(0, 60)) }));
  ok(st.view === "plan", "the plan ran on the Plan page", st.view);
  ok(st.states[0].indexOf("ok:") === 0 && st.states[2].indexOf("ok:") === 0, "steps 1 and 3 are done", st.states.join(" | "));
  ok(/^ok:Fixed: /.test(st.states[1]), "step 2 failed, got the Console's fix and passed", st.states[1]);
  /* the Console runs lines as typed */
  const cons = await p.evaluate(() => new Promise(res => { window.__ran = []; exec("Console", "how do i see my files", function (code) { setTimeout(() => res({ code: code, ran: window.__ran.filter(r => r.indexOf("how do i see my files") >= 0).length }), 600); }); }));
  ok(cons.ran === 1, "the Console sends a typed sentence to Termux like Termux would (help comes after)", JSON.stringify(cons));
  const q = await p.evaluate(() => new Promise(res => { window.__ran = []; exec("Console", "? how do i see my files", function () { setTimeout(() => res(window.__ran.length), 300); }); }));
  ok(q === 0, "a line that starts with ? goes to a model, not to Termux");
  const adv = await p.evaluate(() => [
    window.v16FixFor("sqlite3 db.sqlite", "The program sqlite3 is not installed. Install it by executing:\n pkg install sqlite\nexit 127"),
    window.v16FixFor("qadb shell dumpsys meminfo", "No command qadb found, did you mean:\n Command adb in package android-tools\nexit 127")]);
  ok(adv[0] && adv[0].label === "Install sqlite" && /dpkg -s "\$p"/.test(adv[0].script) && /sqlite3 db.sqlite/.test(adv[0].script), "Termux's own advice: the exact package, installed only if missing, then the line again", adv[0] && adv[0].label);
  ok(adv[1] && adv[1].label === "Run adb" && /android-tools/.test(adv[1].script) && /\nadb shell dumpsys meminfo/.test(adv[1].script), "Termux's did-you-mean: the right package and the corrected line", adv[1] && adv[1].script.split("\n").pop());
  ok(await p.evaluate(() => heatLimit() === null && overloadReason("pkg install -y clang") === ""), "no heat stop until the owner sets one: installs and builds are never blocked");
  /* Check first: read-only, names what the plan needs and what is missing; tools an earlier step installs are not asked for */
  await p.evaluate(() => { const el = [...document.querySelectorAll("nav button")].find(e => e.innerText.trim() === "Plan"); el.click(); }); await p.waitForTimeout(400);
  await p.evaluate(() => { window.__ran = []; showSteps(["pkg install -y python git", "git clone https://example.org/x.git", "python app.py", "rustc main.rs"]); }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.getElementById("plancheck").hidden && !!document.getElementById("plancheckgo")), "a new plan shows Check first, with nothing checked yet");
  await p.evaluate(() => document.getElementById("plancheckgo").click());
  await p.waitForFunction(() => planCheck && planCheck.state !== "run", null, { timeout: 15000 }).catch(() => { });
  const pc = await p.evaluate(() => ({ text: document.getElementById("plancheck").innerText, rows: planCheck.rows.map(r => r.label + "=" + r.result), ran: window.__ran.join("\n") }));
  ok(/1 thing is missing/.test(pc.text) && pc.rows.includes("'rustc' is installed=fail") && pc.rows.includes("Free storage in Termux=pass") && pc.rows.includes("The package servers answer=pass") && /8\.6 GB free/.test(pc.text), "Check first: rustc is missing, storage and the package servers are fine", pc.rows.join(" ; "));
  ok(!pc.rows.some(r => /'(python|git)' is installed/.test(r)), "a tool that an earlier step installs is not reported as missing");
  ok(!/pkg install|git clone|rustc main/.test(pc.ran.replace(/command -v \w+/g, "")), "the check ran nothing from the plan itself", pc.ran.slice(0, 120));
  /* a failed step with no known fix offers Diagnose, which opens the diagnosis with that step's command and output */
  await p.evaluate(() => { showSteps(["explode-now --hard"]); }); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector('[data-runstep="0"]').click());
  await p.waitForFunction(() => planSteps[0] && planSteps[0].st === "bad", null, { timeout: 15000 }).catch(() => { });
  ok(await p.evaluate(() => { const d = document.querySelector('[data-pdiag="0"]'); return planSteps[0].st === "bad" && d && !d.hidden; }), "a failed step shows Diagnose", await p.evaluate(() => planSteps[0].txt));
  await p.evaluate(() => document.querySelector('[data-pdiag="0"]').click()); await p.waitForTimeout(1500);
  const dgx = await p.evaluate(() => ({ view: typeof view === "string" ? view : "", text: (document.getElementById("dgres") || document.body).innerText }));
  ok(dgx.view === "diagnose" && /PARALLEL DIAGNOSIS #MB-\d{4}/.test(dgx.text) && /explode-now --hard/.test(dgx.text), "Diagnose opens the diagnosis for that step", dgx.view + " / " + dgx.text.slice(0, 80).replace(/\n/g, " "));
  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close(); process.exit(fails ? 1 : 0);
})();
