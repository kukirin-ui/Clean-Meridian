/* Meridian's setup on Core's page (3.0.00). Core sets up everything the suite needs by itself (MeridianSetup): Aurora,
   the translator, Termux's part with the 0.6B embedding model. Until it is done, a card over Core's page shows what is
   happening and why, with one button when something needs you (download on mobile data, install Termux, the one line in
   Termux). Then the one question about presets (Qwen3.5-4B with Meridian's 14 adapters); No is never asked again.
   Settings › Meridian setup and › Presets show the same, and keep a Download for every preset not on the phone. */
(function () {
  "use strict";
  var W = window, D = document, last = null, card = null, hidden = false;
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function call(op, args) { try { return JSON.parse(W.HubNative && HubNative.setup ? HubNative.setup(op, JSON.stringify(args || {})) : "null"); } catch (e) { return null; } }
  var NEEDS = {
    mobile: ["You are on mobile data. Core waits for Wi-Fi, or downloads now if you tap.", "Download now", "go-mobile"],
    termux: ["Install Termux from F-Droid (Android asks you to confirm the install). Then come back: Core goes on by itself.", "Get Termux", "get-termux"],
    termuxapi: ["Install Termux:API from F-Droid too (phone features for Meridian).", "Get Termux:API", "get-termux-api"],
    connect: ["Allow Core to run Termux commands: one tap copies the line, Termux opens, paste it and press Enter. Only Termux can allow this.", "Connect Termux", "connect"]
  };
  function pct(p) { return p == null ? "" : " " + Math.round(p * 100) + "%"; }
  function overall(s) { var st = (s.steps || []).filter(function (x) { return x.state !== "optional"; }), n = st.length || 1, d = 0; st.forEach(function (x) { d += x.state === "done" ? 1 : x.state === "running" && x.progress != null ? x.progress : 0; }); return d / n; }
  function done(s) { return (s.steps || []).length && (s.steps || []).every(function (x) { return x.state === "done" || x.state === "optional"; }); }   /* an optional part not added is not missing */
  function stepsHtml(s) {
    return (s.steps || []).map(function (x) {
      var n = x.state === "needs" ? NEEDS[x.detail] : null;
      var what = x.state === "done" ? "Done" : x.state === "running" ? (x.detail ? esc(x.detail) : "Working") + pct(x.progress) : x.state === "failed" ? "Stopped: " + esc(x.detail || "") : x.state === "optional" ? "Not added (optional)" : n ? n[0] : x.state === "needs" ? esc(x.detail) : "Waiting";
      return '<div class="su-step su-' + x.state + '"><b>' + esc(x.title) + '</b><small>' + esc(x.why) + '</small><span>' + what + '</span>'
        + (n ? '<button type="button" class="btn" data-su="' + n[2] + '">' + n[1] + '</button>' : x.state === "failed" ? '<button type="button" class="btn" data-su="go">Try again</button>' : x.state === "optional" ? '<button type="button" class="ghost" data-su="add-' + esc(x.id) + '">Add it</button>' : "") + '</div>';
    }).join("");
  }
  function presetsHtml(s, ask) {
    return (s.presets || []).map(function (p) {
      var run = s.presetRun && s.presetRun.id === p.id ? s.presetRun : null;
      var btn = p.installed ? '<span class="su-ok">On the phone</span>' : run || p.busy ? '<span>' + esc((run && run.detail) || "Downloading") + pct(run && run.progress) + '</span>'
        : !p.available ? '<span class="muted">Coming: its files are being published</span>'
        : ask ? '<button type="button" class="btn" data-su-yes="' + esc(p.id) + '">Download (' + p.gb + ' GB)</button><button type="button" class="ghost" data-su-no="' + esc(p.id) + '">Not now</button>'
        : '<button type="button" class="btn" data-su-dl="' + esc(p.id) + '">Download (' + p.gb + ' GB)</button>';
      return '<div class="su-step"><b>' + esc(p.title) + '</b><small>' + esc(p.about) + '</small>' + btn + '</div>';
    }).join("") || '<p class="muted">No presets.</p>';
  }
  function question(s) { return (s.presets || []).filter(function (p) { return !p.installed && !p.asked && p.available && !p.busy; })[0]; }
  function paint(s) {
    last = s;
    var box = D.getElementById("setupbox"); if (box) box.innerHTML = done(s) ? '<p class="muted">Everything Meridian needs is on the phone.</p>' + stepsHtml(s) : stepsHtml(s);
    var pb = D.getElementById("presetbox"); if (pb) pb.innerHTML = presetsHtml(s, false) + (s.presetError ? '<p class="muted">Stopped: ' + esc(s.presetError) + ' (Download goes on where it stopped)</p>' : "");
    var q = done(s) ? question(s) : null;
    /* 3.0.10: the card is for the first setup and for what needs you. Core looks at Termux again on every start; that
       check is not news, so once setup was done the card stays away unless a step needs you or stopped. Hide is
       remembered until something new needs you. */
    var ls = W.localStorage, need = (s.steps || []).filter(function (x) { return x.state === "needs" || x.state === "failed"; }).map(function (x) { return x.id + ":" + x.state + ":" + (x.detail || ""); }).join("|");
    try { if (done(s)) ls.setItem("meridian-setup-done", "1"); } catch (e) { }
    var ever = false, hid = ""; try { ever = ls.getItem("meridian-setup-done") === "1"; hid = ls.getItem("meridian-setup-hidden") || ""; } catch (e) { }
    if (hidden) { try { ls.setItem("meridian-setup-hidden", need || "progress"); } catch (e) { } }
    var show = q || (need ? need !== hid : !ever && hid !== "progress");
    if ((done(s) && !q) || hidden || !show) { if (card) { card.remove(); card = null; } return; }
    if (!card) { card = D.createElement("div"); card.id = "setupcard"; card.setAttribute("role", "status"); D.body.appendChild(card); }
    card.innerHTML = q
      ? '<div class="su-top"><b>One question</b><button type="button" class="ghost" data-su-hide="1">Later</button></div><p>' + esc(q.title) + '?</p><p class="muted">' + esc(q.about) + ' Optional: about ' + q.gb + ' GB. You can download it any time in Settings › Presets.</p>'
        + '<div class="su-row"><button type="button" class="btn" data-su-yes="' + esc(q.id) + '">Yes, download it</button><button type="button" class="ghost" data-su-no="' + esc(q.id) + '">No</button></div>'
      : '<div class="su-top"><b>Setting up Meridian · ' + Math.round(overall(s) * 100) + '%</b><button type="button" class="ghost" data-su-hide="1">Hide</button></div><div class="su-bar"><i style="width:' + Math.round(overall(s) * 100) + '%"></i></div>' + stepsHtml(s);
  }
  function tick() { var s = call("state"); if (s) paint(s); }
  D.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("button"); if (!t) return;
    var a = function (n) { return t.getAttribute(n); };
    if (a("data-su-hide")) { hidden = true; return paint(last || {}); }
    if (a("data-su") === "go-mobile") return paint(call("go", { mobile: true }) || last);
    if (a("data-su") === "go") return paint(call("go", {}) || last);
    if (a("data-su") === "add-translator") return paint(call("translator", {}) || last);
    if (a("data-su") === "get-termux" || a("data-su") === "get-termux-api") { try { HubNative.launch(a("data-su")); } catch (x) { } return; }
    if (a("data-su") === "connect") { var b = D.getElementById("txconnect"); if (b) b.click(); return; }
    if (a("data-su-yes")) return paint(call("answer", { preset: a("data-su-yes"), yes: true }) || last);
    if (a("data-su-no")) return paint(call("answer", { preset: a("data-su-no"), yes: false }) || last);
    if (a("data-su-dl")) return paint(call("preset", { id: a("data-su-dl") }) || last);
  });
  /* back from Termux or F-Droid: go on at once */
  D.addEventListener("visibilitychange", function () { if (!D.hidden) { call("go", {}); setTimeout(tick, 300); } });
  var css = D.createElement("style");
  css.textContent = "#setupcard{position:fixed;left:12px;right:12px;bottom:max(14px,env(safe-area-inset-bottom));z-index:60;max-height:62vh;overflow:auto;padding:14px 16px;border-radius:20px;background:rgba(10,14,24,.94);border:1px solid rgba(255,255,255,.12);color:#eef2f7;font:14px/1.45 system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.45)}"
    + "#setupcard p{margin:6px 0}.su-top{display:flex;justify-content:space-between;align-items:center}.su-bar{height:6px;border-radius:4px;background:rgba(255,255,255,.08);margin:10px 0;overflow:hidden}.su-bar i{display:block;height:100%;background:linear-gradient(90deg,#5ab8ff,#c77dff);transition:width .6s}"
    + ".su-step{display:grid;gap:3px;padding:9px 0;border-top:1px solid rgba(255,255,255,.07)}.su-step small{opacity:.6;font-size:12.5px}.su-step span{font-size:13px;opacity:.85}.su-step .btn,.su-step .ghost{justify-self:start;margin-top:4px}.su-done span{color:#7ff0c0}.su-failed span{color:#ff9a9a}.su-ok{color:#7ff0c0}.su-row{display:flex;gap:8px;margin-top:8px}";
  D.head.appendChild(css);
  /* 3.0.32 read every 1.5 s while setup works, a preset comes down or Settings shows it; once everything is on the phone, every 30 s */
  var lastTick = 0;
  tick(); setInterval(function () {
    if (D.hidden) return;
    var pr = D.getElementById("prefs"), busy = last && (last.run || (last.presets || []).some(function (x) { return x && x.busy; })),
      quiet = last && done(last) && !card && !busy && !(pr && pr.classList.contains("on"));
    if (quiet && Date.now() - lastTick < 30000) return;
    lastTick = Date.now(); tick();
  }, 1500);
  W.MeridianSetupUI = { state: function () { return last; }, show: function () { hidden = false; tick(); } };
})();
