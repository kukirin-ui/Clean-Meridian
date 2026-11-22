/* MERIDIAN_ADAPTERS  meridian-adapters.js (3.0.00, shared): LoRA adapters on Chat's model server, for the other apps.
   Chat loads a base model with every adapter of that base (files <base>.<slot>.lora.gguf, --lora-init-without-apply, all
   at scale 0). Any app that sends a request to that server can name the adapter for its job:
     MeridianAdapters.lora(baseUrl, slot, get) -> Promise<[{id, scale}] | null>   null = the plain base (no adapter)
       baseUrl  the server's OpenAI base, e.g. http://127.0.0.1:8080/v1
       slot     one of MeridianAdapters.SLOTS
       get(url) -> Promise<{ ok, text }>   the app's own GET through Core (an empty body is a GET in Core's http job)
   The server's own list (GET /lora-adapters) gives the ids, so they are right whatever Chat loaded; it is asked once a
   minute per server. Any failure gives null: the request goes without "lora" and the base answers. */
(function (W) {
  "use strict";
  var SLOTS = {
    chat: "talks with the owner; Meridian's own voice and rules",
    fixer: "finds the cause and fixes only the broken part",
    worker: "does the task with commands, files and code, and checks the result",
    judge: "decides whether an answer or a fix is right",
    cards: "writes and repairs library cards"
  };
  var cache = {};   /* origin -> { t, list } */
  function origin(u) { var m = String(u || "").match(/^(https?:\/\/[^\/]+)/i); return m ? m[1] : ""; }
  function slotOf(path) { var m = String(path || "").match(/\.([a-z]+)\.lora\.gguf$/i); return m ? m[1].toLowerCase() : ""; }
  function list(baseUrl, get) {
    var o = origin(baseUrl);
    if (!o || !/^http:\/\/(127\.0\.0\.1|localhost)(:|$)/.test(o) || typeof get !== "function") return Promise.resolve([]);
    var c = cache[o];
    if (c && Date.now() - c.t < 60000) return Promise.resolve(c.list);
    return Promise.resolve().then(function () { return get(o + "/lora-adapters"); }).then(function (r) {
      var l = []; try { l = r && r.ok ? JSON.parse(r.text) : []; } catch (e) { l = []; }
      l = Array.isArray(l) ? l.filter(function (a) { return a && a.id != null && a.path; }) : [];
      cache[o] = { t: Date.now(), list: l };
      return l;
    }, function () { return []; });
  }
  function lora(baseUrl, slot, get) {
    if (!SLOTS[slot]) return Promise.resolve(null);
    return list(baseUrl, get).then(function (l) {
      var hit = l.filter(function (a) { return slotOf(a.path) === slot; })[0];
      if (!hit) return null;
      return l.map(function (a) { return { id: a.id, scale: a === hit ? 1 : 0 }; });
    });
  }
  W.MeridianAdapters = { SLOTS: SLOTS, lora: lora, slotOf: slotOf, forget: function () { cache = {}; } };
})(window);
