/* 2.5.0: no override layers in the four web apps. In each page (Chat also with chat.js): no function is declared twice,
   no window handler is assigned twice, no handler keeps a "previous" copy of itself to chain to, and no
   typeof NAME === "function" guard checks a function the same or an earlier script already declares.
   Kit scripts copied in verbatim (port, clocks, FX, family UI, family shell) are left out.
   node tests/layerstest.js   (needs acorn: the npm package, or /opt/npm-tools) */
const fs = require("fs");
const path = require("path");
let acorn, walk;
try { acorn = require("acorn"); walk = require("acorn-walk"); } catch (e) { acorn = require("/opt/npm-tools/node_modules/acorn"); walk = require("/opt/npm-tools/node_modules/acorn-walk"); }
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const KIT = /^\s*\/\* (Meridian port|Meridian clocks|Meridian FX|MERIDIAN_FAMILY_UI)/;
for (const app of ["www", "www_gaming", "www_parallel", "www_nullcloud"]) {
  const dir = path.join(ROOT, "out/assets", app);
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const scripts = []; const re = /<script(?: id="([^"]*)")?([^>]*)>([\s\S]*?)<\/script>/g; let m;
  while ((m = re.exec(html))) {
    const src = (m[2].match(/src="([^"]+)"/) || [])[1];
    if (src) { if (src === "chat.js") scripts.push({ name: src, js: fs.readFileSync(path.join(dir, src), "utf8") }); continue; }
    if (KIT.test(m[3]) || m[1] === "meridian-shell-v14-js") continue;
    scripts.push({ name: m[1] || "inline", js: m[3] });
  }
  const decl = {}, winSet = {}, dups = [], captures = [], guards = [];
  scripts.forEach((s, i) => {
    const ast = acorn.parse(s.js, { ecmaVersion: "latest" });
    ast.body.forEach(n => { if (n.type === "FunctionDeclaration") { if (decl[n.id.name] !== undefined) dups.push(n.id.name); else decl[n.id.name] = i; } });
    s.ast = ast;
  });
  scripts.forEach((s, i) => walk.simple(s.ast, {
    AssignmentExpression(n) { if (n.left.type === "MemberExpression" && n.left.object.name === "window" && !n.left.computed && /Function/.test(n.right.type)) { const k = n.left.property.name; winSet[k] = (winSet[k] || 0) + 1; } },
    VariableDeclarator(n) { if (n.init && n.init.type === "MemberExpression" && n.init.object.name === "window" && /prev|orig|base|old/i.test(n.id.name || "")) captures.push(n.id.name); },
    BinaryExpression(n) { if (n.left.type === "UnaryExpression" && n.left.operator === "typeof" && n.left.argument.type === "Identifier" && n.right.value === "function" && decl[n.left.argument.name] !== undefined && decl[n.left.argument.name] <= i) guards.push(n.left.argument.name); }
  }));
  const twice = Object.keys(winSet).filter(k => winSet[k] > 1);
  ok(!dups.length, app + ": each function is declared once", dups.join(" "));
  ok(!twice.length, app + ": each window handler is set once", twice.join(" "));
  ok(!captures.length, app + ": no handler chains to a saved previous one", captures.join(" "));
  ok(!guards.length, app + ": no typeof guard for a function that is already there", [...new Set(guards)].join(" "));
}
console.log(fails ? fails + " FAILED" : "all ok");
process.exit(fails ? 1 : 0);
