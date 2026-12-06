/* 3.0.00: Chat's speed work on Tweaks (llama.cpp, CPU, Drivers), checked in the page and with the start script run in a real
   shell against stand-ins for llama-server and curl.
   1. SME2: Auto leaves GGML_KLEIDIAI_SME unset (and drops a stale 1), Off writes 0, a cap writes N; the old "on" is Auto.
   2. Speculative decoding: on by default (Auto) in its own SPEC group, the renamed flags (--spec-draft-n-max), the file's MTP
      head found in the script, n-gram on top; a draft model only with Draft model only; Off leaves nothing.
   3. A llama-server that refuses the speculative flags starts without them alone: the adapters and the other options stay.
   4. Fit check for a hybrid model: KV only on full-attention layers (Qwen3.5-4B, 8k f16 = 256 MiB), the recurrent state and
      the MTP or draft memory added.
   5. MoE models on the GPU: experts in mapped memory (--cpu-moe) unless placed by hand; dense models: nothing.
   6. Chats on disk: --slot-save-path and a phone-sized --cache-ram; the open chat is saved before a restart and restored on
      the first answer after it.
   7. The thread sweep and the with/without test read their numbers; the UI shows sliders, the method, the test, the sweep.
   node tests/chatspeedtest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

/* a scratch HOME with stand-ins: llama-server refuses --spec-type when REFUSE_SPEC is set, else it comes up */
function shellRun(script, env) {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "cspeed-")), bin = path.join(T, "bin");
  fs.mkdirSync(bin); fs.mkdirSync(path.join(T, ".meridian"));
  const w = (n, s) => { fs.writeFileSync(path.join(bin, n), "#!/bin/sh\n" + s + "\n"); fs.chmodSync(path.join(bin, n), 0o755); };
  w("llama-server", 'echo "ARGS $*" >> "$HOME/args.log"\ncase "$*" in *--spec-type*) [ -n "$REFUSE_SPEC" ] && { echo "error while handling argument \\"--spec-type\\": unknown type"; exit 1; };; esac\ntouch "$HOME/up"; sleep 4');
  w("curl", 'case "$*" in *health*) [ -f "$HOME/up" ] && echo "{\\"status\\":\\"ok\\"}";; *props*) echo "{\\"n_ctx\\":8192}";; *lora-adapters*) echo "[]";; esac; true');
  ["setsid", "termux-wake-lock", "pkill", "taskset"].forEach((n) => w(n, n === "setsid" ? '"$@"' : "true"));
  w("nohup", '"$@"');
  fs.writeFileSync(path.join(T, "s.sh"), script);
  let out = ""; try { out = execFileSync("sh", [path.join(T, "s.sh")], { env: Object.assign({}, process.env, { HOME: T, PATH: bin + ":" + process.env.PATH }, env || {}), timeout: 60000 }).toString(); } catch (e) { out = String(e.stdout || "") + "\nEXIT " + e.status; }
  let args = ""; try { args = fs.readFileSync(path.join(T, "args.log"), "utf8"); } catch (e) { }
  return { out, args, T };
}

