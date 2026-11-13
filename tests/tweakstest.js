/* Tweaks and clusters without root (2.5.1). Phone size 340 x 740.
   - Gaming: cluster and GPU limits run through Core without root (no "Root only"); root-only controls (prime core, ZRAM,
     drop caches) show only when root answers; the family gets every no-root control, the cluster limits included
   - Chat: Settings > This phone > Tweaks lists Gaming's shared controls by group, shows the command first, runs it through
     Core after Approve, and says when the phone refused a value without root
   node tests/tweakstest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const DATA = () => {
  const db = {}; window.__db = db; window.__ran = [];
  window.MeridianData = {
    available: function () { return "1"; }, get: function (ns, k) { return (db[ns] || {})[k] || ""; },
    put: function (ns, k, v) { (db[ns] = db[ns] || {})[k] = v; return "ok"; },
    add: function (ns, v) { (db[ns] = db[ns] || {})["k" + Object.keys(db[ns]).length] = v; return "ok"; },
    list: function (ns) { return JSON.stringify(db[ns] || {}); }, clear: function (ns) { delete db[ns]; return "ok"; }, watch: function () { return "ok"; }
  };
  window.MeridianAsync = { state: function () { return "1"; }, run: function (id, s) {
    window.__ran.push(s);
    const out = /1248000/.test(s) ? "NOW=2304000\nMERIDIAN_REFUSED /sys/devices/system/cpu/cpufreq/policy0/scaling_max_freq" : "NOW=cool\nBefore: policy0 2304 MHz\nAfter:  policy0 1800 MHz";
    setTimeout(function () { window.__coreAsync(id, { ok: 1, code: 0, exit: 0, out: out, err: "" }); }, 5);
  } };
};

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const open = async (app) => {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) {} });
    await p.addInitScript(DATA);
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"));
    await p.waitForTimeout(800);
    return { p, errs };
  };

  /* Gaming */
  {
    const { p, errs } = await open("www_gaming");
    const r = await p.evaluate(() => {
      tune.cpu = [{ id: "0", govs: "energy_aware performance", freqs: "400000 1248000 2304000", gov: "energy_aware", max: "2304000", min: "400000" }];
      tune.access = { core: true, su: false };
      tune.zram = true;
      const noRoot = tuneControls();
      const lv = function (id) { const c = noRoot.filter(function (x) { return x.id === id; })[0]; return c ? c.level : "missing"; };
      const res = { cpumax: lv("cpumax0"), cpugov: lv("cpugov0"), cpulock: lv("cpulock"), profile: lv("profile"), zram: lv("zram"), drop: lv("drop"),
        okCore: accOk("core"), okRoot: accOk("root"), badge: accLabel("core"), html: tuneCtlHtml(noRoot.filter(function (x) { return x.id === "cpumax0"; })[0]) };
      tune.access = { core: true, su: true };
      res.zramRoot = tuneControls().some(function (x) { return x.id === "zram"; });
      tune.access = { core: true, su: false };
      corePublish();
      res.pub = JSON.parse(MeridianData.get("commands", "gaming") || "{}");
      return res;
    });
    ok(r.cpumax === "core" && r.cpugov === "core" && r.cpulock === "core", "Gaming: cluster limits run through Core without root", JSON.stringify([r.cpumax, r.cpugov, r.cpulock]));
    ok(r.okCore && !r.okRoot, "Gaming: Core is enough for the cluster limits; root-only stays root-only");
    ok(!/Root only/.test(r.html) && /No root/.test(r.badge) && !/>tuneCoreNote</.test(r.html), "Gaming: no Root only label on a cluster limit", r.badge);
    ok(r.zram === "missing" && r.drop === "missing" && r.zramRoot, "Gaming: root-only controls show only when root answers");
    ok(r.pub.cpumax0 && r.pub.cpumax0.opts && r.pub.cpumax0.opts["1248000"] && r.pub.cpumax0.level === "core", "Gaming: the cluster limits are shared with the family", Object.keys(r.pub).join(","));
    ok(r.pub.profile && r.pub.profile.opts && r.pub.profile.opts.cool, "Gaming: the Clock profile is shared too");
    ok(!r.pub.zram && !r.pub.drop, "Gaming: root-only controls are not shared");
    ok(errs.length === 0, "Gaming: no page errors", errs.join(" | "));
    fs.writeFileSync("/tmp/gaming-commands.json", JSON.stringify(r.pub));
    await p.close();
  }

  /* Chat */
  {
    const { p, errs } = await open("www");
    await p.evaluate(c => { MeridianData.put("commands", "gaming", c); }, fs.readFileSync("/tmp/gaming-commands.json", "utf8"));
    await p.evaluate(() => { xsheet = "settings"; paint(); });
    ok(await p.$('[data-xgo="tweaks"]') !== null, "Chat: Settings > This phone has Tweaks");
    await p.click('[data-xgo="tweaks"]'); await p.waitForTimeout(150);
    const secs = await p.$$eval(".x-sheet .x-sec2", a => a.map(e => e.textContent));
    ok(secs.includes("Clusters") && secs.includes("Clusters now"), "Chat: Tweaks shows the clusters first", secs.join(","));
    await p.selectOption('[data-xtwval="cpumax0"]', "1248000");
    await p.click('[data-xtwshow="cpumax0"]'); await p.waitForTimeout(100);
    const shown = await p.textContent(".x-sheet .x-pre");
    ok(/scaling_max_freq/.test(shown) && /1248000/.test(shown), "Chat: the command is shown before it runs");
    ok(await p.evaluate(() => window.__ran.length) === 0, "Chat: nothing ran before Approve");
    await p.click('[data-xtwrun="cpumax0"]'); await p.waitForTimeout(300);
    let txt = await p.textContent(".x-sheet");
    ok(/refused it without root/.test(txt), "Chat: a value the phone refused without root says so", txt.slice(txt.indexOf("refused") - 40, txt.indexOf("refused") + 80));
    await p.selectOption('[data-xtwval="profile"]', "cool");
    await p.click('[data-xtwshow="profile"]'); await p.click('[data-xtwrun="profile"]'); await p.waitForTimeout(300);
    txt = await p.textContent(".x-sheet");
    ok(/Done: now cool/.test(txt), "Chat: the Clock profile runs without root and reports the new state", txt.slice(txt.indexOf("Clock profile (no root)"), txt.indexOf("Clock profile (no root)") + 500));
    ok(errs.length === 0, "Chat: no page errors", errs.join(" | "));
    await p.close();
  }
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
