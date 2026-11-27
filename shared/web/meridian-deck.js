/* MERIDIAN_DECK  meridian-deck.js 3.0.00: one orb, the same in all five apps (pinned per app), holding what that app has.

   The orb (bottom right, drag it up or down):
     tap         the Command deck: search this screen's actions, your pinned shortcuts, the other apps; tiles for what this
                 app offers (below); "Waiting for you" when something waits for the owner
     long press  Running tasks: every job Core runs for any app (model calls, Termux, shell), live, tap to go there
     Ctrl+K      the Command deck from a keyboard; Esc and Android Back close the top layer first
   The orb's ring turns while work runs anywhere in the family, and its badge counts it (gold: something waits for you).

   Tiles, by what the app really has (checked when the deck opens, not assumed):
     an app with the knowledge (Core, Chat, Parallel, NullCloud: meridian-cards.js and the pack from Core's mirror)
       Find a card       describe it in your own words, tap it to read and change it
       Knowledge tree    the One Knowledge Tree in 3D with its own search: a branch for its cards, a card for what it says,
                         its trust and Correct, + Q&A, I tested it, Move, Evidence, Hide; + a new card on a branch
       Apps and pages · Running tasks · Flight recorder
     an app without it (Gaming)
       Apps and pages · Running tasks
     every app: Flight recorder, what the family did, in order (Core's event log, its jobs, the results of work)
   Every change to a card goes through MeridianCards and counts at once in every app with the knowledge. The daily merge
   (once a day, nothing new means nothing) runs where the learned library is. Motion off keeps everything still.

   MeridianDeck: open, tray, close, back, card, branch, tree, find, pages, evidence, daily, waiting, review, merged, graph, view */
