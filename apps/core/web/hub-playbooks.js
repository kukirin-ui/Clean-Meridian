/* 3.0.15: the first card on Core's page while the engineering playbooks wait for the owner's check.
   Parallel puts thirteen playbooks into Core's Mind as SOURCE (apps/parallel/web/meridian-playbooks.js). This card is the
   pending task: Run sends {kind: "playbook-check"} to Parallel's cmd port with wake (Core opens Parallel; its Sandbox
   runs the drills). Core then shows what it holds: a playbook whose drill passed is OBSERVED (a Sandbox pass, never
   phone-VERIFIED), the rest stay SOURCE. The card reads Core's Mind only (MeridianData.mind query); it stores nothing but
   "asked" and "closed" in this page's own storage. */
(function () {
  "use strict";
  var W = window, D = document, card = null, later = false, TOTAL = 13, DRILLS = 4, KEY = "meridian-playbooks-3.0.15";
  function J(s) { try { return JSON.parse(String(s || "null")); } catch (e) { return null; } }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return W.localStorage.getItem(k) || ""; W.localStorage.setItem(k, v); } catch (e) { } return ""; }
  function api() { return W.MeridianData && MeridianData.mind && MeridianData.send ? MeridianData : null; }
  /* what Core holds: {id: stored trust} for the pb- cards */
  function held() {
    var A = api(), r = A ? J(A.mind("query", JSON.stringify({ q: "Meridian engineering playbook", kinds: ["skill"], limit: 40 }))) : null, m = {};
    ((r && r.hits) || []).forEach(function (h) { if (/^pb-/.test(String(h.id))) m[h.id] = h.stored || h.trust; });
    return m;
  }
  function state() {
    var m = held(), ids = Object.keys(m);
    return { stored: ids.length, observed: ids.filter(function (k) { return m[k] === "OBSERVED" || m[k] === "VERIFIED"; }).length, asked: ls(KEY + "-asked"), closed: ls(KEY + "-closed") === "1" };
  }
  function paint() {
    var A = api(), s = A ? state() : null;
    if (!A || !s || s.closed || later) { if (card) { card.remove(); card = null; } return; }
    if (!card) { card = D.createElement("div"); card.id = "pbcard"; card.setAttribute("role", "status"); D.body.insertBefore(card, D.body.firstChild); }
    card.innerHTML = !s.asked
      ? '<div class="pb-top"><b>Waiting for you · engineering playbooks</b><button type="button" class="ghost" data-pb="later">Later</button></div>'
        + '<p>' + TOTAL + ' engineering playbooks came with 3.0.15 into Core\'s knowledge as SOURCE' + (s.stored ? ' (' + s.stored + ' stored)' : ' (Parallel stores them when it opens)') + '. '
        + 'Run: Parallel checks the ' + DRILLS + ' that have a runnable drill in its Sandbox. A pass makes that playbook OBSERVED (a Sandbox pass, not a phone check); a failure leaves it at SOURCE. The other ' + (TOTAL - DRILLS) + ' are review methods with nothing to run and stay SOURCE.</p>'
        + '<div class="pb-row"><button type="button" class="btn" data-pb="run">Run in Parallel\'s Sandbox</button></div>'
      : '<div class="pb-top"><b>Engineering playbooks</b><button type="button" class="ghost" data-pb="close">Close</button></div>'
        + '<p>Sent to Parallel ' + esc(new Date(Number(s.asked) || Date.now()).toLocaleTimeString()) + '. In Core now: ' + s.stored + ' of ' + TOTAL + ' stored, ' + s.observed + ' of ' + DRILLS + ' drills passed (OBSERVED); the rest stay SOURCE.</p>'
        + '<div class="pb-row"><button type="button" class="ghost" data-pb="run">Run again</button></div>';
  }
  D.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-pb]") : null, A = api(); if (!b || !A) return;
    var a = b.getAttribute("data-pb");
    if (a === "later") { later = true; return paint(); }
    if (a === "close") { ls(KEY + "-closed", "1"); return paint(); }
    if (a === "run") {
      var r = J(A.send("cmd.parallel", JSON.stringify({ kind: "playbook-check", from: "core", wake: true }))) || {};
      if (r.ok) ls(KEY + "-asked", String(Date.now())); else if (W.toast) toast("Parallel could not be asked: " + (r.why || "Core did not answer"));
      paint();
    }
  });
  var css = D.createElement("style");
  css.textContent = "#pbcard{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:61;padding:12px 16px;border-radius:18px;background:rgba(10,14,24,.94);border:1px solid rgba(255,255,255,.12);color:#e9eef8;font-size:14px;line-height:1.4}"
    + "#pbcard p{margin:6px 0}.pb-top,.pb-row{display:flex;justify-content:space-between;align-items:center;gap:8px}";
  D.head.appendChild(css);
  paint(); setInterval(function () { if (!D.hidden) paint(); }, 4000);
  W.MeridianPlaybooksCard = { paint: paint, state: state };
})();
