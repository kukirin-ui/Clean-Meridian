/* 2.5.0 J: nothing touches a frame, rows of buttons are centred or fill the row, no dead "Open Core", no MIT or source-code claims.
   Every page of Chat, Gaming, Parallel and NullCloud at 340 x 740.   node tests/layouttest.js */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const PAGES = { www_gaming: ["Dash", "Hardware", "System", "Battery", "Security", "Tools"], www_parallel: ["Home", "Diagnose", "Plan", "Console", "Files", "APIs", "Tools"], www_nullcloud: ["Home", "Read", "Library", "Model", "Settings"], www: [""] };
const CHECK = () => {
  const out = [], vis = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; for (let a = e; a; a = a.parentElement) { const c = getComputedStyle(a); if (c.display === "none" || c.visibility === "hidden" || +c.opacity === 0) return false; } return true; };
  const framed = a => { const c = getComputedStyle(a); return parseFloat(c.borderLeftWidth) > 0 && c.borderLeftStyle !== "none" && !/rgba\([^)]*, 0\)/.test(c.borderLeftColor); };
  const name = e => (e.innerText || e.value || e.placeholder || e.tagName).trim().replace(/\s+/g, " ").slice(0, 30);
  const els = [...document.querySelectorAll("button,input,select,textarea,p,b,span,h2,h3,small,label")].filter(e => !e.closest("button,nav,header,svg") || e.matches("button,input,select,textarea")).filter(vis);
  for (const e of els) {
    if (e.matches("span,b,small,label") && !e.textContent.trim()) continue;
    let a = e.parentElement; while (a && a !== document.body && !framed(a)) a = a.parentElement;
    if (!a || a === document.body || a.closest("nav,header") || a.getBoundingClientRect().width > innerWidth - 4) continue;
    let r = e.getBoundingClientRect(); const ar = a.getBoundingClientRect(), ec = getComputedStyle(e);
    if (e.tagName === "BUTTON" && !(parseFloat(ec.borderLeftWidth) > 0 && ec.borderLeftStyle !== "none") && /rgba\([^)]*, 0\)|transparent/.test(ec.backgroundColor) && ec.backgroundImage === "none") { const rg = document.createRange(); rg.selectNodeContents(e); r = rg.getBoundingClientRect(); }   /* a bare list row: its text is what must keep off the frame */
    const L = r.left - ar.left, R = ar.right - r.right;
    if (Math.min(L, R) < 6 && r.width < ar.width - 2) out.push("touches the frame: " + name(e) + " (" + L.toFixed(1) + "/" + R.toFixed(1) + ") " + (e.className || e.tagName) + " in " + a.className);
    else if (Math.min(L, R) < 6 && e.matches("p,b,span,h2,h3,small,label")) out.push("text on the frame: " + name(e));
  }
  document.querySelectorAll(".tools,.x-btns,.seg").forEach(row => {
    const bs = [...row.children].filter(b => b.tagName === "BUTTON" && vis(b)); if (bs.length < 2) return;
    const rr = row.getBoundingClientRect(), last = Math.max(...bs.map(b => b.getBoundingClientRect().right)), first = Math.min(...bs.map(b => b.getBoundingClientRect().left));
    if ((rr.right - last) - (first - rr.left) > 24) out.push("row packed to the left: " + bs.map(name).join(" | "));
  });
  return out;
};
(async () => {
  const b = await chromium.launch(launchOpts()); const errs = [];
  for (const app in PAGES) for (const nav of PAGES[app]) {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" }); const p = await ctx.newPage();
    p.on("pageerror", e => errs.push(app + " " + nav + ": " + e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    await p.goto("file://" + path.join(ROOT, "out/assets", app, "index.html"), { timeout: 60000 });
    await p.waitForFunction(() => document.documentElement.classList.contains("mfx-on"), null, { timeout: 8000 }).catch(() => { }); await p.waitForTimeout(500);
    if (nav) { await p.evaluate(n => { const el = [...document.querySelectorAll("nav button")].find(e => e.innerText.trim() === n); if (el) el.click(); }, nav); await p.waitForTimeout(600); }
    const bad = await p.evaluate(CHECK);
    ok(!bad.length, app.replace("www_", "").replace(/^www$/, "chat") + " " + (nav || "home") + ": nothing touches a frame, rows are centred", bad.slice(0, 3).join(" ; "));
    await ctx.close();
  }
  const all = ["www/index.html", "www/chat.js", "www_gaming/index.html", "www_parallel/index.html", "www_nullcloud/index.html"].map(f => fs.readFileSync(path.join(ROOT, "out/assets", f), "utf8")).join("\n");
  ok(!/>Open Core<|"Open Core"\)|openCore|data-opencore/.test(all.replace(/open: "Open Core"/g, "")), "no Open Core buttons in the pages (Core's own install sheet keeps its button)");
  ok(!/tierprice">MIT|sourcebtn|REPO_URL|GitHub Issues/.test(all), "no MIT, Source code or GitHub Issues: all rights reserved");
  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close(); process.exit(fails ? 1 : 0);
})();
