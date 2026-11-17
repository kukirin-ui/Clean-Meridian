/* Test stand-in for Core's port methods (FamilyDataProvider "pub", "send", "log", "take"), added to whatever MeridianData
   stand-in a test already has. Rows go through that stand-in's own get/put/list/clear, as Core keeps them: namespace
   "port.<name>", value {seq, at, from, data}; "from" is the page's app, as Android tells Core. Owner rules as Core's
   (tests/portparity.js proves the apps check the same). Add it as an init script after the test's own MeridianData.
   Helpers for tests: window.__portRows(name) -> [{seq, from, data}], window.__portPut(name, data, from) writes as another app. */
(function () {
  function install() {
    var D = window.MeridianData; if (!D || D.__ports) return;
    var me = function () { return String(window.MERIDIAN_APP || ""); };
    var port = function (n) { return window.MeridianBus && (MeridianBus.ports().ports || {})[n]; };
    var seqs = {};
    function rows(ns) { var o = {}; try { o = JSON.parse(D.list(ns) || "{}"); } catch (e) { o = {}; } return o; }
    function write(op, name, json, key, from) {
      var ns = "port." + name, p = port(name);
      if (!p) return JSON.stringify({ ok: false, why: "undeclared port " + name });
      from = from || me();
      if ((op === "pub" || op === "take") && p.owner !== from) return JSON.stringify({ ok: false, why: from + " does not own " + name });
      if (op === "take") {
        var keep = rows(ns); if (key) delete keep[key]; else keep = {};
        D.clear(ns); Object.keys(keep).forEach(function (k) { D.put(ns, k, keep[k]); });
        return JSON.stringify({ ok: true });
      }
      var seq = (seqs[name] = (seqs[name] || 0) + 1);
      var env = '{"seq":' + seq + ',"at":' + Date.now() + ',"from":"' + from + '","data":' + json + "}";
      D.put(ns, op === "pub" ? "v" : String(seq).padStart(12, "0"), env);
      return JSON.stringify({ ok: true, seq: seq });
    }
    var add = {
      __ports: true,
      pub: function (n, j) { return write("pub", n, j); }, send: function (n, j) { return write("send", n, j); },
      log: function (n, j) { return write("log", n, j); }, take: function (n, k) { return write("take", n, null, k); }
    };
    try { Object.keys(add).forEach(function (k) { D[k] = add[k]; }); }
    catch (e) { var base = D; window.MeridianData = new Proxy(base, { get: function (t, k) { return k in add ? add[k] : t[k]; } }); }
    window.__portRows = function (name) {
      var o = rows("port." + name);
      return Object.keys(o).sort().map(function (k) { try { return JSON.parse(o[k]); } catch (e) { return null; } }).filter(Boolean);
    };
    window.__portPut = function (name, data, from) { return JSON.parse(write(port(name) && port(name).type === "cmd" ? "send" : "pub", name, JSON.stringify(data), null, from)); };
  }
  install();
  /* a test may set window.MeridianData after this script: add the methods when the page starts */
  document.addEventListener("readystatechange", install);
  window.addEventListener("DOMContentLoaded", install);
})();
