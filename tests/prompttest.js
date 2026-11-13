/* The models' own prompt (one-tree.js, used by Chat and Parallel) carries the owner's rules and only the listed limits:
   no old "Safety rails", "Legal and ethical boundary" or "Refuse ..." lines in the full or the local prompt, and the two
   shipped copies are identical. Run: node tests/prompttest.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const FILES = ["out/assets/www/one-tree.js", "out/assets/www_parallel/one-tree.js"];
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const src = FILES.map(f => fs.readFileSync(path.join(ROOT, f), "utf8"));
ok(src[0] === src[1], "the Chat and Parallel copies of one-tree.js are identical");
const s = src[0];
ok((s.match(/is the owner and the boss/g) || []).length === 2, "owner rules in the full and the local prompt");
for (const old of ["Safety rails", "Legal and ethical boundary", "Refuse intrusion", "Safety: for destructive, persistent, medical", "exceeds competence or legal authority"])
  ok(!s.includes(old), "old line gone: " + old);
for (const lim of ["involving minors", "explosives or weapons", "human trafficking", "other people's devices or accounts"])
  ok((s.split(lim).length - 1) === 2, "limit in both prompts: " + lim);
console.log(fails ? fails + " FAILED" : "all ok");
process.exit(fails ? 1 : 0);
