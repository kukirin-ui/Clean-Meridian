/* Chat · Storage (3.0.00). The shell jobs run for real (bash) in a temporary folder standing in for the Termux home.
   1. Home lists files with size; Delete moves a file to Trash, Trash shows it, Restore puts it back where it was.
   2. Big files finds a 60 MB file; Find finds a file by part of its name in a subfolder.
   node tests/storagetest.js */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 220).replace(/\n/g, " ") : "")); if (!c) fails++; };
const H = fs.mkdtempSync(path.join(os.tmpdir(), "thome-")), TH = "/data/data/com.termux/files/home";
fs.writeFileSync(path.join(H, "notes.txt"), "hello\n"); fs.mkdirSync(path.join(H, "proj/deep"), { recursive: true });
fs.writeFileSync(path.join(H, "proj/deep/my-report.md"), "# r\n"); fs.mkdirSync(path.join(H, "storage/shared"), { recursive: true });
execFileSync("truncate", ["-s", "60M", path.join(H, "proj/big.gguf")]);

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 360, height: 780 }, reducedMotion: "reduce" });
  await p.exposeFunction("__runSh", cmd => {
    cmd = cmd.split(TH).join(H);
    try { return { done: true, code: 0, out: execFileSync("bash", ["-c", cmd], { encoding: "utf8" }).split(H).join(TH) }; }
    catch (e) { return { done: true, code: e.status, out: (String(e.stdout || "") + String(e.stderr || "")).split(H).join(TH) }; }
  });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
    window.__mf.over["MeridianPhone.startJob"] = function (cmd) { window.__lj = {}; window.__runSh(cmd).then(function (r) { window.__lj = r; }); return "ok"; };
    window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(window.__lj || {}); }; });
  await p.addInitScript(chatSeed, { x: { choice: "online", web: "off" } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const W = ms => p.waitForTimeout(ms || 1200);
  const rows = () => p.evaluate(() => Array.from(document.querySelectorAll(".st-row .st-n")).map(e => e.textContent));
  const tap = async sel => { await p.click(sel); await W(); };

  /* 1 */
  await p.evaluate(() => { xsheet = "tfiles"; paint(); }); await W(2500);
  const home = await rows();
  const sizeShown = await p.evaluate(() => /6 B/.test(document.querySelector(".st-list").textContent));
  await p.evaluate(() => { const i = MeridianStorage.state().rows.findIndex(r => /notes\.txt$/.test(r.path)); document.querySelector('[data-sti="' + i + '"]').click(); }); await W(400);
  await tap("#st-del"); await W(800);
  const gone = !fs.existsSync(path.join(H, "notes.txt"));
  await tap('[data-stp="trash"]'); await W(1200);
  const inTrash = (await rows()).some(n => /notes\.txt$/.test(n));
  await p.evaluate(() => { const i = MeridianStorage.state().rows.findIndex(r => /notes\.txt$/.test(r.path)); document.querySelector('[data-sti="' + i + '"]').click(); }); await W(400);
  await tap("#st-restore"); await W(800);
  const back = fs.existsSync(path.join(H, "notes.txt")) && fs.readFileSync(path.join(H, "notes.txt"), "utf8") === "hello\n";
  ok(home.includes("proj/") && home.includes("notes.txt") && sizeShown && gone && inTrash && back,
    "Home lists files with sizes; Delete → Trash; Restore puts it back", JSON.stringify({ home, sizeShown, gone, inTrash, back }));

  /* 2 */
  await tap('[data-stp="big"]'); await W(2000);
  const big = await rows();
  await tap('[data-stp="home"]'); await W(1200);
  await p.fill("#st-filter", "report"); await tap("#st-find"); await W(1500);
  const found = await rows();
  ok(big.some(n => /big\.gguf$/.test(n)) && found.some(n => /proj\/deep\/my-report\.md$/.test(n)), "Big files finds the 60 MB file; Find finds a file deep in a folder", JSON.stringify({ big, found }));

  if (errs.length) ok(false, "page errors", errs.join(" | "));
  await b.close(); fs.rmSync(H, { recursive: true, force: true });
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
