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
    ["nullcloud", "NullCloud · Librarian", "Learns how to read each site and how reliable each source is."]
  ];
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
      return '<div class="kc"><div class="row kbtns" style="justify-content:space-between"><b>' + esc(x[1]) + '</b>' + btn('data-helper="' + x[0] + '"', on) + '</div><small>' + esc(x[2]) + '</small></div>';
    }).join("");
    var lim = function (side, title, note) {
      var g = s[side] || {};
      return '<div class="kc"><div class="row kbtns" style="justify-content:space-between"><b>' + title + '</b>' + btn('data-guard="' + side + '"', !!g.on) + '</div><small>' + note + '</small>'
        + SENS.map(function (k) {
          return '<div class="row kbtns"><span style="min-width:64px">' + k[1] + '</span><button class="ghost" type="button" data-lim="' + side + '|' + k[0] + '|-1" aria-label="Lower ' + k[1] + '">−</button>'
            + '<b>' + esc(g[k[0]]) + ' °C</b><button class="ghost" type="button" data-lim="' + side + '|' + k[0] + '|1" aria-label="Raise ' + k[1] + '">+</button></div>';
        }).join("") + '</div>';
    };
    box.innerHTML = h
      + lim("heat", "Heat Guard", "A local model pauses when a reading reaches its limit.")
      + lim("safe", "Safeguard", "A paused model resumes when every reading is at or under these (at least 2 °C under Heat Guard).");
    var off = HELPERS.filter(function (x) { return s.helpers[x[0]] === false; }).map(function (x) { return x[1].split(" · ")[0]; });
    line.textContent = (off.length ? "Off: " + off.join(", ") + ". Their steps are skipped and every app says so." : "All five helpers are on.")
      + (s.at ? " Last changed " + new Date(s.at).toLocaleString() + "." : "");
  }

  D.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var h = t.closest("[data-helper]"), g = t.closest("[data-guard]"), l = t.closest("[data-lim]");
    if (h) { var c = {}; c[h.getAttribute("data-helper")] = h.getAttribute("aria-pressed") !== "true"; set({ helpers: c }); }
    else if (g) { var side = g.getAttribute("data-guard"), o = {}; o[side] = { on: g.getAttribute("aria-pressed") !== "true" }; set(o); }
    else if (l) {
      var p = l.getAttribute("data-lim").split("|"), s = get(); if (!s || !s[p[0]]) return;
      var ch = {}; ch[p[0]] = {}; ch[p[0]][p[1]] = Number(s[p[0]][p[1]]) + Number(p[2]); set(ch);
    }
    else if (t.closest("#gear")) setTimeout(paint, 0);
  });
})();
