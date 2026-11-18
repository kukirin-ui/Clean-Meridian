/* Meridian 2.6.35 — structural retrieval + mining + Ochiai + top-3 */
"use strict";
(function (W) {
  function abstract(t) {
    return String(t || "").replace(/[A-Za-z_][A-Za-z0-9_]*/g, "<VAR>").replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "<STR>").replace(/-?\d+(?:\.\d+)?/g, "<NUM>").replace(/\s+/g, " ").trim();
  }
  function similarity(a, b) {
    var sa = abstract(a), sb = abstract(b);
    if (sa === sb) return 1;
    var ta = sa.split(" "), m = 0;
    ta.forEach(function (t) { if (sb.indexOf(t) >= 0) m++; });
    return ta.length ? +(m / ta.length).toFixed(3) : 0;
  }
  function mineTemplates(cards) {
    var g = {};
    (cards || []).forEach(function (c) {
      if (!c || !c.proven || c.wrong == null) return;
      var k = abstract(c.wrong) + "=>" + abstract(c.fixed || "");
      (g[k] = g[k] || []).push(c);
    });
    return Object.keys(g).filter(function (k) { return g[k].length >= 2; }).map(function (k) {
      return { template: k, covered: g[k].map(function (c) { return c.id; }), confidence: 0.75 };
    });
  }
  function ochiai(f, p, tf) { return tf && f ? +(f / Math.sqrt(tf * (f + (p || 0)))).toFixed(4) : 0; }
  function rankCards(q, cards) {
    return (cards || []).map(function (c) { return { card: c, score: similarity(q, (c.wrong || "") + " " + (c.fixed || "")) }; }).sort(function (a, b) { return b.score - a.score; });
  }
  function topSimilar(q, cards, n) { return rankCards(q, cards).slice(0, n || 3); }
  var API = { abstract: abstract, similarity: similarity, mineTemplates: mineTemplates, ochiai: ochiai, rankCards: rankCards, topSimilar: topSimilar };
  W.MeridianStruct = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
