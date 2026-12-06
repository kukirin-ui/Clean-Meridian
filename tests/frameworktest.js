/* 3.0.37 the Framework: Chat › Tweaks › Framework, how each port is kept (always, on demand, by hand) and put to sleep.
   1. The page: the Chat ports with their keep and minutes, 8085 always, the processes from docs/ports.json as chains; one
      screen; a change is the owner's choice and reaches Core in the engine record (prm.engine "framework").
   2. The start scripts: Chat writes how each port starts to ~/.meridian/ports/<port>/start.sh (the old engine/ goes), the
      idle watcher and each port's minutes; every server Chat starts launches its watcher when it is up.
   3. The watcher for real (sh, a llama-server stand-in): it stops the server after its idle minutes, never at 0 minutes,
      and not while requests come in.
   node tests/frameworktest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync, spawn } = require("child_process");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { mesh: { on: true, models: [model("a1", "Qwen3.5-4B", 4.5), model("b1", "K2-Horizon-4B", 5.1)], loaded: "a1" }, pipe: { v: 2, fixer: "a1", helper: "b1", up: {}, sig: {}, nctx: {}, ran: {} } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);

  /* 1. the page */
  const A = await p.evaluate(() => {
    drawerOpen = false; PhonePage.section("pipe"); X.pipeSeg = "fw"; xsheet = "phone"; paint();
    const pg = document.querySelector(".tw-page"), text = pg.textContent;
    const keeps = [...document.querySelectorAll("[data-fwkeep]")].map((x) => x.getAttribute("data-fwkeep") + "=" + x.value).join();
    const sel = document.querySelector('[data-fwkeep="8081"]'); sel.value = "always"; sel.dispatchEvent(new Event("change"));
    const idle = document.querySelector('[data-fwidle="8082"]'); idle.value = "7"; idle.dispatchEvent(new Event("change"));
    const bad = document.querySelector('[data-fwidle="8082"]'); bad.value = "x;rm"; bad.dispatchEvent(new Event("change"));
    return { text, keeps, over: pg.scrollHeight - pg.clientHeight, tab: document.querySelector("[data-pgsec=pipe]").textContent, fw: brainState().framework, own: X.framework };
  });
  ok(A.tab === "Framework" && A.keeps === "8080=demand,8081=demand,8082=demand,8089=demand", "Tweaks › Framework: the Chat ports with how each is kept (docs/ports.json)", A.tab + " " + A.keeps);
  ok(/8085 · Embedding/.test(A.text) && /Always/.test(A.text), "8085 is always up (Core keeps search by meaning)");
  ok(/Diagnose/.test(A.text) && /Debugger → Search → Line 1 8081\/8080 → Sandbox → Line 2 8081 → Line 3 8082/.test(A.text) && /Lab · alone/.test(A.text) && /Coder/.test(A.text) && /Aurora/.test(A.text),
    "the processes are chains of tools and the ports their jobs take", (A.text.match(/Debugger[^.]*?8082/) || [""])[0]);
  ok(A.over <= 0, "one screen, no scrolling", A.over);
  ok(A.fw && A.fw[8081].keep === "always" && A.fw[8081].idle === 0 && A.fw[8082].keep === "demand" && A.fw[8082].idle === 7 && A.own[8082].idle === 7,
    "a change is the owner's choice and goes to Core with the engine record; a bad minute value is refused", JSON.stringify(A.fw));

  /* 2. the start scripts */
  const S = await p.evaluate(() => ({ w: wakeWrite() + startFile(8080, meshScript(X.mesh.models[0])) + startFile(8081, roleScript("helper", X.mesh.models[1])) + 'rm -f "$HOME/.meridian/ports/8082/start.sh"\n', base: wakeWrite().length,
    m: meshScript(X.mesh.models[0]), r: roleScript("helper", X.mesh.models[1]), sync: (fwSyncSoon.toString().match(/startFile\(/g) || []).length }));
  ok(S.base < 6000 && S.sync >= 2, "every job carries only the small base; the start scripts are written per port (startDetached, fwSyncSoon)", S.base + " characters");
  const dec = (w, port) => { const m = w.match(new RegExp("printf %s '([A-Za-z0-9+/=]+)' \\| base64 -d > \"\\$HOME/\\.meridian/ports/" + port + "/start\\.sh\"")); return m ? Buffer.from(m[1], "base64").toString("utf8") : ""; };
  ok(/rm -rf "\$HOME\/\.meridian\/engine"/.test(S.w) && /ports\/idle-watch\.sh/.test(S.w) && /echo 7 > "\$HOME\/\.meridian\/ports\/8082\/idle"/.test(S.w) && /echo 0 > "\$HOME\/\.meridian\/ports\/8081\/idle"/.test(S.w),
    "Chat writes the watcher and each port's minutes; the old engine/ scripts go");
  const s80 = dec(S.w, 8080), s81 = dec(S.w, 8081);
  ok(/--port 8080 /.test(s80) && /--port 8081 /.test(s81) && /rm -f "\$HOME\/\.meridian\/ports\/8082\/start\.sh"/.test(S.w), "8080 and 8081 start as Chat starts them; 8082 has no model, so no start", s81.length);
  ok(/idle-watch\.sh; \[ -f "\$W" \] && \(setsid nohup sh "\$W" 8080 "\$L"/.test(S.m) && /sh "\$W" 8081 "\$L"/.test(S.r), "every server Chat starts launches its watcher once it is up");
  for (const [n, sc] of [["wake", S.w], ["8080", s80]]) { const f = path.join(os.tmpdir(), "fw-" + n + ".sh"); fs.writeFileSync(f, sc); let good = true; try { execFileSync("sh", ["-n", f]); } catch (e) { good = false; } ok(good, "valid shell: " + n); }

  /* 2b. a start runs detached for real: start.sh is written, runs in the background, its output and exit come to files */
  const L = await p.evaluate(async () => { window.__mf.calls.length = 0; await startDetached(18184, "echo NOTE hello; sleep 1; echo READY"); const c = window.__mf.calls.find((x) => x.method === "startJob"); return c ? String(c.args[0]) : ""; });
  { const T2 = fs.mkdtempSync(path.join(os.tmpdir(), "fwstart-")), H = path.join(T2, "home"); fs.mkdirSync(H);
    let launched = ""; try { launched = execFileSync("sh", ["-c", L], { env: Object.assign({}, process.env, { HOME: H }), encoding: "utf8" }); } catch (e) { launched = String(e.stdout || e.message); }
    const D = path.join(H, ".meridian/ports/18184"); let st = ""; for (let i = 0; i < 30 && !st; i++) { await sleep(200); try { st = fs.readFileSync(path.join(D, "start.end"), "utf8"); } catch (e) { } }
    const out = fs.existsSync(path.join(D, "start.out")) ? fs.readFileSync(path.join(D, "start.out"), "utf8") : "";
    ok(/STARTED/.test(launched) && /^EXIT 0/.test(st) && /NOTE hello/.test(out) && /READY/.test(out) && fs.existsSync(path.join(D, "start.sh")),
      "a model start runs detached from its port's start.sh; its output and exit land in start.out and start.end", JSON.stringify({ launched: launched.trim().slice(-20), st: st.trim(), out: out.trim() }));
    fs.rmSync(T2, { recursive: true, force: true }); }

  /* 3. the watcher for real */
  const W = await p.evaluate(() => IDLE_WATCH);
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "fw-")), HOME = path.join(T, "home"), BIN = path.join(T, "bin");
  fs.mkdirSync(path.join(HOME, ".meridian/ports"), { recursive: true }); fs.mkdirSync(BIN);
  fs.writeFileSync(path.join(HOME, ".meridian/ports/idle-watch.sh"), W);
  fs.writeFileSync(path.join(BIN, "llama-server"), "#!/bin/sh\nwhile :; do sleep 1; done\n"); fs.chmodSync(path.join(BIN, "llama-server"), 0o755);
  fs.writeFileSync(path.join(BIN, "curl"), "#!/bin/sh\nexit 7\n"); fs.chmodSync(path.join(BIN, "curl"), 0o755);
  const env = Object.assign({}, process.env, { HOME, PATH: BIN + ":" + process.env.PATH, MERIDIAN_WATCH_S: "1" });
  const run = async (port, idle, posts) => {
    const D = path.join(HOME, ".meridian/ports", String(port)), L = path.join(T, "log" + port); fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(path.join(D, "idle"), String(idle)); fs.writeFileSync(L, "");
    const srv = spawn(path.join(BIN, "llama-server"), ["--port", String(port), ""], { env, stdio: "ignore" });
    const w = spawn("sh", [path.join(HOME, ".meridian/ports/idle-watch.sh"), String(port), L], { env, stdio: "ignore" });
    let n = 0; const t = posts ? setInterval(() => fs.appendFileSync(L, "srv log_server_r: request: POST /v1/chat/completions 127.0.0.1 200 " + (n++) + "\n"), 400) : 0;
    await sleep(posts ? 4500 : 4200); if (t) clearInterval(t);
    const alive = srv.exitCode === null && srv.signalCode === null;
    try { srv.kill(); } catch (e) { } try { w.kill(); } catch (e) { }
    return { alive, log: fs.existsSync(path.join(D, "sleep.log")) ? fs.readFileSync(path.join(D, "sleep.log"), "utf8") : "" };
  };
  const r1 = await run(18181, 2, false), r2 = await run(18182, 0, false), r3 = await run(18183, 2, true);
  ok(!r1.alive && /port 18181 slept after 2 idle minutes/.test(r1.log), "after its idle minutes without a request the server is stopped, and that is logged", r1.log.trim());
  ok(r2.alive && !r2.log, "0 minutes: it never sleeps");
  ok(r3.alive && !r3.log, "while requests come in it stays up");
  fs.rmSync(T, { recursive: true, force: true });

  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
