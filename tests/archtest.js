/* 3.0.20 docs/ARCHITECTURE.md is checked against the code: every manifest line names a file that exists and contains the
   name; the role map in meridian-adapters.js matches Core's ModelGate ports and Chat's role ports. node tests/archtest.js */
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "..");
let fails = 0; const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (!c && x ? "  | " + x : "")); if (!c) fails++; };
const doc = fs.readFileSync(path.join(ROOT, "docs/ARCHITECTURE.md"), "utf8");
const block = (doc.match(/```manifest\n([\s\S]*?)```/) || [])[1] || "";
const lines = block.split("\n").map(l => l.trim()).filter(Boolean);
ok(lines.length >= 20, "the manifest lists the owners, APIs and routes (" + lines.length + " lines)");
lines.forEach(l => {
  const [kind, name, where] = l.split("|").map(x => x.trim());
  const p = path.join(ROOT, where), exists = fs.existsSync(p);
  ok(exists && fs.readFileSync(p, "utf8").indexOf(name) >= 0, kind + ": " + name + " is in " + where, exists ? "the name is not in the file" : "the file is missing");
});
global.window = {}; require("../shared/web/meridian-adapters.js");
const R = window.MeridianAdapters.ROLES;
ok(R && R[8080].owner === "chat" && R[8081].jobs.join() === "classify,helper" && R[8082].jobs.join() === "format,judge" && R[8083].role === "reserve", "the one role map: 8080 Chat, 8081 classify/helper, 8082 format/judge, 8083 reserve");
ok(window.MeridianAdapters.portFor("judge") === 8082 && window.MeridianAdapters.portFor("classify") === 8081 && window.MeridianAdapters.portFor("code") === 8080 && window.MeridianAdapters.portFor("x") === 0, "a job goes only to a port listed for it");
const gate = fs.readFileSync(path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/work/ModelGate.java"), "utf8");
ok(/CHAT_PORTS = \{ 8080, 8081, 8082 \}/.test(gate) && /8081\s*\* \(auxiliary: classify and helper\)/.test(gate.replace(/\n \*/g, "\n *")) , "Core's ModelGate names the same ports and roles");
const chat = fs.readFileSync(path.join(ROOT, "apps/chat/web/chat.js"), "utf8");
ok(/helper: \{ port: 8081[^}]*Classify and help/.test(chat) && /judge: \{ port: 8082[^}]*Format and judge/.test(chat), "Chat's role ports follow the map");
console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
