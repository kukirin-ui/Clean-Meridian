/* Parallel's Diagnose writes and confirms learned cards (2026-11-16). Termux and Core are stand-ins: Termux answers the tree
   script from tests/diag-tree/termux-rsync-xxhash-missing.tree (a fixture, not captured on a phone), a REPAIR with exit 0 and a
   CHECK with the exit code the test sets; Core keeps rows like FamilyDataProvider's "since"/"putif".
   Checked: a card is written only after a REPAIR ran and the check passed afterwards; it is verified, scrubbed and goes to Core;
   the next time the same failure is pasted the card is weak evidence (shown, never a REPAIR by itself); the same fix again adds a
   confirmation; a repair after which the check still fails marks the card failed and it is no longer suggested; nothing runs
   without a tap; the page never scrolls by itself.
   NODE_PATH=/opt/npm-tools/node_modules node tests/mbdlearnpage.js */
const path = require("path"), fs = require("fs"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const TREE = fs.readFileSync(path.join(__dirname, "diag-tree", "termux-rsync-xxhash-missing.tree"), "utf8");
const ERR = "$ rsync -a /data/data/com.termux/files/home/notes/ /storage/emulated/0/backup/\nCANNOT LINK EXECUTABLE \"rsync\": library \"libxxhash.so.0\" not found: needed by main executable\nexit 1";

(async () => {
  const b = await chromium.launch(launchOpts()); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" }); const p = await ctx.newPage();
  p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(tree => {
    let job = { done: true, out: "", code: 0 }; window.__ran = []; window.__checkRc = 0;
    window.__mf.over["MeridianPhone.startJob"] = function (cmd) {
      cmd = String(cmd); window.__ran.push(cmd);
      const out = /@@T-LINKER/.test(cmd) ? tree : /MBD_CHECK/.test(cmd) ? "@@MBD-RC " + window.__checkRc : "@@MBD-RC 0";
      job = { done: true, out: out + "\nexit 0", code: 0 }; return "ok";
    };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
    /* Core's shared data with the per-row methods */
    const db = {}; let last = 0; const tick = () => (last = Math.max(Date.now(), last + 1)); const ns = n => (db[n] = db[n] || {});
    window.__core = db;
    window.MeridianData = {
      available: () => "1", get: (n, k) => (ns(n)[k] ? ns(n)[k].v : ""), put: (n, k, v) => { ns(n)[k] = { v, t: tick() }; return "ok"; }, watch: () => "ok",
      del: () => "ok", list: n => JSON.stringify(Object.fromEntries(Object.entries(ns(n)).map(([k, r]) => [k, r.v]))), add: () => "", clear: () => "ok",
      since: (n, c) => { const st = Number(String(c || "0").split("|")[0]) || 0; const rows = Object.keys(ns(n)).map(k => ({ k, v: ns(n)[k].v, t: ns(n)[k].t })).filter(r => r.t > st).sort((a, z) => a.t - z.t);
        return JSON.stringify({ rows, next: rows.length ? rows[rows.length - 1].t + "|" + rows[rows.length - 1].k : String(c || ""), more: false }); },
      putIf: (n, k, v, t) => { const cur = ns(n)[k], ct = cur ? cur.t : 0; if (String(ct) !== String(t)) return JSON.stringify({ conflict: true, v: cur && cur.v, t: String(ct) }); const nt = tick(); ns(n)[k] = { v, t: nt }; return JSON.stringify({ ok: true, t: String(nt) }); }
    };
  }, TREE);
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"), { timeout: 60000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => goNav({ view: "diagnose", more: "menu", openCmd: "" })); await p.waitForTimeout(400);
  const scrolled = () => p.evaluate(() => [...document.querySelectorAll("*")].filter(n => n.scrollTop > 0).length + window.scrollY);
  const report = () => p.evaluate(() => { const R = document.getElementById("dgres"); return { text: R.innerText,
    bubbles: [...R.querySelectorAll(".mbb")].map(x => ({ key: x.getAttribute("data-mbkey"), label: x.querySelector(".mbl").textContent, cmd: (x.querySelector("textarea[data-mbcmd]") || {}).value || "" })),
    repair: !!R.querySelector(".mbrepair") }; });
  /* without Core Parallel has one Termux runner, and its own start-up reads go first: wait until the tapped job is read back
     (at most 8 s) instead of a fixed 0.7 s */
  const tap = async key => {
    await p.evaluate(k => document.querySelector('#dgres [data-mbrun="' + k + '"]').click(), key); await p.waitForTimeout(300);
    await p.waitForFunction(k => { const b = document.querySelector('#dgres [data-mbrun="' + k + '"]'); return !b || !/Running/.test(b.textContent); }, key, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
  };
  const jobs = () => p.evaluate(() => window.__ran.filter(c => /@@MBD|@@T-/.test(c)).length);
  const cards = () => p.evaluate(() => MeridianLearn.all().filter(c => c.mbd));
  async function diagnose() {
    await p.evaluate(() => { const n = document.getElementById("dgnew"); if (n) n.click(); }); await p.waitForTimeout(250);
    /* typed without Playwright's click, which would scroll the field into view itself */
    await p.evaluate(t => { const f = document.getElementById("dgin"); f.focus({ preventScroll: true }); f.value = t; f.dispatchEvent(new Event("input", { bubbles: true })); }, ERR);
    await p.evaluate(() => document.getElementById("dggo").click());
    await p.waitForFunction(() => /PARALLEL DIAGNOSIS/.test((document.getElementById("dgres") || {}).innerText || ""), null, { timeout: 10000 }).catch(() => { });
    await p.waitForTimeout(500);
  }
  /* diagnose, read the tree, run the REPAIR, then the check; returns the last report */
  async function fullRound(checkRc) {
    await diagnose(); await tap("tree");
    let r = await report(); const rep = r.bubbles.find(x => x.label === "REPAIR");
    if (!rep) return { r, rep: null };
    const before = await jobs(); await tap(rep.key);
    r = await report(); const ck = r.bubbles.find(x => /^recheck:/.test(x.key || ""));
    const ranRepair = (await jobs()) === before + 1;
    if (!ck) return { r, rep, ck: null, ranRepair };
    await p.evaluate(rc => { window.__checkRc = rc; }, checkRc); await tap(ck.key);
    return { r: await report(), rep, ck, ranRepair };
  }
  const s0 = await scrolled();

  /* 1. first time: no card before the check passes */
  await diagnose();
  let r = await report();
  ok(!/Learned on this phone/.test(r.text) && (await cards()).length === 0, "the first time there is no learned card for this failure");
  await tap("tree"); r = await report();
  const rep = r.bubbles.find(x => x.label === "REPAIR");
  ok(rep && /xxhash/.test(rep.cmd), "REPAIR for xxhash after the tree", rep && rep.key);
  await tap(rep.key); r = await report();
  ok((await cards()).length === 0, "after the REPAIR alone (no check yet) nothing is saved");
  const ck = r.bubbles.find(x => /^recheck:/.test(x.key || ""));
  ok(ck && ck.label === "CHECK" && /check\.pkg\.xxhash/.test(ck.key) && /dpkg -V xxhash/.test(ck.cmd), "the repair was confirmed by the tree, so the part's own read-only check is offered to verify it", ck && ck.key);
  const nBefore = await jobs(); await tap(ck.key); r = await report();
  ok((await jobs()) === nBefore + 1, "one tap ran exactly the check");
  let cs = await cards();
  ok(cs.length === 1 && cs[0].tier === "verified" && cs[0].mbd.comp === "pkg.xxhash" && cs[0].mbd.fail.join() === "proc.rsync" && /xxhash/.test(cs[0].method) && cs[0].from === "parallel", "the check passed after the repair: a verified learned card for pkg.xxhash", cs[0] && cs[0].title);
  ok(cs[0] && !/com\.termux\/files\/home|storage\/emulated|u0_a/.test(JSON.stringify(cs[0])), "the card carries no home or storage paths from the pasted command");
  ok(/saved as learned card L-/.test(r.text), "the page says the card was saved and that the other apps can use it");
  const coreRow = await p.evaluate(id => (window.__core["learned.c"] || {})[id], cs[0] && cs[0].id);
  ok(!!coreRow && JSON.parse(coreRow.v).id === cs[0].id, "the card is a row in Core, for the other apps");

  /* 2. next time: suggested as weak evidence, never a repair by itself */
  await diagnose(); r = await report();
  ok(/Learned on this phone \(weak evidence: it suggests, it never decides\): [^\n]*rsync[^\n]*xxhash[^\n]*confirmed 1 time\)/.test(r.text), "the same failure again: the learned card is shown as weak evidence", (r.text.match(/Learned on this phone[^\n]*/) || [""])[0]);
  ok(!r.repair, "the learned card alone gives no REPAIR");
  ok((await jobs()) === nBefore + 1, "nothing ran by itself");

  /* 3. the same fix again: one more confirmation */
  let round = await fullRound(0);
  cs = await cards();
  ok(round.ranRepair && cs.length === 1 && (await p.evaluate(c => MeridianLearn.counts(c, "confirms"), cs[0])) === 2 && /confirmed 2 times/.test(round.r.text), "the same fix verified again: the same card, confirmed 2 times", cs.length + " card(s)");

  /* 4. the fix stops working: the card is marked failed and no longer suggested */
  round = await fullRound(1);
  cs = await p.evaluate(() => MeridianLearn.all().filter(c => c.mbd));
  ok(cs.length === 1 && !!cs[0].failed && /marked as failed/.test(round.r.text), "the check still failed after the repair: the card is marked failed", cs[0] && cs[0].failed);
  await diagnose(); r = await report();
  ok(!/Learned on this phone/.test(r.text), "a failed card is not suggested again");

  ok(await scrolled() === s0, "the page did not scroll by itself");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "340 px: no horizontal overflow");
  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})();
