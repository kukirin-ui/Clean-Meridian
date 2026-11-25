/* 3.0.00: ChatMind.calc works sums out exactly (no eval), and a message without words pulls no Core card */
global.window = global;
require("../apps/chat/web/cognitive.js");
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const v = (q) => { const r = ChatMind.calc(q); return r ? r.value : null; };
ok(v("Whats 2+2+1-8×1×0+2") === 7, "2+2+1-8x1x0+2 = 7 (multiplication first)");
ok(v("koliko je (3+4)*2^2") === 28, "brackets and powers");
ok(v("12 / 4 - 1") === 2, "division");
ok(v("what is 7-3?") === 4, "one operation in a short question");
ok(v("2+2") === 4, "bare sum");
ok(v("meet at 10:30") === null, "a time is not a sum");
ok(v("on 2026-11-25") === null, "a date is not a sum");
ok(v("1-2 days and then we go home") === null, "a range in a sentence is not a sum");
ok(v("hello 2 there") === null, "a number alone is not a sum");
ok(v("1/0") === null, "division by zero gives nothing, not Infinity");
console.log(fails ? fails + " failed" : "all passed");
process.exit(fails ? 1 : 0);
