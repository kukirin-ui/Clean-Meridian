/* Parallel's Diagnose page and the diagnostic engine behind it (meridian-diag.js, meridian-diag-methods.js).
   A fake Termux answers the engine's read-only probe, so every step is checked end to end:
   snapshot (ID, exit, missing evidence listed, secrets redacted), primary and contributing family, the investigation trail,
   ranked causes (high only when a check confirmed it), the fix ladder (levels, verify, undo; advanced needs its own unlock;
   a failed verification stops the ladder), history with replay, Beginner / Technical, the Console's Diagnose chip.
   node tests/diagnosetest.js */
const path = require("path"), { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 380, height: 780 }, reducedMotion: "reduce" }); const p = await ctx.newPage();
  p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => {
    let job = { done: true, out: "", code: 0 }; window.__ran = []; window.__probes = []; window.__w = { flask: false, dead: false, pushOk: false };
    const EV = { "ev.arch": "aarch64", "ev.kernel": "6.6.30-android15", "ev.os": "16", "ev.sdk": "36", "ev.termux": "0.119.0", "ev.pwd": "/data/data/com.termux/files/home/p",
      "ev.df.home": "/dev/block/dm-50 236000000 180000000 56000000 77% /data", "ev.df.prefix": "/dev/block/dm-50 236000000 180000000 56000000 77% /data",
      "ev.mem": "MemTotal:       11500000 kB\nMemAvailable:    5200000 kB\nSwapFree:        2000000 kB", "ev.env": "PATH=/data/data/com.termux/files/usr/bin\nHOME=/data/data/com.termux/files/home\nPREFIX=/data/data/com.termux/files/usr",
      "ev.secrets": "GROQ_API_KEY", "ev.tool.path": "/data/data/com.termux/files/usr/bin/tool", "ev.tool.version": "tool 1.2.3" };
    function answer(id) {           /* [output, exit code] of one read-only check in the current world */
      const w = window.__w;
      if (EV[id] != null) return [EV[id], 0];
      if (id === "mi.py.python") return ["/usr/bin/python", 0];
      if (id === "mi.py.import") return w.flask ? ["", 0] : ["ModuleNotFoundError: No module named 'flask'", 1];
      if (id === "mi.py.venv") return ["/usr", 1];
      if (id === "mi.py.pip") return ["pip 25.0", 0];
      if (id === "mi.hdr.found" || id === "mi.hdr.pkg") return ["", 1];
      if (id === "co.cc") return ["/usr/bin/clang", 0];
      if (id === "co.ccv") return ["clang version 20.1.0", 0];
      if (id === "gi.git") return ["/usr/bin/git", 0];
      if (id === "gi.repo") return ["true", 0];
      if (id === "gi.ident") return ["Alen\na@example.com", 0];
      if (id === "gi.clean" || id === "gi.conflict") return ["", 0];
      if (id === "gi.branch") return ["main", 0];
      if (id === "gi.behind") return ["2", 0];
      if (id === "cc.c.have") return ["/usr/bin/clang", 0];
      if (id === "cc.c.warn") return ["", 0];
      if (id === "cc.c.analyze") return [/strcpy\(smallBuffer/.test(window.__lastProbe || "") ? "/data/data/com.termux/files/home/.meridian/check/PH.cpp:9:5: warning: Call to function 'strcpy' is insecure as it does not provide bounding of the memory buffer [security.insecureAPI.strcpy]" : "", 0];
      return ["", 1];
    }
    window.__mf.over["MeridianPhone.startJob"] = function (cmd) {
      cmd = String(cmd);
      if (window.__w.dead) return "busy";
      if (cmd.indexOf("@@MD") >= 0) {
        window.__probes.push(cmd); window.__lastProbe = cmd; let out = "";
        cmd.split("\n").forEach(l => { const m = l.match(/^md (\S+) '/); if (!m) return; const a = answer(m[1]); out += "@@MD " + m[1] + "\n" + a[0] + "\n@@RC " + a[1] + "\n"; });
        job = { done: true, out: out + "@@END\nexit 0", code: 0 }; return "ok";
      }
      window.__ran.push(cmd);
      if (/pip install/.test(cmd)) window.__w.flask = true;
      if (/python app\.py/.test(cmd) && !window.__w.flask) job = { done: true, out: "Traceback (most recent call last):\n  File \"app.py\", line 1, in <module>\n    import flask\nModuleNotFoundError: No module named 'flask'\nexit 1", code: 1 };
      else if (/async function f\(/.test(cmd)) job = { done: true, out: "bash: eval: line 22: syntax error near unexpected token `('\nbash: eval: line 22: `async function f(ids, db) {'\nexit 2", code: 2 };
      else if (/git push/.test(cmd) && !window.__w.pushOk) job = { done: true, out: "To github.com:me/app.git\n ! [rejected]        main -> main (fetch first)\nerror: failed to push some refs to 'github.com:me/app.git'\nexit 1", code: 1 };
      else job = { done: true, out: "fine\nexit 0", code: 0 };
      return "ok";
    };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"), { timeout: 60000 });
  await p.waitForFunction(() => document.documentElement.classList.contains("mfx-on"), null, { timeout: 8000 }).catch(() => { }); await p.waitForTimeout(500);
  const diagnose = async text => { await p.evaluate(t => { const e = document.getElementById("dgin"); e.value = t; e.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("dggo").click(); }, text);
    await p.waitForFunction(() => !!document.querySelector("#dgres .dglad"), null, { timeout: 30000 }).catch(() => { }); await p.waitForTimeout(200); };
  const report = () => p.evaluate(() => { const R = document.getElementById("dgres"), q = s => [...R.querySelectorAll(s)];
    return { id: (R.querySelector(".dghead b") || {}).textContent || "", prob: (R.querySelector(".dgprob b") || {}).textContent || "", contrib: (R.querySelector(".dgprob i") || {}).textContent || "",
      secs: q(".dgsec h3").map(x => x.textContent).join(" | "), trail: q(".dgtrail li").map(li => li.querySelector(".dgm").textContent + " " + li.querySelector("span").textContent.trim()),
      causes: q(".dgcause").map(c => ({ conf: c.querySelector(".dgconf").textContent, text: c.querySelector("b").textContent, note: c.querySelector("small").textContent, ev: [...c.querySelectorAll(".dgev li")].map(x => x.textContent) })),
      nochange: !!R.querySelector(".dgnochange"), fixes: q(".dgfix").map(f => ({ lvl: f.querySelector(".dglv").textContent, title: f.querySelector(".dgfh b").textContent, dl: f.querySelector("dl").innerText.replace(/\s+/g, " "),
        cmd: (f.querySelector("textarea.cmd") || {}).value || "", locked: !!(f.querySelector("textarea.cmd") || {}).readOnly, run: !!f.querySelector("[data-dgrun]:not([disabled])"), runAny: !!f.querySelector("[data-dgrun]"), unlock: !!f.querySelector("[data-dgunlock]"), unlockOff: !!f.querySelector("[data-dgunlock][disabled]"), st: (f.querySelector(".dgst") || {}).textContent || "" })),
      verdict: (R.querySelector(".dgv") || {}).textContent || "", vcls: (R.querySelector(".dgv") || {}).className || "", again: !!R.querySelector("#dgagain"), text: R.innerText }; });

  const nav = await p.evaluate(() => [...document.querySelectorAll('nav[aria-label="Main"] button')].map(x => x.getAttribute("data-view")).join(","));
  ok(/(^|,)diagnose(,|$)/.test(nav) && !/(^|,)build(,|$)/.test(nav), "the tab bar has Diagnose in place of Build", nav);
  await p.evaluate(() => document.querySelector('nav button[data-view="diagnose"]').click()); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.getElementById("dgin") && !!document.getElementById("dggo") && document.getElementById("dglast").disabled && !document.querySelector("[data-dgrun]")), "one field, Diagnose, and Use last failed command (off while nothing failed)");

  /* 1. a missing Python module: confirmed by a check, fixed, verified */
  await diagnose("$ python app.py\nTraceback (most recent call last):\n  File \"app.py\", line 1, in <module>\n    import flask\nModuleNotFoundError: No module named 'flask'\nexit 1");
  let r = await report();
  ok(/^PARALLEL DIAGNOSTIC #PH-\d{4}$/.test(r.id), "the diagnostic has an ID", r.id);
  ok(r.prob === "Something is missing" && /INVESTIGATION \| FINDING \| FIX LADDER/i.test(r.secs), "it names the problem and shows investigation, finding and ladder", r.prob + " :: " + r.secs);
  ok(r.trail.some(t => /^✗ Python can import 'flask' from here/.test(t)) && r.trail.some(t => /^✓ Python is installed/.test(t)) && r.trail.some(t => /^✓ pip is installed/.test(t)), "the trail shows what was checked and how each check ended", r.trail.join(" ; "));
  ok(r.causes.length >= 1 && /HIGH/.test(r.causes[0].conf) && /flask/.test(r.causes[0].text) && /Confirmed by a check/.test(r.causes[0].note) && r.causes[0].ev.some(e => /^error line: .*flask/.test(e)) && r.causes[0].ev.some(e => /^check: .*-> fail/.test(e)), "the top cause is HIGH because a check confirmed it, with its evidence", r.causes[0] && r.causes[0].ev.join(" ; "));
  ok(r.nochange, "it says no changes have been made");
  const f0 = r.fixes.find(f => /pip install/i.test(f.title));
  ok(!!f0 && /REPAIR/i.test(f0.lvl) && /Changes .+ Why .+ Risk low · needs: internet Check after python app\.py Undo .*pip uninstall/.test(f0.dl) && f0.locked && f0.run, "a rung says what it changes, why, the risk, what it needs, the check after it and the undo", f0 && f0.dl.slice(0, 200));
  ok(r.fixes.map(f => f.lvl.replace(/^\d+ · /, "")).join(">").replace(/INSPECT|REPAIR|RECONFIGURE|ADVANCED RECOVERY/gi, m => ({ INSPECT: 0, REPAIR: 1, RECONFIGURE: 2, "ADVANCED RECOVERY": 3 })[m.toUpperCase()]).split(">").every((v, i, a) => i === 0 || Number(a[i - 1]) <= Number(v)), "the ladder goes from the smallest fix to the strongest", r.fixes.map(f => f.lvl).join(" > "));
  const probe = await p.evaluate(() => window.__probes[0] || "");
  ok(/t=\$\{3:-5\}/.test(probe) && /timeout \$t sh -c/.test(probe) && /-ge 20/.test(probe) && !/\b(rm|pkg install|pip install|chmod|kill)\b/.test(probe.replace(/pip --version/g, "")), "the checks are one read-only batch with a time limit each and in total");
  ok(await p.evaluate(() => !window.__ran.some(c => /pip|python app/.test(c))), "nothing ran before Run", (await p.evaluate(() => window.__ran.join(" ## "))).slice(0, 120));
  await p.evaluate(() => [...document.querySelectorAll("#dgres .dgfix")].find(f => /pip install/i.test(f.querySelector(".dgfh b").textContent)).querySelector("[data-dgrun]").click());
  await p.waitForFunction(() => !!document.querySelector("#dgres .dgv"), null, { timeout: 30000 }).catch(() => { });
  r = await report();
  ok(/\bok\b/.test(r.vcls) && /^Fixed and verified/.test(r.verdict) && r.fixes.some(f => /Verified/.test(f.st)) && !r.nochange, "Run runs the fix, verifies it with the failed command and says Fixed and verified", r.verdict);
  ok(await p.evaluate(() => { const u = document.querySelector("#dgres .dgfix.st-verified [data-dgundo]"); return !!u && !document.querySelector("#dgres .dgfix:not(.st-verified) [data-dgundo]"); }), "a step that ran offers Undo; steps that did not run do not");
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem("md-diag-v1"))[0]);
  ok(saved.cases.length === 1 && saved.cases[0].verified === true && saved.cases[0].level === "local" && saved.cases[0].device.arch === "aarch64" && saved.snapshot.facts.os === "16", "the verified fix is kept as a local case with the device it worked on", JSON.stringify(saved.cases[0]).slice(0, 160));

  await p.evaluate(() => document.querySelector("#dgres [data-dgundo]").click());
  await p.waitForFunction(() => /Undone/.test((document.querySelector("#dgres .dgfix .dgst") || {}).textContent || ""), null, { timeout: 30000 }).catch(() => { });
  ok(await p.evaluate(() => window.__ran.some(c => /pip uninstall -y flask/.test(c)) && /Undone/.test(document.querySelector("#dgres .dgfix .dgst").textContent) && !document.querySelector("#dgres .dgv")), "Undo runs the step's undo command and takes back the Fixed verdict");
  /* 2. a build that fails on a missing header: primary = compilation, contributing = something missing */
  await diagnose("$ clang -o app main.c -lssl\nmain.c:3:10: fatal error: 'openssl/ssl.h' file not found\n    3 | #include <openssl/ssl.h>\n      |          ^~~~~~~~~~~~~~~\n1 error generated.\nexit 1");
  r = await report();
  ok(r.prob === "Compilation failed" && /Something is missing/.test(r.contrib), "a failed build with a missing header: Compilation failed, contributing Something is missing", r.prob + " / " + r.contrib);
  ok(r.trail.some(t => /^✓ A C\/C\+\+ compiler is installed/.test(t)) && r.trail.some(t => /^✗ The header openssl\/ssl\.h exists in Termux/.test(t)) && r.trail.some(t => /^✓ Free storage is sufficient/.test(t)), "its trail checks the compiler, storage and the header", r.trail.join(" ; "));
  ok(/HIGH/.test(r.causes[0].conf) && /openssl\/ssl\.h/.test(r.causes[0].text) && r.fixes.some(f => /Install openssl/.test(f.title) && /pkg install -y openssl/.test(f.cmd)), "the cause is the header, and the fix installs the package that carries it", r.causes[0].text);

  /* 3. pasted text with no exit status and a secret in it; Technical view */
  await diagnose("curl: (6) Could not resolve host: api.example.org\nGROQ_API_KEY=gsk_abcdefghijklmnopqrstuvwxyz012345");
  await p.evaluate(() => document.querySelector('#dgres [data-dgmode="advanced"]').click()); await p.waitForTimeout(200);
  r = await report();
  ok(/DIAGNOSTIC SNAPSHOT/i.test(r.secs) && /Exit code\s*unknown/i.test(r.text) && /Not collected/i.test(r.text) && /exit status: the process left none/.test(r.text), "Technical shows the snapshot; a missing exit status is recorded as unknown, not invented");
  ok(!/gsk_abc/.test(r.text) && !/gsk_abc/.test(await p.evaluate(() => localStorage.getItem("md-diag-v1"))) && /GROQ_API_KEY=\[set, value not read\]/.test(await p.evaluate(() => document.getElementById("dgres").textContent)), "secrets are removed from the report and from what is kept");
  ok(/aarch64/.test(r.text) && /Android\s*16 \(API 36\)/.test(r.text) && /Free memory/i.test(r.text) && r.trail.length >= 3, "the snapshot has the phone's facts, and Technical keeps the trail");
  await p.evaluate(() => document.querySelector('#dgres [data-dgmode="beginner"]').click()); await p.waitForTimeout(150);

  /* 4. a rejected push: a fix that does not help stops the ladder; advanced recovery needs its own unlock */
  await p.evaluate(() => exec("Console", "git push", function () { })); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !!document.getElementById("v16diag")), "a failed Console command offers Diagnose");
  await p.evaluate(() => document.getElementById("v16diag").click());
  await p.waitForFunction(() => !!document.querySelector("#dgres .dglad"), null, { timeout: 30000 }).catch(() => { }); await p.waitForTimeout(200);
  r = await report();
  ok(r.prob === "Git and repository" && /HIGH/.test(r.causes[0].conf) && /2 commits behind/.test(r.causes[0].text), "the Console chip opens Diagnose for that command", r.prob + " :: " + (r.causes[0] || {}).text);
  const adv = r.fixes.find(f => /ADVANCED/i.test(f.lvl));
  ok(!!adv && adv.unlock && !adv.runAny && /Risk high/.test(adv.dl), "advanced recovery is locked behind its own tap, with its risk stated", adv && adv.title);
  await p.evaluate(() => [...document.querySelectorAll("#dgres .dgfix")].find(f => /Take the remote/.test(f.querySelector(".dgfh b").textContent)).querySelector("[data-dgrun]").click());
  await p.waitForFunction(() => !!document.querySelector("#dgres .dgv"), null, { timeout: 30000 }).catch(() => { });
  r = await report();
  ok(/\ber\b/.test(r.vcls) && /^Not fixed\. The ladder stopped/.test(r.verdict) && r.again && r.fixes.every(f => !f.run) && r.fixes.find(f => /ADVANCED/i.test(f.lvl)).unlockOff, "a failed verification stops the ladder: no further rung can run, and it returns to diagnosis", r.verdict);
  ok(!(await p.evaluate(() => window.__ran.join(" ## "))).includes("--force"), "the stronger fix was not applied on top of the failed one");

  /* 5. history and replay */
  const hist = await p.evaluate(() => [...document.querySelectorAll(".dghist .dgh")].map(x => x.innerText.replace(/\s+/g, " ")));
  ok(hist.length === 4 && /not fixed/.test(hist[0]) && /PH-0001/.test(hist[3]), "history lists the diagnostics with their outcome", hist.join(" | "));
  await p.evaluate(() => document.querySelectorAll(".dghist .dgh")[3].click()); await p.waitForTimeout(200);
  r = await report();
  ok(/Replay of a saved diagnostic/.test(r.text) && r.prob === "Something is missing" && r.fixes.every(f => !f.runAny) && r.fixes.some(f => /Undone/.test(f.st)), "a saved diagnostic replays exactly, and nothing runs from a replay");

  /* 6. Termux does not answer: nothing is invented */
  await p.evaluate(() => { window.__w.dead = true; });
  await diagnose("$ ./tool\nbash: ./tool: Permission denied\nexit 126");
  r = await report();
  ok(r.trail.length > 0 && r.trail.every(t => /^\?/.test(t) || /outside Android's shared storage/.test(t)) && r.causes.every(c => !/HIGH/.test(c.conf)) && /Not confirmed by a check/.test(r.causes[0].note), "with Termux silent every check is unknown and no cause is called confirmed", r.trail.join(" ; "));
  await p.evaluate(() => { window.__w.dead = false; });

  /* 7. a command pasted where an error belongs: it is offered to be run first, and a failure is then diagnosed from its real output */
  await p.evaluate(() => { const t = document.getElementById("dgin"); t.value = "python app.py"; t.dispatchEvent(new Event("input", { bubbles: true })); window.__w.flask = false; document.getElementById("dggo").click(); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => /This is a command, not an error/.test(document.getElementById("dgres").innerText) && document.getElementById("dgaskcmd").value === "python app.py" && !!document.getElementById("dgrunask") && !document.querySelector("#dgres .dglad")), "a pasted command is not diagnosed as if it were an error; it is offered to be run first");
  await p.evaluate(() => document.getElementById("dgrunask").click());
  await p.waitForFunction(() => !!document.querySelector("#dgres .dglad"), null, { timeout: 30000 }).catch(() => { }); await p.waitForTimeout(200);
  r = await report();
  ok(r.prob === "Something is missing" && /flask/.test((r.causes[0] || {}).text || ""), "after it fails, the diagnosis starts by itself from the real output", r.prob);
  /* 8. the Console is busy: a fix does not start, and that is not called a failed fix */
  await p.evaluate(() => { blocks.__job = { kind: "console", fake: true }; [...document.querySelectorAll("#dgres .dgfix")].find(f => /pip install/i.test(f.querySelector(".dgfh b").textContent)).querySelector("[data-dgrun]").click(); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const o = /still running in the Console/.test((document.querySelector(".toast") || {}).textContent || "") && !document.querySelector("#dgres .dgv") && !document.querySelector("#dgres .dgfix .dgst"); delete blocks.__job; return o; }), "while another command runs, a fix does not start and no verdict is invented");
  /* 9. nothing starts on a tap: Storage opens the run sheet, with what it does and the commands */
  await p.evaluate(() => goNav({ view: "console", more: "menu", openCmd: "" })); await p.waitForTimeout(500);
  const before = await p.evaluate(() => window.__ran.length);
  await p.evaluate(() => { const b = document.querySelector('#v16corner [data-k="store"]'); if (b) b.click(); }); await p.waitForTimeout(300);
  ok(await p.evaluate(n => { const sh = document.getElementById("sheet"); return window.__ran.length === n && sh && !sh.hidden && /termux-setup-storage/.test((document.getElementById("askcmd") || {}).value || "") && /Links the phone's shared folders/.test(sh.innerText); }, before), "Storage shows what it will do and its commands first; nothing has run");
  await p.evaluate(() => document.getElementById("askrun").click()); await p.waitForTimeout(1200);
  const sent = await p.evaluate(() => window.__ran.filter(c => /storage/.test(c)).pop() || ""); if (!/^exec/.test(sent)) console.log("SENT", JSON.stringify(sent.slice(0, 300)));
  ok(/^exec <\/dev\/null\n/.test(sent) && /\[ -d "\$HOME\/storage\/shared" \] && echo "Shared storage is already linked\." \|\| termux-setup-storage/.test(sent), "a job gets no terminal input, and storage is not rebuilt when it is already linked");

  /* 10. source code pasted into Diagnose is checked as code: real tools plus pattern findings, nothing is run as a "fix" */
  const CPP = "#include <cstring>\n#include <iostream>\n\nvoid processBuffer(const char* input) {\n    char smallBuffer[8];\n    int* trackingIds = new int[5];\n\n    // Crashes if input > 7 chars\n    strcpy(smallBuffer, input);\n\n    for (int i = 0; i <= 5; i++) {\n        trackingIds[i] = i * 10;\n    }\n\n    std::cout << smallBuffer << std::endl;\n    // trackingIds is never freed\n}";
  await p.evaluate(() => goNav({ view: "diagnose", more: "menu", openCmd: "" })); await p.waitForTimeout(400);
  const ranBefore = await p.evaluate(() => window.__ran.length);
  const codeCheck = async text => { await p.evaluate(t => { const e = document.getElementById("dgin"); e.value = t; e.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById(document.getElementById("dgcodeagain") ? "dgcodeagain" : "dggo").click(); }, text);
    await p.waitForFunction(() => !!document.querySelector("#dgres #dgcodeagain") && !document.querySelector("#dgres .dgwait"), null, { timeout: 30000 }).catch(() => { }); await p.waitForTimeout(250);
    return p.evaluate(() => { const R = document.getElementById("dgres"); return { head: (R.querySelector(".dghead b") || {}).textContent || "", lang: (R.querySelector(".dgprob b") || {}).textContent || "", trail: [...R.querySelectorAll(".dgtrail li")].map(li => li.querySelector(".dgm").textContent + " " + li.querySelector("span").textContent.trim()),
      finds: [...R.querySelectorAll(".dgfind")].map(f => f.querySelector("em").textContent + " | " + f.querySelector(".dgconf").textContent + " | " + f.querySelector("b").textContent + " | " + ((f.querySelector(".dghow") || {}).textContent || "")), text: R.innerText, ladder: !!R.querySelector("[data-dgrun]") }; }); };
  let c = await codeCheck(CPP);
  ok(/^PARALLEL CODE CHECK #PH-\d{4}$/.test(c.head) && c.lang === "C++" && /checked as code, not run as a command/.test(c.text), "pasted C++ is recognised as source code and checked as code", c.head + " · " + c.lang);
  ok(c.trail.some(t => /^✓ The clang compiler is installed/.test(t)) && c.trail.some(t => /^✗ clang's static analyzer.*1 finding/.test(t)) && c.trail.some(t => /^✓ Known-mistake patterns/.test(t)), "the trail names the real tools that ran", c.trail.join(" ; "));
  ok(c.finds.some(f => /line 9 \| TOOL: clang analyzer \| Call to function 'strcpy' is insecure/.test(f)) && c.finds.some(f => /BUG · line 11 \| PATTERN \| The loop writes one past the end of 'trackingIds'.*Fix.*i < 5/.test(f)) && c.finds.some(f => /WARNING · line 6 \| PATTERN \| 'trackingIds' is allocated with new and never freed/.test(f)), "findings carry the line, where they come from (TOOL or PATTERN) and how to fix them", c.finds.length + " findings");
  ok(/No changes have been made\. Parallel does not rewrite your code/.test(c.text) && !c.ladder && await p.evaluate(n => window.__ran.length === n, ranBefore), "nothing is run as a fix and the code is not rewritten");
  c = await codeCheck("#include <iostream>\n#include <string>\n#include <vector>\n\nvoid processBuffer(const std::string& input) {\n    std::vector<int> trackingIds(5);\n    for (int i = 0; i < 5; i++) {\n        trackingIds[i] = i * 10;\n    }\n    std::cout << input << std::endl;\n}");
  ok(/Before: 4 findings\. Now: 0\./.test(c.text) && /found nothing/.test(c.text) && /not proof the code is correct/.test(c.text), "after the code is corrected, Check again shows the findings gone, without claiming the code is proven correct", (c.text.match(/Before:[^\n]*/) || [""])[0]);
  /* 11. source code typed into the Console: no shell "fix"; the long command opens and closes; a session can be deleted */
  await p.evaluate(src => { exec("Console", src, function () { }); }, "async function f(ids, db) {\n    const out = [];\n    ids.forEach(async (id) => {\n        out.push(await db.get(id));\n    });\n    return out;\n}");
  await p.waitForTimeout(1500);
  const con = await p.evaluate(() => ({ code: !!document.getElementById("v16code"), rule: !!document.getElementById("v16run"), note: (document.querySelector(".v16codenote") || {}).textContent || "", more: ([...document.querySelectorAll(".cmdmore")].pop() || {}).textContent || "", shown: ([...document.querySelectorAll(".line")].pop() || {}).innerText || "" }));
  ok(con.code && !con.rule && /JavaScript source code, not a shell command/.test(con.note), "code typed into the Console is named as code and offered the code check, not a shell fix", con.note);
  ok(/5 more lines/.test(con.more) && !/return out/.test(con.shown), "a long command shows two lines and a small button for the rest", con.more);
  await p.evaluate(() => [...document.querySelectorAll(".cmdmore")].pop().click()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => { const l = [...document.querySelectorAll(".line")].pop(); return /return out/.test(l.innerText) && /show less/.test(l.querySelector(".cmdmore").textContent); }), "the button opens the whole command and offers to close it again");
  await p.evaluate(() => [...document.querySelectorAll(".cmdmore")].pop().click()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !/return out/.test([...document.querySelectorAll(".line")].pop().innerText)), "and closes it");
  await p.evaluate(() => document.getElementById("v16code").click());
  await p.waitForFunction(() => !!document.querySelector("#dgres #dgcodeagain"), null, { timeout: 30000 }).catch(() => { });
  ok(await p.evaluate(() => /PARALLEL CODE CHECK/.test(document.getElementById("dgres").innerText) && /forEach does not wait for an async callback/.test(document.getElementById("dgres").innerText)), "Check this code opens the code check for it");
  await p.evaluate(() => { const e = document.getElementById("dgin"); e.value = 'const API_KEY = "sk_live_998877665544332211";\nfunction a() {\n  return fetch("/x?k=" + API_KEY);\n}'; e.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("dgcodeagain").click(); });
  await p.waitForFunction(() => /A secret is written into the code/.test(document.getElementById("dgres").innerText), null, { timeout: 30000 }).catch(() => { }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => /A secret is written into the code \(API_KEY\)/.test(document.getElementById("dgres").innerText) && !/sk_live_9988/.test(document.getElementById("dgres").innerText) && !/sk_live_9988/.test(localStorage.getItem("md-diag-v1"))), "a key found in code is reported without repeating it, and is not kept in history");
  ok(await p.evaluate(() => !!document.getElementById("dgnew") && !!document.getElementById("dgwipe")), "Diagnose has New and Clear history");
  await p.evaluate(() => document.getElementById("dgnew").click()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.getElementById("dgin").value === "" && /The report appears here/.test(document.getElementById("dgres").innerText)), "New empties the field and the report");
  await p.evaluate(() => { goNav({ view: "console", more: "menu", openCmd: "" }); }); await p.waitForTimeout(400);
  await p.evaluate(() => { sessions.push([]); sessionNames.push("Session 2"); sessionIx = 1; blocks = sessions[1]; saveSessions(); render(); }); await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById("delses").click()); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find(x => x.textContent.trim() === "Delete" && x.id !== "delses" && x.offsetParent); if (b) b.click(); }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => sessions.length === 1 && sessionIx === 0), "a Console session can be deleted");


  /* Owner's 340px page checks: local time, wrapped output, content-sized commands, plural grammar and fixed tab label. */
  await p.evaluate(() => goNav({ view: "diagnose", more: "menu", openCmd: "" })); await p.waitForTimeout(300);
  await p.evaluate(() => {
    dg.phase = ""; dg.replay = false; dg.unlocked = {};
    dg.rec = { snapshot: { id: "PH-3400", at: "2026-11-15T19:00:00.000Z", cmd: "curl https://github.com", keyLine: "curl: (6) Could not resolve host: github.com", cwd: "", missing: ["CPU architecture: not collected"], facts: { env: {}, secretNames: [] }, exit: null, signal: null, cascade: 0, out: "" },
      cls: { primary: "network", contributing: [] }, checks: [], finding: { causes: [] },
      fixes: [{ level: "repair", title: "Completed check", changes: "Changes nothing.", why: "Verified.", risk: "none", perms: "none", cmd: "true", verify: "true", status: "verified", tail: "" },
        { level: "repair", title: "Unused next step", changes: "Not needed.", why: "The first step passed.", risk: "low", perms: "none", cmd: "echo next", verify: "", status: "", tail: "" }],
      verdict: { ok: true, text: "Fixed and verified." }, cases: [] };
    dgPaint();
  });
  await p.setViewportSize({ width: 340, height: 780 }); await p.waitForTimeout(150);
  ok(await p.evaluate(() => /2026-11-15 20:00/.test(document.querySelector("#dgres .dghead span").textContent) || document.querySelector("#dgres .dghead span").textContent === new Date("2026-11-15T19:00:00.000Z").getFullYear() + "-11-15 " + String(new Date("2026-11-15T19:00:00.000Z").getHours()).padStart(2,"0") + ":00"),
    "diagnostic header renders the timestamp in local time");
  ok(await p.evaluate(() => /1 piece of evidence could not be collected/.test(document.getElementById("dgres").innerText)),
    "one missing evidence item uses singular grammar");
  ok(await p.evaluate(() => !!document.querySelector("#dgres .dgother summary") && document.querySelector("#dgres .dgother summary").textContent === "Other steps (not needed)"),
    "verified fixes fold later ladder steps under Other steps (not needed)");
  ok(await p.evaluate(() => { const s = document.createElement("pre"); s.className = "dgtail"; s.textContent = "x".repeat(400); document.querySelector("#dgres").appendChild(s); const cs = getComputedStyle(s); const good = cs.whiteSpace === "pre-wrap" && cs.overflowWrap === "anywhere"; s.remove(); return good; }),
    "long diagnostic output wraps inside the report");
  ok(await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = cmdField("ls", ' data-test-short="1"'); const x = d.querySelector("textarea"); return x.rows === 1 && parseInt(x.style.height, 10) <= 50; }),
    "one-line command boxes use a one-line height");
  ok(await p.evaluate(() => { const b = document.querySelector('nav button[data-view="apis"]'); return !!b && b.textContent.includes("APIs") && !b.textContent.includes("API Platforms"); }),
    "the bottom tab label is APIs at 340px");

  /* Plan: the tools to install are under Plan, steps are locked $ commands */
  await p.evaluate(() => goNav({ view: "plan", more: "menu", openCmd: "" })); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelectorAll("#pmcats details[data-bcat]").length >= 5 && !!document.querySelector("#pmcats details[data-bcat] .pmit[data-shelf]")), "Plan lists the tools to install (the old Build page)");
  await p.evaluate(() => showSteps(["pkg install -y git", "git --version"])); await p.waitForTimeout(200);
  ok(await p.evaluate(() => [...document.querySelectorAll("#steps textarea[data-step]")].every(t => t.readOnly && t.parentNode.classList.contains("cmdlock") && !!t.parentNode.querySelector(".cmdps")) && document.querySelectorAll("#steps textarea[data-step]").length === 2), "plan steps are locked $ commands");
  ok(!errs.length, "no page errors", errs.join(" | ").slice(0, 300));
  await b.close(); console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
