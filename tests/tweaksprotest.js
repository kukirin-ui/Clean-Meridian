/* 3.0.00: Chat's Tweaks in sections, with Build, Drivers and Presets (tweaks-pro.js) and every llama-server option.
   1. Tweaks shows one section at a time under a bar that stays at the top; models found on the phone are in a drawer.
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

  /* 1. sections */
  await show("models");
  const A = await p.evaluate(() => ({ tabs: [...document.querySelectorAll("[data-pgsec]")].map((x) => x.getAttribute("data-pgsec")), sticky: getComputedStyle(document.querySelector(".pg-secbar")).position,
    llama: !!document.querySelector('details[data-pgopen="llama"]'), found: document.querySelector('details[data-pgopen="found"]'), slots: !!document.querySelector(".pw-card[data-pwopen]") }));
  ok(A.tabs.length === 12 && A.tabs[0] === "models" && A.tabs[2] === "search" && A.tabs.indexOf("ports") < 0 && A.sticky === "sticky" && A.slots && !A.llama, "Tweaks in sections: a sticky bar of 12 (Ports first, its cards and windows; Search model after llama.cpp), Ports alone on screen", A.tabs.join(","));
  ok(A.found !== null, "models found on the phone wait in a drawer");
  await p.click('[data-pgsec="run"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector('details[data-pgopen="llama"][open]') && !document.querySelector(".pw-card") && X.tweaksSec === "run"), "a tab shows its section, open, and is remembered");

  /* 2. build */
  await show("build");
  const B = await p.evaluate(() => {
    const pre = () => document.querySelector('[data-tpopen="b-cmd"] pre').textContent;
    const before = /GGML_CPU_KLEIDIAI=OFF/.test(pre());
    const k = document.querySelector('[data-tpb="kleidi"]'); k.checked = true; k.dispatchEvent(new Event("change"));
    const after = /GGML_CPU_KLEIDIAI=ON/.test(pre());
    const v = document.querySelector('[data-tpb="allvar"]'); v.checked = true; v.dispatchEvent(new Event("change"));
    const blocked = document.getElementById("tpbuild").disabled && /loadable modules/.test(document.body.innerText);
    const v2 = document.querySelector('[data-tpb="allvar"]'); v2.checked = false; v2.dispatchEvent(new Event("change"));
    return { before, after, blocked, open: document.getElementById("tpbuild").disabled === false, script: TweaksPro.launch(TweaksPro.script(TweaksPro.cfg())), status: TweaksPro.status };
  });
  ok(B.before && B.after, "a switch changes the exact CMake line shown");
  ok(B.blocked && B.open, "a combination upstream refuses blocks Build now until it is fixed");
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
    const m = X.mesh.models[0]; m.tune = Object.assign({}, m.tune, { ot: "blk\\.(1[0-9])\\.ffn_.*_exps=CPU", tb: "8", kvu: "on", ropes: "yarn", seed: "42", miro: "2", dev: "Vulkan0;rm -rf", sme: "2" });
    const sc = meshScript(m); return { opts: meshOpts(meshTuneFor(m)), sc };
  });
  ok(/-ot blk\\\.\(1\[0-9\]\)\\\.ffn_\.\*_exps=CPU/.test(R.opts) && /-tb 8/.test(R.opts) && /--kv-unified/.test(R.opts) && /--rope-scaling yarn/.test(R.opts) && /-s 42/.test(R.opts) && /--mirostat 2/.test(R.opts) && !/--device/.test(R.opts),
    "each new option becomes exactly its flag; a value in the wrong form is left out", R.opts);
  fs.writeFileSync(path.join(os.tmpdir(), "tp-start.sh"), R.sc);
  let shOk = true; try { execFileSync("sh", ["-n", path.join(os.tmpdir(), "tp-start.sh")]); } catch (e) { shOk = false; }
  ok(shOk && /set -f/.test(R.sc) && /use_build/.test(R.sc) && /\.meridian\/env/.test(R.sc) && /GGML_KLEIDIAI_SME=2/.test(R.sc), "the start uses your build, drivers and SME2, without globbing, and is valid shell");

  /* 4. presets */
  await show("presets");
  const P = await p.evaluate(() => {
    document.getElementById("tpname").value = "Fast 4B"; document.getElementById("tpsave").click();
    const saved = TweaksPro.saved().map((x) => x.name);
    const i = TweaksPro.builtin.findIndex((x) => /MoE/.test(x.name)); document.querySelector('[data-tpload="' + i + '"]').click();
    const m = X.mesh.models.find((x) => x.id === "a1");
    const bad = TweaksPro.clean({ name: "x", run: { ctx: "8192" }, build: { gen: "rm -rf", vulkan: "yes", targets: ["llama-server", "evil"] }, env: { GGML_VK_DISABLE_F16: "1; rm" }, driver: "evil" });
    return { saved, ot: m.tune.ot, msg: document.body.innerText.match(/"MoE[^"]*" loaded[^.]*/), bad };
  });
  ok(P.saved.includes("Fast 4B"), "Save keeps the setup under its name");
  ok(P.ot === "exps=CPU" && P.msg, "a built-in preset loads onto the model in focus", P.msg && P.msg[0]);
  ok(P.bad.run.ctx === "8192" && !("gen" in P.bad.build) && P.bad.build.vulkan === true && P.bad.build.targets.join() === "llama-server" && !P.bad.env.GGML_VK_DISABLE_F16 && !P.bad.driver,
    "an imported preset keeps only known parts with valid values", JSON.stringify(P.bad));
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
