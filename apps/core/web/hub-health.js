/* 3.0.00: Settings > Health on Core's page (window.MeridianData.maint = HubData.java > core.mind.Maintenance).
   One line at the top (all good, or how many things need you), the mode (Read: Core only shows; Read-write: Core also
   repairs the safe ones by itself, at most 3 tries a day each, never while autonomy is suspended), and one row per problem:
   what happened, why it matters, Repair (what it does is written under it) and Leave it (hidden for a day).
   A problem only you can fix says where to tap instead of Repair. */
(function () {
  var D = document, W = window, timer = 0;
  var $ = function (id) { return D.getElementById(id); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function J(s) { try { return JSON.parse(String(s || "null")); } catch (e) { return null; } }
  function api() { return W.MeridianData && MeridianData.maint ? MeridianData : null; }
  function ago(t) { var s = Math.max(0, (Date.now() - t) / 1000); return s < 90 ? "just now" : s < 5400 ? Math.round(s / 60) + " min ago" : Math.round(s / 3600) + " h ago"; }

  function row(x) {
    var col = x.level >= 2 ? "#ff4d6d" : "#e8a92a";
    var last = x.last ? '<small>Last repair ' + esc(ago(x.last.at)) + (x.last.by === "core" ? " by Core" : " by you") + ': ' + esc(x.last.ok ? "worked" : "did not help") + ' (' + esc(x.last.note) + ')</small><br>' : "";
    var act = x.fix
      ? '<small>Repair: ' + esc(x.fix) + (x.autoNow ? " · Core will do it by itself" : x.auto && x.triesToday >= 3 ? " · Core tried 3 times today, now it waits for you" : "") + '</small>'
        + '<div class="row kbtns"><button class="btn" type="button" data-mrepair="' + esc(x.id) + '">' + (x.id === "crash" ? "Mark as seen" : "Repair") + '</button><button class="ghost" type="button" data-mleave="' + esc(x.id) + '">Leave it</button></div>'
      : '<small>Only you can do this: ' + esc(x.where || "") + '</small><div class="row kbtns"><button class="ghost" type="button" data-mleave="' + esc(x.id) + '">Leave it</button></div>';
    return '<div class="kc" style="border-left:3px solid ' + col + ';padding-left:10px"><b>' + esc(x.title) + '</b><br><span class="muted">' + esc(x.why) + '</span><br>' + last + act + '</div>';
  }

  function paint() {
    var A = api(), line = $("mline"), box = $("mbox"); if (!line || !box) return;
    if (!A) { line.textContent = "Health is only inside the Android app."; return; }
    var s = J(A.maint("state", "{}")) || {};
    if (!s.ok) { line.textContent = "Health could not be read" + (s.why ? ": " + s.why : "."); return; }
    line.textContent = s.summary + (s.suspended ? " Autonomy is suspended, so Core repairs nothing by itself." : "");
    line.style.color = s.needYou ? "#ff4d6d" : s.worthALook ? "#e8a92a" : "";
    D.querySelectorAll("#mmode button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === s.mode ? "true" : "false"); b.classList.toggle("on", b.getAttribute("data-v") === s.mode); });
    var h = (s.items || []).map(row).join("");
    if ((s.left || []).length) h += '<p class="muted">Left as they are for today: ' + s.left.map(function (x) { return esc(x.title); }).join(" · ") + '</p>';
    box.innerHTML = h;
  }
  function follow() { clearInterval(timer); var n = 0; timer = setInterval(function () { paint(); if (++n > 45) clearInterval(timer); }, 2000); }

  D.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var A = api(); if (!A) return;
    var r = t.closest("[data-mrepair]"), l = t.closest("[data-mleave]"), m = t.closest("#mmode [data-v]");
    if (r) { A.maint("repair", JSON.stringify({ id: r.getAttribute("data-mrepair") })); r.disabled = true; r.textContent = "Repairing…"; follow(); }
    else if (l) { A.maint("leave", JSON.stringify({ id: l.getAttribute("data-mleave") })); paint(); }
    else if (m) { A.maint("mode", JSON.stringify({ mode: m.getAttribute("data-v") })); paint(); if (m.getAttribute("data-v") === "write") follow(); }
    else if (t.closest("#gear")) setTimeout(paint, 0);
  });
  W.MeridianHealth = { paint: paint };
})();
