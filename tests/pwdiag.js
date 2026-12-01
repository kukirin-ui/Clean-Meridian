/* Evidence for a failing browser test (Retro follow-up plan, Phase A): every step's time, the page's console, page errors,
   failed requests, the order the scripts ran, and on failure a Playwright trace, a Chrome trace, a screenshot and the
   JavaScript stack of a main thread that no longer answers (Debugger.pause). Written to $TEST_ARTIFACTS/<test>/ (default
   test-artifacts/), which CI uploads. Nothing here waits for a fixed time; every probe has its own bound.
     const D = require("./pwdiag"); const d = await D.open(browser, "mindtest");  d.step("…");  d.watch(page, "chat");
     await d.fail("why");   await d.close();
   DIAG_NO_PW_TRACE=1 / DIAG_NO_CHROME_TRACE=1 leave a trace out (used to check that the traces do not change the outcome). */
const fs = require("fs"), path = require("path");
const DIR = process.env.TEST_ARTIFACTS || path.resolve(__dirname, "..", "test-artifacts");
const bound = (p, ms, what) => Promise.race([p, new Promise(r => setTimeout(() => r({ timedOut: what || true }), ms))]);

/* the page side: which scripts ran, DOMContentLoaded, load and long tasks, as console lines that reach the test even when
   the page later stops answering (each line leaves the page when it is written) */
