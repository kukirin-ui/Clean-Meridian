/* 3.0.00: the plain pipeline in Chat. Line 1 = the model picked to answer (8080), line 2 = the model picked as 2 in
   Tweaks › Pipeline (8081). A hard turn (code, step by step, long, files) goes to line 2 on its own server; small talk and
   easy questions stay on line 1; no line 2, or a line 2 that is not bigger, leaves everything on line 1. A line 2 turn posts
   to 8081 with line 2's model (its sampling, its adapters) and never touches 8080's saved chat slot.
   node tests/pipelinechattest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 800 } }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "off", mesh: { on: true, lock: "s", loaded: "s", models: [
    model("s", "Qwen3.5-0.8B", 0.8, { file: "/m/Qwen3.5-0.8B-Q4_K_M.gguf", bytes: 5.3e8 }), model("b", "Qwen3.5-4B", 4, { file: "/m/Qwen3.5-4B-Q4_K_M.gguf", bytes: 2.7e9 })] },
    pipe: { v: 2, fixer: "", helper: "b", judge: "", up: { helper: "b" }, sig: {}, nctx: {}, ran: {} } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  const R = await p.evaluate(async () => {
    const s = X.mesh.models[0], bm = X.mesh.models[1], pk = { m: s, why: "locked", need: 0 };
    const d = {
      code: (line2For(pk, "write a python function that parses a CSV file and sums a column", false, false) || {}).id || "",
      steps: (line2For(pk, "explain step by step how to compile a kernel", false, false) || {}).id || "",
      hi: (line2For(pk, "kako si", false, false) || {}).id || "",
      easy: (line2For(pk, "what is port forwarding?", false, false) || {}).id || "",
      file: (line2For(pk, "look at this", false, true) || {}).id || "",
      img: (line2For(pk, "write a python script", true, false) || {}).id || ""
    };
    X.pipe.helper = ""; d.none = (line2For(pk, "write a python function that parses a CSV file", false, false) || {}).id || ""; X.pipe.helper = "b";
    X.pipe.helper = "s"; X.mesh.lock = "b";   /* the 4B on line 1 (Parallel's fixer), the 0.8B on line 2: by size, not by number */
    d.revHi = (line2For({ m: bm, why: "x", need: 0 }, "kako si", false, false) || {}).id || "";
    d.revCode = (line2For({ m: bm, why: "x", need: 0 }, "write a python function that parses a CSV file", false, false) || {}).id || "";
    d.revQ = (line2For({ m: bm, why: "x", need: 0 }, "what is port forwarding?", false, false) || {}).id || "";
    X.pipe.helper = "b"; X.mesh.lock = "s";
    d.notBigger = (line2For({ m: bm, why: "x", need: 0 }, "write a python function that parses a CSV file", false, false) || {}).id || "";
    /* a line 2 turn: startTurn posts to 8081 with line 2's model and leaves 8080's slot alone */
    const posts = []; window.MeridianData = Object.assign(window.MeridianData || {}, { available: () => "1" });
    window.MeridianWork = Object.assign({}, window.MeridianWork || {}, { available: () => "1", cancel: () => { }, start: (k, id, j) => { const o = JSON.parse(j); posts.push({ url: o.url, body: o.body ? JSON.parse(o.body) : null }); return "ok"; } });
    cfg.baseUrl = "http://127.0.0.1:8080/v1"; X.slotChat = ""; turnLine2 = bm;
    try { startTurn([{ role: "user", content: "write a python function that parses a CSV file and sums a column" }], { id: "localqwen", name: "Qwen3.5-4B", mode: "online", provider: "custom", model: "local" }); } catch (e) { posts.push({ err: String(e) }); }
    await new Promise((r) => setTimeout(r, 120)); turnLine2 = null;
    const l2 = posts.filter((x) => x.url && /chat\/completions/.test(x.url))[0] || {};
    try { startTurn([{ role: "user", content: "hi there" }], { id: "localqwen", name: "Qwen3.5-0.8B", mode: "online", provider: "custom", model: "local" }); } catch (e) { posts.push({ err: String(e) }); }
    await new Promise((r) => setTimeout(r, 120));
    const l1 = posts.filter((x) => x.url && /chat\/completions/.test(x.url))[1] || {};
    return { d, l2url: l2.url, l2temp: l2.body && l2.body.temperature, l1url: l1.url, slot: X.slotChat, errs: posts.filter((x) => x.err).map((x) => x.err) };
  });
  /* 3.0.30 the owner removed the 1.5B limit: line 2 (8081) takes a model of any size, and the bigger of the two lines takes the hard turns */
  ok(R.d.code === "b" && R.d.steps === "b" && R.d.file === "b", "any size on line 2: a 4B there (bigger than line 1) takes code, steps and files", JSON.stringify(R.d));
  ok(R.d.hi === "" && R.d.easy === "" && R.d.img === "", "small talk, an easy question and an image stay on line 1", JSON.stringify(R.d));
  ok(R.d.none === "" && R.d.notBigger === "", "no line 2 picked, or line 2 the same model: everything stays on line 1");
  ok(R.d.revHi === "s" && R.d.revCode === "" && R.d.revQ === "", "4B on line 1, 0.8B on line 2: a greeting goes to the small line 2, code and questions stay on the big line 1", JSON.stringify(R.d));
  ok(/^http:\/\/127\.0\.0\.1:8081\/v1\/chat\/completions$/.test(R.l2url || "") && R.l2temp === 0.7, "a line 2 turn posts to 8081 with Qwen's sampling", R.l2url + " " + R.l2temp + " " + R.errs.join(" "));
  ok(/^http:\/\/127\.0\.0\.1:8080\/v1\/chat\/completions$/.test(R.l1url || ""), "a line 1 turn posts to 8080", R.l1url);
  const L = await p.evaluate(() => ["I tried it but I get an error", "Can you write me a script to do this?", "I am in Zagreb and I use Termux", "hi", "what is port forwarding",
    "Kako da pokrenem model?", "ja sam u Zagrebu i koristim Termux", "mogu li dobiti skriptu za to", "zasto ne radi", "`ls -la` ovo je prazno"].map(replyLang).join(","));
  ok(L === "en,en,en,en,en,hr,hr,hr,hr,hr", "the reply language follows the message: English I is not Croatian i", L);
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close(); console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
