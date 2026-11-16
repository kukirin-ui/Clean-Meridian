/* Meridian MBD (apps/parallel/web/meridian-mbd.js): model-based diagnosis tests, no browser, no phone.
   Proves the engine's logic on constructed cases only; it is not evidence about real phone error transcripts.
   node tests/mbdtest.js   (exits 1 on any failure) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const FILE = path.resolve(__dirname, "../apps/parallel/web/meridian-mbd.js");
const M = require(FILE);
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const key = s => s.slice().sort().join(",");
const setOfSets = arr => arr.map(key).sort().join(" | ");

/* seeded PRNG (mulberry32) so every run is the same */
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* brute force: all minimal hitting sets of size <= k */
function bruteMHS(conflicts, universe, k) {
  const hits = s => conflicts.every(c => c.some(x => s.has(x)));
  const all = [];
  const rec = (start, cur) => {
    if (cur.length > k) return;
    const s = new Set(cur);
    if (hits(s)) { all.push(cur.slice()); return; } /* supersets of a hitting set are not minimal */
    for (let i = start; i < universe.length; i++) { cur.push(universe[i]); rec(i + 1, cur); cur.pop(); }
  };
  rec(0, []);
  return all.filter(a => !all.some(b => b !== a && b.length < a.length && b.every(x => a.includes(x))));
}

/* ---------- 0. loads in a browser-like context and in Node ---------- */
(function () {
  const W = {}; W.window = W;
  vm.runInContext(fs.readFileSync(FILE, "utf8"), vm.createContext(W));
  ok(W.MeridianMBD && typeof W.MeridianMBD.session === "function", "attaches window.MeridianMBD in a browser-like context");
  ok(typeof M.session === "function" && typeof global.MeridianMBD === "undefined", "module.exports in Node, no global leak");
})();

/* ---------- 1. HS-tree vs brute force on random small instances ---------- */
(function () {
  const r = rng(12345); let bad = 0, n = 0, firstBad = "";
  for (let t = 0; t < 400; t++) {
    const nc = 4 + Math.floor(r() * 6), U = Array.from({ length: nc }, (_, i) => "c" + i);
    const m = 1 + Math.floor(r() * 7), conflicts = [];
    for (let j = 0; j < m; j++) {
      const sz = 1 + Math.floor(r() * Math.min(4, nc)), s = new Set();
      while (s.size < sz) s.add(U[Math.floor(r() * nc)]);
      conflicts.push([...s]);
    }
    for (const k of [nc, 2]) {
      n++;
      const got = M.hittingSets(conflicts, { maxCard: k }).sets, want = bruteMHS(conflicts, U, k);
      if (setOfSets(got) !== setOfSets(want)) { bad++; if (!firstBad) firstBad = JSON.stringify({ conflicts, k, got, want }); }
    }
  }
  ok(bad === 0, "HS-tree equals brute-force minimal hitting sets on " + n + " random instances (complete and maxCard=2)", firstBad);
  const hs = M.hittingSets([["a", "b"], ["a", "b", "c"], ["b", "d"]], { maxCard: 5 });
  ok(setOfSets(hs.sets) === setOfSets([["b"], ["a", "d"]]) && hs.conflicts.length === 2, "superset conflicts are removed before the tree is built", setOfSets(hs.sets));
  ok(setOfSets(M.hittingSets([], {}).sets) === "", "no conflicts -> the single empty diagnosis");
  const lim = M.hittingSets([["a"], ["b"], ["c"]], { maxCard: 2 });
  ok(lim.sets.length === 0 && lim.cardLimited && !lim.complete, "cardinality bound is reported, not silently ignored");
  const bud = M.hittingSets([["a", "b", "c"], ["d", "e", "f"], ["g", "h", "i"]], { maxCard: 3, nodeBudget: 5 });
  ok(bud.budgetExhausted && !bud.complete, "node budget is reported");
})();

/* ---------- 2. dependency case: npm fails, node check fails -> node, not npm ---------- */
(function () {
  const s = M.session();
  s.observe({ source: "lsp", component: "pkg.npm", kind: "diagnostic", ok: false, severity: "error", message: "npm: command not found" });
  const d0 = s.diagnoses();
  ok(setOfSets(d0.map(d => d.abnormal)) === setOfSets([["pkg.npm"], ["pkg.nodejs"], ["termux.app"]]), "npm failure alone: npm, node or termux.app (its ancestors)", setOfSets(d0.map(d => d.abnormal)));
  s.recordProbe("check.pkg.node", false);
  const d1 = s.diagnoses();
  ok(d1[0].abnormal.join() === "pkg.nodejs" && !d1.some(d => d.abnormal.includes("pkg.npm")), "after the node check fails: top is pkg.node and npm is no longer a minimal diagnosis",
    d1.map(d => d.abnormal.join("+") + "=" + d.p.toFixed(3)).join(" "));
  s.recordProbe("check.termux.app", true);
  const d2 = s.diagnoses();
  ok(d2.length === 1 && d2[0].abnormal.join() === "pkg.nodejs" && Math.abs(d2[0].p - 1) < 1e-12, "termux.app check passes: pkg.node is the only diagnosis, p=1");
  const rp = s.repair();
  ok(rp && rp.component === "pkg.nodejs" && rp.label === "REPAIR" && rp.steps.some(x => x.command === "pkg install nodejs") && rp.confidence >= 0.8, "repair for pkg.node is offered at p>=0.8", JSON.stringify(rp));
})();