function pageProbe() {
  const say = (s) => { try { console.debug("diag:" + Math.round(performance.now()) + " " + s); } catch (e) { } };
  document.addEventListener("load", (e) => { const t = e.target; if (t && t.tagName === "SCRIPT" && t.src) say("ran " + t.src.replace(/^.*\//, "")); }, true);
  addEventListener("DOMContentLoaded", () => say("domcontentloaded"));
  addEventListener("load", () => say("load"));
  try { new PerformanceObserver((l) => l.getEntries().forEach((x) => { if (x.duration >= 200) say("longtask " + Math.round(x.duration) + "ms at " + Math.round(x.startTime)); })).observe({ type: "longtask", buffered: true }); } catch (e) { }
}

/* where a page runs (brief W1): the GL renderer (a software one means no GPU), cores, visibility, readyState, whether the
   living background (MfxGL) draws, and how many animation frames one second gets; bounded, so a stuck page gives "stuck" */
async function envLine(page, bound) {
  const r = await bound(page.evaluate(() => new Promise((res) => {
    let gl = "no webgl";
    try { const c = document.createElement("canvas"), g = c.getContext("webgl2") || c.getContext("webgl"); if (g) { const x = g.getExtension("WEBGL_debug_renderer_info"); gl = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : "webgl (renderer hidden)"; const l = g.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); } } catch (e) { gl = "error " + e.message; }
    let n = 0; const t0 = performance.now(); const tick = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(tick); else done(); };
    const done = () => res({ gl, cores: navigator.hardwareConcurrency, vis: document.visibilityState, ready: document.readyState,
      mfxgl: window.MfxGL ? String(!!(MfxGL.active === undefined ? MfxGL.on : MfxGL.active)) : "absent", raf: n, motion: matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduce" : "full" });
    requestAnimationFrame(tick); setTimeout(() => { if (n === 0) done(); }, 3000);
  })), 8000, "stuck");
  return r && r.timedOut ? "page did not answer in 8 s" : Object.keys(r).map((k) => k + "=" + r[k]).join(" ");
}

async function open(browser, name, opts) {
  const dir = path.join(DIR, name); const T0 = Date.now();
  const log = [], at = () => ((Date.now() - T0) / 1000).toFixed(2) + "s";
  const add = (s) => { log.push(at() + " " + s); if (log.length > 4000) log.splice(0, 1000); };
  const pages = [];
  let chromeTrace = false;
  if (!(opts && opts.noChromeTrace) && !process.env.DIAG_NO_CHROME_TRACE) {
    try { await browser.startTracing(undefined, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "v8.execute", "blink", "gpu", "toplevel", "loading"] }); chromeTrace = true; } catch (e) { add("chrome trace not started: " + e.message); }
  }
  const d = {
    dir, log,
    step(s) { add("step " + s); },
    async context(ctxOpts) {
      const ctx = await browser.newContext(ctxOpts);
      if (!process.env.DIAG_NO_PW_TRACE) try { await ctx.tracing.start({ screenshots: true, snapshots: true, title: name }); d._ctx = ctx; } catch (e) { add("playwright trace not started: " + e.message); }
      await ctx.addInitScript(pageProbe);
      /* the pages ask 127.0.0.1:8080/8085/8086 (the phone's model and search servers) and the web: on a runner nothing is
         there, so every request that is not a file of the app is refused at once (and named in the timeline) */
      await ctx.route((u) => !/^(file|data|blob):/.test(u.protocol), (route) => { add("blocked " + route.request().url().slice(0, 120)); return route.abort("connectionrefused").catch((e) => { add("route abort after close: " + String(e && e.message || e).slice(0, 80)); }); });   /* a request still in flight while the browser closes: its abort rejects (TargetClosed), which is teardown, not a test result */
      return ctx;
    },
    async watch(page, label) {
      const L = label || "page" + pages.length, pend = new Map();
      const cdp = await page.context().newCDPSession(page).catch(() => null);
      pages.push({ page, label: L, cdp, pend });
      page.on("console", (m) => add(L + " console." + m.type() + " " + m.text().slice(0, 400)));
      page.on("pageerror", (e) => add(L + " pageerror " + String(e.stack || e.message).slice(0, 800)));
      page.on("request", (r) => pend.set(r, Date.now()));
      page.on("requestfinished", (r) => pend.delete(r));
      page.on("requestfailed", (r) => { pend.delete(r); add(L + " requestfailed " + r.url().replace(/^.*\/out\/assets\//, "") + " " + ((r.failure() || {}).errorText || "")); });
      page.on("crash", () => add(L + " CRASHED"));
      page.on("close", () => add(L + " closed"));
      page.on("framenavigated", (f) => { if (f === page.mainFrame()) add(L + " navigated " + f.url().replace(/^.*\/out\/assets\//, "")); });
      if (cdp) { try { await cdp.send("Debugger.enable"); cdp.on("Debugger.scriptParsed", (e) => { if (e.url && !/^(pptr|__playwright)/.test(e.url)) add(L + " parsed " + e.url.replace(/^.*\//, "")); }); } catch (e) { } }
      return page;
    },
    /* what each page is doing now: its JS stack when it is busy in JavaScript, or that it is blocked outside JavaScript */
    async stacks() {
      const out = [];
      for (const p of pages) {
        if (!p.cdp) continue;
        const paused = new Promise((r) => p.cdp.once("Debugger.paused", r));
        const sent = await bound(p.cdp.send("Debugger.pause").then(() => "ok", (e) => e.message), 3000, "pause not sent");
        const ev = await bound(paused, 8000, "no pause");
        if (ev && ev.callFrames) {
          out.push(p.label + " busy in JavaScript: " + ev.callFrames.slice(0, 15).map((f) => (f.functionName || "(anonymous)") + "@" + f.url.replace(/^.*\//, "") + ":" + (f.location.lineNumber + 1)).join(" < "));
          await bound(p.cdp.send("Debugger.resume"), 3000);
        } else out.push(p.label + ": no JavaScript running to pause (" + JSON.stringify(sent) + ", idle or blocked outside JavaScript)");
        const pend = [...p.pend.entries()].map(([r, t]) => r.url().replace(/^.*\/out\/assets\//, "") + " (" + Math.round((Date.now() - t) / 1000) + "s)");
        if (pend.length) out.push(p.label + " requests still pending: " + pend.slice(0, 10).join(", "));
      }
      return out;
    },
    async fail(why) {
      add("FAIL " + why);
      fs.mkdirSync(dir, { recursive: true });
      const st = await bound(d.stacks(), 30000, "stacks"); (Array.isArray(st) ? st : ["stacks: " + JSON.stringify(st)]).forEach(add);
      for (const p of pages) await bound(p.page.screenshot({ path: path.join(dir, p.label + ".png"), timeout: 10000 }).catch((e) => add("screenshot " + p.label + ": " + e.message.split("\n")[0])), 12000);
      if (d._ctx) { const r = await bound(d._ctx.tracing.stop({ path: path.join(dir, "trace.zip") }).then(() => "ok", (e) => e.message), 30000, "playwright trace"); add("playwright trace: " + JSON.stringify(r)); d._ctx = null; }
      if (chromeTrace) { const buf = await bound(browser.stopTracing(), 30000, "chrome trace"); if (Buffer.isBuffer(buf)) fs.writeFileSync(path.join(dir, "chrome-trace.json"), buf); add("chrome trace: " + (Buffer.isBuffer(buf) ? buf.length + " bytes" : JSON.stringify(buf))); chromeTrace = false; }
      fs.writeFileSync(path.join(dir, "timeline.txt"), log.join("\n") + "\n");
      console.log("diag: evidence in " + path.relative(process.cwd(), dir) + "/ (timeline.txt, trace.zip, chrome-trace.json, screenshots)");
      console.log("diag: last of the timeline:\n  " + log.slice(-25).join("\n  "));
    },
    async close() {
      if (d._ctx) await bound(d._ctx.tracing.stop().catch(() => { }), 10000);
      if (chromeTrace) await bound(browser.stopTracing().catch(() => { }), 10000);
    }
  };
  return d;
}
module.exports = { open, bound, pageProbe, envLine: (page) => envLine(page, bound) };
