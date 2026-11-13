/* Cluster sheet (www/cluster-switch.js) with any phones the person lists, and its fail-safes:
   - empty list, no master, invalid entries: ON is refused and power.req is not written
   - nodes.txt without nodes.json is imported (no phone invented), the master has to be picked
   - Phones editor: add / edit / remove, Croatian names fold to ids, duplicate names get -2, bad IPv4 / port refused,
     nodes.json + nodes.txt ("id host port") written; no phone model in the shipped strings
   - fabric missing or stale (old heartbeat): ON is refused; a down phone shows as DEGRADED with its name
   - route(): a job goes to the up phone with that role or declared app, else this phone (if the app is here), else nobody
   - Chat keeps answering while the cluster is on, off or down (family: apps, family: cluster)
   The fabric is simulated by the test writing fabric.state; this is desktop Chromium, not phones on a network.
   node tests/clustertest.js   (needs playwright) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 180) : "")); if (!c) fails++; };
const J = "$HOME/.meridian/nodes.json", TXT = "$HOME/.meridian/nodes.txt", REQ = "$HOME/.meridian/power.req", ST = "$HOME/.meridian/fabric.state";

function mocks(o) {
  window.confirm = function () { return true; };
  window.__mf.over["MeridianPhone.appInstalled"] = function (p) { return (o.installed || []).indexOf(p) >= 0; };
  /* the real bridge answers a missing file with "Not a file" + exit 1 */
  window.__mf.over["MeridianPhone.readFile"] = function (p) { return Object.prototype.hasOwnProperty.call(window.__mf.files, p) ? window.__mf.files[p] : "Not a file\nexit 1"; };
  Object.keys(o.files || {}).forEach(function (k) { window.__mf.files[k] = o.files[k]; });
  /* a simulated fabric: answers power.req by writing fabric.state, unless the test says it is down */
  window.__fabric = o.fabric || null;
  window.__mf.over["MeridianPhone.writeFile"] = function (p, body) {
    window.__mf.files[p] = String(body);
    var f = window.__fabric;
    if (p === "$HOME/.meridian/power.req" && f && f.alive) setTimeout(function () {
      var w = String(body).trim(), ids = (window.__mf.files["$HOME/.meridian/nodes.txt"] || "").split("\n").filter(Boolean).map(function (l) { return l.split(" ")[0]; });
      var nodes = {}; ids.forEach(function (id) { nodes[id] = (f.down || []).indexOf(id) < 0; });
      var up = ids.filter(function (id) { return nodes[id]; }).length;
      window.__mf.files["$HOME/.meridian/fabric.state"] = JSON.stringify({ power: w, requested: w, state: w === "on" ? (up === ids.length ? "FULL_MESH" : "DEGRADED") : "IDLE", seq: 1, known: ids.length, up: w === "on" ? up : 0, heartbeat_ms: Date.now(), pid: 1, nodes: w === "on" ? nodes : {} });
    }, 200);
    return "ok";
  };
}
const fresh = (power, extra) => JSON.stringify(Object.assign({ power: power, requested: power, state: "IDLE", seq: 1, known: 0, up: 0, heartbeat_ms: Date.now(), pid: 1, nodes: {} }, extra || {}));

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  async function chat(o) {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    p.on("pageerror", e => errs.push("pageerror: " + e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.addInitScript(mocks, o);
    await p.addInitScript(chatSeed, { chats: [{ id: "c1", title: "Test", updated: Date.now(), messages: [] }] });
    await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html"), { timeout: 60000 });
    await p.waitForTimeout(1200);
    await p.evaluate(() => { if (!view.id) view.id = "c1"; });
    p.files = () => p.evaluate(() => Object.assign({}, window.__mf.files));
    p.sheet = () => p.evaluate(() => { const s = document.querySelector(".mcs-sheet"); return s ? s.innerText : ""; });
    p.tap = async a => { await p.click('.mcs-sheet [data-a="' + a + '"]'); await p.waitForTimeout(120); };
    p.say = async t => { await p.evaluate(() => MeridianClusterSwitch.close()); if (await p.$("#xsclose")) await p.click("#xsclose"); await p.fill("#draft", t); await p.click("#send"); await p.waitForTimeout(500);
      return p.evaluate(() => { const c = JSON.parse(localStorage.getItem("m-chat-threads")).find(x => x.id === view.id) || {}; const m = (c.messages || []).filter(x => x.role === "assistant").pop(); return m ? m.content : ""; }); };
    return p;
  }

  // no phone model anywhere in what ships
  {
    const src = fs.readFileSync(path.join(ROOT, "out/assets/www/cluster-switch.js"), "utf8");
    ok(!/S26|S10|Honor|192\.168\.43\./i.test(src), "no S26 / S10 / Honor / 192.168.43.x in cluster-switch.js");
    const par = fs.readFileSync(path.join(ROOT, "out/assets/www_parallel/cluster-switch.js"), "utf8");
    ok(par.replace(".mcs-row>.mcs-btn{flex:1 1 auto}", "") === src.replace(".mcs-row>.mcs-btn{flex:1 1 auto}", ""), "the Parallel copy matches (except its one CSS rule)");
  }

  // empty list: ON refused, nothing written; Chat still answers
  {
    const p = await chat({ installed: [] });
    await p.evaluate(() => MeridianClusterSwitch.open()); await p.waitForTimeout(200);
    await p.tap("on"); await p.waitForTimeout(150);
    ok(/the phone list is empty/.test(await p.sheet()) && !(REQ in await p.files()), "empty list: ON is refused and power.req is not written", await p.sheet());
    ok((await p.evaluate(() => document.querySelector(".mcs-sheet").scrollWidth)) <= 340, "the sheet fits 340 px");
    ok(/1 of the 5/.test(await p.say("family: apps")), "Chat keeps answering with the cluster off");
    await p.context().close();
  }

  // Termux not linked: plain message, nothing written, Chat still answers
  {
    const p = await chat({ installed: [] });
    await p.evaluate(() => { window.__mf.over["MeridianPhone.readFile"] = function () { return "Termux is not installed or not set up\nexit 1"; }; MeridianClusterSwitch.open(); }); await p.waitForTimeout(200);
    await p.tap("on"); await p.waitForTimeout(150);
    ok(/Termux is not linked/.test(await p.sheet()) && !(REQ in await p.files()), "Termux not linked: ON says so, nothing written", await p.sheet());
    ok(/1 of the 5/.test(await p.say("family: apps")) && /Termux is not linked/.test(await p.say("family: cluster")), "Chat keeps answering; family: cluster says Termux is not linked");
    await p.context().close();
  }

  // nodes.txt only: imported, master required; a bad line is left out
  {
    const p = await chat({ files: { [TXT]: "alpha 192.168.1.20 9001\nbeta 10.0.0.7 9001\nbroken host-without-port\n" } });
    const c = await p.evaluate(() => MeridianClusterSwitch.loadNodes());
    ok(c.nodes.map(n => n.id + "@" + n.host).join(",") === "alpha@192.168.1.20,beta@10.0.0.7" && c.master === "" && /Imported 2/.test(c.note) && /1 line/.test(c.note), "nodes.txt is imported, the bad line left out, no master assumed", c.note);
    await p.evaluate(() => MeridianClusterSwitch.open()); await p.waitForTimeout(200);
    await p.tap("on"); await p.waitForTimeout(150);
    ok(/no master is picked/.test(await p.sheet()) && !(REQ in await p.files()), "no master: ON is refused, nothing written");
    await p.context().close();
  }

  // Phones editor, then a live fabric with one phone down
  {
    const p = await chat({ installed: ["com.meridian.core", "com.meridian.parallel"], fabric: { alive: false } });
    await p.evaluate(() => MeridianClusterSwitch.open()); await p.waitForTimeout(200);
    await p.tap("phones"); await p.tap("nadd");
    await p.fill("#mcs-nn", "Glavni Ščž Đ"); await p.fill("#mcs-nh", "192.168.1.300"); await p.fill("#mcs-np", "9001"); await p.fill("#mcs-nr", "chat");
    await p.tap("nsave");
    ok(/IPv4 address/.test(await p.sheet()), "a bad IPv4 address is refused with a reason");
    await p.fill("#mcs-nh", "192.168.1.20"); await p.click('input[data-app="chat"]'); await p.tap("nsave");
    await p.tap("nadd"); await p.fill("#mcs-nn", "Stari telefon"); await p.fill("#mcs-nh", "192.168.1.21"); await p.fill("#mcs-np", "70000"); await p.tap("nsave");
    ok(/1 to 65535/.test(await p.sheet()), "a bad port is refused");
    await p.fill("#mcs-np", "9001"); await p.fill("#mcs-nr", "parallel"); await p.click('input[data-app="parallel"]'); await p.tap("nsave");
    await p.tap("nadd"); await p.fill("#mcs-nn", "Stari telefon"); await p.fill("#mcs-nh", "192.168.1.21"); await p.fill("#mcs-np", "9001"); await p.tap("nsave");
    ok(/already uses 192.168.1.21:9001/.test(await p.sheet()), "the same host:port twice is refused");
    await p.fill("#mcs-nh", "192.168.1.22"); await p.fill("#mcs-nr", "data"); await p.tap("nsave");
    let f = await p.files(), j = JSON.parse(f[J]);
    ok(j.version === 1 && j.nodes.map(n => n.id).join(",") === "glavni-scz-d,stari-telefon,stari-telefon-2" && j.master === "glavni-scz-d", "ids are folded slugs, unique, first phone starts as master", j.nodes.map(n => n.id).join(","));
    ok(f[TXT] === "glavni-scz-d 192.168.1.20 9001\nstari-telefon 192.168.1.21 9001\nstari-telefon-2 192.168.1.22 9001\n", "nodes.txt has 'id host port' lines for the fabric", JSON.stringify(f[TXT]));
    ok(j.nodes[1].role === "parallel" && j.nodes[1].apps.join() === "parallel" && j.nodes[2].role === "data", "role and apps are saved per phone");
    // master change, edit, remove
    await p.click('.mcs-sheet [data-a="nmaster"][data-i="1"]'); await p.waitForTimeout(120);
    ok(JSON.parse((await p.files())[J]).master === "stari-telefon", "Make master moves the master");
    await p.click('.mcs-sheet [data-a="nedit"][data-i="2"]'); await p.waitForTimeout(120); await p.fill("#mcs-nn", "Treći"); await p.tap("nsave");
    j = JSON.parse((await p.files())[J]);
    ok(j.nodes[2].name === "Treći" && j.nodes[2].id === "stari-telefon-2", "edit keeps the id (the fabric state stays matched)");
    await p.click('.mcs-sheet [data-a="nremove"][data-i="2"]'); await p.waitForTimeout(120);
    ok(JSON.parse((await p.files())[J]).nodes.length === 2 && !/stari-telefon-2/.test((await p.files())[TXT]), "remove drops the phone from both files");
    // fabric down (no fabric.state): ON refused
    await p.tap("back"); await p.waitForTimeout(150); await p.tap("on"); await p.waitForTimeout(150);
    ok(/fabric is not answering/.test(await p.sheet()) && !(REQ in await p.files()), "fabric down: ON is refused and power.req is not written", await p.sheet());
    // stale state from a stopped daemon: ON refused
    await p.evaluate(s => { window.__mf.files["$HOME/.meridian/fabric.state"] = s; }, JSON.stringify({ power: "on", state: "FULL_MESH", known: 2, up: 2, heartbeat_ms: Date.now() - 60000, nodes: {} }));
    await p.tap("on"); await p.waitForTimeout(150);
    ok(/not answering/.test(await p.sheet()) && /60 s old/.test(await p.sheet()) && !(REQ in await p.files()), "stale fabric.state (old heartbeat): ON is refused", await p.sheet());
    // live fabric, the parallel phone down
    await p.evaluate(s => { window.__mf.files["$HOME/.meridian/fabric.state"] = s; window.__fabric = { alive: true, down: ["stari-telefon"] }; }, fresh("off"));
    await p.tap("on"); await p.waitForTimeout(1900);
    const sh = await p.sheet();
    ok(/^on$/m.test((await p.files())[REQ]) && /a phone is not answering/.test(sh) && /Not answering: Stari telefon/.test(sh), "ON with a down phone: DEGRADED, the phone named", sh.replace(/\n/g, " / "));
    let r = await p.evaluate(() => [MeridianClusterSwitch.route("chat"), MeridianClusterSwitch.route("parallel"), MeridianClusterSwitch.route("data")].map(x => x.where + ":" + (x.node ? x.node.id : "") + ":" + (x.down || []).map(n => n.id).join("")));
    ok(r[0] === "node:glavni-scz-d:" && r[1] === "local::stari-telefon" && r[2] === "none::", "route: chat → up phone; parallel phone down → this phone (Parallel is installed here); data → nobody", r.join(" | "));
    const plan = await p.say("family: cluster");
    ok(/Glavni Ščž Đ/.test(plan) && /parallel → Stari telefon \(down\); this phone/.test(plan) && /does not send jobs/.test(plan), "Chat: family: cluster shows phones and routing, honestly", plan.replace(/\n/g, " / "));
    ok(/3 of the 5/.test(await p.say("family: apps")), "Chat keeps answering with the cluster on and a phone down");
    // OFF while the fabric stops answering: saved, said plainly
    await p.evaluate(() => { window.__fabric.alive = false; MeridianClusterSwitch.open(); }); await p.waitForTimeout(200);
    await p.tap("off"); await p.waitForTimeout(9600);
    ok(/^off$/m.test((await p.files())[REQ]) && /applies OFF when it starts/.test(await p.sheet()), "OFF with no fabric answer: saved and said plainly, no hang", await p.sheet());
    await p.context().close();
  }

  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
