/* Meridian Doctor (shared/web/meridian-doctor.js) with a simulated phone. Phone size 340 x 740.
   - one library: the copies in Chat, Parallel and NullCloud equal the kit file
   - the skill lists only library ids; a model's plan keeps only library ids; a composite plan expands
   - rules: DNS broken behind a Private DNS host -> Private DNS to Automatic first; Core down -> open Core first
   - Parallel: Diagnose & fix > Network reads the phone, shows the cause, runs a fix only after Approve, checks again,
     and says Fixed; a fix that failed is logged and the next fix is offered
   - Autofix: "Could not resolve host" in the Console offers Diagnose network
   - Chat -> Parallel -> Chat: a plan from Chat waits on Parallel's cmd port in Core, opens in the Doctor, runs, and the result
     goes back to cmd.chat for the same chat thread
   - Chat: a phone problem gets the skill; an answer with a plan gets Run in Parallel
   node tests/doctortest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const KIT = fs.readFileSync(path.join(ROOT, "shared/web/meridian-doctor.js"), "utf8");

/* the phone: Private DNS points at a dead host; DNS works again after Private DNS goes to Automatic */
const PHONE = () => {
  const st = { pdns: "hostname", cmds: [], fail: {} };
  window.__phone = st;
  const net = () => "AIRPLANE=0\nWIFI=1\nDATA=1\nSSID=Home\nPDNS=" + st.pdns + "\nPDNS_HOST=dns.dead.example\nPROXY=null\nVPN=0";
  const reach = () => "IP1=ok\nIP2=ok\nDNS=" + (st.pdns === "hostname" ? "fail" : "ok") + "\nWEB=" + (st.pdns === "hostname" ? "000" : "204");
  window.__answer = function (via, s) {
    st.cmds.push(via + ": " + s.split("\n")[0]);
    if (/private_dns_mode opportunistic/.test(s)) { if (st.fail.pdns) return "error\nexit 1"; st.pdns = "opportunistic"; return "PDNS=opportunistic\nexit 0"; }
    if (/svc wifi disable/.test(s)) return "WIFI=1\nexit 0";
    if (/airplane_mode_on\)"\nWIFI|settings get global airplane_mode_on/.test(s) && /private_dns_specifier/.test(s)) return net() + "\nexit 0";
    if (/ping -c 2 -W 2/.test(s)) return reach() + "\nexit 0";
    if (/speed\.cloudflare/.test(s)) return "SPEED_MBIT=88.0\nexit 0";
    return "exit 0";
  };
  window.MeridianAsync = { state: function () { return "1"; }, run: function (id, s) { const o = window.__answer("core", s); setTimeout(function () { window.__coreAsync(id, { ok: 1, out: o.replace(/\nexit -?\d+$/, ""), code: Number((o.match(/exit (-?\d+)$/) || [0, 0])[1]) }); }, 5); } };
  let job = { done: true, out: "" };
  window.__mf.over["MeridianPhone.startJob"] = function (s) { job = { done: true, out: window.__answer("termux", s) }; return "ok"; };
  window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(job); };
  /* Meridian Core's shared data, in memory */
  const db = {};
  window.__db = db;
  window.MeridianData = {
    available: function () { return "1"; },
    get: function (ns, k) { return (db[ns] || {})[k] || ""; },
    put: function (ns, k, v) { (db[ns] = db[ns] || {})[k] = v; return "ok"; },
    add: function (ns, v) { const k = "k" + Object.keys(db[ns] = db[ns] || {}).length + "_" + Date.now(); db[ns][k] = v; return k; },
    list: function (ns) { return JSON.stringify(db[ns] || {}); },
    clear: function (ns) { delete db[ns]; return "ok"; },
    watch: function () { return "ok"; }
  };
};

