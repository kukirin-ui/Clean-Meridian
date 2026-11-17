/* Cross-app contracts through Meridian Core's shared data (MeridianData -> content://com.meridian.core.data), static check.
   No browser, no device: reads the page sources and Core's WorkService and checks that every namespace one app writes
   has a reader in the app it is meant for, and that every cmd port (docs/ports.json, was inbox.<app>) has an owner that
   watches it and takes the messages. The port rules themselves: tools/portcheck.py, tests/portparity.js, tests/bustest.js.
   Runtime behaviour of the same paths: tests/datatest.js (Gaming/Chat/NullCloud) and tests/doctortest.js (Chat -> Parallel).
   A section fails if its regex finds no producers, consumers or fields; it must not pass while checking nothing.
   node tests/contracttest.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const A = p => path.join(ROOT, "out/assets", p);
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const read = f => { try { return fs.readFileSync(f, "utf8"); } catch (e) { return ""; } };

const apps = {
  chat: ["www/chat.js", "www/index.html", "www/meridian-doctor.js", "www/meridian-learn.js"],
  gaming: ["www_gaming/index.html"],
  parallel: ["www_parallel/index.html", "www_parallel/meridian-doctor.js", "www_parallel/meridian-learn.js"],
  nullcloud: ["www_nullcloud/index.html", "www_nullcloud/meridian-doctor.js", "www_nullcloud/meridian-learn.js"]
};
const src = {}; Object.keys(apps).forEach(a => { src[a] = apps[a].map(f => read(A(f))).join("\n"); });
const usesIn = (text, op, ns) => new RegExp("MeridianData\\." + op + "\\(\\s*[\"']" + ns.replace(/\./g, "\\.") + "[\"']").test(text || "");
const uses = (a, op, ns) => usesIn(src[a], op, ns);
const bus = (a, op, port) => new RegExp("MeridianBus\\." + op + "\\(\\s*[\"']" + port.replace(/\./g, "\\.") + "[\"']").test(src[a] || "");
const takes = (a, box) => bus(a, "inbox", "cmd." + box) || new RegExp("MeridianDoctor\\.inbox\\(\\s*[\"']" + box + "[\"']").test(src[a]);
const sends = (a, box) => bus(a, "send", "cmd." + box);
const writeCalls = text => text.match(/MeridianData\.(put|add|clear|del)\(\s*["'][^"']+["']/g) || [];
const busWrites = text => text.match(/MeridianBus\.(publish|send|log|take)\(\s*["'][^"']+/g) || [];
const shared = /^(learned)$/;   /* the rest moved to ports (docs/ports.json); commands went in Phase C */
const WORK_APPS = ["chat", "parallel", "nullcloud"];

