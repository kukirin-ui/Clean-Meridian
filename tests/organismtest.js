/* 3.0.32 the organism and the pulse (docs/plans/living-meridian.md step 2):
   1. tools/genports.py --check passes, and every node of the table reaches the apps (MeridianBus.organism())
   2. nothing left out by accident: a component the code has but no node covers fails the generator, so does a node whose code is gone
   3. MeridianBus.beat appends to evr.beat only when ok or the error changes (or after 10 minutes), and keeps the last error known
   node tests/organismtest.js */
const fs = require("fs"), os = require("os"), path = require("path"), vm = require("vm");
const { spawnSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 300) : "")); if (!c) fails++; };
const gen = (env) => spawnSync("python3", [path.join(ROOT, "tools/genports.py"), "--check"], { encoding: "utf8", env: Object.assign({}, process.env, env || {}) });

/* 1 */
const g = gen(); ok(g.status === 0 && /organism nodes/.test(g.stdout), "1 genports --check passes with the organism", g.stdout + g.stderr);
const table = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/ports.json"), "utf8"));

/* 2 */
const tmp = path.join(os.tmpdir(), "organism-" + process.pid + ".json");
const cut = JSON.parse(JSON.stringify(table)); const care = cut.organism.nodes.find(n => n.id === "core.caretaker");
care.covers = care.covers.filter(c => c !== "component:core/com.meridian.core.mind.Caretaker");
fs.writeFileSync(tmp, JSON.stringify(cut));
let r = gen({ MERIDIAN_PORTS_JSON: tmp });
ok(r.status !== 0 && /no node covers component:core\/com\.meridian\.core\.mind\.Caretaker/.test(r.stderr), "2 a service no node covers fails the generator", r.stderr);
const gone = JSON.parse(JSON.stringify(table)); gone.organism.nodes[0].code = ["apps/chat/web/no-such-file.js"];
fs.writeFileSync(tmp, JSON.stringify(gone)); r = gen({ MERIDIAN_PORTS_JSON: tmp });
ok(r.status !== 0 && /its code apps\/chat\/web\/no-such-file\.js is gone/.test(r.stderr), "2 a node whose code is gone fails it too", r.stderr);
fs.unlinkSync(tmp);

/* 1 + 3: the bus in a page-like sandbox with a fake Core bridge */
const logged = [];
const sb = { console, Date, JSON, Math, Object, String, Number, Array, setTimeout, clearTimeout };
sb.window = sb; sb.MeridianData = { available: () => "1", log: (name, json) => { logged.push([name, JSON.parse(json)]); return JSON.stringify({ ok: true, seq: logged.length }); }, get: () => null };
vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(ROOT, "shared/web/meridian-bus.js"), "utf8"), sb);
const B = sb.MeridianBus, org = B.organism();
ok(org.nodes.length === table.organism.nodes.length && org.nodes.some(n => n.id === "parallel.fixer") && org.edges.length > 0 && !("covers" in org.nodes[0]), "1 the apps get every node and edge (without the check's covers)");
B.beat("parallel.fixer", true, 12, "fixed (pattern)");
B.beat("parallel.fixer", true, 9, "fixed again");
ok(logged.length === 1 && logged[0][0] === "evr.beat" && logged[0][1].ok === true, "3 a second good beat within 10 minutes is not written", JSON.stringify(logged));
B.beat("parallel.fixer", false, 5, "crashed", "TypeError: x is undefined");
ok(logged.length === 2 && logged[1][1].err === "TypeError: x is undefined" && logged[1][1].errAt > 0, "3 a failure is written at once, with its error");
B.beat("parallel.fixer", true, 5, "fixed");
ok(logged.length === 3 && logged[2][1].ok && logged[2][1].err === "TypeError: x is undefined", "3 back to good is written, and the last error stays known");
console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
