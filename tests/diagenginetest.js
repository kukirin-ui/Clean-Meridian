/* The diagnostic engine without a page: every family recognises its own errors (primary and contributing), every fix carries
   the fields a rung needs, the probe script is valid shell and really runs (each check under its timeout), redaction holds,
   history is capped, and a new method can be registered without touching the engine.   node tests/diagenginetest.js */
const path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process");
globalThis.window = globalThis;
require(path.join(__dirname, "../apps/parallel/web/meridian-diag.js")); require(path.join(__dirname, "../apps/parallel/web/meridian-diag-methods.js"));
const D = globalThis.MeridianDiag; let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const store = () => ({ m: {}, getItem(k) { return k in this.m ? this.m[k] : null; }, setItem(k, v) { this.m[k] = String(v); } });
const CASES = [
  ["missing", "", "foo --help", "bash: foo: command not found\nexit 127"],
  ["missing", "", "pkg install libfoo-dev", "E: Unable to locate package libfoo-dev\nexit 100"],
  ["missing", "", "node app.js", "Error: Cannot find module 'express'\nRequire stack:\n- /home/app.js\nexit 1"],
  ["permission", "", "./run.sh", "bash: ./run.sh: Permission denied\nexit 126"],
  ["space", "", "tar xf big.tar", "tar: data/file: Cannot write: No space left on device\nexit 2"],
  ["memory", "", "python train.py", "Killed\nexit 137"],
  ["network", "", "curl https://example.org/x", "curl: (60) SSL certificate problem: unable to get local issuer certificate\nexit 60"],
  ["network", "", "pkg update", "E: Failed to fetch https://mirror.example/dists/stable/InRelease\nE: Some index files failed to download.\nexit 100"],
  ["version", "", "java -jar app.jar", "java.lang.UnsupportedClassVersionError: Main has been compiled by a more recent version of the Java Runtime (class file version 65.0)\nexit 1"],
  ["arch", "", "./tool-linux-x64", "bash: ./tool-linux-x64: cannot execute binary file: Exec format error\nexit 126"],
  ["locked", "", "python -m http.server 8080", "OSError: [Errno 98] Address already in use\nexit 1"],
  ["android", "", "touch /system/x", "touch: /system/x: Read-only file system\nexit 1"],
  ["fscorrupt", "", "tar xzf model.tar.gz", "gzip: stdin: unexpected end of file\ntar: Unexpected EOF in archive\ntar: Error is not recoverable: exiting now\nexit 2"],
  ["auth", "", "ssh git@github.com", "git@github.com: Permission denied (publickey).\nexit 255"],
  ["compile", "missing", "make -j8", "src/net.c:4:10: fatal error: curl/curl.h: No such file or directory\n    4 | #include <curl/curl.h>\ncompilation terminated.\nmake: *** [Makefile:12: net.o] Error 1\nexit 2"],
  ["compile", "", "clang main.c", "ld.lld: error: undefined symbol: sqrt\n>>> referenced by main.c\nclang: error: linker command failed with exit code 1\nexit 1"],
  ["config", "", "ls --colr", "ls: unrecognized option '--colr'\nTry 'ls --help' for more information.\nexit 2"],
  ["git", "", "git commit -m x", "Author identity unknown\n\n*** Please tell me who you are.\nfatal: unable to auto-detect email address\nexit 128"],
  ["git", "auth", "git push", "remote: Support for password authentication was removed on August 13, 2021.\nfatal: Authentication failed for 'https://github.com/me/app.git/'\nexit 128"],
  ["crash", "", "./app", "Segmentation fault\nexit 139"],
  ["model", "memory", "llama-server -m ~/models/big.gguf -c 32768", "llama_model_load: error loading model: failed to allocate buffer\nfailed to load model\nexit 1"],
  ["link", "", "echo hi", "Termux did not take the job (Not allowed to start service Intent { act=com.termux.RUN_COMMAND xflg=0x4 cmp=com.termux/.app.RunCommandService (has extras) } without permission com.termux.permission.RUN_COMMAND). Allow Meridian Core to run Termux commands in Android settings.\nexit 1"],
  ["unknown", "", "frobnicate", "the widget is feeling blue today\nexit 3"]
];
let good = 0; const bad = [];
for (const [prim, contrib, cmd, out] of CASES) {
  const s = D.snapshot({ cmd, out, cwd: "$HOME/p" }, store()), c = D.classify(s);
  if (c.primary === prim && (!contrib || c.contributing.includes(contrib))) good++; else bad.push(cmd + " -> " + c.primary + "+" + c.contributing.join("/") + " (wanted " + prim + (contrib ? "+" + contrib : "") + ")");
}
ok(good === CASES.length, "every family recognises its errors, with what contributed (" + good + "/" + CASES.length + ")", bad.join(" ; "));
ok(D.families().length === 17 && D.families().every(f => f.id && f.name && f.signs && f.checks && f.causes && f.fixes && /^(root|surface)$/.test(f.layer)), "17 diagnostic methods are registered, each with signs, checks, causes and fixes");

