/* 2026-11-16: Settings > Knowledge on Core's own page. The learned cards the apps share through Core (shared/web/meridian-learn.js,
   window.MeridianData = HubData.java). Cards with the same fingerprint are joined by themselves in every app; cards that only look
   alike are listed here, and only the owner joins them (Merge) or keeps them apart (Keep both; not asked again). Core's daily notice
   (LearnDaily.java) counts the same pairs and opens this review when tapped. Nothing here scrolls or moves the page by itself. */
(function () {
  var D = document, W = window, opened = false, note = "";
  var $ = function (id) { return D.getElementById(id); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function ML() { return W.MeridianLearn || null; }
  function confirms(c) { var L = ML(); return L ? L.counts(c, "confirms") : 0; }
  /* which card stays: more confirmations, then verified on the phone, then the older card */
  function order(a, b) {
    var d = confirms(b) - confirms(a); if (d) return d > 0 ? [b, a] : [a, b];
    if ((a.tier === "verified") !== (b.tier === "verified")) return a.tier === "verified" ? [a, b] : [b, a];
    return String(a.id) < String(b.id) ? [a, b] : [b, a];
  }
  function from(c) { var f = String(c.from || "").replace(/^model:/, ""); return f ? f.charAt(0).toUpperCase() + f.slice(1) : "Meridian"; }
  function cardHtml(c, tag) {
    var n = confirms(c), meta = [from(c), c.tier === "verified" ? "checked by its app (Core trust: SOURCE)" : "not reviewed", n ? "confirmed " + n + (n === 1 ? " time" : " times") : "", c.failed ? "marked failed" : "", c.id].filter(Boolean).join(" · ");
    return '<div class="kc"><small class="kt">' + esc(tag) + '</small><b>' + esc(c.title) + '</b><span>' + esc(String(c.intent || "").split("\n")[0].slice(0, 160)) + '</span><code>' + esc(String(c.method || "").split("\n")[0].slice(0, 120)) + '</code><small>' + esc(meta) + '</small></div>';
  }
  /* the fix library (LibStore): every fix an app proved, by the generator, Diagnose or Code on request. It fills by itself;
     nothing to do here but read it. */
  var LANG = { python: "Python", c: "C", cpp: "C++", javascript: "JavaScript", typescript: "TypeScript", bash: "Bash", go: "Go", rust: "Rust", lua: "Lua", ruby: "Ruby" };
  var SRC = { generator: "the generator", diagnose: "Diagnose", code: "Code on request", user: "you" };
  function libLine() {
    var el = $("klib"); if (!el) return;
    var r = null; try { r = W.MeridianData && MeridianData.lib ? JSON.parse(String(MeridianData.lib("stats", "{}") || "null")) : null; } catch (e) { r = null; }
    if (!r || !r.ok) { el.textContent = "The fix library could not be read."; return; }
    var n = Number(r.total) || 0;
    if (!n) { el.textContent = "Fix library: no proven fixes yet. Parallel's generator, Diagnose and Code on request add them by themselves."; return; }
    var by = Object.keys(r.byLang || {}).sort(function (a, b) { return r.byLang[b] - r.byLang[a]; }).map(function (l) { return (LANG[l] || l) + " " + r.byLang[l]; });
    var src = Object.keys(r.bySource || {}).map(function (k) { return r.bySource[k] + " from " + (SRC[k] || k); });
    el.textContent = "Fix library: " + n + (n === 1 ? " proven fix" : " proven fixes") + " (" + by.join(", ") + "). " + src.join(", ") + ". They come in by themselves, and Plan and Diagnose look in them.";
  }
  function paint() {
    libLine();
    var line = $("kline"), btn = $("kmerge"), all = $("kall"), box = $("kpairs"); if (!line || !btn || !box) return;
    var L = ML();
    if (!L) { line.textContent = "The learned-card library is not loaded."; btn.disabled = btn.hidden = true; if (all) all.hidden = true; box.innerHTML = ""; return; }
    var cards = [], pairs = [];
    try { cards = L.all(); pairs = L.duplicates(); } catch (e) { cards = []; pairs = []; }
    var mode = ""; try { mode = L.mode(); } catch (e) { }
    var ver = cards.filter(function (c) { return c.tier === "verified"; }).length, bad = cards.filter(function (c) { return c.failed; }).length;
    line.textContent = (mode === "" ? "Core's shared store is not reachable, so this shows only Core's own copy. " : "")
      + cards.length + (cards.length === 1 ? " learned card" : " learned cards") + " (" + ver + " checked by their app" + (bad ? ", " + bad + " marked failed" : "") + "). "
      + (pairs.length ? pairs.length + (pairs.length === 1 ? " pair looks alike." : " pairs look alike.") : "No pairs look alike.") + (note ? " " + note : "");
    /* 3.0.00: with nothing to merge the button is not shown (it looked tappable and did nothing); the line says why */
    btn.disabled = btn.hidden = !pairs.length; btn.textContent = opened && pairs.length ? "Hide" : "Merge";
    if (all) { all.hidden = !(opened && pairs.length > 1); all.textContent = "Merge all " + pairs.length; }
    if (!opened || !pairs.length) { box.innerHTML = ""; return; }
    var by = {}; cards.forEach(function (c) { by[c.id] = c; });
    box.innerHTML = pairs.slice(0, 50).map(function (p) {
      var a = by[p.a], b = by[p.b]; if (!a || !b) return "";
      var k = order(a, b);
      return '<div class="kp">' + cardHtml(k[0], "Stays") + cardHtml(k[1], "Joins it") + '<div class="row kbtns"><button class="btn" type="button" data-kjoin="' + esc(k[0].id + "|" + k[1].id) + '">Merge</button><button class="ghost" type="button" data-kkeep="' + esc(k[0].id + "|" + k[1].id) + '">Keep both</button></div></div>';
    }).join("") + (pairs.length > 50 ? '<p class="muted">The first 50 of ' + pairs.length + ' pairs. Merge or keep these, and the next ones come up.</p>' : "");
  }
  function join(a, b) { var L = ML(); var r = null; try { r = L.merge(a, b); } catch (e) { r = null; } return r; }
  D.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("#kmerge,#kall,[data-kjoin],[data-kkeep],#gear") : null; if (!t) return;
    if (t.id === "gear") { setTimeout(paint, 0); return; }
    var L = ML(); if (!L) return;
    if (t.id === "kmerge") { opened = !opened; note = ""; paint(); return; }
    if (t.id === "kall") {
      var pairs = []; try { pairs = L.duplicates(); } catch (er) { pairs = []; }
      var by = {}; L.all().forEach(function (c) { by[c.id] = c; });
      var n = 0, gone = {};
      pairs.forEach(function (p) { if (gone[p.a] || gone[p.b] || !by[p.a] || !by[p.b]) return; var k = order(by[p.a], by[p.b]); if (join(k[0].id, k[1].id)) { n++; gone[k[1].id] = 1; } });
      note = n ? "Merged " + n + (n === 1 ? " pair." : " pairs.") : "Nothing was merged.";
      paint(); return;
    }
    var ids = (t.getAttribute("data-kjoin") || t.getAttribute("data-kkeep") || "").split("|"); if (ids.length !== 2) return;
    if (t.hasAttribute("data-kjoin")) note = join(ids[0], ids[1]) ? "Merged: " + ids[1] + " joined " + ids[0] + "." : "That pair could not be merged (one card is gone).";
    else { var ok = false; try { ok = L.keepBoth(ids[0], ids[1]); } catch (er) { ok = false; } note = ok ? "Kept both: " + ids[0] + " and " + ids[1] + " will not be asked again." : "That pair is gone."; }
    paint();
  }, true);
  /* Core's daily notice was tapped: open Settings on the review */
  W.hubOpenAsked = function () {
    var w = ""; try { w = W.HubNative && HubNative.takeOpen ? String(HubNative.takeOpen() || "") : ""; } catch (e) { w = ""; }
    if (w !== "knowledge") return;
    opened = true; note = "";
    var p = $("prefs"); if (p && !p.classList.contains("on")) { var g = $("gear"); if (g) g.click(); }
    paint();
  };
  /* another app changed the cards while Settings is open */
  var prevData = W.__meridianData;
  W.__meridianData = function (ns) { if (ns === "learned.c") { var p = $("prefs"); if (p && p.classList.contains("on")) paint(); } if (typeof prevData === "function") try { prevData(ns); } catch (e) { } };
  try { if (W.MeridianData && MeridianData.watch) MeridianData.watch("learned.c"); } catch (e) { }
  setTimeout(function () { paint(); W.hubOpenAsked(); }, 0);
})();
