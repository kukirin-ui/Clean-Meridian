/* 3.0.00: Chat's Tweaks, with Build, Drivers and Presets (tweaks-pro.js) and every llama-server option.
   1. 3.0.35: five places (Ports, llama.cpp, Auto-tweak, Pipeline, Guard), each on one screen without scrolling, no drawers.
   2. Build: a switch changes the exact commands; a combination upstream refuses blocks Build now; the build script runs for
      real in a shell (with stand-ins for pkg, git and cmake) from tools to the programs in ~/.meridian/bin, detached, and the
      status read back says done.
   3. llama.cpp: the new options become exactly their flags, the start script uses the chosen build, driver and SME2, and it
      is valid shell.
   4. Presets: save the setup, load a built-in onto the model in focus, import refuses what is not a preset.
   node tests/tweaksprotest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { mesh: { models: [model("a1", "Qwen3.5-4B", 4.5), model("b1", "K2-Horizon-4B", 5.1)], loaded: "a1",
    scan: { list: [{ path: "/sdcard/Download/Gemma-4-E2B.gguf", bytes: 2.1e9 }] } }, pipe: { fixer: "a1" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  const show = async (s) => { await p.evaluate((s) => { drawerOpen = false; PhonePage.section(s); xsheet = "phone"; paint(); }, s); await p.waitForTimeout(300); };

  /* 1. five places, one screen each (3.0.35) */
  await show("models");
  const A = await p.evaluate(() => ({ tabs: [...document.querySelectorAll("[data-pgsec]")].map((x) => x.getAttribute("data-pgsec")).join(), tiles: document.querySelectorAll(".pw-card.mini").length,
    found: !!document.querySelector('[data-pgfp="found"]'), drawers: document.querySelectorAll(".tw3 details").length }));
  ok(A.tabs === "models,llama,auto,pipe,guard" && A.tiles >= 4 && A.drawers === 0, "Tweaks: five places, the ports as tiles, no drawers", A.tabs + " " + A.tiles);
  ok(A.found, "models found on the phone open as a fast pick");
  await p.click('[data-pgsec="llama"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector(".tw-llama") && !document.querySelector(".pw-card") && X.tweaksSec === "llama"), "a tab shows its place and is remembered");
  for (const [s, sg, rn] of [["models"], ["llama", "run", "basic"], ["llama", "run", "adv"], ["llama", "build"], ["llama", "drivers"], ["llama", "presets"], ["auto"], ["pipe"], ["guard"]]) {
    const o = await p.evaluate(([s, sg, rn]) => { X.tweaksSec = s; if (sg) X.llamaSeg = sg; if (rn) X.llamaRun = rn; paint(); const pg = document.querySelector(".tw-page"); return { over: pg.scrollHeight - pg.clientHeight, bottom: pg.getBoundingClientRect().bottom, vh: innerHeight, n: pg.querySelectorAll(".tw-opt").length, fp: !!pg.querySelector("[data-tlfp]") && sg === "run" }; }, [s, sg, rn]);
    ok(o.over <= 0 && o.bottom <= o.vh + 1 && !o.fp, "one screen, no scrolling: " + s + (sg ? " › " + sg : "") + (rn ? " › " + rn + " (" + o.n + " options)" : ""), JSON.stringify(o));
  }

  /* 2. build */
  await show("build");
  const B = await p.evaluate(() => {
    const line = () => TweaksPro.cmakeArgs(TweaksPro.cfg()).join(" ");
    const before = /GGML_CPU_KLEIDIAI=OFF/.test(line());
    const k = document.querySelector('[data-twb="kleidi"]'); k.checked = true; k.dispatchEvent(new Event("change", { bubbles: true }));
    const after = /GGML_CPU_KLEIDIAI=ON/.test(line()) && !!document.querySelector('.tw-opt.saved[data-twk="b.kleidi"]');
    document.querySelector('[data-tlfp="cmake"]').click(); document.querySelector('[data-tlfpg="cpu"]').click();
    const v = document.querySelector('[data-twb="allvar"]'); v.checked = true; v.dispatchEvent(new Event("change", { bubbles: true }));
    document.querySelector("[data-tlfpx]").click();
    const blocked = /loadable modules/.test(document.querySelector(".tw-llama").innerText);
    MeridianPorts.setProfile(8080, "mine"); paint(); const dis = document.querySelector('[data-pwbld="8080|now"]').disabled;
    const v2 = document.querySelector('[data-tlfp="cmake"]'); v2.click(); document.querySelector('[data-tlfpg="cpu"]').click();
    const v3 = document.querySelector('[data-twb="allvar"]'); v3.checked = false; v3.dispatchEvent(new Event("change", { bubbles: true }));
    const open = document.querySelector('[data-pwbld="8080|now"]').disabled === false;
    return { before, after, blocked: blocked && dis, open, script: TweaksPro.launch(TweaksPro.script(TweaksPro.cfg())), status: TweaksPro.status };
  });
  ok(B.before && B.after, "a switch changes the exact CMake line, and its row says saved");
  ok(B.blocked && B.open, "a combination upstream refuses blocks Build now on a Mine port until it is fixed");
  /* the scripts for real: stand-ins for pkg, dpkg, git and cmake, a temporary HOME */
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "tp-")), BIN = path.join(T, "bin"), HOME = path.join(T, "home"); fs.mkdirSync(BIN); fs.mkdirSync(HOME);
  const put = (n, s) => { fs.writeFileSync(path.join(BIN, n), "#!/bin/sh\n" + s); fs.chmodSync(path.join(BIN, n), 0o755); };
  put("dpkg", 'case "$2" in git|cmake|clang) exit 0;; esac; exit 1\n'); put("pkg", 'echo "$*" >> $HOME/pkg.log\n');
  put("git", 'case "$1" in clone) mkdir -p "$5/.git";; rev-parse) echo 0a1b2c3;; esac\n');
  put("cmake", 'echo "$*" >> $HOME/cmake.log\ncase "$1" in --build) mkdir -p "$2/bin"; for t in llama-server llama-cli llama-bench libggml.so; do printf "#!/bin/sh\\necho version 1\\n" > "$2/bin/$t"; chmod +x "$2/bin/$t"; done;; esac\n');
  put("termux-wake-lock", "true\n"); put("termux-wake-unlock", "true\n");
  const env = Object.assign({}, process.env, { HOME, PATH: BIN + ":" + process.env.PATH });
  const started = execFileSync("sh", ["-c", B.script], { env, encoding: "utf8" });
  let st = ""; for (let i = 0; i < 40 && !/EXIT/.test(st); i++) { execFileSync("sleep", ["0.25"]); st = execFileSync("sh", ["-c", B.status], { env, encoding: "utf8" }); }
  const parsed = await p.evaluate((o) => TweaksPro.parse(o), st);
  const cm = fs.readFileSync(path.join(HOME, "cmake.log"), "utf8");
  ok(/STARTED/.test(started) && parsed.state === "done" && ["llama-server", "llama-cli", "llama-bench", "libggml.so"].every((x) => parsed.bins.includes(x)) && /COMMIT 0a1b2c3/.test(parsed.steps.join(" ")),
    "the build runs detached from tools to ~/.meridian/bin, and its status reads done", parsed.state + " " + parsed.bins.join(","));
  ok(/-DGGML_CPU_KLEIDIAI=ON/.test(cm) && /-DGGML_VULKAN=ON/.test(cm) && /--target llama-server llama-cli llama-bench/.test(cm) && /ccache/.test(fs.readFileSync(path.join(HOME, "pkg.log"), "utf8")), "CMake got the chosen switches and targets; missing packages were installed");
  fs.rmSync(T, { recursive: true, force: true });

  /* 3. llama.cpp options -> flags, and the start script */
  const R = await p.evaluate(() => {
    const m = X.mesh.models[0]; m.tune = Object.assign({}, m.tune, { tb: "8", ropes: "2", prio: "2", poll: "100", cpustrict: "on", temp: "0.3", topk: "x", ncmoe: "12", sme: "2" });
    const sc = meshScript(m);
    const old = { v37: 0, cpumask: "0x3c0", ot: "exps=CPU", seed: "42", ropes: "yarn" }; tuneMigrate(old);
    return { opts: meshOpts(meshTuneFor(m)), sc, old };
  });
  ok(/-tb 8/.test(R.opts) && /--rope-scaling yarn --rope-scale 2/.test(R.opts) && /--prio 2/.test(R.opts) && /--poll 100/.test(R.opts) && /--cpu-strict 1/.test(R.opts) && /--temp 0\.3/.test(R.opts) && !/--top-k/.test(R.opts) && /--n-cpu-moe 12/.test(R.opts),
    "each merged option becomes exactly its flags; a value in the wrong form is left out", R.opts);
  ok(R.old.cores === "6-9" && !("cpumask" in R.old) && !("ot" in R.old) && !("seed" in R.old) && !("ropes" in R.old), "settings from before 3.0.37 move in once: the CPU mask becomes Cores, the dropped options go", JSON.stringify(R.old));
  fs.writeFileSync(path.join(os.tmpdir(), "tp-start.sh"), R.sc);
  let shOk = true; try { execFileSync("sh", ["-n", path.join(os.tmpdir(), "tp-start.sh")]); } catch (e) { shOk = false; }
  ok(shOk && /set -f/.test(R.sc) && /use_build/.test(R.sc) && /\.meridian\/env/.test(R.sc) && /GGML_KLEIDIAI_SME=2/.test(R.sc), "the start uses your build, drivers and SME2, without globbing, and is valid shell");

  /* 4. presets */
  await show("presets");
  const P = await p.evaluate(() => {
    document.getElementById("twpname").value = "Fast 4B"; document.querySelector("[data-twsave]").click();
    const saved = TweaksPro.saved().map((x) => x.name);
    const i = TweaksPro.builtin.findIndex((x) => /MoE/.test(x.name)); document.querySelector('[data-twload="' + i + '"]').click();
    const m = X.mesh.models.find((x) => x.id === "a1");
    const bad = TweaksPro.clean({ name: "x", run: { ctx: "8192" }, build: { gen: "rm -rf", vulkan: "yes", targets: ["llama-server", "evil"] }, env: { GGML_VK_DISABLE_F16: "1; rm" }, driver: "evil" });
    return { saved, moe: m.tune.moe === "" && m.tune.ncmoe === "" && m.tune.ngl === 99, msg: document.body.innerText.match(/"MoE[^"]*" loaded[^.]*/), bad };
  });
  ok(P.saved.includes("Fast 4B"), "Save keeps the setup under its name");
  ok(P.moe && P.msg, "a built-in preset loads onto the model in focus", P.msg && P.msg[0]);
  ok(P.bad.run.ctx === "8192" && !("gen" in P.bad.build) && P.bad.build.vulkan === true && P.bad.build.targets.join() === "llama-server" && !P.bad.env.GGML_VK_DISABLE_F16 && !P.bad.driver,
    "an imported preset keeps only known parts with valid values", JSON.stringify(P.bad));
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
