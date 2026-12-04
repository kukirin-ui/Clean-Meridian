/* Steps 2 and 3 of the suite plan: one capability probe (MeridianCap) and one execution engine (MeridianExec).
   A stand-in Core helper answers on MeridianAsync like the real one (window.__coreAsync(id, json)); nothing runs on a phone.
   Three phones: no Core helper, Core helper without root, Core helper with root.
   node tests/privtest.js   (after python3 tools/assemble.py) */
const path = require("path"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const PAGES = { gaming: "out/assets/www_gaming/index.html", chat: "out/assets/www/index.html", parallel: "out/assets/www_parallel/index.html", nullcloud: "out/assets/www_nullcloud/index.html" };

/* the helper: up/root decide its answers; every script it gets is kept in __helper.got */
function helper(phone) {
  const H = window.__helper = { up: phone.up, root: phone.root, got: [] };
  function answer(s) {
    if (/su -c 'id -u'/.test(s)) return { ok: 1, exit: 0, out: H.root ? "0\n" : "", err: "" };
    if (/^su -c /.test(s)) return H.root ? { ok: 1, exit: 0, out: "NOW=5\n", err: "" } : { ok: 1, exit: 127, out: "", err: "su: not found" };
    return { ok: 1, exit: 0, out: "NOW=5\n", err: "" };
  }
  function run(id, s) { H.got.push(String(s)); setTimeout(function () { window.__coreAsync && window.__coreAsync(id, answer(String(s))); }, 5); return ""; }
  const o = window.__mf.over;
  o["MeridianAsync.state"] = function () { return H.up ? "1" : "0"; };
  o["MeridianAsync.run"] = run; o["MeridianAsync.live"] = run;
  o["MeridianPhone.coreElevationState"] = function () { return H.up ? "1" : "0"; };
  o["MeridianElevate.state"] = function () { return H.up ? 1 : 0; };
  o["MeridianCoreLink.coreState"] = function () { return H.up ? "1" : "0"; };
  /* Core's record of the phone (Core probes root; the apps only read it) */
  const rec = phone.root ? { level: "root", root: true, shell: true } : phone.up ? { level: "shell", root: false, shell: true } : null;
  const store = { "port.cap.now/v": rec ? JSON.stringify({ seq: 1, at: Date.now(), from: "core", data: rec }) : null };   /* the cap.now port */
  window.MeridianData = new Proxy({ get: function (ns, k) { return store[ns + "/" + k] || null; }, put: function (ns, k, v) { store[ns + "/" + k] = v; return "ok"; }, available: function () { return "1"; }, watch: function () { return true; } },
    { get: function (t, k) { return k in t ? t[k] : function () { return ""; }; } });
}
async function open(b, app, phone) {
  const p = await b.newPage({ viewport: { width: 360, height: 780 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(helper, phone);
  await p.goto("file://" + path.join(ROOT, PAGES[app])); await p.waitForTimeout(900);
  p.errs = errs; return p;
}
const runP = (p, s, need) => p.evaluate(([s, need]) => MeridianExec.runP(s, need), [s, need]);

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const phones = { none: { up: false, root: false }, shell: { up: true, root: false }, root: { up: true, root: true } };

  /* every app knows the phone's level, the same way */
  for (const app of Object.keys(PAGES)) {
    for (const lv of Object.keys(phones)) {
      const p = await open(b, app, phones[lv]);
      await p.waitForTimeout(lv === "none" ? 0 : 300);
      const cap = await p.evaluate(() => [document.documentElement.getAttribute("data-cap"), MeridianCap.level()]);
      ok(cap[0] === lv && cap[1] === lv, app + ": a phone with " + lv + " is seen as " + lv, cap.join(","));
      if (lv === "none") ok(!p.errs.length, app + ": no page errors", p.errs.join(" | "));
      await p.close();
    }
  }

  /* no app runs su by itself to find out about root (Core does, once) */
  for (const app of Object.keys(PAGES)) {
    const q = await open(b, app, phones.root); await q.waitForTimeout(1500);
    const su = await q.evaluate(() => window.__helper.got.filter(function (s) { return /\bsu\b/.test(s); }).length);
    ok(su === 0, app + ": never runs su on its own", String(su)); await q.close();
  }

  /* the engine: shell -> Core's helper, root -> su inside Core's helper, refused plainly otherwise; never Termux */
  let p = await open(b, "gaming", phones.none);
  let r = await runP(p, "echo hi", "shell");
  ok(!r.ok && r.via === "none" && /Core/.test(r.why), "no helper: a shell command is refused with the reason", JSON.stringify(r));
  ok((await p.evaluate(() => window.__helper.got.length)) === 0, "no helper: nothing was sent anywhere");
  await p.close();

  p = await open(b, "gaming", phones.shell); await p.waitForTimeout(300);
  r = await runP(p, "echo hi", "shell");
  ok(r.ok && r.via === "core" && r.out.indexOf("NOW=5") >= 0, "helper: a shell command runs in Core's helper", JSON.stringify(r));
  r = await runP(p, "echo hi", "root");
  ok(!r.ok && r.via === "none" && /no root/.test(r.why), "helper without root: a root command is refused, not tried", JSON.stringify(r));
  await p.close();

  p = await open(b, "gaming", phones.root); await p.waitForTimeout(300);
  r = await runP(p, "echo 1 > /sys/x", "root");
  const last = await p.evaluate(() => window.__helper.got.slice(-1)[0]);
  ok(r.ok && r.via === "core+su" && last === "su -c 'echo 1 > /sys/x'", "root: the command runs through su in Core's helper", last);
  await p.close();

  /* Gaming's tweaks: the same script Chat runs, through the same engine (they went to Termux before and did nothing) */
  p = await open(b, "gaming", phones.shell); await p.waitForTimeout(300);
  const g = await p.evaluate(() => new Promise(function (res) {
    const sc = tuneWrite("rish", "/sys/devices/system/cpu/cpufreq/policy0/scaling_governor", "performance");
    const before = window.__mf.calls.filter(function (c) { return /termux|Termux/.test(c.bridge + "." + c.method); }).length;
    privJob(sc, function (o) { res({ o: o, got: window.__helper.got.slice(-1)[0] || "", termux: window.__mf.calls.filter(function (c) { return /termux|Termux/.test(c.bridge + "." + c.method); }).length - before }); }, "rish");
  }));
  ok(g.got.indexOf("scaling_governor") >= 0, "Gaming: a tweak reaches Core's helper", g.got.slice(0, 80));
  ok(g.termux === 0, "Gaming: nothing goes to Termux for a tweak");
  ok(/NOW=5/.test(g.o), "Gaming: the result comes back to the tuning screen", g.o.slice(0, 60));
  /* Gaming's own Core calls (telemetry) still get their answers: its handler and the engine share window.__coreAsync */
  const own = await p.evaluate(() => new Promise(function (res) { coreAsync("run", "echo own", function (r) { res(!!(r && r.ok)); }); setTimeout(function () { res(false); }, 2000); }));
  ok(own, "Gaming's own Core calls still get their answers");
  await p.close();

  /* hiding: what the phone cannot run is not shown, in Gaming and in Chat */
  const tuneCount = async (lv) => {
    const q = await open(b, "gaming", phones[lv]); await q.waitForTimeout(300);
    const n = await q.evaluate(() => {
      const box = document.createElement("div"); document.body.appendChild(box);
      box.innerHTML = tuneControls().map(tuneCtlHtml).join("");
      const all = box.querySelectorAll(".tune"), seen = Array.prototype.filter.call(all, function (e) { return e.offsetParent !== null; });
      const root = Array.prototype.filter.call(all, function (e) { return e.getAttribute("data-needs") === "root"; }).length;
      const rootSeen = Array.prototype.filter.call(seen, function (e) { return e.getAttribute("data-needs") === "root"; }).length;
      return { all: all.length, seen: seen.length, root: root, rootSeen: rootSeen };
    });
    await q.close(); return n;
  };
  const n0 = await tuneCount("none"), n1 = await tuneCount("shell"), n2 = await tuneCount("root");
  ok(n0.seen < n1.seen && n1.seen <= n2.seen, "Gaming: more controls show as the phone allows more", JSON.stringify([n0, n1, n2]));
  ok(n1.rootSeen === 0 && n2.rootSeen === n2.root, "Gaming: root controls show only on a rooted phone");

  const chatTweaks = async (lv) => {
    const q = await open(b, "chat", phones[lv]); await q.waitForTimeout(300);
    const v = await q.evaluate(() => {
      const box = document.createElement("div"); document.body.appendChild(box);
      box.innerHTML = '<div class="x-card x-twc" data-needs="shell">a</div><div class="x-card x-twc" data-needs="root">b</div>';
      return Array.prototype.map.call(box.children, function (e) { return e.offsetParent !== null ? 1 : 0; }).join("");
    });
    await q.close(); return v;
  };
  ok((await chatTweaks("none")) === "00" && (await chatTweaks("shell")) === "10" && (await chatTweaks("root")) === "11", "Chat: tweaks follow the same rule");

  /* Chat: Release RAM goes through the same engine (MeridianExec, Core's helper) */
  p = await open(b, "chat", phones.shell); await p.waitForTimeout(300);
  const got0 = await p.evaluate(() => window.__helper.got.length);
  await p.evaluate(() => releaseRam()); await p.waitForTimeout(300);
  const ram = await p.evaluate(() => window.__helper.got.slice(-1)[0] || "");
  ok(/am kill "\$p"/.test(ram) && /com\.meridian\.\*\|com\.termux\*/.test(ram) && !/kill-all/.test(ram) && (await p.evaluate(() => window.__helper.got.length)) > got0, "Chat: Release RAM runs in Core's helper and spares the Meridian apps, Termux and the keyboard", ram);
  await p.close();

  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
