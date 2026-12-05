/* 3.0.33 Tweaks › Ports (apps/chat/web/ports-page.js): every model port is its own pod (~/.meridian/ports/<port>) with
   its own llama.cpp and driver.
   1. Tweaks › Ports shows the four ports with their roles.
   2. A start on a port carries that port's pod after the family settings (so the pod wins); another port's start does not.
   3. For real in a shell (a fake HOME): "Use my build" copies the family build into the pod and records it, the status read
      sees the pod's own build and a running server's memory and page reads, "Use the package" removes it; the RADV driver
      script and every other script are valid shell.
   node tests/portstest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync, spawn } = require("child_process");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const sh = (script, env) => execFileSync("bash", ["-c", script], { env: Object.assign({}, process.env, env || {}), encoding: "utf8" });

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { mesh: { models: [model("a1", "Qwen3.5-4B", 2.7)], loaded: "a1" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);

  /* 1 */
  await p.evaluate(() => { drawerOpen = false; PhonePage.section("ports"); xsheet = "phone"; paint(); }); await p.waitForTimeout(400);
  const A = await p.evaluate(() => ({ pods: [...document.querySelectorAll("[data-ptport]")].map((x) => x.getAttribute("data-ptport")), text: (document.getElementById("ptcard") || {}).textContent || "" }));
  ok(A.pods.join(",") === "8080,8081,8082,8085", "1 Tweaks › Ports shows the four ports", A.pods.join(","));
  ok(/Master/.test(A.text) && /Worker and backup/.test(A.text) && /Search model/.test(A.text), "1 each with its role");

  /* 2 */
  const S = await p.evaluate(() => {
    const m = X.mesh.models[0], tu = meshTuneFor(m);
    return { e81: llamaEnv(tu, 8081), e0: llamaEnv(tu), s81: meshScript(m, { port: 8081, kill: " " }), s80: meshScript(m) };
  });
  const famAt = S.e81.indexOf(".meridian/env"), podAt = S.e81.indexOf(".meridian/ports/8081");
  ok(podAt > famAt && famAt >= 0, "2 a start on 8081 adds its pod after the family settings, so the pod wins");
  ok(!/\.meridian\/ports\//.test(S.e0), "2 without a port nothing changes");
  ok(/ports\/8081/.test(S.s81) && /--port 8081 /.test(S.s81) && /ports\/8080/.test(S.s80) && !/ports\/8081/.test(S.s80), "2 each port's start carries its own pod and no other");
  for (const [k, s] of Object.entries({ s81: S.s81, s80: S.s80 })) { try { execFileSync("bash", ["-n"], { input: s }); ok(true, "2 the start script is valid shell (" + k + ")"); } catch (e) { ok(false, "2 the start script is valid shell (" + k + ")", String(e.stderr)); } }

  /* 3 */
  const P = await p.evaluate(() => ({ st: MeridianPorts.statusScript(), build: MeridianPorts.useBuild(8081), pkg: MeridianPorts.usePackage(8081), radv: MeridianPorts.useDriver(8080, "radv"), sys: MeridianPorts.useDriver(8080, "system") }));
  for (const [k, s] of Object.entries(P)) { try { execFileSync("bash", ["-n"], { input: s }); ok(true, "3 " + k + " is valid shell"); } catch (e) { ok(false, "3 " + k + " is valid shell", String(e.stderr)); } }
  ok(/vulkan-loader-generic/.test(P.radv) && !/pkg install[^\n]*vulkan-loader-generic/.test(P.radv) && /drivers\/khronos/.test(P.radv), "3 RADV keeps the Khronos loader in its own folder, never installed over Android's");

  const H = fs.mkdtempSync(path.join(os.tmpdir(), "ports-")), FB = path.join(H, ".meridian/bin"); fs.mkdirSync(FB, { recursive: true });
  /* a stand-in llama-server: answers --version, else sleeps with a command line that names its port */
  fs.writeFileSync(path.join(FB, "llama-server"), '#!/bin/bash\n[ "$1" = --version ] && { echo "version: 9999 (abc1234)"; exit 0; }\nexec -a llama-server sleep 30\n'); fs.chmodSync(path.join(FB, "llama-server"), 0o755);
  fs.mkdirSync(path.join(H, ".meridian/build"), { recursive: true }); fs.writeFileSync(path.join(H, ".meridian/build/log"), "STEP source\nCOMMIT abc1234\n");
  const env = { HOME: H };
  const o1 = sh(P.build, env);
  ok(/DONE/.test(o1) && fs.existsSync(path.join(H, ".meridian/ports/8081/bin/llama-server")) && /"commit":"abc1234"/.test(fs.readFileSync(path.join(H, ".meridian/ports/8081/build.json"), "utf8")), "3 Use my build copies the family build into the pod and records its commit", o1.trim());
  const parse = (out) => p.evaluate((o) => MeridianPorts.parse(o), out);
  const st1 = await parse(sh(P.st, env));
  ok(/9999/.test(st1["8081"].bin) && st1["8080"].bin === "package" && st1["8081"].build.commit === "abc1234", "3 the status sees 8081's own build and 8080 on the package", JSON.stringify(st1["8081"]));
  /* a running server on 8081: memory and page reads from /proc */
  const fake = path.join(H, "llama-server"); fs.writeFileSync(fake, "#!/bin/bash\nsleep 30\n"); fs.chmodSync(fake, 0o755);   /* its process name is llama-server */
  const srv = spawn(fake, ["--port", "8081"], { detached: true, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 400));
  const st2 = await parse(sh(P.st, env));
  ok(st2["8081"].pid > 0 && st2["8081"].anon >= 0 && st2["8081"].file > 0, "3 a running 8081: its pid and its memory read from /proc", JSON.stringify(st2["8081"]));
  await new Promise((r) => setTimeout(r, 1100));   /* the rate is per second: the next read a second later */
  const st3 = await parse(sh(P.st, env));
  ok(st3["8081"].rate !== null && st3["8081"].rate >= 0, "3 the second read gives page reads per second", String(st3["8081"].rate));
  try { process.kill(-srv.pid); } catch (e) { try { srv.kill(); } catch (x) { } }
  sh(P.pkg, env);
  ok(!fs.existsSync(path.join(H, ".meridian/ports/8081/bin")), "3 Use the package removes the pod's own build");
  const o2 = sh(P.sys, env);
  ok(/# driver system/.test(fs.readFileSync(path.join(H, ".meridian/ports/8080/env"), "utf8")) && /DONE/.test(o2), "3 Android's driver is written for 8080");

  /* role presets: cores and threads only where the model has none, only on a 10-core Xclipse phone */
  const RP = await p.evaluate(() => {
    const P = MeridianPorts, m = X.mesh.models[0], keep = window.xclipse;
    Object.defineProperty(navigator, "hardwareConcurrency", { value: 10, configurable: true });
    window.xclipse = () => true;
    const a = meshScript(Object.assign({}, m, { tune: {} }), { port: 8081, kill: " " }), b = meshScript(Object.assign({}, m, { tune: { cores: "6-7" } }), { port: 8081, kill: " " });
    window.xclipse = () => false; const c = meshScript(Object.assign({}, m, { tune: {} }), { port: 8081, kill: " " }); window.xclipse = keep;
    return { r1: P.role(8081, {}, true), r2: P.role(8081, { cores: "6-9" }, true), r3: P.role(8081, {}, false), r4: P.role(8085, {}, true), a: /taskset -c 2-5"/.test(a), b: /taskset -c 6-7"/.test(b) && !/2-5/.test(b), c: !/taskset -c/.test(c) };
  });
  ok(JSON.stringify(RP.r1) === '{"cores":"2-5","threads":4}' && JSON.stringify(RP.r2) === "{}" && JSON.stringify(RP.r3) === "{}" && JSON.stringify(RP.r4) === "{}", "role preset fills only empty cores/threads, only on a 10-core Xclipse phone; 8085 keeps Core's own", JSON.stringify(RP));
  ok(RP.a && RP.b && RP.c, "Seat 2's start script runs on cores 2-5 by its preset; the model's own cores win; other phones are untouched");
  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close(); fs.rmSync(H, { recursive: true, force: true });
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