/* every case produces at least one cause and one rung; no cause is high without a check; every rung is complete and ordered */
let shape = [], highNoCheck = [], order = [];
for (const [, , cmd, out] of CASES) {
  const s = D.snapshot({ cmd, out, cwd: "" }, store()), c = D.classify(s), ch = D.planChecks(s, c), r = D.analyse(s, c, D.judgeChecks(ch, null, s));
  if (!r.finding.causes.length || !r.fixes.length) shape.push(cmd + ": no cause or no rung");
  r.finding.causes.forEach(x => { if (x.confidence === "high" && !x.stated && !x.flag) highNoCheck.push(cmd + ": " + x.id); if (!x.text || !Array.isArray(x.evidence)) shape.push(cmd + ": cause without text or evidence"); });
  r.fixes.forEach(f => { for (const k of ["id", "level", "title", "changes", "why", "risk", "perms"]) if (!f[k]) shape.push(cmd + ": '" + f.title + "' has no " + k); if (!f.cmd && !f.manual) shape.push(cmd + ": '" + f.title + "' has no command and no manual step"); if (f.level !== "inspect" && f.undo == null) shape.push(cmd + ": '" + f.title + "' says nothing about undo"); });
  const lv = r.fixes.map(f => D.LEVELS.indexOf(f.level)); if (lv.some((v, i) => i && lv[i - 1] > v)) order.push(cmd);
}
ok(!shape.length, "every diagnosis has a cause and a rung, and every rung says what it changes, why, risk, needs and undo", shape.slice(0, 4).join(" ; "));
ok(!highNoCheck.length, "with no check results, no cause is rated high unless the program's own message states it outright", highNoCheck.join(" ; "));
ok(!order.length, "every ladder is ordered inspect, repair, reconfigure, advanced", order.join(" ; "));