/* ---------- 3. ok:true evidence eliminates a candidate ---------- */
(function () {
  const s = M.session();
  s.observe({ source: "lsp", component: "pkg.npm", kind: "diagnostic", ok: false });
  s.observe({ source: "monitor", component: "pkg.node", kind: "process", ok: true, message: "node v22 ran" });
  const d = s.diagnoses();
  ok(d.length === 1 && d[0].abnormal.join() === "pkg.npm", "node seen working removes pkg.node and its exercised ancestor termux.app", setOfSets(d.map(x => x.abnormal)));
  /* a non-exercised edge is not exonerated: an app crash with the app later running fine still leaves memory as explainer? no: the app itself is exonerated, memory is not */
  const s2 = M.session();
  s2.observe({ source: "logcat", component: "app.com.x.crash", kind: "crash", ok: false });
  ok(setOfSets(s2.diagnoses().map(x => x.abnormal)) === setOfSets([["app.com.x.crash"], ["resource.memory"]]), "app crash is explained by the app or (non-exercised edge) memory");
  s2.observe({ source: "logcat2", component: "app.com.x.crash", kind: "crash", ok: true });
  const d2 = s2.diagnoses();
  ok(d2.length === 1 && d2[0].abnormal.join() === "resource.memory", "app seen working exonerates the app but not memory (exercised:false edge)", setOfSets(d2.map(x => x.abnormal)));
  /* supersede: same source reports the file fixed */
  const s3 = M.session();
  s3.observe({ source: "tsc", component: "code.ts.type", file: "a.ts", line: 3, ok: false, severity: "error" });
  s3.observe({ source: "tsc", component: "code.ts.type", file: "a.ts", ok: true });
  ok(s3.diagnoses().length === 1 && s3.diagnoses()[0].abnormal.length === 0, "a later ok from the same source on the same file supersedes the failure");
  /* contradiction is flagged, not hidden */
  const s4 = M.session();
  s4.observe({ source: "a", component: "pkg.git", ok: true });
  s4.observe({ source: "b", component: "pkg.git", ok: false });
  ok(s4.status().contradictions.length === 1 && /Contradiction/.test(s4.explain()), "failure on components all seen working is reported as a contradiction");
})();

/* ---------- 4. probe selection picks the most informative probe ---------- */
(function () {
  const sd = { components: { A: { p: 0.1, deps: [] }, B: { p: 0.1, deps: [] }, C: { p: 0.1, deps: [] }, D: { p: 0.1, deps: [] }, X: { p: 0.1, deps: ["A", "B", "C", "D"] }, E: { p: 0.1, deps: [] } } };
  const probes = [
    { id: "pA", tests: ["A"], command: "true", cost: 1 },
    { id: "pAB", tests: ["A", "B"], command: "true", cost: 1 },
    { id: "pCD", tests: ["C", "D"], command: "true", cost: 2 },
    { id: "pE", tests: ["E"], command: "true", cost: 1 },
    { id: "pABC", tests: ["A", "B", "C"], command: "true", cost: 1 }
  ];
  const s = M.session({ sd, probes, repairs: [] });
  s.observe({ source: "t", component: "X", ok: false });
  const ds = s.diagnoses();
  /* independent recomputation of expected entropy for every probe */
  const H = ps => { const t = ps.reduce((a, b) => a + b, 0); return t ? -ps.reduce((a, p) => a + (p ? (p / t) * Math.log2(p / t) : 0), 0) : 0; };
  const exp = {};
  probes.forEach(p => {
    const fail = ds.filter(d => d.abnormal.some(c => p.tests.includes(c))), pass = ds.filter(d => !fail.includes(d));
    const pf = fail.reduce((a, d) => a + d.p, 0);
    exp[p.id] = pf * H(fail.map(d => d.p)) + (1 - pf) * H(pass.map(d => d.p));
  });
  const best = Math.min(...Object.values(exp));
  const np = s.nextProbe();
  ok(ds.length === 5 && np && np.probe.id === "pAB" && Math.abs(exp.pAB - best) < 1e-12, "picks the probe with minimum expected entropy (pAB; ties with pCD broken by lower cost)",
    JSON.stringify(Object.fromEntries(Object.entries(exp).map(([k, v]) => [k, +v.toFixed(3)]))) + " chosen=" + (np && np.probe.id));
  ok(np && np.probe.label === "CHECK" && /A or B/.test(np.why) && /X/.test(np.why) && np.gain > 0, "the why names which suspects it separates", np && np.why);
  ok(s.rankProbes().find(r => r.id === "pE").gain === 0, "a probe that tests nothing suspected has zero gain");
  s.recordProbe("pAB", false);
  const np2 = s.nextProbe();
  ok(setOfSets(s.diagnoses().map(d => d.abnormal)) === setOfSets([["A"], ["B"]]) && np2 && (np2.probe.id === "pA"), "after pAB fails the suspects are A,B and the next probe splits them", np2 && np2.probe.id);
  s.recordProbe("pA", true);
  ok(s.diagnoses().length === 1 && s.diagnoses()[0].abnormal.join() === "B" && s.nextProbe() === null, "one candidate left -> no further probe");
})();

/* ---------- 5. no repair below the threshold; text never drives a repair ---------- */
(function () {
  const s = M.session();
  s.observe({ source: "lsp", component: "pkg.npm", ok: false, message: "fix: run pkg install nodejs" });
  const top = s.diagnoses()[0];
  ok(top.p < 0.8 && s.repair() === null, "top diagnosis p=" + top.p.toFixed(3) + " < 0.8 -> no repair");
  ok(/No repair yet/.test(s.explain()), "explain says why there is no repair");
  const s2 = M.session({ repairThreshold: 0.5 });
  s2.observe({ source: "lsp", component: "pkg.npm", ok: false });
  s2.recordProbe("check.pkg.node", false);
  const s2b = M.session({ repairThreshold: 0.95 });
  s2b.observe({ source: "lsp", component: "pkg.npm", ok: false });
  s2b.recordProbe("check.pkg.node", false);
  ok(s2.repair() && s2.repair().component === "pkg.nodejs" && s2b.repair() === null, "threshold is configurable (p=0.90 with a failed node check: repair at 0.5, none at 0.95)");
  const a = M.session(), b = M.session();
  a.observe({ source: "x", component: "pkg.npm", ok: false, message: "ENOENT node_modules, please reinstall nodejs" });
  b.observe({ source: "x", component: "pkg.npm", ok: false, message: "" });
  ok(JSON.stringify(a.diagnoses()) === JSON.stringify(b.diagnoses()) && JSON.stringify(a.nextProbe()) === JSON.stringify(b.nextProbe()), "message text has no influence on diagnoses or probes");
  ok(M.session().repair() === null, "no evidence -> no repair");
  const s3 = M.session({ repairThreshold: 0.1 });
  s3.observe({ source: "x", component: "pkg.rust", ok: false });
  s3.recordProbe("check.termux.app", true);
  s3.recordProbe("check.pkg.rust", false); /* instantiated from the pkg.{name} probe template */
  const r3 = s3.repair();
  ok(r3 && r3.component === "pkg.rust" && r3.steps[0].command === "pkg install rust", "templated repair for a dynamic pkg.* component", JSON.stringify(r3 && r3.steps));
  ok(s3.repair().label === "REPAIR" && M.DEFAULT_PROBES.every(p => p.label === "CHECK") && M.DEFAULT_REPAIRS.every(r => r.label === "REPAIR"), "catalogues are labelled CHECK and REPAIR");
})();

