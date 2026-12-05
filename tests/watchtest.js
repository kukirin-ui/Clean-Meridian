/* 3.0.32 the Termux windows and the family status (shared/web/meridian-watch.js): a job sent to Termux opens a small window
   with the command (secrets masked) and closes it when the job ends; NullCloud's own answer still reaches the app; Core's
   helper route opens one too; the windows switch off from the family setting; a warning shows the banner and colors the tab;
   an app sitting still opens no window at all. */
const path = require("path"), { chromium } = require("playwright"); const { launchOpts } = require("./chrome.js");
const ROOT = path.join(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(b, dir) {
  const p = await b.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.goto("file://" + path.join(ROOT, "out/assets/" + dir + "/index.html")); await p.waitForTimeout(1200);
  await p.evaluate(() => { window.__mw = []; new MutationObserver(() => document.querySelectorAll(".mw-win").forEach((w) => { if (!w.__c) { w.__c = 1; window.__mw.push(w.innerText.replace(/\n/g, " / ")); } })).observe(document.body, { childList: true, subtree: true }); });
  return { p, errs };
}
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  /* Chat: one Termux job */
  let { p, errs } = await open(b, "www");
  const c = await p.evaluate(async () => {
    MeridianPhone.startJob("export HF_TOKEN=hf_abcdefghijklmnopqrstuv; echo hi");
    await new Promise((r) => setTimeout(r, 60)); const open1 = document.querySelectorAll(".mw-win").length;
    MeridianPhone.jobStatus(); await new Promise((r) => setTimeout(r, 500));
    const open2 = document.querySelectorAll(".mw-win").length;
    const o = JSON.parse(localStorage.getItem("m-prefs") || "{}"); o.termwin = "off"; localStorage.setItem("m-prefs", JSON.stringify(o));
    MeridianPhone.startJob("echo quiet"); await new Promise((r) => setTimeout(r, 60)); const offN = document.querySelectorAll(".mw-win").length; MeridianPhone.jobStatus();
    o.termwin = "on"; localStorage.setItem("m-prefs", JSON.stringify(o));
    MeridianWatch.quiet(); MeridianPhone.startJob("echo live read"); await new Promise((r) => setTimeout(r, 60)); const quietN = document.querySelectorAll(".mw-win").length; MeridianPhone.jobStatus();
    MeridianWatch.say("test warning", "warn"); await new Promise((r) => setTimeout(r, 50));
    return { open1, open2, offN, quietN, text: window.__mw[0] || "", banner: document.getElementById("mwatch-banner").className, tab: document.getElementById("mwatch-tab").className, mask: MeridianWatch.mask("curl -H 'Authorization: Bearer abc123' x?token=zz9") };
  });
  ok(c.open1 === 1 && c.open2 === 0, "Chat: a window opens with the job and closes when it ends", c.open1 + " -> " + c.open2);
  ok(/\$ export HF_TOKEN=••••; echo hi/.test(c.text) && !/hf_abc/.test(c.text), "the token in the command is masked", c.text);
  ok(!/abc123|zz9/.test(c.mask), "Bearer and token= values are masked", c.mask);
  ok(c.offN === 0, "termwin off: no window");
  ok(c.quietN === 0, "quiet(): the live window's own read opens no window");
  ok(/on warn/.test(c.banner) && c.tab === "warn", "a warning shows the banner and colors the tab", c.banner + " / " + c.tab);
  ok(!errs.length, "Chat: no page errors", errs.slice(0, 2).join(" | "));
  await p.close();
  /* NullCloud: its own route and its own answer callback */
  ({ p, errs } = await open(b, "www_nullcloud"));
  const n = await p.evaluate(async () => {
    window.__mf.over["NC.termuxJob"] = function () { return "sent"; };
    let got = 0; window.ncJob = function () { got++; };
    NC.termuxJob("t1", "pkg list-installed"); await new Promise((r) => setTimeout(r, 60)); const open1 = document.querySelectorAll(".mw-win").length;
    window.ncJob("t1", JSON.stringify({ code: 0, out: "llama-cpp\n" })); await new Promise((r) => setTimeout(r, 500));
    return { open1, open2: document.querySelectorAll(".mw-win").length, got };
  });
  ok(n.open1 === 1 && n.open2 === 0 && n.got === 1, "NullCloud: window opens and closes, the app still gets its answer", JSON.stringify(n));
  await p.close();
  /* Gaming: Core's helper */
  ({ p, errs } = await open(b, "www_gaming"));
  const g = await p.evaluate(async () => { MeridianExec.run("echo 3 > /proc/sys/vm/drop_caches", "shell", function () { }); await new Promise((r) => setTimeout(r, 100)); return window.__mw; });
  ok(g.length === 1 && /Core's helper/.test(g[0]), "Gaming: Core's helper route opens a window", g[0]);
  await p.close();
  /* every app, sitting still after it opened: no window for 12 s (the periodic readers stay quiet); what an app checks as it
     opens (Parallel's read probes) is shown readable, not as base64 */
  for (const dir of ["www", "www_parallel", "www_nullcloud", "www_gaming", "hub"]) {
    ({ p, errs } = await open(b, dir));
    await wait(3000); const atOpen = await p.evaluate(() => window.__mw.slice());
    await p.evaluate(() => { window.__mw.length = 0; });
    await wait(12000);
    const r = await p.evaluate(() => ({ n: window.__mw.length, first: window.__mw[0] || "", tab: !!document.getElementById("mwatch-tab") }));
    ok(r.n === 0 && r.tab, dir + ": idle, no window; the status tab is there", r.first);
    ok(!atOpen.some((t) => /characters of data\]/.test(t) && /base64 -d/.test(t)), dir + ": what runs as it opens is readable", atOpen[0] || "(nothing ran)");
    await p.close();
  }
  await b.close();
  console.log(fails ? fails + " failed" : "all ok"); process.exit(fails ? 1 : 0);
})();
