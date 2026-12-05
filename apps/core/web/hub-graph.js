/* Meridian Core's one page (3.0.32, docs/plans/living-meridian.md section 4; the owner's Living System Graph Master Spec).
   Two worlds and a black hole between them.
   Outside, a stable map (the owner's sketch): the four apps on top, privilege and protection on the left, care and
   services on the right, ModelGate and the four model ports below, the phone's real numbers at the bottom. Each card is
   a domain of the organism (docs/ports.json "organism", MeridianBus.organism()) and holds the parts that belong to it.
   In the middle the hole (hub-hole.js): a vortex of fibres, a horizon of light gaps that open where something really
   happened, every card tied to it by a bundle of fibres that carries light when one of its parts beats.
   Spread two fingers over it and the camera flies into the funnel, through the horizon, into the world inside: learning
   and knowledge, the Knowledge Tree in its middle, made of light, turned with a finger; the parts that live there around it.
   Pinch, or Back, and you come out again. Nothing moves along a fibre without a real beat; a part is grey until it has
   one; planned parts say planned. Every one of the 43 parts is on exactly one card (onepagetest checks it).
   Tap a card: a sheet made for that part (what it is, how it is, its last run and error, its real repair, Core's own
   controls where they belong) and the other parts on the card. Tap an app: Core checks it first and opens it when green. */
