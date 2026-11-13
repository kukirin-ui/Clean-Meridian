/* Meridian Family: what the models learned by themselves, kept in ICM layout (Jake Van Clief's Interpretable Context Methodology).
   Each card: Intent, Context, Method, sources, date, evidence grade. Tier "learned" sits between proven and method.
   Kept in the app (m-learned; Chat, Gaming, Parallel and NullCloud share it through Meridian Core) and, when Termux is linked, written as
   ~/meridian-library/learned/<category>/<slug>.md with one line per card in ~/meridian-library/learned/INDEX.md.
   Before saving, a close card is searched first: if one exists it is improved instead of adding a duplicate.
   2026-11-12: fromReply() reads a model's answer in any of the four model apps: a LEARN_CARD block becomes a learned card (ICM
   policy, fail closed: never proven, no secrets / personal data / prices, no copy of a card it was given, a source counts only
   when it was really in the conversation), and OPEN_APP: <app> (or "open Parallel" / "otvori Gaming") becomes a one-tap Open
   button for that Meridian app. Nothing opens without a tap.
   2026-11-12 (honesty pass): a block needs Title, Intent and Method and must be finished (END_CARD or Category); the template
   placeholders are refused; a source is evidence only for the exact URL the app used; "don't open X" gives no button; learned
   cards go to a model marked unreviewed with their evidence grade. The model can still ignore LEARN_CARD or OPEN_APP: then
   nothing is saved and no button appears (a save or a button only comes from a block or line really in the reply). */
