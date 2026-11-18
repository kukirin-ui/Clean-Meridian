/* Parallel's fix ladder without a phone (2.6.31): real runs through tests/localsandbox.js, a scripted model.
   Templates (the args pattern, no false progress), the block reply form, seat 1 (model + templates together), repeats and
   Core lessons, the debugger skipped for a program that does not build, "Not fixed" when every seat fails, and the
   generator's kind weights.   node tests/fixlooptest.js */
"use strict";
const path = require("path"), WEB = path.join(__dirname, "../apps/parallel/web/");
globalThis.window = globalThis;
const store = {}; globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const SB = require("./localsandbox.js"); globalThis.MeridianSandbox = SB;
["meridian-diag.js", "meridian-repair.js", "meridian-diag-fix.js", "meridian-gen.js", "meridian-autofeed.js"].forEach(f => require(WEB + f));
const M = globalThis.MeridianRepair, D = globalThis.MeridianDiag, A = globalThis.MeridianAutoFeed;
let fails = 0; const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const GCD = "def gcd(a, b):\n    if b == 0:\n        return a\n    else:\n        return gcd(a % b, b)\n\nprint(gcd(35, 21))\n";
const caseOf = (code, expect) => SB.run({ files: [{ path: "main.py", text: code }], cmd: "python3 main.py" }).then(r => ({ id: "gen-python-t" + Math.random().toString(36).slice(2, 6), lang: "python", size: 10,
  files: [{ path: "main.py", broken: code }], run: { cmd: "python3 main.py" }, expect, faults: [{ kind: "wrong_operator" }],
  error: r.exit === 0 ? { tool: "diff", exit: 0, text: "exit 0, but stdout differs\nexpected: " + expect.trim() + "\ngot:      " + r.out.trim() } : { tool: "python3", exit: r.exit, text: r.err.slice(-2000) } }));

(async () => {
  /* 1. templates: swapped arguments fixed; a crash that turns into a wrong output is not progress */
  let c = await caseOf(GCD, "7\n"), prog = 0;
  let res = await M.repair(c, { onTry: t => { if (t.progress) prog++; } });
  ok(res.ok && /args/.test(res.pattern), "templates fix gcd's swapped arguments", res.pattern + ", " + res.tries + " runs");
  ok(prog === 0 && !res.best, "no crash -> wrong output counted as progress", prog + " progress runs");
  ok(M.changeKey("x = n - 1", "x = n - 2") !== M.changeKey("x = n - 1", "x = n"), "numbers count in a change key");
  ok(M.changeKey("  a  =  1", "  a = 1") === "", "spacing inside a line is not a change");

  /* 2. the block reply form */
  c = await caseOf(GCD, "7\n");
  const ctx = await D.fix.prepare(c, {});
  const fixed = GCD.replace("gcd(a % b, b)", "gcd(b, a % b)");
  let p = D.fix.parse("CAUSE: swapped\nFILE main.py\n```python\n" + fixed + "```", ctx);
  ok(ctx.mode === "whole" && p.edits.length === 1 && p.cause === "swapped", "FILE block read whole");
  p = D.fix.parse("```python\n" + fixed.split("\n").map((l, i) => (i + 1) + "| " + l).join("\n") + "\n```", ctx);
  ok(p.edits.length === 1 && p.edits[0].lines[0] === "def gcd(a, b):", "a lone block is the one file; copied line numbers come off");
  ok(D.fix.parse("CAUSE: x\nFILE main.py\n```json\n{\"a\":1}\n```", ctx).edits.length === 0, "a block in another language is refused");
  ok(!/"regions"|json/i.test(ctx.p.user.slice(-400)) && /FILE <file name>/.test(ctx.p.user), "the reply form holds no JSON and no code");
  ok(/^root ::= "CAUSE: "/.test(ctx.p.grammar) && /"FILE main.py"/.test(ctx.p.grammar), "a grammar for llama-server");

  /* 3. seat 1: a model patch that fixes the call but leaves an off-by-one is finished by the templates */
  const TWO = "def total(xs):\n    s = 0\n    for i in range(len(xs) - 1):\n        s = s + xs[i]\n    return s\n\nprint(totl([1, 2, 3]))\n";
  c = await caseOf(TWO, "6\n");
  const half = TWO.replace("totl(", "total(");
  const asked = [];
  D.fix.setModel(q => { asked.push(q); return "CAUSE: typo\nFILE main.py\n```python\n" + half + "```"; });
  const steps = []; const off = A.on("try", t => steps.push(t.note));
  const r1 = await A._ladder(c, []);
  ok(r1.v.pass && /templates finished it/.test(r1.fix.note), "seat 1: the templates finish the model's patch", r1.fix.steps);

  /* 4. every seat fails: Not fixed, repeats are not run, lessons and attempts reach the next seat */
  const BAD = "print(1 +)\n";
  c = await caseOf(BAD, "hello world\n");
  asked.length = 0;
  D.fix.setModel(q => { asked.push(q); return "CAUSE: x\nFILE main.py\n```python\nprint(1 + 0)\n```"; });
  const lessons = [{ kind: "lesson", lang: "python", wrong: "print(1 +)", tried: "print(1 + 5)", outcome: "output" }];
  const r2 = await A._ladder(c, lessons);
  ok(!r2.v.pass, "nothing passes: the case stays not fixed", r2.fix.steps);
  ok(/repeat/.test(r2.fix.steps || ""), "a repeated change is not run again", r2.fix.steps);
  ok(asked.length > 1 && /print\(1 \+ 0\)/.test(asked[asked.length - 1].user) && /print\(1 \+ 5\)/.test(asked[0].user), "earlier attempts and Core's lessons go into the prompt");
  ok(steps.some(s => /does not build/.test(s || "")), "a program that does not parse skips the debugger");
  off(); D.fix.setModel(null);

  /* 5. the generator's kind weights: drawn with the case's own rng */
  ok(typeof A.steer === "function" && typeof A.steer().langs === "object", "Auto feed steers the generator");
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("FAIL crashed: " + (e && e.stack || e)); process.exit(1); });