(async () => {
  /* one library */
  ["www", "www_parallel", "www_nullcloud"].forEach(a => ok(fs.readFileSync(path.join(ROOT, "out/assets", a, "meridian-doctor.js"), "utf8") === KIT, a + ": meridian-doctor.js equals the kit file"));
  global.window = {}; global.localStorage = { getItem() { return null; }, setItem() {} };
  eval(KIT);
  const D = window.MeridianDoctor;
  const ids = D.recipes.map(r => r.id);
  ok(["net-toggle-wifi", "net-toggle-data", "net-forget-current", "net-check-dns", "net-speedtest", "net-full-reset"].every(i => ids.includes(i)), "the six network recipes are in the library");
  ok(ids.every(i => D.skill().includes("- " + i + ":") || D.recipe(i).kind === "open"), "the skill lists every recipe id");
  const p1 = D.parsePlan('DNS.\n```json\n["net-check-dns", "net-toggle-wifi", "rm -rf /", "net-speedtest"]\n```');
  ok(JSON.stringify(p1.ids) === '["net-check-dns","net-toggle-wifi","net-speedtest"]' && p1.unknown[0] === "rm -rf /", "a model's plan keeps only library ids", JSON.stringify(p1));
  ok(D.parsePlan('["net-full-reset"]').ids.join() === "net-toggle-wifi,net-toggle-data,net-check-dns,net-speedtest", "net-full-reset expands to its steps");
  const r1 = D.rules.net({ AIRPLANE: "0", WIFI: "1", DATA: "1", PDNS: "hostname", PDNS_HOST: "x", PROXY: "null", IP1: "ok", IP2: "ok", DNS: "fail", WEB: "000" });
  ok(r1.ladder[0] === "net-pdns-auto" && !r1.ok, "DNS broken behind Private DNS: Private DNS to Automatic first", r1.ladder.join());
  ok(!D.recipe("net-forget-current").script.includes("forget-network\n") && /list-networks/.test(D.recipe("net-forget-current").script), "forget-network gets the network id from list-networks");
  ok(D.recipes.every(r => !/\bsu\b -c|\bsu -c/.test(r.script || "")), "no recipe needs root");
  ok(D.areaFor("curl: (6) Could not resolve host: github.com") === "net" && D.areaFor("No space left on device") === "storage" && D.areaFor("Killed") === "memory" && D.areaFor("syntax error") === "", "errors map to areas");
  await new Promise(done => D.diagnose("net", { core: (s, cb) => cb(null), termux: (s, cb) => cb("IP1=fail\nIP2=fail\nDNS=fail\nWEB=000\nexit 0") }, r => { ok(r.ladder[0] === "core-open", "Core down: open Core comes first", r.ladder.join()); done(); }));

  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const page = async (app) => {
    const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const errs = [];
    p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) {} });
    await p.addInitScript(PHONE);
    await p.addInitScript({ path: path.join(__dirname, "fakeports.js") });   /* Core's port methods (cmd.parallel, cmd.chat) */
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"));
    await p.waitForTimeout(900);
    return { p, errs };
  };

  /* Parallel: Diagnose & fix > Network */
  {
    const { p, errs } = await page("www_parallel");
    await p.evaluate(() => goNav({ view: "tools", more: "menu", openCmd: "" }));
    await p.waitForTimeout(200);
    ok(await p.$('[data-more="doctor"]') !== null, "Parallel: Tools has Diagnose & fix");
    await p.click('[data-more="doctor"]'); await p.waitForTimeout(200);
    const until = (re) => p.waitForFunction(r => new RegExp(r).test((document.getElementById("mdoc") || {}).textContent || ""), re.source, { timeout: 8000 }).catch(() => {});
    await p.click('[data-mdocarea="net"]'); await until(/needs a fix|: OK/);
    let txt = await p.textContent("#mdoc");
    ok(/DNS is broken/.test(txt) && /Private DNS is set to dns\.dead\.example/.test(txt), "Network: the cause is shown from the readings", txt.slice(0, 200));
    const first = await p.$eval(".mdoc-step", e => e.getAttribute("data-mdoc"));
    ok(first === "net-pdns-auto", "the least disruptive matching fix comes first", first);
    ok(/settings put global private_dns_mode opportunistic/.test(await p.textContent(".mdoc-step .mdoc-cmd")), "the exact commands are shown before anything runs");
    ok(!(await p.evaluate(() => window.__phone.cmds.some(c => /opportunistic/.test(c)))), "nothing changed before Approve");
    await p.click('[data-mdocgo="net-pdns-auto"]'); await until(/Fixed: the checks|still there|Next fix/);
    txt = await p.textContent("#mdoc");
    ok(/Fixed: the checks pass now/.test(txt) && /: OK/.test(txt), "after Approve: it runs, checks again and says Fixed", txt.slice(0, 260));
    const doc = await p.evaluate(() => window.__portRows("prm.doctor")[0] || null);   /* Parallel's prm.doctor port */
    ok(doc && doc.from === "parallel" && Object.values(doc.data).some(c => c.fixes["net-pdns-auto"] && c.fixes["net-pdns-auto"].ok === 1), "the outcome is on Parallel's prm.doctor port in Core");
    const lc = await p.evaluate(() => (window.MeridianLearn ? MeridianLearn.all() : []).filter(c => /Phone fix: Private DNS to Automatic/.test(c.title)));
    ok(lc.length === 1 && /private_dns_mode opportunistic/.test(lc[0].method), "the fix that worked is an ICM learned card the models read", lc.length);
    /* a fix that fails: logged, next fix offered */
    await p.evaluate(() => { window.__phone.pdns = "hostname"; window.__phone.fail.pdns = 1; localStorage.removeItem("m-doctor-learned"); delete window.__db.doctor; });
    await p.click('[data-mdocarea="net"]'); await until(/needs a fix/);
    await p.click('[data-mdocgo="net-pdns-auto"]'); await until(/Next fix below/);
    txt = await p.textContent("#mdoc");
    const steps = await p.$$eval(".mdoc-step", a => a.map(e => e.getAttribute("data-mdoc")));
    ok(/This step failed. Next fix below/.test(txt) && steps.includes("net-toggle-wifi"), "a failed fix says so and the next fix is offered", steps.join() + " " + txt.slice(txt.indexOf("Private DNS to Automatic"), txt.indexOf("Private DNS to Automatic") + 600));
    ok(errs.length === 0, "Parallel: no page errors", errs.join(" | "));
    /* autofix: a network error in the Console offers the Doctor */
    const fx = await p.evaluate(() => window.v16FixFor("git clone https://github.com/x/y", "Cloning into 'y'...\nfatal: unable to access 'https://github.com/x/y/': Could not resolve host: github.com\nexit 128"));
    ok(fx && fx.doctor === "net" && /Diagnose network/.test(fx.label), "autofix: Could not resolve host offers Diagnose network", JSON.stringify(fx));
    /* a plan from Chat */
    await p.evaluate(() => { window.__phone.fail = {}; window.__phone.pdns = "hostname"; window.__portPut("cmd.parallel", { kind: "doctor-plan", id: "d1", from: "chat", thread: "c42", ids: ["net-check-dns", "net-pdns-auto"], note: "DNS looks broken.", ts: Date.now() }, "chat"); window.__meridianData("port.cmd.parallel"); });
    await until(/Plan from Chat[\s\S]*(needs a fix|: OK)/);
    txt = await p.textContent("#mdoc");
    ok(/Plan from Chat/.test(txt) && /net-check-dns, net-pdns-auto/.test(txt), "a plan from Chat opens in the Doctor", txt.slice(0, 160));
    ok((await p.evaluate(() => window.__portRows("cmd.parallel").length)) === 0, "the plan is taken off Parallel's cmd port");
    await p.click('[data-mdocgo="net-check-dns"]'); await p.waitForFunction(() => /Done\./.test((document.querySelector('[data-mdoc="net-check-dns"] .mdoc-note') || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
    await p.click('[data-mdocgo="net-pdns-auto"]'); await until(/Fixed: the checks/); await p.waitForTimeout(200);
    const back = await p.evaluate(() => window.__portRows("cmd.chat"));
    ok(back.length === 1 && back[0].from === "parallel" && back[0].data.kind === "doctor-result" && back[0].data.thread === "c42" && back[0].data.ok, "the result goes back to the same Chat thread, from parallel", JSON.stringify(back).slice(0, 200));
    await p.close();
  }

  /* Chat: the skill for a phone problem, Run in Parallel on an answer with a plan, the result back in the thread */
  {
    const { p, errs } = await page("www");
    const r = await p.evaluate(() => {
      const id = "c42";
      chats.unshift({ id: id, title: "Wi-Fi", messages: [{ role: "user", content: "wifi ne radi" }, { role: "assistant", content: "DNS looks broken.\n```json\n[\"net-check-dns\", \"net-pdns-auto\"]\n```\nCheck first, then reset Private DNS." }], updated: Date.now() });
      view = { name: "room", id: id }; paint();
      return { btn: !!document.querySelector("[data-xdoctor]"), label: (document.querySelector("[data-xdoctor]") || {}).textContent || "", skill: MeridianDoctor.isProblem("my wifi has no internet") && !MeridianDoctor.isProblem("write a poem") };
    });
    ok(r.btn && /Run in Parallel \(2 steps\)/.test(r.label), "Chat: an answer with a plan shows Run in Parallel", r.label);
    ok(r.skill, "Chat: a phone problem gets the Doctor skill, small talk does not");
    await p.click("[data-xdoctor]"); await p.waitForTimeout(200);
    const sent = await p.evaluate(() => window.__portRows("cmd.parallel"));
    ok(sent.length === 1 && sent[0].from === "chat" && sent[0].data.thread === "c42" && sent[0].data.ids.join() === "net-check-dns,net-pdns-auto", "Chat: the plan waits on Parallel's cmd port in Core, from chat", JSON.stringify(sent).slice(0, 160));
    await p.evaluate(() => { window.__portPut("cmd.chat", { kind: "doctor-result", thread: "c42", ok: true, text: "Private DNS to Automatic fixed it.", ts: Date.now() }, "parallel"); window.__meridianData("port.cmd.chat"); });
    await p.waitForTimeout(200);
    const last = await p.evaluate(() => { const c = chats.find(x => x.id === "c42"); return c.messages[c.messages.length - 1]; });
    ok(last.seat === "Parallel" && /fixed/.test(last.content), "Chat: Parallel's result lands in the same chat", last.content);
    ok(errs.length === 0, "Chat: no page errors", errs.join(" | "));
    await p.close();
  }
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
