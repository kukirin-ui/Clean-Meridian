/* Meridian Core's one page (3.0.32, docs/plans/living-meridian.md section 4): the living system graph.
   Three layers, each its own system: the background (deep space), the black hole (its accretion disk, Aurora in its
   centre), the rim (a breathing event horizon and an equalizer ring that moves only when a part of Meridian really beats).
   Around it every part of the family from the organism table (docs/ports.json "organism", MeridianBus.organism()), in the
   state its pulse says (Health's state: pulse). Nothing on this page is decoration pretending to be data: a node is grey
   until it has a beat, a dormant part looks dormant, the equalizer is still when nothing runs.
   Tap a part: a sheet made for it (what it is, how it is, its last run and error, its real repair, Core's own controls
   where they belong). Tap an app: Core checks it first, and opens it when all is green. Tap Aurora: she answers. */
(function () {
  'use strict';
  var D = document, W = window, N = W.HubNative || null;
  if (W.MeridianGraph) return;

  /* ---------------------------------------------------------------- data */
  var ORG = { nodes: [], edges: [] };
  try { if (W.MeridianBus && MeridianBus.organism) ORG = MeridianBus.organism(); } catch (e) { }
  var NODE = {}; ORG.nodes.forEach(function (n) { NODE[n.id] = n; });
  var pulse = {}, health = null, lastAt = {}, bars = new Float32Array(64), face = 'good';
  function state() {
    var s = null;
    try { s = JSON.parse(N && N.maint ? N.maint('state', '{}') : (W.MeridianData && MeridianData.maint ? MeridianData.maint('state', '{}') : 'null')); } catch (e) { s = null; }
    return s;
  }
  var SECTOR = {};   /* each node owns a few of the 64 bars, so its beat lifts its own part of the ring */
  ORG.nodes.forEach(function (n, i) { SECTOR[n.id] = Math.floor(i * 64 / Math.max(1, ORG.nodes.length)); });
  function poll() {
    if (D.hidden) return;
    var s = state(); if (!s) { paint(); return; }
    health = s; var now = Date.now(), recent = false;
    (s.pulse || []).forEach(function (p) {
      pulse[p.id] = p;
      var at = p.beat && p.beat.at || 0;
      if (at && lastAt[p.id] && at > lastAt[p.id]) {   /* a real new beat: its sector of the ring rises */
        var k = SECTOR[p.id] || 0; for (var j = -1; j <= 1; j++) bars[(k + j + 64) % 64] = Math.min(1, bars[(k + j + 64) % 64] + (j === 0 ? 1 : .55));
      }
      if (at) lastAt[p.id] = at;
      if (at && now - at < 20000) recent = true;
    });
    face = s.needYou ? 'calm' : recent ? 'think' : 'good';
    paint();
  }

  /* ---------------------------------------------------------------- page */
  var css = [
    '#mg{position:fixed;inset:0;z-index:2;overflow:hidden;color:#eef0ff;font-family:system-ui,-apple-system,Roboto,sans-serif;-webkit-tap-highlight-color:transparent}',
    '#mgc{position:absolute;inset:0;width:100%;height:100%}',
    '#mgface{position:absolute;left:50%;top:var(--cy,44%);width:var(--fd,150px);height:var(--fd,150px);transform:translate(-50%,-50%);border-radius:50%;overflow:hidden;',
    ' -webkit-mask:radial-gradient(circle,#000 52%,transparent 71%);mask:radial-gradient(circle,#000 52%,transparent 71%);cursor:pointer;opacity:.96}',
    '#mgface video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s}',
    '#mgface video.on{opacity:1}',
    '#mgsvg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
    '#mgsvg line{stroke:rgba(190,160,255,.13);stroke-width:1}',
    '#mgsvg line.hot{stroke:rgba(255,206,120,.85);stroke-width:1.4}',
    '.mgn{position:absolute;box-sizing:border-box;display:flex;align-items:center;gap:6px;max-width:44vw;padding:4px 8px 4px 6px;border-radius:9px;border:1px solid rgba(255,214,140,.22);',
    ' background:rgba(10,8,22,.62);font-size:10.5px;line-height:1.15;letter-spacing:.02em;white-space:nowrap;cursor:pointer;transform:translate(-50%,-50%)}',
    '.mgn b{font-weight:600;overflow:hidden;text-overflow:ellipsis}.mgn.row{max-width:23vw}',
    '.mgn i{flex:none;width:7px;height:7px;border-radius:50%;background:#6b6f80;box-shadow:0 0 0 2px rgba(0,0,0,.4)}',
    '.mgn.OK i{background:#46d39a}.mgn.LATE i,.mgn.NEVER i{background:#ffb347}.mgn.FAILING i{background:#ff4d6d;box-shadow:0 0 8px #ff4d6d}',
    '.mgn.OFF i{background:transparent;border:1px solid #8a8fa3}.mgn.DORMANT{opacity:.55;border-style:dashed}.mgn.DORMANT i{background:transparent;border:1px dashed #8a8fa3}',
    '.mgn.sel{border-color:#ffce78;box-shadow:0 0 14px rgba(255,190,90,.35)}',
    '.mgn.app{flex-direction:column;gap:3px;padding:8px 6px;width:21vw;max-width:110px;border-radius:16px;font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;border-color:rgba(170,130,255,.45);',
    ' background:radial-gradient(circle at 50% 30%,rgba(120,70,220,.35),rgba(10,8,22,.7))}',
    '.mgn.app small{font-size:9px;letter-spacing:.04em;text-transform:none;opacity:.7}',
    '#mgbar{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);display:flex;gap:8px;flex-wrap:wrap;justify-content:center;',
    ' font-size:11px;padding:9px 12px;border-radius:14px;border:1px solid rgba(255,214,140,.25);background:rgba(10,8,22,.66)}',
    '#mgbar span{opacity:.85}#mgbar b{font-weight:600}',
    '#mgsheet{position:absolute;left:0;right:0;bottom:0;max-height:72%;overflow:auto;z-index:4;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 18px);',
    ' border-radius:22px 22px 0 0;border-top:1px solid rgba(255,206,120,.55);background:linear-gradient(180deg,rgba(28,18,52,.96),rgba(8,6,18,.98));transform:translateY(105%);transition:transform .28s}',
    '#mgsheet.on{transform:none}',
    /* the playbook card no longer covers the page: it waits behind a line in the bar until it is asked for */
    'body.mg-on #pbcard{display:none}body.mg-on #pbcard.mgshow{display:block;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 64px);max-height:60%;overflow:auto;z-index:5}',
    '#mgbar button{font:inherit;color:#ffce78;background:none;border:0;padding:0;text-decoration:underline}',
    '#mgsheet h3{margin:0;font-size:15px;letter-spacing:.06em}#mgsheet .k{font-size:10px;letter-spacing:.2em;text-transform:uppercase;opacity:.6;margin:2px 0 10px}',
    '#mgsheet p{font-size:13px;line-height:1.5;margin:8px 0;opacity:.92}#mgsheet .st{font-weight:600}',
    '#mgsheet .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
    '#mgsheet button{height:38px;padding:0 14px;border-radius:19px;border:1px solid rgba(255,214,140,.45);background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:13px}',
    '#mgsheet button.go{background:linear-gradient(90deg,#7b4dff,#c58bff);border-color:transparent;color:#fff}',
    '#mgsheet .x{float:right;height:30px}',
    '#mgsheet .li{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:12.5px}#mgsheet .li span:last-child{opacity:.7;text-align:right}'
  ].join('\n');
  var st = D.createElement('style'); st.textContent = css; D.head.appendChild(st);
  var root = D.createElement('div'); root.id = 'mg';
  root.innerHTML = '<canvas id="mgc"></canvas><svg id="mgsvg"></svg><div id="mgface" role="button" aria-label="Aurora"></div><div id="mgnodes"></div><div id="mgbar"></div><div id="mgsheet" role="dialog"></div>';
  D.body.insertBefore(root, D.body.firstChild);
  var $ = function (id) { return D.getElementById(id); };
  var FACES = { good: 'aurora/good.mp4', think: 'aurora/think.mp4', calm: 'aurora/calm.mp4' }, vids = {};
  Object.keys(FACES).forEach(function (k) {
    var v = D.createElement('video'); v.src = FACES[k]; v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    $('mgface').appendChild(v); vids[k] = v;
  });
  var shownFace = '';
  function setFace() {
    if (shownFace === face) return; shownFace = face;
    Object.keys(vids).forEach(function (k) {
      var v = vids[k], on = k === face; v.classList.toggle('on', on);
      try { if (on && !motionOff()) v.play().catch(function () { }); else if (!on) v.pause(); } catch (e) { }
    });
  }
  function prefs() { try { return JSON.parse(localStorage.getItem('m-prefs') || '{}') || {}; } catch (e) { return {}; } }
  function motionOff() { var p = prefs(); return p.motion === 'off' || (W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

  /* ---------------------------------------------------------------- layout: fixed places, by what a part is */
  var APPS = ['app.chat', 'app.gaming', 'app.parallel', 'app.nullcloud'];
  var BOTTOM = ['core.modelgate', 'model.8080', 'model.8081', 'model.8082', 'model.8083'];
  var LEFT = [], RIGHT = [], BELOW = [];
  ORG.nodes.forEach(function (n) {
    if (APPS.indexOf(n.id) >= 0 || BOTTOM.indexOf(n.id) >= 0 || n.id === 'aurora') return;
    if (n.kind === 'learning' || n.kind === 'store') RIGHT.push(n.id);
    else if (n.kind === 'guard' || n.kind === 'port' || n.kind === 'ui') LEFT.push(n.id);
    else BELOW.push(n.id);
  });
  /* balance the two columns, the rest goes under the hole */
  while (LEFT.length > RIGHT.length + 1 && BELOW.length < 8) BELOW.push(LEFT.pop());
  while (RIGHT.length > LEFT.length + 1 && BELOW.length < 8) BELOW.push(RIGHT.pop());
  var POS = {}, geo = { cx: 0, cy: 0, r: 0 };
  function layout() {
    var w = innerWidth, h = innerHeight, top = 64, bottom = h - 66;
    geo.cx = w / 2; geo.cy = h * .45; geo.r = Math.min(w * .24, h * .15);
    $('mgface').style.setProperty('--cy', geo.cy + 'px'); $('mgface').style.setProperty('--fd', (geo.r * 1.5) + 'px');
    APPS.forEach(function (id, i) { POS[id] = { x: w * (.125 + i * .25), y: top + 22 + (i === 0 || i === 3 ? 14 : 0) }; });
    var colTop = top + 110, colBot = geo.cy + geo.r * 1.45, step;
    step = (colBot - colTop) / Math.max(1, LEFT.length - 1);
    LEFT.forEach(function (id, i) { POS[id] = { x: w * .16, y: colTop + i * step }; });
    step = (colBot - colTop) / Math.max(1, RIGHT.length - 1);
    RIGHT.forEach(function (id, i) { POS[id] = { x: w * .84, y: colTop + i * step }; });
    var mgY = geo.cy + geo.r * 1.75;
    POS['core.modelgate'] = { x: w / 2, y: mgY };
    ['model.8080', 'model.8081', 'model.8082', 'model.8083'].forEach(function (id, i) { POS[id] = { x: w * (.13 + i * .246), y: mgY + 38 }; });
    var rows = Math.ceil(BELOW.length / 3), y0 = mgY + 78, rs = Math.max(26, Math.min(34, (bottom - 40 - y0) / Math.max(1, rows)));
    BELOW.forEach(function (id, i) { POS[id] = { x: w * (.2 + (i % 3) * .3), y: y0 + Math.floor(i / 3) * rs }; });
    POS.aurora = { x: geo.cx, y: geo.cy };
    draw(); edges();
  }

  /* ---------------------------------------------------------------- nodes and edges (DOM: real text, real taps) */
  var sel = '';
  function label(n) { return String(n.name).replace(/\s*\(.*?\)\s*/g, ' ').trim(); }
  function draw() {
    var box = $('mgnodes'), h = '';
    ORG.nodes.forEach(function (n) {
      if (n.id === 'aurora' || !POS[n.id]) return;
      var p = pulse[n.id], s = p ? p.state : n.runs === 'dormant' ? 'DORMANT' : 'IDLE', app = n.kind === 'app';
      h += '<div class="mgn ' + s + (app ? ' app' : '') + (/^model\.80/.test(n.id) ? ' row' : '') + (sel === n.id ? ' sel' : '') + '" data-n="' + n.id + '" style="left:' + POS[n.id].x + 'px;top:' + POS[n.id].y + 'px"'
        + ' aria-label="' + esc(label(n) + ': ' + s.toLowerCase()) + '"><i></i><b>' + esc(label(n)) + '</b>' + (app ? '<small>' + esc(s === 'IDLE' || s === 'OK' ? 'check and open' : s.toLowerCase()) + '</small>' : '') + '</div>';
    });
    box.innerHTML = h;
    /* a long name never leaves the screen */
    var w = innerWidth;
    Array.prototype.forEach.call(box.children, function (el) {
      var r = el.getBoundingClientRect(), dx = r.left < 4 ? 4 - r.left : r.right > w - 4 ? (w - 4) - r.right : 0;
      if (dx) el.style.left = (parseFloat(el.style.left) + dx) + 'px';
    });
  }
  function edges() {
    var svg = $('mgsvg'), h = '';
    ORG.edges.forEach(function (e) {
      var a = POS[e.from], b = POS[e.to]; if (!a || !b) return;
      var hot = sel && (e.from === sel || e.to === sel);
      h += '<line' + (hot ? ' class="hot"' : '') + ' x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>';
    });
    svg.innerHTML = h;
  }
  function paint() {
    draw(); edges(); setFace();
    var c = { OK: 0, LATE: 0, NEVER: 0, FAILING: 0, DORMANT: 0, IDLE: 0, OFF: 0 };
    ORG.nodes.forEach(function (n) { var p = pulse[n.id]; var s = p ? p.state : n.runs === 'dormant' ? 'DORMANT' : 'IDLE'; c[s] = (c[s] || 0) + 1; });
    var h = health || {}, r = h.repairs, bar = '<span><b>Health</b> ' + esc(h.summary || 'waiting for Core') + '</span>'
      + '<span><b>Pulse</b> ' + c.OK + ' ran well · ' + (c.LATE + c.NEVER) + ' late · ' + c.FAILING + ' failing · ' + c.DORMANT + ' dormant · ' + (c.IDLE + c.OFF) + ' idle or off</span>'
      + (r && r.rate != null ? '<span><b>Repairs</b> ' + r.worked + ' of ' + (r.worked + r.failed + r.open) + ' worked (30 days)</span>' : '');
    var pb = $('pbcard');
    if (pb) bar += '<span><button type="button" data-g="pb">' + (pb.classList.contains('mgshow') ? 'Hide the playbooks' : 'Something waits for you: playbooks') + '</button></span>';
    $('mgbar').innerHTML = bar;
    if (sheetFor) sheet(sheetFor, true);
  }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------------------------------------------------------------- sheets: one made for each kind of part */
  var sheetFor = '';
  function ago(ms) { var m = Math.round(ms / 60000); return m < 2 ? 'just now' : m < 120 ? m + ' min ago' : m < 2880 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; }
  var APPNAME = { 'app.chat': 'chat', 'app.gaming': 'gaming', 'app.parallel': 'parallel', 'app.nullcloud': 'nullcloud' };
  function appIssues(id) {
    var app = APPNAME[id], out = [];
    ((health && health.items) || []).forEach(function (it) {
      var t = (String(it.id) + ' ' + String(it.title)).toLowerCase();
      if (t.indexOf(app) >= 0 || t.indexOf(label(NODE[id]).toLowerCase()) >= 0) out.push(it);
    });
    var p = pulse[id]; if (p && (p.state === 'FAILING' || p.state === 'LATE')) out.push({ title: p.say, level: 2 });
    return out;
  }
  function launch(id) {
    var ok = false; try { if (N && N.launch) ok = !!N.launch(APPNAME[id]); } catch (e) { }
    try { if (W.MeridianBus) MeridianBus.record('evr.log', { app: 'core', level: ok ? 'info' : 'warn', msg: 'open ' + APPNAME[id] + (ok ? ' after its check' : ': it did not open') }); } catch (e) { }
    return ok;
  }
  function sheet(id, repaint) {
    var n = NODE[id]; if (!n) return;
    sheetFor = id; sel = id; if (!repaint) { draw(); edges(); }
    var p = pulse[id] || {}, b = p.beat || null, s = p.state || (n.runs === 'dormant' ? 'DORMANT' : 'IDLE');
    var h = '<button class="x" data-g="close">Close</button><h3>' + esc(n.name) + '</h3><div class="k">' + esc(n.kind + ' · ' + n.home + ' · runs ' + n.runs) + '</div>'
      + '<p>' + esc(n.manual) + '</p>';
    var now = s === 'DORMANT' ? 'It exists in the code and does not run yet.' : s === 'OFF' ? 'Switched off in settings.'
      : p.say ? p.say : b && b.at ? 'Last ran ' + ago(Date.now() - b.at) + (b.note ? ': ' + b.note : '') + (b.ok ? '.' : ', and failed.')
      : n.runs === 'on-demand' ? 'It runs when something uses it; no run reported yet.' : 'No run reported yet.';
    h += '<p class="st">' + esc(now) + '</p>';
    if (b && b.err) h += '<div class="li"><span>Last error</span><span>' + esc(b.err) + (b.errAt ? ' (' + ago(Date.now() - b.errAt) + ')' : '') + '</span></div>';
    if (b && b.ms) h += '<div class="li"><span>Took</span><span>' + (b.ms < 1000 ? b.ms + ' ms' : (b.ms / 1000).toFixed(1) + ' s') + '</span></div>';
    var deps = (n.depends || []).map(function (d) { return NODE[d] ? label(NODE[d]) : d; });
    var by = ORG.edges.filter(function (e) { return e.to === id; }).map(function (e) { return NODE[e.from] ? label(NODE[e.from]) : e.from; });
    if (deps.length) h += '<div class="li"><span>Depends on</span><span>' + esc(deps.join(', ')) + '</span></div>';
    if (by.length) h += '<div class="li"><span>Needed by</span><span>' + esc(by.join(', ')) + '</span></div>';
    h += '<div class="row">';
    if (APPNAME[id]) {
      var iss = appIssues(id);
      if (iss.length) { h += '</div><p class="st">Before you go in: ' + esc(iss.map(function (x) { return x.title; }).join(' ')) + '</p><div class="row"><button class="go" data-g="open" data-a="' + id + '">Open anyway</button><button data-g="health">Open Health</button>'; }
      else h += '<button class="go" data-g="open" data-a="' + id + '">Open ' + esc(label(n)) + '</button>';
    }
    if (n.repair && (s === 'LATE' || s === 'FAILING' || s === 'NEVER')) h += '<button class="go" data-g="repair" data-a="' + id + '">Repair</button>';
    /* Core's own controls, where they belong (they were the blocks of Core's second page) */
    if (id === 'core.elevation') h += '<button data-g="core" data-a="helper">Connect or disconnect</button><button data-g="sheet" data-a="pair">Pair</button><button data-g="core" data-a="wireless">Wireless debugging</button><button data-g="sheet" data-a="log">Activity log</button>';
    if (id === 'core.memgov') h += '<button data-g="core" data-a="ram">Release RAM</button>';
    if (id === 'core.phone') h += '<button data-g="core" data-a="phone">Memory now</button>';
    if (id === 'core.page') h += '<button data-g="core" data-a="update">Check for an update</button><button data-g="core" data-a="test">Self-test</button><button data-g="sheet" data-a="family">Family</button><button data-g="settings">Settings</button>';
    if (id === 'core.health' || id === 'core.trust') h += '<button data-g="health">Open Health</button>';
    h += '<button data-g="aurora" data-a="' + id + '">Ask Aurora</button></div><div id="mgout"></div>';
    if (said.id !== id) said = { id: '', t: '' };
    $('mgsheet').innerHTML = h; $('mgsheet').classList.add('on'); if (said.t) $('mgout').innerHTML = '<p>' + esc(said.t) + '</p>';
  }
  function closeSheet() { sheetFor = ''; sel = ''; $('mgsheet').classList.remove('on'); draw(); edges(); }
  var said = { id: '', t: '' };
  function out(t) { said = { id: sheetFor, t: t }; var o = $('mgout'); if (o) o.innerHTML = '<p>' + esc(t) + '</p>'; }
  function coreDo(what) {
    try {
      if (what === 'helper') { var i = JSON.parse(N && N.coreInfo ? N.coreInfo() : 'null'); if (!i) return out('Only inside the app.'); N.coreAction(i.phase === 'CONNECTED' ? 'stop' : 'start', ''); return out(i.phase === 'CONNECTED' ? 'Disconnecting…' : 'Connecting…'); }
      if (what === 'wireless' || what === 'update') { if (!N || !N.coreAction) return out('Only inside the app.'); N.coreAction(what, ''); return out(what === 'update' ? 'Looking for an update…' : 'Opening Wireless debugging…'); }
      if (what === 'phone') { var f = JSON.parse(N && N.coreInfo ? N.coreInfo() : 'null'); if (!f || !f.total) return out('Only inside the app.'); return out((f.avail / 1073741824).toFixed(1) + ' GB free of ' + (f.total / 1073741824).toFixed(1) + ' GB. CPU clusters and the GPU clock, with their changes, are on Chat\'s Phone page.'); }
      if (what === 'ram') { var r = JSON.parse(N && N.releaseRam ? N.releaseRam() : 'null'); return out(!r || !r.ok ? 'Needs the helper running.' : '+' + Math.max(0, (r.after - r.before) / 1048576).toFixed(0) + ' MB released.'); }
      if (what === 'test') { var rows = JSON.parse(N && N.selfTest ? N.selfTest() : 'null'); if (!rows) return out('Only inside the app.'); var bad = rows.filter(function (x) { return !x.ok; }); return out(rows.length - bad.length + ' of ' + rows.length + ' passed' + (bad.length ? ': ' + bad[0].n + ': ' + bad[0].d : '.')); }
    } catch (e) { out('That did not work: ' + e.message); }
  }
  root.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#mgface')) { try { if (W.MeridianAurora) MeridianAurora.open(); } catch (er) { } return; }
    var g = t.closest('[data-g]');
    if (g) {
      var k = g.getAttribute('data-g'), a = g.getAttribute('data-a');
      if (k === 'pb') { var c = $('pbcard'); if (c) c.classList.toggle('mgshow'); paint(); }
      else if (k === 'close') closeSheet();
      else if (k === 'open') { if (!launch(a)) out(label(NODE[a]) + ' did not open: it is not installed, or Android stopped it.'); }
      else if (k === 'repair') { out('Repairing…'); setTimeout(function () { var r = null; try { r = JSON.parse(N.maint('repair', JSON.stringify({ id: 'beat:' + a }))); } catch (er) { } out(r ? (r.outcome || (r.ok ? 'PASS' : 'FAIL')) + ': ' + (r.note || r.why || '') : 'Only inside the app.'); poll(); }, 30); }
      else if (k === 'core') coreDo(a);
      else if (k === 'sheet') { if (W.MeridianCorePage && MeridianCorePage.sheet) MeridianCorePage.sheet(a); }
      else if (k === 'settings' || k === 'health') { var gr = $('gear'); if (gr) gr.click(); if (k === 'health') setTimeout(function () { var m = $('mbox'); if (m && m.scrollIntoView) m.scrollIntoView({ block: 'start' }); }, 300); }
      else if (k === 'aurora') { try { MeridianAurora.hear('what does the ' + label(NODE[a]).toLowerCase() + ' do', true); } catch (er) { } }
      return;
    }
    var nd = t.closest('.mgn');
    if (nd) {
      var id = nd.getAttribute('data-n');
      /* an app: Core checks it first; all green opens it at once, otherwise its sheet says what is wrong */
      if (APPNAME[id] && !appIssues(id).length) { sel = id; draw(); if (launch(id)) return; }
      sheet(id);
    }
  });

  /* ---------------------------------------------------------------- the three layers, one small shader */
  var cv = $('mgc'), gl = null;
  try { gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
  var prog = null, uRes, uT, uC, uEq, uLow, quad;
  var VS = '#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var FS = '#version 300 es\nprecision highp float;in vec2 uv;out vec4 o;uniform vec2 res;uniform float t;uniform vec3 c;uniform float eq[64];uniform float low;\n' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}\n' +
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}\n' +
    'void main(){vec2 px=uv*res;vec2 q=(px-c.xy)/c.z;float r=length(q);float an=atan(q.y,q.x);\n' +
    /* 1 background: deep space, faint nebula, stars */
    ' vec2 sp=px/res.y;vec3 col=vec3(.012,.008,.03)+vec3(.09,.03,.16)*fbm(sp*2.2+vec2(t*.004,0.))*.9+vec3(.12,.06,.02)*fbm(sp*3.1-vec2(0.,t*.003))*.35;\n' +
    ' float s=h(floor(px*.5));col+=vec3(.8,.8,1.)*step(.9975,s)*(.5+.5*sin(t*1.5+s*80.));\n' +
    /* 2 the black hole: lensed accretion disk (gold and violet), a dark core */
    ' float lens=1./(1.+.5/max(r*r,.04));vec2 lq=q*lens;float lr=length(lq);\n' +
    ' float sw=an+t*.06+2.6/(lr+.25);float disk=exp(-pow((lr-1.55)*1.25,2.))*(.55+.45*fbm(vec2(sw*2.5,lr*3.)));\n' +
    ' float arc=exp(-pow((r-1.18)*7.,2.))*(.6+.4*sin(an*3.-t*.4));\n' +
    ' vec3 dc=mix(vec3(1.,.66,.25),vec3(.62,.32,1.),.5+.5*sin(sw*1.5));col+=dc*disk*1.25+vec3(1.,.82,.55)*arc*.9;\n' +
    /* 3 the rim: a breathing event horizon and the equalizer ring (only real beats lift it) */
    ' float br=1.+.025*sin(t*.9)*(1.-low);float hz=exp(-pow((r-1.02*br)*26.,2.));col+=vec3(1.,.86,.62)*hz*1.4;\n' +
    ' float k=fract((an+3.14159265)/6.2831853)*64.;int bi=int(k);float e=eq[bi];float bar=step(.25,fract(k))*step(fract(k),.75);\n' +
    ' float L=1.08+.06+.5*e;col+=mix(vec3(.7,.45,1.),vec3(1.,.8,.4),e)*bar*step(1.1,r)*step(r,L)*(.18+e*1.1);\n' +
    ' col*=smoothstep(.86,1.0,r);\n' +   /* the hole itself: black */
    ' o=vec4(1.-exp(-col*1.3),1.);}';
  function sh(ty, src) { var s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  if (gl) {
    try {
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      uRes = gl.getUniformLocation(prog, 'res'); uT = gl.getUniformLocation(prog, 't'); uC = gl.getUniformLocation(prog, 'c'); uEq = gl.getUniformLocation(prog, 'eq'); uLow = gl.getUniformLocation(prog, 'low');
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); prog = null; cv.style.background = 'radial-gradient(circle at 50% 45%,#000 18%,#2a1650 24%,#0a0614 60%)'; });
    } catch (e) { prog = null; }
  }
  if (!prog) cv.style.background = 'radial-gradient(circle at 50% 45%,#000 18%,#2a1650 24%,#0a0614 60%)';   /* no WebGL2: a still picture, the graph works */
  var dpr = 1, t0 = performance.now(), raf = 0, lastF = 0;
  function size() {
    var p = prefs(); dpr = Math.min(W.devicePixelRatio || 1, p.level === 'low' ? 1 : 1.5);
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); layout();
  }
  function frame(now) {
    raf = 0; if (D.hidden || !visible) return;
    var low = prefs().level === 'low', off = motionOff();
    if (now - lastF < (low ? 66 : 33)) { raf = requestAnimationFrame(frame); return; }   /* 30 fps, 15 on low */
    lastF = now;
    for (var i = 0; i < 64; i++) bars[i] *= .94;
    if (prog) {
      gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(prog);
      gl.uniform2f(uRes, cv.width, cv.height); gl.uniform1f(uT, off ? 0 : (now - t0) / 1000);
      gl.uniform3f(uC, geo.cx * dpr, (innerHeight - geo.cy) * dpr, geo.r * dpr * .8); gl.uniform1fv(uEq, bars); gl.uniform1f(uLow, low ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (!off || bars.some(function (x) { return x > .01; })) raf = requestAnimationFrame(frame);
  }
  var visible = true;
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }
  addEventListener('resize', size); D.addEventListener('visibilitychange', function () { if (!D.hidden) { poll(); wake(); } else Object.keys(vids).forEach(function (k) { vids[k].pause(); }); shownFace = ''; });
  D.body.classList.add('mg-on');
  ['gl', 'labels', 'nogl'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'none'; });   /* the four-portal menu is gone */
  try { if (W.hubPause) W.hubPause(); } catch (e) { }
  size(); poll(); wake(); setInterval(function () { poll(); wake(); }, 6000);
  W.MeridianGraph = { poll: poll, sheet: sheet, close: closeSheet, nodes: function () { return ORG.nodes.length; }, positions: function () { return POS; }, face: function () { return face; },
    back: function () { if (sheetFor) { closeSheet(); return true; } return false; },
    show: function (on) { visible = on !== false; root.style.display = visible ? '' : 'none'; if (visible) wake(); } };

})();
