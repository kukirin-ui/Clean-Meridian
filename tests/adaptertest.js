/* LoRA adapters and training data in Chat (3.0.00). Two checks:
   1. a base with two adapters: the load script parses (bash -n), loads them with --lora-init-without-apply, and retries
      without them; a failed command coming back is the fixer's turn and its request names the fixer adapter at scale 1,
      a normal message gets the plain base.
   2. training data: answers are logged with their job and outcome; the export (run by real bash in a temporary HOME)
      writes chat-format JSONL per job, failed fixer answers left out.
   node tests/adaptertest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 200).replace(/\n/g, " ") : "")); if (!c) fails++; };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "mhome-"));
const DIR = "/data/data/com.termux/files/home/models/";

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage();
  await p.exposeFunction("__runSh", cmd => {
    try { return { done: true, code: 0, out: execFileSync("bash", ["-c", cmd], { env: Object.assign({}, process.env, { HOME }), encoding: "utf8" }) }; }
    catch (e) { return { done: true, code: e.status, out: String(e.stdout || "") + String(e.stderr || "") }; }
  });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
    window.__mf.over["MeridianPhone.startJob"] = function (cmd) { window.__lj = {}; window.__runSh(cmd).then(function (r) { window.__lj = r; }); return "ok"; };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(window.__lj || {}); }; });
  const base = model("q2", "Qwen 2B", 2); base.file = DIR + "Qwen3.5-2B-Q4_K_M.gguf";
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "off", mesh: { on: true, models: [base],
    adapters: [{ file: DIR + "Qwen3.5-2B.fixer-shell.lora.gguf", slot: "fixer-shell" }, { file: DIR + "Qwen3.5-2B.worker-shell.lora.gguf", slot: "worker-shell" }, { file: DIR + "Other-4B.fixer-shell.lora.gguf", slot: "fixer-shell" }] } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);

  /* 1 */
  const r1 = await p.evaluate(() => {
    const m = meshModels()[0], sc = meshScript(m);
    m.loraIds = {}; m.loraIds[meshAdapters(m)[0].file] = 0; m.loraIds[meshAdapters(m)[1].file] = 1;
    return { sc: sc, n: meshAdapters(m).length, fixer: loraFor(m, turnRole("Output of `make` (exit 2):\nerror")), worker: turnRole("Output of `ls` (exit 0):\nx"), chat: loraFor(m, turnRole("hello")),
      route: [turnRole("Output of `write ~/a.py (checked in the sandbox)` (exit 1):\nCHECK FAILED"), turnRole("adb does not see my phone"), turnRole("which gguf quant"), turnRole("curl gives 403"), turnRole("fix my main.cpp"), turnRole("hello")].join(",") };
  });
  let syntax = "ok"; try { execFileSync("bash", ["-n"], { input: r1.sc }); } catch (e) { syntax = String(e.stderr); }
  ok(syntax === "ok" && r1.n === 2 && /--lora-init-without-apply --lora \$LORA/.test(r1.sc) && /LF="--lora-init-without-apply/.test(r1.sc) && /started without them/.test(r1.sc) && /zl\(\) \{[^\n]*-X POST[^\n]*\/lora-adapters/.test(r1.sc) && /echo READY; \[ -n "\$LF" \] && zl;/.test(r1.sc)
    && JSON.stringify(r1.fixer) === '[{"id":0,"scale":1},{"id":1,"scale":0}]' && r1.worker === "worker-shell" && JSON.stringify(r1.chat) === '[{"id":0,"scale":0},{"id":1,"scale":0}]' && r1.route === "code-py,android,llm,net,code-c,chat",
    "load script loads the base's 2 adapters (not the other base's) and can retry without; fixer turn → fixer adapter; chat → every adapter at 0 (plain base)",
    syntax !== "ok" ? syntax : JSON.stringify({ n: r1.n, fixer: r1.fixer, worker: r1.worker, chat: r1.chat, route: r1.route }));

  /* 2 */
  await p.evaluate(() => {
    localStorage.removeItem(TRAIN_KEY);
    trainLog({ t: 1, role: "fixer-shell", prompt: "CHECK FAILED x", reply: "fix A", outcome: null }); trainOutcome(false);
    trainLog({ t: 2, role: "fixer-shell", prompt: "CHECK FAILED y", reply: "fix B \"quoted\" 'single'", outcome: null }); trainOutcome(true);
    trainLog({ t: 3, role: "chat", prompt: "hello", reply: "hi", outcome: "unknown" });
    trainExport();
  });
  await p.waitForTimeout(2500);
  const dir = path.join(HOME, "meridian-train"), files = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
  const fx = files.find(f => /^train_fixer-shell_/.test(f)), rows = fx ? fs.readFileSync(path.join(dir, fx), "utf8").trim().split("\n").map(JSON.parse) : [];
  ok(files.length === 2 && rows.length === 1 && rows[0].messages[1].content === "fix B \"quoted\" 'single'" && rows[0].outcome === "pass",
    "export writes chat-format JSONL per job; only the fixer answer that passed", files.join(",") + " " + rows.length);

  /* a failed /lora-adapters read still names every adapter (the last list that server gave), never a request without "lora" */
  {
    const vm = require("vm"), st = {}, W = { console, setTimeout, localStorage: { getItem: k => st[k] || null, setItem: (k, v) => { st[k] = v; } } }; W.window = W;
    vm.createContext(W); vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "shared", "web", "meridian-adapters.js"), "utf8"), W);
    const A = W.MeridianAdapters, U = "http://127.0.0.1:8080", L = JSON.stringify([{ id: 0, path: "/m/Q.chat.lora.gguf" }, { id: 1, path: "/m/Q.code-py.lora.gguf" }]);
    await A.lora(U, "code-py", () => Promise.resolve({ ok: true, text: L })); A.forget();
    const down = await A.lora(U, "code-py", () => Promise.reject(new Error("no answer")));
    ok(JSON.stringify(down) === '[{"id":0,"scale":0},{"id":1,"scale":1}]', "a failed adapter read uses the last list: every adapter named, the slot at 1", JSON.stringify(down));
  }

  /* 1b. the working set: 14 adapters on the phone, at most 4 loaded: chat, then the most recently used (any app) */
  const ws = await p.evaluate(() => {
    const m = meshModels()[0], keep = X.mesh.adapters, base = m.file.replace(/^.*\//, "").replace(/-Q4_K_M\.gguf$/, "");
    X.mesh.adapters = Object.keys(ADAPTER_SLOTS).map(function (s) { return { file: m.file.replace(/[^/]*$/, "") + base + "." + s + ".lora.gguf", slot: s }; });
    X.mesh.adUse = { "code-py": 300, "fixer-shell": 200, android: 100, net: 50 };
    const a = meshAdapterSet(m).map(function (x) { return x.slot; }).sort();
    X.mesh.adUse["code-rust-go"] = 400; const b2 = meshAdapterSet(m).map(function (x) { return x.slot; }).sort();
    m.adPin = "llm"; const c = meshAdapterSet(m).map(function (x) { return x.slot; }); m.adPin = "";
    const sc = meshScript(m), n = (sc.match(/\.lora\.gguf'/g) || []).length;
    m.loraIds = {}; meshAdapterSet(m).forEach(function (x, i) { m.loraIds[x.file] = i; }); window.__swap = []; const sw = adapterSwapLater; adapterSwapLater = function (mm, s) { window.__swap.push(s); };
    const l = loraFor(m, "net"); adapterSwapLater = sw; X.mesh.adapters = keep; m.loraIds = null;
    return { total: Object.keys(ADAPTER_SLOTS).length, a: a.join(","), b: b2.join(","), c: c.length + (c.indexOf("llm") >= 0 ? "+llm" : ""), n: n, swap: window.__swap.join(","), lscale1: l.filter(function (x) { return x.scale === 1; }).length };
  });
  ok(ws.total === 14 && ws.a === "android,chat,code-py,fixer-shell" && ws.b === "chat,code-py,code-rust-go,fixer-shell" && ws.c === "4+llm" && ws.n === 4,
    "14 adapters on the phone: the start loads 4 (chat + the 3 used most recently, by any app), never all 14", JSON.stringify(ws));
  ok(ws.swap === "net" && ws.lscale1 === 0, "a turn whose adapter is not loaded gets the plain base now and that adapter is swapped in when idle", JSON.stringify(ws));

  /* 1c. sampling from the model card for Qwen, the owner's typed values win, nothing for other families */
  const sp = await p.evaluate(() => {
    const m = meshModels()[0], keep = m.tune; m.file = "/x/Qwen3.5-4B-Q4_K_M.gguf";
    m.tune = {}; const a = samplingFor(m, false), t = samplingFor(m, true);
    m.tune = { temp: "0.3" }; const o = samplingFor(m, false);
    const other = samplingFor({ file: "/x/Llama-3.2-1B-Q4_K_M.gguf", name: "Llama" }, false);
    m.tune = keep; return { a, t, o, other };
  });
  ok(JSON.stringify(sp.a) === '{"temperature":0.7,"top_p":0.8,"top_k":20,"min_p":0,"presence_penalty":1.5}' && sp.t.temperature === 0.6 && sp.t.presence_penalty === 0 && !("temperature" in sp.o) && sp.o.top_k === 20 && !Object.keys(sp.other).length,
    "Qwen gets its model card's sampling (thinking: 0.6 / 0.95 / 20, no presence penalty); a typed temperature wins; other families get none", JSON.stringify(sp));

  /* 1d. Chat checks the model's arithmetic against the calculator */
  const cc = await p.evaluate(() => {
    const ctx = { used: ["calculator"], text: "Calculator (exact, worked out by Meridian, use this result): 15*240/100 = 36" };
    const big = { used: ["calculator"], text: "Calculator (exact, worked out by Meridian, use this result): 1234.5*2 = 2469" };
    return { right: calcCheck("15% of 240 is 36.", ctx), wrong: calcCheck("15% of 240 is 38.", ctx), sep: calcCheck("That makes 2,469 in total.", big), hr: calcCheck("Ukupno 2.469.", big), none: calcCheck("hello", { used: [], text: "" }) };
  });
  ok(cc.right === "15% of 240 is 36." && /Checked by Meridian's calculator: 15\*240\/100 = \*\*36\*\*/.test(cc.wrong) && cc.sep === "That makes 2,469 in total." && cc.hr === "Ukupno 2.469." && cc.none === "hello",
    "a wrong sum gets the calculator's exact result under it; a right one (also 2,469 / 2.469) is left alone", JSON.stringify(cc));

  /* 1e. "Find models" finds small q8_0 adapters: the scan script, run in a real shell over a folder with a 15 MB adapter,
     a 25 MB model and a 5 MB stray file */
  const SD = fs.mkdtempSync(path.join(require("os").tmpdir(), "scan-"));
  fs.writeFileSync(path.join(SD, "Qwen3.5-4B.chat.lora.gguf"), Buffer.alloc(15e6)); fs.writeFileSync(path.join(SD, "Qwen3.5-4B-Q4_K_M.gguf"), Buffer.alloc(25e6)); fs.writeFileSync(path.join(SD, "stray.gguf"), Buffer.alloc(5e6));
  const scanSh = await p.evaluate((dir) => { let sh = ""; const tr = window.termuxRun; window.termuxRun = function (s) { sh = s; return new Promise(() => { }); }; busy = false; scanModels(dir); window.termuxRun = tr; X.mesh.scan = null; return sh; }, SD);
  const scanOut = require("child_process").spawnSync("sh", ["-c", scanSh.replace(/^mkdir -p [^\n]*\n/, "")], { encoding: "utf8" }).stdout;
  ok(/Qwen3\.5-4B\.chat\.lora\.gguf/.test(scanOut) && /Qwen3\.5-4B-Q4_K_M\.gguf/.test(scanOut) && !/stray\.gguf/.test(scanOut), "Find models finds a 15 MB adapter and a model, not a 5 MB stray file", scanOut.replace(/\n/g, " ").slice(0, 300));
  fs.rmSync(SD, { recursive: true, force: true });

  await b.close(); fs.rmSync(HOME, { recursive: true, force: true });
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
