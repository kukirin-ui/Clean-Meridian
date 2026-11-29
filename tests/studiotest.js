/* 3.0.00: NullCloud's Studio. The web and Core are stand-ins; the Studio's search chain, learned extraction, facts,
   robots.txt and the Write check are the real code.
   1. Learn: a search with a Brave key that the server refuses falls through to DuckDuckGo; each result is fetched, a thin
      page is skipped, two articles go to Core's Mind as SOURCE documents, and the fact both sites state becomes one card
      with two sources. After the run, the measured chain puts DuckDuckGo first.
   2. Scrape to depth 1 skips what robots.txt disallows; the Write check finds an unsourced sentence and a dangling [9].
   node tests/studiotest.js */
const path = require("path"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const FAKES = () => {
  const T = window.__st = { puts: [], outcomes: [], gets: [] };
  const para = (s) => "<p>" + s + " " + "This paragraph adds the context a reader needs to follow the claim in full detail. ".repeat(3) + "</p>";
  const shared = "A local LLM on Android runs a 3B model at about 30 tokens per second on the Snapdragon 8 Elite Gen 5.";
  const WEB = {
    "https://lite.duckduckgo.com/lite/?q=local%20llm%20on%20android": [200, "text/html",
      "<table><tr><td><a rel='nofollow' class='result-link' href='//duckduckgo.com/l/?uddg=" + encodeURIComponent("https://a.example/llm") + "'>A</a></td></tr>"
      + "<tr><td><a rel='nofollow' class='result-link' href='//duckduckgo.com/l/?uddg=" + encodeURIComponent("https://b.example/phone-ai") + "'>B</a></td></tr>"
      + "<tr><td><a rel='nofollow' class='result-link' href='//duckduckgo.com/l/?uddg=" + encodeURIComponent("https://thin.example/") + "'>C</a></td></tr>"
      + "<tr><td><a rel='nofollow' class='result-link' href='//duckduckgo.com/l/?uddg=" + encodeURIComponent("https://gone.example/x") + "'>D</a></td></tr></table>"],
    "https://api.search.brave.com/res/v1/web/search?q=local%20llm%20on%20android": [401, "application/json", '{"error":"bad key"}'],
    "https://a.example/llm": [200, "text/html; charset=utf-8", "<html><head><title>Local LLM on Android</title></head><body><nav>menu</nav><article><h1>Local LLM on Android</h1>" + para(shared) + para("A local LLM on Android needs about 2 GB of free memory for a 3B model.") + para("Quantized weights keep the Android LLM small.") + "</article></body></html>"],
    "https://b.example/phone-ai": [200, "text/html", "<html><head><title>Phone AI</title></head><body><main>" + para(shared) + para("Running an LLM locally on Android keeps data on the phone.") + para("Android apps reach the local LLM over a port.") + "</main></body></html>"],
    "https://thin.example/": [200, "text/html", "<html><body><a href='/x'>Home</a> <a href='/y'>Shop</a></body></html>"],
    "https://site.example/robots.txt": [200, "text/plain", "User-agent: *\nDisallow: /private\n"],
    "https://site.example/start": [200, "text/html", "<html><head><title>Start</title></head><body><article>" + para("Start page about the site.") + "<a href='/open'>open</a> <a href='/private/x'>private</a> <a href='https://other.example/'>other</a></article></body></html>"],
    "https://site.example/open": [200, "text/html", "<html><head><title>Open</title></head><body><article>" + para("An open page.") + "</article></body></html>"]
  };
  const parts = {};
  window.MeridianStudio = {
    get: (id, url, headers) => {
      T.gets.push({ url, headers: JSON.parse(headers || "{}") });
      const w = WEB[url] || [404, "text/html", "not found"], text = w[2], n = Math.ceil(text.length / 100) || 0;
      for (let k = 0; k < n; k++) parts[id + "." + k] = text.slice(k * 100, (k + 1) * 100);   /* small parts: the reassembly is exercised */
      setTimeout(() => window.ncStudioGot(id, { status: w[0], url, type: w[1], parts: n, chars: text.length, ms: 5 }), 5);
    },
    part: (id, k) => parts[id + "." + k] || "", drop: (id) => { Object.keys(parts).forEach((k) => { if (k.indexOf(id + ".") === 0) delete parts[k]; }); },
    cache: () => '{"files":0,"bytes":0,"free":9000000000}', clear: () => "0", browse: () => {}
  };
  window.MeridianData = Object.assign(window.MeridianData || {}, {
    available: () => "1", put: () => "ok", list: () => "{}", watch: () => "ok", get: () => "",
    mirrorIndex: () => "null", mirrorSection: () => "",
    mind: (op, json) => {
      const a = JSON.parse(json || "{}");
      if (op === "stats") return '{"ok":true}';
      if (op === "put") { T.puts.push(a); return JSON.stringify({ ok: true, id: (a.id || "d-" + T.puts.length) }); }
      if (op === "outcome") { T.outcomes.push(a); return '{"ok":true,"mean":0.5}'; }
      if (op === "query") return '{"ok":true,"hits":[]}';
      return '{"ok":true}';
    }
  });
  /* a Brave key the server refuses, and a prior that makes Brave the first try: the fall-through is then certain */
  /* seeded once, on the first load only: a reload keeps what the test stored (sessionStorage did not always survive it) */
  if (!localStorage.getItem("nc-studio")) { localStorage.setItem("nc-studio", JSON.stringify({ mode: "IDLE", brave: "bad-key", arms: { "search:brave": { a: 400, b: 1, n: 400 } } })); }
};

(async () => {
  const b = await chromium.launch(launchOpts()), p = await b.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") }); await p.addInitScript(FAKES);
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) {} });   /* no GPU here */
  await p.goto("file://" + path.join(ROOT, "out/assets/www_nullcloud/index.html")); await p.waitForTimeout(800);

  /* 1. Learn */
  const L = await p.evaluate(async () => {
    const res = await NcStudio.learn("local llm on android");
    const T = window.__st;
    return { res, arms: NcStudio.state().arms, puts: T.puts, outcomes: T.outcomes, gets: T.gets.map((g) => g.url), braveHdr: (T.gets.find((g) => /brave/.test(g.url)) || {}).headers, log: NcStudio.state().log };
  });
  ok(L.res.ok && L.res.sources === 2, "Learn kept the two articles, skipped the thin page and the missing one", JSON.stringify(L.res));
  ok(L.gets[0].indexOf("api.search.brave.com") >= 0 && L.braveHdr["X-Subscription-Token"] === "bad-key", "Brave was tried first, with its key in the header");
  ok(L.outcomes.some((o) => o.action === "search:brave" && o.reward === 0) && L.outcomes.some((o) => o.action === "search:ddg" && o.reward === 1), "the refused Brave call and the DuckDuckGo answer both reached Core as outcomes");
  const docs = L.puts.filter((x) => x.kind === "doc");
  ok(docs.length === 2 && docs.every((d) => d.trust === "SOURCE" && /^https:\/\//.test(d.url)) && !docs.some((d) => /menu/.test(d.text)), "two SOURCE documents with their URLs, the page menu stripped");
  /* the learning gate (3.0.10): only a fact two independent sites state becomes a card, through the shared ICM saver
     (marked nullcloud:learn, never VERIFIED); a fact from one site stays a SOURCE document only */
  const gate = await p.evaluate(() => (window.MeridianLearn ? MeridianLearn.all() : []).filter((c) => c.from === "nullcloud:learn" && !c.deleted).map((c) => ({ t: c.title, m: c.method, n: (c.sources || []).length, g: c.grade })));
  const both = gate.filter((c) => /Snapdragon/.test(c.m));
  ok(both.length === 1 && both[0].n === 2 && both[0].g === "E2", "the fact both sites state is one ICM card with two sources (not VERIFIED)", JSON.stringify(gate).slice(0, 300));
  ok(!L.puts.some((x) => x.kind === "card") && gate.every((c) => c.n >= 2), "no card from a single site, and no card around the gate", JSON.stringify(L.puts.filter((x) => x.kind === "card")).slice(0, 200));
  ok(L.outcomes.some((o) => /^extract:(article|main)@/.test(o.action)) && L.outcomes.some((o) => /^yield:ddg$/.test(o.action) && Math.abs(o.reward - 0.5) < 1e-9), "extraction rules and the provider's usable yield (2 of 4) were measured");
  const br = L.arms["search:brave"], dd = L.arms["search:ddg"];
  ok(br.b > 1.9 && br.n === 401 && dd.a / (dd.a + dd.b) > 0.6, "the arms moved: Brave earned a failure, DuckDuckGo a success");
  /* the chain follows the arms: a provider that keeps failing falls behind (after the searches above have settled, so none
     of them saves its own arms over these) */
  await p.waitForTimeout(1500);
  /* Chromium can lose file:// localStorage across a quick reload (the write is not flushed yet): the arms are stored again
     until the reloaded page has them */
  for (let t = 0; t < 5; t++) {
    await p.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("nc-studio") || "{}"); s.arms = s.arms || {}; s.brave = "bad-key";
      s.arms["search:brave"] = { a: 1, b: 20, n: 20 }; s.arms["search:ddg"] = { a: 20, b: 1, n: 20 }; localStorage.setItem("nc-studio", JSON.stringify(s));
      return null;
    });
    await p.waitForTimeout(300);
    await p.reload(); await p.waitForFunction(() => window.NcStudio && NcStudio.chain, null, { timeout: 15000 });
    if (await p.evaluate(() => /"search:ddg":\{"a":20/.test(localStorage.getItem("nc-studio") || ""))) break;
  }
  const c = await p.evaluate(() => { const c = {}; for (let i = 0; i < 400; i++) { const k = NcStudio.chain()[0]; c[k] = (c[k] || 0) + 1; } return c; });
  ok((c.ddg || 0) > 380, "the chain follows the measured arms: DuckDuckGo first, Brave behind", JSON.stringify(c));

  /* 2. Scrape with robots.txt, and the Write check */
  const S = await p.evaluate(async () => {
    const res = await NcStudio.scrape("https://site.example/start", 1);
    const got = window.__st.gets.map((g) => g.url);
    const chk = NcStudio.check("## Intro\n\nPhones run models locally [1]. This sentence has no source at all, which the check must find. A wrong pointer [9].", 2);
    const sc = NcStudio.scrub("Mail ana@example.com or +385 91 234 5678, key sk-live-abcdefghij0123456789 stays out.");
    return { sc, res, got, docs: window.__st.puts.filter((x) => x.kind === "doc").map((d) => d.url), chk };
  });
  ok(S.res.ok && S.res.pages === 2 && S.docs.join() === "https://site.example/start,https://site.example/open", "Scrape kept start and open, followed only the same site", JSON.stringify(S.docs));
  ok(!S.got.some((u) => /private/.test(u)) && S.got.indexOf("https://site.example/robots.txt") >= 0, "robots.txt was read once and /private was never fetched");
  ok(!/ana@|234 5678|sk-live/.test(S.sc) && /\[email removed\].*\[phone removed\].*\[key removed\]/.test(S.sc), "secrets and contacts are removed before anything reaches Core", S.sc);
  ok(S.chk.unsourced.length === 1 && /no source at all/.test(S.chk.unsourced[0]) && S.chk.dangling.join() === "9", "the Write check found the unsourced sentence and the dangling [9]");

  /* the Studio page draws */
  const drawn = await p.evaluate(() => { go("studio"); return document.querySelector(".ncstudio") ? document.querySelector("#main").textContent : ""; });
  ok(/Extraction rules this phone learned/.test(drawn) && /DuckDuckGo Lite/.test(drawn), "the Studio page shows the learned rules and the measured providers");
  ok(!errs.length, "no page errors", errs.join(" | ").slice(0, 300));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})();
