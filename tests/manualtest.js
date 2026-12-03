#!/usr/bin/env node
/* 3.0.31 Aurora's manual (docs/manual, tools/manual.py, Refresh.java, meridian-aurora.js).
   1. manual.json is what the sources give (nobody edited it by hand, nobody forgot to run tools/manual.py);
   2. every problem Core can show (each finding in Maintenance.java, each error rule and repair in MaintRules.java) has its
      answer in docs/manual/troubleshooting.md, so a new problem cannot ship without one;
   3. every section of Core's Settings is named in core.md; every page of the inventory has its page card; each app has its
      manual; no card is too long for Core (Refresh clips at 3000) or has an id Core refuses;
   4. Core ships it and imports it; Aurora asks Core's Mind for it and gives it to the model. */
"use strict";
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), rd = p => fs.readFileSync(path.join(R, p), "utf8");
let fails = 0; const ok = (c, what, more) => { console.log((c ? "ok   " : "FAIL ") + what + (c || !more ? "" : " :: " + String(more).slice(0, 600))); if (!c) fails++; };

/* 1 */
let check = "";
try { check = execFileSync("python3", [path.join(R, "tools/manual.py"), "--check"], { encoding: "utf8" }); ok(/manual ok/.test(check), "manual.json is up to date (" + check.trim() + ")"); }
catch (e) { ok(false, "manual.json is up to date", (e.stdout || "") + (e.stderr || "")); }
const man = JSON.parse(rd("docs/manual/manual.json")).cards;

/* 2 */
const ts = rd("docs/manual/troubleshooting.md"), covered = new Set();
for (const m of ts.matchAll(/<!--\s*covers:\s*([^>]*?)\s*-->/g)) m[1].split(/\s*,\s*/).forEach(k => covered.add(k));
const maint = rd("apps/core/android/core/src/main/java/com/meridian/core/mind/Maintenance.java");
const rules = rd("apps/core/android/core/src/main/java/com/meridian/core/mind/MaintRules.java");
const need = new Set();
for (const m of maint.matchAll(/new Finding\("([a-z][a-z0-9.\-]*)(:?)"/g)) need.add(m[1]);           /* storage, …, setup, roster, roster-miss */
for (const m of rules.matchAll(/new Rule\("([a-z0-9]+)"/g)) need.add(m[1]);                          /* space, corrupt, … */
for (const m of rules.matchAll(/new Rule\("[a-z0-9]+",\s*"(?:[^"\\]|\\.)*",\s*"([a-z]+)"/g)) need.add(m[1]);   /* the repairs: storage, deepcheck, … */
ok(need.size >= 15, "found the problems Core can show (" + need.size + ")", [...need].join(", "));
const missing = [...need].filter(k => !covered.has(k));
ok(!missing.length, "every problem Core can show has an answer in troubleshooting.md", "no answer for: " + missing.join(", "));
ok(covered.has("unknown") && /does not know this error yet|Core will not guess/.test(ts), "the unknown error has its answer");

/* 3 */
const coreHtml = rd("apps/core/web/index.html"), coreMd = rd("docs/manual/core.md");
const secs = [...coreHtml.matchAll(/<div class="sec">([^<]+)<\/div>/g)].map(m => m[1].replace(/&amp;/g, "&").trim());
ok(secs.length >= 10, "read Core's Settings sections (" + secs.length + ")", secs.join(" | "));
const noSec = secs.filter(s => !coreMd.includes(s));
ok(!noSec.length, "every section of Core's Settings is named in core.md", noSec.join(" | "));
const PAGE = /^meridian-man-[a-z]+-page-(view|more|sheet)-/;
for (const f of ["suite", "core", "chat", "gaming", "parallel", "nullcloud", "troubleshooting"]) {
  const n = man.filter(c => c.id.startsWith("meridian-man-" + f + "-") && !PAGE.test(c.id)).length;
  ok(n >= 3, f + ".md has its sections in the manual (" + n + ")");
}
const inv = rd("docs/SUITE-INVENTORY.txt"), pages = (inv.match(/^  \w+:\w+ \| H:/gm) || []).length;
ok(pages > 50 && man.filter(c => PAGE.test(c.id)).length === pages, "every page of the inventory has its page card (" + pages + ")");
/* every page the apps have (read from their source, tools/audit/pages.js) is in the inventory: a new page cannot ship
   without "node tools/audit/crawl.js && python3 tools/manual.py" */
const want = require(path.join(R, "tools/audit/pages.js")).keys(), have = new Set();
let app = ""; for (const l of inv.split("\n")) { const h = /^# (\S+)/.exec(l); if (h) app = h[1]; const m = /^  (\w+:\w+) \| H:/.exec(l); if (m) have.add(app + " " + m[1]); }
const notIn = [].concat(...Object.entries(want).map(([d, ks]) => ks.filter(k => !have.has(d + " " + k)).map(k => d + " " + k)));
ok(!notIn.length, "every page of the apps is in the inventory (crawled)", "run node tools/audit/crawl.js && python3 tools/manual.py; missing: " + notIn.join(", "));
ok(man.every(c => /^[a-z][a-z0-9-]{2,63}$/.test(c.id) && c.body.length <= 3000 && c.title && c.body), "every card has an id Core takes and a body within 3000 characters");
ok(!man.some(c => /UNFILLED|TODO|TBD/.test(c.body)), "no placeholder in the manual");

/* 4 */
const gradle = rd("apps/core/android/core/build.gradle.kts"), refresh = rd("apps/core/android/core/src/main/java/com/meridian/core/mind/Refresh.java");
ok(/from\("\.\.\/\.\.\/\.\.\/\.\.\/docs\/manual"\) \{ include\("manual\.json"\) \}/.test(gradle), "Core ships manual.json");
ok(/meridian-docs\/manual\.json/.test(refresh) && /cards\.addAll\(man\)/.test(refresh), "Refresh imports the manual into Core's Mind");
const aur = rd("shared/web/meridian-aurora.js");
ok(/meridian-\(rel-\|whats-new\|man-\)/.test(aur), "Aurora asks Core's Mind for the manual's cards");
ok(/From Meridian's manual/.test(aur) && /manualFor\(/.test(aur), "Aurora gives the manual to the model and says it without one");

console.log(fails ? fails + " failed" : "all ok");
process.exit(fails ? 1 : 0);