/* tlm.work.<app>: Core publishes one entry per job (keyed port); each app reads its own entries and subscribes */
const busIn = (text, op, port) => new RegExp("MeridianBus\\." + op + "\\(\\s*[\"']" + port.replace(/\./g, "\\.") + "[\"']").test(text || "");
function workSection(srcMap, wsSrc) {
  const items = [];
  items.push(["Core WorkService publishes tlm.work.<app>", /FamilyDataProvider\.publish\(c,\s*"tlm\.work\."\s*\+\s*app/.test(wsSrc || "")]);
  const nGet = WORK_APPS.filter(a => busIn(srcMap[a], "read", "tlm.work." + a)).length;
  const nWatch = WORK_APPS.filter(a => busIn(srcMap[a], "subscribe", "tlm.work." + a)).length;
  items.push(["tlm.work.<app> read() found: " + nGet, nGet >= WORK_APPS.length, nGet >= WORK_APPS.length ? "" : "need " + WORK_APPS.length]);
  items.push(["tlm.work.<app> subscribe() found: " + nWatch, nWatch >= WORK_APPS.length, nWatch >= WORK_APPS.length ? "" : "need " + WORK_APPS.length]);
  WORK_APPS.forEach(a => items.push([a + " reads tlm.work." + a + " and subscribes to it (no polling)", busIn(srcMap[a], "read", "tlm.work." + a) && busIn(srcMap[a], "subscribe", "tlm.work." + a)]));
  return { items, nGet, nWatch };
}

function writeSection(srcMap) {
  const items = [];
  const counts = {};
  Object.keys(apps).forEach(a => {
    const writes = writeCalls(srcMap[a] || ""), viaBus = busWrites(srcMap[a] || "");
    counts[a] = writes.length + viaBus.length;
    items.push([a + " write calls found: " + counts[a] + " (" + viaBus.length + " through ports)", counts[a] >= 1, counts[a] >= 1 ? "" : "need at least 1"]);
    const bad = [];
    writes.forEach(m => { const ns = m.replace(/.*\(\s*["']/, "").replace(/["']$/, ""); if (!shared.test(ns)) bad.push(ns); });
    items.push([a + " writes directly only to the namespaces not yet on ports", counts[a] > 0 && !bad.length, bad.join(",")]);
  });
  return { items, counts };
}

// 1. Every cmd port someone sends to is watched and taken by its owner (no message waits forever)
let sendersFound = 0;
Object.keys(apps).forEach(owner => {
  const senders = Object.keys(apps).filter(a => a !== owner && sends(a, owner));
  sendersFound += senders.length;
  const viaDoctor = owner === "chat" || owner === "nullcloud" || owner === "parallel";   /* doctor plans to cmd.parallel, results to "cmd." + plan.from */
  if (!senders.length && !viaDoctor) return;
  ok(bus(owner, "subscribe", "cmd." + owner), owner + " watches cmd." + owner, (senders.join(",") || "doctor") + " send to it");
  ok(takes(owner, owner), owner + " takes the messages from cmd." + owner);
});
ok(sendersFound >= 2, "cmd send() senders found: " + sendersFound, sendersFound >= 2 ? "" : "need at least 2");   /* 2.5.2: Chat no longer runs Gaming's tweaks, so it sends Gaming no results */

// 2. Named paths that exist today
ok(sends("chat", "nullcloud") && bus("nullcloud", "take", "cmd.nullcloud"), "Chat -> NullCloud: note on cmd.nullcloud, NullCloud takes it");
ok(/MeridianBus\.send\("cmd\.parallel"/.test(src.chat) && /doctorInbox/.test(src.parallel), "Chat/NullCloud -> Parallel: doctor plan on cmd.parallel, Parallel opens it");
ok(!uses("gaming", "put", "commands") && !uses("chat", "get", "commands"), "Phase C: Gaming publishes no copy of its tweaks, Chat reads none");
ok(bus("chat", "publish", "prm.engine") && bus("nullcloud", "read", "prm.engine"), "Chat publishes its engine (prm.engine), NullCloud reads it");

// 3. Record fields the consumer reads are the ones the producer writes
const chatJs = read(A("www/chat.js")), ncHtml = read(A("www_nullcloud/index.html"));
const noteLine = (chatJs.match(/MeridianBus\.send\("cmd\.nullcloud",[^\n]*/) || [""])[0];
ok(!!noteLine, "Chat NullCloud send() line found: " + (noteLine ? 1 : 0), noteLine ? "" : "need 1");
["kind: \"note\"", "from: \"chat\"", "url:", "text:", "subject:"].forEach(f => ok(noteLine.indexOf(f) >= 0, "Chat's NullCloud note has " + f));
ok(/\.kind\s*===?\s*["']note["']|kind\s*!==?\s*["']note["']|["']note["']/.test(ncHtml) && /\.url\b/.test(ncHtml), "NullCloud reads kind 'note' and url");

// 4. tlm.work.<app>: Core publishes it, each app that waits on Core work subscribes to its own
const ws = read(path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/work/WorkService.java"));
const work = workSection(src, ws);
work.items.forEach(([n, c, x]) => ok(c, n, x));
const negWork = workSection({ chat: "/* no MeridianData */", parallel: "var x = 1;", nullcloud: "" }, "class WorkService {}");
ok(negWork.nGet === 0 && negWork.nWatch === 0 && negWork.items.some(it => !it[1]),
  "section 4 FAIL when tlm.work.<app> pattern is absent",
  negWork.items.filter(it => !it[1]).length + " of " + negWork.items.length + " failed on empty fixture");

// 5. No page writes a namespace outside the ports, except the one left (learned)
const writes = writeSection(src);
writes.items.forEach(([n, c, x]) => ok(c, n, x));
const emptyApps = {}; Object.keys(apps).forEach(a => { emptyApps[a] = "MeridianData.get(\"work." + a + "\")"; });
const negWrite = writeSection(emptyApps);
const negWriteFails = negWrite.items.filter(it => !it[1]).length;
ok(Object.keys(negWrite.counts).every(a => negWrite.counts[a] === 0) && negWriteFails > 0,
  "section 5 FAIL when write-call pattern is absent",
  negWriteFails + " of " + negWrite.items.length + " failed on empty fixture");

console.log(fails ? fails + " FAILED" : "all ok");
process.exit(fails ? 1 : 0);
