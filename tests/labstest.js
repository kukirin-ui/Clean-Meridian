/* Parallel's Labs (3.0.17), the Fixer page, the bottom bar, the Generator's levels and Motion On's colour reads.
   A real bash stands in for Termux (as in labtest.js), in a throwaway HOME: Labs reads the target, checks and copies material
   into the sandbox session, hashes it, inspects it, removes it, and never touches the original.
   node tests/labstest.js */
const path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (!c && x !== undefined ? "  | " + String(x).slice(0, 300) : "")); if (!c) fails++; };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "labshome-"));
function sh(script) {
  const r = cp.spawnSync("bash", ["-c", script], { env: Object.assign({}, process.env, { HOME, TERMUX_VERSION: "0.119.0-test" }), encoding: "utf8", timeout: 60000 });
  return (r.stdout || "") + (r.stderr || "");
}
const until = async (p, fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(100); } return false; };

(async () => {
  /* the material: a small "kernel" folder and a config file, outside the sandbox */
  const src = path.join(HOME, "storage", "downloads", "kernel-src"); fs.mkdirSync(path.join(src, "arch"), { recursive: true });
  fs.writeFileSync(path.join(src, "Makefile"), "VERSION = 6\nPATCHLEVEL = 12\n"); fs.writeFileSync(path.join(src, "arch", "Kconfig"), "config TEST\n\tbool\n");
  const before = sh("cd '" + src + "' && find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1").trim();

  const b = await chromium.launch(launchOpts()), p = await b.newPage({ viewport: { width: 412, height: 915 } }), errs = [];
  p.on("pageerror", e => errs.push(String(e)));
  await p.exposeFunction("__sh", sh);
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) { } });
  /* the Auto feed's listeners, kept so the test can play a case through steps 1-4 */
  await p.addInitScript(() => { let af; window.__afL = {}; Object.defineProperty(window, "MeridianAutoFeed", { configurable: true, get: () => af, set: (v) => { const on = v.on; v.on = function (ev, fn) { (window.__afL[ev] = window.__afL[ev] || []).push(fn); return on.apply(this, arguments); }; af = v; } }); });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await p.waitForTimeout(1200);
  await p.evaluate(() => { const run = { termux: (s, cb) => { window.__sh(s).then(cb); }, core: (s, cb) => { window.__sh(s).then(cb); } }; window.doctorRun = () => run; MeridianRepro.use(run); });

  /* the bottom bar: Fixer and Labs; Files lives in Tools */
  const nav = await p.evaluate(() => Array.from(document.querySelectorAll("nav button")).map(b => b.getAttribute("data-view") + ":" + b.textContent.trim()));
  ok(nav.join(",") === "home:Home,diagnose:Fixer,plan:Plan,console:Console,labs:Labs,tools:Tools", "the bottom bar: Home, Fixer, Plan, Console, Labs, Tools", nav.join(","));
  await p.evaluate(() => goNav({ view: "tools", more: "menu", openCmd: "" })); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector('#main [data-go="files"]') && !!document.querySelector('#main [data-go="labs"]') && !document.querySelector('#main [data-more="repro"]')), "Tools has Files and Labs; Repro Lab is no longer a separate tile");

  /* one Fixer: its practice options (Generator, Forge) are on its own page, below its card */
  await p.evaluate(() => goNav({ view: "diagnose", more: "", openCmd: "" })); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector(".pmdiag #genroot") && !!document.querySelector(".pmdiag #fgroot")), "the Fixer page holds the Generator and the Forge");

  /* Labs: one target bar, six tabs */
  await p.click('nav [data-view="labs"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelectorAll(".lbx-tabs [data-lbxtab]").length === 6 && document.querySelector(".lbx-tabs [data-lbxtab]").getAttribute("data-lbxtab") === "test" && !!document.querySelector('[data-lbxtab="build"]') && !document.querySelector('[data-lbxtab="gen"]') && !!document.getElementById("lbxbar")), "Labs: a target bar and six tabs, Test first (Test, Build, Reproduce, Engineer, Material, Library); the code Generator is not in Labs");
  ok(await until(p, () => /SM-|Pixel|[A-Za-z]/.test((document.querySelector("#lbxbar dd") || {}).textContent || "") && /0\.119\.0-test/.test(document.getElementById("lbxbar").textContent)), "the target is read from the phone (getprop, uname, Termux) and shown", await p.evaluate(() => document.getElementById("lbxbar").innerText));
  ok(await p.evaluate(() => /\.meridian\/labs\/lab-\d{8}-\d{4}/.test(document.getElementById("lbxbar").textContent)), "the sandbox session is named in the bar");
  ok(await p.evaluate(() => !!document.getElementById("lbxtest")), "Labs opens on Test, the test engine");
  await p.click('[data-lbxtab="repro"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.getElementById("plab")), "Reproduce shows Repro Lab");

  /* Material: check, copy, hash, inspect, choose, remove */
  await p.click('[data-lbxtab="material"]'); await p.waitForTimeout(400);
  await p.fill("#lbxsrc", "~/storage/downloads/kernel-src"); await p.click('[data-lbx="check"]');
  ok(await until(p, () => /Folder/.test((document.querySelector(".lbx-check") || {}).textContent || "")), "Check it: a folder, with its size", await p.evaluate(() => (document.querySelector(".lbx-check") || {}).textContent));
  ok(await p.evaluate(() => !document.querySelector('[data-lbx="copy"]').disabled), "small enough for the sandbox limit: Copy is enabled");
  await p.evaluate(() => { const r = document.querySelector('[data-lbxset="cap"]'); r.value = "64"; r.dispatchEvent(new Event("input", { bubbles: true })); });
  ok(await p.evaluate(() => /64 MB/.test(document.getElementById("lbxv-cap").textContent)), "the size slider shows its value and unit");
  await p.click('[data-lbx="copy"]');
  ok(await until(p, () => /Copied kernel-src/.test((document.getElementById("lbxout") || {}).textContent || ""), 15000), "Copy into the sandbox: copied, with a hash over every file", await p.evaluate(() => (document.getElementById("lbxout") || {}).textContent));
  const sid = await p.evaluate(() => MeridianLabs.target().sandbox.split("/").pop());
  const inBox = path.join(HOME, ".meridian", "labs", sid, "import", "kernel", "kernel-src");
  ok(fs.existsSync(path.join(inBox, "arch", "Kconfig")), "the copy is inside the session folder", inBox);
  const boxHash = sh("cd '" + inBox + "' && find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1").trim();
  ok(await p.evaluate(h => JSON.parse(localStorage.getItem("m-labs")).items[0].sha === h, boxHash), "the recorded hash is the copy's real hash", boxHash);
  await p.click('[data-lbxi="inspect"]');
  ok(await until(p, () => /Makefile/.test((document.getElementById("lbxout") || {}).textContent || "")), "Inspect lists it");
  await p.click('[data-lbxi="target"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => /Kernel source or config · kernel-src/.test(document.getElementById("lbxbar").textContent)), "Test this: the target bar names the chosen component");
  await p.click('[data-lbxi="remove"]');
  ok(await until(p, () => /Removed kernel-src/.test((document.getElementById("lbxout") || {}).textContent || "")) && !fs.existsSync(inBox), "Remove deletes the sandbox copy");
  const after = sh("cd '" + src + "' && find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1").trim();
  ok(after === before && fs.existsSync(path.join(src, "Makefile")), "the original was never changed", before + " / " + after);
  await p.fill("#lbxsrc", "~/storage/downloads/nothing-here"); await p.click('[data-lbx="check"]');
  ok(await until(p, () => /Not found/.test((document.querySelector(".lbx-check") || {}).textContent || "")) && await p.evaluate(() => document.querySelector('[data-lbx="copy"]').disabled), "a path that is not there: Not found, nothing to copy");

  /* Library: provenance, license status, the kernel branch for this phone */
  await p.click('[data-lbxtab="library"]'); await p.waitForTimeout(300);
  const lib = await p.evaluate(() => ({ ok: document.querySelectorAll(".lbl-src.ok").length, apart: document.querySelectorAll(".lbl-src.check").length, ack: Array.from(document.querySelectorAll(".lbl-src")).filter(e => /Android Common Kernel/.test(e.textContent)).map(e => e.textContent)[0] || "", k: MeridianLabs.target().env.kernel }));
  const m = String(lib.k).match(/^(\d+)\.(\d+)\.\d+-(android\d+)/);
  ok(lib.ok >= 5 && lib.apart >= 2, "approved sources and the kept-apart list are separate", JSON.stringify(lib).slice(0, 200));
  ok(!m || lib.ack.indexOf(m[3] + "-" + m[1] + "." + m[2]) >= 0, "the common kernel branch is matched to this phone's kernel (when it is an Android kernel)", lib.k);
  ok(await p.evaluate(() => Array.from(document.querySelectorAll(".lbl-src")).every(e => /Source/.test(e.textContent) && /Maintainer/.test(e.textContent) && /License/.test(e.textContent) && /Looked at/.test(e.textContent) && /Integrity/.test(e.textContent))), "every source shows its URL, maintainer, license, date and integrity");
  await p.fill("#lblname", "Some kernel"); await p.fill("#lblurl", "https://github.com/someone/kernel");
  await p.click('[data-lbl="add"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => Array.from(document.querySelectorAll(".lbl-apart .lbl-src")).some(e => /Some kernel/.test(e.textContent))), "a source with no license goes to the kept-apart list");

  /* The Generator's options are on the Fixer page, under the Fixer's own card: one maker at a time, levels set the sliders */
  await p.click('nav [data-view="diagnose"]'); await p.waitForTimeout(600);
  ok(await p.evaluate(() => !!document.getElementById("dgin") && !!document.getElementById("genroot") && !!document.querySelector(".gnkinds") && document.querySelectorAll("[data-genlvl]").length === 4 && (document.getElementById("dgin").compareDocumentPosition(document.getElementById("genroot")) & 4) > 0), "Fixer page: the Fixer first, then its practice options (what to generate, four levels)");
  await p.click('[data-genlvl="hard"]'); await p.waitForTimeout(200);
  const lv = await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("pm-gen-v1") || "{}").g || {}; return { faults: g.faults, files: g.files, checked: (document.querySelector('[data-genlvl][aria-checked="true"]') || {}).getAttribute && document.querySelector('[data-genlvl][aria-checked="true"]').getAttribute("data-genlvl") }; });
  ok(lv.faults === 2 && lv.files === 2 && lv.checked === "hard", "Hard sets 500 lines, two faults, two files", JSON.stringify(lv));
  await p.click('[data-genkind="forge"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => getComputedStyle(document.getElementById("fgroot")).display !== "none" && getComputedStyle(document.getElementById("genroot")).display === "none"), "choosing \"A program you describe\" shows Forge only");
  await p.click('[data-genkind="feed"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !!document.querySelector(".gnstages")), "the current case is shown as four steps");
  const steps = await p.evaluate(async () => {
    const fire = (ev, d) => (window.__afL[ev] || []).forEach((f) => f(d)); const W = (ms) => new Promise((r) => setTimeout(r, ms));
    fire("case", { id: "c1", lang: "python", size: 12, faults: 2, error: { text: "Traceback\nNameError: name 'totl' is not defined" } }); await W(150);
    fire("try", { id: "c1", stage: "fixer", note: "Model seat 1 tries up to 4 small fixes with the templates, each checked in the Sandbox" }); await W(150);
    const mid = { now: (document.querySelectorAll(".gnstages li")[1].querySelector("small") || {}).textContent || "", term: (document.querySelector(".gnterm") || {}).textContent || "" };
    fire("fix", { id: "c1", by: "template", pattern: "rename", note: "totl -> total", slice: "-print(totl)\n+print(total)" }); await W(150);
    fire("verdict", { pass: true, ms: 4200, steps: "template rename" }); await W(150);
    return { mid, done: Array.from(document.querySelectorAll(".gnstages li small")).map((e) => e.textContent), term: (document.querySelector(".gnterm") || {}).textContent || "" };
  });
  ok(/Model seat 1 tries/.test(steps.mid.now) && /Python · 12 lines · 2 faults/.test(steps.mid.term) && /NameError/.test(steps.mid.term), "step 2 says what it is doing; the terminal shows the case and its error", JSON.stringify(steps.mid).slice(0, 200));
  ok(/template rename/.test(steps.done[1]) && /Passed/.test(steps.done[2]) && /proven card/.test(steps.done[3]) && /\+print\(total\)/.test(steps.term) && /PASS 4\.2 s/.test(steps.term), "after the verdict every step says what it did; the fix's lines and PASS are in the terminal", JSON.stringify(steps.done));
  /* a Lab that needs a repair opens the Fixer: the screen moves to the Fixer page with the failure in it */
  await p.click('nav [data-view="labs"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => { var r = MeridianLabs.fixer("cp -a -- /nope ~/x/", "cp: cannot stat '/nope': No such file or directory"); return r && view === "diagnose" && /cannot stat/.test(document.getElementById("dgin").value); }), "Labs hands a failure to the Fixer and the screen moves there");
  await p.click('nav [data-view="labs"]'); await p.waitForTimeout(400);

  /* Engineer mounts the Android Engineering Engine; leaving unmounts it */
  await p.click('[data-lbxtab="engine"]'); await p.waitForTimeout(800);
  ok(await p.evaluate(() => !!document.getElementById("aelab-live")), "Engineer mounts the Android Engineering Engine");
  await p.click('nav [data-view="home"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.getElementById("aelab-live")), "and leaving Labs unmounts it");
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close();

  /* Motion On: the living background reads the theme's colour only when it changes, not on a clock. Checked in its source:
     a software GL (CI has no GPU) draws too slowly for a timed run here; in desktop Chrome, 10 s of Motion On went from 5 forced
     style reads of the root to 0 (docs/history/notes/3.0.17.md) */
  const gl = fs.readFileSync(path.join(ROOT, "shared/web/mfx-gl.js"), "utf8"), fr = gl.slice(gl.indexOf("function frame(dt)"), gl.indexOf("function frame(dt)") + 2000);
  ok(!/performance\.now\(\) - accAt/.test(gl) && /accTick\(\); if \(!dt \|\| accDirty\)/.test(fr), "Motion On: the frame reads the colour only when it changed (no 2 s clock)");
  ok(/function accent\(\)[\s\S]{0,400}style\.getPropertyValue\('--mfx-a'\)/.test(gl), "and it reads the inline value first, which forces no style pass");
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})();
