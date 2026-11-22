/* 3.0.00: Settings > Helpers & heat limits on Core's own page (window.MeridianData = HubData.java, Core's Mind.suite).
   One switch per app's model-free helper, and the owner's Heat Guard / Safeguard limits that every app follows.
   The same settings are on prm.suite, so a change here reaches all five apps at once (Chat's Phone page shows the limits too). */
(function () {
  var D = document, W = window;
  var $ = function (id) { return D.getElementById(id); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function J(s) { try { return JSON.parse(String(s || "null")); } catch (e) { return null; } }
  function api() { return W.MeridianData && MeridianData.mind ? MeridianData : null; }
  var HELPERS = [
    ["core", "Core · Reasoner", "Explains failures without a model: the three likeliest causes and the check that tells them apart."],
    ["chat", "Chat · Concierge", "Routes each message and learns when an answer from knowledge is enough, so no model has to load."],
    ["parallel", "Parallel · Technician", "Fix templates, the debugger and the fix ladder; learns which steps pay for which failures."],
    ["gaming", "Gaming · Tuner", "Finds the least power that holds a game and reports heat and frame-time anomalies to the Reasoner."],
    ["nullcloud", "NullCloud · Librarian", "Learns how to read each site and how reliable each source is."],
    ["translator", "Core · Translator", "Croatian in, English to the models, Croatian back: a fixed glossary first, then Mozilla's offline translation (the engine of Firefox Translations) on this phone. Code, commands, paths and card ids are never translated."]
  ];
  /* 3.0.01: the Translator's language pack (window.MeridianData.lang on Core's page = HubData.lang) */
  function langStatus() { var A = api(); return A && A.lang ? J(A.lang("status", "{}")) : null; }
  var langTick = 0;
  function langRow(on) {
    var st = langStatus(); if (!st) return '<small>The Translator needs Core 3.0.01.</small>';
    var mb = function (n) { return Math.round((n || 0) / 1048576) + " MB"; };
    /* while the pack downloads the row counts up by itself */
    if (st.pack === "downloading" && !langTick) langTick = setTimeout(function () { langTick = 0; paint(); }, 1500);
    var p = st.pack, txt = p === "ready" ? "Croatian pack: on this phone." : p === "downloading" ? "Croatian pack: downloading, " + mb(st.done) + " of " + mb(st.total) + "…"
      : p === "failed" ? "Croatian pack: the download failed" + (st.why ? " (" + st.why + ")" : "") + "." : "Croatian pack: not downloaded yet (" + mb(st.total) + ", once, from Mozilla's models on GitHub).";
    return '<small>' + esc(txt + " Glossary: " + st.glossary + " fixed phrases.") + '</small>'
      + (on && p !== "ready" && p !== "downloading" ? '<div class="row kbtns"><button class="ghost" type="button" data-langprep="1">Download the Croatian pack</button></div>' : "");
  }
  var SENS = [["batt", "Battery"], ["cpu", "CPU"], ["gpu", "GPU"], ["ap", "AP"]];

  function get() { var A = api(); return A ? J(A.mind("suite", "{}")) : null; }
  function set(change) {
    var A = api(), r = A ? J(A.mind("suite", JSON.stringify({ set: change }))) : null;
    if (r && r.ok === false && W.toast) toast(r.why || "Not changed");
    paint();
  }
  function btn(attr, on) { return '<button class="ghost" type="button" ' + attr + ' aria-pressed="' + (on ? "true" : "false") + '">' + (on ? "On" : "Off") + '</button>'; }

  function paint() {
    var box = $("helperbox"), line = $("helperline"); if (!box || !line) return;
    var s = get();
    if (!s || !s.ok) { box.innerHTML = ""; line.textContent = "The helper switches need Core's Mind (3.0.00)."; return; }
    var h = HELPERS.map(function (x) {
      var on = s.helpers[x[0]] !== false;
      return '<div class="kc"><div class="row kbtns" style="justify-content:space-between"><b>' + esc(x[1]) + '</b>' + btn('data-helper="' + x[0] + '"', on) + '</div><small>' + esc(x[2]) + '</small>' + (x[0] === "translator" ? langRow(on) : "") + '</div>';
    }).join("");
    var lim = function (side, title, note) {
      var g = s[side] || {};
      return '<div class="kc"><div class="row kbtns" style="justify-content:space-between"><b>' + title + '</b>' + btn('data-guard="' + side + '"', !!g.on) + '</div><small>' + note + '</small>'
        + SENS.map(function (k) {
          return '<div class="row kbtns"><span style="min-width:64px">' + k[1] + '</span><button class="ghost" type="button" data-lim="' + side + '|' + k[0] + '|-1" aria-label="Lower ' + k[1] + '">−</button>'
            + '<b>' + esc(g[k[0]]) + ' °C</b><button class="ghost" type="button" data-lim="' + side + '|' + k[0] + '|1" aria-label="Raise ' + k[1] + '">+</button></div>';
        }).join("") + '</div>';
    };
    var n = s.net || {}, hardNow = !!(W.HubNative && HubNative.hardOfflineOn && HubNative.hardOfflineOn());
    var net = '<div class="kc"><b>Internet</b><small>Each app also has its own switch in its Settings › Internet; an app goes online only when its own switch and this one are on. The local models always work.</small>'
      + '<div class="row kbtns" style="justify-content:space-between"><span>Whole family</span>' + btn('data-net="master"', n.master !== false) + '</div>'
      + '<div class="row kbtns" style="justify-content:space-between"><span>Core</span>' + btn('data-net="core"', n.core !== false) + '</div>'
      + '<div class="row kbtns" style="justify-content:space-between"><span>Hard offline</span>' + btn('data-hard', hardNow) + '</div>'
      + '<small>Hard offline is Android\'s own VPN with no server: every internet packet of the Meridian apps and Termux is dropped, whatever asks. The phone\'s local network and the local models keep working. Android allows one VPN at a time.</small>'
      + '<div class="row kbtns"><button class="ghost" type="button" id="netcheck">Check the connection</button></div><small id="netres"></small></div>';
    box.innerHTML = h + net
      + lim("heat", "Heat Guard", "A local model pauses when a reading reaches its limit.")
      + lim("safe", "Safeguard", "A paused model resumes when every reading is at or under these (at least 2 °C under Heat Guard).");
    var off = HELPERS.filter(function (x) { return s.helpers[x[0]] === false; }).map(function (x) { return x[1]; });
    line.textContent = (off.length ? "Off: " + off.join(", ") + ". Their steps are skipped and every app says so." : "All " + HELPERS.length + " helpers are on.")
      + (s.at ? " Last changed " + new Date(s.at).toLocaleString() + "." : "");
  }

  /* Android's answer to the VPN dialog */
  W.coreOffline = function (ok) { var l = $("helperline"); if (l && !ok) l.textContent = "Hard offline was not started: Android's VPN was not allowed."; setTimeout(paint, 600); };

  D.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var h = t.closest("[data-helper]"), g = t.closest("[data-guard]"), l = t.closest("[data-lim]");
    if (h) { var c = {}; c[h.getAttribute("data-helper")] = h.getAttribute("aria-pressed") !== "true"; set({ helpers: c }); }
    else if (t.closest("[data-langprep]")) {
      var A = api(), r = A && A.lang ? J(A.lang("prepare", "{}")) : null;
      if (r && r.ok === false && W.toast) toast(r.why || "Not started");
      paint(); setTimeout(paint, 4000);
    }
    else if (g) { var side = g.getAttribute("data-guard"), o = {}; o[side] = { on: g.getAttribute("aria-pressed") !== "true" }; set(o); }
    else if (l) {
      var p = l.getAttribute("data-lim").split("|"), s = get(); if (!s || !s[p[0]]) return;
      var ch = {}; ch[p[0]] = {}; ch[p[0]][p[1]] = Number(s[p[0]][p[1]]) + Number(p[2]); set(ch);
    }
    else if (t.closest("[data-net]")) { var nb = t.closest("[data-net]"), nc = {}; nc[nb.getAttribute("data-net")] = nb.getAttribute("aria-pressed") !== "true"; set({ net: nc }); }
    else if (t.closest("[data-hard]")) {
      var want = t.closest("[data-hard]").getAttribute("aria-pressed") !== "true";
      var r = W.HubNative && HubNative.hardOffline ? J(HubNative.hardOffline(want)) : null;
      if (r && r.ask) $("helperline").textContent = "Android asks you once whether Meridian may run its offline VPN.";
      setTimeout(paint, 600);
    }
    else if (t.closest("#netcheck")) {
      var out = $("netres"); if (out) out.textContent = "Checking…";
      setTimeout(function () {
        var p = W.MeridianNetProbe ? W.MeridianNetProbe() : null; if (!out || !p) return;
        out.textContent = p.reached === true ? "The phone reaches the internet (" + p.ms + " ms)." : p.reached === false ? "Offline: nothing reached the internet (" + (p.why || "blocked") + ")." : (p.why || "");
      }, 30);
    }
    else if (t.closest("#gear")) setTimeout(paint, 0);
  });
})();
