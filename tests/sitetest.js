/* Parallel Plan, phone test of 2.5.0 (E): "I want a website" or "I want a landing page" gives a plan that builds a real site:
   files written, served on this phone, opened in the browser; more build recipes like that (portfolio, blog, docs).
   - which plan a job gets (a named framework still wins: "a Flask website" stays Flask)
   - the Website and Landing page steps run for real in bash (HOME in a temp folder, python's http.server): the files exist,
     the server answers HTTP 200, and the page renders at 340 px with no errors and no sideways scroll
   - Write the steps puts the plan in the Plan page
   node tests/sitetest.js   (needs the Node playwright package, bash, python3 and curl) */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const errs = [];
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  p.on("pageerror", e => errs.push("parallel pageerror: " + e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { try { localStorage.setItem("m-port-2.5.0", "dismissed"); } catch (e) {} });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html"), { timeout: 60000 }); await p.waitForTimeout(1300);

  const pick = await p.evaluate(() => {
    const name = steps => { if (!steps) return ""; const hit = IDEAS.filter(function (x) { return JSON.stringify(x[2]) === JSON.stringify(steps); })[0]; return hit ? hit[0] : "?"; };
    const jobs = ["I want a website", "I want a landing page", "make me a portfolio", "start a blog", "a documentation site for my project", "build a homepage for my bakery", "set up a Flask website", "mirror a website", "Website"];
    const out = {}; jobs.forEach(function (j) { out[j] = name(localPlan(j)); }); return out;
  });
  ok(pick["I want a website"] === "Website" && pick["build a homepage for my bakery"] === "Website" && pick["Website"] === "Website", "a website job gets the Website build plan", JSON.stringify(pick));
  ok(pick["I want a landing page"] === "Landing page", "a landing page job gets the Landing page build plan");
  ok(pick["make me a portfolio"] === "Portfolio site" && pick["start a blog"] === "Blog (Hugo)" && pick["a documentation site for my project"] === "Docs site (MkDocs)", "more build recipes: portfolio, blog, docs");
  ok(pick["set up a Flask website"] === "Flask app" && pick["mirror a website"] === "Website mirror", "a named framework or tool still wins over the word website");

  // run the Website and Landing page plans for real (no pkg, no browser opening)
  const plans = await p.evaluate(() => ({ site: byName("Website"), land: byName("Landing page") }));
  ok(plans.site.length === 6 && plans.land.length === 6, "each plan: install, three files, serve, preview", plans.site.length + "," + plans.land.length);
  const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "sites-"));
  const BIN = path.join(HOME, "bin"); fs.mkdirSync(BIN);
  fs.writeFileSync(path.join(BIN, "python"), "#!/bin/sh\nexec python3 \"$@\"\n", { mode: 0o755 });
  fs.writeFileSync(path.join(BIN, "termux-open-url"), "#!/bin/sh\necho OPENED $1\n", { mode: 0o755 });
  const env = Object.assign({}, process.env, { HOME: HOME, PATH: BIN + ":" + process.env.PATH });
  const run = (cmd, port) => { try { return execFileSync("bash", ["-c", cmd.replace(/http\.server (\d+)/g, "http.server " + port).replace(/127\.0\.0\.1:(\d+)/g, "127.0.0.1:" + port)], { env, encoding: "utf8", timeout: 30000, stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { return "ERR " + (e.stdout || "") + (e.stderr || ""); } };
  for (const [label, steps, dir, port] of [["Website", plans.site, "website", 18080], ["Landing page", plans.land, "landing", 18081]]) {
    const outs = steps.slice(1).map(s => run(s, port));
    const files = ["index.html", "style.css", "script.js"].map(f => fs.existsSync(path.join(HOME, "sites", dir, f)));
    ok(files.every(Boolean) && outs.slice(0, 3).every(o => /^wrote ~\/sites\//.test(o.trim())), label + ": the three files are written", outs.slice(0, 3).map(o => o.trim()).join(" | "));
    ok(/HTTP 200 at http:\/\/127\.0\.0\.1:/.test(outs[3]), label + ": the site is served (HTTP 200)", outs[3].trim());
    ok(/OPENED http:\/\/127\.0\.0\.1:/.test(outs[4]) && /Preview: /.test(outs[4]), label + ": the preview opens in the browser", outs[4].trim().split("\n")[0]);
    const q = await b.newPage({ viewport: { width: 340, height: 740 } });
    const qe = []; q.on("pageerror", e => qe.push(e.message)); q.on("console", m => { if (m.type() === "error") qe.push(m.text()); });
    await q.goto("http://127.0.0.1:" + port + "/", { timeout: 15000 }).catch(e => qe.push(String(e)));
    const r = await q.evaluate(() => ({ h1: (document.querySelector("h1") || {}).textContent || "", css: getComputedStyle(document.body).fontFamily, w: document.documentElement.scrollWidth, year: (document.getElementById("year") || {}).textContent || "" }));
    ok(r.h1 && /system-ui/.test(r.css) && r.year === String(new Date().getFullYear()) && r.w <= 340 && !qe.length, label + ": the page renders at 340 px with its CSS and script, no errors", JSON.stringify(r) + (qe.length ? " " + qe[0] : ""));
    await q.close();
    run("kill $(cat ~/sites/" + dir + ".pid) 2>/dev/null; true", port);
  }
  fs.rmSync(HOME, { recursive: true, force: true });

  // Write the steps puts the Website plan in the page
  const ui = await p.evaluate(async () => {
    view = "plan"; render(); await new Promise(r => setTimeout(r, 200));
    const g = document.getElementById("goal"); if (!g) return { err: "no goal box" };
    g.value = "I want a website"; window.planGoal(); await new Promise(r => setTimeout(r, 400));
    return { steps: document.querySelectorAll("#steps textarea[data-step]").length, first: (document.querySelector("#steps textarea[data-step]") || {}).value || "" };
  });
  ok(ui.steps === 6 && /pkg install -y python/.test(ui.first), "Write the steps shows the Website build plan", JSON.stringify(ui).slice(0, 120));
  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
