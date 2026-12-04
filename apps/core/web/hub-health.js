/* 3.0.00: Settings > Health on Core's page (window.MeridianData.maint = HubData.java > core.mind.Maintenance).
   One line at the top (all good, or how many things need you), the mode (Read: Core only shows; Read-write: Core also
   repairs the safe ones by itself, at most 3 tries a day each, never while autonomy is suspended), and one row per problem:
   what happened, why it matters, Repair (what it does is written under it) and Leave it (hidden for a day).
   A problem only you can fix says where to tap instead of Repair. */
(function () {
  var D = document, W = window, timer = 0;
  /* 3.0.15: the repairs you tapped (id -> {at, title}) until their outcome is shown; Repair always shows that it runs,
     what step it is on, and then PASS, FAIL or UNRESOLVED with the reason, also when the problem left the list */
  var asked = {}, results = [];
  var WORD = { PASS: "worked", FAIL: "did not help", UNRESOLVED: "not sure yet", BLOCKED: "not allowed now", INFRASTRUCTURE_ERROR: "could not run", CANCELLED: "cancelled" };
  function outcome(l) { return l.outcome || (l.ok ? "PASS" : "FAIL"); }
  var $ = function (id) { return D.getElementById(id); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function J(s) { try { return JSON.parse(String(s || "null")); } catch (e) { return null; } }
  function api() { return W.MeridianData && MeridianData.maint ? MeridianData : null; }
  function ago(t) { var s = Math.max(0, (Date.now() - t) / 1000); return s < 90 ? "just now" : s < 5400 ? Math.round(s / 60) + " min ago" : Math.round(s / 3600) + " h ago"; }

  /* one card per problem: a coloured edge (red: needs you, amber: worth a look), what happened, why, the last repair,
     then the action row: Repair on the left, Leave it on the right */
  function row(x) {
    var lvl = x.level >= 2 ? "need" : "look";
    var oc = x.last ? outcome(x.last) : "";
    var last = x.last && !x.busy ? '<p class="hl-last ' + (oc === "PASS" ? "ok" : oc === "UNRESOLVED" ? "un" : "no") + '">' + (oc === "PASS" ? "✓ " : oc === "UNRESOLVED" ? "? " : "✕ ") + 'Last repair ' + esc(ago(x.last.at)) + (x.last.by === "core" ? " by Core" : " by you") + ': ' + esc(oc + " · " + (WORD[oc] || oc)) + (x.last.note ? ' · ' + esc(x.last.note) : '') + '</p>' : "";
    var busy = x.busy || (asked[x.id] && !asked[x.id].seen ? { since: asked[x.id].at, step: "starting" } : null);
    var prog = busy ? '<p class="hl-busy"><i></i>Repairing' + (busy.by === "core" ? " (Core)" : "") + ' · ' + esc(busy.step || "starting") + ' · ' + Math.max(0, Math.round((Date.now() - busy.since) / 1000)) + ' s</p>' : "";
    var act = x.fix
      ? '<p class="hl-fix"><b>Repair</b> ' + esc(x.fix) + (x.autoNow ? " · Core does it by itself" : x.auto && x.triesToday >= 3 ? " · Core tried 3 times today; now it waits for you" : "") + '</p>'
        + '<div class="hl-acts"><button class="btn" type="button" data-mrepair="' + esc(x.id) + '"' + (busy ? " disabled" : "") + '>' + (busy ? "Repairing…" : x.id === "crash" ? "Mark as seen" : "Repair") + '</button><button class="ghost" type="button" data-mleave="' + esc(x.id) + '">Leave it</button></div>'
      : '<p class="hl-fix"><b>Only you</b> ' + esc(x.where || "") + '</p><div class="hl-acts"><span></span><button class="ghost" type="button" data-mleave="' + esc(x.id) + '">Leave it</button></div>';
    return '<div class="hl-card ' + lvl + '"><b class="hl-t">' + esc(x.title) + '</b><p class="hl-why">' + esc(x.why) + '</p>' + last + prog + act + '</div>';
  }
  var css = D.createElement("style");
  css.textContent = "#mline{display:inline-block;margin:6px 0 10px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);font-weight:600}"
    + "#mline.need{color:#ff8fa3;border-color:rgba(255,77,109,.45);background:rgba(255,77,109,.1)}#mline.look{color:#ffd27a;border-color:rgba(232,169,42,.45);background:rgba(232,169,42,.1)}#mline.good{color:#7ff0c0;border-color:rgba(61,220,151,.4);background:rgba(61,220,151,.08)}"
    + "#mbox{display:grid;gap:12px;margin-top:12px}"
    + ".hl-card{position:relative;padding:14px 14px 12px 16px;border-radius:18px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.025));border:1px solid rgba(255,255,255,.1);overflow:hidden}"
    + ".hl-card:before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px}.hl-card.need:before{background:#ff4d6d}.hl-card.look:before{background:#e8a92a}"
    + ".hl-t{display:block;font-size:15px;line-height:1.3;margin-bottom:4px}.hl-card p{margin:4px 0;font-size:13px;line-height:1.45}.hl-why{opacity:.72}"
    + ".hl-last{font-size:12.5px!important}.hl-last.ok{color:#7ff0c0}.hl-last.no{color:#ff9aa9}.hl-fix b{font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.6;margin-right:6px}"
    + ".hl-acts{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px}.hl-acts .btn,.hl-acts .ghost{min-height:38px!important;padding:0 16px}"
    + ".hl-left{margin-top:4px;font-size:12.5px;opacity:.6}"
    + ".hl-last.un{color:#ffd27a}.hl-busy{display:flex;align-items:center;gap:8px;color:#9fd8ff}.hl-busy i{width:12px;height:12px;border-radius:50%;border:2px solid rgba(159,216,255,.35);border-top-color:#9fd8ff;animation:hlspin .8s linear infinite;flex:none}"
    + "@keyframes hlspin{to{transform:rotate(360deg)}}"
    + ".hl-res{padding:10px 14px;border-radius:14px;font-size:13px;line-height:1.45;border:1px solid rgba(255,255,255,.12)}.hl-res.PASS{background:rgba(61,220,151,.1);color:#7ff0c0}.hl-res.FAIL,.hl-res.INFRASTRUCTURE_ERROR,.hl-res.BLOCKED{background:rgba(255,77,109,.1);color:#ff9aa9}.hl-res.UNRESOLVED{background:rgba(232,169,42,.1);color:#ffd27a}.hl-res.RUN{background:rgba(159,216,255,.08)}.hl-res.RUN p{margin:0}";
  D.head.appendChild(css);

  function paint() {
    var A = api(), line = $("mline"), box = $("mbox"); if (!line || !box) return;
    if (!A) { line.textContent = "Health is only inside the Android app."; return; }
    var s = J(A.maint("state", "{}")) || {};
    if (!s.ok) { line.textContent = "Health could not be read" + (s.why ? ": " + s.why : "."); return; }
    /* 3.0.32 what the repairs really did (the Trust Ledger, 30 days) and the parts that are switched off or dormant */
    var r = s.repairs, score = "";
    if (r && r.rate != null) score = " Repairs in 30 days: " + r.worked + " worked, " + r.failed + " did not" + (r.open ? ", " + r.open + " not known yet" : "") + " (" + r.rate + "%).";
    line.textContent = s.summary + (s.suspended ? " Autonomy is suspended, so Core repairs nothing by itself." : "") + score;
    line.className = s.needYou ? "need" : s.worthALook ? "look" : "good";
    D.querySelectorAll("#mmode button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === s.mode ? "true" : "false"); b.classList.toggle("on", b.getAttribute("data-v") === s.mode); });
    /* a repair you tapped ends: its outcome on top (the row itself may be gone when it worked) */
    Object.keys(asked).forEach(function (id) {
      var a = asked[id], busyNow = s.busy && s.busy[id], l = s.last && s.last[id];
      if (busyNow) { a.seen = true; return; }
      if (l && l.at >= a.at - 1000) { results.unshift({ id: id, title: a.title, oc: outcome(l), note: l.note || "" }); delete asked[id]; return; }
      if (Date.now() - a.at > 8000 && !a.seen) { results.unshift({ id: id, title: a.title, oc: "INFRASTRUCTURE_ERROR", note: "Core did not start the repair; close Core's page and open it again" }); delete asked[id]; }
    });
    results = results.slice(0, 3);
    var h = results.map(function (r) { return '<div class="hl-res ' + esc(r.oc) + '" data-mres="' + esc(r.id) + '"><b>' + esc(r.oc) + '</b> · ' + esc(r.title) + ' — ' + esc(WORD[r.oc] || r.oc) + (r.note ? ': ' + esc(r.note) : '') + '</div>'; }).join("");
    /* still running, but its row is gone (the next look no longer sees the problem): the progress stays on top */
    Object.keys(asked).forEach(function (id) {
      if ((s.items || []).some(function (x) { return x.id === id; })) return;
      var b = (s.busy && s.busy[id]) || { since: asked[id].at, step: "starting" };
      h += '<div class="hl-res RUN"><p class="hl-busy"><i></i>Repairing · ' + esc(asked[id].title) + ' · ' + esc(b.step || "starting") + ' · ' + Math.max(0, Math.round((Date.now() - b.since) / 1000)) + ' s</p></div>';
    });
    h += (s.items || []).map(row).join("");
    if ((s.left || []).length) h += '<p class="hl-left">Left as they are for today: ' + s.left.map(function (x) { return esc(x.title); }).join(" · ") + '</p>';
    box.innerHTML = h;
    return s;
  }
  /* read again every 2 s while a repair runs (search can take 4 minutes), then once more and stop */
  function follow() {
    clearInterval(timer); var t0 = Date.now();
    timer = setInterval(function () {
      var s = paint() || {};
      var running = Object.keys(asked).length || Object.keys(s.busy || {}).length;
      if ((!running && Date.now() - t0 > 4000) || Date.now() - t0 > 6 * 60000) clearInterval(timer);
    }, 2000);
  }

  D.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var A = api(); if (!A) return;
    var r = t.closest("[data-mrepair]"), l = t.closest("[data-mleave]"), m = t.closest("#mmode [data-v]");
    if (r) {
      var id = r.getAttribute("data-mrepair"), card = r.closest(".hl-card"), tt = card && card.querySelector(".hl-t");
      asked[id] = { at: Date.now(), title: tt ? tt.textContent : id };
      A.maint("repair", JSON.stringify({ id: id }));
      paint(); follow();
    }
    else if (l) { A.maint("leave", JSON.stringify({ id: l.getAttribute("data-mleave") })); paint(); }
    else if (m) { A.maint("mode", JSON.stringify({ mode: m.getAttribute("data-v") })); paint(); if (m.getAttribute("data-v") === "write") follow(); }
    else if (t.closest("#gear")) setTimeout(paint, 0);
  });
  W.MeridianHealth = { paint: paint };
})();
