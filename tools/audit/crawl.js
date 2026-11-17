const path = require("path"), fs = require("fs"), { chromium } = require("playwright");
const { launchOpts } = require("/home/claude/m/tests/chrome");
const { chatSeed, model } = require("/home/claude/m/tests/chatseed");
const OUT = "/home/claude/m/out/assets/";
const grab = () => {
  const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const txt = e => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
  const labelOf = e => {
    if (e.getAttribute("aria-label")) return e.getAttribute("aria-label");
    if (e.id) { const l = document.querySelector('label[for="' + e.id + '"]'); if (l) return txt(l); }
    const l = e.closest("label"); if (l) return txt(l).slice(0, 80);
    let p = e.previousElementSibling; for (let i = 0; i < 3 && p; i++, p = p.previousElementSibling) { const t = txt(p); if (t) return t.slice(0, 80); }
    const par = e.closest(".x-card,.plate,article,section,.setrow,.mfam-r,div"); return par ? txt(par).slice(0, 60) : "";
  };
  const heads = Array.from(document.querySelectorAll("h1,h2,h3,.x-cardh b,.plate > b,article > b,.mfam-g > b,.x-sec2,summary")).filter(vis).map(txt).filter(Boolean);
  const ctl = [];
  document.querySelectorAll("input,select,textarea").forEach(e => {
    if (!vis(e) && !(e.type === "checkbox" && e.closest("label") && vis(e.closest("label")))) return;
    const t = e.tagName === "SELECT" ? "select" : e.tagName === "TEXTAREA" ? "text" : (e.type === "checkbox" ? "toggle" : e.type === "range" ? "slider" : (e.type === "number" || /numeric|decimal/.test(e.inputMode || "")) ? "number" : e.type === "search" ? "search" : "text");
    ctl.push(t + ": " + labelOf(e).slice(0, 70));
  });
  const btns = Array.from(document.querySelectorAll("button")).filter(vis).map(txt).filter(t => t && t.length < 40);
  return { heads: Array.from(new Set(heads)).slice(0, 40), ctl, btns: Array.from(new Set(btns)).slice(0, 60) };
};
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const res = {};
  const page = async (dir, extra) => {
    const p = await b.newPage({ viewport: { width: 400, height: 900 } });
    await p.addInitScript({ path: "/home/claude/m/tests/bridges.js" });
    await p.addInitScript(() => localStorage.setItem("m-prefs", JSON.stringify({ motion: "reduce", level: "low" })));
    if (extra) await p.addInitScript(extra.fn, extra.arg);
    await p.goto("file://" + OUT + dir + "/index.html"); await p.waitForTimeout(1500); return p;
  };
  /* Gaming, Parallel: goNav */
  const GN = { www_gaming: { views: "battery hardware home security system tools setup settings support".split(" "), more: "about bench docs killer links parallel privacy profiles support tuning".split(" ") },
               www_parallel: { views: "apis build console debug diagnose files home key plan settings setup support tools".split(" "), more: "about clients commands desk docs doctor fixes mesh pc phone privacy".split(" ") } };
  for (const dir of Object.keys(GN)) {
    const p = await page(dir); res[dir] = {};
    for (const v of GN[dir].views) { try { await p.evaluate(v => goNav({ view: v, more: "" }), v); await p.waitForTimeout(250); res[dir]["view:" + v] = await p.evaluate(grab); } catch (e) { res[dir]["view:" + v] = { err: String(e).slice(0, 80) }; } }
    for (const m of GN[dir].more) { try { await p.evaluate(m => goNav({ view: "tools", more: m }), m); await p.waitForTimeout(250); res[dir]["more:" + m] = await p.evaluate(grab); } catch (e) { res[dir]["more:" + m] = { err: String(e).slice(0, 80) }; } }
    await p.close();
  }
  /* NullCloud: go() */
  { const p = await page("www_nullcloud"); res.www_nullcloud = {};
    for (const v of ["home", "read", "tools", "library", "settings"]) { try { await p.evaluate(v => go(v), v); await p.waitForTimeout(250); res.www_nullcloud["view:" + v] = await p.evaluate(grab); } catch (e) { res.www_nullcloud["view:" + v] = { err: String(e).slice(0, 80) }; } }
    await p.close(); }
  /* Chat: every sheet */
  { const p = await page("www", { fn: chatSeed, arg: { x: { mesh: { models: [model("a1", "Qwen3.5-4B", 4.5)] } } } }); res.www = {};
    res.www["view:home"] = await p.evaluate(grab);
    for (const s of "projects instructions memory files tfiles prompts termux mesh online fit recipes kpack lessons skills phone cluster about settings family tconnect pick".split(" ")) {
      try { await p.evaluate(s => { drawerOpen = false; xsheet = s; paint(); document.querySelectorAll("details").forEach(d => d.open = true); }, s); await p.waitForTimeout(250); res.www["sheet:" + s] = await p.evaluate(grab); } catch (e) { res.www["sheet:" + s] = { err: String(e).slice(0, 80) }; }
    }
    await p.close(); }
  fs.writeFileSync("/home/claude/audit/crawl.json", JSON.stringify(res, null, 1));
  for (const a in res) for (const v in res[a]) { const r = res[a][v]; console.log(a, v, r.err ? "ERR " + r.err : (r.ctl.length + " controls, " + r.btns.length + " buttons")); }
  await b.close();
})();