window.MeridianLearn = (function () {
  var KEY = "m-learned", MAX = 3000;
  var STOP = /^(the|and|for|with|that|this|from|what|how|why|when|where|which|your|you|are|was|can|does|kako|sto|što|koji|koja|koje|zašto|gdje|kada|ili|ali|the)$/;
  /* 2.5.0: the learned cards are shared through Meridian Core (window.MeridianData, namespace "learned"); each app also keeps its
     own copy, so it works alone. all() joins both (one card per id); put() writes both. */
  function coreCards() { try { if (!window.MeridianData) return []; var v = JSON.parse(MeridianData.get("learned", "cards") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function all() {
    var mine = []; try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); mine = Array.isArray(v) ? v : []; } catch (e) { }
    var seen = {}, out = [];
    mine.concat(coreCards()).forEach(function (c) { if (c && c.id && !seen[c.id]) { seen[c.id] = 1; out.push(c); } });
    return out;
  }
  function put(list) {
    var s = JSON.stringify(list.slice(0, MAX));
    try { localStorage.setItem(KEY, s); } catch (e) {}
    try { if (window.MeridianData) MeridianData.put("learned", "cards", s); } catch (e) {}
  }
  function words(s) { return (String(s || "").toLowerCase().match(/[a-z0-9čćžšđ_.+-]{3,}/g) || []).filter(function (w) { return !STOP.test(w); }); }
  function bag(s) { var o = {}; words(s).forEach(function (w) { o[w] = 1; }); return o; }
  /* share of the question's words found in the card's title, intent and keywords */
  function cover(card, q) {
    var qs = Object.keys(bag(q)); if (!qs.length) return 0;
    var cb = bag(card.title + " " + card.intent + " " + (card.keys || []).join(" ")), hit = 0;
    qs.forEach(function (w) { if (cb[w]) hit++; });
    return hit / qs.length;
  }
  function search(q, n, min) {
    return all().filter(function (c) { return !c.failed; })
      .map(function (c) { return { c: c, s: cover(c, q) }; })
      .filter(function (x) { return x.s >= (min || 0.5); })
      .sort(function (a, b) { return b.s - a.s || (b.c.uses || 0) - (a.c.uses || 0); })
      .slice(0, n || 3).map(function (x) { return x.c; });
  }
  function slug(s) { return String(s || "card").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "card"; }
  function category(c) { return slug(c.category || "general").slice(0, 32); }
  function toMd(c) {
    return "# " + c.title + "\n\n"
      + "- **Tier:** learned (" + (c.from || "model") + ")\n- **Category:** " + category(c) + "\n- **Date:** " + String(c.at || "").slice(0, 10)
      + "\n- **Evidence:** " + (c.grade || "UNFILLED") + "\n- **Card:** " + c.id + (c.failed ? "\n- **Failed:** " + c.failed : "") + "\n\n"
      + "## Intent\n" + c.intent + "\n\n## Context\n" + (c.context || "UNFILLED") + "\n\n## Method\n" + (c.method || "UNFILLED") + "\n\n"
      + "## Sources\n" + ((c.sources || []).length ? c.sources.map(function (u) { return "- " + u; }).join("\n") : "- UNFILLED") + "\n";
  }
  function fileOf(c) { return slug(c.title) + "-" + c.id + ".md"; }
  function indexMd() {
    return "# Learned cards (ICM index)\n\n" + all().map(function (c) { return c.id + " | " + category(c) + "/" + fileOf(c) + " | " + c.title + (c.failed ? " | FAILED" : ""); }).join("\n") + "\n";
  }
  /* write the card and the thin INDEX.md: io is a shell runner function(script), or { makeDir, writeFile } (Chat's native file bridge) */
  function writeOut(c, io) {
    if (!io) return;
    var base = "$HOME/meridian-library/learned", dir = base + "/" + category(c), f = dir + "/" + fileOf(c);
    function q(t) { return "'" + String(t).replace(/'/g, "'\\''") + "'"; }
    try {
      if (typeof io === "function") io("mkdir -p \"" + dir + "\" && printf '%s' " + q(toMd(c)) + " > \"" + f + "\" && printf '%s' " + q(indexMd()) + " > \"" + base + "/INDEX.md\" && echo LEARN_SAVED");
      else if (io.writeFile) { if (io.makeDir) io.makeDir(dir); io.writeFile(f, toMd(c)); io.writeFile(base + "/INDEX.md", indexMd()); }
    } catch (e) {}
  }
  /* save: { title, intent, context, method, sources[], category, grade, from, keys[] } → { card, merged } */
  function save(card, run) {
    if (!card || !String(card.title || card.intent || "").trim() || !String(card.method || "").trim()) return null;
    var list = all(), now = new Date().toISOString();
    var near = null, best = 0;
    list.forEach(function (c) { var s = Math.max(cover(c, card.title), cover(c, card.intent || card.title)); if (s > best) { best = s; near = c; } });
    var c, merged = !!(near && best >= 0.75);
    if (merged) {
      c = near;
      var have = String(c.method || ""), added = 0;
      String(card.method || "").split("\n").forEach(function (l) { if (l.trim() && have.indexOf(l.trim()) < 0) { have += "\n" + l; added++; } });
      c.method = have.slice(0, 6000);
      c.sources = (c.sources || []).concat((card.sources || []).filter(function (u) { return (c.sources || []).indexOf(u) < 0; })).slice(0, 12);
      if (card.context && String(c.context || "").indexOf(card.context) < 0) c.context = (c.context ? c.context + "\n" : "") + card.context;
      c.grade = card.grade || c.grade; c.at = now; c.uses = (c.uses || 0) + 1;
      /* a card that failed in real use stays marked until a save really adds a new method line (the same text again fixes nothing) */
      if (added) delete c.failed;
    } else {
      c = { id: "L-" + Date.now().toString(36), title: String(card.title || card.intent).slice(0, 120), intent: String(card.intent || card.title).slice(0, 600),
        context: String(card.context || "").slice(0, 1200), method: String(card.method).slice(0, 6000), sources: (card.sources || []).slice(0, 12),
        category: card.category || "general", grade: card.grade || "", from: card.from || "model", keys: card.keys || [], at: now, uses: 1 };
      list.unshift(c);
    }
    put(list); writeOut(c, run);
    return { card: c, merged: merged };
  }
  /* a learned card that failed in real use is marked with the reason, never silently kept */
  function fail(id, why, run) {
    var list = all(), c = list.find(function (x) { return x.id === id; }); if (!c) return;
    c.failed = String(why || "failed").slice(0, 300); c.at = new Date().toISOString(); put(list); writeOut(c, run);
  }
  /* text for a model: the matching learned cards, inside a character budget */
  function forModel(q, budget) {
    var hits = search(q, 3, 0.5); if (!hits.length) return { text: "", used: [] };
    var room = budget || 3000, out = "Learned cards (saved by the models or Doctor from earlier work in Meridian; NOT reviewed: say it is a learned card when you use one, and a PROVEN card above wins):";
    hits.forEach(function (c) {
      var t = "\n\n" + c.id + " · " + c.title + " [learned, evidence " + (c.grade || "UNFILLED") + "]\nIntent: " + c.intent + "\nMethod:\n" + c.method + (c.sources && c.sources.length ? "\nSources: " + c.sources.slice(0, 3).join(" , ") : "");
      if (out.length + t.length <= room) out += t;
    });
    return { text: out, used: hits.map(function (c) { return c.id; }) };
  }
  /* ---------- LEARN_CARD and OPEN_APP in a model's reply ---------- */
  var FAMILY = [
    { id: "core", name: "Meridian Core", pkg: "com.meridian.core" }, { id: "chat", name: "Meridian Chat", pkg: "com.meridian.chat" },
    { id: "gaming", name: "Meridian Gaming", pkg: "com.meridian.shell.gaming" }, { id: "parallel", name: "Parallel", pkg: "com.meridian.parallel" },
    { id: "nullcloud", name: "NullCloud", pkg: "com.meridian.nullcloud" }];
  function fam(a) { a = String(a || "").toLowerCase().replace(/^meridian\s+/, "").replace(/[^a-z.]/g, ""); for (var i = 0; i < FAMILY.length; i++) if (FAMILY[i].id === a || FAMILY[i].pkg === a) return FAMILY[i]; return null; }
  var KEY_RX = /^\s*[-*>]*\s*[*_]*(title|naslov|intent|namjera|context|kontekst|method|metoda|steps|koraci|sources?|izvori|category|kategorija)[*_]*\s*:[*_]*\s?(.*)$/i;
  var KEYS = { title: "title", naslov: "title", intent: "intent", namjera: "intent", context: "context", kontekst: "context", method: "method", metoda: "method",
    steps: "method", koraci: "method", source: "sources", sources: "sources", izvori: "sources", category: "category", kategorija: "category" };
  var START = /^[ \t>*_`#-]*LEARN_CARD\b[*_`: \t]*$/i, END = /^[ \t>*_`#-]*END_CARD\b[*_` \t]*$/i, FENCE = /^\s*```\s*[a-z]*\s*$/i;
  var OPEN_RX = /^[ \t>*_`-]*OPEN_APP[*_`]*\s*:\s*[*_`]*\s*(?:meridian\s+)?([a-z.]+)[*_`]*\s*$/i;
  var SAY_RX = /\b(?:open|otvori|go to|switch to|continue in|nastavi u|idi u|prebaci se u)\s+(?:the\s+)?(?:app\s+|aplikaciju\s+)?(?:meridian\s+)?(core|chat|gaming|parallel|nullcloud)\b/gi;
  /* "don't open Gaming" / "ne idi u Parallel" is not a handoff: no button for a negated phrase */
  var NEG_RX = /(?:\b(?:don'?t|do not|never|no need to|not|nemoj|ne|nemojte)\s+(?:\w+\s+)?)$/i;
  /* parse(text) → { blocks: [{ title, intent, context, method, sources, category, ended }], open: [ids], clean: text without them } */
  function parse(text) {
    var lines = String(text || "").split("\n"), keep = [], blocks = [], open = [], cur = null, key = "", ended = false;
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i], m;
      if (cur) {
        if (END.test(l)) { cur.ended = true; blocks.push(cur); cur = null; ended = true; continue; }
        if (FENCE.test(l)) continue;
        if ((m = l.match(KEY_RX))) { key = KEYS[m[1].toLowerCase()]; cur[key] = (cur[key] ? cur[key] + "\n" : "") + m[2].trim(); continue; }
        /* no END_CARD: the block ends at the first plain line after Category (or a blank line after it) */
        if (key === "category" || (!l.trim() && cur.category)) { blocks.push(cur); cur = null; keep.push(l); continue; }
        if (key && l.trim()) cur[key] = (cur[key] ? cur[key] + "\n" : "") + l.replace(/^\s+/, "");
        continue;
      }
      if (START.test(l)) { cur = {}; key = ""; while (keep.length && FENCE.test(keep[keep.length - 1])) keep.pop(); continue; }
      if ((m = l.match(OPEN_RX))) { if (fam(m[1])) open.push(fam(m[1]).id); continue; }
      if (ended && l.trim()) { ended = false; if (FENCE.test(l)) continue; }   /* the closing fence of a fenced card */
      keep.push(l);
    }
    if (cur) blocks.push(cur);
    var clean = keep.join("\n").replace(/\n{3,}/g, "\n\n").trim();
    var said; SAY_RX.lastIndex = 0;
    while ((said = SAY_RX.exec(clean))) {
      if (NEG_RX.test(clean.slice(Math.max(0, said.index - 24), said.index))) continue;
      if (open.indexOf(said[1].toLowerCase()) < 0) open.push(said[1].toLowerCase());
    }
    return { blocks: blocks, open: open, clean: clean };
  }
  var SECRET_RX = [
    /\b(pass(word|wd|phrase)?|lozink\w*|secret|api[ _-]?key|access[ _-]?token|auth[ _-]?token|token|pin)\s*[:=]\s*["']?[^\s"'<>]{4,}/i,
    /-----BEGIN [A-Z ]*PRIVATE KEY|\bssh-(rsa|ed25519) AAAA|\bAKIA[0-9A-Z]{12,}|\bsk-[A-Za-z0-9_-]{16,}|\bgh[pousr]_[A-Za-z0-9]{20,}|\bxox[abprs]-[A-Za-z0-9-]{8,}|\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}|\bAIza[0-9A-Za-z_-]{20,}/,
    /\b(?!git@)[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}\b/, /\+\d{2,3}[\s-]?\d{2,3}[\s-]?\d{3}[\s-]?\d{3,4}\b/, /\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/,
    /[€£]\s?\d|\$\d+[.,]\d{2}\b|\b\d+(?:[.,]\d+)?\s?(€|eur|euro|eura|usd|dollars?|kn|kuna|hrk)\b/i];
  var CATS = { termux: 1, "local-ai": 1, android: 1, meridian: 1, gaming: 1, reading: 1, windows: 1, general: 1 };
  function words4(s) { return (String(s || "").toLowerCase().match(/[a-z0-9čćžšđ_.+-]{4,}/g) || []); }
  /* the placeholder lines of the LEARN_CARD template in FAMILY_PREFIX.txt: a model that echoes them has learned nothing */
  var TEMPLATE_RX = /^(short title|what it is for|the steps, one per line|phone, app, versions, when it applies)\.?$/i;
  /* why a block must not be saved, or "": Title, Intent and Method are required, and the block must be finished (END_CARD or a
     Category line); a reply cut off in the middle of the Method is not a card */
  function check(f, opt) {
    var title = String(f.title || "").trim(), intent = String(f.intent || "").trim(), method = String(f.method || "").trim();
    if (title.length < 3 || intent.length < 4 || method.length < 12) return "incomplete";
    if (!f.ended && !String(f.category || "").trim()) return "incomplete";
    if (TEMPLATE_RX.test(title) || TEMPLATE_RX.test(intent) || TEMPLATE_RX.test(method)) return "template";
    var all = [title, intent, f.context, method, f.sources].join("\n");
    for (var i = 0; i < SECRET_RX.length; i++) if (SECRET_RX[i].test(all)) return i < 2 ? "secret" : i < 5 ? "personal data" : "price";
    /* a copy of a card the model was given this turn is not new knowledge */
    var K = window.MeridianKnowledge, mw = {}, n = 0; words4(method).forEach(function (w) { if (!mw[w]) { mw[w] = 1; n++; } });
    var given = (opt && opt.injected) || [];
    for (var j = 0; j < given.length && n >= 4; j++) {
      var c = null; try { c = K && K.card(given[j]); } catch (e) {}
      if (!c) c = all_().filter(function (x) { return x.id === given[j]; })[0];
      if (!c) continue;
      var body = " " + (c.body || (c.title + " " + c.intent + " " + c.method)).toLowerCase() + " ", hit = 0;
      Object.keys(mw).forEach(function (w) { if (body.indexOf(w) >= 0) hit++; });
      if (hit / n >= 0.85) return "copy of " + String(c.id).split("-")[0].toUpperCase();
    }
    return "";
  }
  function all_() { return all(); }
  function sourcesOf(s, verified) {
    var raw = String(s || "").trim(); if (!raw || /^(unfilled|none|n\/a|nema|-)\.?$/i.test(raw)) return { list: [], real: 0 };
    /* evidence only for the exact URL the app used this turn (a page on the same site, or a longer path, does not count) */
    var norm = function (u) { return String(u || "").trim().replace(/#.*$/, "").replace(/[\/?.,]+$/, "").replace(/^(https?:\/\/[^\/]+)/i, function (h) { return h.toLowerCase(); }); };
    var ok = (verified || []).map(norm).filter(Boolean), real = 0;
    var list = raw.split(/\n|,\s+|;\s*/).map(function (x) { return x.replace(/^[-*\s]+|\s+$/g, ""); }).filter(Boolean).slice(0, 12).map(function (x) {
      var u = (x.match(/https?:\/\/[^\s)>\]]+/) || [])[0];
      if (u && ok.indexOf(norm(u)) >= 0) { real++; return u; }
      return "unverified: " + x;   /* kept for review, never counted as evidence */
    });
    return { list: list, real: real };
  }
  /* fromReply(text, { app, model, io, injected: [card ids given this turn], verified: [URLs really in this turn], lang })
     → { clean, saved: [{ card, merged }], rejected: [{ title, why }], open: [family entries, not this app] } */
  function fromReply(text, opt) {
    opt = opt || {};
    var p = parse(text), me = fam(opt.app), res = { clean: p.clean, saved: [], rejected: [], open: [] };
    p.blocks.forEach(function (f) {
      var why = check(f, opt);
      if (why) { res.rejected.push({ title: String(f.title || f.intent || "").slice(0, 80), why: why }); return; }
      var src = sourcesOf(f.sources, opt.verified), cat = String(f.category || "general").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
      if (cat === "local-ai" || cat === "localai" || cat === "ai") cat = "local-ai";
      var ctx = String(f.context || "").trim(), where = "Saved by the model in " + (me ? me.name : "Meridian") + (opt.model ? " (" + opt.model + ")" : "") + ", " + new Date().toISOString().slice(0, 10) + ". Not reviewed.";
      var r = null;
      try {
        r = save({ title: String(f.title || f.intent).trim(), intent: String(f.intent || f.title).trim(), context: (ctx ? ctx + "\n" : "") + where,
          method: String(f.method).trim(), sources: src.list, category: CATS[cat] ? cat : "general", grade: src.real ? "E" + Math.min(3, src.real) : "UNFILLED",
          from: "model:" + (me ? me.id : "app"), keys: words4(f.title).slice(0, 8) }, opt.io);
      } catch (e) { r = null; }
      if (r) res.saved.push(r); else res.rejected.push({ title: String(f.title || "").slice(0, 80), why: "not saved" });
    });
    p.open.forEach(function (id) { var f = fam(id); if (f && (!me || f.id !== me.id) && res.open.indexOf(f) < 0) res.open.push(f); });
    return res;
  }
  /* one line for a toast: "Learned card saved: L-…" / "not saved (secret)" */
  function note(res, lang) {
    var hr = lang === "hr", out = [];
    (res.saved || []).forEach(function (r) { out.push((r.merged ? (hr ? "Naučena kartica ažurirana: " : "Learned card updated: ") : (hr ? "Naučena kartica spremljena: " : "Learned card saved: ")) + r.card.id); });
    (res.rejected || []).forEach(function (r) { out.push((hr ? "Kartica nije spremljena (" : "Card not saved (") + r.why + ")"); });
    return out.join(" · ");
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* Open buttons for the apps a reply hands off to: opt { lang, cls (button class), wrap (row class) }. A tap opens the app. */
  function chipsHtml(open, opt) {
    opt = opt || {}; var list = (open || []).map(function (x) { return typeof x === "string" ? fam(x) : x; }).filter(Boolean);
    if (!list.length) return "";
    return '<div class="ml-open' + (opt.wrap ? " " + opt.wrap : "") + '">' + list.map(function (f) {
      return '<button type="button" class="ml-openbtn' + (opt.cls ? " " + opt.cls : "") + '" data-ml-open="' + esc(f.pkg) + '">' + esc((opt.lang === "hr" ? "Otvori " : "Open ") + f.name) + "</button>";
    }).join("") + "</div>";
  }
  function openApp(pkg) {
    if (!fam(pkg)) return false;
    try { if (window.MeridianPhone && MeridianPhone.openApp) { MeridianPhone.openApp(pkg); return true; } } catch (e) {}
    try { if (window.NC && NC.openApp) { NC.openApp(pkg, ""); return true; } } catch (e) {}
    return false;
  }
  if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest("[data-ml-open]"); if (!b) return;
    ev.preventDefault(); ev.stopPropagation(); openApp(b.getAttribute("data-ml-open"));
  }, true);
  return { all: all, search: search, save: save, fail: fail, forModel: forModel, toMd: toMd, parse: parse, check: check, fromReply: fromReply, note: note,
    chipsHtml: chipsHtml, openApp: openApp, family: FAMILY };
})();