(function (W) {
  "use strict";
  if (W.MeridianDeck) return;
  var D = document, APP = String(W.MERIDIAN_APP || "core"), KEY = "meridian-deck";
  var APPS = [
    { id: "core", name: "Core", pkg: "com.meridian.core", c: "#C5CAD3" },
    { id: "chat", name: "Chat", pkg: "com.meridian.chat", c: "#8B6CFF" },
    { id: "gaming", name: "Gaming", pkg: "com.meridian.shell.gaming", c: "#FF5A1F" },
    { id: "parallel", name: "Parallel", pkg: "com.meridian.parallel", c: "#3B9EFF" },
    { id: "nullcloud", name: "NullCloud", pkg: "com.meridian.nullcloud", c: "#22D3A6" }
  ];
  var ME = APPS.filter(function (a) { return a.id === APP; })[0] || APPS[0];
  /* actions the deck never offers by itself: what cannot be undone is pressed where it lives, with its own confirmation */
  var RISKY = /\b(delete|remove|wipe|erase|reset|uninstall|revoke|flash|format|clear all|forget|send|run|push|publish|sign out|log out|kill|stop all)\b|obriši|izbriši/i;

  function st() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } }
  function motion() { try { return String(JSON.parse(localStorage.getItem("m-prefs") || "{}").motion || ""); } catch (e) { return ""; } }
  /* the family's Motion setting: off and reduce keep everything still; system follows the phone's own setting */
  function still() {
    if (/^(off|reduce)$/.test(motion())) return true;
    try { return W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function vibe(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) { } }
  function openApp(a) { if (a.id === APP) return; try { if (W.MeridianPhone && MeridianPhone.openApp) MeridianPhone.openApp(a.pkg); } catch (e) { } }

  /* ---------------------------------------------------------------- style */
  var CSS = ''
    + ':root{--mdk:' + ME.c + ';--mdk-glass:rgba(16,20,30,.62);--mdk-line:rgba(255,255,255,.12);--mdk-text:#eef2f7}'
    + 'html[data-theme=light]{--mdk-glass:rgba(250,251,255,.78);--mdk-line:rgba(0,0,0,.12);--mdk-text:#141821}'
    /* depth: zero specificity, so every app's own shadows win; this only fills surfaces that had none */
    + ':where(article,.card,.x-card,.panel,.ghrow,.pmcard,.tile,.box){box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 12px 28px -14px rgba(0,0,0,.65),0 2px 6px -3px rgba(0,0,0,.45)}'
    + ':where(button,[role=button],[role=tab]):active{transform:translateY(1px) scale(.97);transition:transform 70ms ease-out}'
    + ':where(button,[role=button],[role=tab]){transition:transform 260ms cubic-bezier(.2,1.6,.4,1)}'
    + '#mdk-space{position:fixed;inset:-8%;z-index:-1;pointer-events:none;opacity:.55;mix-blend-mode:screen;'
    + 'background:radial-gradient(40% 32% at calc(50% + var(--mdk-x,0)*30%) calc(30% + var(--mdk-y,0)*20%),color-mix(in srgb,var(--mdk) 34%,transparent),transparent 70%),'
    + 'radial-gradient(30% 26% at calc(80% - var(--mdk-x,0)*24%) calc(82% - var(--mdk-y,0)*18%),rgba(90,160,255,.16),transparent 70%);'
    + 'transform:translate3d(calc(var(--mdk-x,0)*-14px),calc(var(--mdk-y,0)*-14px),0)}'
    + 'html[data-theme=light] #mdk-space{mix-blend-mode:multiply;opacity:.25}'
    /* the orb */
    + '#mdk-orb{position:fixed;right:14px;z-index:2147482000;width:54px;height:54px;border-radius:50%;border:0;padding:0;touch-action:none;'
    + 'background:var(--mdk);background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.85),rgba(255,255,255,0) 26%),radial-gradient(circle at 50% 60%,var(--mdk),color-mix(in srgb,var(--mdk) 40%,#000) 78%);'
    + 'box-shadow:0 14px 30px -8px color-mix(in srgb,var(--mdk) 70%,transparent),0 2px 0 rgba(255,255,255,.35) inset,0 -6px 14px rgba(0,0,0,.35) inset;'
    + 'display:grid;place-items:center;color:#fff;font:600 13px system-ui,sans-serif;transition:transform .3s cubic-bezier(.2,1.6,.4,1),box-shadow .3s}'
    + '#mdk-orb:active{transform:scale(.9)}#mdk-orb svg{position:absolute;inset:-5px;width:64px;height:64px;pointer-events:none}'
    + '#mdk-orb .r{fill:none;stroke:var(--mdk);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:44 160;opacity:0;transform-origin:32px 32px}'
    + '#mdk-orb.busy .r{opacity:1;animation:mdkspin 1.1s linear infinite}#mdk-orb i{font-style:normal;font-size:20px;line-height:1;text-shadow:0 1px 2px rgba(0,0,0,.4)}'
    + '#mdk-orb b{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff4d6d;color:#fff;font:700 11px/18px system-ui;display:none}'
    + '#mdk-orb.busy b,#mdk-orb.wait b{display:block}#mdk-orb.wait b{background:linear-gradient(135deg,#ffd76a,#e8a92a);color:#2a1d00}'
    + '@keyframes mdkspin{to{transform:rotate(360deg)}}@keyframes mdkin{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}'
    + '@keyframes mdkbar{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}'
    /* sheets */
    + '.mdk-veil{position:fixed;inset:0;z-index:2147482500;background:rgba(0,0,0,.45);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center}'
    + '.mdk-sheet{box-sizing:border-box;width:100%;max-width:560px;max-height:88vh;max-height:88dvh;display:flex;flex-direction:column;overflow:hidden;color:var(--mdk-text);'
    + 'background:var(--mdk-glass);-webkit-backdrop-filter:blur(22px) saturate(1.4);backdrop-filter:blur(22px) saturate(1.4);border:1px solid var(--mdk-line);border-bottom:0;'
    + 'border-radius:24px 24px 0 0;box-shadow:0 -24px 60px -20px color-mix(in srgb,var(--mdk) 55%,transparent),0 1px 0 rgba(255,255,255,.12) inset;'
    + 'padding:10px 14px calc(14px + env(safe-area-inset-bottom));font:15px/1.4 system-ui,-apple-system,Roboto,sans-serif;animation:mdkin .28s cubic-bezier(.2,1.2,.4,1)}'
    /* whatever a sheet holds under its header fills the rest of it and may shrink, so the list inside it is what scrolls */
    + '.mdk-sheet>:not(.mdk-grip):not(.mdk-h){display:flex;flex-direction:column;flex:1 1 auto;min-height:0}'
    + '.mdk-sheet>:not(.mdk-grip):not(.mdk-h)>:not(.mdk-list){flex:0 0 auto}'
    /* 3.0.00 premium: a hairline of the app's colour along the top, an inner light, a deeper glass */
    + '.mdk-sheet{position:relative;border-radius:28px 28px 0 0;background:linear-gradient(180deg,color-mix(in srgb,var(--mdk) 9%,var(--mdk-glass)),var(--mdk-glass) 38%)}'
    + '.mdk-sheet:before{content:"";position:absolute;left:18%;right:18%;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--mdk),transparent);opacity:.9}'
    + '.mdk-h b{font-size:13px;letter-spacing:.22em;background:linear-gradient(90deg,var(--mdk),color-mix(in srgb,var(--mdk) 40%,#fff));-webkit-background-clip:text;background-clip:text;color:transparent}'
    + '.mdk-status{margin:-4px 2px 10px;font-size:12px;opacity:.6;letter-spacing:.02em}'
    + '.mdk-qwrap{position:relative}.mdk-qwrap:before{content:"⌕";position:absolute;left:14px;top:50%;transform:translateY(-52%);opacity:.5;font-size:18px;pointer-events:none}.mdk-qwrap .mdk-q{padding-left:38px}'
    + '.mdk-tiles{display:grid;gap:6px;margin:12px 0 4px}'
    + '.mdk-tile{min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 2px 8px;border-radius:14px;border:1px solid var(--mdk-line);color:inherit;font:inherit;font-size:10.5px;line-height:1.2;text-align:center;'
    + 'background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.015));box-shadow:0 1px 0 rgba(255,255,255,.08) inset}'
    + '.mdk-tile i{font-style:normal;font-size:17px;width:32px;height:32px;display:grid;place-items:center;border-radius:10px;color:#fff;'
    + 'background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.45),transparent 45%),linear-gradient(145deg,var(--mdk),color-mix(in srgb,var(--mdk) 35%,#000));box-shadow:0 8px 18px -8px var(--mdk)}'
    + '.mdk-row.gold{background:linear-gradient(120deg,rgba(255,215,106,.16),rgba(232,169,42,.06));border-color:rgba(255,215,106,.38);margin:4px 0}'
    + '.mdk-chev{opacity:.6;font-size:22px;padding:0 6px}'
    + '.mdk-grip{width:42px;height:5px;border-radius:3px;background:var(--mdk-line);margin:2px auto 10px}'
    + '.mdk-h{display:flex;align-items:center;gap:10px;margin-bottom:8px}.mdk-h b{flex:1;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--mdk)}'
    + '.mdk-x{background:none;border:1px solid var(--mdk-line);color:inherit;border-radius:999px;padding:6px 14px;font:inherit;font-size:13px}'
    + '.mdk-q{box-sizing:border-box;width:100%;padding:12px 14px;border-radius:14px;border:1px solid var(--mdk-line);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:16px;outline:none}'
    + '.mdk-q:focus{border-color:var(--mdk);box-shadow:0 0 0 3px color-mix(in srgb,var(--mdk) 30%,transparent)}'
    + '.mdk-list{overflow:auto;overscroll-behavior:contain;margin-top:10px;flex:1 1 auto;min-height:0;touch-action:pan-y;-webkit-overflow-scrolling:touch}'
    + '.mdk-sec{margin:12px 2px 6px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;opacity:.6}'
    + '.mdk-row{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:10px 10px;border-radius:14px;border:1px solid transparent;background:none;color:inherit;font:inherit;text-align:left}'
    + '.mdk-row:active,.mdk-row.on{background:rgba(255,255,255,.08);background:color-mix(in srgb,var(--mdk) 16%,transparent);border-color:color-mix(in srgb,var(--mdk) 40%,transparent)}'
    + '.mdk-ic{flex:0 0 34px;height:34px;border-radius:11px;display:grid;place-items:center;font-weight:700;font-size:14px;color:#fff;'
    + 'box-shadow:0 6px 14px -6px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.3) inset}'
    + '.mdk-t{flex:1;min-width:0}.mdk-t small{display:block;opacity:.6;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.mdk-pin{background:none;border:0;color:inherit;opacity:.45;font-size:18px;padding:4px 6px}.mdk-pin.on{opacity:1;color:#ffcf4d}'
    + '.mdk-bar{position:relative;height:3px;border-radius:2px;background:var(--mdk-line);overflow:hidden;margin-top:6px}'
    + '.mdk-bar i{position:absolute;inset:0;width:40%;background:linear-gradient(90deg,transparent,var(--mdk),transparent);animation:mdkbar 1.2s ease-in-out infinite}'
    + '.mdk-chip{flex:0 0 auto;border:1px solid var(--mdk-line);background:rgba(255,255,255,.04);color:inherit;border-radius:999px;padding:8px 14px;font:inherit;font-size:13px}'
    /* the graph view */
    + '.mdk-gv{position:fixed;inset:0;z-index:2147482600;background:radial-gradient(120% 90% at 50% 40%,#0d1424,#05070c);color:#eef2f7;font:14px system-ui,sans-serif;animation:mdkin .3s ease-out}'
    + '.mdk-gv canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;z-index:0}.mdk-gv .top,.mdk-gv .legend,.mdk-gv .info{z-index:2}'
    + '.mdk-gv .top{position:absolute;left:0;right:0;top:0;display:flex;gap:10px;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:linear-gradient(#05070ccc,transparent)}'
    + '.mdk-gv .top b{flex:1;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--mdk)}'
    + '.mdk-gv .info{position:absolute;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-height:40%;overflow:auto;padding:12px 14px;border-radius:18px;'
    + 'background:rgba(14,18,28,.72);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.12);display:none}'
    + '.mdk-gv .info.on{display:block;animation:mdkin .22s ease-out}.mdk-gv .legend{position:absolute;right:12px;top:calc(56px + env(safe-area-inset-top));font-size:11px;opacity:.8;text-align:right}'
    + '.mdk-gv .legend span{display:inline-block;width:9px;height:9px;border-radius:50%;margin:0 4px 0 10px;vertical-align:middle}'
    /* the timeline */
    + '.mdk-tl{position:relative;margin:6px 0 0 8px;padding-left:18px;border-left:2px solid var(--mdk-line)}'
    + '.mdk-ev{position:relative;margin:0 0 12px;animation:mdkin .3s ease-out both}.mdk-ev:before{content:"";position:absolute;left:-25px;top:4px;width:10px;height:10px;border-radius:50%;background:var(--c,var(--mdk));box-shadow:0 0 10px var(--c,var(--mdk))}'
    + '.mdk-ev small{opacity:.6}'
    /* the card editor */
    + '.mdk-p{margin:2px 4px 8px;line-height:1.45;white-space:pre-wrap}.mdk-was{opacity:.55;text-decoration:line-through;font-size:13px}'
    + '.mdk-trust{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;border:1px solid color-mix(in srgb,var(--c) 55%,transparent);background:color-mix(in srgb,var(--c) 12%,transparent);font-size:13px}'
    + '.mdk-trust b{color:var(--c);letter-spacing:.12em;font-size:12px}'
    + '.mdk-qa{padding:10px 12px;margin:6px 0;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid var(--mdk-line)}.mdk-qa b{display:block;margin-bottom:4px}.mdk-qa small{opacity:.55;word-break:break-all}'
    + '.mdk-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 4px}'
    + '.mdk-acts button,.mdk-go{border:1px solid color-mix(in srgb,var(--mdk) 45%,var(--mdk-line));background:color-mix(in srgb,var(--mdk) 14%,transparent);color:inherit;border-radius:14px;padding:12px 10px;font:inherit;font-size:14px;text-align:left}'
    + '.mdk-go{width:100%;text-align:center;font-weight:600;margin:10px 0 6px;background:linear-gradient(135deg,color-mix(in srgb,var(--mdk) 70%,transparent),color-mix(in srgb,var(--mdk) 30%,transparent))}'
    + '.mdk-lab{display:block;margin:8px 2px;font-size:12px;letter-spacing:.08em;opacity:.85}.mdk-lab .mdk-q{margin-top:6px;letter-spacing:0;opacity:1}.mdk-form textarea{resize:vertical;min-height:80px}'
    + '.mdk-err{color:#ff6b81;margin:6px 4px;font-size:13px}'
    + '.mdk-vfind{position:absolute;left:12px;right:12px;top:calc(64px + env(safe-area-inset-top));z-index:3}.mdk-vres{max-height:46vh;overflow:auto;margin-top:6px;border-radius:16px;background:rgba(10,14,24,.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}'
    + '.mdk-vres:empty{display:none}.mdk-gv .legend{top:calc(124px + env(safe-area-inset-top))}'
    + '.mdk-quote{border-left:3px solid #5ab8ff;padding-left:10px;opacity:.85;font-style:italic;font-size:13px}'
    + '.mdk-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147482700;padding:12px 18px;border-radius:999px;background:var(--mdk-glass);'
    + '-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid color-mix(in srgb,var(--mdk) 50%,transparent);color:var(--mdk-text);font:14px system-ui,sans-serif;animation:mdkin .25s ease-out;transition:opacity .35s}'
    + '.mdk-toast.out{opacity:0}';

  function style() { if (D.getElementById("mdk-css")) return; var s = el("style"); s.id = "mdk-css"; s.textContent = CSS; (D.head || D.documentElement).appendChild(s); }

  /* ---------------------------------------------------------------- depth: the light layer follows the tilt */
  function space() {
    if (D.getElementById("mdk-space") || !D.body) return;
    /* outside the body: the apps watch the body for their own elements, and the deck's two permanent ones must not wake them */
    var s = el("div"); s.id = "mdk-space"; s.setAttribute("aria-hidden", "true"); D.documentElement.insertBefore(s, D.body);
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    function set(x, y) { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); if (!raf && !still()) raf = requestAnimationFrame(tick); }
    function tick() {
      raf = 0; cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      D.documentElement.style.setProperty("--mdk-x", cx.toFixed(3)); D.documentElement.style.setProperty("--mdk-y", cy.toFixed(3));
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(tick);
    }
    /* the phone's movement moves the light only with Motion: full, as it does the scene */
    W.addEventListener("deviceorientation", function (e) { if (e.gamma != null && motion() === "full") set(e.gamma / 35, (e.beta - 45) / 35); }, { passive: true });
    W.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") set(e.clientX / W.innerWidth * 2 - 1, e.clientY / W.innerHeight * 2 - 1); }, { passive: true });
  }

  /* ---------------------------------------------------------------- work across the family (multitask) */
  function jobs() {
    var out = [], M = W.MeridianData;
    try { if (!M || String(M.available()) !== "1") return out; } catch (e) { return out; }
    APPS.forEach(function (a) {
      var o = {}; try { o = JSON.parse(M.list("port.tlm.work." + a.id) || "{}"); } catch (e) { o = {}; }
      Object.keys(o).forEach(function (k) {
        try {
          var env = JSON.parse(o[k]), d = env && env.data; if (!d || !d.state) return;
          out.push({ app: a, id: k, state: d.state, kind: d.kind || "", text: String(d.text || d.err || "").replace(/\s+/g, " ").slice(0, 140), at: d.at || env.at || 0, ms: d.ms || 0 });
        } catch (x) { }
      });
    });
    return out.sort(function (x, y) { return (x.state === "running" ? 0 : 1) - (y.state === "running" ? 0 : 1) || (y.at || 0) - (x.at || 0); });
  }
  function running() { return jobs().filter(function (j) { return j.state === "running"; }).length; }

  /* ---------------------------------------------------------------- the orb */
  var orb = null, pressT = 0, moved = false, y0 = 0, b0 = 0, byFinger = 0;
  function makeOrb() {
    if (orb || !D.body) return;
    orb = el("button", "", '<svg viewBox="0 0 64 64"><circle class="r" cx="32" cy="32" r="29"/></svg><i>✦</i><b>0</b>');
    orb.id = "mdk-orb"; orb.type = "button"; orb.setAttribute("aria-label", "Command deck (hold for running tasks)");
    var s = st(); orb.style.bottom = (s.orbBottom || 96) + "px";
    orb.addEventListener("pointerdown", function (e) {
      moved = false; y0 = e.clientY; b0 = parseFloat(orb.style.bottom) || 96;
      try { orb.setPointerCapture(e.pointerId); } catch (x) { }
      clearTimeout(pressT); pressT = setTimeout(function () { if (!moved) { pressT = -1; vibe(14); tray(); } }, 460);
    });
    orb.addEventListener("pointermove", function (e) {
      if (Math.abs(e.clientY - y0) > 8) { moved = true; clearTimeout(pressT); orb.style.bottom = Math.max(70, Math.min(W.innerHeight - 90, b0 + (y0 - e.clientY))) + "px"; }
    });
    orb.addEventListener("pointerup", function () {
      byFinger = Date.now();
      if (moved) { var o = st(); o.orbBottom = parseFloat(orb.style.bottom); save(o); return; }
      if (pressT !== -1) { clearTimeout(pressT); vibe(); open(); }
    });
    /* a keyboard (Enter, Space) or a screen reader presses the orb with a plain click: that opens the deck too */
    /* Android took the touch (a system gesture, a scroll): no long press, no tap */
    orb.addEventListener("pointercancel", function () { clearTimeout(pressT); pressT = 0; moved = false; });
    orb.addEventListener("click", function () { if (Date.now() - byFinger > 600) open(); });
    D.documentElement.appendChild(orb);
    pulse();
  }
  function pulse() {
    if (!orb) return;
    var n = running(), b = orb.querySelector("b"), w = n ? 0 : waiting().count, t = String(n || w);
    if (orb.classList.contains("busy") !== n > 0) orb.classList.toggle("busy", n > 0);
    if (orb.classList.contains("wait") !== w > 0) orb.classList.toggle("wait", w > 0);
    if (b.textContent !== t) b.textContent = t;   /* written only when it changes: no work for anyone watching */
  }

  /* ---------------------------------------------------------------- sheets */
  var veil = null;
  function close() { if (veil) { veil.remove(); veil = null; } D.removeEventListener("keydown", keys, true); }
  function sheet(title, body) {
    close(); style();
    veil = el("div", "mdk-veil"); var sh = el("div", "mdk-sheet");
    sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-label", title);
    sh.innerHTML = '<div class="mdk-grip"></div><div class="mdk-h"><b>' + esc(title) + '</b><button type="button" class="mdk-x">Close</button></div>';
    sh.appendChild(body); veil.appendChild(sh); D.body.appendChild(veil);
    veil.addEventListener("click", function (e) { if (e.target === veil || e.target.classList.contains("mdk-x")) close(); });
    D.addEventListener("keydown", keys, true);
    return sh;
  }
  function keys(e) { if (e.key === "Escape") { e.preventDefault(); close(); } }

  /* ---------------------------------------------------------------- the Command deck */
  function label(e) {
    var t = e.getAttribute("aria-label") || e.getAttribute("title") || e.textContent || "";
    return t.replace(/\s+/g, " ").trim();
  }
  function shown(e) { if (!e.offsetParent && getComputedStyle(e).position !== "fixed") return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  /* what this screen offers right now: its tabs, buttons and links, by the words on them */
  function discover() {
    var seen = {}, out = [];
    D.querySelectorAll('button,[role=button],[role=tab],a[href],[data-tab],[data-xopen],[data-nav]').forEach(function (e) {
      if (e.closest("#mdk-orb,.mdk-veil,.mdk-gv") || e.disabled || !shown(e)) return;
      var t = label(e); if (t.length < 2 || t.length > 42 || RISKY.test(t) || seen[t.toLowerCase()]) return;
      seen[t.toLowerCase()] = 1;
      out.push({ label: t, hint: e.closest("nav,[role=tablist]") ? "Go to" : "On this screen", run: function () { press(t); } });
    });
    return out;
  }
  function press(t) {
    var hit = null;
    D.querySelectorAll('button,[role=button],[role=tab],a[href],[data-tab],[data-xopen],[data-nav]').forEach(function (e) { if (!hit && !e.closest("#mdk-orb,.mdk-veil,.mdk-gv") && label(e) === t) hit = e; });
    if (!hit) return false;
    try { hit.scrollIntoView({ block: "center", behavior: still() ? "auto" : "smooth" }); } catch (e) { }
    hit.click(); return true;
  }
  function score(q, t) {
    q = q.toLowerCase(); t = t.toLowerCase(); if (!q) return 1;
    var i = t.indexOf(q); if (i >= 0) return 100 - i;
    var j = 0, s = 0; for (var k = 0; k < t.length && j < q.length; k++) if (t[k] === q[j]) { j++; s += (k === 0 || t[k - 1] === " ") ? 3 : 1; }
    return j === q.length ? s : 0;
  }
  /* the Command deck. Fixed at the top: the title, what runs and waits, the search, one row of tiles (what this app has).
     Under it one list that scrolls, in sections: Waiting for you, Pinned, this app's pages and actions, the other apps.
     While searching: the best matches from all of them, and cards from a few words. */
  var GONE = /^(family map|knowledge graph|knowledge tree|flight recorder|running tasks|port map.*)$/i;   /* pins of things that are tiles now or no longer exist */
  function open() {
    style();
    var nRun = running(), wt = waiting(), knows = hasKnowledge();
    var TILES = (knows ? [["Find a card", "⌕", findCard], ["Knowledge tree", "✦", function () { knowledgeMap(); }]] : [])
      .concat([["Apps and pages", "▦", pagesSheet], ["Running tasks", "↻", tray], ["Flight recorder", "≋", recorder]]);
    var body = el("div", "", '<p class="mdk-status">' + esc(ME.name + " · " + (nRun ? nRun + " running" : "nothing running") + (wt.count ? " · " + wt.count + " waiting for you" : "")) + '</p>'
      + '<div class="mdk-qwrap"><input class="mdk-q" type="search" placeholder="' + (knows ? "Search actions, apps, cards…" : "Search actions and apps…") + '" aria-label="Search"></div>'
      + '<div class="mdk-tiles" style="grid-template-columns:repeat(' + TILES.length + ',1fr)">' + TILES.map(function (t, i) { return '<button type="button" class="mdk-tile" data-tile="' + i + '"><i>' + t[1] + '</i><span>' + esc(t[0]) + '</span></button>'; }).join("") + '</div>'
      + '<div class="mdk-list"></div>');
    var sh = sheet("Command deck", body), q = body.querySelector(".mdk-q"), list = body.querySelector(".mdk-list");
    body.querySelector(".mdk-tiles").onclick = function (e) { var t = e.target.closest("[data-tile]"); if (t) { var f = TILES[+t.getAttribute("data-tile")][2]; close(); vibe(); f(); } };

    /* pins: kept per app; a pin of something that is a tile now or no longer exists is dropped once */
    var o0 = st(); o0.pins = o0.pins || {}; var pins = (o0.pins[APP] || []).filter(function (x) { return !GONE.test(x); });
    if (pins.length !== (o0.pins[APP] || []).length) { o0.pins[APP] = pins; save(o0); }

    var here = discover();
    var waitA = [];
    if (wt.count) waitA.push({ label: wt.count + (wt.count === 1 ? " pair of similar cards" : " pairs of similar cards") + " to review", sec: "Waiting for you", c: "#e8a92a", run: review, gold: true });
    if (wt.merged.length) waitA.push({ label: wt.merged.length + " merged by themselves today", sec: "Waiting for you", c: "#e8a92a", run: mergedSheet, gold: true });
    var appsA = APPS.filter(function (a) { return a.id !== APP; }).map(function (a) { return { label: "Open " + a.name, sec: "Other Meridian apps", c: a.c, run: function () { openApp(a); } }; });
    function actions() {
      var pinA = [], rest = [];
      here.forEach(function (a) { var x = { label: a.label, sec: a.hint === "Go to" ? "Pages of " + ME.name : "On this screen", run: a.run }; (pins.indexOf(a.label) >= 0 ? pinA : rest).push(x); });
      appsA.forEach(function (a) { if (pins.indexOf(a.label) >= 0) pinA.push(a); });
      pinA = pinA.map(function (a) { return { label: a.label, sec: "Pinned", c: a.c, run: a.run }; });
      pinA.sort(function (x, y) { return pins.indexOf(x.label) - pins.indexOf(y.label); });
      var order = ["Pages of " + ME.name, "On this screen"];
      rest.sort(function (x, y) { return order.indexOf(x.sec) - order.indexOf(y.sec); });
      return waitA.concat(pinA, rest, appsA.filter(function (a) { return pins.indexOf(a.label) < 0; }));
    }
    var sel = 0, shown = [];
    function paint() {
      var v = q.value.trim(), rows;
      if (!v) rows = actions();
      else {
        rows = actions().map(function (a) { return { a: a, s: score(v, a.label) }; }).filter(function (r) { return r.s > 0; })
          .sort(function (x, y) { return y.s - x.s; }).slice(0, 40).map(function (r) { return r.a; });
        /* a few words about a card find it (its questions, its answer, what it is also asked as), no exact name needed */
        if (v.length >= 3 && knows) try {
          MeridianCards.find(v, 6).forEach(function (c) { rows.push({ label: c.title || c.id, sub: word(c.status), sec: "Cards", c: ST[c.status] || "#9aa4b8", run: function () { cardSheet(c.id); }, card: true }); });
        } catch (e) { }
      }
      shown = rows; if (sel >= shown.length) sel = 0;
      var last = "";
      list.innerHTML = rows.map(function (a, i) {
        var head = a.sec !== last ? '<div class="mdk-sec">' + esc(a.sec) + '</div>' : ""; last = a.sec;
        var c = a.c || ME.c, pinned = pins.indexOf(a.label) >= 0, sub = a.gold ? "Tap to look" : a.sub || "";
        return head + '<div class="mdk-row' + (i === sel ? " on" : "") + (a.gold ? " gold" : "") + '" data-i="' + i + '" role="button" tabindex="0">'
          + '<span class="mdk-ic" style="background:' + c + ';background:linear-gradient(145deg,' + c + ',color-mix(in srgb,' + c + ' 45%,#000))">' + esc(a.label.replace(/^Open /, "").charAt(0).toUpperCase()) + '</span>'
          + '<span class="mdk-t">' + esc(a.label) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'
          + (a.gold || a.card ? '<span class="mdk-chev">›</span>' : '<button type="button" class="mdk-pin' + (pinned ? " on" : "") + '" data-pin="' + i + '" aria-label="' + (pinned ? "Unpin" : "Pin") + '">★</button>') + '</div>';
      }).join("") || '<p class="mdk-p" style="opacity:.6">Nothing matches. Try other words.</p>';
    }
    list.onclick = function (e) {
      var p = e.target.closest("[data-pin]");
      if (p) {
        var a = shown[+p.getAttribute("data-pin")], o = st(); o.pins = o.pins || {}; var l = (o.pins[APP] || []).slice();
        var k = l.indexOf(a.label); if (k >= 0) l.splice(k, 1); else l.unshift(a.label);
        o.pins[APP] = l.slice(0, 8); save(o); pins = o.pins[APP]; vibe(); paint();
        return;
      }
      var r = e.target.closest("[data-i]"); if (r) { var a2 = shown[+r.getAttribute("data-i")]; close(); a2.run(); }
    };
    q.addEventListener("input", function () { sel = 0; paint(); });
    q.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { sel = Math.min(shown.length - 1, sel + 1); paint(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); paint(); e.preventDefault(); }
      else if (e.key === "Enter" && shown[sel]) { var a = shown[sel]; close(); a.run(); }
    });
    paint();
    if (W.matchMedia && W.matchMedia("(pointer:fine)").matches) setTimeout(function () { q.focus(); }, 60);
    return sh;
  }

  /* ---------------------------------------------------------------- the Task tray */
  function ago(t) { if (!t) return ""; var s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? Math.round(s) + " s ago" : s < 3600 ? Math.round(s / 60) + " min ago" : Math.round(s / 3600) + " h ago"; }
  function tray() {
    style();
    var body = el("div", "mdk-list", ""), sh = sheet("Running tasks · the whole family", body), timer = 0;
    function paint() {
      if (!D.body.contains(sh)) { clearInterval(timer); return; }
      var all = jobs().filter(function (j) { return j.state === "running" || Date.now() - (j.at || 0) < 30 * 60 * 1000; }).slice(0, 40);
      body.innerHTML = all.length ? all.map(function (j, i) {
        var col = j.state === "running" ? j.app.c : j.state === "done" ? "#3ddc97" : j.state === "cancelled" ? "#8a93a6" : "#ff4d6d";
        return '<div class="mdk-row" data-app="' + j.app.id + '" role="button" tabindex="0"><span class="mdk-ic" style="background:' + j.app.c + ';background:linear-gradient(145deg,' + j.app.c + ',color-mix(in srgb,' + j.app.c + ' 45%,#000))">' + esc(j.app.name.charAt(0)) + '</span>'
          + '<span class="mdk-t">' + esc(j.app.name + " · " + (j.kind || "work") + " · " + j.state) + '<small>' + esc((j.text || j.id) + (j.at ? " · " + ago(j.at) : "")) + '</small>'
          + (j.state === "running" ? '<span class="mdk-bar"><i style="background:linear-gradient(90deg,transparent,' + col + ',transparent)"></i></span>' : '') + '</span></div>';
      }).join("") : '<p style="opacity:.65;margin:14px 4px">Nothing is running in the family. Work you start in any app shows here while it runs, so you can go on with something else.</p>';
    }
    body.onclick = function (e) { var r = e.target.closest("[data-app]"); if (!r) return; var a = APPS.filter(function (x) { return x.id === r.getAttribute("data-app"); })[0]; close(); if (a) openApp(a); };
    paint(); timer = setInterval(paint, 1000);
    return sh;
  }

  /* ---------------------------------------------------------------- the live 3D graph */
  /* data: {nodes: [{id, label, group, color, size, info}], links: [{source, target}]}; opts: {onPick(node), rotate} */
  function graph(host, data, opts) {
    opts = opts || {};
    var cv = el("canvas"); host.appendChild(cv);
    var ctx = cv.getContext("2d"), dpr = Math.min(2, W.devicePixelRatio || 1), Wd = 0, Ht = 0;
    var N = [], L = [], byId = {}, yaw = 0.4, pitch = -0.25, zoom = 1, spin = opts.rotate !== false && !still(), pick = null, heat = 1, raf = 0, parts = [];
    function size() { var r = host.getBoundingClientRect(); Wd = r.width; Ht = r.height; cv.width = Wd * dpr; cv.height = Ht * dpr; }
    function set(d) {
      N = (d.nodes || []).slice(0, 600).map(function (n, i) {
        var a = i * 2.399963, r = 60 * Math.sqrt(i + 1);   /* a golden spiral start: no overlaps, quick to settle */
        return { id: n.id, label: n.label || n.id, color: n.color || "#7aa2ff", size: n.size || 5, group: n.group || "", info: n.info || "", raw: n,
          x: Math.cos(a) * r * 0.6, y: (Math.random() - 0.5) * r * 0.6, z: Math.sin(a) * r * 0.6, vx: 0, vy: 0, vz: 0, deg: 0 };
      });
      byId = {}; N.forEach(function (n) { byId[n.id] = n; });
      L = (d.links || []).map(function (l) { return { s: byId[l.source], t: byId[l.target], k: l.kind || "" }; }).filter(function (l) { return l.s && l.t && l.s !== l.t; });
      L.forEach(function (l) { l.s.deg++; l.t.deg++; });
      parts = still() ? [] : L.slice(0, 160).map(function (l) { return { l: l, p: Math.random(), v: 0.004 + Math.random() * 0.006 }; });
      heat = 1; for (var i = 0; i < 220; i++) step();
      if (opts.fit && N.length) { var R = 1; N.forEach(function (p) { R = Math.max(R, Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z)); }); zoom = Math.max(0.3, Math.min(2.5, Math.min(Wd || 360, Ht || 640) * 0.44 / R)); }
    }
    function step() {
      var n = N.length, i, j, a, b, dx, dy, dz, d2, f, k = heat;
      var sample = n > 260 ? 0.35 : 1;
      for (i = 0; i < n; i++) {
        a = N[i];
        for (j = i + 1; j < n; j++) {
          if (sample < 1 && Math.random() > sample) continue;
          b = N[j]; dx = a.x - b.x; dy = a.y - b.y; dz = a.z - b.z; d2 = dx * dx + dy * dy + dz * dz + 0.01;
          if (d2 > 90000) continue;
          f = 900 * k / (d2 * sample); a.vx += dx * f / Math.sqrt(d2); a.vy += dy * f / Math.sqrt(d2); a.vz += dz * f / Math.sqrt(d2);
          b.vx -= dx * f / Math.sqrt(d2); b.vy -= dy * f / Math.sqrt(d2); b.vz -= dz * f / Math.sqrt(d2);
        }
      }
      L.forEach(function (l) {
        dx = l.t.x - l.s.x; dy = l.t.y - l.s.y; dz = l.t.z - l.s.z; var d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, rest = 46 + 4 * Math.min(10, l.s.deg + l.t.deg);
        f = (d - rest) * 0.02 * k; l.s.vx += dx / d * f; l.s.vy += dy / d * f; l.s.vz += dz / d * f; l.t.vx -= dx / d * f; l.t.vy -= dy / d * f; l.t.vz -= dz / d * f;
      });
      N.forEach(function (p) { p.vx -= p.x * 0.004 * k; p.vy -= p.y * 0.004 * k; p.vz -= p.z * 0.004 * k; p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vx *= 0.6; p.vy *= 0.6; p.vz *= 0.6; });
      heat = Math.max(0.02, heat * 0.985);
    }
    function proj(p) {
      var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      var x = p.x * cy - p.z * sy, z = p.x * sy + p.z * cy, y = p.y * cp - z * sp; z = p.y * sp + z * cp;
      var f = 520 / (520 + z) * zoom; return { x: Wd / 2 + x * f, y: Ht / 2 + y * f, f: f, z: z };
    }
    var nbr = {}, nbrN = 0;
    function draw() {
      raf = 0; if (!D.body.contains(cv)) return;
      if (heat > 0.03) step();
      if (spin && !drag) yaw += 0.0022;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, Wd, Ht);
      var P = N.map(function (n) { var p = proj(n); p.n = n; n._p = p; return p; });
      ctx.lineWidth = 1;
      L.forEach(function (l) {
        var a = l.s._p, b = l.t._p, on = pick && (l.s === pick || l.t === pick);
        var al = Math.max(0.05, Math.min(0.5, (a.f + b.f) / 2 - 0.55)) * (pick ? (on ? 2.2 : 0.35) : 1);
        ctx.strokeStyle = on ? pick.color : "rgba(150,180,255," + al.toFixed(3) + ")"; ctx.globalAlpha = on ? 0.9 : 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.globalAlpha = 1;
      });
      parts.forEach(function (q) {
        q.p += q.v; if (q.p > 1) q.p -= 1; var a = q.l.s._p, b = q.l.t._p, x = a.x + (b.x - a.x) * q.p, y = a.y + (b.y - a.y) * q.p;
        ctx.fillStyle = q.l.s.color; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(x, y, 1.6 * (a.f + b.f) / 2, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
      });
      P.sort(function (a, b) { return b.z - a.z; });
      P.forEach(function (p) {
        var n = p.n, r = Math.max(1.5, (n.size + Math.min(6, n.deg * 0.4)) * p.f), dim = pick && n !== pick && !nbr[n.id];
        var g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r);
        g.addColorStop(0, "#ffffff"); g.addColorStop(0.25, n.color); g.addColorStop(1, "rgba(0,0,0,0.85)");
        ctx.globalAlpha = dim ? 0.18 : Math.max(0.35, Math.min(1, p.f));
        if (!dim && (n === pick || r > 6)) { ctx.shadowColor = n.color; ctx.shadowBlur = n === pick ? 24 : 10; }
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
        if (!dim && (n === pick || (nbr[n.id] && (!n.raw.quiet || nbrN <= 12)) || (!n.raw.quiet && (r > 7.5 || N.length < 40)))) {
          ctx.globalAlpha = n === pick ? 1 : 0.8; ctx.fillStyle = "#eef2f7"; ctx.font = (n === pick ? "600 13px" : "11px") + " system-ui,sans-serif";
          ctx.fillText(String(n.label).slice(0, 34), p.x + r + 4, p.y + 4);
        }
        ctx.globalAlpha = 1;
      });
      if (spin || heat > 0.03 || parts.length) raf = requestAnimationFrame(draw);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }
    function select(n) {
      pick = n; nbr = {};
      if (n) L.forEach(function (l) { if (l.s === n) nbr[l.t.id] = 1; if (l.t === n) nbr[l.s.id] = 1; });
      nbrN = Object.keys(nbr).length;
      if (opts.onPick) opts.onPick(n ? n.raw : null, n ? Object.keys(nbr).map(function (k) { return byId[k].raw; }) : []);
      kick();
    }
    /* touch: drag orbits, two fingers zoom, a tap picks */
    var drag = false, pts = {}, sx = 0, sy = 0, dist0 = 0, z0 = 1, tapOk = true;
    cv.addEventListener("pointerdown", function (e) { pts[e.pointerId] = e; try { cv.setPointerCapture(e.pointerId); } catch (x) { } sx = e.clientX; sy = e.clientY; tapOk = true; drag = true;
      var k = Object.keys(pts); if (k.length === 2) { var a = pts[k[0]], b = pts[k[1]]; dist0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); z0 = zoom; } });
    cv.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId]) return; var k = Object.keys(pts);
      if (k.length === 2) { pts[e.pointerId] = e; var a = pts[k[0]], b = pts[k[1]]; zoom = Math.max(0.3, Math.min(4, z0 * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / (dist0 || 1))); tapOk = false; kick(); return; }
      var dx = e.clientX - pts[e.pointerId].clientX, dy = e.clientY - pts[e.pointerId].clientY; pts[e.pointerId] = e;
      if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) tapOk = false;
      yaw += dx * 0.008; pitch = Math.max(-1.3, Math.min(1.3, pitch + dy * 0.008)); kick();
    });
    function up(e) {
      delete pts[e.pointerId]; if (Object.keys(pts).length) return; drag = false;
      if (tapOk) {
        var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = null, bd = 26 * 26;
        N.forEach(function (n) { if (!n._p) return; var d = (n._p.x - x) * (n._p.x - x) + (n._p.y - y) * (n._p.y - y); if (d < bd) { bd = d; best = n; } });
        select(best === pick ? null : best);
      }
      kick();
    }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", function (e) { e.preventDefault(); zoom = Math.max(0.3, Math.min(4, zoom * (e.deltaY < 0 ? 1.1 : 0.9))); kick(); }, { passive: false });
    function resized() { if (!D.body.contains(cv)) { W.removeEventListener("resize", resized); return; } size(); kick(); }
    W.addEventListener("resize", resized);
    size(); set(data || {}); kick();
    return { setData: function (d) { set(d); kick(); }, select: function (id) { select(byId[id] || null); }, stop: function () { spin = false; parts = []; heat = 0; }, nodes: function () { return N.length; } };
  }

  function view(title, data, opts) {
    style(); opts = opts || {};
    var v = el("div", "mdk-gv"); v.setAttribute("role", "dialog"); v.setAttribute("aria-label", title);
    v.innerHTML = (opts.search ? '<div class="mdk-vfind"><input class="mdk-q" type="search" placeholder="Find a card: describe it in your words…" aria-label="Find a card"><div class="mdk-vres"></div></div>' : '') + '<div class="top"><b>' + esc(title) + '</b>' + (opts.buttons || []).map(function (x, i) { return '<button type="button" class="mdk-x" style="color:#eef2f7" data-vb="' + i + '">' + esc(x.label) + '</button>'; }).join("") + '<button type="button" class="mdk-x" style="color:#eef2f7">Close</button></div><div class="legend">' + (opts.legend || []).map(function (g) { return '<span style="background:' + g[1] + '"></span>' + esc(g[0]); }).join("<br>") + '</div><div class="info"></div>';
    D.body.appendChild(v);
    var info = v.querySelector(".info");
    if (opts.search) {
      var fq = v.querySelector(".mdk-vfind .mdk-q"), fr = v.querySelector(".mdk-vres");
      fq.addEventListener("input", function () { paintFound(fr, fq.value); });
      fr.onclick = function (e) { var r = e.target.closest("[data-c]"); if (r) cardSheet(r.getAttribute("data-c")); };
    }
    function shut() { v.remove(); D.removeEventListener("keydown", k2, true); }
    v._mdkClose = shut;
    v.querySelector(".mdk-x:not([data-vb])").onclick = shut;
    v.querySelector(".top").addEventListener("click", function (e) { var x = e.target.closest("[data-vb]"); if (x) opts.buttons[+x.getAttribute("data-vb")].run(); });
    function k2(e) { if (e.key === "Escape") { e.preventDefault(); shut(); } }
    D.addEventListener("keydown", k2, true);
    var g = graph(v, data, { fit: !!opts.fit, onPick: function (n, near) {
      if (!n) { info.classList.remove("on"); return; }
      info.innerHTML = '<b style="color:' + esc(n.color || "#fff") + '">' + esc(n.label || n.id) + '</b><div style="opacity:.8;margin-top:4px;white-space:pre-wrap">' + esc(n.info || "") + '</div>'
        + (near.length ? '<div style="opacity:.6;margin-top:8px;font-size:12px">Touches ' + near.length + ': ' + esc(near.slice(0, 12).map(function (x) { return x.label || x.id; }).join(" · ")) + (near.length > 12 ? " …" : "") + '</div>' : "")
        + (opts.onOpen ? '<button type="button" class="mdk-chip" style="margin-top:10px;color:#eef2f7" data-open>' + esc(opts.openLabel ? opts.openLabel(n) : "Open") + '</button>' : "");
      var b = info.querySelector("[data-open]"); if (b) b.onclick = function () { opts.onOpen(n); };
      info.classList.add("on");
    } });
    return { el: v, graph: g };
  }

  /* ---------------------------------------------------------------- the built-in views */
  function byApp(id) { return APPS.filter(function (a) { return a.id === id; })[0]; }
  var ST = { proven: "#3ddc97", verified: "#5ab8ff", inbox: "#ffcf4d", method: "#b48cff", learned: "#ff7a59" };
  /* what a status means, in words: what the owner reads everywhere instead of proven / verified / inbox */
  var WORD = { proven: "Tested, works", verified: "Checked against a source", inbox: "Not reviewed yet", method: "A way of working", learned: "Learned on this phone", source: "Source given, not checked yet", owner: "Your own words" };
  function word(st) { return WORD[String(st || "").toLowerCase()] || String(st || ""); }
  function cards() { var K = W.MERIDIAN_KNOWLEDGE_DATA; return K && Array.isArray(K.cards) ? K.cards : []; }
  function branchOf(c) { var m = String(c.body || "").match(/\*\*Branch:\*\*\s*([0-9]+\.[0-9]+)\s*([^\n]*)/); return m ? { id: m[1], name: m[1] + " " + m[2].trim() } : null; }
  /* 3.0.00: the Knowledge tree, live and editable. The tree's top branches and their branches float in 3D; tap a branch and
     its cards come out around it; tap a card for what it says, its trust, its questions, and what you can do with it.
     Everything you change goes through MeridianCards and counts at once, here and in every app with the pack. */
  function knowledgeMap(focusBranch) {
    var C = W.MeridianCards;
    if (!C || !cards().length) {
      /* the pack is in Meridian Core only; this app reads it from Core's mirror (Gaming does not search it) */
      var here = APP === "core" || APP === "gaming";
      var body = el("div", "mdk-list", '<p style="opacity:.75;margin:14px 4px">' + (APP === "gaming" ? "The knowledge tree is in Core, Chat, Parallel and NullCloud: they read it from Core." : "The knowledge pack is in Meridian Core. It shows here as soon as Core is running.") + '</p>'
        + (here && APP === "core" ? "" : '<button type="button" class="mdk-chip" data-go="core">Open Core</button>'));
      body.onclick = function (e) { if (e.target.closest("[data-go]")) { close(); openApp(byApp("core")); } };
      return sheet("Knowledge tree", body);
    }
    var open = {}; if (focusBranch) open[focusBranch] = 1;
    function data() {
      var nodes = [], links = [], tops = {};
      C.branches().forEach(function (b) {
        if (!tops[b.top]) { tops[b.top] = 1; nodes.push({ id: "t:" + b.top, label: "Branch " + b.top, color: "#eef2f7", size: 12, info: "Top branch " + b.top + " of the One Knowledge Tree" }); }
        nodes.push({ id: "b:" + b.id, label: b.name, color: open[b.id] ? ME.c : "#9fb4ff", size: 6 + Math.min(6, Math.sqrt(b.cards)), info: b.cards + " cards · tap Show cards", branch: b.id, quiet: true });
        links.push({ source: "t:" + b.top, target: "b:" + b.id });
      });
      /* an open branch shows its 40 most telling cards around it (yours first, then proven, verified, the rest); a big branch
         (802 cards in 5.6) is read in full from its list, so the graph stays something you can touch */
      var RANK = { proven: 0, verified: 1, inbox: 2, method: 3 }, per = {};
      C.cards().filter(function (c) { var b = C.branchOf(c); return b && open[b.id]; })
        .sort(function (x, y) { return (y.edited ? 1 : 0) - (x.edited ? 1 : 0) || (RANK[x.status] == null ? 9 : RANK[x.status]) - (RANK[y.status] == null ? 9 : RANK[y.status]); })
        .forEach(function (c) {
        var b = C.branchOf(c); per[b.id] = (per[b.id] || 0) + 1; if (per[b.id] > 40) return;
        nodes.push({ id: "c:" + c.id, label: (c.edited ? "✎ " : "") + (c.title || c.id), color: ST[c.status] || "#9aa4b8", size: 3.4, info: word(c.status) + " · " + C.question(c).slice(0, 240), card: c.id, quiet: true });
        links.push({ source: "b:" + b.id, target: "c:" + c.id });
      });
      nodes.forEach(function (n) { if (n.branch && per[n.branch] > 40) n.info = per[n.branch] + " cards · the 40 most telling are shown · the list has them all"; });
      return { nodes: nodes, links: links };
    }
    var v = view("Knowledge tree", data(), {
      fit: true,
      buttons: [{ label: "Branches", run: branchList }],
      legend: [[WORD.proven, ST.proven], [WORD.verified, ST.verified], [WORD.inbox, ST.inbox], [WORD.method, ST.method]],
      search: true,
      openLabel: function (n) { return n.card ? "Open card" : n.branch ? (open[n.branch] ? "Branch · cards and + new" : "Show cards") : "Open"; },
      onOpen: function (n) {
        if (n.card) return cardSheet(n.card);
        if (!n.branch) return;
        if (!open[n.branch]) { open[n.branch] = 1; v.graph.setData(data()); v.graph.select("b:" + n.branch); return; }
        branchSheet(n.branch);
      }
    });
    C.on(function () { if (D.body.contains(v.el)) v.graph.setData(data()); });
    if (focusBranch) v.graph.select("b:" + focusBranch);
    return v;
  }
  /* the results of a card search, as rows a person reads: title, what its status means, how many questions it answers */
  function paintFound(box, q) {
    var C = W.MeridianCards; q = String(q || "").trim();
    if (!C || !cards().length) { box.innerHTML = '<p class="mdk-p" style="opacity:.7">The knowledge is in Meridian Core. It shows here as soon as Core is running.</p>'; return; }
    if (q.length < 3) { box.innerHTML = q ? "" : '<p class="mdk-p" style="opacity:.6">Write a few words about what the card is for, in Croatian or English. You do not need its name.</p>'; return; }
    var found = C.find(q, 20);
    box.innerHTML = found.length ? found.map(function (c) {
      return '<div class="mdk-row" role="button" tabindex="0" data-c="' + esc(c.id) + '"><span class="mdk-ic" style="background:' + (ST[c.status] || "#9aa4b8") + '">' + (c.edited ? "✎" : "✦") + '</span><span class="mdk-t">' + esc(c.title || c.id)
        + '<small>' + esc(word(c.status) + " · " + (c.qa || []).length + " questions") + '</small></span><span class="mdk-chev">›</span></div>';
    }).join("") : '<p class="mdk-p" style="opacity:.7">No card for that. Try other words, or add one from its branch in the Knowledge tree.</p>';
  }
  function findCard() {
    var body = el("div", "", '<div class="mdk-qwrap"><input class="mdk-q" type="search" placeholder="What is the card about?" aria-label="Find a card"></div><div class="mdk-list"></div>');
    var sh = sheet("Find a card", body), q = body.querySelector(".mdk-q"), list = body.querySelector(".mdk-list");
    paintFound(list, "");
    q.addEventListener("input", function () { paintFound(list, q.value); });
    list.onclick = function (e) { var r = e.target.closest("[data-c]"); if (r) cardSheet(r.getAttribute("data-c")); };
    setTimeout(function () { try { q.focus(); } catch (e) { } }, 80);
    return sh;
  }
  /* the five apps and this app's own pages, in plain words: a tap goes there */
  function pagesSheet() {
    var pages = discover().filter(function (a) { return a.hint === "Go to"; });
    var body = el("div", "mdk-list", '<div class="mdk-sec">Meridian apps</div>' + APPS.map(function (a) {
      return '<div class="mdk-row" role="button" tabindex="0" data-app="' + a.id + '"><span class="mdk-ic" style="background:linear-gradient(145deg,' + a.c + ',color-mix(in srgb,' + a.c + ' 45%,#000))">' + esc(a.name.charAt(0)) + '</span><span class="mdk-t">' + esc(a.name)
        + (a.id === APP ? '<small>You are here</small>' : '') + '</span>' + (a.id === APP ? '' : '<span class="mdk-chev">›</span>') + '</div>';
    }).join("") + (pages.length ? '<div class="mdk-sec">Pages of ' + esc(ME.name) + '</div>' + pages.map(function (a, i) {
      return '<div class="mdk-row" role="button" tabindex="0" data-pg="' + i + '"><span class="mdk-ic">' + esc(a.label.charAt(0).toUpperCase()) + '</span><span class="mdk-t">' + esc(a.label) + '</span><span class="mdk-chev">›</span></div>';
    }).join("") : ""));
    var sh = sheet("Apps and pages", body);
    body.onclick = function (e) {
      var a = e.target.closest("[data-app]"), g = e.target.closest("[data-pg]");
      if (a) { var x = byApp(a.getAttribute("data-app")); if (x && x.id !== APP) { close(); openApp(x); } }
      else if (g) { var pg = pages[+g.getAttribute("data-pg")]; close(); pg.run(); }
    };
    return sh;
  }
  /* every branch as a list: the quick way in when you know where you are going */
  function branchList() {
    var C = W.MeridianCards; if (!C) return null;
    var body = el("div", "mdk-list", C.branches().map(function (b) {
      return '<div class="mdk-row" role="button" tabindex="0" data-b="' + esc(b.id) + '"><span class="mdk-ic" style="background:#4b5d8f">' + esc(b.top) + '</span><span class="mdk-t">' + esc(b.name) + '<small>' + b.cards + ' cards</small></span></div>';
    }).join(""));
    var sh = sheet("Branches · " + C.branches().length, body);
    body.onclick = function (e) { var r = e.target.closest("[data-b]"); if (r) branchSheet(r.getAttribute("data-b")); };
    return sh;
  }
  function toast(t) {
    var e = el("div", "mdk-toast", esc(t)); D.documentElement.appendChild(e);
    setTimeout(function () { e.classList.add("out"); setTimeout(function () { e.remove(); }, 400); }, 1800);
  }
  /* one form for every edit: the first row says it, the second takes a source link */
  function form(title, rows, onSave) {
    var body = el("div", "", '<div class="mdk-list mdk-form">' + rows.map(function (r, i) {
      return '<label class="mdk-lab">' + esc(r.label) + (r.textarea ? '<textarea class="mdk-q mdk-in" data-k="' + i + '" rows="' + (r.rows || 3) + '" placeholder="' + esc(r.ph || "") + '">' + esc(r.value || "") + '</textarea>'
        : '<input class="mdk-q mdk-in" data-k="' + i + '" type="' + (r.type || "text") + '" placeholder="' + esc(r.ph || "") + '" value="' + esc(r.value || "") + '">') + '</label>';
    }).join("") + '<p class="mdk-err" hidden></p><button type="button" class="mdk-go">Save</button></div>');
    var sh = sheet(title, body), err = body.querySelector(".mdk-err");
    body.querySelector(".mdk-go").onclick = function () {
      var vals = [].map.call(body.querySelectorAll(".mdk-in"), function (x) { return x.value; });
      var r = onSave(vals) || {};
      if (!r.ok) { err.textContent = r.why || "Not saved"; err.hidden = false; vibe(30); return; }
      vibe(); toast(r.merged ? "Saved · joined the same edit you made before" : "Saved · it counts now, in every app");
      if (r.then) r.then(); else close();
    };
    var f = body.querySelector(".mdk-in"); if (f) setTimeout(function () { try { f.focus(); } catch (e) { } }, 80);
    return sh;
  }
  function cardSheet(id) {
    var C = W.MeridianCards, c = C && C.card(id); if (!c) return null;
    var tr = C.trustOf(id) || { level: "", why: [] }, b = C.branchOf(c), hidden = C.hidden().some(function (x) { return x.id === id; });
    var ans = C.field(c.body, "Answer") || c.problem || "", was = C.field(c.body, "Was");
    var qa = (c.qa || []).map(function (x) { return '<div class="mdk-qa"><b>' + esc(x.q) + '</b><div>' + esc(x.a) + '</div>' + (x.src ? '<small>' + esc(x.src) + '</small>' : '') + '</div>'; }).join("");
    var body = el("div", "", '<div class="mdk-list">'
      + '<div class="mdk-trust" style="--c:' + (ST[String(tr.level).toLowerCase()] || "#9aa4b8") + '"><b>' + esc(word(tr.level)) + '</b>' + esc(tr.why.join(" · ")) + '</div>'
      + '<div class="mdk-sec">Question</div><p class="mdk-p">' + esc(C.question(c)) + '</p>'
      + '<div class="mdk-sec">Answer</div><p class="mdk-p">' + esc(ans) + '</p>' + (was ? '<p class="mdk-p mdk-was">Was: ' + esc(was) + '</p>' : '')
      + (c.corrected && c.corrected.quote ? '<p class="mdk-p mdk-quote">“' + esc(c.corrected.quote) + '”</p>' : '')
      + (c.corrected && c.corrected.link && c.corrected.trust !== "VERIFIED" ? '<button type="button" class="mdk-go" data-a="check">Check the source now</button>' : '')
      + '<div class="mdk-sec">' + (c.qa || []).length + ' questions and answers</div>' + (qa || '<p class="mdk-p" style="opacity:.6">None yet: add the first.</p>')
      + '<div class="mdk-sec">' + esc(b ? b.name : "No branch") + '</div>'
      + '<div class="mdk-acts">'
      + '<button type="button" data-a="correct">✎ Correct</button><button type="button" data-a="qa">＋ Q&amp;A</button>'
      + '<button type="button" data-a="tested">✓ I tested it</button><button type="button" data-a="move">⇄ Move</button>'
      + '<button type="button" data-a="evidence">◎ Evidence</button><button type="button" data-a="' + (hidden ? "unhide" : "hide") + '">' + (hidden ? "↺ Show again" : "⊘ Hide") + '</button>'
      + '</div></div>');
    var sh = sheet((c.edited ? "✎ " : "") + (c.title || c.id), body);
    body.onclick = function (e) {
      var a = e.target.closest("[data-a]"); if (!a) return; a = a.getAttribute("data-a");
      if (a === "correct") form("Correct · " + (c.title || c.id), [{ label: "What is wrong, or what is right", textarea: true, rows: 4, ph: "In your own words" }, { label: "Source link (optional)", type: "url", ph: "https://…" }],
        function (v) {
          var r = C.correct(id, v[0], v[1]);
          /* with a link, the page is checked right after the save: VERIFIED with the quote, or the reason it is not */
          r.then = function () { cardSheet(id); if (C.okLink && C.okLink(v[1])) setTimeout(function () { checkNow(id, true); }, 900); };
          return r;
        });
      else if (a === "qa") form("Add Q&A · " + (c.title || c.id), [{ label: "Question", ph: "How would someone ask it?" }, { label: "Answer", textarea: true, rows: 3 }, { label: "Source link (optional)", type: "url", ph: "https://…" }],
        function (v) { var r = C.addQA(id, v[0], v[1], v[2]); r.then = function () { cardSheet(id); }; return r; });
      else if (a === "move") {
        var lb = el("div", "mdk-list", C.branches().map(function (x) { return '<div class="mdk-row" role="button" tabindex="0" data-b="' + esc(x.id) + '"><span class="mdk-t">' + esc(x.name) + '<small>' + x.cards + ' cards</small></span></div>'; }).join(""));
        sheet("Move to a branch", lb);
        lb.onclick = function (e2) { var r = e2.target.closest("[data-b]"); if (!r) return; var res = C.move(id, r.getAttribute("data-b")); if (res.ok) { toast("Moved · it counts now"); cardSheet(id); } };
      }
      else if (a === "tested") { var r = C.tested(id); if (r.ok) { vibe(); toast("PROVEN · tested by you"); cardSheet(id); } }
      else if (a === "hide") { if (W.confirm && !W.confirm("Hide this card everywhere? You can show it again from its branch.")) return; var r2 = C.hide(id); if (r2.ok) { toast("Hidden · Show again from its branch"); close(); } }
      else if (a === "unhide") { C.unhide(id); toast("Shown again"); cardSheet(id); }
      else if (a === "evidence") { close(); evidence(id); }
      else if (a === "check") checkNow(id, false);
    };
    return sh;
  }
  function checkNow(id, quiet) {
    var C = W.MeridianCards; if (!C || !C.checkSource) return;
    var r = C.checkSource(id);
    if (r.verified) { vibe(); toast("VERIFIED · the source says it"); }
    else if (!quiet || !/^Not checked: (The app is offline|Offline)/i.test(r.why || "")) toast(r.why || "Not verified");
    if (veil) cardSheet(id);
  }
  function branchSheet(bid) {
    var C = W.MeridianCards; if (!C) return null;
    var b = C.branches().filter(function (x) { return x.id === bid; })[0]; if (!b) return null;
    var cs = C.cards().filter(function (c) { var x = C.branchOf(c); return x && x.id === bid; }), hid = C.hidden().filter(function (c) { var x = C.branchOf(c); return x && x.id === bid; });
    function row(c, h) { return '<div class="mdk-row" role="button" tabindex="0" data-c="' + esc(c.id) + '"><span class="mdk-ic" style="background:' + (ST[c.status] || "#9aa4b8") + '">' + (h ? "⊘" : c.edited ? "✎" : esc(String(c.status || "?").charAt(0).toUpperCase())) + '</span><span class="mdk-t">' + esc(c.title || c.id) + '<small>' + esc((h ? "hidden · " : "") + word(c.status) + " · " + (c.qa || []).length + " Q&A") + '</small></span></div>'; }
    var body = el("div", "mdk-list", '<button type="button" class="mdk-go" data-new>＋ New card on this branch</button>'
      + cs.map(function (c) { return row(c, false); }).join("") + (hid.length ? '<div class="mdk-sec">Hidden</div>' + hid.map(function (c) { return row(c, true); }).join("") : ""));
    var sh = sheet(b.name + " · " + cs.length, body);
    body.onclick = function (e) {
      if (e.target.closest("[data-new]")) return form("New card · " + b.name, [{ label: "Title, or the question it answers" }, { label: "Answer", textarea: true, rows: 4 }, { label: "Source link (optional)", type: "url", ph: "https://…" }],
        function (v) { var r = C.add(bid, v[0], v[1], v[2]); r.then = function () { branchSheet(bid); }; return r; });
      var r = e.target.closest("[data-c]"); if (r) cardSheet(r.getAttribute("data-c"));
    };
    return sh;
  }
  /* the evidence behind one card: the work on this phone that used it (Core's episodes), how each ended, and its trust */
  function evidence(cardId) {
    var c = cards().filter(function (x) { return x.id === cardId; })[0], nodes = [], links = [], rows = [];
    var q = c ? (c.title + " " + (c.problem || "")).slice(0, 400) : String(cardId);
    try { var r = W.MeridianMind && MeridianMind.episodes({ q: q, limit: 40 }); rows = r && r.ok && Array.isArray(r.rows) ? r.rows : []; } catch (e) { rows = []; }
    nodes.push({ id: "card", label: c ? c.title : cardId, color: c ? (ST[c.status] || "#fff") : "#fff", size: 14, info: c ? (c.status + "\n" + (c.problem || "")) : "" });
    var pass = 0, fail = 0, open = 0;
    rows.forEach(function (e, i) {
      var ok = e.reward >= 0.999, bad = e.reward >= 0 && e.reward <= 0.001; if (ok) pass++; else if (bad) fail++; else open++;
      var col = ok ? "#3ddc97" : bad ? "#ff4d6d" : "#ffcf4d", appN = "app:" + e.app;
      if (!nodes.some(function (n) { return n.id === appN; })) { var a = byApp(e.app); nodes.push({ id: appN, label: a ? a.name : e.app, color: a ? a.c : "#9aa4b8", size: 8, info: "work from " + e.app }); links.push({ source: "card", target: appN }); }
      nodes.push({ id: "e" + i, label: (ok ? "pass" : bad ? "fail" : "open") + " · " + String(e.prompt || "").replace(/\s+/g, " ").slice(0, 40), color: col, size: 4.5,
        info: (e.trust || "") + " · " + (e.model || "") + (e.evidence ? "\nevidence: " + e.evidence : "") + "\n" + String(e.prompt || "").slice(0, 300) });
      links.push({ source: appN, target: "e" + i });
    });
    var head = rows.length ? pass + " passed · " + fail + " failed · " + open + " open, on this phone" : "No work on this phone used it yet";
    nodes[0].info = head + "\n" + nodes[0].info;
    return view("Evidence · " + head, { nodes: nodes, links: links }, { legend: [["passed", "#3ddc97"], ["failed", "#ff4d6d"], ["no result yet", "#ffcf4d"]] });
  }
  /* what the family did, in order: the event log, Core's jobs, the episodes; one timeline */
  function recorder() {
    var ev = [];
    try { (W.MeridianBus ? MeridianBus.inbox("evr.log") : []).forEach(function (e) { ev.push({ at: e.at, app: e.from, what: (e.data && e.data.what) || "", kind: "event" }); }); } catch (e) { }
    jobs().forEach(function (j) { ev.push({ at: j.at, app: j.app.id, what: (j.kind || "work") + " " + j.state + (j.text ? ": " + j.text : ""), kind: "job" }); });
    try { var r = W.MeridianMind && MeridianMind.episodes({ since: 0, limit: 200 }); ((r && r.rows) || []).forEach(function (e) { ev.push({ at: e.at, app: e.app, what: e.slot + " · " + (e.reward >= 0.999 ? "passed" : e.reward >= 0 && e.reward <= 0.001 ? "failed" : "no result yet") + " · " + String(e.prompt || "").replace(/\s+/g, " ").slice(0, 90), kind: "episode" }); }); } catch (e) { }
    ev = ev.filter(function (e) { return e.at; }).sort(function (a, b) { return b.at - a.at; }).slice(0, 200);
    var body = el("div", "mdk-list", ev.length ? '<div class="mdk-tl">' + ev.map(function (e, i) {
      var a = byApp(e.app) || { name: e.app || "?", c: "#9aa4b8" };
      return '<div class="mdk-ev" style="--c:' + a.c + ';animation-delay:' + Math.min(600, i * 18) + 'ms"><b>' + esc(a.name) + '</b> <small>' + esc(e.kind + " · " + new Date(e.at).toLocaleString()) + '</small><div>' + esc(e.what) + '</div></div>';
    }).join("") + '</div>' : '<p style="opacity:.65;margin:14px 4px">Nothing recorded yet. Work, events and results from every app land here as they happen.</p>');
    return sheet("Flight recorder · " + ev.length + " steps", body);
  }
  /* the knowledge is here when this app has the card layer and a pack (from Core's mirror) */
  function hasKnowledge() { return !!W.MeridianCards && cards().length > 0; }

  /* ---------------------------------------------------------------- the daily merge (3.0.00) */
  /* Once a day, in whichever app opens first: if nothing new came into the learned library since the last pass, nothing
     happens. Otherwise pairs that are clearly the same knowledge (score 0.92 or more) are merged by themselves, each one
     kept for Undo (MeridianLearn.restore puts both cards back as they were), and the pairs that only look alike wait for
     the owner: a gold badge on the orb and "Waiting for you" at the top of the Command deck. The owner's own card edits
     (corrections, Q&A) are never merged by themselves, and a pair the owner kept apart is not asked again. */
  var DAILY = "meridian-daily", DAY = 24 * 3600 * 1000, AUTO = 0.92, LOOK = 0.75, waitCache = null, waitAt = 0;
  function dstate() { try { return JSON.parse(localStorage.getItem(DAILY) || "{}") || {}; } catch (e) { return {}; } }
  function dsave(o) { try { localStorage.setItem(DAILY, JSON.stringify(o)); } catch (e) { } }
  function learnSig() { var l = W.MeridianLearn; if (!l) return ""; var cs = l.all(), m = 0; cs.forEach(function (c) { m = Math.max(m, c.upd || 0); }); return cs.length + ":" + m; }
  function byIdL(id) { return (W.MeridianLearn ? MeridianLearn.all() : []).filter(function (c) { return c.id === id; })[0] || null; }
  function pairs() {
    var l = W.MeridianLearn; if (!l || !l.duplicates) return [];
    try { return l.duplicates(LOOK).filter(function (p) { var a = byIdL(p.a), b = byIdL(p.b); return a && b && !a.target && !b.target; }); } catch (e) { return []; }
  }
  function daily(force) {
    var l = W.MeridianLearn; if (!l || !l.merge) return null;
    var st0 = dstate(), now = Date.now(), sig = learnSig();
    if (!force && st0.at && now - st0.at < DAY) return null;
    if (!force && st0.sig === sig) { st0.at = now; dsave(st0); return { merged: 0, waiting: st0.waiting || 0, quiet: true }; }
    var merged = [], today = new Date(now).toDateString();
    pairs().forEach(function (p) {
      if (p.score < AUTO) return;
      var a = byIdL(p.a), b = byIdL(p.b); if (!a || !b || a.deleted || b.deleted) return;
      var snap = [JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b))];
      if (l.merge(a.id, b.id)) merged.push({ a: a.id, b: b.id, titles: [a.title, b.title], score: p.score, snap: snap, at: now });
    });
    var log = (st0.day === today ? st0.log || [] : []).concat(merged).slice(-60);
    var wait = pairs().filter(function (p) { return p.score < AUTO; }).length;
    dsave({ at: now, sig: learnSig(), day: today, log: log, waiting: wait });
    waitCache = null;
    return { merged: merged.length, waiting: wait };
  }
  function waiting() {
    /* what the last pass found (comparing every pair is work for once a day, not for the orb's 4-second look) */
    var now = Date.now(); if (waitCache && now - waitAt < 15000) return waitCache;
    var st0 = dstate(), today = new Date(now).toDateString();
    waitCache = { count: st0.waiting || 0, merged: st0.day === today ? (st0.log || []).filter(function (x) { return !x.undone; }) : [] };
    waitAt = now; return waitCache;
  }
  function review() {
    var l = W.MeridianLearn, ps = pairs().filter(function (p) { return p.score < AUTO; });
    var body = el("div", "mdk-list", ps.length ? ps.map(function (p, i) {
      return '<div class="mdk-qa"><b>' + esc(p.titles[0]) + '</b><div style="opacity:.75">' + esc(p.titles[1]) + '</div><small>' + Math.round(p.score * 100) + '% alike</small>'
        + '<div class="mdk-acts"><button type="button" data-m="' + i + '">Merge</button><button type="button" data-k="' + i + '">Keep both</button></div></div>';
    }).join("") : '<p style="opacity:.65;margin:14px 4px">Nothing waits for you. New look-alikes show here once a day.</p>');
    var sh = sheet("Similar cards · " + ps.length, body);
    body.onclick = function (e) {
      var m = e.target.closest("[data-m]"), k = e.target.closest("[data-k]"), p = ps[+((m || k || {}).getAttribute ? (m || k).getAttribute(m ? "data-m" : "data-k") : -1)];
      if (!p) return;
      if (m) { l.merge(p.a, p.b); toast("Merged"); } else { l.keepBoth(p.a, p.b); toast("Kept both · not asked again"); }
      var o = dstate(); o.waiting = Math.max(0, (o.waiting || 0) - 1); o.sig = learnSig(); dsave(o);
      waitCache = null; pulse(); review();
    };
    return sh;
  }
  function mergedSheet() {
    var st0 = dstate(), log = (st0.log || []);
    var body = el("div", "mdk-list", log.filter(function (x) { return !x.undone; }).map(function (x) {
      var i = log.indexOf(x);
      return '<div class="mdk-qa"><b>' + esc(x.titles[0]) + '</b><div style="opacity:.75">+ ' + esc(x.titles[1]) + '</div><small>' + Math.round(x.score * 100) + '% alike · ' + new Date(x.at).toLocaleTimeString() + '</small>'
        + '<div class="mdk-acts"><button type="button" data-u="' + i + '">↺ Undo</button></div></div>';
    }).join("") || '<p style="opacity:.65;margin:14px 4px">Nothing was merged today.</p>');
    var sh = sheet("Merged by themselves today", body);
    body.onclick = function (e) {
      var u = e.target.closest("[data-u]"); if (!u) return;
      var o = dstate(), x = (o.log || [])[+u.getAttribute("data-u")]; if (!x || !W.MeridianLearn || !MeridianLearn.restore) return;
      MeridianLearn.restore(x.snap); x.undone = true; o.sig = learnSig(); dsave(o); waitCache = null;
      try { MeridianLearn.keepBoth(x.a, x.b); } catch (e2) { }
      toast("Both cards are back · not merged again"); pulse(); mergedSheet();
    };
    return sh;
  }

  /* ---------------------------------------------------------------- Android Back */
  /* Back closes the deck's top layer (a live view, then a sheet) and nothing else. Until 3.0.00 no app's back knew the deck:
     Back went to the screen under it (or left Chat) while the deck stayed half open, and the next tap pressed what was
     under it. Each app's own handler (meridianBack in Chat, Gaming, Parallel and NullCloud, hubBack in Core) is kept as it
     is and runs when the deck has nothing open: the deck wraps whatever the app assigns, before or after this file loads. */
  function back() {
    var gv = D.querySelectorAll(".mdk-gv");
    if (gv.length) { var top = gv[gv.length - 1]; if (top._mdkClose) top._mdkClose(); else top.remove(); return true; }
    if (veil) { close(); return true; }
    return false;
  }
  function hookBack(name, yes, no) {
    var inner = W[name];
    try {
      Object.defineProperty(W, name, { configurable: true, enumerable: true,
        get: function () { return function () { if (back()) return yes; return typeof inner === "function" ? inner.apply(this, arguments) : no; }; },
        set: function (f) { inner = f; } });
    } catch (e) { }
  }
  hookBack("meridianBack", "true", "false");
  hookBack("hubBack", true, false);

  /* ---------------------------------------------------------------- start */
  function start() {
    style(); space(); makeOrb();
    D.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); open(); } });
    try { if (W.MeridianBus) APPS.forEach(function (a) { MeridianBus.subscribe("tlm.work." + a.id, pulse); }); } catch (e) { }
    setInterval(function () { if (!D.hidden) pulse(); }, 4000);
    /* the daily merge: a moment after the app opens (not while it starts), and again when it comes back after a day */
    setTimeout(function () { try { daily(false); pulse(); } catch (e) { } }, 6000);
    D.addEventListener("visibilitychange", function () { if (!D.hidden) setTimeout(function () { try { if (daily(false)) pulse(); } catch (e) { } }, 1500); });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();

  W.MeridianDeck = { open: open, tray: tray, close: close, back: back, card: cardSheet, branch: branchSheet, tree: knowledgeMap, find: findCard, pages: pagesSheet, evidence: evidence, recorder: recorder, daily: daily, waiting: waiting, review: review, merged: mergedSheet, graph: graph, view: view, jobs: jobs, discover: discover };
})(window);
