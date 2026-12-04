/* Chat 3.0.32 Tweaks › Build, "Keep it only where it is faster" (the owner's llama-max.sh): after the build the script
   benches the build against Termux's package on the CPU and on the GPU (empty chat and 2K tokens, the model's own threads
   and cores) and writes ~/.meridian/use_build with where it won; a model start then uses the build only there.
   The comparison part of the real script runs here in sh, with fake llama-bench programs.
   node tests/buildkeeptest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" && !c ? "  | " + x : "")); if (!c) fails++; };

/* a fake llama-bench: CPU (-ngl 0) and GPU speeds from its environment, a log of how it was called */
const fake = (cpu, gpu) => `#!/bin/sh
echo "$0 $*" >> "$HOME/calls.log"
ngl=0; prev=""; for a in "$@"; do [ "$prev" = "-ngl" ] && ngl=$a; prev=$a; done
if [ "$ngl" = 0 ]; then v=${cpu}; else v=${gpu}; fi
for d in 0 2048; do echo "{\\"n_prompt\\": 256, \\"n_gen\\": 0, \\"n_depth\\": $d, \\"avg_ts\\": $v}"; echo "{\\"n_prompt\\": 0, \\"n_gen\\": 64, \\"n_depth\\": $d, \\"avg_ts\\": $v}"; done
`;
function run(part, cpuOld, gpuOld, cpuNew, gpuNew) {
  const H = fs.mkdtempSync(path.join(os.tmpdir(), "bk-")), P = path.join(H, "usr");
  fs.mkdirSync(path.join(P, "bin"), { recursive: true }); fs.mkdirSync(path.join(H, ".meridian/bin"), { recursive: true });
  fs.writeFileSync(path.join(P, "bin/llama-bench"), fake(cpuOld, gpuOld), { mode: 0o755 });
  fs.writeFileSync(path.join(H, ".meridian/bin/llama-bench"), fake(cpuNew, gpuNew), { mode: 0o755 });
  fs.writeFileSync(path.join(H, "model.gguf"), "GGUF");
  const bin = path.join(H, "bin"); fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, "sleep"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
  fs.writeFileSync(path.join(bin, "timeout"), '#!/bin/sh\nshift; exec "$@"\n', { mode: 0o755 });
  fs.writeFileSync(path.join(bin, "taskset"), '#!/bin/sh\necho "taskset $1 $2" >> "$HOME/calls.log"; shift 2; exec "$@"\n', { mode: 0o755 });
  if (process.env.BK_DEBUG) console.log(part);
  const out = execFileSync("sh", ["-c", part.replace(/'\/MODEL'/g, "'" + path.join(H, "model.gguf") + "'")], { env: { HOME: H, PREFIX: P, PATH: bin + ":" + process.env.PATH }, encoding: "utf8" });
  const ub = fs.existsSync(path.join(H, ".meridian/use_build")) ? fs.readFileSync(path.join(H, ".meridian/use_build"), "utf8").trim() : null;
  return { out, ub, calls: fs.readFileSync(path.join(H, "calls.log"), "utf8"), H };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "off" } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const S = await p.evaluate(() => {
    const b = Object.assign({}, TweaksPro.cfg(), { keep: true, vulkan: true, targets: ["llama-server", "llama-bench", "llama-cli"] });
    const cmp = { file: "/MODEL", name: "Qwen3.5-0.8B", threads: 3, cores: "6-8", ngl: 40 };
    const full = TweaksPro.script(b, cmp), none = TweaksPro.script(Object.assign({}, b, { keep: false }), cmp);
    const env = { cpu: llamaEnv({ backend: "cpu" }), gpu: llamaEnv({ backend: "gpu" }) };
    return { full, none, env, def: TweaksPro.cats.find(c => c.id === "src").items.find(i => i.k === "keep").def };
  });
  const part = S.full.slice(S.full.indexOf("set +e"));
  ok(S.def === true && /STEP compare/.test(S.full) && !/STEP compare/.test(S.none), "the comparison is on by default and runs after the build");

  /* the S26 as the owner measured it: the build wins on the CPU (x2.9), loses on the GPU */
  const r1 = run(part, 100, 2000, 290, 1600);
  ok(r1.ub === "cpu" && /CPU x2\.90, GPU x0\.80/.test(r1.out), "CPU faster, GPU slower: the build runs CPU models only", r1.ub + " | " + r1.out.trim().split("\n").pop());
  ok(/-t 3 -ngl 0 /.test(r1.calls) && /-t 3 -ngl 40 /.test(r1.calls) && /-d 0,2048/.test(r1.calls) && /taskset -c 6-8/.test(r1.calls), "it measures on the model's own cores, threads and GPU layers, empty chat and 2K", r1.calls.split("\n")[0]);
  const r2 = run(part, 100, 2000, 120, 2100);
  ok(r2.ub === "all", "faster on both: the build runs everywhere", r2.ub);
  const r3 = run(part, 100, 2000, 90, 1500);
  ok(r3.ub === null && /not faster/.test(r3.out), "slower on both: Termux's package keeps running the models", r3.ub + " " + r3.out.trim().split("\n").pop());

  /* a model start reads it */
  const H = fs.mkdtempSync(path.join(os.tmpdir(), "bk-env-")); fs.mkdirSync(path.join(H, ".meridian/bin"), { recursive: true });
  fs.writeFileSync(path.join(H, ".meridian/bin/llama-server"), "#!/bin/sh\n", { mode: 0o755 });
  const pathFor = (env, ub) => { if (ub === null) { try { fs.unlinkSync(path.join(H, ".meridian/use_build")); } catch (e) { } } else fs.writeFileSync(path.join(H, ".meridian/use_build"), ub);
    return execFileSync("sh", ["-c", env + '\necho "$PATH"'], { env: { HOME: H, PATH: "/usr/bin:/bin" }, encoding: "utf8" }).trim(); };
  const has = (s) => s.indexOf(path.join(H, ".meridian/bin")) === 0;
  ok(has(pathFor(S.env.cpu, "cpu")) && !has(pathFor(S.env.gpu, "cpu")), "use_build \"cpu\": a CPU model starts on the build, a GPU model on the package");
  ok(has(pathFor(S.env.cpu, "")) && has(pathFor(S.env.gpu, "")), "an empty use_build (Run my build switched on by hand): everywhere, as before");
  ok(!has(pathFor(S.env.cpu, null)) && !has(pathFor(S.env.gpu, null)), "no use_build: the package everywhere");
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
