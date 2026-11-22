/* Me mode ```file blocks (3.0.00): the job Chat builds is run for real by bash in a temporary HOME (not simulated).
   1. a broken Python file fails the check, is not written, the error goes back to the model; the fixed file is written
      and the old one is kept in ~/.meridian/backup.  2. a target outside the home folder waits for a tap.
   node tests/sandboxtest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 200).replace(/\n/g, " ") : "")); if (!c) fails++; };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "mhome-"));
fs.mkdirSync(path.join(HOME, "proj")); fs.writeFileSync(path.join(HOME, "proj/app.py"), "print('old')\n");

function fakes() {
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
  const T = window.__t = { reqs: [], answers: [], jobs: [] };
  const over = window.__mf.over;
  over["MeridianPhone.hasProviderKey"] = function () { return true; };
  over["MeridianPhone.agentStart"] = function (json) {
    const req = JSON.parse(json), id = "t" + T.reqs.length; T.reqs.push(req);
    const content = T.answers.length ? T.answers.shift() : "Done.";
    setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: content } }); }, 30);
    return id;
  };
  over["MeridianPhone.startJob"] = function (cmd) { T.jobs.push(cmd); window.__lj = {}; window.__runSh(cmd).then(function (r) { window.__lj = r; }); return "ok"; };
  over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(window.__lj || {}); };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  await p.exposeFunction("__runSh", cmd => {
    try { return { done: true, code: 0, out: execFileSync("bash", ["-c", cmd], { env: Object.assign({}, process.env, { HOME }), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }) }; }
    catch (e) { return { done: true, code: e.status, out: String(e.stdout || "") + String(e.stderr || "") }; }
  });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakes);
  await p.addInitScript(chatSeed, { x: { choice: "online", web: "off", me: true } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const idle = () => p.waitForFunction(() => !busy && !!document.getElementById("send"), null, { timeout: 20000 }).catch(() => null);
  const send = async (text, answers) => {
    await p.evaluate(a => { xsheet = null; drawerOpen = false; paint(); __t.answers = a; }, answers);
    await p.fill("#draft", text); await p.click("#send");
    for (let k = 0, last = -1; k < 20; k++) { await idle(); await p.waitForTimeout(1500); const n = await p.evaluate(() => __t.reqs.length); if (n === last) break; last = n; }
  };

  await send("change app.py to print new", [
    "```file ~/proj/app.py\nprint('new'\n```",
    "Fixed:\n```file ~/proj/app.py\nprint('new')\n```",
    "Written."]);
  const now = fs.readFileSync(path.join(HOME, "proj/app.py"), "utf8");
  const bdir = path.join(HOME, ".meridian/backup"), backups = fs.existsSync(bdir) ? fs.readdirSync(bdir).map(d => fs.readFileSync(path.join(bdir, d, "app.py"), "utf8")) : [];
  const back = await p.evaluate(() => __t.reqs.map(r => JSON.stringify(r.messages.slice(-1))).join("\n"));
  ok(/CHECK FAILED/.test(back) && /was not written/.test(back) && /CHECK OK/.test(back) && now === "print('new')\n" && backups.includes("print('old')\n"),
    "broken file refused and sent back, fixed file written, old one in backup", "now=" + JSON.stringify(now) + " backups=" + backups.length);

  await p.evaluate(() => { __t.jobs = []; });
  await send("write a system file", ["```file /etc/meridian.conf\nx=1\n```"]);
  ok((await p.evaluate(() => __t.jobs.length)) === 0 && await p.evaluate(() => !!document.querySelector(".mf-yes")), "a file outside home waits for a tap");

  if (errs.length) ok(false, "page errors", errs.join(" | "));
  await b.close(); fs.rmSync(HOME, { recursive: true, force: true });
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
