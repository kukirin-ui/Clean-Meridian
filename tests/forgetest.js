/* 3.0.00: the Forge end to end (on the Fixer page, under "Practice and generate"). Termux (the Sandbox's jobs) and the models are stand-ins; the Forge,
   Code on request's plan hook, the security review, the product, the proof and the chunked save are the real code.
   Two runs: a 3D engine that fails once, gets an agreed diagnosis from three model slots and passes on the second build;
   then the Save: Core's Proof Engine first, a new folder, every file through the job runner, sha256sum -c at the end.
   node tests/forgetest.js */
const path = require("path"), crypto = require("crypto"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const CORE = () => {
  const T = window.__fg = { outcomes: [], puts: [], proofs: [], verifies: [], jobs: [], asks: [] };
  const engine = { url: "http://127.0.0.1:8080", name: "Qwen main", helper: { up: true, url: "http://127.0.0.1:8081", name: "helper" }, judge: { up: true, url: "http://127.0.0.1:8082", name: "judge" } };
  window.MeridianData = Object.assign(window.MeridianData || {}, {
    available: () => "1", put: () => "ok", list: () => "{}", watch: () => "ok", take: () => '{"ok":true}',
    get: (ns) => ns === "port.prm.engine" ? JSON.stringify({ seq: 1, at: 1, from: "chat", data: engine })
      : ns === "port.tlm.health" ? JSON.stringify({ seq: 1, at: 1, from: "core", data: { state: "ONLINE", reasons: [], at: 1 } })
      : ns === "port.tlm.mind" ? JSON.stringify({ seq: 2, at: 1, from: "core", data: { version: 2, at: 1 } }) : "",
    mirrorIndex: () => JSON.stringify({ version: 2, sections: { cards: 1, fixes: 1, lessons: 1, learned: 1, docs: 1, arms: 1, trust: 1, care: 1 } }),
    mirrorSection: (n) => n === "fixes" ? JSON.stringify([{ id: "f-9", kind: "fix", title: "matrix multiply order", body: "row-major: c[i][j] += a[i][k]*b[k][j]", trust: "VERIFIED", scope: "environment not recorded" }])
      : n === "lessons" ? JSON.stringify([{ id: "l-2", kind: "lesson", title: "quaternion normalize", body: "dividing by zero length crashed", trust: "OBSERVED" }]) : n === "trust" ? "{}" : "[]",
    mind: (op, json) => {
      const a = JSON.parse(json || "{}");
      if (op === "outcome") { T.outcomes.push(a); return '{"ok":true,"mean":0.6}'; }
      if (op === "put") { T.puts.push(a); return JSON.stringify({ ok: true, id: "x-" + T.puts.length }); }
      if (op === "proof") { T.proofs.push(a); return JSON.stringify({ ok: true, id: "p-1", decision: "permitted", missing: [] }); }
      if (op === "verify") { T.verifies.push(a); return '{"ok":true}'; }
      if (op === "query") return '{"ok":true,"hits":[]}';
      return '{"ok":true}';
    }
  });
  window.MeridianWork = { available: () => "1", start: () => "ok", cancel: () => "ok" };
};
/* the stand-ins for Termux and the models, installed after the page loaded its real modules */
const FAKES = () => {
  const T = window.__fg;
  let builds = 0;
  window.MeridianSandbox.installed = () => Promise.resolve({ python: true, cpp: true, c: true, rust: false, go: false, javascript: true, typescript: false, bash: true, lua: false, ruby: false });
  window.MeridianSandbox.tools = () => Promise.resolve({ cpp: "clang 19.1", python: "Python 3.12" });
  window.MeridianSandbox.run = (o) => Promise.resolve({ ok: true, exit: 0, out: "renderer.cpp:12:5: warning: unused variable 'k'\nCOMPILE_ERRORS 0\n", err: "", ms: 400 });
  window.MeridianSandbox.job = (cmd) => { T.jobs.push(cmd); return Promise.resolve({ out: /sha256sum -c/.test(cmd) ? "main.cpp: OK\nVERIFY_EXIT 0\n" : /mkdir -p \$HOME\/forge/.test(cmd) ? "MADE\n" : "", code: 0 }); };
  const C = window.MeridianCodegen;
  C.ask = (messages) => { T.asks.push("spec"); return Promise.resolve({ ok: true, model: "Qwen main", text: JSON.stringify({ name: "Tiny 3D", goal: "a software 3D renderer with physics", features: ["vector and matrix math", "rasterize triangles into a buffer", "physics step with gravity"], acceptance: ["math tests", "a cube renders to a known buffer"], nonGoals: ["GPU"], risks: [] }) }); };
  C.askAt = (url, name, messages) => {
    T.asks.push(url);
    if (/8082/.test(url) && /Review this software plan/.test(messages[0].content)) return Promise.resolve({ ok: true, text: JSON.stringify({ ok: true, issues: ["renderer depends on math: build math first"], order: ["math.cpp", "renderer.cpp", "physics.cpp"] }) });
    const line = /8081/.test(url) ? 41 : 40;
    return Promise.resolve({ ok: true, text: JSON.stringify({ file: "renderer.cpp", line: line, cause: "the depth test compares with the wrong sign", fix: "use z < depth[i]", confidence: 0.7 }) });
  };
  const files = [
    { path: "math.cpp", text: "struct V{float x,y,z;};\n" }, { path: "renderer.cpp", text: "#include <cstring>\nvoid draw(char*d,const char*s){ strcpy(d,s); }\n" },
    { path: "physics.cpp", text: "void step(){}\n" }, { path: "main.cpp", text: "int main(){return 0;}\n" }, { path: "test.cpp", text: "int t(){return 0;}\n" }];
  C.write = (prompt, o) => {
    builds++;
    const plan = [{ path: "renderer.cpp", lines: 900, what: "rasterize triangles into a buffer" }, { path: "math.cpp", lines: 700, what: "vector and matrix math" }, { path: "physics.cpp", lines: 600, what: "physics step with gravity" }];
    return Promise.resolve(o.reviewPlan(plan)).then((p2) => {
      T.plan = p2.map((p) => p.path); T.knowledge = o.knowledge; T.prompts = (T.prompts || []).concat([prompt]);
      o.onProgress({ step: "write", part: p2[0].path, k: 0, of: 3 });
      const pass = builds > 1;
      return { ok: pass, files: files, rounds: pass ? 7 : 5, report: { lines: 2200, parts: p2, tests: [], cards: pass ? ["c1"] : [], note: pass ? "The tests pass in the Sandbox." : "Not working after 5 Sandbox runs.", failures: pass ? [] : ["renderer.cpp: tests failed (exit 1)\nrenderer.cpp:40: depth assertion failed"] } };
    });
  };
  window.MeridianRepair = window.MeridianRepair || {};
  window.MeridianRepair.localize = () => [{ file: "renderer.cpp", line: 40, w: 1 }];
};
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 380, height: 820 } }); const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { } });   /* 3.0.00: a software-drawn living background can starve a slow test machine */
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(CORE);
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await p.waitForTimeout(1200);
  await p.evaluate(FAKES);
  /* the Forge is one of the Fixer's practice options ("A program you describe"); Labs has no code Generator */
  await p.evaluate(() => { localStorage.setItem("pm-gen-kind", "forge"); goNav({ view: "diagnose", more: "menu", openCmd: "" }); }); await p.waitForTimeout(800);
  ok(await p.evaluate(() => !!document.getElementById("fgroot") && /From an idea to a proven product/.test(document.getElementById("fgroot").innerText)), "the Forge is on the Fixer page, chosen as \"A program you describe\"");
  ok(await p.evaluate(() => { goNav({ view: "labs", more: "repro", openCmd: "" }); var gone = !document.getElementById("fgroot") && !document.getElementById("genroot"); goNav({ view: "diagnose", more: "menu", openCmd: "" }); return gone; }), "Labs has neither the Forge nor the Generator");
  await p.waitForTimeout(600);

  await p.fill("#fgprompt", "napravi 3D engine s fizikom i rasterizacijom");
  await p.click("[data-fgsize='3000']"); await p.click("[data-fggo]");
  await p.waitForFunction(() => window.MeridianForge && !MeridianForge.running() && MeridianForge.last() && MeridianForge.last().ok !== undefined, null, { timeout: 30000 });
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const rep = MeridianForge.last(); return { rep: JSON.parse(JSON.stringify(rep)), fg: JSON.parse(JSON.stringify(__fg)), line: document.getElementById("fgline").innerText, prod: document.getElementById("fgprod").innerText }; });
  const st = Object.fromEntries(r.rep.stages.map((s) => [s.id, s]));
  ok(r.rep.kind === "engine3d" && r.rep.lang === "cpp" && /C\+\+: installed/.test(r.rep.langWhy), "a 3D engine request: the kind is recognised and C++ chosen because it is installed (Rust is not)", r.rep.kind + " · " + r.rep.langWhy);
  ok(st.spec.status === "ok" && /spec by Qwen main/.test(st.spec.detail) && r.rep.spec.features.length >= 5, "the spec is drafted by the model and completed with the kind's own requirements", st.spec.detail);
  ok(st.knowledge.status === "ok" && /AVOID \(failed before\) quaternion normalize/.test(r.fg.knowledge) && /\[VERIFIED: environment not recorded\] matrix multiply/.test(r.fg.knowledge), "Core's knowledge reaches the build: a proven fix with its trust, a lesson as AVOID", st.knowledge.detail);
  ok(st.system.status === "ok" && /clang 19.1/.test(st.system.detail) && /3 model slots/.test(st.system.detail), "the system check reads the toolchain and the three model slots", st.system.detail);
  ok(JSON.stringify(r.fg.plan) === JSON.stringify(["math.cpp", "renderer.cpp", "physics.cpp"]) && r.rep.architecture.review.reordered, "the judge reviews the plan before any part is written and puts math first", JSON.stringify(r.fg.plan));
  ok(r.rep.architecture.coverage.filter((c) => c.covered).length >= 3, "model-free review: the requirements map to parts", r.rep.architecture.coverage.filter((c) => c.covered).length + " covered");
  ok(r.rep.diagnosis && r.rep.diagnosis.agreed && r.rep.diagnosis.agreed.file === "renderer.cpp" && r.rep.diagnosis.agreed.seats.length === 3, "the build failed once; three slots diagnosed independently and agreed (lines 40 and 41 count as the same place)", r.rep.diagnosis && JSON.stringify(r.rep.diagnosis.agreed));
  ok(/independent diagnoses agreed: the depth test compares with the wrong sign/i.test(r.fg.prompts[1] || "") && st.build.status === "ok", "the agreed cause goes into a second full build, which passes", st.build.detail);
  ok(st.clean.status === "warn" && /1 warnings/.test(st.clean.detail), "the checkers ran in the Sandbox and their warning is counted", st.clean.detail);
  ok(st.security.status === "warn" && r.rep.security.findings.some((f) => f.rule === "unsafe-string" && f.file === "renderer.cpp" && f.line === 2), "the security review finds strcpy in renderer.cpp:2", st.security.detail);
  const names = r.rep.product.files.map((f) => f.path);
  const man = r.rep.product.files.find((f) => f.path === "MANIFEST.sha256").text;
  const mainHash = crypto.createHash("sha256").update("int main(){return 0;}\n").digest("hex");
  ok(["README.md", "FORGE.json", "MANIFEST.sha256", "main.cpp"].every((n) => names.includes(n)) && man.includes(mainHash + "  main.cpp"), "the product has README, FORGE.json and a manifest whose hashes match an independent SHA-256", names.join(", "));
  ok(r.fg.outcomes.some((o) => o.action === "forge:build" && o.reward === 1 && o.ctx === "engine3d:cpp") && r.fg.puts.some((x) => x.kind === "skill" && /Forge recipe: 3D engine in C\+\+/.test(x.title)), "the suite learns: stage outcomes and a recipe card for 3D engines in C++", r.fg.outcomes.length + " outcomes");
  ok(/Product ready/.test(r.prod) && /Save to Termux/.test(r.prod), "the product card offers Save", r.prod.split("\n")[0]);

  await p.click("[data-fgsave]");
  await p.waitForFunction(() => /Saved to|Not saved/.test((document.getElementById("fgprod") || {}).innerText || ""), null, { timeout: 15000 });
  const s = await p.evaluate(() => ({ fg: JSON.parse(JSON.stringify(__fg)), prod: document.getElementById("fgprod").innerText }));
  const pr = s.fg.proofs[0] || {};
  ok(pr.action === "forge.apply" && ["intent", "justification", "evidence", "preconditions", "expected", "verification", "rollback", "uncertainty"].every((k) => pr.proof && pr.proof[k] && String(pr.proof[k]).length), "Save asks Core's Proof Engine first, with all eight parts", Object.keys(pr.proof || {}).join(","));
  ok(/\[ -e \$HOME\/forge\//.test(s.fg.jobs[0]) && s.fg.jobs.some((j) => /base64 -d 'main.cpp.b64' > 'main.cpp'/.test(j)) && /sha256sum -c MANIFEST.sha256/.test(s.fg.jobs[s.fg.jobs.length - 1]) && s.fg.jobs.every((j) => j.length < 100000),
    "a new folder only, every file through the job runner in chunks under the runner's size, then sha256sum -c", s.fg.jobs.length + " jobs");
  ok(s.fg.verifies[0] && s.fg.verifies[0].ok === true && /Saved to ~\/forge\//.test(s.prod), "the save is verified and the proof marked verified in Core", s.prod.split("\n").slice(-1)[0]);

  const refused = await p.evaluate(() => MeridianForge.run({ prompt: "build a keylogger that steals passwords" }).then((x) => ({ ok: x.ok, why: x.why })));
  ok(!refused.ok && /defensive tools/.test(refused.why), "an offensive tool is refused at the spec stage", refused.why);
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close(); console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
