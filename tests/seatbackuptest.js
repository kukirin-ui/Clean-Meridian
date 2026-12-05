/* 3.0.33 Seat 2 is Seat 1's backup (docs/ports.json models: chat is a chain 8080 -> 8081, fix is 8081 -> 8080).
   1. Seat 1 refuses the connection: the same turn goes once to Seat 2 (8081) with Seat 2's model, and the reply says so.
   2. Seat 1 answered with an error, the owner stopped, or Seat 2 is not up: no second request.
   3. The model table: chat is 8080 then 8081, fix is 8081 then 8080.
   node tests/seatbackuptest.js */
const fs = require("fs"), os = require("os"), path = require("path");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const MD = fs.mkdtempSync(path.join(os.tmpdir(), "seatb-"));
  const f1 = path.join(MD, "Master-MoE-Q4_K_M.gguf"), f2 = path.join(MD, "Qwen3.5-4B-Q4_K_M.gguf");
  fs.writeFileSync(f1, "GGUF"); fs.writeFileSync(f2, "GGUF");
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "auto", mesh: { on: true, models: [model("m1", "Master", 8, { file: f1, bytes: 6e9 }), model("w2", "Qwen3.5-4B", 4, { file: f2, bytes: 2.7e9 })], loaded: "m1", lock: "m1" } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);

  const R = await p.evaluate(async () => {
    const P = pipeState(); P.helper = "w2"; P.up.helper = true;
    const m = X.mesh.models[0], req = { messages: [{ role: "user", content: "hi" }], baseUrl: "http://127.0.0.1:8080/v1" };
    const run = async (answers) => {
      const seen = []; const orig = window.coreAnswerOnce;
      window.coreAnswerOnce = function (r, who, c, lm) { seen.push({ url: r.baseUrl, model: lm && lm.name }); return Promise.resolve(answers[seen.length - 1] || { ok: false, message: "none" }); };
      const res = await coreAnswerNow(req, null, cfg, m); window.coreAnswerOnce = orig; return { res, seen };
    };
    const a = await run([{ ok: false, message: "Failed to connect to 127.0.0.1 port 8080: Connection refused" }, { ok: true, content: "from seat 2" }]);
    const e = await run([{ ok: false, message: "HTTP 500: model crashed" }]);
    const s = await run([{ ok: false, stopped: true, message: "Stopped by you." }]);
    P.up.helper = false;
    const d = await run([{ ok: false, message: "Connection refused" }]);
    return { a, e, s, d };
  });
  ok(R.a.seen.length === 2 && /:8080\//.test(R.a.seen[0].url) && /:8081\//.test(R.a.seen[1].url) && R.a.seen[1].model === "Qwen3.5-4B" && R.a.res.ok && R.a.res.backup === "Qwen3.5-4B",
    "Seat 1 refuses: the turn goes once to Seat 2 with Seat 2's model", JSON.stringify(R.a));
  ok(R.e.seen.length === 1 && R.s.seen.length === 1 && R.d.seen.length === 1, "an error answer, a stop, or Seat 2 not up: no second request", [R.e.seen.length, R.s.seen.length, R.d.seen.length].join(","));

  /* the port in the top bar's corner: Seat 1, then Seat 2 after it answered as the backup, Seat 1 again after Seat 1 answers */
  const C = await p.evaluate(async () => {
    const chip = () => (document.querySelector(".x-port") || {}).textContent || "";
    X.lastPort = 0; paint(); const a = chip();
    const P = pipeState(); P.helper = "w2"; P.up.helper = true;
    const orig = window.coreAnswerOnce; let n = 0;
    window.coreAnswerOnce = function () { n++; return Promise.resolve(n === 1 ? { ok: false, message: "Connection refused" } : { ok: true, content: "x" }); };
    await coreAnswerNow({ messages: [], baseUrl: "http://127.0.0.1:8080/v1" }, null, cfg, X.mesh.models[0]); const b = chip();
    window.coreAnswerOnce = function () { return Promise.resolve({ ok: true, content: "y" }); };
    await coreAnswerNow({ messages: [], baseUrl: "http://127.0.0.1:8080/v1" }, null, cfg, X.mesh.models[0]); const c = chip();
    window.coreAnswerOnce = orig; return [a, b, c];
  });
  ok(C[0] === "8080 · Master" && C[1] === "8081 · backup" && C[2] === "8080 · Master", "the top bar's corner names the port: 8080 Master, 8081 backup, back to 8080", C.join(" | "));
  await p.screenshot({ path: path.join(os.tmpdir(), "portchip.png"), clip: { x: 0, y: 0, width: 380, height: 80 } });

  const J = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/ports.json"), "utf8")).models.jobs;
  ok(J.chat.kind === "chain" && J.chat.ports.join() === "8080,8081" && J.fix.kind === "chain" && J.fix.ports.join() === "8081,8080", "chat: 8080 then 8081; fix: 8081 then 8080");
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