/* the probe really runs: valid shell, every check returns, a hanging check is cut by its timeout */
{
  const s = D.snapshot({ cmd: "make -j8", out: CASES[14][3], cwd: "" }, store()), c = D.classify(s), ch = D.planChecks(s, c);
  ch.push({ id: "t.hang", label: "a check that hangs", cmd: "sleep 30", family: "compile" });
  const script = D.probeScript(s, ch), f = path.join(os.tmpdir(), "md-probe-" + process.pid + ".sh"); fs.writeFileSync(f, script);
  const syn = cp.spawnSync("sh", ["-n", f]); ok(syn.status === 0, "the probe script is valid shell", String(syn.stderr).slice(0, 200));
  const t0 = Date.now(), run = cp.spawnSync("bash", [f], { encoding: "utf8", timeout: 60000 }), took = (Date.now() - t0) / 1000;
  const pr = D.parseProbe(run.stdout), ids = Object.keys(pr.sections);
  ok(pr.ended && ids.length >= 11 + ch.length && ids.every(k => pr.sections[k].state !== "cut"), "it runs to the end and every check reports", ids.length + " sections in " + took.toFixed(1) + " s");
  ok(pr.sections["t.hang"].state === "timeout" && took < 15, "a check that hangs is cut off by its timeout", pr.sections["t.hang"].state + ", " + took.toFixed(1) + " s");
  ok(pr.sections["ev.arch"].out.length > 0 && pr.sections["ev.mem"].rc === 0, "evidence comes back as structured sections", pr.sections["ev.arch"].out);
  D.applyEvidence(s, pr); const j = D.judgeChecks(ch, pr, s);
  ok(s.facts.arch && s.facts.memAvailKb > 0 && s.facts.storageHomeKb > 0 && j.find(x => x.id === "t.hang").result === "unknown" && /timed out/.test(j.find(x => x.id === "t.hang").note), "facts are filled from the probe; a timed-out check is unknown, with the reason", s.facts.arch + ", " + D.util.mb(s.facts.memAvailKb));
  ok(s.missing.some(m => /Android version|Termux version/.test(m)), "what this machine could not report is listed as not collected", s.missing.slice(0, 2).join(" ; "));
  fs.unlinkSync(f);
}
/* the refused Termux link names the app and the permission */
{
  const s = D.snapshot({ cmd: "echo hi", out: CASES.find(c => c[0] === "link")[3] }, store()), c = D.classify(s), r = D.analyse(s, c, D.judgeChecks(D.planChecks(s, c), null, s));
  ok(/Meridian Core does not hold Termux's permission/.test(r.finding.causes[0].text) && r.finding.causes[0].stated && r.fixes.some(f => /Give Meridian Core the Termux permission/.test(f.title) && /Additional permissions/.test(f.manual)), "a refused Termux link is recognised: which app, which permission, where to allow it", r.finding.causes[0].text.slice(0, 90));
}
/* redaction */
{
  const t = D.redact("export GROQ_API_KEY=gsk_abcdefghijklmnopqrstuv\nPATH=/usr/bin\ncurl -H 'Authorization: Bearer abcdefghijklmnop1234' https://user:hunter2@host/x\ntoken: ghp_abcdefghijklmnopqrstuvwxyz0123\npassword=supersecret1");
  ok(!/gsk_abc|abcdefghijklmnop1234|hunter2|ghp_abc|supersecret1/.test(t) && /PATH=\/usr\/bin/.test(t), "keys, tokens, passwords and URL logins are redacted; ordinary values stay", t.replace(/\n/g, " ; "));
  const s = D.snapshot({ cmd: "curl -H 'Authorization: Bearer abcdefghijklmnop1234' https://x", out: "401 Unauthorized\nexit 22" }, store());
  ok(!/abcdefghijklmnop1234/.test(JSON.stringify(s)), "a snapshot never holds a secret from the command line");
}
/* snapshot: IDs count up; no exit status is recorded as unknown; SIGKILL is read from 137 */
{
  const st = store(), a = D.snapshot({ cmd: "x", out: "boom\nexit 1" }, st), b = D.snapshot({ cmd: "", out: "Killed", exitKnown: false }, st), k = D.snapshot({ cmd: "x", out: "exit 137" }, st);
  ok(a.id === "PH-0001" && b.id === "PH-0002" && /^\d{4}-\d\d-\d\dT/.test(a.at), "every diagnostic gets its own ID and time", a.id + ", " + b.id);
  ok(b.exit === null && b.missing.some(m => /exit status/.test(m)) && b.missing.some(m => /command: not given/.test(m)) && k.signal === "SIGKILL", "a missing exit status is unknown and listed; exit 137 is read as SIGKILL");
  const e = D.readError("warning: x is deprecated\nsrc/a.c:1:1: error: first\nsrc/b.c:2:2: error: second\nmake: *** [all] Error 1\nexit 2");
  ok(/a\.c.*first/.test(e.firstLine) && e.cascade === 2, "the earliest error is found, and the errors that followed it are counted", e.firstLine + " (+" + e.cascade + ")");
}
/* history cap, and a plugin */
{
  const st = store(); for (let i = 0; i < 40; i++) D.history.save(st, { snapshot: D.snapshot({ cmd: "c" + i, out: "e\nexit 1" }, st), cls: {}, checks: [], fixes: [] });
  const h = D.history.load(st); ok(h.length === 30 && h[0].snapshot.cmd === "c39", "history keeps the last 30 diagnostics, newest first", h.length + "");
  D.register({ id: "widget", name: "Widget mood", layer: "root", signs: [{ kind: "blue", w: 5, re: /widget is feeling (\w+)/ }], checks: () => [], causes: c => [{ id: "w-blue", confidence: "medium", text: "The widget is " + c.cap("widget", "blue") + ".", evidence: [] }], fixes: () => [{ level: "inspect", title: "Look at the widget", changes: "Nothing.", why: "To see.", risk: "none", perms: "none", cmd: "echo widget", undo: "" }] });
  const s = D.snapshot({ cmd: "frobnicate", out: "the widget is feeling blue today\nexit 3" }, st), c = D.classify(s), r = D.analyse(s, c, []);
  ok(c.primary === "widget" && /blue/.test(r.finding.causes[0].text) && r.fixes[0].title === "Look at the widget", "a new diagnostic method is one register() call; the engine is not touched");
}
console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