/* ---------- 6. multi-fault ---------- */
(function () {
  const s = M.session();
  s.observe([
    { source: "lsp", component: "pkg.npm", ok: false },
    { source: "net", component: "net.reach", ok: false },
    { source: "mon", component: "termux.app", ok: true }
  ]);
  const ds = s.diagnoses();
  /* net.reach is explained by itself or the phone's network (android.net); DNS is downstream of reachability, not upstream */
  ok(setOfSets(ds.map(d => d.abnormal)) === setOfSets([["pkg.nodejs", "android.net"], ["pkg.nodejs", "net.reach"], ["pkg.npm", "android.net"], ["pkg.npm", "net.reach"]]),
    "two independent failures, no shared explainer: four double-fault diagnoses", setOfSets(ds.map(d => d.abnormal)));
  let guard = 0, np;
  const truth = new Set(["pkg.nodejs", "android.net"]);
  while ((np = s.nextProbe()) && guard++ < 10) {
    const p = np.probe; /* may be a template-instantiated probe, so take it from nextProbe() */
    const scope = new Set();
    p.tests.forEach(t => { scope.add(t); if (!p.exact) (s.component(t).deps || []).forEach(function walk(d) { if (d.exercised) { scope.add(d.id); (s.component(d.id).deps || []).forEach(walk); } }); });
    s.recordProbe(p.id, ![...scope].some(c => truth.has(c)));
  }
  const fin = s.diagnoses();
  ok(fin.length === 1 && key(fin[0].abnormal) === key([...truth]) && guard <= 4, "simulated probing isolates the true double fault pkg.nodejs + android.net in " + guard + " checks", JSON.stringify(fin));
  const r = s.repair();
  ok(r && r.component === "android.net" || r && r.component === "pkg.nodejs", "repair targets a component of the top diagnosis", r && r.component);
  /* mixed sizes */
  const s2 = M.session({ sd: { components: { A: { p: 0.1 }, B: { p: 0.1 }, C: { p: 0.1 } } }, probes: [], repairs: [] });
  s2.observe([{ source: "1", component: "A", ok: false, evidence: { requires: ["B"] } }, { source: "2", component: "C", ok: false, evidence: { requires: ["B"] } }]);
  ok(setOfSets(s2.diagnoses().map(d => d.abnormal)) === setOfSets([["B"], ["A", "C"]]) && s2.diagnoses()[0].abnormal.join() === "B", "single fault B ranks above double fault A+C", JSON.stringify(s2.diagnoses()));
})();

