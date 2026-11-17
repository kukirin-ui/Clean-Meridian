/* Core's port rules (PortRules.java) and the apps' copy (meridian-bus.js) must agree on every case: allowed or refused.
   Compiles PortRules with javac, runs the same cases through both. node tests/portparity.js */
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const D = path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/data");
const out = fs.mkdtempSync(path.join(os.tmpdir(), "parity-"));
execFileSync("javac", ["-nowarn", "--release", "8", "-d", out, path.join(D, "PortRules.java"), path.join(D, "Ports.java"), path.join(__dirname, "java/PortParity.java")], { stdio: ["ignore", "ignore", "inherit"] });

const engine = { url: "http://127.0.0.1:8080/v1", name: "Qwen3.5-4B", ctx: 8192 };
const big = { what: "x", pad: "a".repeat(70000) };
const cases = [
  ["pub", "prm.engine", "chat", engine], ["pub", "prm.engine", "nullcloud", engine], ["pub", "prm.engine", "chat", { url: "x" }],
  ["pub", "prm.engine", "chat", { url: "x", name: "y", ctx: "big" }], ["pub", "prm.engine", "chat", { url: "x", name: "y", ctx: 1.5 }],
  ["pub", "prm.engine", "chat", { url: "x", name: "y", ctx: -4 }], ["pub", "prm.engine", "chat", { url: "x", name: "y".repeat(201) }],
  ["pub", "cap.now", "core", { level: "root", shell: true, root: true }], ["pub", "cap.now", "core", { level: "admin", shell: true, root: true }],
  ["pub", "cap.now", "gaming", { level: "root", shell: true, root: true }], ["pub", "tlm.app.parallel", "parallel", { app: "parallel" }],
  ["pub", "tlm.app.parallel", "chat", { app: "parallel" }], ["pub", "tlm.secret", "chat", {}], ["pub", "cmd.gaming", "gaming", { kind: "x" }],
  ["send", "cmd.gaming", "chat", { kind: "result" }], ["send", "cmd.gaming", "chat", { from: "chat" }], ["send", "prm.engine", "chat", engine],
  ["log", "evr.log", "parallel", { what: "applied", level: "info" }], ["log", "evr.log", "parallel", { what: "x", level: "loud" }],
  ["log", "evr.log", "chat", [1, 2]], ["log", "evr.log", "chat", big], ["log", "cmd.chat", "chat", { what: "x" }],
  ["take", "cmd.gaming", "gaming", null], ["take", "cmd.gaming", "chat", null], ["take", "evr.log", "chat", null],
  ["pub", "prm.engine", "chat", { url: "x", name: "y", extra: [1, { a: null }] }]
];
/* Java: the app is the caller Core sees */
const javaOut = execFileSync("java", ["-cp", out, "PortParity"], { input: cases.map(c => [c[0], c[1], c[2], c[3] == null ? "" : JSON.stringify(c[3])].join("\t")).join("\n") + "\n" })
  .toString().trim().split("\n");
/* JavaScript: meridian-bus.js in a page-like box, one per calling app */
const src = fs.readFileSync(path.join(ROOT, "shared/web/meridian-bus.js"), "utf8");
function busAs(app) { const w = { MERIDIAN_APP: app, console: { warn() {} } }; w.window = w; vm.runInNewContext(src.replace("(function () {", "(function () { var window = this;").replace(/\}\)\(\);\s*$/, "}).call(window);"), w); return w.MeridianBus; }
const buses = {};
cases.forEach(function (c, i) {
  const bus = buses[c[2]] || (buses[c[2]] = busAs(c[2]));
  const js = bus.check(c[0], c[1], c[3]), jv = javaOut[i];
  const same = (js == null) === (jv === "ok");
  ok(same, c[0] + " " + c[1] + " as " + c[2] + ": " + (jv === "ok" ? "allowed" : "refused") + " by both", same ? "" : "java: " + jv + " / js: " + js);
});
fs.rmSync(out, { recursive: true, force: true });
console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
