/* 3.0.33 Tweaks › Ports (apps/chat/web/ports-page.js): every model port is its own pod (~/.meridian/ports/<port>) with
   its own llama.cpp and driver.
   1. Tweaks › Ports shows the four ports with their roles (as port cards, 3.0.34).
   2. A start on a port carries that port's pod after the family settings (so the pod wins); another port's start does not.
   3. For real in a shell (a fake HOME): each port's build preset (8080/8081 GPU, 8082/8085 CPU) and its ensure.sh: a preset
      built once is copied into the pod and recorded, a preset not built yet starts one background build and the start
      goes on, a failed build is not retried by a start but by Build now, "Termux package" leaves the pod empty; the status
      read sees the pod's build, the preset's state and a running server's memory and page reads; every script is valid
      shell.
   4. The guards (3.0.33): presets static and not native; a pod drops other library paths; a build that is not static or
      does not start is not taken; a model whose architecture the llama-server does not know is not started.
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

  /* 1 (3.0.34: the ports are cards in Tweaks › Ports, each opening its window, port-windows.js) */
  await p.evaluate(() => { drawerOpen = false; PhonePage.section("models"); xsheet = "phone"; paint(); }); await p.waitForTimeout(400);
  const A = await p.evaluate(() => ({ pods: [...document.querySelectorAll(".pw-card[data-ptport]")].map((x) => x.getAttribute("data-ptport")), text: (document.getElementById("pwcards") || {}).textContent || "" }));
  ok(A.pods.join(",") === "8080,8081,8082,8085,8089", "1 Tweaks › Ports shows the five ports (8085 embedding, 8089 reranker: 3.0.37)", A.pods.join(","));
  ok(/Master/.test(A.text) && /Worker/.test(A.text) && /Embedding/.test(A.text) && /Reranker/.test(A.text), "1 each with its role");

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
  const P = await p.evaluate(() => {
    const M = MeridianPorts;
    return { st: M.statusScript(), e81: M.writeEnsure(8081) + "sh $HOME/.meridian/ports/8081/ensure.sh", e85: M.writeEnsure(8085) + "sh $HOME/.meridian/ports/8085/ensure.sh",
      f85: M.writeEnsure(8085) + "FORCE=1 sh $HOME/.meridian/ports/8085/ensure.sh", radv: M.useDriver(8080, "radv"), sys: M.useDriver(8080, "system"),
      prof: [8080, 8081, 8082, 8085].map(M.profile).join(), kg: M.key(M.buildCfg("gpu")), kc: M.key(M.buildCfg("cpu")), static: !M.buildCfg("gpu").shared && M.buildCfg("gpu").vulkan && !M.buildCfg("cpu").vulkan };
  });
  for (const [k, s] of Object.entries(P)) { if (typeof s !== "string" || !/\n/.test(s)) continue; try { execFileSync("bash", ["-n"], { input: s }); ok(true, "3 " + k + " is valid shell"); } catch (e) { ok(false, "3 " + k + " is valid shell", String(e.stderr)); } }
  ok(P.prof === "gpu,gpu,cpu,cpu" && P.kg !== P.kc && P.static, "3 presets: 8080/8081 GPU, 8082/8085 CPU, two different static builds", P.prof + " " + P.kg + " " + P.kc);
  ok(/vulkan-loader-generic/.test(P.radv) && !/pkg install[^\n]*vulkan-loader-generic/.test(P.radv) && /drivers\/khronos/.test(P.radv), "3 RADV keeps the Khronos loader in its own folder, never installed over Android's");

  const H = fs.mkdtempSync(path.join(os.tmpdir(), "ports-")), SB = path.join(H, "stub"); fs.mkdirSync(SB);
  /* stand-ins: every package is there (dpkg), the source fetch fails (git), so a build here fails fast and never downloads */
  for (const [n, body] of Object.entries({ dpkg: "exit 0", git: "exit 1", "termux-wake-lock": "exit 0", "termux-wake-unlock": "exit 0" })) { fs.writeFileSync(path.join(SB, n), "#!/bin/sh\n" + body + "\n"); fs.chmodSync(path.join(SB, n), 0o755); }
  const env = { HOME: H, PATH: SB + ":" + process.env.PATH };
  /* the GPU preset was built before: a stand-in llama-server answers --version */
  const GB = path.join(H, ".meridian/builds", P.kg, "bin"); fs.mkdirSync(GB, { recursive: true });
  fs.writeFileSync(path.join(GB, "llama-server"), '#!/bin/bash\n[ "$1" = --version ] && { echo "version: 9999 (abc1234)"; exit 0; }\nsleep 30\n'); fs.chmodSync(path.join(GB, "llama-server"), 0o755);
  fs.writeFileSync(path.join(H, ".meridian/builds", P.kg, "commit"), "abc1234\n");
  const o1 = sh(P.e81, env), bj = () => { try { return fs.readFileSync(path.join(H, ".meridian/ports/8081/build.json"), "utf8"); } catch (e) { return ""; } };
  ok(/copied in/.test(o1) && fs.existsSync(path.join(H, ".meridian/ports/8081/bin/llama-server")) && bj().includes('"key":"' + P.kg + '"') && bj().includes('"commit":"abc1234"'), "3 a built preset is copied into the pod and recorded", o1.trim());
  ok(/OK port 8081: own build/.test(sh(P.e81, env)) && !/copied/.test(sh(P.e81, env)), "3 the next start finds it in place");
  const o3 = sh(P.e85, env);
  ok(/BUILDING port 8085/.test(o3) && /this start uses package/.test(o3), "3 a preset not built yet: one background build starts, the start goes on with the package", o3.trim());
  const st85 = () => { try { return fs.readFileSync(path.join(H, ".meridian/builds", P.kc, "state"), "utf8"); } catch (e) { return ""; } };
  for (let i = 0; i < 50 && !/^EXIT/.test(st85()); i++) await new Promise((r) => setTimeout(r, 200));
  ok(/^EXIT [1-9]/.test(st85()) && !fs.existsSync(path.join(H, ".meridian/builds/.lock")) && !fs.existsSync(path.join(H, ".meridian/builds", P.kc, "bin")), "3 a failed build leaves no bin and frees the lock", st85().trim());
  ok(/NOTE port 8085: the last CPU build \(no Vulkan\) failed/.test(sh(P.e85, env)), "3 a start does not retry a failed build");
  ok(/BUILDING port 8085/.test(sh(P.f85, env)), "3 Build now (FORCE=1) tries again");
  for (let i = 0; i < 50 && !/^EXIT/.test(st85()); i++) await new Promise((r) => setTimeout(r, 200));
  const parse = (out) => p.evaluate((o) => MeridianPorts.parse(o), out);
  const st1 = await parse(sh(P.st, env));
  ok(/9999/.test(st1["8081"].bin) && st1["8081"].bstate === "ready" && st1["8081"].build.commit === "abc1234" && st1["8080"].bin === "package" && st1["8080"].bstate === "ready" && st1["8085"].bstate === "failed",
    "3 the status: 8081 runs its own build, 8080's GPU preset is ready to copy, 8085's build failed", JSON.stringify([st1["8081"].bstate, st1["8080"].bstate, st1["8085"].bstate]));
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
  const PK = await p.evaluate(() => { MeridianPorts.setProfile(8081, "package"); const s = MeridianPorts.writeEnsure(8081) + "sh $HOME/.meridian/ports/8081/ensure.sh"; MeridianPorts.setProfile(8081, "gpu"); return s; });
  ok(/Termux package/.test(sh(PK, env)) && !fs.existsSync(path.join(H, ".meridian/ports/8081/bin")), "3 Termux package: the pod's own build is removed");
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
  /* 4 (3.0.33) the guards against yesterday's crash: presets never native, always static; a pod's start drops every other
     library path; a build that is not static or does not start is not taken; a model whose architecture the llama-server
     does not know is not started, and says why */
  const G = await p.evaluate(() => {
    const M = MeridianPorts, g = M.buildCfg("gpu"), c = M.buildCfg("cpu"), m = X.mesh.models[0];
    return { g: { native: g.native, arch: g.arch, shared: g.shared }, c: { native: c.native, arch: c.arch, shared: c.shared },
      env: M.env(8081), ens: M.ensure(8080), start: meshScript(m, { port: 8081, kill: " " }) };
  });
  ok(G.g.native === false && G.c.native === false && G.g.arch === "armv8.6-a+fp16" && G.g.shared === false && G.c.shared === false,
    "4 the GPU and CPU presets build static, not native, for armv8.6-a+fp16", JSON.stringify([G.g, G.c]));
  ok(/llama-server \]; then export PATH="\$PD\/bin:\$PATH"; unset LD_LIBRARY_PATH; fi/.test(G.env), "4 a pod with its own build drops every other library path before its driver's env");
  {
    const T = fs.mkdtempSync(path.join(os.tmpdir(), "podguard-")), S = path.join(T, "S"); fs.mkdirSync(S, { recursive: true }); fs.mkdirSync(path.join(T, ".meridian", "builds"), { recursive: true });
    const go = Buffer.from(G.ens.match(/echo (\S+) \| base64 -d > "\$S\/go\.sh"/)[1], "base64").toString();
    const run = (body) => { fs.rmSync(path.join(S, "bin"), { recursive: true, force: true }); fs.writeFileSync(path.join(S, "run.sh"), body); fs.writeFileSync(path.join(S, "go.sh"), go.replace(/^S=.*$/m, "S=" + S));
      sh("sh " + path.join(S, "go.sh") + " || true", { HOME: T }); return { state: fs.readFileSync(path.join(S, "state"), "utf8").trim(), bin: fs.existsSync(path.join(S, "bin", "llama-server")) }; };
    const mk = (txt) => 'mkdir -p bin.new; printf \'#!/bin/sh\\n' + txt + '\\n\' > bin.new/llama-server; chmod +x bin.new/llama-server; echo "COMMIT abc"\n';
    const a = run(mk("# needs libllama.so"));
    ok(/^EXIT 8 /.test(a.state) && !a.bin, "4 a build that names libllama.so (not static) is not taken", a.state);
    const b2 = run(mk("exit 3"));
    ok(/^EXIT 7 /.test(b2.state) && !b2.bin, "4 a build whose llama-server does not start is not taken", b2.state);
    const c2 = run(mk("echo version 1"));
    ok(/^EXIT 0 /.test(c2.state) && c2.bin, "4 a static build that starts is taken", c2.state);
    const lines = G.start.split("\n"), i = lines.findIndex((l) => /^ARCH=\$\(/.test(l)), arch = lines.slice(i, i + 3).join("\n");
    const B = path.join(T, "b"); fs.mkdirSync(B);
    const gguf = (a) => { const s2 = (x) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(x.length)); return Buffer.concat([b, Buffer.from(x)]); };
      const u = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
      return Buffer.concat([Buffer.from("GGUF"), u(3), Buffer.alloc(16), s2("general.architecture"), u(8), s2(a), Buffer.alloc(64)]); };
    fs.writeFileSync(path.join(T, "m.gguf"), gguf("minicpm5_moe"));
    fs.writeFileSync(path.join(B, "llama-server"), "#!/bin/sh\n# knows: llama qwen3\n"); fs.chmodSync(path.join(B, "llama-server"), 0o755);
    let o1 = ""; try { o1 = sh('F="' + T + '/m.gguf"\n' + arch + '\necho STARTS', { PATH: B + ":" + process.env.PATH }); } catch (e) { o1 = String(e.stdout || "") + " exit " + e.status; }
    ok(/ARCH_UNKNOWN minicpm5_moe /.test(o1) && /exit 4/.test(o1) && !/STARTS/.test(o1), "4 a model whose architecture the llama-server does not know is not started", o1.trim());
    fs.writeFileSync(path.join(B, "llama-server"), "#!/bin/sh\n# knows: llama qwen3 minicpm5_moe\n");
    let o2 = ""; try { o2 = sh('F="' + T + '/m.gguf"\n' + arch + '\necho STARTS', { PATH: B + ":" + process.env.PATH }); } catch (e) { o2 = String(e.stdout || "") + " exit " + e.status; }
    ok(/STARTS/.test(o2), "4 one that knows it starts", o2.trim());
    fs.rmSync(T, { recursive: true, force: true });
  }
  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close(); fs.rmSync(H, { recursive: true, force: true });
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
