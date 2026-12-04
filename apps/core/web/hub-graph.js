/* Meridian Core's one page (3.0.32, docs/plans/living-meridian.md section 4): the living system, in depth.
   One camera, one world. In its centre a black hole, ray-traced: light bends around it, the accretion disk runs behind it and
   over it, faster towards the centre, brighter on the side that comes at you, the photon ring breathes. Aurora is inside it:
   her face comes out of the dark of the event horizon, the disk passes in front of her.
   Around it every part of the family from the organism table (docs/ports.json "organism", MeridianBus.organism()) floats as a
   glass window in its own ring (guards, ports and Core's services above the disk, learning, stores and the models under it),
   near ones large and sharp, far ones small and faint, the ones behind the hole swallowed by it. Each window is tied to the
   hole by a living thread that turns with the disk. When a part really beats (its pulse in Health's state), a train of light
   runs down its thread and the hole eats it: the disk flares where it went in. Nothing moves along a thread without a real
   beat; with nothing running the threads only breathe.
   A finger turns the whole system, the phone's tilt gives it parallax. Tap a part: a sheet made for it (what it is, how it
   is, its last run and error, its real repair, Core's own controls where they belong). Tap an app: Core checks it first, and
   opens it when all is green. Tap the hole: Aurora answers. */
(function () {
  'use strict';
  var D = document, W = window, N = W.HubNative || null;
  if (W.MeridianGraph) return;

  /* ---------------------------------------------------------------- data */
  var ORG = { nodes: [], edges: [] };
  try { if (W.MeridianBus && MeridianBus.organism) ORG = MeridianBus.organism(); } catch (e) { }
  var NODE = {}; ORG.nodes.forEach(function (n) { NODE[n.id] = n; });
  var pulse = {}, health = null, lastAt = {}, face = 'good';
  var flares = new Float32Array(48), sparks = [];   /* sparks: the light trains on the threads; flares: where the hole ate them */
  function signal(id, bad) { for (var k = 0; k < 14; k++) sparks.push({ id: id, s: -k * .035, bad: !!bad }); wake(); }
  function state() {
    var s = null;
    try { s = JSON.parse(N && N.maint ? N.maint('state', '{}') : (W.MeridianData && MeridianData.maint ? MeridianData.maint('state', '{}') : 'null')); } catch (e) { s = null; }
    return s;
  }
  function poll() {
    if (D.hidden) return;
    var s = state(); if (!s) { paint(); return; }
    health = s; var now = Date.now(), recent = false;
    (s.pulse || []).forEach(function (p) {
      pulse[p.id] = p;
      var b = p.beat || null, at = b && b.at || 0;
      /* a real new beat sends light down its thread; on opening, so does any beat of the last ten minutes */
      if (at && (lastAt[p.id] ? at > lastAt[p.id] : now - at < 600000)) signal(p.id, b.ok === false);
      if (at) lastAt[p.id] = at;
      if (at && now - at < 20000) recent = true;
    });
    face = s.needYou ? 'calm' : recent ? 'think' : 'good';
    paint();
  }

  /* ---------------------------------------------------------------- page */
  var css = [
    '#mg{position:fixed;inset:0;z-index:2;overflow:hidden;background:#020107;color:#f4efff;font-family:system-ui,-apple-system,Roboto,sans-serif;-webkit-tap-highlight-color:transparent;touch-action:none;-webkit-user-select:none;user-select:none}',
    '#mgface{position:absolute;left:0;top:0;width:10px;height:10px;border-radius:50%;overflow:hidden;pointer-events:none;will-change:transform}',
    '#mgface video{position:absolute;left:-8%;top:-8%;width:116%;height:116%;object-fit:cover;opacity:0;transition:opacity 1.4s}',
    '#mgface video.on{opacity:1}',
    '#mgc,#mgt{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
    '#mgw{position:absolute;inset:0;pointer-events:none}',
    '.mgn{position:absolute;left:0;top:0;pointer-events:auto;box-sizing:border-box;display:flex;align-items:center;gap:7px;padding:5px 10px 5px 8px;border-radius:12px;cursor:pointer;',
    ' background:linear-gradient(140deg,rgba(255,255,255,.15),rgba(255,255,255,.035) 46%,rgba(130,90,255,.08));border:1px solid rgba(255,255,255,.17);',
    ' box-shadow:0 10px 26px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.22),0 0 20px var(--glow,rgba(150,110,255,.14));white-space:nowrap;will-change:transform,opacity;transform-origin:0 0}',
    '.mgn .tx{display:flex;flex-direction:column;gap:2px}',
    '.mgn b{font-size:11px;font-weight:600;letter-spacing:.02em}',
    '.mgn em{font-style:normal;font-size:8px;letter-spacing:.15em;text-transform:uppercase;opacity:.6}',
    '.mgn i{flex:none;width:8px;height:8px;border-radius:50%;background:#7d7a96;box-shadow:0 0 0 3px rgba(255,255,255,.06)}',
    '.mgn.OK{--glow:rgba(70,220,160,.22)}.mgn.OK i{background:#46e0a0;box-shadow:0 0 10px #46e0a0}',
    '.mgn.LATE,.mgn.NEVER{--glow:rgba(255,180,70,.3)}.mgn.LATE i,.mgn.NEVER i{background:#ffb347;box-shadow:0 0 10px #ffb347}',
    '.mgn.FAILING{--glow:rgba(255,77,109,.5);border-color:rgba(255,90,120,.6)}.mgn.FAILING i{background:#ff4d6d;box-shadow:0 0 12px #ff4d6d}',
    '.mgn.OFF i{background:transparent;border:1px solid #9a96b3}',
    '.mgn.DORMANT{border-style:dashed;background:rgba(255,255,255,.03);box-shadow:none}.mgn.DORMANT i{background:transparent;border:1px dashed #9a96b3;box-shadow:none}',
    '.mgn.far{filter:blur(.7px)}.mgn.far em{display:none}',
    '.mgn.app{flex-direction:column;gap:4px;width:calc(25vw - 8px);justify-content:center;padding:9px 4px;border-radius:17px;border-color:rgba(205,170,255,.45);background:linear-gradient(140deg,rgba(175,125,255,.36),rgba(50,25,110,.32) 60%,rgba(255,200,120,.1))}',
    '.mgn.app b{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase}.mgn.app .tx{align-items:center}.mgn.app em{letter-spacing:.08em}',
    '.mgn.sel{border-color:#ffd08a;box-shadow:0 0 30px rgba(255,190,90,.6),inset 0 1px 0 rgba(255,255,255,.3)}',
    '#mgbar{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:3;display:flex;gap:6px 12px;flex-wrap:wrap;justify-content:center;',
    ' font-size:11px;padding:9px 14px;border-radius:16px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(140deg,rgba(255,255,255,.1),rgba(255,255,255,.02));box-shadow:0 10px 30px rgba(0,0,0,.5)}',
    '#mgbar span{opacity:.88}#mgbar b{font-weight:600;color:#ffd9a0}',
    '#mgbar button{font:inherit;color:#ffce78;background:none;border:0;padding:0;text-decoration:underline}',
    'body.mg-on #pbcard{display:none}body.mg-on #pbcard.mgshow{display:block;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 70px);max-height:60%;overflow:auto;z-index:5}',
    '#mgsheet{position:absolute;left:0;right:0;bottom:0;max-height:72%;overflow:auto;z-index:6;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 18px);touch-action:pan-y;-webkit-user-select:text;user-select:text;',
    ' border-radius:24px 24px 0 0;border-top:1px solid rgba(255,206,120,.55);background:linear-gradient(180deg,rgba(34,20,64,.94),rgba(8,6,18,.98));box-shadow:0 -20px 60px rgba(120,70,255,.25);transform:translateY(105%);transition:transform .3s}',
    '#mgsheet.on{transform:none}',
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
  root.innerHTML = '<div id="mgface"></div><canvas id="mgc"></canvas><canvas id="mgt"></canvas><div id="mgw"></div><div id="mgbar"></div><div id="mgsheet" role="dialog"></div>';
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
      try { if (on) v.play().catch(function () { }); else setTimeout(function () { if (shownFace !== k) v.pause(); }, 1500); } catch (e) { }
    });
  }
  function prefs() { try { return JSON.parse(localStorage.getItem('m-prefs') || '{}') || {}; } catch (e) { return {}; } }
  function motionOff() {   /* the family's Motion setting: full, reduce, or the system's choice */
    var m = prefs().motion; if (m === 'full' || m === 'on') return false; if (m === 'reduce' || m === 'off') return true;
    return !!(W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ---------------------------------------------------------------- the world: where each part floats */
  var APPS = ['app.chat', 'app.gaming', 'app.parallel', 'app.nullcloud'];
  var KINDWORD = { app: 'app', service: 'service', store: 'store', port: 'port', model: 'model', learning: 'learning', guard: 'guard', ui: 'look' };
  var UP = [], LO = [];
  ORG.nodes.forEach(function (n) {
    if (n.kind === 'app' || n.id === 'aurora') return;
    (n.kind === 'learning' || n.kind === 'store' || n.kind === 'model' || /^model\./.test(n.id)) ? LO.push(n.id) : UP.push(n.id);
  });
  /* above the disk there is room for two rings under the apps, under it for five */
  while (UP.length > 12) LO.unshift(UP.pop());
  while (UP.length < 12 && LO.length > 30) UP.push(LO.shift());
  var P3 = {}, PER = 6;
  function rings(list, sign, y0, dy) {
    list.forEach(function (id, i) {
      var ring = Math.floor(i / PER), k = i % PER, n = Math.min(PER, list.length - ring * PER);
      var a = k / n * Math.PI * 2 + ring * .52 + (sign < 0 ? .26 : 0), rad = 3.55 - ring * .1;
      P3[id] = [rad * Math.cos(a), sign * (y0 + ring * dy), rad * Math.sin(a)];
    });
  }
  rings(UP, 1, 3.5, 1.75); rings(LO, -1, 3.55, 1.65);
  P3.aurora = [0, 0, 0];

  /* one camera for the hole and the windows */
  var DIST = 26, FT = .477, SHIFT = .1, RSH = 2.598 / (DIST * FT);
  var cam = { az: .35, el: .15, vaz: 0, gx: 0, gy: 0 }, C = { ro: [0, 0, 0], fw: [0, 0, 0], rt: [0, 0, 0], up: [0, 0, 0] };
  function camera() {
    var az = cam.az + cam.gx, el = Math.max(.03, Math.min(.5, cam.el + cam.gy)), ce = Math.cos(el);
    var ro = [DIST * ce * Math.sin(az), DIST * Math.sin(el), DIST * ce * Math.cos(az)], l = Math.hypot(ro[0], ro[1], ro[2]);
    var fw = [-ro[0] / l, -ro[1] / l, -ro[2] / l], rt = [fw[1] * 0 - fw[2] * 1, fw[2] * 0 - fw[0] * 0, fw[0] * 1 - fw[1] * 0], rl = Math.hypot(rt[0], rt[1], rt[2]);
    rt = [rt[0] / rl, rt[1] / rl, rt[2] / rl];
    var up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
    C.ro = ro; C.fw = fw; C.rt = rt; C.up = up; C.az = az; C.el = el;
  }
  var vw = 1, vh = 1;
  function proj(X) {
    var r = [X[0] - C.ro[0], X[1] - C.ro[1], X[2] - C.ro[2]];
    var z = r[0] * C.fw[0] + r[1] * C.fw[1] + r[2] * C.fw[2];
    var px = (r[0] * C.rt[0] + r[1] * C.rt[1] + r[2] * C.rt[2]) / (z * FT), py = (r[0] * C.up[0] + r[1] * C.up[1] + r[2] * C.up[2]) / (z * FT) + SHIFT;
    return { x: (px / (vw / vh) + 1) / 2 * vw, y: (1 - (py + 1) / 2) * vh, z: z, s: DIST / z };
  }
  function hole() { return { x: vw / 2, y: (1 - (SHIFT + 1) / 2) * vh, r: RSH * vh / 2 }; }

  /* ---------------------------------------------------------------- the windows (DOM: real text, real taps) */
  var sel = '', WIN = {}, SCR = {};
  function label(n) { return String(n.name).replace(/\s*\(.*?\)\s*/g, ' ').trim(); }
  ORG.nodes.forEach(function (n) {
    if (n.id === 'aurora') return;
    var el = D.createElement('div'); el.className = 'mgn'; el.setAttribute('data-n', n.id); el.setAttribute('role', 'button');
    el.innerHTML = '<i></i><span class="tx"><b></b><em></em></span>';
    $('mgw').appendChild(el); WIN[n.id] = { el: el, b: el.querySelector('b'), em: el.querySelector('em'), w: 0, h: 0, cls: '', z: 0 };
  });
  function ago(ms) { var m = Math.round(ms / 60000); return m < 2 ? 'just now' : m < 120 ? m + ' min ago' : m < 2880 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; }
  function stOf(id) { var p = pulse[id], n = NODE[id]; return p ? p.state : n && n.runs === 'dormant' ? 'DORMANT' : 'IDLE'; }
  function draw() {
    Object.keys(WIN).forEach(function (id) {
      var w = WIN[id], n = NODE[id], s = stOf(id), p = pulse[id], b = p && p.beat;
      var word = s === 'OK' ? (b && b.at ? ago(Date.now() - b.at) : 'ok') : s === 'IDLE' ? (n.kind === 'app' ? 'check and open' : 'waiting') : s.toLowerCase();
      var cls = 'mgn ' + s + (n.kind === 'app' ? ' app' : '') + (sel === id ? ' sel' : '') + (w.far ? ' far' : '');
      if (w.cls !== cls) { w.el.className = cls; w.cls = cls; }
      var nm = label(n), em = n.kind === 'app' ? word : KINDWORD[n.kind] + ' · ' + word;
      if (w.b.textContent !== nm) { w.b.textContent = nm; w.w = 0; }
      if (w.em.textContent !== em) { w.em.textContent = em; w.w = 0; }
      w.el.setAttribute('aria-label', nm + ': ' + s.toLowerCase());
    });
  }
  function edges() { wake(); }
  function paint() {
    draw(); setFace();
    var c = { OK: 0, LATE: 0, NEVER: 0, FAILING: 0, DORMANT: 0, IDLE: 0, OFF: 0 };
    ORG.nodes.forEach(function (n) { if (n.id !== 'aurora') c[stOf(n.id)] = (c[stOf(n.id)] || 0) + 1; });
    var h = health || {}, r = h.repairs;
    var bar = '<span><b>' + esc(h.summary || 'Waiting for Core') + '</b></span><span>' + c.OK + ' ran well · ' + (c.LATE + c.NEVER) + ' late · ' + c.FAILING + ' failing · ' + c.DORMANT + ' dormant</span>'
      + (r && r.rate != null ? '<span>Repairs ' + r.worked + ' of ' + (r.worked + r.failed + r.open) + ' worked</span>' : '');
    var pb = $('pbcard');
    if (pb) bar += '<span><button type="button" data-g="pb">' + (pb.classList.contains('mgshow') ? 'Hide the playbooks' : 'Something waits for you: playbooks') + '</button></span>';
    $('mgbar').innerHTML = bar;
    if (sheetFor) sheet(sheetFor, true);
    wake();
  }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------------------------------------------------------------- sheets: one made for each kind of part */
  var sheetFor = '';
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

  /* ---------------------------------------------------------------- touch: a finger turns the system, a tap opens */
  var drag = null, dragged = false, still = 0;
  root.addEventListener('pointerdown', function (e) {
    if (e.target.closest('#mgsheet,#mgbar,#pbcard')) return;
    drag = { x: e.clientX, y: e.clientY, t: performance.now(), az: cam.az, el: cam.el }; dragged = false; cam.vaz = 0;
  });
  addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) > 8) dragged = true;
    if (!dragged) return;
    var now = performance.now(), na = drag.az - dx * .0062;
    cam.vaz = (na - cam.az) / Math.max(8, now - (drag.last || drag.t)) * 1000; drag.last = now;
    cam.az = na; cam.el = Math.max(.03, Math.min(.5, drag.el + dy * .0035)); still = now; wake();
  });
  addEventListener('pointerup', function () { if (drag && dragged) still = performance.now(); drag = null; });
  addEventListener('pointercancel', function () { drag = null; });
  addEventListener('deviceorientation', function (e) {   /* the phone's tilt: a little parallax, never a spin */
    if (e.gamma == null || motionOff()) return;
    cam.gx = Math.max(-.08, Math.min(.08, e.gamma / 400)); cam.gy = Math.max(-.06, Math.min(.06, ((e.beta || 45) - 45) / 600));
  });
  root.addEventListener('click', function (e) {
    if (dragged) { dragged = false; return; }   /* the end of a turn is not a tap */
    var t = e.target;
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
    if (t.closest('#mgsheet,#mgbar')) return;
    var nd = t.closest('.mgn');
    if (nd) {
      var id = nd.getAttribute('data-n');
      /* an app: Core checks it first; all green opens it at once, otherwise its sheet says what is wrong */
      if (APPNAME[id] && !appIssues(id).length) {
        sel = id; draw(); signal(id, false); if (launch(id)) return;
        sheet(id); out(label(NODE[id]) + ' did not open: it is not installed, or Android stopped it. Open tries again.'); return;   /* never a frame in its place */
      }
      sheet(id); return;
    }
    var H = hole();
    if (Math.hypot(e.clientX - H.x, e.clientY - H.y) < H.r * 1.1) { try { if (W.MeridianAurora) MeridianAurora.open(); } catch (er) { } }
  });

  /* ---------------------------------------------------------------- the hole: a ray-traced Schwarzschild lens */
  var cv = $('mgc'), gl = null;
  try { gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  var prog = null, U = {};
  var VS = '#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  function fs(steps) {
    return '#version 300 es\nprecision highp float;in vec2 uv;out vec4 o;\n' +
      'uniform vec2 res;uniform float t;uniform vec3 cam;uniform float ft;uniform float shift;uniform float rsh;uniform float fl[48];uniform float aur;\n' +
      '#define RIN 2.6\n#define ROUT 7.6\n' +
      'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n' +
      'float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}\n' +
      'float fb(vec3 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n3(p);p=p*2.07+vec3(1.7,9.2,3.1);a*=.5;}return v;}\n' +
      'vec3 sky(vec3 d){vec3 c=vec3(.004,.003,.012);float a=fb(d*2.3+vec3(3.));float b=fb(d*3.1-vec3(5.));\n' +
      ' c+=vec3(.2,.06,.36)*pow(a,3.)*1.6+vec3(.34,.16,.05)*pow(b,4.)*1.3;\n' +
      ' vec3 q=d*150.;vec3 id=floor(q);float hh=h3(id);vec3 f=fract(q)-.5;\n' +
      ' c+=mix(vec3(.75,.8,1.),vec3(1.,.85,.7),fract(hh*7.))*step(.982,hh)*smoothstep(.32,0.,length(f))*(.55+.45*sin(t*1.7+hh*90.))*1.8;return c;}\n' +
      'vec4 disk(vec3 c,float rr,vec3 v,float flare){\n' +
      ' float w=t*2.2/pow(rr,1.5);mat2 R=mat2(cos(w),-sin(w),sin(w),cos(w));vec2 rc=R*c.xz;\n' +
      ' float n=fb(vec3(rc*1.15,rr*2.4))*.65+fb(vec3(rc*3.4,rr*7.))*.35;\n' +
      ' float x=(rr-RIN)/(ROUT-RIN);float dens=smoothstep(0.,.05,x)*smoothstep(1.,.38,x)*(.25+1.05*n);\n' +
      ' vec3 hot=mix(vec3(1.,.97,.9),vec3(1.,.66,.26),smoothstep(0.,.3,x));vec3 cc=mix(hot,vec3(.58,.3,1.),smoothstep(.3,1.,x));\n' +
      ' vec3 vel=normalize(vec3(-c.z,0.,c.x));float dop=max(.3,1.+.5*dot(vel,-normalize(v)));dop=dop*dop;\n' +
      ' float I=dens*dop*(1.+3.*flare)*(1.45-x);return vec4(cc*I*1.05,clamp(dens*.82,0.,1.));}\n' +
      'void main(){vec2 p=uv*2.-1.;p.x*=res.x/res.y;vec2 q=p-vec2(0.,shift);\n' +
      ' float sa=atan(-q.y,q.x);float k=fract(sa/6.2831853+1.)*48.;int i0=int(k)%48;int i1=(i0+1)%48;float flare=mix(fl[i0],fl[i1],fract(k));\n' +
      ' float az=cam.x,el=cam.y,Dd=cam.z;vec3 ro=Dd*vec3(cos(el)*sin(az),sin(el),cos(el)*cos(az));\n' +
      ' vec3 fw=normalize(-ro);vec3 rt=normalize(vec3(-fw.z,0.,fw.x));vec3 up=cross(rt,fw);\n' +
      ' vec3 v=normalize(fw+(q.x*rt+q.y*up)*ft);vec3 pos=ro;vec3 hh=cross(pos,v);float h2=dot(hh,hh);\n' +
      ' vec3 col=vec3(0.);float a=0.;bool hit=false;float rmin=1e3;\n' +
      ' for(int i=0;i<' + steps + ';i++){float r2=dot(pos,pos);float r=sqrt(r2);rmin=min(rmin,r);\n' +
      '  float dt=r>3.5?.13*r:.055*r+.02;vec3 acc=-1.5*h2*pos/(r2*r2*r);vec3 np=pos+v*dt+.5*acc*dt*dt;v=normalize(v+acc*dt);\n' +
      '  if(pos.y*np.y<0.){float f=pos.y/(pos.y-np.y);vec3 c=mix(pos,np,f);float rr=length(c.xz);\n' +
      '   if(rr>RIN&&rr<ROUT){vec4 dc=disk(c,rr,v,flare);col+=(1.-a)*dc.rgb;a+=(1.-a)*dc.a;}}\n' +
      '  pos=np;if(dot(pos,pos)<1.){hit=true;break;}if(r>Dd+1.&&dot(pos,v)>0.)break;if(a>.985)break;}\n' +
      ' float br=.72+.28*sin(t*.8);\n' +
      ' if(!hit){float ring=exp(-pow((rmin-1.53)*7.5,2.));col+=(1.-a)*(sky(v)+vec3(1.,.82,.55)*ring*(1.1*br+2.2*flare));}\n' +
      ' float ra=length(q)/rsh;\n' +
      ' float rim=exp(-pow((ra-1.)*14.,2.))*(.35*br+1.4*flare);col+=vec3(1.,.78,.48)*rim*(1.-a);\n' +
      ' vec3 m=1.-exp(-col*1.1);\n' +
      /* inside the horizon the canvas opens, so Aurora's face (under it) shows through the dark, the disk still in front of her */
      ' float through=aur*smoothstep(1.02,.6,ra)*(1.-a);\n' +
      ' o=vec4(m,1.-through);}';
  }
  function sh(ty, src) { var s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function build(steps) {
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs(steps))); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    ['res', 't', 'cam', 'ft', 'shift', 'rsh', 'fl', 'aur'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); });
    var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return p;
  }
  var STILL_BG = 'radial-gradient(circle at 50% 45%,transparent 15%,#3a1d10 19%,#ffb35a 21%,#7a3cff 26%,#1a0c36 38%,#020107 62%)';
  if (gl) {
    try { prog = build(prefs().level === 'low' ? 64 : 96); } catch (e) { prog = null; try { console.warn('Core page: ' + e.message); } catch (er) { } }
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); prog = null; cv.style.background = STILL_BG; });
    cv.addEventListener('webglcontextrestored', function () { try { prog = build(prefs().level === 'low' ? 64 : 96); cv.style.background = ''; wake(); } catch (e) { } });
  }
  if (!prog) cv.style.background = STILL_BG;   /* no WebGL2: a still picture; the windows, threads and sheets all work */

  /* ---------------------------------------------------------------- threads and the light that runs down them */
  var tc = $('mgt'), tx = tc.getContext('2d'), tdpr = 1;
  var COL = { OK: [70, 224, 160], LATE: [255, 180, 71], NEVER: [255, 180, 71], FAILING: [255, 77, 109], OFF: [150, 145, 180], IDLE: [170, 140, 255], DORMANT: [120, 110, 160] };
  var SWIRL = 1.25;
  function curve(P, H, s) {   /* a thread spirals in with the disk, flattening into its plane as it falls */
    var dx = P.x - H.x, dy = P.y - H.y, r0 = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx);
    var e = H.r * .98, rr = e + (r0 - e) * Math.pow(1 - s, 1.35), a = a0 + SWIRL * s * s, sq = .42 + .58 * Math.pow(1 - s, .7);
    return { x: H.x + Math.cos(a) * rr, y: H.y + Math.sin(a) * rr * sq, a: a };
  }
  function threads(time, dt) {
    var H = hole();
    tx.setTransform(tdpr, 0, 0, tdpr, 0, 0); tx.clearRect(0, 0, vw, vh); tx.globalCompositeOperation = 'lighter'; tx.lineCap = 'round';
    /* the family's own links, faint, bright for the part in hand */
    ORG.edges.forEach(function (e) {
      var A = SCR[e.from], B = SCR[e.to]; if (!A || !B) return;
      var hot = sel && (e.from === sel || e.to === sel);
      if (!hot && (A.hid || B.hid)) return;
      tx.strokeStyle = hot ? 'rgba(255,208,138,.75)' : 'rgba(190,160,255,.05)'; tx.lineWidth = hot ? 1.3 : 1;
      tx.beginPath(); tx.moveTo(A.x, A.y); tx.quadraticCurveTo((A.x + B.x) / 2 + (A.y - B.y) * .12, (A.y + B.y) / 2 + (B.x - A.x) * .12, B.x, B.y); tx.stroke();
    });
    Object.keys(SCR).forEach(function (id, i) {
      var P = SCR[id], s = stOf(id), c = COL[s] || COL.IDLE, hot = sel === id;
      var al = (s === 'DORMANT' ? .05 : s === 'IDLE' || s === 'OFF' ? .1 : .2) * (P.hid ? .35 : 1) * (hot ? 3.5 : 1) * (.7 + .3 * Math.sin(time * 1.1 + i * 1.9)) * Math.min(1.2, P.s);
      var end = curve(P, H, 1), g = tx.createLinearGradient(P.x, P.y, end.x, end.y);
      g.addColorStop(0, 'rgba(' + c + ',' + al.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,200,120,' + Math.min(.9, al * 1.6).toFixed(3) + ')');
      tx.strokeStyle = g; tx.lineWidth = hot ? 1.6 : 1; tx.setLineDash(s === 'DORMANT' ? [3, 5] : []);
      tx.beginPath(); for (var j = 0; j <= 22; j++) { var q = curve(P, H, j / 22); if (j) tx.lineTo(q.x, q.y); else tx.moveTo(q.x, q.y); } tx.stroke();
    });
    tx.setLineDash([]);
    /* sparks: fast near the hole, eaten at its edge */
    for (var k = sparks.length - 1; k >= 0; k--) {
      var sp = sparks[k], P = SCR[sp.id]; if (!P) { sparks.splice(k, 1); continue; }
      sp.s += dt * (.18 + 1.5 * Math.max(0, sp.s) * Math.max(0, sp.s));
      if (sp.s >= 1) {
        var en = curve(P, H, 1), ang = Math.atan2(en.y - H.y, en.x - H.x), idx = Math.floor(((ang / (Math.PI * 2)) + 1) % 1 * 48);
        for (var m = -2; m <= 2; m++) { var j2 = (idx + m + 48) % 48; flares[j2] = Math.min(1.4, flares[j2] + (m ? .05 : .11)); }
        sparks.splice(k, 1); continue;
      }
      if (sp.s < 0) continue;
      var c2 = sp.bad ? '255,90,120' : '255,226,170';
      for (var tr = 0; tr < 3; tr++) {
        var ss = sp.s - tr * .02; if (ss < 0) break;
        var q2 = curve(P, H, ss), rad = (2.2 - tr * .5) * (1 - ss * .4);
        tx.fillStyle = 'rgba(' + c2 + ',' + (.9 - tr * .28) + ')'; tx.beginPath(); tx.arc(q2.x, q2.y, rad, 0, 6.2832); tx.fill();
        if (!tr) { tx.fillStyle = 'rgba(' + c2 + ',.12)'; tx.beginPath(); tx.arc(q2.x, q2.y, rad * 4, 0, 6.2832); tx.fill(); }
      }
    }
    var keep = Math.pow(.25, dt); for (var f = 0; f < 48; f++) flares[f] *= keep;
  }

  /* ---------------------------------------------------------------- one frame: camera, windows, threads, the hole */
  function place(time) {
    var H = hole();
    Object.keys(WIN).forEach(function (id, i) {
      var w = WIN[id], X = P3[id], ai = APPS.indexOf(id), P;
      var bob = motionOff() ? 0 : Math.sin(time * .55 + i * 1.7) * .14;
      if (!w.w) { w.w = w.el.offsetWidth; w.h = w.el.offsetHeight; }
      if (ai >= 0) P = { x: (ai + .5) / 4 * vw + Math.sin(C.az + ai) * 5, y: 96 + bob * 20 + (ai === 1 || ai === 2 ? -6 : 6), z: DIST - 6, s: 1.3 };   /* the apps: always in reach */
      else if (!X) return; else P = proj([X[0], X[1] + bob, X[2]]);
      var sc = ai >= 0 ? 1 : Math.max(.42, Math.min(1, .42 + (P.s - .87) / (1.16 - .87) * .58)), hw = w.w * sc / 2, hh = w.h * sc / 2;
      var x = Math.max(hw + 4, Math.min(vw - hw - 4, P.x)), y = ai >= 0 ? P.y : Math.max(hh + 126, Math.min(vh - hh - 76, P.y));
      var behind = P.z > DIST && Math.hypot(x - H.x, y - H.y) < H.r * 1.25;
      var need = /^(FAILING|LATE|NEVER)$/.test(stOf(id)) || sel === id;   /* what needs you is never lost in the back */
      if (need && ai < 0) { sc = Math.max(sc, .85); hw = w.w * sc / 2; hh = w.h * sc / 2; behind = false; }
      var far = !need && P.z > DIST + 1.2, op = behind ? .12 : far ? .3 + .5 * Math.min(1, (DIST + 3.6 - P.z) / 2.4) : 1;
      if (w.far !== far) { w.far = far; w.cls = ''; }
      w.el.style.transform = 'translate3d(' + (x - hw).toFixed(1) + 'px,' + (y - hh).toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
      w.el.style.opacity = op.toFixed(2);
      var zi = String(Math.round(2000 - P.z * 40)); if (w.z !== zi) { w.el.style.zIndex = zi; w.z = zi; }
      SCR[id] = { x: x, y: y, z: P.z, s: P.s, hid: behind };
    });
    var F = $('mgface').style, d = H.r * 2;
    F.width = F.height = d + 'px';
    F.transform = 'translate3d(' + (H.x - H.r) + 'px,' + (H.y - H.r) + 'px,0) scale(' + (1 + (motionOff() ? 0 : .012 * Math.sin(time * .7))).toFixed(4) + ')';
  }
  var rs = 1, t0 = performance.now(), raf = 0, lastF = 0, visible = true;
  function size() {
    vw = innerWidth; vh = innerHeight;
    /* the family's pixel rule: the phone's own pixels up to FHD (1080 on the short side); the Motion level is the owner's knob, nothing lowers it on its own */
    var lv = prefs().level, fhd = Math.min(W.devicePixelRatio || 1, 1080 / Math.min(vw, vh)); rs = lv === 'low' ? fhd * .5 : lv === 'mid' ? fhd * .75 : fhd;
    cv.width = Math.round(vw * rs); cv.height = Math.round(vh * rs);
    tdpr = fhd; tc.width = Math.round(vw * tdpr); tc.height = Math.round(vh * tdpr);
    Object.keys(WIN).forEach(function (id) { WIN[id].w = 0; });
    camera(); place(0); wake();
  }
  var fps = { t0: 0, n: 0, now: 0 };
  function frame(now) {
    raf = 0; if (D.hidden || !visible) return;
    var low = prefs().level === 'low', off = motionOff(), gap = low ? 50 : 33;
    if (now - lastF < gap) { raf = requestAnimationFrame(frame); return; }
    var dt = lastF ? Math.min(.1, (now - lastF) / 1000) : .033;
    lastF = now; fps.n++; if (now - fps.t0 >= 2000) { fps.now = fps.t0 ? Math.round(fps.n * 1000 / (now - fps.t0)) : 0; fps.t0 = now; fps.n = 0; }
    var time = off ? 0 : (now - t0) / 1000;
    if (!drag) {   /* it turns by itself, slowly; a flick keeps turning and fades; a sheet holds it still */
      if (Math.abs(cam.vaz) > .002) { cam.az += cam.vaz * dt; cam.vaz *= Math.pow(.12, dt); }
      else if (!off && !sheetFor && now - still > 5000) cam.az += .028 * dt;
    }
    camera(); place(time); threads(time, dt);
    if (prog) {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U.res, cv.width, cv.height); gl.uniform1f(U.t, time);
      gl.uniform3f(U.cam, C.az, C.el, DIST); gl.uniform1f(U.ft, FT); gl.uniform1f(U.shift, SHIFT); gl.uniform1f(U.rsh, RSH);
      gl.uniform1fv(U.fl, flares); gl.uniform1f(U.aur, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    var busy = sparks.length || drag || Math.abs(cam.vaz) > .002 || flares.some(function (x) { return x > .01; });
    if (!off || busy) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && visible && !D.hidden) raf = requestAnimationFrame(frame); }
  addEventListener('resize', size);
  D.addEventListener('visibilitychange', function () {
    if (!D.hidden) { poll(); shownFace = ''; setFace(); wake(); } else Object.keys(vids).forEach(function (k) { vids[k].pause(); });
  });
  D.body.classList.add('mg-on');
  ['gl', 'labels', 'nogl'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'none'; });   /* the four-portal menu is gone */
  try { if (W.hubPause) W.hubPause(); } catch (e) { }
  draw(); size(); poll(); wake(); setInterval(function () { poll(); wake(); }, 6000);
  W.MeridianGraph = { poll: poll, sheet: sheet, close: closeSheet, nodes: function () { return ORG.nodes.length; }, face: function () { return face; },
    screen: function () { return SCR; }, fps: function () { return { fps: fps.now, w: cv.width, h: cv.height, cap: prefs().level === 'low' ? 20 : 30 }; }, sparks: function () { return sparks.length; }, gl: function () { return !!prog; }, turn: function (d) { cam.az += d; wake(); },
    back: function () { if (sheetFor) { closeSheet(); return true; } return false; },
    show: function (on) { visible = on !== false; root.style.display = visible ? '' : 'none'; if (visible) wake(); } };
})();