(function () {
  'use strict';
  var D = document, W = window, N = W.HubNative || null;
  if (W.MeridianGraph) return;

  /* ---------------------------------------------------------------- data */
  var ORG = { nodes: [], edges: [] };
  try { if (W.MeridianBus && MeridianBus.organism) ORG = MeridianBus.organism(); } catch (e) { }
  var NODE = {}; ORG.nodes.forEach(function (n) { NODE[n.id] = n; });
  var pulse = {}, health = null, lastAt = {}, phone = null;
  var flares = new Float32Array(48), sparks = [], isparks = [], codeLit = new Float32Array(48);
  var CODE = W.MERIDIAN_CODE || null, SLOT = {}, FIRST = {};   /* the code field: each part with code has a slot (0..47) and its lines in the atlas */
  if (CODE) { var ns = 0; Object.keys(CODE.nodes).forEach(function (id) { if (ns < 48) SLOT[id] = ns++; }); }
  function state() {
    var s = null;
    try { s = JSON.parse(N && N.maint ? N.maint('state', '{}') : (W.MeridianData && MeridianData.maint ? MeridianData.maint('state', '{}') : 'null')); } catch (e) { s = null; }
    return s;
  }
  /* 3.0.33 the 6-second look is cheap: read, compare, and repaint only what changed (a repaint every 6 s, with a burst of
     full-size frames for the sparks, was the cut every few seconds, Motion off included) */
  var lastRaw = '';
  function settle() {   /* Motion off: the lights of the last news fade one step at each look, one still frame each */
    var any = lit > .02; lit *= .25;
    for (var i = 0; i < 48; i++) { if (flares[i] > .01 || codeLit[i] > .02) any = true; flares[i] *= .25; codeLit[i] *= .25; }
    if (any) wake();
  }
  function poll() {
    if (D.hidden) return;
    var ri = '', rs = '', rm = '';
    try { ri = N && N.coreInfo ? String(N.coreInfo()) : 'null'; rs = N && N.coreStatus ? String(N.coreStatus()) : 'null'; } catch (e) { }
    try { rm = N && N.maint ? String(N.maint('state', '{}')) : (W.MeridianData && MeridianData.maint ? String(MeridianData.maint('state', '{}')) : 'null'); } catch (e) { }
    if (ri + '|' + rs + '|' + rm === lastRaw) { if (motionOff()) settle(); return; }
    lastRaw = ri + '|' + rs + '|' + rm;
    try { phone = { info: JSON.parse(ri || 'null'), st: JSON.parse(rs || 'null') }; } catch (e) { phone = null; }
    var s = null; try { s = JSON.parse(rm || 'null'); } catch (e) { s = null; }
    if (!s) { paint(); return; }
    health = s; var now = Date.now();
    (s.pulse || []).forEach(function (p) {
      pulse[p.id] = p;
      var b = p.beat || null, at = b && b.at || 0;
      /* a real new beat sends light down its card's fibres; on opening, so does any beat of the last ten minutes */
      if (at && (lastAt[p.id] ? at > lastAt[p.id] : now - at < 600000)) signal(p.id, b.ok === false);
      if (at) lastAt[p.id] = at;
    });
    paint();
  }

  /* ---------------------------------------------------------------- the map: domains, each a card */
  var OUT = [   /* side: t top, l left, r right, b bottom */
    { id: 'chat', side: 't', app: 1, title: 'Chat', sub: 'Models · Ports', parts: ['app.chat'] },
    { id: 'gaming', side: 't', app: 1, title: 'Gaming', sub: 'Posture · Online off', parts: ['app.gaming'] },
    { id: 'parallel', side: 't', app: 1, title: 'Parallel', sub: 'Termux · Engineer', parts: ['app.parallel'] },
    { id: 'nullcloud', side: 't', app: 1, title: 'NullCloud', sub: 'Library · Knowledge', parts: ['app.nullcloud'] },
    { id: 'elev', side: 'l', icon: 'layers', title: 'Elevation', sub: 'Helper · Termux jobs', parts: ['core.elevation', 'core.work'] },
    { id: 'vpn', side: 'l', icon: 'shield', title: 'Online off', sub: 'Network guard', parts: ['core.vpn'] },
    { id: 'posture', side: 'l', icon: 'gauge', title: 'Game posture', sub: 'Profiles · Thermal', parts: ['core.posture'] },
    { id: 'mem', side: 'l', icon: 'chip', title: 'Memory guard', sub: 'RAM · Phone telemetry', parts: ['core.memgov', 'core.phone'] },
    { id: 'gate', side: 'l', icon: 'key', title: 'Learn Gate', sub: 'Gate · Roster', parts: ['core.learngate', 'core.roster'] },
    { id: 'ports', side: 'l', icon: 'ports', title: 'Family data', sub: 'Typed ports · TLM PRM CMD EVR', parts: ['core.data'] },
    { id: 'health', side: 'r', icon: 'pulse', title: 'Health', sub: 'Findings · Deep check', parts: ['core.health', 'core.deepcheck'] },
    { id: 'care', side: 'r', icon: 'cycle', title: 'Caretaker', sub: 'Upkeep · Refresh', parts: ['core.caretaker', 'core.refresh'] },
    { id: 'doctor', side: 'r', icon: 'cross', title: 'Doctor', sub: 'Diagnose · Fixer', parts: ['doctor', 'parallel.fixer'] },
    { id: 'search', side: 'r', icon: 'lens', title: 'Search by meaning', sub: 'Embeddings · Index', parts: ['core.search'] },
    { id: 'auralis', side: 'r', icon: 'wave', title: 'Auralis', sub: 'Ears and voice', parts: ['core.auralis'] },
    { id: 'page', side: 'r', icon: 'eye', title: "Core's page", sub: 'Page · Look and motion', parts: ['core.page', 'ui.shell'] },
    { id: 'gate8', side: 'b', icon: 'stack', title: 'ModelGate', sub: 'Routing · Queue · Model client', parts: ['core.modelgate', 'models.client'], wide: 1 },
    { id: 'm0', side: 'b', model: 1, title: '8080', sub: 'Main (Chat)', parts: ['model.8080'] },
    { id: 'm1', side: 'b', model: 1, title: '8081', sub: 'Helper', parts: ['model.8081'] },
    { id: 'm2', side: 'b', model: 1, title: '8082', sub: 'Format', parts: ['model.8082'] },
    { id: 'm3', side: 'b', model: 1, title: '8083', sub: 'NullCloud', parts: ['model.8083'] }
  ];
  var IN = [   /* the world inside: learning and knowledge, around the tree */
    { id: 'tree', pos: [.5, .1], icon: 'tree', title: 'Knowledge Tree', sub: 'Cards · Library', parts: ['knowledge', 'core.library'], wide: 1 },
    { id: 'mind', pos: [.2, .25], icon: 'brain', title: 'Mind', sub: 'Core memory', parts: ['core.mind'] },
    { id: 'trust', pos: [.8, .25], icon: 'seal', title: 'Trust Ledger', sub: 'Decisions · Score', parts: ['core.trust'] },
    { id: 'reason', pos: [.17, .4], icon: 'node', title: 'Reasoner', sub: 'Retrieval', parts: ['core.reasoner'] },
    { id: 'arms', pos: [.83, .4], icon: 'fork', title: 'Choice learner', sub: 'Bandit arms', parts: ['core.arms'] },
    { id: 'epis', pos: [.17, .55], icon: 'film', title: 'Episodes', sub: 'Runs and outcomes', parts: ['core.episodes'] },
    { id: 'sync', pos: [.83, .55], icon: 'cycle', title: 'Learning sync', sub: 'Across the family', parts: ['learn'] },
    { id: 'daily', pos: [.2, .72], icon: 'sun', title: 'Daily learning', sub: 'Once a day', parts: ['core.learndaily'] },
    { id: 'mined', pos: [.8, .72], icon: 'grid', title: 'Mined templates', sub: 'Parallel', parts: ['parallel.mining'] },
    { id: 'planned', pos: [.5, .86], icon: 'dots', title: 'Planned', sub: 'Rule mining · Change detector · Ranker', parts: ['core.mining', 'core.detector', 'core.ranker'], wide: 1 }
  ];
  var DOM_OF = {};
  OUT.concat(IN).forEach(function (d) { d.parts.forEach(function (id) { DOM_OF[id] = d; }); });
  var RANK = { FAILING: 6, LATE: 5, NEVER: 5, OK: 3, OFF: 2, IDLE: 1, DORMANT: 0 };
  function stOf(id) { var p = pulse[id], n = NODE[id]; return p ? p.state : n && n.runs === 'dormant' ? 'DORMANT' : 'IDLE'; }
  function domState(d) {
    var best = 'DORMANT', r = -1;
    d.parts.forEach(function (id) { var s = stOf(id); if ((RANK[s] || 0) > r) { r = RANK[s] || 0; best = s; } });
    return best;
  }
  var SCOL = { OK: [.3, .95, .65], LATE: [1, .65, .2], NEVER: [1, .65, .2], FAILING: [1, .25, .35], OFF: [.5, .48, .62], IDLE: [.6, .38, 1], DORMANT: [.35, .32, .5] };
  function signal(id, bad) {
    if (SLOT[id] != null) codeLit[SLOT[id]] = 1;   /* its own code lights up */
    var d = DOM_OF[id]; if (!d) return;
    var o = OUT.indexOf(d), i = IN.indexOf(d), list = o >= 0 ? sparks : isparks, k = o >= 0 ? o : i;
    if (k < 0) return;
    if (motionOff()) { if (o >= 0) eat({ k: k }); else lit = Math.min(1, lit + .3); still1 = true; wake(); return; }   /* Motion off: the light is shown, not flown */
    for (var j = 0; j < 12; j++) list.push({ k: k, s: -j * .035, bad: !!bad });
    wake();
  }

  /* ---------------------------------------------------------------- page */
  var GOLD = 'rgba(255,196,120,';
  var css = [
    '#mg{position:fixed;inset:0;z-index:2;overflow:hidden;background:#020107;color:#f4efff;font-family:system-ui,-apple-system,Roboto,sans-serif;-webkit-tap-highlight-color:transparent;touch-action:none;-webkit-user-select:none;user-select:none}',
    '#mgc{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
    '#mgw,#mgi{position:absolute;inset:0;pointer-events:none}',
    '.mgn{position:absolute;left:0;top:0;pointer-events:auto;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:7px 12px 7px 6px;border-radius:12px;cursor:pointer;',
    ' background:linear-gradient(150deg,rgba(40,24,70,.82),rgba(12,8,26,.86) 55%,rgba(28,16,48,.82));',
    ' border:1px solid ' + GOLD + '.42);box-shadow:0 0 0 1px rgba(0,0,0,.6),0 6px 22px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,230,190,.18),0 0 16px var(--glow,rgba(170,110,255,.16));',
    ' will-change:transform,opacity;transform-origin:50% 50%}',
    '.mgn .ic{flex:none;width:23px;height:23px;display:grid;place-items:center;clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%);background:linear-gradient(160deg,' + GOLD + '.55),rgba(120,70,200,.35))}',
    '.mgn .ic svg{width:13px;height:13px;stroke:#ffe6c0;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}',
    '.mgn .tx{display:flex;flex-direction:column;gap:2px;min-width:0}',
    /* 3.0.33 a name is never cut: it takes a second line when the phone's text is large */
    '.mgn b{font-size:10.8px;font-weight:650;letter-spacing:0;line-height:1.15;white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.mgn em{font-style:normal;font-size:8.6px;opacity:.62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.mgn i.st{position:absolute;right:6px;top:6px;width:7px;height:7px;border-radius:50%;background:#8b86a8}',
    '.mgn.OK{--glow:rgba(70,230,160,.18)}.mgn.OK i.st{background:#46e0a0;box-shadow:0 0 8px #46e0a0}',
    '.mgn.LATE,.mgn.NEVER{--glow:rgba(255,170,60,.35);border-color:rgba(255,180,80,.7)}.mgn.LATE i.st,.mgn.NEVER i.st{background:#ffb347;box-shadow:0 0 8px #ffb347}',
    '.mgn.FAILING{--glow:rgba(255,70,100,.5);border-color:rgba(255,90,120,.8)}.mgn.FAILING i.st{background:#ff4d6d;box-shadow:0 0 10px #ff4d6d}',
    '.mgn.OFF i.st{background:transparent;border:1px solid #9a96b3}',
    '.mgn.DORMANT{border-style:dashed;border-color:rgba(200,190,230,.3);opacity:.8}.mgn.DORMANT i.st{background:transparent;border:1px dashed #9a96b3}',
    '.mgn.DORMANT em::before{content:"planned · ";color:#c9b8ff}',
    '.mgn.sel{border-color:#ffd08a;box-shadow:0 0 28px rgba(255,190,90,.55),inset 0 1px 0 rgba(255,255,255,.3)}',
    /* the apps: medallions */
    '.mgn.app{flex-direction:column;justify-content:center;gap:3px;width:calc(25vw - 6px);max-width:120px;height:86px;padding:10px 4px 8px;border-radius:44px 44px 16px 16px;text-align:center;',
    ' background:radial-gradient(circle at 50% 22%,rgba(190,130,255,.55),rgba(60,25,120,.55) 45%,rgba(10,6,24,.9) 75%);border:1px solid rgba(220,180,255,.55)}',
    '.mgn.app .orb{width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff6e6,#ffbe6a 30%,#8a4dff 70%,transparent 72%);box-shadow:0 0 18px rgba(255,190,110,.8),0 0 40px rgba(150,90,255,.6)}',
    '.mgn.app b{font-size:11px;letter-spacing:.14em;text-transform:uppercase;display:block;white-space:nowrap;overflow:visible}.mgn.app em{font-size:8.5px;display:block;white-space:nowrap}.mgn.app .tx{align-items:center}',
    '.mgn.app i.st{right:50%;margin-right:-3px;top:4px}',
    '.mgn.model{flex-direction:column;align-items:center;gap:2px;width:calc(23vw - 6px);max-width:110px;padding:7px 4px 6px;text-align:center}',
    '.mgn.model b{font-size:14px;letter-spacing:.04em}.mgn.model .tx{align-items:center}',
    '.mgn.model .eq{display:flex;gap:2px;align-items:flex-end;height:12px;margin-top:3px}.mgn.model .eq s{display:block;width:3px;border-radius:1px;background:linear-gradient(#ffd08a,#8a4dff);opacity:.85}',
    '#mghint{position:absolute;left:50%;transform:translateX(-50%);font-size:9px;line-height:1.35;letter-spacing:.14em;text-transform:uppercase;text-align:center;color:rgba(255,220,170,.55);pointer-events:none;white-space:normal;transition:opacity .4s}',
    '#mgbar{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:3;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;',
    ' padding:9px 10px;border-radius:16px;border:1px solid ' + GOLD + '.35);background:linear-gradient(150deg,rgba(40,24,70,.85),rgba(10,6,22,.9));box-shadow:0 10px 30px rgba(0,0,0,.5);transition:opacity .3s}',
    '#mgbar .t{display:flex;flex-direction:column;align-items:center;gap:1px;font-size:9px;letter-spacing:.12em;text-transform:uppercase;opacity:.9}#mgbar .t b{font-size:13px;letter-spacing:0;text-transform:none;color:#ffe0b0}',
    '#mgbar .t small{font-size:8.5px;letter-spacing:.02em;text-transform:none;opacity:.6}',
    '#mgbar .line{grid-column:1/-1;display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px;font-size:10.5px;margin-top:4px;padding-top:6px;border-top:1px solid rgba(255,255,255,.08)}',
    '#mgbar .line b{color:#ffd9a0}#mgbar button{font:inherit;color:#ffce78;background:none;border:0;padding:0;text-decoration:underline}',
    'body.mg-on #pbcard{display:none}body.mg-on #pbcard.mgshow{display:block;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 110px);max-height:60%;overflow:auto;z-index:5}',
    '#mgsheet{position:absolute;left:0;right:0;bottom:0;max-height:72%;overflow:auto;z-index:6;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 18px);touch-action:pan-y;-webkit-user-select:text;user-select:text;',
    ' border-radius:24px 24px 0 0;border-top:1px solid rgba(255,206,120,.55);background:linear-gradient(180deg,rgba(34,20,64,.96),rgba(8,6,18,.98));box-shadow:0 -20px 60px rgba(120,70,255,.25);transform:translateY(105%);transition:transform .3s}',
    '#mgsheet.on{transform:none}',
    '#mgsheet h3{margin:0;font-size:15px;letter-spacing:.06em}#mgsheet .k{font-size:10px;letter-spacing:.2em;text-transform:uppercase;opacity:.6;margin:2px 0 10px}',
    '#mgsheet p{font-size:13px;line-height:1.5;margin:8px 0;opacity:.92}#mgsheet .st{font-weight:600}',
    '#mgsheet .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
    '#mgsheet button{height:38px;padding:0 14px;border-radius:19px;border:1px solid rgba(255,214,140,.45);background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:13px}',
    '#mgsheet button.go{background:linear-gradient(90deg,#7b4dff,#c58bff);border-color:transparent;color:#fff}',
    '#mgsheet .x{float:right;height:30px}',
    '#mgsheet .parts{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 4px}#mgsheet .parts button{height:30px;font-size:12px}#mgsheet .parts button.on{border-color:#ffd08a;background:rgba(255,200,120,.15)}',
    '#mgsheet .li{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:12.5px}#mgsheet .li span:last-child{opacity:.7;text-align:right}'
  ].join('\n');
  var st = D.createElement('style'); st.textContent = css; D.head.appendChild(st);
  var root = D.createElement('div'); root.id = 'mg';
  root.innerHTML = '<canvas id="mgc"></canvas><div id="mgw"></div><div id="mgi"></div><div id="mghint">spread two fingers to go inside</div><div id="mgbar"></div><div id="mgsheet" role="dialog"></div>';
  /* 3.0.33 the family status dot sits in the header, top left, opposite the settings button */
  (function () { var tl = D.createElement('div'); tl.id = 'mgtl'; tl.style.cssText = 'position:fixed;left:max(12px,env(safe-area-inset-left));top:calc(env(safe-area-inset-top,0px) + 12px);z-index:5'; D.body.appendChild(tl);
    var go = function () { if (W.MeridianWatch && MeridianWatch.dock) MeridianWatch.dock(tl); }; if (W.MeridianWatch) go(); else setTimeout(go, 0); })();
  D.body.insertBefore(root, D.body.firstChild);
  var $ = function (id) { return D.getElementById(id); };
  function prefs() { try { return JSON.parse(localStorage.getItem('m-prefs') || '{}') || {}; } catch (e) { return {}; } }
  function motionOff() {   /* the family's Motion setting: full, reduce, or the system's choice */
    var m = prefs().motion; if (m === 'full' || m === 'on') return false; if (m === 'reduce' || m === 'off') return true;
    return !!(W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  var ICON = {
    layers: '<path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="m3 13 9 5 9-5"/>', shield: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/>',
    gauge: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="m12 16 4-5"/>', chip: '<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
    key: '<circle cx="8" cy="14" r="4"/><path d="m11 11 9-9M17 5l2 2"/>', ports: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h8M6 8v8M18 8v8M8 18h8"/>',
    pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"/>', cycle: '<path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    cross: '<path d="M12 4v16M4 12h16"/><circle cx="12" cy="12" r="9"/>', lens: '<circle cx="11" cy="11" r="6"/><path d="m16 16 5 5"/>',
    wave: '<path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 11v2"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    stack: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>', tree: '<path d="M12 21v-8M12 13 7 8M12 13l5-5M12 9V3M7 8 4 6M17 8l3-2"/>',
    brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 3 5 3 3 0 0 0 5 2V4a3 3 0 0 0-3 0zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-3 5 3 3 0 0 1-5 2"/>',
    seal: '<circle cx="12" cy="10" r="6"/><path d="m9 15-2 6 5-3 5 3-2-6"/>', node: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 12h5l5-5M12 12l5 5"/>',
    fork: '<path d="M6 3v6a6 6 0 0 0 12 0V3M12 15v6"/>', film: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 5v14M16 5v14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
    grid: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/>',
    dots: '<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24">' + (ICON[k] || ICON.dots) + '</svg>'; }

  /* the cards: built once, each keeps its part ids; a card is opened by its first part */
  function build(list, box) {
    list.forEach(function (d, i) {
      var el = D.createElement('div'); el.className = 'mgn' + (d.app ? ' app' : '') + (d.model ? ' model' : '');
      el.setAttribute('data-n', d.parts[0]); el.setAttribute('data-d', d.id); el.setAttribute('role', 'button');
      el.innerHTML = (d.app ? '<span class="orb"></span>' : d.model ? '' : '<span class="ic">' + svg(d.icon) + '</span>')
        + '<span class="tx"><b>' + esc(d.title) + '</b><em>' + esc(d.sub) + '</em>' + (d.model ? '<span class="eq">' + '<s></s>'.repeat(7) + '</span>' : '') + '</span><i class="st"></i>';
      box.appendChild(el); d.el = el; d.i = i; d.cls = '';
    });
  }
  build(OUT, $('mgw')); build(IN, $('mgi'));
  var sel = '';
  function label(n) { return String(n.name).replace(/\s*\(.*?\)\s*/g, ' ').trim(); }
  function ago(ms) { var m = Math.round(ms / 60000); return m < 2 ? 'just now' : m < 120 ? m + ' min ago' : m < 2880 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; }
  function draw() {
    OUT.concat(IN).forEach(function (d) {
      var s = domState(d), cls = 'mgn ' + s + (d.app ? ' app' : '') + (d.model ? ' model' : '') + (d.parts.indexOf(sel) >= 0 ? ' sel' : '');
      if (cls !== d.cls) { d.el.className = cls; d.cls = cls; }
      d.el.setAttribute('aria-label', d.title + ': ' + s.toLowerCase());
      if (d.model) {   /* the model's bars: its last run, not a fake meter: a beat in the last minute fills them, older ones fade */
        var p = pulse[d.parts[0]], b = p && p.beat, age = b && b.at ? (Date.now() - b.at) / 60000 : 1e9, lvl = Math.max(0, 1 - age / 30);
        Array.prototype.forEach.call(d.el.querySelectorAll('.eq s'), function (x, j) { x.style.height = (2 + lvl * (4 + 6 * Math.abs(Math.sin(j * 1.7 + (b ? b.at : 0))))).toFixed(1) + 'px'; });
      }
    });
  }
  function edges() { wake(); }
  function gb(x) { return (x / 1073741824).toFixed(1); }
  var lastBar = '';
  function paint() {
    draw();
    var c = { OK: 0, LATE: 0, NEVER: 0, FAILING: 0, DORMANT: 0, IDLE: 0, OFF: 0 };
    ORG.nodes.forEach(function (n) { if (n.id !== 'aurora') c[stOf(n.id)] = (c[stOf(n.id)] || 0) + 1; });
    var h = health || {}, r = h.repairs, inf = phone && phone.info || {}, stt = phone && phone.st || {};
    var gpu = '—', gpuS = 'needs the helper', cl = '—';
    /* 3.0.32 Now, Limit and Hardware max in words (MClock.text), as the old blocks page said them; an older Core build answers
       two lines (the clock and the current cap) and its hardware max is said to need the next build */
    try { if (stt.gpu && W.MClock) {
      var raw = String(stt.gpu), mc = MClock.parse(raw), rows = /^G[NLT]\|/m.test(raw), gc = rows ? mc.gpu : null;
      if (!rows) { var pl = raw.split('\n'), gn = MClock.mhz(pl[0]), gl2 = MClock.mhz(pl[1]); if (gn || gl2) gc = { now: gn, limit: gl2, hw: 0 }; }
      if (gc && gc.now) { gpu = gc.now; gpuS = MClock.text ? MClock.text(gc, rows ? '' : 'needs the next Core build') : 'MHz now'; }
      if (mc.cpu && mc.cpu.length) cl = mc.cpu.length;
    } } catch (e) { }
    var up = inf.phase === 'CONNECTED';
    var bar = '<div class="t">RAM<b>' + (inf.total ? gb(inf.avail) : '—') + '</b><small>' + (inf.total ? 'GB free of ' + gb(inf.total) : 'inside the app') + '</small></div>'
      + '<div class="t">GPU<b>' + gpu + '</b><small>' + gpuS + '</small></div>'
      + '<div class="t">CPU<b>' + cl + '</b><small>' + (cl === '—' ? 'needs the helper' : 'clusters') + '</small></div>'
      + '<div class="t">Helper<b>' + (up ? 'on' : inf.phase ? 'off' : '—') + '</b><small>' + (up ? 'connected' : 'elevation') + '</small></div>'
      + '<div class="line"><span><b>' + esc(h.summary || 'Waiting for Core') + '</b></span><span>' + c.OK + ' ran well · ' + (c.LATE + c.NEVER) + ' late · ' + c.FAILING + ' failing · ' + c.DORMANT + ' planned</span>'
      + (r && r.rate != null ? '<span>Repairs ' + r.worked + ' of ' + (r.worked + r.failed + r.open) + ' worked</span>' : '')
      + (CODE ? '<span>Code ' + CODE.lines.toLocaleString('en-US') + ' lines</span>' : '');
    var pb = $('pbcard');
    if (pb) bar += '<span><button type="button" data-g="pb">' + (pb.classList.contains('mgshow') ? 'Hide the playbooks' : 'Something waits for you: playbooks') + '</button></span>';
    if (bar !== lastBar) { lastBar = bar; $('mgbar').innerHTML = bar + '</div>'; }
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
    var dm = DOM_OF[id];   /* the other parts on the same card */
    if (dm && dm.parts.length > 1) h += '<div class="parts">' + dm.parts.map(function (pid) { return '<button type="button" data-g="part" data-a="' + pid + '"' + (pid === id ? ' class="on"' : '') + '>' + esc(label(NODE[pid])) + '</button>'; }).join('') + '</div>';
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
    if (id === 'core.posture') h += '<button data-g="core" data-a="prio-high">High priority</button><button data-g="core" data-a="prio-normal">Normal priority</button>';   /* 3.0.32 from the old blocks page: High keeps Meridian awake and in front for long model runs */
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
      if (what === 'prio-high' || what === 'prio-normal') { if (!N || !N.coreAction) return out('Only inside the app.'); N.coreAction('priority', what === 'prio-high' ? 'high' : 'normal'); return out(what === 'prio-high' ? 'High priority: Meridian stays awake and in front for long model runs.' : 'Normal priority.'); }
      if (what === 'wireless' || what === 'update') { if (!N || !N.coreAction) return out('Only inside the app.'); N.coreAction(what, ''); return out(what === 'update' ? 'Looking for an update…' : 'Opening Wireless debugging…'); }
      if (what === 'phone') { var f = JSON.parse(N && N.coreInfo ? N.coreInfo() : 'null'); if (!f || !f.total) return out('Only inside the app.'); return out((f.avail / 1073741824).toFixed(1) + ' GB free of ' + (f.total / 1073741824).toFixed(1) + ' GB. CPU clusters and the GPU clock, with their changes, are on Chat\'s Phone page.'); }
      if (what === 'ram') { var r = JSON.parse(N && N.releaseRam ? N.releaseRam() : 'null'); return out(!r || !r.ok ? 'Needs the helper running.' : '+' + Math.max(0, (r.after - r.before) / 1048576).toFixed(0) + ' MB released.'); }
      if (what === 'test') { var rows = JSON.parse(N && N.selfTest ? N.selfTest() : 'null'); if (!rows) return out('Only inside the app.'); var bad = rows.filter(function (x) { return !x.ok; }); return out(rows.length - bad.length + ' of ' + rows.length + ' passed' + (bad.length ? ': ' + bad[0].n + ': ' + bad[0].d : '.')); }
    } catch (e) { out('That did not work: ' + e.message); }
  }

  /* ---------------------------------------------------------------- where everything stands (stable; only the zoom moves it) */
  var G = { cx: 0, cy: 0, r: 0, tx: 0, ty: 0, vw: 1, vh: 1 }, BASE = {};
  function layout() {
    var vw = G.vw = innerWidth, vh = G.vh = innerHeight;
    var bh = $('mgbar').offsetHeight || 96, barTop = vh - 10 - bh;
    G.cx = vw / 2; G.cy = vh * .43; G.r = Math.min(vw * .18, vh * .095);
    /* 3.0.33 the portals start under the settings button, whatever the phone's text size */
    var gr = $('gear') ? $('gear').getBoundingClientRect() : null, nc = DOM_OF['app.nullcloud'], nh = nc && nc.el ? nc.el.offsetHeight : 0;
    var appY = Math.max(96, vh * .115, gr && gr.bottom > 0 ? gr.bottom + 10 + nh / 2 - 8 : 0);
    var modY = barTop - 34, gateY = modY - 56, sideTop = appY + 82, sideBot = gateY - 50;
    var sw = Math.min(156, vw * .335), lefts = OUT.filter(function (d) { return d.side === 'l'; }), rights = OUT.filter(function (d) { return d.side === 'r'; });
    OUT.forEach(function (d) {
      var b;
      if (d.side === 't') { var k = ['chat', 'gaming', 'parallel', 'nullcloud'].indexOf(d.id); b = { x: vw * (.125 + k * .25), y: appY + (k === 1 || k === 2 ? -8 : 8), ax: 0, ay: 1 }; }
      else if (d.side === 'l' || d.side === 'r') {
        var col = d.side === 'l' ? lefts : rights, i = col.indexOf(d), y = sideTop + (sideBot - sideTop) * (i / Math.max(1, col.length - 1));
        b = { x: d.side === 'l' ? 8 + sw / 2 : vw - 8 - sw / 2, y: y, ax: d.side === 'l' ? 1 : -1, ay: 0, w: sw };
      }
      else if (d.wide) b = { x: vw / 2, y: gateY, ax: 0, ay: -1, w: Math.min(260, vw * .62) };
      else { var m = ['m0', 'm1', 'm2', 'm3'].indexOf(d.id); b = { x: vw * (.125 + m * .25), y: modY, ax: 0, ay: -1 }; }
      if (b.w) d.el.style.width = b.w + 'px';
      BASE[d.id] = b;
    });
    G.tx = vw / 2; G.ty = vh * .52;
    IN.forEach(function (d) { var w = d.wide ? Math.min(250, vw * .6) : Math.min(150, vw * .36); BASE[d.id] = { x: Math.max(w / 2 + 6, Math.min(vw - w / 2 - 6, vw * d.pos[0])), y: vh * d.pos[1], w: w }; d.el.style.width = BASE[d.id].w + 'px'; });
    OUT.concat(IN).forEach(function (d) { d.w = d.el.offsetWidth; d.h = d.el.offsetHeight; });
    /* the hint sits inside the dark of the hole, never over a card */
    var hn = $('mghint'); hn.style.width = Math.round(G.r * 1.5) + 'px'; hn.style.top = (G.cy + G.r * .3) + 'px';
    layN++;
    if (hole) { hole.size(vw, vh, pixels()); codeLay(); }
    wake();
  }
  /* the code districts: a part's 24 lines in three layers of depth, between its card and the hole (inside: the tree) */
  function codeInit() {
    if (!hole || hole.coded || !CODE || !hole.codeText) return false;
    var all = [];
    Object.keys(SLOT).forEach(function (id) { FIRST[id] = all.length; all = all.concat(CODE.nodes[id]); });
    hole.codeText(all); hole.coded = true; return true;
  }
  function codeLay() {
    if (!codeInit() && !(hole && hole.coded)) return;
    var outs = [], ins = [], Fz = 900, Zs = [160, 480, 950], Fs = [.2, .4, .58];
    Object.keys(SLOT).forEach(function (id) {
      var d = DOM_OF[id], b = d && BASE[d.id]; if (!b) return;
      var inside = IN.indexOf(d) >= 0, cx = inside ? G.tx : G.cx, cy = inside ? G.ty + 40 : G.cy, lines = CODE.nodes[id], twin = d.parts.indexOf(id);
      lines.forEach(function (t, j) {
        var L = j % 3, row = Math.floor(j / 3), z = Zs[L], k = Fz / (Fz + z);
        var x = b.x + (cx - b.x) * Fs[L] + (twin ? 34 : 0) * (b.x < cx ? 1 : -1), y = b.y + (cy - b.y) * Fs[L] + (row - 3.5) * 15 * k + (twin ? 9 : 0);
        (inside ? ins : outs).push({ line: FIRST[id] + j, x: x, y: y, z: z, n: SLOT[id], k: row });
      });
    });
    hole.codeLayout('out', outs); hole.codeLayout('inside', ins);
  }
  function pixels() {   /* the family's pixel rule: the phone's own pixels up to FHD; the Motion level is the owner's knob, nothing lowers it on its own */
    var lv = prefs().level, fhd = Math.min(W.devicePixelRatio || 1, 1080 / Math.min(innerWidth, innerHeight));
    return (lv === 'low' ? fhd * .5 : lv === 'mid' ? fhd * .75 : fhd) * DRS.k;
  }
  /* 3.0.33 the way games stay smooth. (1) Even frames: the display's own rhythm, every frame or exactly every second one,
     never "whenever 33 ms passed" (on a 120 Hz screen that gives 33, 41, 33, 41 ms: a judder even at a good average).
     (2) Dynamic resolution: the Motion level sets the ceiling; when frames come late the drawing gets smaller in steps
     of 10% (never below half), and grows back in 5% steps while they come on time. Bloom hides the difference. */
  var DRS = { k: 1, late: 0, ok: 0, n: 0, at: 0 }, vs = { min: 99, t: 0, ms: 16.7 }, tick = 0, still1 = false;
  function vsyncLearn(iv, now) {
    if (iv > 4 && iv < 40) vs.min = Math.min(vs.min, iv);
    if (now - vs.t > 2000) { if (vs.min < 40) vs.ms = vs.min; vs.min = 99; vs.t = now; }
  }
  function drsLearn(iv, every, now) {
    var want = vs.ms * every;   /* after a rest lastF is 0, so a pause never counts as a slow frame */
    if (iv > want * 1.5) DRS.late++; else DRS.ok++;
    if (++DRS.n < 40 && now - DRS.at < 1500) return;
    DRS.at = now; if (DRS.n < 2) { DRS.n = DRS.late = DRS.ok = 0; return; }
    var k0 = DRS.k;
    if (DRS.late > DRS.n / 5) DRS.k = Math.max(.5, Math.round((DRS.k - .1) * 100) / 100);
    else if (DRS.late === 0 && DRS.k < 1) DRS.k = Math.min(1, Math.round((DRS.k + .05) * 100) / 100);
    DRS.n = DRS.late = DRS.ok = 0;
    if (DRS.k !== k0 && hole) hole.size(G.vw, G.vh, pixels());
  }

  /* ---------------------------------------------------------------- the zoom: two fingers, the wheel, Back */
  var Z = 0, ZT = 0, rot = 0, tip = .12, still = 0;
  var ptrs = {}, pinch = null, drag = null, dragged = false;
  function dist() { var k = Object.keys(ptrs); return k.length < 2 ? 0 : Math.hypot(ptrs[k[0]].x - ptrs[k[1]].x, ptrs[k[0]].y - ptrs[k[1]].y); }
  root.addEventListener('pointerdown', function (e) {
    if (e.target.closest('#mgsheet,#mgbar,#pbcard')) return;
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(ptrs).length === 2) { pinch = { d: dist(), z: Z }; drag = null; dragged = true; }
    else { drag = { x: e.clientX, y: e.clientY, rot: rot, tip: tip }; dragged = false; }
  });
  addEventListener('pointermove', function (e) {
    if (!ptrs[e.pointerId]) return;
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (pinch) { var d = dist(); if (pinch.d > 10) { ZT = Z = Math.max(0, Math.min(1, pinch.z + (d / pinch.d - 1) * .85)); wake(); } return; }
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) > 8) dragged = true;
    if (dragged && Z > .85) { rot = drag.rot + dx * .008; tip = Math.max(-.35, Math.min(.55, drag.tip + dy * .004)); still = performance.now(); wake(); }   /* inside, a finger turns the tree */
  });
  function up(e) {
    delete ptrs[e.pointerId];
    if (pinch && Object.keys(ptrs).length < 2) { ZT = pinch.z < .5 ? (Z > .3 ? 1 : 0) : (Z < .7 ? 0 : 1); pinch = null; wake(); }
    if (!Object.keys(ptrs).length) drag = null;
  }
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  root.addEventListener('wheel', function (e) { if (e.target.closest('#mgsheet')) return; ZT = Math.max(0, Math.min(1, ZT - e.deltaY * .0015)); wake(); }, { passive: true });
  function zoomTo(v) { ZT = v ? 1 : 0; wake(); }
  /* 3.0.33 the hole is a way in, not a picture: when the zoom arrives, the inside opens as its own page, the Knowledge tree,
     with Core's learning systems as a constellation of their own beside the branches (tap one for what it does and how it
     went; Open shows its card here). Closing that page flies back out. */
  var insideOpen = false;
  var SYSCOL = { OK: '#46e0a0', LATE: '#ffb347', NEVER: '#ffb347', FAILING: '#ff4d6d', OFF: '#9a96b3', IDLE: '#b9b2d8', DORMANT: '#6f6a88' };
  function systems() {
    var nodes = [{ id: 's:hub', top: true, label: 'Learning systems', color: '#e8be6e', size: 12, info: 'What Core learns with: tap one for what it does and how its last run went', seed: [0, -260, 0] }], links = [];
    IN.forEach(function (d) {
      var worst = d.parts.map(stOf).sort(function (a, b) { return (RANK[b] || 0) - (RANK[a] || 0); })[0] || 'IDLE', p = pulse[d.parts[0]] || {}, b = p.beat || {};
      nodes.push({ id: 's:' + d.id, system: d.id, label: d.title, color: SYSCOL[worst] || '#b9b2d8', size: d.wide ? 9 : 7, breathe: worst === 'OK', quiet: true, seed: 's:hub',
        info: d.sub + ' · ' + worst.toLowerCase() + (b.at ? ' · last run ' + new Date(b.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + (b.ok === false ? ', failed' : '') : '') + (b.why ? '\n' + String(b.why).slice(0, 160) : '') });
      links.push({ source: 's:hub', target: 's:' + d.id });
    });
    return { nodes: nodes, links: links };
  }
  function openInside() {
    if (insideOpen) return; insideOpen = true;
    var v = null;
    try { if (W.MeridianDeck && MeridianDeck.tree) v = MeridianDeck.tree(null, { enter: true, extra: systems, onSystem: function (id) { sheet(id); }, onClose: function () { insideOpen = false; ZT = 0; wake(); } }); } catch (e) { v = null; }
    if (!v || !v.graph) { insideOpen = false; ZT = 0; wake(); }
  }

  root.addEventListener('click', function (e) {
    if (dragged) { dragged = false; return; }   /* the end of a turn or a pinch is not a tap */
    var t = e.target;
    var g = t.closest('[data-g]');
    if (g) {
      var k = g.getAttribute('data-g'), a = g.getAttribute('data-a');
      if (k === 'pb') { var c = $('pbcard'); if (c) c.classList.toggle('mgshow'); paint(); }
      else if (k === 'close') closeSheet();
      else if (k === 'part') sheet(a);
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
    if (Z < .1 && Math.hypot(e.clientX - G.cx, e.clientY - G.cy) < G.r * 1.1) zoomTo(1);   /* a tap on the hole: the same flight, for one hand */
  });

  /* ---------------------------------------------------------------- the picture */
  var cv = $('mgc'), hole = null;
  try { if (W.MeridianHole) { hole = MeridianHole.create(cv); if (!hole.ok) hole = null; } } catch (e) { hole = null; }
  var STILL_BG = 'radial-gradient(circle at 50% 43%,#000 9%,#ffd08a 10.5%,#7a3cff 14%,#3a1a6a 22%,#120828 38%,#020107 62%)';
  if (!hole) cv.style.background = STILL_BG;   /* no WebGL2: a still picture; the cards, the zoom and every sheet still work */
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); hole = null; cv.style.background = STILL_BG; });
  cv.addEventListener('webglcontextrestored', function () { try { var h = MeridianHole.create(cv); if (h.ok) { hole = h; cv.style.background = ''; layout(); } } catch (e) { }   /* a new context: codeLay builds its atlas again */ });
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  var SCR = {}, lit = 0;
  /* 3.0.33 the cards are moved only when the zoom or the screen changed, not every frame */
  var placeKey = '', layN = 0;
  function place() {
    var outer = Math.max(0, 1 - Z * 1.8), f = 1 + Z * Z * 2.4, inner = smooth(.55, 1, Z);
    var pk = Z.toFixed(4) + '|' + layN, write = pk !== placeKey; placeKey = pk;
    OUT.forEach(function (d) {
      var b = BASE[d.id]; if (!b) return;
      var x = G.cx + (b.x - G.cx) * f, y = G.cy + (b.y - G.cy) * f, sc = 1 + Z * .6;
      if (write) { d.el.style.transform = 'translate3d(' + (x - d.w / 2).toFixed(1) + 'px,' + (y - d.h / 2).toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
      d.el.style.opacity = outer.toFixed(2); d.el.style.pointerEvents = outer > .3 ? '' : 'none'; }
      SCR[d.id] = { x: x + b.ax * d.w / 2 * sc, y: y + b.ay * d.h / 2 * sc };
    });
    IN.forEach(function (d) {
      var b = BASE[d.id], k = .35 + .65 * inner, x = G.tx + (b.x - G.tx) * k, y = G.ty + (b.y - G.ty) * k, sc = .6 + .4 * inner;
      if (write) { d.el.style.transform = 'translate3d(' + (x - d.w / 2).toFixed(1) + 'px,' + (y - d.h / 2).toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
      d.el.style.opacity = '0'; d.el.style.pointerEvents = 'none'; }   /* 3.0.33 inside is its own page now (the Knowledge tree); these live there as particles */
      var dx = G.tx - x, dy = (G.ty + 40) - y, l = Math.hypot(dx, dy) || 1;
      SCR[d.id] = { x: x + dx / l * d.w / 2 * sc * .9, y: y + dy / l * d.h / 2 * sc * .9 };
    });
    if (!write) return;
    var bar = $('mgbar'); bar.style.opacity = outer.toFixed(2); bar.style.pointerEvents = outer > .3 ? '' : 'none';
    var hint = $('mghint'); hint.textContent = Z > .85 ? 'pinch to come back out' : 'spread two fingers to go inside';
    hint.style.opacity = Z > .85 ? '.7' : Z < .05 ? '1' : '0';
    if (Z > .85) { hint.style.top = ''; hint.style.bottom = 'calc(env(safe-area-inset-bottom,0px) + 18px)'; } else { hint.style.bottom = ''; hint.style.top = (G.cy + G.r * 1.2 + 8) + 'px'; }
  }
  function advance(list, dt, eaten) {
    for (var k = list.length - 1; k >= 0; k--) {
      var sp = list[k]; sp.s += dt * (.18 + 1.5 * Math.max(0, sp.s) * Math.max(0, sp.s));
      if (sp.s >= 1) { eaten(sp); list.splice(k, 1); }
    }
  }
  function eat(sp) {   /* the hole eats the light where its bundle goes in: that gap of the horizon opens */
    var d = OUT[sp.k], a = SCR[d.id]; if (!a) return;
    var a1 = Math.atan2(a.y - G.cy, a.x - G.cx) + .95, idx = Math.floor((((a1 / (Math.PI * 2)) % 1) + 1) % 1 * 48);
    flares[idx] = Math.min(1.3, flares[idx] + .2); flares[(idx + 1) % 48] = Math.min(1.3, flares[(idx + 1) % 48] + .08); flares[(idx + 47) % 48] = Math.min(1.3, flares[(idx + 47) % 48] + .08);
  }
  function anchors(list) {
    return list.map(function (d) {
      var s = domState(d), a = SCR[d.id] || { x: 0, y: 0 };
      return { x: a.x, y: a.y, c: SCOL[s] || SCOL.IDLE, w: s === 'DORMANT' ? .3 : s === 'IDLE' || s === 'OFF' ? .6 : 1 };
    });
  }
  function selIndex(list) { for (var i = 0; i < list.length; i++) if (list[i].parts.indexOf(sel) >= 0) return i; return null; }
  var t0 = performance.now(), raf = 0, lastF = 0, visible = true, fps = { t0: 0, n: 0, now: 0 };
  function frame(now) {
    raf = 0; if (D.hidden || !visible) return;
    var low = prefs().level === 'low', off = motionOff();
    vsyncLearn(now - (frame.prev || now), now); frame.prev = now;
    var every = Math.max(1, Math.round((low ? 1000 / 30 : 1000 / 60) / vs.ms));
    if (++tick % every) { raf = requestAnimationFrame(frame); return; }
    if (lastF) drsLearn(now - lastF, every, now);
    var dt = lastF ? Math.min(.1, (now - lastF) / 1000) : .033;
    lastF = now; fps.n++; if (now - fps.t0 >= 2000) { fps.now = fps.t0 ? Math.round(fps.n * 1000 / (now - fps.t0)) : 0; fps.t0 = now; fps.n = 0; }
    if (!pinch) Z += (ZT - Z) * Math.min(1, dt * 2.6); if (Math.abs(ZT - Z) < .002) Z = ZT;
    if (!off && !drag && Z > .85 && now - still > 3000) rot += dt * .06;   /* inside, the tree turns slowly by itself */
    var time = off ? 0 : (now - t0) / 1000;
    advance(sparks, dt, eat); advance(isparks, dt, function () { lit = Math.min(1, lit + .12); });
    if (!off) { var keep = Math.pow(.25, dt), ck = Math.pow(.5, dt / 1.6); for (var i = 0; i < 48; i++) { flares[i] *= keep; codeLit[i] *= ck; } lit *= keep; }
    place();
    if (hole) {
      var lv = prefs().level;
      hole.frame({ cx: G.cx, cy: G.cy, r: G.r, focal: 900, depth: 300, tilt: [0, 0], t: time, gain: .2, fibres: lv === 'low' ? 3000 : lv === 'mid' ? 5000 : 8000,
        eq: flares, lit: codeLit, ambient: off ? 0 : 1, anchors: anchors(OUT), sel: selIndex(OUT), sparks: sparks, face: false, zoom: Z,
        inner: { cx: G.tx, cy: G.ty, hx: G.tx, hy: G.ty + 40, rot: rot, tip: tip, lit: lit, anchors: anchors(IN), sparks: isparks, sel: selIndex(IN) } });
    }
    if (ZT === 1 && Z > .985 && !pinch && !insideOpen) openInside();
    var moving = pinch || drag || Math.abs(ZT - Z) > .002;
    var busy = moving || (!off && (sparks.length || isparks.length || flares.some(function (x) { return x > .01; }) || codeLit.some(function (x) { return x > .02; })));
    still1 = false;
    if (!off || busy) raf = requestAnimationFrame(frame); else { frame.prev = 0; lastF = 0; }
  }
  /* 3.0.33 Settings › Smoothness: what this phone really does with this page, measured here, not guessed. Every frame's time
     while the owner uses the page; late frames; long frames and the scripts that held them (the browser's own
     long-animation-frame report, where the WebView has it); the GPU's name; the drawing size and Motion. */
  function measure(sec, done) {
    var t0 = performance.now(), last = t0, iv = [], loaf = [], lt = [], obs = [];
    try { var o1 = new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { loaf.push({ d: e.duration, s: (e.scripts || []).map(function (x) { return (x.sourceFunctionName || x.invoker || '?') + ' ' + String(x.sourceURL || '').split('/').pop() + ' ' + Math.round(x.duration) + 'ms'; }) }); }); }); o1.observe({ type: 'long-animation-frame' }); obs.push(o1); } catch (e) { }
    try { var o2 = new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { lt.push(e.duration); }); }); o2.observe({ type: 'longtask' }); obs.push(o2); } catch (e) { }
    function f(now) { iv.push(now - last); last = now; if (now - t0 < sec * 1000) requestAnimationFrame(f); else end(); }
    requestAnimationFrame(f);
    function end() {
      obs.forEach(function (o) { try { o.disconnect(); } catch (e) { } });
      var a = iv.slice(1).sort(function (x, y) { return x - y; }), q = function (p) { return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0; }, med = q(.5) || 16.7;
      var late = iv.filter(function (x) { return x > med * 1.5; }).length, long = iv.filter(function (x) { return x > 50; }).length;
      var gpu = '?'; try { var g = cv.getContext('webgl2'), di = g && g.getExtension('WEBGL_debug_renderer_info'); gpu = di ? g.getParameter(di.UNMASKED_RENDERER_WEBGL) : g ? g.getParameter(g.RENDERER) : 'no WebGL2'; } catch (e) { }
      var by = {}; loaf.forEach(function (x) { (x.s.length ? x.s : ['(no script: drawing or the browser)']).forEach(function (k) { var key = k.replace(/ \d+ms$/, ''); by[key] = (by[key] || 0) + x.d; }); });
      var top = Object.keys(by).sort(function (x, y) { return by[y] - by[x]; }).slice(0, 6).map(function (k) { return '  ' + Math.round(by[k]) + ' ms  ' + k; });
      var cr = (navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1] || '?';
      done([
        'Frames ' + iv.length + ' in ' + sec + ' s (' + Math.round(iv.length / sec) + ' per second; the screen ticks every ' + med.toFixed(1) + ' ms)',
        'Late ' + late + ' (' + Math.round(100 * late / Math.max(1, iv.length)) + '%) · over 50 ms ' + long + ' · worst ' + Math.round(a[a.length - 1] || 0) + ' ms',
        'p90 ' + q(.9).toFixed(1) + ' ms · p99 ' + q(.99).toFixed(1) + ' ms',
        'Long tasks ' + lt.length + (lt.length ? ' (longest ' + Math.round(Math.max.apply(null, lt)) + ' ms)' : ''),
        'Held up by:' + (top.length ? '\n' + top.join('\n') : (loaf.length ? ' the drawing itself' : ' nothing reported' + (obs.length < 2 ? ' (this WebView cannot report it)' : ''))),
        'Drawing ' + cv.width + 'x' + cv.height + ' (' + Math.round(DRS.k * 100) + '%) · Motion ' + (motionOff() ? 'off' : 'on') + ' · level ' + (prefs().level || 'high'),
        'GPU ' + gpu + ' · WebView ' + cr + ' · screen ' + innerWidth + 'x' + innerHeight + ' @' + (W.devicePixelRatio || 1)
      ].join('\n'));
    }
  }
  function showMeasure(txt) {
    var d = D.createElement('div'); d.id = 'mgmeasure';
    d.style.cssText = 'position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 60px);z-index:2147483100;background:#0b0912;color:#eee;border:1px solid #444;border-radius:12px;padding:12px;font:12px/1.45 ui-monospace,monospace;white-space:pre-wrap;max-height:70vh;overflow:auto';
    d.textContent = 'Smoothness, measured on this phone\n\n' + txt;
    var b = D.createElement('button'); b.type = 'button'; b.textContent = 'Close'; b.style.cssText = 'display:block;margin-top:10px;min-height:44px;padding:0 18px;border-radius:10px;border:1px solid #555;background:#1a1626;color:#fff';
    b.onclick = function () { d.remove(); }; d.appendChild(b); D.body.appendChild(d);
  }
  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('#pmeasure'); if (!t) return;
    var pc = $('pclose'); if (pc) pc.click();
    var n = D.createElement('div'); n.id = 'mgmeasuring'; n.textContent = 'Measuring… use the page normally for 20 seconds';
    n.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 14px);z-index:2147483100;background:#1a1626;color:#ffd89a;border:1px solid #6b5420;border-radius:10px;padding:8px 12px;font:12px system-ui;pointer-events:none';
    D.body.appendChild(n);
    measure(20, function (txt) { n.remove(); showMeasure(txt); });
  });
  function wake() { if (!raf && visible && !D.hidden) raf = requestAnimationFrame(frame); }
  addEventListener('resize', layout);
  D.addEventListener('visibilitychange', function () { if (!D.hidden) { poll(); wake(); } });
  D.body.classList.add('mg-on');
  ['gl', 'labels', 'nogl'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'none'; });   /* the four-portal menu is gone */
  try { if (W.hubPause) W.hubPause(); } catch (e) { }
  draw(); paint(); layout(); poll(); wake(); setInterval(function () { poll(); wake(); }, 6000);
  W.MeridianGraph = { poll: poll, sheet: sheet, close: closeSheet, nodes: function () { return ORG.nodes.length; },
    domains: function () { return { out: OUT.map(function (d) { return { id: d.id, parts: d.parts }; }), inside: IN.map(function (d) { return { id: d.id, parts: d.parts }; }) }; },
    measure: measure, zoom: function (v) { if (v != null) { ZT = Z = Math.max(0, Math.min(1, v)); wake(); } return Z; }, dive: zoomTo,
    screen: function () { return SCR; }, code: function () { return CODE ? { lines: CODE.lines, parts: Object.keys(SLOT).length, drawn: !!(hole && hole.coded) } : null; }, sparks: function () { return sparks.length + isparks.length; }, gl: function () { return !!hole; },
    fps: function () { return { fps: fps.now, w: cv.width, h: cv.height, cap: prefs().level === 'low' ? 30 : 60, scale: DRS.k, vsync: Math.round(vs.ms * 10) / 10 }; },
    back: function () { if (sheetFor) { closeSheet(); return true; } if (ZT > 0 || Z > .02) { zoomTo(0); return true; } return false; },
    show: function (on) { visible = on !== false; root.style.display = visible ? '' : 'none'; if (visible) wake(); } };
})();
