/* Meridian Hub shell (3.0.32): the Store, opening the apps, the family Settings, the self-test and the native hooks.
   Core's front is the one page (hub-graph.js with hub-hole.js); the old WebGL menu that lived here is gone. */
(function () {
  'use strict';

  /* ---------- Store ---------- */
  var MODULES = {
    parallel: { label: 'PARALLEL', acc: [0.23, 0.62, 1.00] },
    gaming:   { label: 'GAMING',   acc: [1.00, 0.35, 0.12] },
    nullcloud:{ label: 'NULLCLOUD',acc: [0.13, 0.83, 0.65] },
    chat:     { label: 'CHAT',     acc: [0.55, 0.42, 1.00] },
    core:     { label: 'CORE',     acc: [1.00, 0.85, 0.60] }
  };
  // portal order = lobe order: TL, TR, BL, BR  (unit coords, y up)
  var PORTALS = [
    { id: 'parallel',  x: -0.40, y:  0.40 },
    { id: 'gaming',    x:  0.40, y:  0.40 },
    { id: 'nullcloud', x: -0.40, y: -0.40 },
    { id: 'chat',      x:  0.40, y: -0.40 }
  ];
  var PORTAL_R = 0.25;

  var Store = {
    activeModule: 'menu',   // 'menu' | parallel | gaming | nullcloud | chat
    phase: 'menu',          // menu | zoomIn | module | zoomOut
    target: null,
    subs: [],
    subscribe: function (f) { this.subs.push(f); },
    set: function (patch) { for (var k in patch) this[k] = patch[k]; for (var i = 0; i < this.subs.length; i++) this.subs[i](this); }
  };
  window.MeridianStore = Store;

  /* 3.0.32 Core's one page (hub-graph.js, hub-hole.js) is the only front: the four-portal WebGL menu that was drawn here, its
     second WebGL2 context, its fibres, labels and frame loop are gone. Opening an app goes straight to the app. */
  var overlay = document.getElementById('overlay'), host = document.getElementById('modhost'),
      backBtn = document.getElementById('back'), title = document.getElementById('modtitle'), modulePanel = null;
  var nativeOpen = false, running = false;
  function wake() { }
  function enter(id) {
    try { if (prefs().haptics !== false && window.HubNative && HubNative.haptic) HubNative.haptic(); } catch (e) { }
    Store.set({ target: id, phase: 'module', activeModule: id });
    var launched = false;
    try { if (window.HubNative) launched = window.HubNative.launch(id); } catch (er) { }
    if (launched) nativeOpen = true; else mountModule(id);
  }
  function leave() {
    if (Store.phase !== 'module') return;
    overlay.classList.remove('open'); backBtn.classList.remove('show');
    setTimeout(function () { if (modulePanel) { modulePanel.remove(); modulePanel = null; } }, 260);
    Store.set({ phase: 'menu', activeModule: 'menu', target: null });
  }
  /* called by the native Hub activity when the user comes back from an app */
  window.hubResume = function () { readMotion(); if (nativeOpen) { nativeOpen = false; Store.set({ phase: 'menu', activeModule: 'menu', target: null }); } };
  window.hubPause = function () { };
  window.MeridianHub = { enter: enter, leave: leave };

  /* ---------- family settings (the same store every app reads: m-prefs) ---------- */
  /* the family colours in the order every app shows them (kit/fx/meridian-fx.js PAL); Meridian is the default */
  var PAL = { meridian: '#48d8ff', mint: '#34d399', amber: '#c4a46a', violet: '#a78bfa', rose: '#fb7185', copper: '#E07A3D', bronze: '#8C5B2E' };
  var SWATCH = { meridian: 'conic-gradient(from 210deg,#48d8ff,#b45cff,#48d8ff)' };
  function prefs() { try { var o = JSON.parse(localStorage.getItem('m-prefs') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function setPref(k, v) {
    var o = prefs(); o[k] = v; o._t = Date.now();
    try {
      localStorage.setItem('m-prefs', JSON.stringify(o));
      var legacy = { theme: 'm-theme', accent: 'm-accent', motion: 'm-motion', haptics: 'm-haptics' };
      if (legacy[k]) localStorage.setItem(legacy[k], k === 'haptics' ? (v ? '1' : '0') : String(v));
    } catch (e) { }
    paintPrefs(); readMotion(); if (window.MfxMotion) window.MfxMotion.refresh(); if (window.MfxGL && window.MfxGL.refresh) window.MfxGL.refresh();
    if (window.MfxSound && (k === 'sound' || k === 'vol' || k === 'taps')) { if (v !== 'off') MfxSound.arm(); MfxSound.tick(); }
  }
  var MOTION_OFF = false, MOTION_GYRO = false;
  function readMotion() {
    var m = prefs().motion; if (m === 'off') m = 'reduce'; if (m === 'on') m = 'full';
    if (!m || m === 'system') m = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'reduce' : 'full';   /* 2.5.0: System moves unless Android removes animations */
    var was = MOTION_OFF; MOTION_OFF = m === 'reduce';
    /* 3.0.10: the gyroscope only with On; System keeps the gentle drift without it (before, System was the same as On) */
    var pm = prefs().motion; MOTION_GYRO = pm === 'on' || pm === 'full';
    if (was && !MOTION_OFF) wake(); else if (!was && MOTION_OFF) wake();   /* draw the still frame */
  }
  var prefsEl = document.getElementById('prefs'), gear = document.getElementById('gear');
  function paintPrefs() {
    if (!prefsEl) return;
    var o = prefs(), cur = PAL[o.accent] ? o.accent : 'meridian', acc = PAL[cur];
    prefsEl.style.setProperty('--acc', acc);
    var vals = { theme: o.theme || 'oled', motion: (o.motion === 'on' ? 'full' : o.motion === 'off' ? 'reduce' : o.motion) || 'system', level: o.level || 'high', sound: o.sound === 'off' || o.sound === 'full' ? o.sound : 'events', taps: o.taps === 'on' ? 'on' : 'off', vol: o.vol || 'mid', haptics: String(o.haptics !== false), showcase: o.showcase === 'on' ? 'on' : 'off', termwin: o.termwin === 'off' ? 'off' : 'on' };
    var wv = Number(o.window); wv = wv >= 0 && wv <= 100 ? wv : 85;   /* Window: how solid this sheet is, the same control as in the other apps */
    var pw = document.getElementById('pwin'); if (pw && document.activeElement !== pw) pw.value = String(wv);
    prefsEl.style.setProperty('--win-g1', String(Math.min(1, wv / 100 * .46 / .85))); prefsEl.style.setProperty('--win-g2', String(Math.min(1, wv / 100 * .58 / .85)));
    Array.prototype.forEach.call(prefsEl.querySelectorAll('.seg'), function (g) {
      var k = g.getAttribute('data-k');
      if (!k) return;   /* a segment of its own (Health's mode) paints itself */
      Array.prototype.forEach.call(g.children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === vals[k]); });
    });
    var sw = prefsEl.querySelector('.sw');
    if (sw && !sw.children.length) for (var name in PAL) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-v', name); b.setAttribute('aria-label', name); b.style.setProperty('--c', SWATCH[name] || PAL[name]); b.style.setProperty('--g', PAL[name]); sw.appendChild(b); }
    if (sw) Array.prototype.forEach.call(sw.children, function (b) { b.classList.toggle('on', b.getAttribute('data-v') === cur); });
  }
  if (gear) gear.addEventListener('click', function () { paintPrefs(); prefsEl.classList.add('on'); try { var pn = prefsEl.querySelector('.pane'); if (!MOTION_OFF && pn.animate) pn.animate([{ transform: 'translateY(30px) scale(.96)', filter: 'blur(8px)', opacity: 0 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); } catch (e) { } });
  if (prefsEl) prefsEl.addEventListener('click', function (e) {
    if (e.target === prefsEl || e.target.id === 'pclose') { prefsEl.classList.remove('on'); return; }
    var b = e.target.closest && e.target.closest('button[data-v]'); if (!b) return;
    var k = b.parentNode.getAttribute('data-k'), v = b.getAttribute('data-v');
    if (!k) return;
    if (k === 'haptics') v = v === 'true';
    setPref(k, v);
    try { if (prefs().haptics !== false && window.HubNative && HubNative.haptic) HubNative.haptic(); } catch (er) { }
  });
  if (prefsEl) prefsEl.addEventListener('input', function (e) { if (e.target && e.target.id === 'pwin') setPref('window', Math.max(0, Math.min(100, Number(e.target.value) || 0))); });
  /* Licenses: its own page, opened from Settings (the same words and texts as in the other four apps) */
  function licOpen() {
    var E = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var box = document.getElementById('mfam-lic'); if (!box) { box = document.createElement('div'); box.id = 'mfam-lic'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Licenses'); document.body.appendChild(box); }
    box.innerHTML = '<div class="lich"><b>Licenses</b><button type="button" class="ghost" id="plicclose">Close</button></div>' +
      '<p><b>Acknowledgements</b></p><p>With sincere gratitude to the AI assistants that helped build this: ChatGPT, Claude, Gemini and Grok, and to the open-source community whose work is listed below.</p>' +
      '<p>Recipes: written by Alen Požun from his own forum answers, some drafted with AI assistance.</p><p>Meridian Family © 2026 Alen Požun</p><p><b>Open-source licences</b></p>' +
      (window.MERIDIAN_LICENSES || []).map(function (l) { return '<details><summary>' + E(l.name) + ' · ' + E(l.licence) + '</summary><p>Used in: ' + E(l.where) + '</p><pre>' + E(l.text) + '</pre></details>'; }).join('');
    document.getElementById('plicclose').onclick = function () { box.remove(); };
  }
  var plic = document.getElementById('plic'); if (plic) plic.addEventListener('click', licOpen);
  var stReport = '';
  function runSelfTest() {
    var box = document.getElementById('st'), cp = document.getElementById('stcopy');
    box.innerHTML = '<div><i>…</i><span>Testing…</span></div>';
    setTimeout(function () {
      var rows = null;
      try { rows = JSON.parse(window.HubNative && HubNative.selfTest ? HubNative.selfTest() : 'null'); } catch (e) { rows = null; }
      if (!rows) rows = [{ n: 'Self-test', ok: false, d: 'only inside the Android app' }];
      var gf = window.MeridianGraph && MeridianGraph.fps ? MeridianGraph.fps() : null;   /* 3.0.32 the one page draws at 30 (Low 20) */
      if (gf) rows.push({ n: 'Core page frames', ok: gf.fps >= gf.cap - 3, d: gf.fps ? gf.fps + ' a second at ' + gf.w + ' x ' + gf.h + ' px (the hole, last 2 s on screen)' : 'not measured yet: leave the page on screen for 2 s' });
      var pass = rows.filter(function (r) { return r.ok; }).length;
      stReport = 'Meridian Family self-test ' + new Date().toISOString() + '\n' + rows.map(function (r) { return (r.ok ? 'OK   ' : 'FAIL ') + r.n + ': ' + r.d; }).join('\n');
      box.innerHTML = '<div class="' + (pass === rows.length ? 'ok' : 'no') + '"><i>' + pass + '/' + rows.length + '</i><span>checks passed</span></div>' + rows.map(function (r) {
        return '<div class="' + (r.ok ? 'ok' : 'no') + '"><i>' + (r.ok ? '✓' : '!') + '</i><span>' + esc(r.n) + '</span><small>' + esc(r.d) + '</small></div>';
      }).join('');
      if (cp) cp.hidden = false;
    }, 30);
  }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* Termux: the same one-tap setup line as the other apps; it reopens Core's 3D menu when it is done */
  var TX_LINE = "mkdir -p ~/.termux && grep -q '^allow-external-apps' ~/.termux/termux.properties 2>/dev/null && sed -i 's/^allow-external-apps.*/allow-external-apps=true/' ~/.termux/termux.properties || echo 'allow-external-apps=true' >> ~/.termux/termux.properties; termux-reload-settings; am start -n com.meridian.core/com.meridian.hub.HubActivity >/dev/null 2>&1";
  var txb = document.getElementById('txconnect'); if (txb) txb.addEventListener('click', function () {
    var note = document.getElementById('txnote'), opened = false;
    try { if (window.HubNative && HubNative.copy) HubNative.copy(TX_LINE); else if (navigator.clipboard) navigator.clipboard.writeText(TX_LINE); } catch (e) { }
    try { if (window.HubNative) opened = !!HubNative.launch('termux'); } catch (e) { }
    if (note) { note.hidden = false; note.textContent = opened ? 'Copied. Paste it in Termux and press Enter; Termux brings you back.' : 'Copied. Termux is not installed or Core cannot open it: install Termux from F-Droid, open it, paste and press Enter.'; }
  });
  var strun = document.getElementById('strun'); if (strun) strun.addEventListener('click', runSelfTest);
  var stcopy = document.getElementById('stcopy'); if (stcopy) stcopy.addEventListener('click', function () {
    try { if (window.HubNative && HubNative.copy) HubNative.copy(stReport); else if (navigator.clipboard) navigator.clipboard.writeText(stReport); } catch (e) { }
    stcopy.textContent = 'Copied'; setTimeout(function () { stcopy.textContent = 'Copy report'; }, 1400);
  });
  window.addEventListener('storage', function (e) { if (e.key === 'm-prefs') { paintPrefs(); readMotion(); } });
  readMotion();

  function mountModule(id) {
    var m = MODULES[id]; title.textContent = m.label;
    // The standalone sibling UI is not bundled in Core. Never load a missing URL into a bridged iframe.
    if (modulePanel) modulePanel.remove();
    modulePanel = document.createElement('section');
    modulePanel.className = 'missingapp'; modulePanel.setAttribute('data-missing-app', id);
    var heading = document.createElement('h2'); heading.textContent = m.label;
    var message = document.createElement('p');
    message.textContent = m.label + ' is not installed or could not open. Install the standalone app, then try again.';
    var retry = document.createElement('button'); retry.type = 'button';
    retry.setAttribute('data-retry-app', id); retry.textContent = 'Try again';
    retry.addEventListener('click', function () {
      var launched = false;
      try { if (window.HubNative) launched = window.HubNative.launch(id); } catch (e) { }
      if (launched) {
        modulePanel.remove(); modulePanel = null; nativeOpen = true; running = false;
        overlay.classList.remove('open'); backBtn.classList.remove('show');
      } else {
        message.textContent = m.label + ' still could not open. Install the standalone app, then try again, or go Back.';
      }
    });
    modulePanel.appendChild(heading); modulePanel.appendChild(message); modulePanel.appendChild(retry);
    host.appendChild(modulePanel);
    overlay.classList.add('open'); backBtn.classList.add('show');
  }
  backBtn.addEventListener('click', leave);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') leave(); });
  if (window.MeridianBack === undefined) window.MeridianBack = leave; // native back button hook

  // test hook
  window.__hubReady = true;
})();
