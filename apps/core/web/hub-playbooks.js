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
    return { held: m, stored: ids.length, observed: ids.filter(function (k) { return m[k] === "OBSERVED" || m[k] === "VERIFIED"; }).length, asked: ls(KEY + "-asked"), closed: ls(KEY + "-closed") === "1" };
  }
  /* 3.0.16: the card is opaque (nothing of the page shows through it), its buttons have the family's look, and it lists
     what Core holds for each playbook. The run itself is watched in Parallel's Playbook Lab, where every drill shows its
     code, stdout, stderr, exit code, time and what Core kept. */
  var open = false;
  function paint() {
    var A = api(), s = A ? state() : null;
    if (!A || !s || s.closed || later) { if (card) { card.remove(); card = null; } return; }
    if (!card) { card = D.createElement("div"); card.id = "pbcard"; card.setAttribute("role", "status"); D.body.insertBefore(card, D.body.firstChild); }
    var ids = Object.keys(s.held).sort();
    var list = '<div class="pb-list"' + (open ? '' : ' hidden') + '>' + (ids.length ? ids.map(function (k) { var t = s.held[k]; return '<div class="pb-i"><span>' + esc(k.replace(/^pb-/, "").replace(/-/g, " ")) + '</span><span class="pb-t ' + (t === "OBSERVED" || t === "VERIFIED" ? "ob" : "") + '">' + esc(t) + '</span></div>'; }).join("") : '<div class="pb-i">Nothing stored yet: Parallel stores the playbooks when it opens.</div>') + '</div>';
    card.innerHTML = !s.asked
      ? '<div class="pb-top"><b>Waiting for you · engineering playbooks</b><button type="button" class="pb-b ghost" data-pb="later">Later</button></div>'
        + '<p>' + TOTAL + ' engineering playbooks came into Core\'s knowledge as SOURCE' + (s.stored ? ' (' + s.stored + ' stored)' : ' (Parallel stores them when it opens)') + '. '
        + DRILLS + ' of them carry a small Python drill; Parallel runs those in its Sandbox and a pass makes the playbook OBSERVED (a Sandbox pass, not a phone check). The other ' + (TOTAL - DRILLS) + ' are review methods: prose with no code, nothing to run, they stay SOURCE.</p>'
        + '<div class="pb-row"><button type="button" class="pb-b go" data-pb="run">Run and watch in Parallel</button><button type="button" class="pb-b" data-pb="lab">Open the Lab</button></div>'
      : '<div class="pb-top"><b>Engineering playbooks</b><button type="button" class="pb-b ghost" data-pb="close">Close</button></div>'
        + '<p>Last asked ' + esc(new Date(Number(s.asked) || Date.now()).toLocaleTimeString()) + '. In Core now: ' + s.stored + ' of ' + TOTAL + ' stored, ' + s.observed + ' of ' + DRILLS + ' drills passed (OBSERVED); the rest stay SOURCE. Each run, its output and why a drill failed are in Parallel\'s Playbook Lab.</p>'
        + '<div class="pb-row"><button type="button" class="pb-b go" data-pb="run">Run again and watch</button><button type="button" class="pb-b" data-pb="lab">Open the Lab</button><button type="button" class="pb-b ghost" data-pb="list">' + (open ? "Hide" : "Show") + ' the ' + ids.length + '</button></div>' + list;
  }
  D.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-pb]") : null, A = api(); if (!b || !A) return;
    var a = b.getAttribute("data-pb");
    if (a === "later") { later = true; return paint(); }
    if (a === "close") { ls(KEY + "-closed", "1"); return paint(); }
    if (a === "list") { open = !open; return paint(); }
    if (a === "run" || a === "lab") {
      var r = J(A.send("cmd.parallel", JSON.stringify({ kind: a === "run" ? "playbook-check" : "playbook-lab", from: "core", wake: true }))) || {};
      if (r.ok) { if (a === "run") ls(KEY + "-asked", String(Date.now())); }
      else if (W.toast) toast("Parallel could not be asked: " + (r.why || "Core did not answer"));
      paint();
    }
  });
  var css = D.createElement("style");
  css.textContent = "#pbcard{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:61;padding:12px 16px;border-radius:18px;"
    + "background:#0a0e18!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;opacity:1!important;isolation:isolate;"
    + "border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 40px -16px rgba(0,0,0,.85);color:#e9eef8;font:14px/1.4 system-ui,sans-serif;max-height:70vh;overflow:auto}"
    + "#pbcard p{margin:6px 0}#pbcard .pb-top{display:flex;justify-content:space-between;align-items:center;gap:8px}#pbcard .pb-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}"
    + "#pbcard .pb-b{min-height:36px;padding:0 14px;border-radius:12px;border:1px solid #2c3550;background:#131a2b;color:#e9eef8;font:inherit;-webkit-appearance:none;appearance:none}"
    + "#pbcard .pb-b.go{background:linear-gradient(135deg,#3aa0ff,#6a46e0);border-color:#5d7cff;font-weight:600}#pbcard .pb-b.ghost{background:transparent}"
    + "#pbcard .pb-list{margin-top:8px;border-top:1px solid #1d2436}#pbcard .pb-i{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #141b2b;font-size:13px}"
    + "#pbcard .pb-t{opacity:.7;font-size:12px}#pbcard .pb-t.ob{opacity:1;color:#7ff0b4}";
  D.head.appendChild(css);
  /* 3.0.32 read every 4 s only while the card is on screen; otherwise once a minute (for the page's bar) */
  var lastPaint = 0;
  paint(); setInterval(function () {
    if (D.hidden) return;
    var c = D.getElementById("pbcard"), seen = c && c.offsetParent !== null;
    if (!seen && Date.now() - lastPaint < 60000) return;
    lastPaint = Date.now(); paint();
  }, 4000);
  W.MeridianPlaybooksCard = { paint: paint, state: state };
})();
