/* Meridian 2.6.34 — model-free structural retrieval, verified mining, Ochiai SBFL.
   Deterministic. Zero model. Used by fixer for template choice, mining candidates, seat context. */
"use strict";
(function (W) {
  function abstract(t) {
    return String(t || "")
      .replace(/[A-Za-z_][A-Za-z0-9_]*/g, "<VAR>")
      .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`/g, "<STR>")
      .replace(/-?\d+(?:\.\d+)?/g, "<NUM>")
      .replace(/(?:\/|~\/)[^\s]+/g, "<PATH>")
      .replace(/\s+/g, " ").trim();
  }
  function toks(s) { return abstract(s).split(/\s+/).filter(Boolean); }
  function tfidf(ts) {
    var tf = {}, n = ts.length || 1, v = {};
    ts.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
    Object.keys(tf).forEach(function (t) { v[t] = (tf[t] / n) * 1.693; });
    return v;
  }
  function cos(a, b) {
    var d = 0, na = 0, nb = 0;
    Object.keys(a).forEach(function (k) { d += (a[k]||0)*(b[k]||0); na += a[k]*a[k]; });
    Object.keys(b).forEach(function (k) { nb += b[k]*b[k]; });
    return na && nb ? d / Math.sqrt(na * nb) : 0;
  }
  function bm25(q, d) {
    var k1 = 1.2, b = 0.75, sc = 0, qt = toks(q), dt = toks(d), dl = dt.length || 1, tf = {};
    dt.forEach(function (t) { tf[t] = (tf[t]||0)+1; });
    qt.forEach(function (term) {
      var f = tf[term] || 0;
      sc += 0.405 * (f * (k1 + 1)) / (f + k1 * (1 - b + b * dl / 12));
    });
    return sc;
  }
  function similarity(a, b) {
    var sa = abstract(a), sb = abstract(b);
    var shape = sa === sb ? 1 : 0;
    var c = cos(tfidf(toks(a)), tfidf(toks(b)));
    var bm = Math.min(1, bm25(a, b) / 3);
    return +(0.5 * shape + 0.3 * c + 0.2 * bm).toFixed(4);
  }
  function mineTemplates(cards) {
    var g = {};
    (cards || []).forEach(function (c) {
      if (!c || c.wrong == null || c.fixed == null || c.proven !== true) return;
      var k = abstract(c.wrong) + "=>" + abstract(c.fixed);
      (g[k] = g[k] || []).push(c);
    });
    var out = [];
    Object.keys(g).forEach(function (k) {
      if (g[k].length >= 2) {
        out.push({
          id: "tmpl-" + k.slice(0, 32).replace(/[^a-zA-Z0-9]/g, ""),
          template: k,
          covered: g[k].map(function (c) { return c.id; }),
          confidence: Math.min(0.95, 0.55 + 0.08 * g[k].length),
          kind: "mined"
        });
      }
    });
    return out;
  }
  function ochiai(lineFailed, linePassed, totalFailed) {
    if (!totalFailed || !lineFailed) return 0;
    return +(lineFailed / Math.sqrt(totalFailed * (lineFailed + (linePassed || 0)))).toFixed(4);
  }
  function rankCards(query, cards) {
    return (cards || []).map(function (c) {
      var text = (c.wrong || "") + "\n" + (c.fixed || "") + "\n" + (c.error || "");
      return { card: c, score: similarity(query, text) };
    }).filter(function (x) { return x.score > 0.15; }).sort(function (a, b) { return b.score - a.score; });
  }
  function topSimilar(query, cards, n) {
    return rankCards(query, cards).slice(0, n || 3);
  }
  var API = {
    abstract: abstract,
    similarity: similarity,
    mineTemplates: mineTemplates,
    ochiai: ochiai,
    rankCards: rankCards,
    topSimilar: topSimilar
  };
  W.MeridianStruct = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
