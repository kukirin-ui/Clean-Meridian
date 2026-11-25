/* Meridian Chat: optional local semantic card search. Keyword search remains the fallback. */
(function (W) {
  "use strict";
  var KEY = "meridian-search-embeddings-enabled-v1", enabled = true, state = { ready: false, index: false, embedding: false, dim: 0, count: 0, pack: "", reason: "" };
  try { var saved = W.localStorage.getItem(KEY); if (saved !== null) enabled = saved === "1"; } catch (e) {}
  function setEnabled(v) { enabled = !!v; try { W.localStorage.setItem(KEY, enabled ? "1" : "0"); } catch (e) {} apply(); return enabled; }
  function apply() {
    var K = W.MeridianKnowledge;
    if (!K || !K.setRemoteVectorSearch) return;
    if (!enabled || !state.ready) { K.setRemoteVectorSearch(null); return; }
    K.setRemoteVectorSearch(function (query, opt) {
      var signal = opt && opt.signal;
      return W.fetch("http://127.0.0.1:8086/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: String(query || "").slice(0, 2000), limit: 10 }), signal: signal })
        .then(function (r) { if (!r.ok) throw new Error("semantic search HTTP " + r.status); return r.json(); })
        .then(function (d) { return Array.isArray(d.results) ? d.results : []; });
    });
  }
  function refresh() {
    return W.fetch("http://127.0.0.1:8086/health", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("search proxy offline"); return r.json(); })
      .then(function (d) { state.ready = !!d.ready; state.index = !!d.index; state.embedding = !!d.embedding; state.dim = Number(d.dim) || 0; state.count = Number(d.count) || 0; state.pack = d.pack || ""; state.reason = state.ready ? "Ready" : !state.index ? "Index missing" : !state.embedding ? "Embedding server offline" : "Not ready"; apply(); return state; })
      .catch(function () { state.ready = false; state.index = false; state.embedding = false; state.reason = "Search services offline"; apply(); return state; });
  }
  W.MeridianEmbeddingSearch = { enabled: function () { return enabled; }, setEnabled: setEnabled, state: function () { return Object.assign({}, state); }, refresh: refresh, apply: apply };
  if (W.MeridianKnowledge) { apply(); refresh(); }
  else W.addEventListener("load", function () { apply(); refresh(); });
  W.setInterval(function () { if (enabled) refresh(); }, 30000);
})(window);
