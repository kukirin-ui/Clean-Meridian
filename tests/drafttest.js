/* 3.0.00: speculative decoding without a second model by default (chat.js draftFind / draftFlags / specOpts). Auto = the
   MTP head when the file has one, plus n-gram; a separate draft model only when the owner picks "Draft model only"
   (llama.cpp issue #23126: on a shared-memory Vulkan GPU the draft runs behind the main model, no gain; discussion
   #22473: Qwen3.5-0.8B as draft only regressed). The start script runs in a real shell against a stand-in llama-server
   that refuses the flags a test names (REFUSE), as llama.cpp's common/arg.cpp words it.
   1. Auto: no draft model even with Qwen3.5-0.8B in the folder. 2. Draft model only: the smallest same-family file of
      1.5B or less, with its own settings (-ngld, -td, -tbd, -Cd, -ctkd/-ctvd, --spec-draft-p-min 0.75, n-max 3).
   3. Fallbacks for refused flags, each with a NOTE. 4. An MTP head wins; Off sends nothing.
   5. Fit counts a draft's memory only when a draft is used; Auto-tweak never probes for a draft.
   node tests/drafttest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
function shellRun(script, env) {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "draft-")), bin = path.join(T, "bin");
  fs.mkdirSync(bin); fs.mkdirSync(path.join(T, ".meridian"));
  const w = (n, s) => { fs.writeFileSync(path.join(bin, n), "#!/bin/sh\n" + s + "\n"); fs.chmodSync(path.join(bin, n), 0o755); };
  w("llama-server", 'echo "ARGS $*" >> "$HOME/args.log"\nfor r in $REFUSE; do for a in "$@"; do [ "$a" = "$r" ] && { echo "error: invalid argument: $r"; exit 1; }; done; done\ntouch "$HOME/up"; sleep 4');
  w("curl", 'case "$*" in *health*) [ -f "$HOME/up" ] && echo "{\\"status\\":\\"ok\\"}";; *props*) echo "{\\"n_ctx\\":8192}";; *lora-adapters*) echo "[]";; esac; true');
  ["setsid", "termux-wake-lock", "pkill", "taskset"].forEach((n) => w(n, n === "setsid" ? '"$@"' : "true"));
  w("nohup", '"$@"');
  fs.writeFileSync(path.join(T, "s.sh"), script);
  let out = ""; try { out = execFileSync("sh", [path.join(T, "s.sh")], { env: Object.assign({}, process.env, { HOME: T, PATH: bin + ":" + process.env.PATH }, env || {}), timeout: 90000 }).toString(); } catch (e) { out = String(e.stdout || "") + "\nEXIT " + e.status; }
  let args = ""; try { args = fs.readFileSync(path.join(T, "args.log"), "utf8"); } catch (e) { }
  return { out, args, all: args.trim().split("\n"), last: args.trim().split("\n").pop() || "" };
}

(async () => {
  const MD = fs.mkdtempSync(path.join(os.tmpdir(), "draft-models-"));
  const put = (n, bytes, body) => { const f = path.join(MD, n); fs.writeFileSync(f, (body || "GGUF....blk.0.attn_q.weight").padEnd(bytes, "x")); return f; };
  const big = put("Qwen3.5-4B-Q4_K_M.gguf", 4000), mtp = put("Qwen3.5-9B-Q4_K_M.gguf", 4000, "GGUF....nextn.eh_proj blk.0");
  const d08 = put("Qwen3.5-0.8B-Q4_K_M.gguf", 900); put("Qwen3.5-1.5B-Q4_K_M.gguf", 1500); put("Qwen3.5-2B-Q4_K_M.gguf", 1200);
  put("Qwen3.5-0.8B.chat.lora.gguf", 100); put("mmproj-Qwen3.5-0.8B-F16.gguf", 50); put("Qwen3.5-0.8B-mmproj-F16.gguf", 60); put("Llama-3.2-1B-Q4_K_M.gguf", 80);
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "auto", mesh: { on: true, dir: MD, models: [model("a1", "Qwen3.5-4B", 4, { file: big, bytes: 2.7e9, tune: { threads: "4" } }), model("a2", "Qwen3.5-9B", 9, { file: mtp, bytes: 5.6e9 })], loaded: "" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);

  const S = await p.evaluate(() => {
    const m = X.mesh.models[0], m9 = X.mesh.models[1], set = (t) => { m.tune = Object.assign({ threads: "4" }, t); return meshScript(m); };
    return { auto: set({}), gpu: set({ spec: "draft" }), cpu: set({ spec: "draft", backend: "cpu", ctk: "q8_0", tb: "6" }), pin: set({ spec: "draft", backend: "cpu", cores: "4-7" }), off: set({ spec: "off" }), mtp: meshScript(m9), known: draftFor(m) };
  });
  ok(S.known === null, "the 0.8B was never added to Chat (it is only in the folder)");
  const r0 = shellRun(S.auto);
  ok(!/-md |draft-simple/.test(r0.last) && !/NOTE draft model found/.test(r0.out) && /--spec-type ngram-simple /.test(r0.last), "Auto (the default): no draft model even with Qwen3.5-0.8B in the folder, only n-gram", r0.last.replace(MD, "~"));
  const r1 = shellRun(S.gpu);
  ok(/NOTE draft model found in .*: Qwen3\.5-0\.8B-Q4_K_M\.gguf/.test(r1.out) && r1.last.indexOf("-md " + d08) >= 0, "Draft model only: Qwen3.5-0.8B-Q4_K_M.gguf in the models folder is found for Qwen3.5-4B", r1.out.split("\n").filter((l) => /NOTE/.test(l)).join(" / "));
  ok(!/1\.5B|2B|lora|mmproj|Llama/i.test(r1.last.replace(big, "").split(MD).join("~").replace(/--slot-save-path \S+/g, ""))   /* not the random temp folder's name (it once was draft-2Bj9bA) */, "the smallest same-family file wins; 1.5B, 2B, adapters, mmproj and other families are never the draft", r1.last.replace(MD, "~"));
  ok(/--spec-type draft-simple /.test(r1.last) && /--spec-draft-n-max 3 /.test(r1.last) && / -ngld 99 -td 4 /.test(r1.last) && /--spec-draft-p-min 0\.75/.test(r1.last), "GPU: the draft runs on the GPU too (-ngld 99), same threads (-td 4), drafts stop under 75% (--spec-draft-p-min 0.75), up to 3 tokens", r1.last.replace(MD, "~"));
  const r2 = shellRun(S.cpu);
  ok(/ -ngld 0 -td 4 -tbd 6 -ctkd q8_0 -ctvd q8_0 /.test(r2.last) && /taskset -c 4-7/.test(S.pin), "CPU only: -ngld 0 and the main model's threads and KV type for the draft; its cores are the whole server's (taskset)", r2.last.replace(MD, "~"));
  const r3 = shellRun(S.gpu, { REFUSE: "-ngld" });
  ok(r3.all.length === 2 && /-md /.test(r3.last) && !/-ngld|-td |--spec-draft-p-min/.test(r3.last) && /--spec-draft-n-max 3/.test(r3.last) && /NOTE this llama-server refused the draft model settings/.test(r3.out), "a refused draft setting drops the settings only; the draft model stays", r3.last.replace(MD, "~"));
  const r4 = shellRun(S.gpu, { REFUSE: "--spec-type" });
  ok(/-md \S+ --draft-max 3/.test(r4.last) && !/--spec-type/.test(r4.last) && /older than the speculative options/.test(r4.out), "a build before the rename gets -md and --draft-max", r4.last.replace(MD, "~"));
  const r5 = shellRun(S.gpu, { REFUSE: "--spec-type --draft-max" });
  ok(!/-md |--spec/.test(r5.last) && /started without it/.test(r5.out) && !/EXIT/.test(r5.out), "a build that knows neither starts without speculative decoding (and still starts)", r5.last.replace(MD, "~"));
  const r6 = shellRun(S.mtp), r7 = shellRun(S.off);
  ok(/--spec-type draft-mtp,ngram-simple/.test(r6.last) && !/-md /.test(r6.last), "an MTP head in the model file wins over a draft model", r6.last.replace(MD, "~"));
  ok(!/--spec|-md /.test(r7.last), "Off sends nothing for speculative decoding");
  const solo = await p.evaluate(() => { const m = X.mesh.models[0], f = m.file; const out = []; m.file = f.replace("Qwen3.5-4B", "Solo-30B"); out.push(meshScript(m)); m.file = f.replace("Qwen3.5-4B", "Qwen3.5-0.8B"); out.push(meshScript(m)); m.file = f; return out; });
  const syn = solo.map((sc) => { try { execFileSync("sh", ["-n", "-c", sc]); return "ok"; } catch (e) { return "bad"; } });
  ok(syn.join() === "ok,ok", "start scripts stay valid shell when no draft can exist or none is found", syn.join());

  /* 5. Fit and Auto-tweak */
  const F = await p.evaluate(() => { const m = X.mesh.models[0]; m.draftSeen = { file: X.mesh.dir + "/Qwen3.5-0.8B-Q4_K_M.gguf", bytes: 5.3e8 };
    m.tune = { threads: "4" }; const a = fitEstimate(m, 8192, "f16").spec; m.tune = { threads: "4", spec: "draft" }; const b2 = fitEstimate(m, 8192, "f16").spec; m.tune = { threads: "4" }; return { a, b2 }; });
  ok(F.a === 0 && F.b2 > 5.3e8, "Fit counts a draft model's memory only when Draft model only is picked", JSON.stringify(F));
  const D = await p.evaluate(() => MeridianAutoTune.DETECT);
  ok(!/DRAFT|draft/i.test(D), "Auto-tweak never probes for or turns on a draft model");
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
