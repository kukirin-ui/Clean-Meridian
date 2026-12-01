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
/* 3.0.30 one model table (docs/ports.json models): MeridianBus carries it to the apps, ModelRoles.java to Core */
global.window = globalThis; require("../shared/web/meridian-bus.js"); require("../shared/web/meridian-adapters.js");
const R = window.MeridianAdapters.ROLES, T = window.MeridianBus.models();
const MODELS = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/ports.json"), "utf8")).models;
ok(T && JSON.stringify(Object.keys(T.servers)) === JSON.stringify(Object.keys(MODELS.servers)) && JSON.stringify(Object.keys(T.jobs).sort()) === JSON.stringify(Object.keys(MODELS.jobs).sort()), "the apps' copy of the model table is docs/ports.json's");
ok(R && R[8080].owner === "chat" && R[8081].jobs.indexOf("helper") >= 0 && R[8081].jobs.indexOf("classify") >= 0 && R[8082].jobs.indexOf("judge") >= 0 && R[8082].jobs.indexOf("format") >= 0 && R[8083].owner === "nullcloud", "the role view: 8080 Chat's main, 8081 helper/classify, 8082 judge/format, 8083 NullCloud's own");
ok(window.MeridianAdapters.portFor("judge") === 8082 && window.MeridianAdapters.portFor("classify") === 8081 && window.MeridianAdapters.portFor("fix") === 8080 && window.MeridianAdapters.portFor("x") === 0, "a job's first server comes from the table");
const gate = fs.readFileSync(path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/work/ModelGate.java"), "utf8");
const roles = fs.readFileSync(path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/work/ModelRoles.java"), "utf8");
ok(/CHAT_PORTS = chatServers\(\)/.test(gate) && /ModelRoles\.JOBS/.test(gate) && Object.keys(MODELS.jobs).every(j => roles.indexOf('"' + j + '"') >= 0), "Core's ModelGate routes from ModelRoles, generated from the same table");
const chat = fs.readFileSync(path.join(ROOT, "apps/chat/web/chat.js"), "utf8");
ok(/helper: \{ port: rolePort\("helper"/.test(chat) && /judge: \{ port: rolePort\("judge"/.test(chat) && !/maxB/.test(chat), "Chat starts its helper and judge on the table's ports, any model size");
console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
