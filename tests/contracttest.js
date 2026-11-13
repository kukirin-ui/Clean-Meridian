/* Cross-app contracts through Meridian Core's shared data (MeridianData -> content://com.meridian.core.data), static check.
   No browser, no device: reads the page sources and Core's WorkService and checks that every namespace one app writes
   has a reader in the app it is meant for, and that every inbox has an owner that watches it and takes the messages.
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
const takes = (a, box) => uses(a, "list", "inbox." + box) || new RegExp("MeridianDoctor\\.inbox\\(\\s*[\"']" + box + "[\"']").test(src[a]);
const sends = (a, box) => uses(a, "add", "inbox." + box);
const writeCalls = text => text.match(/MeridianData\.(put|add|clear|del)\(\s*["'][^"']+["']/g) || [];
const shared = /^(inbox\.(chat|gaming|parallel|nullcloud)|commands|brain|family|learned|doctor|gaming|core|work\.(chat|gaming|parallel|nullcloud))$/;
const WORK_APPS = ["chat", "parallel", "nullcloud"];

function workSection(srcMap, wsSrc) {
  const items = [];
  items.push(["Core WorkService writes work.<app>", /FamilyDataProvider\.write\(c,\s*"work\."\s*\+\s*app/.test(wsSrc || "")]);
  const nGet = WORK_APPS.filter(a => usesIn(srcMap[a], "get", "work." + a)).length;
  const nWatch = WORK_APPS.filter(a => usesIn(srcMap[a], "watch", "work." + a)).length;
  items.push(["work.<app> get() found: " + nGet, nGet >= WORK_APPS.length, nGet >= WORK_APPS.length ? "" : "need " + WORK_APPS.length]);
  items.push(["work.<app> watch() found: " + nWatch, nWatch >= WORK_APPS.length, nWatch >= WORK_APPS.length ? "" : "need " + WORK_APPS.length]);
  WORK_APPS.forEach(a => items.push([a + " reads work." + a + " and watches it (no polling)", usesIn(srcMap[a], "get", "work." + a) && usesIn(srcMap[a], "watch", "work." + a)]));
  return { items, nGet, nWatch };
}

function writeSection(srcMap) {
  const items = [];
  const counts = {};
  Object.keys(apps).forEach(a => {
    const writes = writeCalls(srcMap[a] || "");
    counts[a] = writes.length;
    items.push([a + " write calls found: " + writes.length, writes.length >= 1, writes.length >= 1 ? "" : "need at least 1"]);
    const bad = [];
    writes.forEach(m => { const ns = m.replace(/.*\(\s*["']/, "").replace(/["']$/, ""); if (!shared.test(ns) && ns !== "inbox.") bad.push(ns); });
    items.push([a + " writes only known namespaces", writes.length > 0 && !bad.length, bad.join(",")]);
  });
  return { items, counts };
}

// 1. Every inbox someone writes to is watched and taken by its owner (no message waits forever)
let sendersFound = 0;
Object.keys(apps).forEach(owner => {
  const senders = Object.keys(apps).filter(a => a !== owner && sends(a, owner));
  sendersFound += senders.length;
  const viaDoctor = owner === "chat" || owner === "nullcloud";   /* doctor-result goes to "inbox." + plan.from */
  if (!senders.length && !viaDoctor) return;
  ok(uses(owner, "watch", "inbox." + owner), owner + " watches inbox." + owner, (senders.join(",") || "doctor") + " write to it");
  ok(takes(owner, owner) || (owner === "parallel" && /MeridianDoctor\.inbox\("parallel"/.test(src.parallel)), owner + " takes the messages from inbox." + owner);
});
ok(sendersFound >= 4, "inbox add() senders found: " + sendersFound, sendersFound >= 4 ? "" : "need at least 4");

// 2. Named paths that exist today
ok(sends("chat", "gaming") && uses("gaming", "clear", "inbox.gaming"), "Chat -> Gaming: result in inbox.gaming, Gaming clears it");
ok(sends("chat", "nullcloud") && uses("nullcloud", "clear", "inbox.nullcloud"), "Chat -> NullCloud: note in inbox.nullcloud, NullCloud clears it");
ok(/MeridianData\.add\("inbox\.parallel"/.test(src.chat) && /doctorInbox/.test(src.parallel), "Chat/NullCloud -> Parallel: doctor plan in inbox.parallel, Parallel opens it");
ok(uses("gaming", "put", "commands") && uses("chat", "get", "commands"), "Gaming publishes commands, Chat reads them");
ok(uses("chat", "put", "brain") && uses("nullcloud", "get", "brain"), "Chat writes its model (brain), NullCloud reads it");

// 3. Record fields the consumer reads are the ones the producer writes
const chatJs = read(A("www/chat.js")), ncHtml = read(A("www_nullcloud/index.html"));
const noteLine = (chatJs.match(/MeridianData\.add\("inbox\.nullcloud",[^\n]*/) || [""])[0];
ok(!!noteLine, "Chat NullCloud add() line found: " + (noteLine ? 1 : 0), noteLine ? "" : "need 1");
["kind: \"note\"", "from: \"chat\"", "url:", "text:", "subject:"].forEach(f => ok(noteLine.indexOf(f) >= 0, "Chat's NullCloud note has " + f));
ok(/\.kind\s*===?\s*["']note["']|kind\s*!==?\s*["']note["']|["']note["']/.test(ncHtml) && /\.url\b/.test(ncHtml), "NullCloud reads kind 'note' and url");
const resLine = (chatJs.match(/MeridianData\.add\("inbox\.gaming",[^\n]*/) || [""])[0];
ok(!!resLine, "Chat Gaming add() line found: " + (resLine ? 1 : 0), resLine ? "" : "need 1");
["kind: \"result\"", "from: \"chat\"", "title:", "ok:"].forEach(f => ok(resLine.indexOf(f) >= 0, "Chat's Gaming result has " + f));

// 4. work.<app>: Core writes it, each app that waits on Core work watches its own
const ws = read(path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/work/WorkService.java"));
const work = workSection(src, ws);
work.items.forEach(([n, c, x]) => ok(c, n, x));
const negWork = workSection({ chat: "/* no MeridianData */", parallel: "var x = 1;", nullcloud: "" }, "class WorkService {}");
ok(negWork.nGet === 0 && negWork.nWatch === 0 && negWork.items.some(it => !it[1]),
  "section 4 FAIL when work.<app> pattern is absent",
  negWork.items.filter(it => !it[1]).length + " of " + negWork.items.length + " failed on empty fixture");

// 5. No page writes into another app's private namespace (only inbox.*, commands, brain, family, learned, doctor, gaming, core)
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