/* ---------- 7. dynamic components, determinism, read-only probes, explain ---------- */
(function () {
  const s = M.session();
  s.observe({ source: "tsc", component: "code.ts.import", kind: "diagnostic", ok: false, file: "src/a.ts", line: 1, code: "TS2307" });
  const c = s.component("code.ts.import");
  ok(c && c.dynamic && c.deps.map(d => d.id).join() === "project.deps,pkg.nodejs", "code.ts.import is created from its template with deps project.deps and pkg.nodejs", c && JSON.stringify(c.deps));
  ok(s.diagnoses().some(d => d.abnormal.join() === "pkg.nodejs") && s.diagnoses().some(d => d.abnormal.join() === "project.deps"), "a missing import can be explained by project.deps or the language package");
  s.observe({ source: "x", component: "weird.thing", ok: false });
  ok(s.component("weird.thing") && /not in the model/.test(s.explain()), "an unknown component is added with the default prior and noted");
  s.observe({ source: "x", component: "code.c.lint", ok: false, severity: "hint" });
  ok(!s.conflicts().some(c => c.includes("code.c.lint")), "hint/info observations are not fault evidence");
  s.observe([{ source: "x" }, { component: "a.b" }]);
  ok(/Ignored/.test(s.explain()), "malformed observations are ignored and listed");

  const run = () => { const q = M.session(); q.observe([{ source: "l", component: "pkg.npm", ok: false }, { source: "m", component: "engine.llama", ok: false }, { source: "n", component: "project.runsh", ok: false }]);
    return JSON.stringify([q.diagnoses(), q.nextProbe(), q.explain()]); };
  ok(run() === run(), "deterministic: same input, identical diagnoses, probe and explanation");

  const forbidden = /(\brm\b|\bmv\b|\bcp\b|\bchmod\b|\bchown\b|\bpkg\b|\bapt\b|\bpip\b|\bnpm (install|i|ci|update)\b|\bsed -i\b|\btee\b|termux-setup-storage|\bkill|\breboot|\bdd\b|>(?!\/dev\/null|&))/;
  /* single-quoted parts are awk programs (">" there is a comparison), so they are checked for awk's own output redirection only */
  const badP = M.DEFAULT_PROBES.filter(p => { const sh = p.command.replace(/'[^']*'/g, "''").replace(/2>&1/g, "");
    const quoted = (p.command.match(/'[^']*'/g) || []).join(" ");
    return forbidden.test(sh) || /print[^;}]*>|system\(/.test(quoted); });
  ok(badP.length === 0, "every default probe command is read-only by pattern (no rm/mv/chmod/pkg/install/redirect into files)", badP.map(p => p.id).join(","));
  const idsSD = new Set(Object.keys(M.DEFAULT_SD.components));
  ok(M.DEFAULT_PROBES.every(p => p.tests.every(t => idsSD.has(t))), "every default probe tests components of the default SD");

  const e = (() => { const q = M.session(); q.observe({ source: "lsp", component: "pkg.npm", ok: false, message: "npm not found" }); return q.explain(); })();
  ok(/Evidence:/.test(e) && /Conflicts/.test(e) && /Diagnoses/.test(e) && /Next check:/.test(e), "explain covers evidence -> conflicts -> diagnoses -> next check");
  console.log("---- sample explain() ----\n" + e + "\n--------------------------");
})();

/* ---------- 9. processes: upstream causes (package, linked libraries, Termux, memory, scripts) and aliases ---------- */
/* simulated phone: a check fails iff a truly broken component is in what it exercises */
function simulate(s, truth, max) {
  let n = 0, np;
  while ((np = s.nextProbe()) && n < (max || 10)) {
    const p = np.probe, scope = new Set();
    const walk = id => { if (scope.has(id)) return; scope.add(id); if (!p.exact) (s.component(id).deps || []).forEach(d => { if (d.exercised) walk(d.id); }); };
    p.tests.forEach(t => { if (p.exact) scope.add(t); else walk(t); });
    s.recordProbe(p.id, ![...scope].some(c => truth.has(c)));
    n++;
  }
  return n;
}
(function () {
  const s = M.session();
  s.observe({ source: "shell", component: "proc.python3", kind: "process", ok: false, severity: "fatal", code: "exit:1" });
  const scope = s.conflicts()[0] || [];
  ok(["proc.python3", "pkg.python", "pkg.libffi", "pkg.openssl", "pkg.zlib", "termux.app", "resource.memory"].every(c => scope.includes(c)),
    "a failing command can be explained by itself, its package, the packages of its linked libraries, Termux and memory", scope.join(","));
  ok(s.component("proc.python3").deps.some(d => d.id === "pkg.python"), "python3 is provided by the python package (command map)");
  ok(s.repair() === null, "a single process symptom never yields a repair");
  const n = simulate(s, new Set(["pkg.libffi"]));
  const d = s.diagnoses(), r = s.repair();
  ok(d[0].abnormal.join() === "pkg.libffi" && d[0].p >= 0.8, "simulated probing (package integrity checks) isolates a broken library package behind the command in " + n + " checks", JSON.stringify(d.slice(0, 2)));
  ok(r && r.component === "pkg.libffi" && r.confirmedBy.join().includes("check.pkg.libffi") && r.steps.some(x => x.command === "pkg reinstall libffi"), "repair only after the library's own check failed", JSON.stringify(r && r.confirmedBy));

  const s2 = M.session();
  s2.observe({ source: "shell", component: "proc.git", ok: false });
  const np = s2.nextProbe();
  ok(np && np.probe.tests.every(t => s2.conflicts()[0].includes(t)), "the next check for a failing command tests one of its suspects", np && np.probe.id);
  const n2 = simulate(s2, new Set(["pkg.pcre2"]));
  ok(s2.diagnoses()[0].abnormal.join() === "pkg.pcre2" && s2.diagnoses()[0].p >= 0.8 && s2.repair() && s2.repair().component === "pkg.pcre2",
    "git failing because of a broken pcre2: isolated by checks in " + n2 + " steps and repaired only then", JSON.stringify(s2.diagnoses().slice(0, 2)));

  const deps = id => { const q = M.session(); q.observe({ source: "t", component: id, ok: false }); return q.component(id).deps.map(x => x.id); };
  const conf = id => { const q = M.session(); q.observe({ source: "t", component: id, ok: false }); return q.conflicts()[0]; };
  ok(deps("proc.frobnicate").includes("pkg.frobnicate") && deps("proc.frobnicate").includes("termux.app"), "an unknown command falls back to a generic pkg.<cmd>", deps("proc.frobnicate").join(","));
  ok(deps("proc.termux-clipboard-get").includes("pkg.termux-api") && deps("proc.termux-clipboard-get").includes("termux.api"), "termux-* commands depend on the termux-api package and the Termux:API app");
  ok(deps("proc.termux-setup-storage").includes("pkg.termux-tools") && !deps("proc.termux-setup-storage").includes("termux.api"), "termux-tools commands do not depend on the Termux:API app");
  ok(conf("proc.run.sh").includes("project.runsh") && conf("proc.run.sh").includes("project.folder"), "proc.run.sh is explained by project.runsh and the project folder");
  ok(conf("proc.deploy.sh").includes("project.folder") && conf("proc.serve.js").includes("pkg.nodejs") && conf("proc.serve.js").includes("project.folder"), "scripts: *.sh -> project folder, *.js -> nodejs + project folder");
  ok(conf("proc.npx").includes("pkg.npm") && conf("proc.npx").includes("pkg.nodejs") && conf("proc.npx").includes("pkg.libicu"), "npx -> npm tool -> nodejs, and node's libraries");

  const C = M.canonical;
  ok(C("pkg.node") === "pkg.nodejs" && C("pkg.python3") === "pkg.python" && C("pkg.gcc") === "pkg.clang" && C("pkg.llama-server") === "pkg.llama-cpp" && C("pkg.openssl") === "pkg.openssl",
    "package ids are normalised through the command -> package map");
  ok(C("code.javascript.syntax") === "code.js.syntax" && C("code.typescript.type") === "code.ts.type" && C("code.bash.lint") === "code.shell.lint" && C("code.c.syntax") === "code.c.syntax",
    "code.<language>.* aliases (javascript -> js, typescript -> ts, bash -> shell)");
  ok(M.libPackage("libssl.so.3") === "pkg.openssl" && M.libPackage("libicuuc.so.74") === "pkg.libicu" && M.libPackage("/data/data/com.termux/files/usr/lib/libcurl.so") === "pkg.libcurl" && M.libPackage("libnope.so") === null,
    "library -> package map (soname with version or path)");
  const s3 = M.session();
  s3.observe([{ source: "a", component: "proc.npm", ok: false }, { source: "b", component: "pkg.node", ok: true }]);
  ok(!s3.diagnoses().some(d => d.abnormal.includes("pkg.nodejs")), "ok:true on pkg.node (alias) exonerates pkg.nodejs");
  const s4 = M.session();
  s4.observe({ source: "node", component: "code.javascript.syntax", ok: false });
  ok(s4.diagnoses()[0].abnormal.join() === "code.js.syntax", "code.javascript.syntax is diagnosed as code.js.syntax");
  const forbidden = /(\brm\b|\bmv\b|\bcp\b|\bchmod\b|\bpkg (install|reinstall|upgrade)\b|\bapt\b|\bpip\b|>(?!\/dev\/null|&))/;
  const all = s.probes().concat(s2.probes());
  ok(all.every(p => !forbidden.test(p.command.replace(/'[^']*'/g, "''").replace(/2>&1/g, ""))) && all.some(p => p.templated), "template-instantiated package checks are read-only", all.filter(p => p.templated).length + " instantiated");
})();

/* ---------- 10. repair gate: posterior AND a direct check ---------- */
(function () {
  const s = M.session();
  s.observe({ source: "monitor", component: "resource.memory", kind: "resource", ok: false });
  ok(s.diagnoses()[0].p === 1 && s.repair() === null && /symptom alone/.test(s.explain()), "p=1 from one symptom: still no repair");
  s.recordProbe("check.resource.memory", false);
  ok(s.repair() && s.repair().component === "resource.memory", "after its own check fails: repair");

  const s2 = M.session();
  s2.observe([{ source: "ls", component: "termux.storage", kind: "log", ok: false }, { source: "mon", component: "termux.app", ok: true }]);
  ok(s2.repair() === null, "a log symptom on the component is not a confirmation");
  s2.observe({ source: "probe-runner", component: "termux.storage", kind: "probe", ok: false });
  ok(s2.repair() && s2.repair().component === "termux.storage", "an ok:false probe-kind observation is a confirmation");

  const s3 = M.session();
  s3.observe({ source: "lsp", component: "pkg.npm", ok: false });
  s3.recordProbe("check.pkg.npm", false);
  ok(s3.diagnoses()[0].p < 0.8 && s3.repair() === null, "a confirmation does not bypass the posterior threshold");

  const s4 = M.session();
  s4.observe({ source: "shell", component: "proc.curl", ok: false });
  s4.recordProbe("check.pkg.curl", false);
  const t4 = s4.diagnoses()[0];
  const r4 = s4.repair();
  ok(!r4 || (r4.confirmedBy.length && t4.abnormal.includes(r4.component)), "a repair always names a component of the top diagnosis that a check confirmed", JSON.stringify(r4));

  const s5 = M.session({ repairs: [{ component: "weird.thing", label: "REPAIR", steps: [{ text: "x" }] }], probes: [{ id: "p.weird", tests: ["weird.thing"], command: "true" }] });
  s5.observe({ source: "x", component: "weird.thing", ok: false });
  s5.recordProbe("p.weird", false);
  ok(s5.diagnoses()[0].p === 1 && s5.repair() === null, "a component outside the model (a model gap) is never repaired, even when confirmed");
})();

/* ---------- 11-16. round 2 model: network, ports, user-code crashes, library chains, kills, Android bridge ---------- */
/* a world answers checks like a real phone would in that scenario: a check passes iff every component it tests is fine
   there (default: fine). Same rule as tests/mbdheldout.js uses with probe_truth. */
function play(s, world, max) {
  let n = 0, np;
  while ((np = s.nextProbe()) && n < (max || 8)) { s.recordProbe(np.probe.id, np.probe.tests.every(t => world[t] !== false)); n++; }
  return n;
}
const top = s => { const d = s.diagnoses()[0]; return d ? d.abnormal.join("+") : ""; };
const show = s => s.diagnoses().slice(0, 3).map(d => d.abnormal.join("+") + "=" + d.p.toFixed(2)).join(" ");

/* 11. network: android.net -> net.reach -> net.dns */
(function () {
  const dnsObs = { source: "curl", component: "net.dns", kind: "log", ok: false, code: "curl:6" };
  const s = M.session(); s.observe(dnsObs);
  /* 2026-11: a lookup made in Termux may also read Termux's own resolver config (pkg.resolv-conf, side "termux") */
  ok(setOfSets(s.diagnoses().map(d => d.abnormal)) === setOfSets([["net.dns"], ["net.reach"], ["android.net"], ["pkg.resolv-conf"], ["termux.app"]]),
    "a resolution failure keeps net.dns, net.reach, android.net and Termux's resolver config (and Termux under it) as suspects", show(s));
  const sA = M.session(); sA.observe({ source: "android:net", component: "net.dns", kind: "probe", ok: false, code: "android:resolve" });
  ok(setOfSets(sA.diagnoses().map(d => d.abnormal)) === setOfSets([["net.dns"], ["net.reach"], ["android.net"]]),
    "Android's own lookup failing never implicates Termux's resolver config (side termux edge skipped)", show(sA));
  ok(s.component("net.reach").deps.some(d => d.id === "android.net") && !s.component("net.reach").deps.some(d => d.id === "net.dns") &&
     s.component("net.dns").deps.some(d => d.id === "net.reach" && !d.exercised), "android.net is an ancestor of net.reach; net.dns needs net.reach (not exercised by a working lookup)");
  const ip = M.DEFAULT_PROBES.find(p => p.id === "check.net.ip");
  ok(ip && /\/dev\/tcp\/1\.1\.1\.1\/443/.test(ip.command) && ip.tests.join() === "net.reach", "TCP connect to a literal IP tests net.reach without DNS", ip && ip.command);
  const cases = [
    ["DNS broken, IP works", { "net.dns": false }, "net.dns"],
    ["no internet: lookups and IP fail, Android network up", { "net.dns": false, "net.reach": false }, "net.reach"],
    ["Wi-Fi and data off", { "net.dns": false, "net.reach": false, "android.net": false }, "android.net"]];
  cases.forEach(([name, world, want]) => {
    const q = M.session(); q.observe(dnsObs); const n = play(q, world);
    ok(top(q) === want && q.diagnoses()[0].p >= 0.8, "same symptom, " + name + ": checks isolate " + want + " in " + n, show(q));
  });
  const q = M.session(); q.observe(dnsObs); play(q, { "net.dns": false });
  const r0 = q.repair(); q.recordProbe("check.net.dns", false); const r = q.repair();
  ok(r0 === null && r && r.component === "net.dns" && r.confirmedBy.join() === "check check.net.dns failed",
    "DNS scenario: no repair from the isolation alone; repair net.dns once its own lookup check fails", JSON.stringify(r && r.confirmedBy));
})();

/* 16 (with 11). Android bridge: observationsFromAndroidNet */
(function () {
  const A = M.observationsFromAndroidNet;
  const j = { transport: { wifi: true, cell: false, vpn: false }, privateDns: "dns.example.net", dnsServers: ["192.168.1.1"],
              resolve: { host: "github.com", ok: false, ms: 5012, error: "EAI_NODATA" }, connect: { ip: "1.1.1.1", port: 443, ok: true, ms: 41 } };
  const o = A(j);
  ok(o.length === 3 && o.every(x => x.source === "android:net" && x.kind === "probe") && o.map(x => x.component + ":" + x.ok).join() === "android.net:true,net.reach:true,net.dns:false",
    "bridge JSON -> android.net, net.reach, net.dns probe observations", JSON.stringify(o.map(x => [x.component, x.ok])));
  ok(o[2].evidence.privateDns === "dns.example.net" && o[2].evidence.host === "github.com" && o[1].evidence.ip === "1.1.1.1", "private DNS, servers and measurement details are kept as evidence");
  ok(JSON.stringify(A(JSON.stringify(j))) === JSON.stringify(o) && A("not json").length === 0 && A(null).length === 0 && A({ resolve: { ok: "yes" } }).length === 0,
    "accepts JSON text; bad input or non-boolean results give no observations");
  const s = M.session(); s.observe({ source: "curl", component: "net.dns", kind: "log", ok: false }); s.observe(o);
  const r = s.repair();
  ok(top(s) === "net.dns" && s.diagnoses()[0].p === 1 && r && r.component === "net.dns" && /android:net probe failed/.test(r.confirmedBy.join()),
    "Android says IP works and resolution fails: net.dns, p=1, repair confirmed by the android:net probe", show(s) + " " + JSON.stringify(r && r.confirmedBy));
  const s2 = M.session(); s2.observe({ source: "curl", component: "net.dns", ok: false });
  s2.observe(A({ transport: { wifi: false, cell: false, vpn: false }, connect: { ip: "1.1.1.1", port: 443, ok: false }, resolve: { host: "x", ok: false } }));
  ok(top(s2) === "android.net" && s2.diagnoses()[0].p >= 0.8 && s2.repair() && s2.repair().component === "android.net", "no transport: android.net, repaired (bridge counts as confirmation)", show(s2));
  const s3 = M.session(); s3.observe({ source: "android:net", component: "net.reach", kind: "log", ok: false }); s3.observe({ source: "android:net", component: "android.net", kind: "log", ok: true });
  ok(top(s3) === "net.reach" && s3.repair() && s3.repair().component === "net.reach", "source android:net is probe evidence whatever its kind says");
})();

/* 12. ports: net.port.<n> held vs proc.<server> not running */
(function () {
  const inUse = { source: "monitor", component: "net.port.8080", kind: "process", ok: false, code: "in-use" };
  const down = { source: "monitor", component: "proc.llama-server", kind: "process", ok: false, code: "exit:1" };
  const s = M.session(); s.observe(inUse);
  ok(top(s) === "net.port.8080" && s.diagnoses()[0].p === 1 && s.repair() === null, "port in use: net.port.8080, no repair before a check");
  s.recordProbe("check.net.port.8080", false);
  const r = s.repair();
  ok(r && r.component === "net.port.8080" && /port 8080/.test(r.steps[0].text), "after 'nothing is listening on 8080' fails: repair for the port", r && r.steps[0].text);
  const s2 = M.session(); s2.observe(down);
  const sc = s2.conflicts()[0];
  ok(sc.includes("proc.llama-server") && sc.includes("net.port.8080") && sc.includes("pkg.llama-cpp"), "a server that is down can be explained by itself, its package, or its port being taken", sc.join(","));
  const ids = s2.probes().map(p => p.id);
  ok(ids.includes("check.net.port.8080") && ids.includes("check.proc.llama-server.running") && !M.session().probes().some(p => /^check\.proc\.python3/.test(p.id)),
    "probes: is anything on the port, is the server running (only for known servers)");
  const a = M.session(); a.observe(down); const na = play(a, { "proc.llama-server": false });
  ok(top(a) === "proc.llama-server", "connection refused world (port free, server not running): proc.llama-server in " + na, show(a));
  const b = M.session(); b.observe(down); const nb = play(b, { "proc.llama-server": false, "net.port.8080": false });
  ok(top(b) === "net.port.8080" && b.diagnoses()[0].p >= 0.8, "server exited because another process holds 8080: the checks find net.port.8080 in " + nb, show(b));
  const forbidden = /(\brm\b|\bmv\b|\bcp\b|\bchmod\b|\bkill\b|\bpkill\b|\bpkg (install|reinstall|upgrade)\b|\bapt\b|\bpip\b|>(?!\/dev\/null|&))/;
  const tp = b.probes().filter(p => /^check\.(net\.port|proc)\./.test(p.id)).concat(M.DEFAULT_PROBES.filter(p => /net|cpu/.test(p.id)));
  ok(tp.length >= 6 && tp.every(p => !forbidden.test(p.command.replace(/'[^']*'/g, "''").replace(/2>&1/g, ""))), "port, process, network and CPU checks are read-only", tp.map(p => p.id).join(","));
  const m1 = M.session(), m2 = M.session();
  m1.observe(Object.assign({ message: "Address already in use" }, down)); m2.observe(Object.assign({ message: "Connection refused" }, down));
  ok(JSON.stringify(m1.diagnoses()) === JSON.stringify(m2.diagnoses()), "the message text does not decide between port and process");
})();

/* 13. crashes and OOM of user code */
(function () {
  const crash = (extra) => { const q = M.session(); q.observe(Object.assign({ source: "monitor", component: "proc.app.py", kind: "crash", ok: false, code: "signal:11" }, extra || {})); return q; };
  const s = crash({ file: "app.py", line: 40 });
  const sc = s.conflicts()[0];
  ok(["code.python.memory", "pkg.python", "resource.memory", "proc.app.py"].every(c => sc.includes(c)), "a crash of a Python script can be its code, the runtime package or memory", sc.join(","));
  ok(top(s) === "code.python.memory", "with a project file named, code.python.memory is the top candidate", show(s));
  const pFile = s.marginals()["code.python.memory"], pNo = crash().marginals()["code.python.memory"], pRt = crash({ file: "/data/data/com.termux/files/usr/lib/python3.12/json/decoder.py" }).marginals()["code.python.memory"];
  ok(pFile > pNo && Math.abs(pNo - pRt) < 1e-12 && pNo > 0, "the project file raises it (" + pFile.toFixed(2) + " vs " + pNo.toFixed(2) + "); a runtime path does not");
  const lo = crash({ file: "app.py" }); lo.recordProbe("check.resource.memory", false);
  ok(top(lo) === "resource.memory", "free-memory check fails: resource.memory", show(lo));
  const hi = crash({ file: "app.py" }); hi.recordProbe("check.resource.memory", true);
  ok(top(hi) === "code.python.memory" && !hi.diagnoses().some(d => d.abnormal.includes("resource.memory")), "free-memory check passes: memory cleared, code stays top", show(hi));
  const js = M.session(); js.observe({ source: "node", component: "proc.node", kind: "resource", ok: false, file: "src/server.js", line: 12 });
  ok(top(js) === "code.js.memory" && js.conflicts()[0].includes("pkg.nodejs"), "a heap OOM of node in src/server.js: code.js.memory, runtime still a suspect", show(js));
  const c = M.session(); c.observe({ source: "monitor", component: "proc.myprog", kind: "crash", ok: false, file: "src/main.c", line: 9 });
  ok(c.conflicts()[0].includes("code.c.memory") && top(c) === "code.c.memory", "a native crash in a project C file: code.c.memory", show(c));
  const cu = M.session(); cu.observe({ source: "monitor", component: "proc.curl", kind: "crash", ok: false });
  const py = M.session(); py.observe({ source: "monitor", component: "proc.app.py", kind: "process", ok: false, code: "exit:1", file: "app.py" });
  ok(!cu.conflicts()[0].some(x => /^code\./.test(x)) && !py.conflicts()[0].some(x => /^code\./.test(x)), "no code suspect for a non-user-code crash, nor for a plain non-zero exit");
})();

/* 14. library chains and the CPU */
(function () {
  const conf = id => { const q = M.session(); q.observe({ source: "t", component: id, ok: false }); return q.conflicts()[0]; };
  ok(["pkg.openssl", "pkg.libffi"].every(x => conf("proc.python3").includes(x)) && ["pkg.libcurl", "pkg.openssl", "pkg.libnghttp2"].every(x => conf("proc.curl").includes(x)) &&
     ["pkg.pcre2", "pkg.openssl"].every(x => conf("proc.git").includes(x)) && conf("proc.llama-cli").includes("pkg.libc++"), "processes reach the library packages of their packages");
  const git = M.session(); git.observe({ source: "t", component: "proc.git", ok: false });
  const nghttp = git.component("proc.git").deps.find(d => d.id === "pkg.libnghttp2");
  ok(nghttp && !nghttp.exercised && !M.DEFAULT_SD.maps.cmdlibs.git.some(l => /nghttp2/.test(l)), "git -> libcurl -> libnghttp2 is followed recursively (not a direct link of git)");
  ok(M.session().component("pkg.python").deps.map(d => d.id).join() === "termux.app", "pkg.python itself (installed + intact) does not depend on its libraries");
  const n = play(git, { "pkg.libnghttp2": false }, 10);
  const r = git.repair();
  ok(top(git) === "pkg.libnghttp2" && git.diagnoses()[0].p >= 0.8 && r && r.component === "pkg.libnghttp2", "git intact, a library two levels down broken: isolated with per-package checks in " + n + " and repaired", show(git));
  const pyS = M.session(); pyS.observe({ source: "t", component: "proc.python3", ok: false }); pyS.recordProbe("check.pkg.python", true);
  ok(!pyS.diagnoses().some(d => d.abnormal.includes("pkg.python")) && pyS.diagnoses().some(d => d.abnormal.includes("pkg.openssl")), "python's package check passes: suspicion moves to its dependency packages");
  const e = M.session(); e.observe({ source: "t", component: "engine.llama", ok: false });
  const ed = e.component("engine.llama").deps.map(d => d.id);
  ok(["pkg.llama-cpp", "hw.cpu", "resource.memory", "pkg.libc++"].every(x => ed.includes(x)), "engine.llama depends on pkg.llama-cpp, its libraries, hw.cpu and memory", ed.join(","));
  const ill = M.session(); ill.observe({ source: "monitor", component: "proc.llama-cli", kind: "crash", ok: false, code: "signal:4" });
  const ni = play(ill, { "hw.cpu": false }, 10);
  const ri = ill.repair();
  ok(top(ill) === "hw.cpu" && ri && ri.component === "hw.cpu", "llama-cli crash, build does not match the CPU: hw.cpu found in " + ni + " checks and repaired", show(ill));
  const cpu = M.DEFAULT_PROBES.find(p => p.id === "check.hw.cpu");
  ok(cpu && /\/proc\/cpuinfo/.test(cpu.command) && /^grep /.test(cpu.command), "the CPU check only reads /proc/cpuinfo");
})();

/* 15. external kills: Android's phantom process killer (termux.app) vs low memory */
(function () {
  const k = extra => { const q = M.session(); q.observe(Object.assign({ source: "termux", component: "proc.llama-server", kind: "process", ok: false, code: "signal:9" }, extra || {})); return q; };
  const s = k();
  ok(setOfSets(s.diagnoses().map(d => d.abnormal)) === setOfSets([["resource.memory"], ["termux.app"]]), "killed by signal 9: only memory or Android killing Termux explain it", show(s));
  ok(s.nextProbe() && s.nextProbe().probe.id === "check.resource.memory", "the next check is the free-memory check");
  s.recordProbe("check.resource.memory", true);
  ok(top(s) === "termux.app" && s.diagnoses()[0].p === 1, "plenty of memory: termux.app (phantom process killer)", show(s));
  const s2 = k(); s2.recordProbe("check.resource.memory", false);
  ok(top(s2) === "resource.memory" && s2.repair() && s2.repair().component === "resource.memory", "memory short: resource.memory, repaired");
  const same = q => JSON.stringify(q.conflicts()) === JSON.stringify(k().conflicts());
  ok(same(k({ code: "exit:137" })) && same(k({ code: null, kind: "killed" })) && same(k({ component: "proc.app.py", file: "app.py" })) && !same(k({ code: "exit:1" })),
    "exit 137 and kind killed are the same external kill (also for user code); exit 1 is not");
  ok(M.DEFAULT_REPAIRS.find(r => r.component === "termux.app").steps[0].text.indexOf("phantom") >= 0, "termux.app repair starts with the phantom process killer, not a reinstall");
})();

/* ---------- 8. performance: 40 components, 30 conflicts ---------- */
function perfCase(seed, planted, label) {
  const r = rng(seed), comps = {};
  for (let i = 0; i < 40; i++) comps["k" + String(i).padStart(2, "0")] = { p: 0.02 + r() * 0.2, deps: [] };
  const ids = Object.keys(comps), obsl = [];
  /* 30 failing observations, each explained by a random group of 2-5 components (via evidence.requires);
     with planted faults every group contains one of them, as when a few real faults cause many symptoms */
  for (let j = 0; j < 30; j++) {
    const sz = 2 + Math.floor(r() * 4), set = new Set();
    if (planted.length) set.add(planted[j % planted.length]);
    while (set.size < sz) set.add(ids[Math.floor(r() * 40)]);
    const arr = [...set];
    obsl.push({ source: "s" + j, component: arr[0], ok: false, evidence: { requires: arr.slice(1) } });
  }
  const probes = ids.map(id => ({ id: "p." + id, tests: [id], command: "true", cost: 1 }));
  const t0 = process.hrtime.bigint();
  const s = M.session({ sd: { components: comps }, probes, repairs: [], maxCard: 4 });
  s.observe(obsl);
  const ds = s.diagnoses(), np = s.nextProbe(); s.explain();
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  const conflicts = obsl.map(o => [o.component].concat(o.evidence.requires));
  const want = bruteMHS(conflicts, ids, 4);
  ok(setOfSets(ds.map(d => d.abnormal)) === setOfSets(want), label + ": diagnoses equal brute force up to 4 faults (" + want.length + " diagnoses)");
  ok(ms < 200, label + ": session + diagnoses + nextProbe + explain in " + ms.toFixed(1) + " ms (< 200 ms on this machine)", "nodes=" + s.status().nodes + " probe=" + (np && np.probe.id));
  return conflicts;
}
(function () {
  perfCase(777, ["k03", "k17", "k29"], "40 comps / 30 conflicts, 3 planted faults");
  perfCase(778, ["k05", "k11", "k23", "k31"], "40 comps / 30 conflicts, 4 planted faults");
  const hard = perfCase(779, [], "40 comps / 30 random conflicts (no small diagnosis exists)");
  const t1 = process.hrtime.bigint();
  const big = M.hittingSets(hard, { maxCard: 6, nodeBudget: 50000 });
  const ms2 = Number(process.hrtime.bigint() - t1) / 1e6;
  /* heavier: conflicts of 4-6 members, 2 planted faults, search up to 5 faults */
  const r = rng(4242), ids = Array.from({ length: 40 }, (_, i) => "k" + String(i).padStart(2, "0")), cs = [];
  for (let j = 0; j < 30; j++) { const set = new Set([["k07", "k21"][j % 2]]), sz = 4 + Math.floor(r() * 3); while (set.size < sz) set.add(ids[Math.floor(r() * 40)]); cs.push([...set]); }
  const t2 = process.hrtime.bigint(), hv = M.hittingSets(cs, { maxCard: 5, nodeBudget: 50000 }), ms3 = Number(process.hrtime.bigint() - t2) / 1e6;
  ok(ms3 < 200 && hv.sets.some(x => x.join() === "k07,k21"), "heavy: 30 conflicts of 4-6 members, maxCard 5: " + hv.sets.length + " diagnoses, " + hv.nodes + " nodes, " + ms3.toFixed(1) + " ms, planted pair found, complete=" + hv.complete);
  ok(ms2 < 2000, "random instance with maxCard 6: " + big.sets.length + " sets, " + big.nodes + " nodes, " + ms2.toFixed(1) + " ms, complete=" + big.complete);
})();

console.log(fails ? "\n" + fails + " FAILED" : "\nall passed");
process.exit(fails ? 1 : 0);
