/* Meridian Core's sheets (3.0.32): pairing (Wi-Fi or USB debugging), family, activity log and settings, opened from the
   parts of Core's one page (hub-graph.js). The old blocks front, its tilt and its living background are gone: their
   controls are parts of the one page now. */
(function () {
  'use strict';
  var D = document, W = window, N = W.HubNative || null;
  var css = [
    '#corepage{position:fixed;inset:0;z-index:20;background:#000;color:#fff;display:none;overflow:hidden;font-family:system-ui,-apple-system,Roboto,sans-serif;font-size:14px}',
    '#corepage.on{display:block}',
    '#corepage.sheetonly{background:transparent}#corepage.sheetonly #cpwrap,#corepage.sheetonly #cp-family-map,#corepage.sheetonly #cpshutter{display:none}',
    '#cp-family-map{position:absolute;inset:0;overflow:hidden;pointer-events:none;color:inherit;z-index:0}',
    '#cp-family-map span{position:absolute;transform:translateX(-50%);font-family:"Meridian Family Serif",serif;font-weight:300;font-size:clamp(8px,2vw,11px);line-height:1;letter-spacing:.2em;white-space:nowrap;text-align:center;opacity:.84;text-shadow:0 1px 3px #000}',
    '#cp-family-map span:after{content:"";display:block;width:.8em;height:1px;margin:.45em auto 0;background:currentColor;opacity:.6}',
    '#cpwrap{position:absolute;inset:0;overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 14px) 14px calc(env(safe-area-inset-bottom,0px) + 24px);perspective:900px}',
    '#cphead{display:flex;align-items:center;justify-content:space-between;margin:2px 2px 14px}',
    '#cphead b{font-size:12px;letter-spacing:.5em;text-indent:.5em;font-weight:700}',
    '.cpbtn{height:34px;padding:0 13px;border-radius:17px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.55);color:#fff;font:inherit;font-size:12px;letter-spacing:.08em}',
    '.cpbtn.solid{background:#fff;color:#000;border-color:#fff}',
    '.cpbtn:active{transform:scale(.95)}',
    '#cpblocks{display:grid;grid-template-columns:1fr 1fr;gap:10px;transform-style:preserve-3d;will-change:transform}',
    '.cpb{position:relative;min-height:104px;border:1px solid rgba(255,255,255,.5);border-radius:4px;background:rgba(0,0,0,.74);padding:12px;display:flex;flex-direction:column;justify-content:space-between;',
    ' text-align:left;color:#fff;font:inherit;overflow:hidden;-webkit-tap-highlight-color:transparent;transition:transform .12s,background .2s}',
    '.cpb:active{transform:scale(.97)}',
    '.cpb.wide{grid-column:span 2}',
    '.cpb small{font-size:9.5px;letter-spacing:.3em;opacity:.65;text-transform:uppercase}',
    '.cpb strong{font-size:23px;font-weight:300;line-height:1.1;margin-top:8px}',
    '.cpb em{font-style:normal;font-size:11px;opacity:.6;margin-top:5px;line-height:1.35}',
    '.cpb em.warn{opacity:1;color:#ffb020;font-weight:600}',
    '.cpb .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}',
    '.cpb i.gl{position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.2) 50%,transparent 58%);pointer-events:none;transform:translateX(var(--gx,0px))}',
    '.cpb .dot{position:absolute;right:12px;top:12px;width:9px;height:9px;border-radius:50%;border:1px solid #fff}',
    '.cpb .dot.on{background:#fff;box-shadow:0 0 12px #fff}',
    '#cpshutter{position:absolute;inset:0;background:#fff;pointer-events:none;opacity:0}',
    '#cpsheet{position:absolute;left:0;right:0;bottom:0;max-height:78%;overflow:auto;background:#000;border-top:1px solid #fff;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 20px);transform:translateY(105%);transition:transform .32s cubic-bezier(.2,.8,.2,1)}',
    '#cpsheet.on{transform:none}',
    '#cpsheet h3{margin:0 0 10px;font-size:12px;letter-spacing:.35em;font-weight:600}',
    '#cpsheet .li{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.14);font-size:13px}',
    '#cpsheet .li span:last-child{opacity:.6;text-align:right}',
    '#cpsheet .seg{display:flex;gap:6px;margin:6px 0 14px}',
    '#cpsheet .seg .cpbtn{flex:1}',
    '#cpsheet input{width:100%;box-sizing:border-box;height:46px;border-radius:4px;border:1px solid #fff;background:#000;color:#fff;font:inherit;font-size:22px;letter-spacing:.4em;text-align:center;margin:8px 0}',
    '#cpsheet p{font-size:12px;opacity:.65;line-height:1.45}',
    '#cpnote{margin:14px 2px 0;font-size:11px;opacity:.5;line-height:1.45}',
    /* core-243 */'@media (orientation:landscape) and (min-width:700px){#cpblocks{grid-template-columns:repeat(4,minmax(0,1fr))}.cpb.wide{grid-column:span 2}.cpb{min-height:96px}#cpwrap{padding-left:calc(env(safe-area-inset-left,0px) + 14px);padding-right:calc(env(safe-area-inset-right,0px) + 14px)}}',
    '.cpb:focus-visible,.cpbtn:focus-visible{outline:2px solid #fff;outline-offset:2px}',
    /* 2.5.0: CPU clusters, one line each */'.cpb .cpcl{display:block;margin-top:6px;text-align:left;font-style:normal}'
  ].join('\n');
  var st = D.createElement('style'); st.textContent = css; D.head.appendChild(st);
  var page = D.createElement('div'); page.id = 'corepage';
  /* 3.0.32 the blocks front is gone (its controls are parts of the one page now): only the sheets live here */
  page.innerHTML = '<div id="cpsheet"></div>';
  D.body.appendChild(page);
  var $ = function (id) { return D.getElementById(id); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var lowAt = 0, lowNow = false;   /* the Motion level, read at most twice a second */
  function lowLevel() { var t = Date.now(); if (t - lowAt > 500) { lowAt = t; try { lowNow = (JSON.parse(localStorage.getItem('m-prefs') || '{}') || {}).level === 'low'; } catch (e) { lowNow = false; } } return lowNow; }
  var motionOff = function () { try { var m = (JSON.parse(localStorage.getItem('m-prefs') || '{}') || {}).motion; if (m === 'reduce' || m === 'off') return true; if (m === 'full' || m === 'on') return false; return W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var haptic = function () { try { if (N && N.haptic) N.haptic(); } catch (e) { } };
  function gb(b) { return (b / 1073741824).toFixed(1) + ' GB'; }
  /* 2.4.5: Now, Limit and Hardware max. A Core build with GPU_CLOCK_SH answers GN|GL|GT rows; the older one answers two lines
     (gpu_clock or gpuclk, then gpu_max_clock, which is the current cap, not the hardware max). */
  var MC = W.MClock;
  function gpuClock(raw) {
    if (!MC) return { c: null };
    if (/^G[NLT]\|/m.test(raw)) return { c: MC.parse(raw).gpu };
    var p = raw.split('\n'), now = MC.mhz(p[0]), lim = MC.mhz(p[1]);
    if (!now && !lim) return { c: null };
    return { c: { now: now, limit: lim, hw: 0, src: { now: '/sys/kernel/gpu/gpu_clock or /sys/class/kgsl/kgsl-3d0/gpuclk', limit: lim ? '/sys/kernel/gpu/gpu_max_clock' : '', hw: '' } }, note: 'needs the next Core build' };
  }
  var info = null, open = false, timer = 0;
  var PH = { CONNECTED: 'Connected', CONNECTING: 'Connecting…', RECONNECTING: 'Reconnecting…', PAIRING: 'Pairing…', DISCONNECTED: 'Disconnected', ERROR: 'Not connected' };

  /* ---------- live state ---------- */
  function refresh() {
    if (!open) return;
    var s = null; try { s = JSON.parse(N && N.coreInfo ? N.coreInfo() : 'null'); } catch (e) { s = null; }
    var st2 = null; try { st2 = JSON.parse(N && N.coreStatus ? N.coreStatus() : 'null'); } catch (e) { }
    if (!s) return;
    info = s;
    var up = s.phase === 'CONNECTED' || (st2 && st2.helper === 1);
    /* 2.5.7: the pair sheet is never rebuilt by the 2.5 s refresh: rebuilding closed its folded parts and wiped the typed code and
       the messages within a second. Only the USB message follows Core's live state while a USB connect is under way. */
    if (sheetKind === 'pair') usbLive(s, up);
    else if (sheetKind) paintSheet();
  }
  var usbAt = 0;
  function usbLive(s, up) {
    var um = $('cpusbmsg'); if (!um || !usbAt) return;
    if (up) { um.textContent = 'Connected over USB. Core is running.'; usbAt = 0; setTimeout(closeSheet, 1500); return; }
    var d = String(s.detail || '').replace(/^USB connect failed: /, 'Not connected: ');
    if (d) um.textContent = d.charAt(0).toUpperCase() + d.slice(1);
    if (Date.now() - usbAt > 60000) usbAt = 0;   /* Core gives up after 45 s; keep its last word on screen */
  }

  /* ---------- sheets: pair, family, log, settings ---------- */
  var sheet = $('cpsheet'), sheetKind = '';
  var pairMode = 'wifi'; try { if (localStorage.getItem('m-core-pairmode') === 'usb') pairMode = 'usb'; } catch (e) { }
  function openSheet(kind) { sheetKind = kind; paintSheet(); sheet.classList.add('on'); }
  function closeSheet() { sheetKind = ''; usbAt = 0; sheet.classList.remove('on'); if (only) { only = false; open = false; clearInterval(timer); page.classList.remove('on', 'sheetonly'); } }
  /* prm.premium: the stored port value wins; without Core's data (preview) the last choice on this page; never set = on */
  function premiumOn() {
    try { var env = JSON.parse(W.MeridianData && MeridianData.get ? MeridianData.get('port.prm.premium', 'v') || 'null' : 'null'); if (env && env.data && typeof env.data.on === 'boolean') return env.data.on; } catch (e) { }
    try { var l = localStorage.getItem('m-core-premium'); if (l === 'off') return false; } catch (e) { }
    return true;
  }
  function premiumSet(on) {
    try { localStorage.setItem('m-core-premium', on ? 'on' : 'off'); } catch (e) { }
    var r = null; try { r = JSON.parse(W.MeridianData && MeridianData.pub ? MeridianData.pub('prm.premium', JSON.stringify({ on: on, at: Date.now() })) : 'null'); } catch (e) { r = null; }
    toast(r && r.ok ? 'Premium ' + (on ? 'on' : 'off') + ': the family apps see it now' : 'Saved here; Core\'s shared data did not take it' + (r && r.why ? ' (' + r.why + ')' : ''));
  }
  function seg(act, opts, cur) { return '<div class="seg">' + opts.map(function (o) { return '<button type="button" class="cpbtn' + (o[0] === cur ? ' solid' : '') + '" data-act="' + act + '" data-arg="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function paintSheet() {
    var s = info || {}, h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3>' + sheetKind.toUpperCase() + '</h3><button type="button" class="cpbtn" data-act="closesheet">Close</button></div>';
    /* 2.5.8: two clear ways in, side by side: Wi-Fi debugging (the pairing that was always here, unchanged) and
       USB debugging (adb tcpip 5555 over a cable, for a phone without working Wi-Fi). Each shows only its own steps. */
    if (sheetKind === 'pair') h += seg('pairmode', [['wifi', 'Wi-Fi debugging'], ['usb', 'USB debugging']], pairMode)
      + (pairMode === 'usb'
        ? '<div id="cpusb"><p style="font-size:13px"><b>1.</b> Developer options: turn on <b>USB debugging</b>.<br><b>2.</b> Connect this phone by cable to a computer (or another phone with Termux and adb) and allow it.<br><b>3.</b> There, run: <code>adb tcpip 5555</code><br><b>4.</b> Unplug and tap Connect over USB. When the phone asks "Allow USB debugging?", tick Always allow and confirm.</p>'
          + '<p style="font-size:12px;opacity:.7">It works until the phone restarts. After a restart, run step 3 again.</p>'
          + '<button type="button" class="cpbtn solid" style="width:100%;height:44px" data-act="usb">Connect over USB</button><p id="cpusbmsg"></p></div>'
        : '<p><b>1.</b> Tap Start: Meridian shows a pairing notification and opens Wireless debugging.<br><b>2.</b> Tap "Pair device with pairing code". The code window opens; leave it open.<br><b>3.</b> Pull the notification shade down, tap <b>Enter code</b> on the Meridian notification and type the 6 digits. Settings stays in front, so the code window does not close.</p>'
          + '<button type="button" class="cpbtn solid" style="width:100%;height:44px" data-act="pairnotify">Start pairing</button><p id="cppairmsg"></p>'
          + '<details style="margin-top:10px"><summary style="font-size:12px;opacity:.7">Type the code here instead (only works if the code window stays open)</summary><input id="cppaircode" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="one-time-code"><button type="button" class="cpbtn" style="width:100%;height:40px" data-act="pair">Pair</button></details>');
    else if (sheetKind === 'family') h += (s.apps || []).map(function (a) { return '<div class="li"><span>' + esc(a) + '</span><span>connected</span></div>'; }).join('') || '<p>No family app has connected yet. Chat, Gaming, Parallel and NullCloud connect to Core when they are installed and used.</p>';
    else if (sheetKind === 'log') { h += (s.log || []).map(function (e) { return '<div class="li"><span>' + esc(e.app) + '<br><small style="opacity:.6">' + esc(String(e.action).replace(/_/g, ' ').toLowerCase()) + '</small></span><span>' + esc(e.time) + '</span></div>'; }).join('') || '<p>Nothing yet.</p>'; h += '<button type="button" class="cpbtn" style="margin-top:12px" data-act="clearlog">Clear log</button>'; }
    else if (sheetKind === 'settings') h += '<p>Colours, motion and the text size of every app are in the menu gear.</p>'
      /* once the helper runs, port 5555 (adb tcpip) is not needed: blocked from the network on a rooted phone */
      + '<p>Close port 5555 after connecting</p>' + seg('closeports', [['on', 'On'], ['off', 'Off']], (s.ports || {}).closeAfter === false ? 'off' : 'on')
      + '<p style="font-size:12px;opacity:.7">On a rooted phone, once Core\'s helper runs, port 5555 (adb tcpip) is closed to the network; Core keeps using it on the phone itself. Wireless debugging is left as it is: it is encrypted and needs your pairing key.</p>'
      /* 2026-11-17: the Premium switch (prm.premium, owned by Core); Parallel reads it. On by default: everything unlocked */
      + '<p>Premium diagnostics</p>' + seg('premium', [['on', 'On'], ['off', 'Off']], premiumOn() ? 'on' : 'off')
      + '<p style="font-size:12px;opacity:.7">Parallel\'s generator, Sandbox and Code on request. On unlocks everything. Off: one language at a time, programs up to 100 lines, one Sandbox session, no campaigns, no export.</p>';
    sheet.innerHTML = h;
  }
  W.coreActionDone = function (name, r) {
    if (!r || !r.ok) { toast((r && r.error) ? 'Core: ' + r.error : 'Core did not answer'); }
    else if (r.note) toast(r.note);
    else if (name === 'update') toast('Checking for updates…');
    else if (name === 'priority') toast('Priority request sent to the helper');
    setTimeout(refresh, 400); setTimeout(refresh, 1800);
  };
  W.corePaired = function (ok, d) { var m = $('cppairmsg'); if (m) m.textContent = ok ? 'Paired. Connecting…' : 'Pairing failed' + (d ? ': ' + d : '') + '. Check the code and try again.'; if (ok) { act('start'); setTimeout(closeSheet, 1200); } };
  function toast(t) { var n = $('cpnote'); if (!n) return; n.setAttribute('data-t', n.innerHTML); n.textContent = t; clearTimeout(toast.t); toast.t = setTimeout(function () { n.innerHTML = 'Core\'s own code does every job here.'; }, 2600); }
  function act(name, arg) { try { if (N && N.coreAction) N.coreAction(name, arg || ''); else toast('Only inside the app'); } catch (e) { toast(String(e)); } }

  page.addEventListener('click', function (e) {
    var t = e.target;
    if (t.id === 'cpback') { haptic(); close(); if (W.hubResume) W.hubResume(); return; }
    var a = t.closest && t.closest('[data-act]');
    if (a) {
      haptic(); var k = a.getAttribute('data-act'), arg = a.getAttribute('data-arg') || '';
      if (k === 'link') act(info && (info.phase === 'CONNECTED') ? 'stop' : 'start');
      else if (k === 'wireless') act('wireless');
      else if (k === 'pairsheet') openSheet('pair');
      else if (k === 'pairmode') { pairMode = arg === 'usb' ? 'usb' : 'wifi'; try { localStorage.setItem('m-core-pairmode', pairMode); } catch (er) { } usbAt = 0; paintSheet(); }
      else if (k === 'prio') act('priority', arg);
      else if (k === 'premium') { premiumSet(arg === 'on'); paintSheet(); }
      else if (k === 'closesheet') closeSheet();
      else if (k === 'pairnotify') {
        var r = null; try { r = JSON.parse(N && N.pairNotify ? N.pairNotify() : 'null'); } catch (er) { }
        var msg = $('cppairmsg');
        if (!r) msg.textContent = 'Only inside the app.';
        else if (r.need === 'notifications') msg.textContent = 'Allow notifications for Meridian Family, then tap Start pairing again.';
        else msg.textContent = 'Notification is ready. Settings is opening: tap "Pair device with pairing code", then use the notification.';
      }
      else if (k === 'usb') { var um = $('cpusbmsg'); if (um) um.textContent = 'Connecting… Watch for the "Allow USB debugging?" question on your screen.'; usbAt = Date.now(); act('usb'); setTimeout(refresh, 1500); }
      else if (k === 'pair') { var code = (($('cppaircode') || {}).value || '').replace(/\D/g, ''); if (code.length !== 6) { $('cppairmsg').textContent = 'Type the 6 digits.'; return; } $('cppairmsg').textContent = 'Pairing…'; act('pair', code); }
      else act(k, arg);
      return;
    }
  });

  function close() {
    if (!open) return; open = false; clearInterval(timer); closeSheet(); page.classList.remove('on', 'sheetonly');
  }
  /* 3.0.32 Core's one page (hub-graph.js): the blocks became parts of the graph; their sheets (pair, family, log,
     settings) open here on their own, over the graph, and closing the sheet closes this page too */
  var only = false;
  function sheetOnly(kind) {
    only = true; open = true; page.classList.add('on', 'sheetonly');
    refresh(); clearInterval(timer); timer = setInterval(function () { if (!D.hidden) refresh(); }, 2500);
    openSheet(kind);
  }
  W.MeridianCorePage = { open: function () { sheetOnly('family'); }, close: close, isOpen: function () { return open; }, sheet: sheetOnly };
  W.hubBack = function () {
    if (open && sheetKind) { closeSheet(); return true; }
    if (open) { close(); if (W.hubResume) W.hubResume(); return true; }
    var pr = D.getElementById('prefs'); if (pr && pr.classList.contains('on')) { pr.classList.remove('on'); return true; }
    if (W.MeridianGraph && MeridianGraph.back()) return true;   /* 3.0.32 the one page: a part's sheet */
    return false;
  };
})();
