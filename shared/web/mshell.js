/* MERIDIAN_FAMILY_UI  mshell.js 2.5.0: the family shell, the same in Chat, Gaming, Parallel and NullCloud.
   One copy: kit/hubweb/mshell.js, inlined verbatim in the four pages (it replaces the old family rows).
   - The Meridian logo, top-left, opens the apps drawer: every Meridian app with Installed / Connected and an Open button.
     Installed = Android has the package. Connected = the app has checked in with Meridian Core's shared data (each app
     does that by itself when it starts and Core is there); for Core itself, Connected = its helper is running.
   - Top-right, every app: the settings button and the Connect / Connected status (Core).
   - The apps are standalone: no family list on any page and no "built in" text; the drawer is the only place.
   window.MeridianFamilyUi: open(), close(), status(pkg), head(), plate() / rowHtml() (empty: the old lists are gone). */
(function () {
  "use strict";
  if (window.MeridianFamilyUi && window.MeridianFamilyUi.shell) return;
  var D = document;
  var APPS = [
    { id: "core", name: "Meridian Core", pkg: "com.meridian.core", accent: "#C5CAD3", purpose: "Gives the apps system access (wireless debugging) and keeps their shared data and long work." },
    { id: "chat", name: "Meridian Chat", pkg: "com.meridian.chat", accent: "#8B6CFF", purpose: "Chat with local and online models." },
    { id: "gaming", name: "Meridian Gaming", pkg: "com.meridian.shell.gaming", accent: "#FF5A1F", purpose: "Reads and tunes CPU, GPU, heat and game profiles." },
    { id: "parallel", name: "Parallel", pkg: "com.meridian.parallel", accent: "#3B9EFF", purpose: "Console, plans, builds and tools in Termux." },
    { id: "nullcloud", name: "NullCloud", pkg: "com.meridian.nullcloud", accent: "#22D3A6", purpose: "Reads, summarizes and keeps pages and files on this phone." }
  ];
  var path = String(location && location.pathname || "");
  var SELF = window.MERIDIAN_APP ? (window.MERIDIAN_APP === "core" ? "" : window.MERIDIAN_APP) : (/www_gaming\//.test(path) ? "gaming" : /www_parallel\//.test(path) ? "parallel" : /www_nullcloud\//.test(path) ? "nullcloud" : /\/www\//.test(path) ? "chat" : "");
  function app(k) { for (var i = 0; i < APPS.length; i++) if (APPS[i].id === k || APPS[i].pkg === k) return APPS[i]; return null; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function haptic() { try { if (window.MeridianPhone && MeridianPhone.haptic) MeridianPhone.haptic(); } catch (e) { } }

  /* ---- what is true right now ---- */
  function dataUp() { try { return !!window.MeridianData && String(MeridianData.available()) === "1"; } catch (e) { return false; } }
  function helperUp() {
    try { if (window.MeridianAsync) return Number(MeridianAsync.state()) === 1; } catch (e) { }
    try { if (window.MeridianElevate) return Number(MeridianElevate.state()) === 1; } catch (e) { }
    try { if (window.MeridianCoreLink) return String(MeridianCoreLink.state(true)) === "running"; } catch (e) { }
    return false;
  }
  function installed(a) {
    if (a.id === SELF) return true;
    if (a.id === "core" && dataUp()) return true;
    try { return !!(window.MeridianPhone && MeridianPhone.appInstalled && MeridianPhone.appInstalled(a.pkg)); } catch (e) { return false; }
  }
  function checkedIn(a) { if (!dataUp()) return false; try { return !!MeridianData.get("family", a.pkg); } catch (e) { return false; } }
  /* "missing" | "installed" | "connected" */
  function status(k) {
    var a = app(k); if (!a) return "missing";
    if (!installed(a)) return "missing";
    if (a.id === "core") return dataUp() && helperUp() ? "connected" : "installed";
    return checkedIn(a) ? "connected" : "installed";
  }
  function checkIn() {
    var me = app(SELF); if (!me || !dataUp()) return;
    try { MeridianData.put("family", me.pkg, JSON.stringify({ app: me.id, at: Date.now(), v: "2.5.0" })); } catch (e) { }
  }

  /* ---- look: family tokens only (the page's --accent, --fs-r and glass) ---- */
  function css() {
    if (D.getElementById("mshell-style")) return;
    var st = D.createElement("style"); st.id = "mshell-style";
    st.textContent = [
      "[data-mshell-logo]{cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:12px}",
      "[data-mshell-logo]:focus-visible{outline:2px solid var(--accent,#fff);outline-offset:2px}",
      ".mshell-head{display:flex;align-items:center;gap:8px;flex:none}",
      ".mshell-btn{min-height:40px;min-width:40px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 12px;border-radius:var(--fs-r,14px);border:1px solid rgba(255,255,255,.14);background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02));color:inherit;font:inherit;font-size:13px;white-space:nowrap;cursor:pointer}",
      ".mshell-btn.icon{padding:0;width:40px}",
      ".mshell-btn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
      ".mshell-dot{width:8px;height:8px;border-radius:50%;background:#8a8f99;flex:none}",
      ".mshell-dot.on{background:#3ad07a;box-shadow:0 0 8px #3ad07a}",
      "#mshell-veil{position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.55);opacity:0;transition:opacity .18s}",
      "#mshell-veil.open{opacity:1}",
      "#mshell-drawer{position:fixed;z-index:10051;top:0;bottom:0;left:0;width:min(340px,88vw);box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;flex-direction:column;gap:8px;overflow-y:auto;background:rgba(14,14,18,.92);backdrop-filter:blur(22px) saturate(1.3);-webkit-backdrop-filter:blur(22px) saturate(1.3);border-right:1px solid rgba(255,255,255,.1);border-radius:0 var(--fs-r,14px) var(--fs-r,14px) 0;color:#E9E7E2;transform:translateX(-102%);transition:transform .2s ease}",
      "#mshell-drawer.open{transform:none}",
      "@media (prefers-reduced-motion:reduce){#mshell-drawer,#mshell-veil{transition:none}}",
      "#mshell-drawer h2{margin:0 0 8px;font-size:15px;font-weight:650;letter-spacing:.02em}",
      ".mshell-app{display:grid;grid-template-columns:auto 1fr auto;gap:4px 10px;align-items:center;padding:12px;border-radius:var(--fs-r,14px);border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.035)}",
      ".mshell-app b{font-weight:650;font-size:14px}",
      ".mshell-ico{grid-row:1/span 3;align-self:start;width:44px;height:44px;border-radius:12px;display:block;box-shadow:0 4px 14px rgba(0,0,0,.35)}",
      ".mshell-app[data-mshell-status=missing] .mshell-ico{opacity:.5;filter:grayscale(.7)}",
      ".mshell-app p{grid-column:2/-1;margin:0;font-size:12px;line-height:1.35;opacity:.72}",
      ".mshell-st{grid-column:2/-1;display:flex;align-items:center;gap:6px;font-size:12px;opacity:.9}",
      ".mshell-app .mshell-btn{min-height:36px;font-size:12.5px}",
      ".mshell-note{margin:4px 0 0;font-size:11.5px;line-height:1.4;opacity:.6}"
    ].join("\n");
    D.head.appendChild(st);
  }

  /* ---- the drawer ---- */
  var WORD = { missing: "Not installed", installed: "Installed", connected: "Connected" };
  function rowHtml2(a) {
    var st = status(a.id), self = a.id === SELF, act = "";
    if (self) act = st === "connected" ? '<span class="mshell-st" style="grid-column:auto">This app</span>' : '<button type="button" class="mshell-btn" data-mshell-act="connect">Connect</button>';
    else if (st !== "missing") act = '<button type="button" class="mshell-btn" data-mshell-act="open" data-mshell-pkg="' + esc(a.pkg) + '">Open</button>';
    var detail = st === "connected" ? (a.id === "core" ? "Connected · helper running" : "Connected to Meridian Core")
      : st === "installed" ? (a.id === "core" ? "Installed · helper not running" : dataUp() ? "Installed · not connected yet (opens once to connect)" : "Installed · Meridian Core is needed to connect") : WORD.missing;
    return '<div class="mshell-app" data-mshell-app="' + a.id + '" data-mshell-status="' + st + '"><img class="mshell-ico" src="img/apps/' + a.id + '.webp" alt="" draggable="false"><b style="color:' + a.accent + '">' + esc(a.name) + '</b>' + act
      + '<p>' + esc(a.purpose) + '</p><span class="mshell-st"><i class="mshell-dot' + (st === "connected" ? " on" : "") + '"></i>' + esc(detail) + '</span></div>';
  }
  function drawerHtml() {
    var order = APPS.slice().sort(function (x, y) { return (x.id === SELF ? -1 : 0) - (y.id === SELF ? -1 : 0); });
    return '<h2>Meridian apps</h2>' + order.map(rowHtml2).join("")
      + '<p class="mshell-note">Each app is a separate app. Installed: Android has it. Connected: it has checked in with Meridian Core and shares its data and long work there.</p>';
  }
  function open() {
    css(); checkIn(); close(true);
    var v = D.createElement("div"); v.id = "mshell-veil";
    var d = D.createElement("aside"); d.id = "mshell-drawer"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Meridian apps");
    d.innerHTML = drawerHtml();
    D.body.appendChild(v); D.body.appendChild(d);
    v.addEventListener("click", function () { close(); });
    requestAnimationFrame(function () { v.classList.add("open"); d.classList.add("open"); });
    haptic();
  }
  function close(now) {
    var v = D.getElementById("mshell-veil"), d = D.getElementById("mshell-drawer");
    if (!v && !d) return;
    if (now) { if (v) v.remove(); if (d) d.remove(); return; }
    if (v) v.classList.remove("open"); if (d) d.classList.remove("open");
    setTimeout(function () { if (v) v.remove(); if (d) d.remove(); }, 220);
  }
  function refresh() { var d = D.getElementById("mshell-drawer"); if (d) d.innerHTML = drawerHtml(); paintHead(); }
  function openPkg(pkg) { try { if (window.MeridianPhone && MeridianPhone.openApp) MeridianPhone.openApp(pkg); } catch (e) { } }

  /* ---- header pieces: settings + Connect / Connected (Core) ---- */
  var GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>';
  function head(opt) {
    css(); opt = opt || {};
    var on = status("core") === "connected";
    return '<span class="mshell-head">' + (opt.settings === false ? "" : '<button type="button" class="mshell-btn icon" data-mshell-set aria-label="Settings">' + GEAR + '</button>')
      + '<button type="button" class="mshell-btn" data-mshell-conn aria-label="Meridian Core connection"><i class="mshell-dot' + (on ? " on" : "") + '"></i><span>' + (on ? "Connected" : "Connect") + '</span></button></span>';
  }
  function paintHead() {
    var on = status("core") === "connected";
    D.querySelectorAll("[data-mshell-conn]").forEach(function (b) { var dot = b.querySelector(".mshell-dot"), s = b.querySelector("span"); if (dot) dot.classList.toggle("on", on); if (s) s.textContent = on ? "Connected" : "Connect"; });
  }
  /* the logo in the header becomes the drawer button (pages that build their header in code call MeridianFamilyUi.logoAttrs()) */
  function armLogo() {
    css();
    D.querySelectorAll("header .brandlogo, header [data-mark]").forEach(function (el) {
      if (el.hasAttribute("data-mshell-logo")) return;
      el.setAttribute("data-mshell-logo", ""); el.setAttribute("role", "button"); el.setAttribute("tabindex", "0"); el.setAttribute("aria-label", "Meridian apps");
    });
  }

  D.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest ? ev.target : null; if (!t) return;
    if (t.closest("[data-mshell-logo]")) { ev.preventDefault(); ev.stopPropagation(); open(); return; }
    var a = t.closest("[data-mshell-act]");
    if (a) {
      ev.preventDefault(); ev.stopPropagation(); haptic();
      var k = a.getAttribute("data-mshell-act");
      if (k === "open") openPkg(a.getAttribute("data-mshell-pkg"));
      else if (k === "connect") { checkIn(); if (status(SELF) === "connected" && status("core") === "connected") refresh(); else if (status("core") === "missing") refresh(); else openPkg("com.meridian.core"); }
      return;
    }
    if (t.closest("[data-mshell-conn]")) { ev.preventDefault(); ev.stopPropagation(); open(); return; }
    if (t.closest("[data-mshell-set]")) { ev.preventDefault(); ev.stopPropagation(); haptic(); if (typeof window.mshellSettings === "function") window.mshellSettings(); return; }
  }, true);
  /* Back on an inner page: the app's own back step */
  D.addEventListener("click", function (ev) {
    if (!ev.target || !ev.target.closest || !ev.target.closest("[data-winback]")) return;
    ev.preventDefault();
    try { if (typeof navBack === "function") navBack(); else if (typeof go === "function") go("home"); } catch (e) {}
  });
  D.addEventListener("keydown", function (ev) { if ((ev.key === "Enter" || ev.key === " ") && ev.target && ev.target.hasAttribute && ev.target.hasAttribute("data-mshell-logo")) { ev.preventDefault(); open(); } if (ev.key === "Escape") close(); });
  D.addEventListener("visibilitychange", function () { if (!D.hidden) { checkIn(); refresh(); } });
  function fillHeads() { D.querySelectorAll("[data-mshell-head]").forEach(function (el) { if (!el.firstChild) el.innerHTML = head({ settings: el.getAttribute("data-mshell-head") !== "conn" }); }); }
  function start() { armLogo(); fillHeads(); checkIn(); paintHead(); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
  try { new MutationObserver(function () { armLogo(); fillHeads(); }).observe(D.documentElement, { childList: true, subtree: true }); } catch (e) { }

  /* ---- Termux: the one-tap link the apps already use (unchanged) ---- */
  function armTermux() {
    var phone = window.MeridianPhone;
    if (!phone || phone.__meridianAuto || !phone.startJob) return;
    phone.__meridianAuto = true;
    var start = phone.startJob.bind(phone);
    var mark = phone.markLinked ? phone.markLinked.bind(phone) : function () {};
    var ask = phone.askTermuxPermission ? phone.askTermuxPermission.bind(phone) : function () { return ""; };
    var first = phone.firstConnect ? phone.firstConnect.bind(phone) : null;
    var stat = phone.jobStatus ? phone.jobStatus.bind(phone) : function () { return "{\"done\":true,\"out\":\"\",\"code\":1}"; };
    phone.startJob = function (cmd) {
      try { mark(); } catch (e) {}
      var r = "";
      try { r = String(start(cmd)); } catch (e) { return "error"; }
      if (r === "setup") {
        try { mark(); } catch (e2) {}
        try { r = String(start(cmd)); } catch (e3) { r = "setup"; }
      }
      return r;
    };
    if (!first) return;
    phone.firstConnect = function (line, msg) {
      try { mark(); } catch (e) {}
      try { ask(); } catch (e) {}
      var r = "";
      try { r = String(phone.startJob(line)); } catch (e) { r = ""; }
      if (r === "ok") {
        var n = 0;
        var timer = setInterval(function () {
          n += 1;
          var s = null;
          try { s = JSON.parse(stat()); } catch (e) { s = null; }
          if (!s || !s.done) { if (n > 40) clearInterval(timer); return; }
          clearInterval(timer);
          if (/allow-external-apps|external apps|permission is off|was asleep/i.test(String(s.out || ""))) { try { first(line, msg); } catch (e) {} }
        }, 500);
        return "open";
      }
      try { return first(line, msg); } catch (e) { return r || "asked"; }
    };
  }
  armTermux();
  D.addEventListener("DOMContentLoaded", armTermux);
  setTimeout(armTermux, 0);

  window.MeridianFamilyUi = { shell: true, apps: APPS, self: SELF, open: open, close: close, status: status, head: head, refresh: refresh,
    plate: function () { return ""; }, rowHtml: function () { return ""; } };
})();
