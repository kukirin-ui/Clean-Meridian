/* 3.0.32 Tweaks › Search model (apps/chat/web/search-model.js): Core's small embedding model has its own settings, its own
   Auto-tweak and an On/Off. The starter Chat sends is the same text as Core's (knowledge/pack/scripts/search-up.sh); the
   settings file holds only checked values; Off writes off=1 and runs the starter (which stops both servers); Apply on
   restarts with the settings; Auto-tweak tests each core cluster and the GPU, offers Use this, applies nothing by itself. */
const path = require("path"), fs = require("fs"), { chromium } = require("playwright"); const { launchOpts } = require("./chrome.js");
const ROOT = path.join(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({})); const p = await b.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const starter = fs.readFileSync(path.join(ROOT, "knowledge/pack/scripts/search-up.sh"), "utf8");
  ok(await p.evaluate((s) => MeridianSearchModel.starter() === s, starter), "the starter in Chat is the same text as Core's search-up.sh");
  const R = await p.evaluate(async () => {
    const sent = []; window.termuxRun = function (sc) { sent.push(sc); const off = /off=1/.test(atob((sc.match(/echo (\S+) \| base64 -d > "\$HOME\/\.meridian\/search\.conf"/) || [])[1] || "")) ;
      return Promise.resolve({ ok: true, out: off ? "OFF search by meaning is turned off by you\n" : "STEP 1/4 x\nOK settings: 3 threads\nREADY embed=8085 search=8086\n" }); };
    X.search = { threads: "3", cores: "0-5; rm -rf ~", ctx: 4096, batch: 2048, ubatch: 512, ngl: 0 };
    const conf = MeridianSearchModel.conf();
    X.tweaksSec = "search"; drawerOpen = false; xsheet = "phone"; paint(); await new Promise((r) => setTimeout(r, 200));
    const card = !!document.getElementById("smcard"), on = document.querySelector('[data-smon="1"]').classList.contains("on");
    document.querySelector('[data-smon="0"]').click(); await new Promise((r) => setTimeout(r, 300));
    const mine = () => sent.filter((x) => /search\.conf/.test(x)).pop() || "";
    const offSc = mine(), offMsg = MeridianSearchModel.state().msg, warn = !!document.querySelector("#smcard .tw-note.bad");
    document.querySelector('[data-smon="1"]').click(); await new Promise((r) => setTimeout(r, 300));
    const onSc = mine(), onMsg = MeridianSearchModel.state().msg;
    return { conf, card, on, offSc: offSc.slice(0, 400), offMsg, warn, onStops: /pgrep -f "llama-server \.\*--port 8085"/.test(onSc), offStops: /pgrep -f "llama-server/.test(offSc), onMsg, runs: /bash "\$HOME\/\.meridian\/search-up\.sh"/.test(onSc) };
  });
  ok(/^off=0\nthreads=3\ncores=0-5\nctx=4096\nbatch=2048\nubatch=512\nngl=0\n$/.test(R.conf), "the settings file holds only checked values (a bad cores list falls back to 0-5)", JSON.stringify(R.conf));
  ok(R.card && R.on, "Tweaks › Search model shows the card, On by default");
  ok(/Off\./.test(R.offMsg) && R.warn && !R.offStops, "Off: the starter stops it and says so; the card says search goes by words only", R.offMsg);
  ok(R.onStops && R.runs && /Running with your settings: 3 threads on cores 0-5/.test(R.onMsg), "On: the old server stops, the starter runs with the settings", R.onMsg);
  /* Auto-tweak: clusters from core 0 up, the GPU, then ubatch on the best; nothing applied until Use this */
  const T = await p.evaluate(async () => {
    const det = "CPU|0|1800000|1800000\nCPU|1|1800000|1800000\nCPU|2|1800000|1800000\nCPU|3|3000000|3000000\nCPU|4|3000000|3000000\nCPU|5|3800000|3800000\nDEV|Vulkan0: Samsung Xclipse 960\nBENCH yes";
    const before = JSON.stringify(X.search), cmds = [];
    window.termuxRun = function (sc) { return Promise.resolve({ ok: true, out: /SOC\|/.test(sc) ? det : "" }); };
    const live = window.MeridianLive; window.MeridianLive = Object.assign({}, live, { open() { }, test() { }, done() { }, result() { },
      run(sc, o) { cmds.push(o.cmd); const t = /-ngl 99/.test(o.cmd) ? 900 : /-C 0x38/.test(o.cmd) ? 700 : 300; return Promise.resolve({ ok: true, out: '{"avg_ts": ' + (t + (/-ub 512/.test(o.cmd) ? 50 : 0)) + '}\n' }); } });
    MeridianSearchModel.tune(function () { });
    await new Promise((r) => setTimeout(r, 600));
    window.MeridianLive = live;
    const st = MeridianSearchModel.state();
    return { labels: st.tests.map((t) => t.label), cmds, same: JSON.stringify(X.search) === before, msg: st.msg };
  });
  ok(/cores 0-2/.test(T.labels[0]) && T.labels.some((l) => /cores 3-4/.test(l)) && T.labels.some((l) => /^GPU/.test(l)), "Auto-tweak tests each cluster from core 0 up and the GPU", T.labels.slice(0, 6).join(" ; "));
  ok(T.cmds.every((c) => /-embd 1 -p 512 -n 0/.test(c)) && T.labels.some((l) => /GPU.*ubatch 512/.test(l)), "every test is an embedding benchmark; batch sizes are tried on the best (the GPU here)", T.labels.slice(-2).join(" ; "));
  ok(T.same && /Use this/.test(T.msg), "nothing is applied by itself", T.msg);
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);
})();