(async () => {
  const MD = fs.mkdtempSync(path.join(os.tmpdir(), "cspeed-models-"));
  const big = path.join(MD, "Qwen_Qwen3.5-4B-Q4_K_M.gguf"), plain = path.join(MD, "Plain-4B-Q4_K_M.gguf"), moe = path.join(MD, "Mix-30B-A3B-Q4_K_M.gguf");
  const draft = path.join(MD, "Qwen3.5-0.8B-Q4_K_M.gguf"), ad = path.join(MD, "Qwen3.5-4B.chat.lora.gguf");
  fs.writeFileSync(big, "GGUF....blk.32.nextn.eh_proj.weight...."); fs.writeFileSync(plain, "GGUF....blk.0.attn_q.weight");
  fs.writeFileSync(moe, "GGUF....blk.0.ffn_gate_exps.weight"); fs.writeFileSync(draft, "GGUF"); fs.writeFileSync(ad, "GGUF");
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { mesh: { models: [
    model("a1", "Qwen3.5-4B", 4.5, { file: big, bytes: 2.7e9 }), model("d1", "Qwen3.5-0.8B", 0.8, { file: draft, bytes: 0.53e9 }),
    model("p1", "Plain-4B", 4, { file: plain, bytes: 2.4e9 }), model("m1", "Mix-30B", 30, { file: moe, bytes: 17e9 })], loaded: "a1" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);

  /* 1. SME2 */
  const S = await p.evaluate(() => ["", "on", "off", "2"].map((v) => llamaEnv({ sme: smeMode(v) }).split("\n").filter((l) => /KLEIDIAI/.test(l)).join(" ")));
  ok(/unset GGML_KLEIDIAI_SME/.test(S[0]) && !/=1\b/.test(S[0]) && S[1] === S[0] && /GGML_KLEIDIAI_SME=0/.test(S[2]) && /GGML_KLEIDIAI_SME=2/.test(S[3]),
    "SME2: Auto leaves the cap unset (a stale 1 dropped), the old On is Auto, Off writes 0, a cap writes N", S.join(" / "));

  /* 2. speculative decoding in its own group */
  const G = await p.evaluate(() => {
    const m = X.mesh.models[0]; X.mesh.adapters = [];
    const auto = meshScript(m), opts = meshOpts(meshTuneFor(m));
    m.tune = Object.assign({}, m.tune, { dmax: "5" }); const five = specOpts(m).sh;
    m.tune = Object.assign({}, m.tune, { spec: "draft" }); const fiveD = specOpts(m).sh;
    m.tune = Object.assign({}, m.tune, { spec: "off" }); const off = specOpts(m).sh;
    m.tune = Object.assign({}, m.tune, { spec: "", dmax: "" });
    const plain = X.mesh.models[2]; const pd = draftFor(plain);
    return { auto, opts, five, fiveD, off, draft: (draftFor(m) || {}).file, pd };
  });
  ok(/SPEC=/.test(G.auto) && /draft-mtp/.test(G.auto) && /ngram-simple/.test(G.auto) && /--spec-draft-n-max 3/.test(G.auto) && !/--draft-max/.test(G.opts) && !/spec/.test(G.opts),
    "speculative decoding is on by default (Auto) in its own group, with the renamed flags; none of it in the other options", G.opts);
  ok(/--spec-draft-n-max 5/.test(G.five) && !/-md /.test(G.five) && /--draft-max 5/.test(G.fiveD) && /SPECT=off/.test(G.off) && !/--spec-type/.test(G.off), "Draft tokens set the new flag (the old flag only with a draft model, which only Draft model only uses); Off leaves nothing");
  ok(G.draft === "/" + path.relative("/", draft) && G.pd === null, "Draft model only: a Qwen3.5-0.8B on the phone is the draft for Qwen3.5; another family gets none", G.draft);
  let sh = true; try { fs.writeFileSync(path.join(os.tmpdir(), "cspeed-start.sh"), G.auto); execFileSync("sh", ["-n", path.join(os.tmpdir(), "cspeed-start.sh")]); } catch (e) { sh = false; }
  ok(sh, "the start script is valid shell");

  /* the script itself: MTP found in the file, the server gets it; a plain file gets the draft model */
  const run1 = shellRun(G.auto);
  ok(/READY/.test(run1.out) && /SPEC draft-mtp,ngram-simple/.test(run1.out) && /MTP 1/.test(run1.out) && /--spec-type draft-mtp,ngram-simple/.test(run1.args), "the file's MTP head is found and used, n-gram on top", run1.out.split("\n").filter((l) => /SPEC|MTP/.test(l)).join(" "));
  const plainSc = await p.evaluate(() => { const m = X.mesh.models[2]; m.file = m.file.replace("Plain-4B", "Qwen3.5-9B"); const a = meshScript(m); m.tune = Object.assign({}, m.tune, { spec: "draft" }); const d = meshScript(m); m.tune = Object.assign({}, m.tune, { spec: "" }); return [a, d]; });
  fs.renameSync(plain, plain.replace("Plain-4B", "Qwen3.5-9B"));
  const run2 = shellRun(plainSc[0]), run2d = shellRun(plainSc[1]);
  ok(/SPEC ngram-simple/.test(run2.out) && !/-md /.test(run2.args), "no MTP head, Auto: n-gram only, no second model (llama.cpp #23126)", run2.out.split("\n").filter((l) => /SPEC/.test(l)).join(" "));
  ok(/SPEC draft-simple/.test(run2d.out) && /-md \S*Qwen3\.5-0\.8B/.test(run2d.args), "Draft model only: the matching draft model is used", run2d.out.split("\n").filter((l) => /SPEC/.test(l)).join(" "));

  /* 3. a server that refuses the speculative flags: only they go */
  const withAd = await p.evaluate((ad) => { const m = X.mesh.models[0]; X.mesh.adapters = [{ file: ad, slot: "chat" }]; m.tune = Object.assign({}, m.tune, { kvu: "on" }); return meshScript(m); }, ad);
  const run3 = shellRun(withAd, { REFUSE_SPEC: "1" });
  const last = run3.args.trim().split("\n").pop() || "";
  ok(/READY/.test(run3.out) && /NOTE speculative decoding did not start/.test(run3.out) && !/adapters did not load/.test(run3.out) && /--lora/.test(last) && /--kv-unified/.test(last) && !/--spec-type/.test(last),
    "a refused speculative flag is dropped alone: adapters and other options stay", last.slice(0, 160));

  /* 4. Fit check for a hybrid model */
  const F = await p.evaluate(() => {
    const m = X.mesh.models[0];
    m.meta = { v: 2, arch: "qwen35", layers: 32, nEmb: 2560, nHead: 16, nKv: 4, kDim: 256, vDim: 256, fullAttn: 4, nextn: 1, ssmConv: 4, ssmState: 128, ssmGroups: 16, ssmInner: 4096, ssmRank: 32, vocab: 248320 };
    m.tune = Object.assign({}, m.tune, { spec: "ngram" }); const e = fitEstimate(m, 8192, "f16");
    m.tune = Object.assign({}, m.tune, { spec: "" }); const e2 = fitEstimate(m, 8192, "f16");
    const old = Object.assign({}, m.meta, { fullAttn: 0 }); const m2 = Object.assign({}, m, { meta: old, tune: { spec: "off" } }); const e3 = fitEstimate(m2, 8192, "f16");
    m.meta = null; m.tune = Object.assign({}, m.tune, { spec: "" });
    return { kv: e.kv, rec: e.rec, spec0: e.spec, spec: e2.spec, oldKv: e3.kv };
  });
  ok(F.kv === 256 * 1048576 && F.oldKv === 4 * F.kv, "hybrid Qwen3.5-4B: KV only on the 8 full-attention layers, 256 MiB at 8k f16 (was 4x)", (F.kv / 1048576) + " MiB");
  ok(F.rec > 40e6 && F.rec < 70e6 && F.spec0 === 0 && F.spec > 64e6 && F.spec < 200e6, "the recurrent state and the MTP head's memory are counted", Math.round(F.rec / 1048576) + " MiB state, " + Math.round(F.spec / 1048576) + " MiB MTP");

  /* 5. MoE */
  const moeSc = await p.evaluate(() => { const m = X.mesh.models[3]; m.tune = { backend: "gpu" }; const a = meshScript(m); m.tune = { backend: "gpu", ot: "exps=CPU" }; const b = memOpts(m); m.tune = { backend: "gpu" }; return { a, b }; });
  const run5 = shellRun(moeSc.a), run5d = shellRun(withAd);
  ok(/--cpu-moe/.test(run5.args) && /MOE experts/.test(run5.out) && !/--cpu-moe/.test(run5d.args) && !/cpu-moe/.test(moeSc.b), "a MoE model on the GPU keeps its experts in mapped memory; dense models and hand placement: untouched");

  /* 6. chats on disk */
  const D = await p.evaluate(() => {
    const m = X.mesh.models[0]; m.tune = Object.assign({}, m.tune, { kvu: "" }); X.slotChat = "c1"; X.mesh.loaded = "a1";
    const sc = meshScript(m); const pend = X.slotPending;
    const calls = []; window.MeridianWork = { start: (k, id, j) => { calls.push(JSON.parse(j).url); return "ok"; }, available: () => "1" };
    X.slotChat = ""; X.slotSaved = {}; X.slotSaved[slotFile(m, "c1")] = Date.now(); view = { name: "room", id: "c1" };
    slotCall(m, "restore", "c1");
    return { sc, pend, calls, file: slotFile(m, "c1") };
  });
  ok(/--slot-save-path/.test(D.sc) && /--cache-ram 2048/.test(D.sc) && /slots\/0\?action=save/.test(D.sc) && D.pend === D.file, "chats on disk: the open chat is saved before the restart; a phone-sized prompt cache", D.file);
  ok(D.calls.some((u) => /slots\/0\?action=restore/.test(u)), "the first answer after a restart restores the saved chat");
  const run6 = shellRun(D.sc);
  ok(/--slot-save-path \S+\.meridian\/slots/.test(run6.args) && fs.existsSync(path.join(run6.T, ".meridian", "slots")), "the server gets the slot folder, which exists");

  /* tests (Fit check, the with/without test) go on after the server is up: 2.x stopped at READY once adapters were in */
  const thenSc = await p.evaluate(() => srvThen(meshScript(X.mesh.models[0], { kill: "pkill -x llama-server; " })) + "\necho AFTER_READY");
  const run7 = shellRun(withAd.replace(/[\s\S]*/, thenSc));
  ok(/AFTER_READY/.test(run7.out) && !/^READY$/m.test(run7.out), "a test script carries on after the server is up (Fit check ran its request again)");

  /* 7. parsers and UI */
  const U = await p.evaluate(() => {
    const sw = sweepParse("| model | size | params | backend | threads | test | t/s |\n|---|---|---|---|---|---|---|\n| q | 2 GiB | 4 B | CPU | 2 | pp64 | 40.0 ± 1 |\n| q | 2 GiB | 4 B | CPU | 2 | tg32 | 9.5 ± 0.1 |\n| q | 2 GiB | 4 B | CPU | 6 | pp64 | 80.0 ± 1 |\n| q | 2 GiB | 4 B | CPU | 6 | tg32 | 8.1 ± 0.1 |");
    const sp = specParse("SPT|on|12.4|100|62|draft-mtp,ngram-simple\nSPT|off|10.0|||off");
    const slow = specVerdict({ on: { tps: 8, dn: 50, da: 10, how: "draft-mtp" }, off: { tps: 10 } });
    const m = X.mesh.models[0]; m.mtp = 0; m.specTest = sp;
    drawerOpen = false; pipeState().fixer = m.id; X.llamaPort = 8080; PhonePage.section("run"); xsheet = "phone"; paint();   /* 3.0.35: llama.cpp › Run, the rest as a fast pick */
    MeridianLlama.fastPick("adv", "mem"); paint(); let html = document.body.innerHTML;
    MeridianLlama.fastPick("adv", "spec"); paint(); html += document.body.innerHTML;
    MeridianLlama.fastPick(""); PhonePage.section("auto"); paint();
    return { sw, sp, slow, sliders: /data-xmt="0\|cram"/.test(html) && /data-xmt="0\|dmax"/.test(html), method: /data-xmt="0\|spec"/.test(html), test: /data-xmspec="0"/.test(html),
      hint: /no MTP head/.test(document.body.innerHTML + html) || /no MTP head/.test(html), verdict: /1\.24x/.test(html), sweep: !!document.querySelector("[data-xmsweep]"), key: adapterBaseKey("/m/Qwen3.5-4B-MTP-Q4_K_M.gguf") };
  });
  ok(U.sw && U.sw.tg === 2 && U.sw.pp === 6, "the sweep picks the fastest writing and reading thread counts", JSON.stringify(U.sw && { tg: U.sw.tg, pp: U.sw.pp }));
  ok(U.sp && U.sp.on.tps === 12.4 && U.sp.on.da === 62 && /Off is recommended/.test(U.slow), "the with/without test reads speed and kept drafts; slower says Off is recommended, nothing is switched off", U.slow);
  ok(U.sliders && U.method && U.test && U.hint && U.verdict && U.sweep, "Tweaks shows the cache and draft fields, the method, the test with its result, the MTP hint and the thread sweep", JSON.stringify(U));
  ok(U.key === "qwen3.5-4b", "an -MTP copy of the base keeps the same adapters", U.key);
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
