/* MERIDIAN_THEME  meridian-theme.js: the suite's theme, live in all five apps (3.0.00, pinned per app).

   One theme, made in Core's Theme Studio and published on Core's prm.theme port. Every app applies it at once and again on
   every change; the last one is kept here too (localStorage), so an app opens already in it, also when Core is away.
   No theme = the Meridian default: each app's own living scene with the gyroscope, untouched. That is Meridian's own look and
   it stays the default; everything else is a choice.

   A theme, part by part (any part may be left out: it then stays as Meridian draws it):
     colors   bg, surface, text, muted, accent, accent2, ok, warn, bad          (hex)
     shape    radius 0..32 px, buttons "pill" | "rounded" | "sharp" | "cut", cards "glass" | "solid" | "outline", border 0..3 px,
              rim true|false (the light that travels round windows)
     type     family "system" | "condensed" | "serif" | "mono", weight 400..800 (headings)
     space    "compact" | "regular" | "roomy"
     glass    blur 0..40 px, alpha 0..1
     icons    pack "meridian" | "lucide" | "tabler" | "phosphor" (navigation icons), stroke 1..3, duo true|false
     bg       kind "meridian" | "aurora" | "nebula" | "mesh" | "waves" | "grid" | "stars" | "gradient" | "solid",
              c1 c2 c3 (hex, default bg/accent/accent2), intensity 0..1, speed 0..2, gyro 0..1, grain true|false
     apps     { chat|gaming|parallel|nullcloud|core: a partial theme for that app only }
   Every background is driven by the same motion engine as the Meridian scenes (MfxMotion: tilt and twist), runs only while
   the app is on screen, at 30 frames a second (60 on Motion level High), and is one still frame with Motion off.

   MeridianTheme.current()  the theme in force (null = Meridian)
   MeridianTheme.apply(t)   show t in this app now (Core's Studio previews with it)
   MeridianTheme.publish(t) Core's page only: the theme for the whole suite (null = back to Meridian)
   MeridianTheme.contrast(a, b), MeridianTheme.readable(t)  WCAG contrast; the fixes a theme needs to stay readable */
(function () {
  "use strict";
  if (window.MeridianTheme) return;
  var W = window, D = document, R = D.documentElement, KEY = "m-theme3";
  var path = (location.href || "").toLowerCase();
  var NAME = W.MERIDIAN_APP || (/www_gaming/.test(path) ? "gaming" : /www_parallel/.test(path) ? "parallel" : /www_nullcloud/.test(path) ? "nullcloud" : /\/hub\//.test(path) ? "core" : "chat");

  /* ---------------------------------------------------------------- colour */
  function hex(c) { c = String(c || "").trim(); return /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : /^#[0-9a-f]{3}$/i.test(c) ? "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : null; }
  function rgb(c) { var n = parseInt(hex(c).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function lum(c) { return rgb(c).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function contrast(a, b) { if (!hex(a) || !hex(b)) return 0; var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function mix(a, b, t) { var p = rgb(a), q = rgb(b); return "#" + p.map(function (v, i) { return ("0" + Math.round(v + (q[i] - v) * t).toString(16)).slice(-2); }).join(""); }
  function ink(c) { return lum(c) > 0.4 ? "#04120e" : "#ffffff"; }
  /* the fixes a theme needs to stay readable: text 4.5:1 on its background, muted text 3:1, accent 3:1 (WCAG AA) */
  function readable(t) {
    var c = t && t.colors || {}, out = [];
    if (hex(c.bg) && hex(c.text) && contrast(c.text, c.bg) < 4.5) out.push({ part: "text", ratio: contrast(c.text, c.bg), need: 4.5, fix: ink(c.bg) === "#ffffff" ? "#f2f4f8" : "#14161f" });
    if (hex(c.bg) && hex(c.muted) && contrast(c.muted, c.bg) < 3) out.push({ part: "muted", ratio: contrast(c.muted, c.bg), need: 3, fix: mix(c.muted, ink(c.bg) === "#ffffff" ? "#ffffff" : "#000000", 0.45) });
    if (hex(c.bg) && hex(c.accent) && contrast(c.accent, c.bg) < 3) out.push({ part: "accent", ratio: contrast(c.accent, c.bg), need: 3, fix: mix(c.accent, ink(c.bg) === "#ffffff" ? "#ffffff" : "#000000", 0.35) });
    return out;
  }

  /* ---------------------------------------------------------------- a theme as it may be: known parts, real colours, numbers in range */
  var ENUM = { buttons: ["pill", "rounded", "sharp", "cut"], cards: ["glass", "solid", "outline"], family: ["system", "condensed", "serif", "mono"], space: ["compact", "regular", "roomy"],
    pack: ["meridian", "lucide", "tabler", "phosphor"], kind: ["meridian", "aurora", "nebula", "mesh", "waves", "grid", "stars", "gradient", "solid"], mode: ["dark", "light"] };
  function num(v, a, b) { v = Number(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : undefined; }
  function one(v, list) { return list.indexOf(v) >= 0 ? v : undefined; }
  function clean(o, apps) {
    if (!o || typeof o !== "object") return null;
    var t = {}, c = o.colors || {}, s = o.shape || {}, ty = o.type || {}, g = o.glass || {}, ic = o.icons || {}, b = o.bg || {};
    if (!apps) { t.name = String(o.name || "Custom").slice(0, 80); if (o.mode) t.mode = one(o.mode, ENUM.mode); }
    var cc = {}; ["bg", "surface", "text", "muted", "accent", "accent2", "ok", "warn", "bad"].forEach(function (k) { if (hex(c[k])) cc[k] = hex(c[k]); }); if (Object.keys(cc).length) t.colors = cc;
    var ss = { radius: num(s.radius, 0, 32), buttons: one(s.buttons, ENUM.buttons), cards: one(s.cards, ENUM.cards), border: num(s.border, 0, 3), rim: typeof s.rim === "boolean" ? s.rim : undefined };
    var tt = { family: one(ty.family, ENUM.family), weight: num(ty.weight, 400, 800) }, gg = { blur: num(g.blur, 0, 40), alpha: num(g.alpha, 0, 1) };
    var ii = { pack: one(ic.pack, ENUM.pack), stroke: num(ic.stroke, 1, 3), duo: typeof ic.duo === "boolean" ? ic.duo : undefined };
    var bb = { kind: one(b.kind, ENUM.kind), c1: hex(b.c1) || undefined, c2: hex(b.c2) || undefined, c3: hex(b.c3) || undefined, intensity: num(b.intensity, 0, 1), speed: num(b.speed, 0, 2), gyro: num(b.gyro, 0, 1), grain: typeof b.grain === "boolean" ? b.grain : undefined };
    if (!apps && !bb.kind) bb = {};   /* the suite's background needs a kind; an app's change may set only a colour */
    [["shape", ss], ["type", tt], ["glass", gg], ["icons", ii], ["bg", bb]].forEach(function (p) { var x = {}; Object.keys(p[1]).forEach(function (k) { if (p[1][k] !== undefined) x[k] = p[1][k]; }); if (Object.keys(x).length) t[p[0]] = x; });
    if (o.space) t.space = one(o.space, ENUM.space);
    if (!apps && o.apps && typeof o.apps === "object") { var aa = {}; ["chat", "gaming", "parallel", "nullcloud", "core"].forEach(function (k) { var x = clean(o.apps[k], true); if (x && Object.keys(x).length) aa[k] = x; }); if (Object.keys(aa).length) t.apps = aa; }
    if (!apps && o.credit && typeof o.credit === "object") t.credit = { project: String(o.credit.project || "").slice(0, 80), licence: String(o.credit.licence || "").slice(0, 200), url: String(o.credit.url || "").slice(0, 200) };
    return t;
  }

  /* ---------------------------------------------------------------- the theme in force */
  function merged(t) {   /* the theme with this app's own changes on top */
    if (!t) return null;
    var a = t.apps && t.apps[NAME], o = JSON.parse(JSON.stringify(t));
    if (a) Object.keys(a).forEach(function (k) { o[k] = typeof a[k] === "object" && !Array.isArray(a[k]) ? Object.assign({}, o[k] || {}, a[k]) : a[k]; });
    return o;
  }
  function fromCore() {
    try {
      var env = W.MeridianBus ? MeridianBus.read("prm.theme") : null;
      if (!env && W.MeridianData && typeof MeridianData.get === "function") env = JSON.parse(MeridianData.get("port.prm.theme", "v") || "null");
      /* {reset: true} is the owner's "back to Meridian" */
      if (env && "data" in env) return { t: env.data && env.data.v && !env.data.reset ? env.data : null, seq: env.seq || 0 };
    } catch (e) { }
    return null;
  }
  function cached() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  var cur = null;

  /* ---------------------------------------------------------------- CSS */
  var CARDS = ".win,.plate,.hero,.card,.g4card,.ghcard,.ico,.tile,.nmtile,.pmst,.nmst,.accordion,details.pmcat,.studio-card,.docrow,.tunecat,details.v16grp,.sugitem,.coregate,.pack,.idea,.x-card,.pg-card";
  var BTNS = "button:not(nav button):not(.ghcore),.btn,.ghost,.chip,.pill,.ghbtn,.ghgo,.ghpill,.x-btn,.seg button";
  var FONTS = { system: 'system-ui,-apple-system,"Roboto","Segoe UI",sans-serif', condensed: '"sans-serif-condensed","Roboto Condensed","Arial Narrow",sans-serif', serif: '"Source Serif 4","Noto Serif",Georgia,serif', mono: '"JetBrains Mono","Roboto Mono","Droid Sans Mono",ui-monospace,monospace' };
  /* html.mth.mth:root body …: one class and one element more than the family's own rules (html.mfx-q:root body …) */
  var P = "html.mth.mth:root body ";
  function css(t) {
    var c = t.colors || {}, s = t.shape || {}, ty = t.type || {}, g = t.glass || {}, ic = t.icons || {}, L = [], V = [];
    var acc = hex(c.accent), bg = hex(c.bg), sur = hex(c.surface) || (bg ? mix(bg, "#ffffff", 0.06) : null);
    if (acc) V.push("--mfx-a:" + acc, "--accent:" + acc, "--x-a:" + acc, "--acc:" + acc, "--th-accent:" + acc, "--th-ink:" + ink(acc));
    if (hex(c.accent2)) V.push("--th-accent2:" + hex(c.accent2));
    if (hex(c.text)) V.push("--q-text:" + hex(c.text), "--th-text:" + hex(c.text));
    if (hex(c.muted)) V.push("--q-mut:" + hex(c.muted), "--th-muted:" + hex(c.muted));
    if (bg) V.push("--mfx-base:" + bg, "--th-bg:" + bg);
    /* each app's own colour names: Gaming and NullCloud (--bg, --fg, --plate…), Parallel (--pm-*), Chat (--x-*) */
    var tx = hex(c.text), mu = hex(c.muted);
    if (bg) V.push("--bg:" + bg, "--header:" + hexA(bg, 0.96), "--x-bg:" + bg);
    if (tx) V.push("--fg:" + tx, "--icon:" + tx, "--x-fg:" + tx, "--line:" + hexA(tx, 0.12), "--x-line:" + hexA(tx, 0.12), "--x-b:" + hexA(tx, 0.1), "--pm-tile:" + hexA(tx, 0.045), "--pm-edge:" + hexA(tx, 0.1));
    if (mu) V.push("--muted:" + mu, "--x-mut:" + mu);
    if (sur) V.push("--plate:" + sur, "--card:" + sur, "--win:" + sur, "--field:" + (bg ? mix(sur, bg, 0.5) : sur), "--pm-solid:" + sur, "--x-glass:" + hexA(sur, 0.72), "--x-glass2:" + hexA(sur, 0.94));
    if (hex(c.ok)) V.push("--pm-ok:" + hex(c.ok)); if (hex(c.warn)) V.push("--pm-warn:" + hex(c.warn)); if (hex(c.bad)) V.push("--pm-er:" + hex(c.bad));
    /* a light theme: the family's glass, edges and text shadow in their light form */
    if (bg && (t.mode === "light" || lum(bg) > 0.4)) V.push("--q-ink:0 1px 2px rgba(255,255,255,.6)", "--q-edge:rgba(20,24,40,.09)", "--q-edge2:rgba(20,24,40,.17)", "--q-shine:rgba(255,255,255,.7)", "--g-edge:rgba(20,24,40,.12)", "--g-hi:rgba(255,255,255,.9)", "--g-shadow:0 28px 70px -28px rgba(20,24,40,.35)", "--g-scrim:rgba(20,24,40,.22)", "--g-inner:rgba(20,24,40,.04)");
    ["ok", "warn", "bad"].forEach(function (k) { if (hex(c[k])) V.push("--th-" + k + ":" + hex(c[k])); });
    if (s.radius != null) V.push("--g-r:" + (+s.radius) + "px", "--g-r-chip:" + Math.round(+s.radius * 0.75) + "px", "--th-r:" + (+s.radius) + "px");
    if (g.blur != null) V.push("--g-blur:blur(" + (+g.blur) + "px) saturate(1.5)");
    if (sur && (g.alpha != null || c.surface)) { var a = g.alpha != null ? +g.alpha : 0.55; V.push("--g-fill:linear-gradient(180deg," + hexA(sur, a * 0.85) + "," + hexA(bg || sur, a) + ")"); }
    if (V.length) L.push("html.mth,html.mth:root,html.mth.mfx-q:root{" + V.map(function (v) { return v + "!important"; }).join(";") + "}");
    if (hex(c.text)) L.push("html.mth.mth:root body{color:var(--th-text)!important}");
    if (NAME !== "core" && bg && t.bg && t.bg.kind === "solid") L.push("html.mth,html.mth body{background:" + bg + "!important}");
    /* shapes */
    if (s.radius != null) L.push(P + ":is(" + CARDS + "){border-radius:" + (+s.radius) + "px!important}");
    if (s.buttons === "pill") L.push(P + ":is(" + BTNS + "){border-radius:999px!important;clip-path:none!important}");
    else if (s.buttons === "sharp") L.push(P + ":is(" + BTNS + "){border-radius:2px!important;clip-path:none!important}");
    else if (s.buttons === "rounded") L.push(P + ":is(" + BTNS + "){border-radius:" + Math.max(6, Math.round((+s.radius || 14) * 0.6)) + "px!important;clip-path:none!important}");
    else if (s.buttons === "cut") L.push(P + ":is(" + BTNS + "){border-radius:0!important;clip-path:polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)!important}");
    if (s.cards === "solid" && sur) L.push(P + ":is(" + CARDS + "){background:" + sur + "!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}");
    else if (s.cards === "outline") L.push(P + ":is(" + CARDS + "){background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}");
    if (s.border != null) L.push(P + ":is(" + CARDS + "){border:" + (+s.border) + "px solid color-mix(in srgb,var(--th-accent," + (acc || "#48d8ff") + ") 38%,transparent)!important}");
    if (s.rim === false) L.push("html.mth .win::after,html.mth nav[aria-label=\"Main\"]::after{display:none!important}");
    /* type */
    if (ty.family && FONTS[ty.family]) L.push("html.mth body,html.mth button,html.mth input,html.mth select,html.mth textarea{font-family:" + FONTS[ty.family] + "!important}");
    if (ty.weight) L.push(P + ":is(h1,h2,h3,b,strong,.sec,.ghhead b){font-weight:" + (+ty.weight) + "!important}");
    /* space */
    if (t.space === "compact") L.push("html.mth .stack{gap:8px!important}html.mth :is(.plate,.g4card,.ghcard,.card){padding:10px!important}");
    else if (t.space === "roomy") L.push("html.mth .stack{gap:22px!important}html.mth :is(.plate,.g4card,.ghcard,.card){padding:20px!important}");
    /* icons: stroke for every line icon; duotone for the navigation */
    if (ic.stroke) L.push("html.mth svg:not(.mth-fill) :is(path,line,polyline,polygon,circle,rect,ellipse){stroke-width:" + (+ic.stroke) + "!important}");
    if (ic.duo) L.push("html.mth nav svg:not(.mth-fill) :is(rect,circle,polygon){fill:color-mix(in srgb,var(--th-accent," + (acc || "#48d8ff") + ") 22%,transparent)!important}");
    /* a background of the theme's own: Meridian's scene steps aside */
    if (NAME !== "core" && t.bg && t.bg.kind && t.bg.kind !== "meridian") L.push("html.mth #mfx-gl,html.mth #mfx-field{display:none!important}html.mth,html.mth body{background:" + (bg || "#000") + "!important}");
    return L.join("\n");
  }
  function hexA(c, a) { var p = rgb(c); return "rgba(" + p[0] + "," + p[1] + "," + p[2] + "," + Math.max(0, Math.min(1, a)).toFixed(3) + ")"; }
  function style() { var s = D.getElementById("mth-css"); if (!s) { s = D.createElement("style"); s.id = "mth-css"; (D.head || R).appendChild(s); } return s; }

  /* ---------------------------------------------------------------- icons: the navigation in an open icon set */
  var VIEW_ICON = { home: "home", hardware: "hardware", system: "system", battery: "battery", security: "security", tools: "tools", read: "read", library: "library",
    plan: "plan", diagnose: "diagnose", files: "files", console: "console", apis: "apis", settings: "settings" };
  function icons(pack) {
    var P = pack && pack !== "meridian" && W.MERIDIAN_ICONS ? W.MERIDIAN_ICONS[pack] : null;
    D.querySelectorAll("nav button[data-view] svg, nav button[data-view] svg.mth-fill").forEach(function (svg) {
      var b = svg.closest("button"), v = b && b.getAttribute("data-view"), name = VIEW_ICON[v];
      if (!svg.hasAttribute("data-mth-orig")) svg.setAttribute("data-mth-orig", JSON.stringify({ vb: svg.getAttribute("viewBox"), html: svg.innerHTML, cls: svg.getAttribute("class") || "" }));
      var o = JSON.parse(svg.getAttribute("data-mth-orig"));
      if (P && name && P.icons[name]) {
        svg.setAttribute("viewBox", P.viewBox); svg.innerHTML = P.icons[name];
        svg.setAttribute("class", (o.cls + " mth-ico " + (P.mode === "fill" ? "mth-fill" : "")).trim());
        if (P.mode === "fill") { svg.style.fill = "currentColor"; svg.style.stroke = "none"; } else { svg.style.fill = "none"; svg.style.stroke = "currentColor"; svg.style.strokeLinecap = "round"; svg.style.strokeLinejoin = "round"; }
      } else if (svg.classList.contains("mth-ico")) {
        svg.setAttribute("viewBox", o.vb); svg.innerHTML = o.html; svg.setAttribute("class", o.cls); svg.removeAttribute("style");
      }
    });
  }
  var mo = null;
  function watchIcons(pack) {
    if (mo) { mo.disconnect(); mo = null; }
    icons(pack);
    if (pack && pack !== "meridian" && W.MutationObserver) {
      var nav = D.querySelector("nav"); if (!nav) return;
      mo = new MutationObserver(function () { mo.disconnect(); icons(pack); mo.observe(nav, { childList: true, subtree: true }); });
      mo.observe(nav, { childList: true, subtree: true });
    }
  }

  /* ---------------------------------------------------------------- backgrounds */
  var KINDS = { aurora: 0, nebula: 1, mesh: 2, waves: 3, grid: 4, stars: 5, gradient: 6 };
  var FS = [
    "precision mediump float;uniform vec2 r;uniform float t,k,I,gr;uniform vec3 c1,c2,c3,bg,g;",
    /* smoothstep with its edges reversed is undefined in GLSL ES (a GPU may draw anything): sm is defined both ways */
    "float sm(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}",
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}",
    "void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);p+=g.xy*.18;float c=cos(g.z*.35),s=sin(g.z*.35);p=mat2(c,-s,s,c)*p;vec3 col=bg;",
    "if(k<.5){float y=p.y+.35*sin(p.x*1.7+t*.3)+.25*fb(p*1.4+vec2(t*.05,0.));float b1=exp(-abs(y-.05)*5.),b2=exp(-abs(y+.25)*6.),b3=exp(-abs(y-.35)*7.);col+=I*(c1*b1*.9+c2*b2*.8+c3*b3*.7)*(.6+.4*fb(p*3.+t*.1));}",
    "else if(k<1.5){float f=fb(p*1.6+vec2(t*.02,-t*.015))*fb(p*3.1-vec2(t*.01));col+=I*(mix(c1,c2,fb(p*2.+5.))*f*1.6+c3*pow(f,3.)*1.2);float st=step(.997,h(floor(gl_FragCoord.xy*.5)));col+=st*(.5+.5*sin(t*2.+h(floor(gl_FragCoord.xy))*20.));}",
    "else if(k<2.5){vec2 a=vec2(sin(t*.11),cos(t*.13))*.45,b=vec2(cos(t*.09+2.),sin(t*.12+1.))*.5,d=vec2(sin(t*.07+4.),cos(t*.1+3.))*.4;float wa=1./(1.+dot(p-a,p-a)*6.),wb=1./(1.+dot(p-b,p-b)*6.),wd=1./(1.+dot(p-d,p-d)*6.);col=mix(bg,(c1*wa+c2*wb+c3*wd)/(wa+wb+wd+.35),clamp(I*1.2,0.,1.));}",
    "else if(k<3.5){for(int i=0;i<6;i++){float fi=float(i);float y=p.y+.15*fi-.4+.08*sin(p.x*(2.+fi*.4)+t*(.4+fi*.07)+fi);float l=.003/abs(y)+.0006/(y*y+.0004);col+=I*mix(c1,mix(c2,c3,fi/5.),fi/5.)*min(l,2.)*.35;}}",
    "else if(k<4.5){vec2 q=p;float hz=.05;col=mix(bg,c3*.35,sm(.9,-.1,q.y));float sun=sm(.36,.33,length(q-vec2(0.,.28)))*step(.0,sin((q.y-.28)*60.)*.5+.5+ (q.y-.1));col+=I*sun*mix(c2,c1,(q.y+.1)*2.);if(q.y<hz){float z=.35/(hz-q.y+.02);vec2 gp=vec2(q.x*z,z+t*.6);vec2 gl=abs(fract(gp)-.5);float line=sm(.06*z*.05+.02,0.,min(gl.x,gl.y));col+=I*c1*line*sm(8.,0.,z)*1.3;}}",
    "else if(k<5.5){for(int i=0;i<3;i++){float fi=float(i)+1.;vec2 q=p*(8.*fi)+g.xy*fi*1.5+vec2(0.,t*.05*fi);vec2 id=floor(q),f=fract(q)-.5;float rnd=h(id+fi*13.);float sz=.02+.05*rnd;float st=sm(sz,0.,length(f-vec2(rnd-.5,fract(rnd*7.)-.5)*.6))*step(.75,rnd);col+=I*st*mix(c1,c2,fract(rnd*3.))*(.6+.4*sin(t*(1.+rnd*3.)+rnd*20.));}col+=I*.25*c3*fb(p*1.2+t*.02)*.6;}",
    "else{col=mix(c1,c2,clamp(uv.y+g.x*.2,0.,1.));col=mix(col,c3,.25*fb(p*1.5+t*.03)*I);}",
    "if(gr>.5)col+=(h(gl_FragCoord.xy+t)-.5)*.035;gl_FragColor=vec4(col,1.);}"
  ].join("\n");
  var BG = { cv: null, gl: null, prog: null, u: {}, raf: 0, t0: 0, last: 0, cfg: null, on: false };
  function v3(c, d) { var p = rgb(hex(c) || d); return [p[0] / 255, p[1] / 255, p[2] / 255]; }
  function prefs() { try { return JSON.parse(localStorage.getItem("m-prefs") || "{}") || {}; } catch (e) { return {}; } }
  function motionOn() { var m = prefs().motion; if (m === "reduce" || m === "off") return false; if ((m == null || m === "system") && W.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return false; return true; }
  function gyroOn() { var m = prefs().motion; return m === "full" || m === "on"; }
  function bgInit() {
    if (BG.gl) return true;
    var cv = D.createElement("canvas"); cv.id = "mth-bg"; cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:-2;pointer-events:none;display:block";
    var gl = cv.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "low-power" }); if (!gl) return false;
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    var vs = sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return false;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var al = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    ["r", "t", "k", "I", "gr", "c1", "c2", "c3", "bg", "g"].forEach(function (n) { BG.u[n] = gl.getUniformLocation(pr, n); });
    BG.cv = cv; BG.gl = gl; BG.prog = pr; BG.t0 = performance.now();
    (D.body || R).insertBefore(cv, (D.body || R).firstChild);
    W.addEventListener("resize", function () { bgSize(); bgFrame(); });
    D.addEventListener("visibilitychange", bgSchedule);
    bgSize(); return true;
  }
  function bgSize() { if (!BG.cv) return; var sc = Math.min(W.devicePixelRatio || 1, 2) * 0.55; BG.cv.width = Math.max(2, Math.round(innerWidth * sc)); BG.cv.height = Math.max(2, Math.round(innerHeight * sc)); BG.gl.viewport(0, 0, BG.cv.width, BG.cv.height); }
  var gyro = [0, 0, 0];
  function bgFrame() {
    var gl = BG.gl, c = BG.cfg; if (!gl || !c) return;
    var u = BG.u, tsec = (performance.now() - BG.t0) / 1000 * (c.speed == null ? 1 : +c.speed);
    var mv = gyroOn() && W.MfxMotion ? MfxMotion.get() : { x: 0, y: 0, z: 0 }, gk = c.gyro == null ? 1 : +c.gyro;
    gyro = [gyro[0] + (mv.x * gk - gyro[0]) * 0.15, gyro[1] + (mv.y * gk - gyro[1]) * 0.15, gyro[2] + (mv.z * gk - gyro[2]) * 0.15];
    gl.uniform2f(u.r, BG.cv.width, BG.cv.height); gl.uniform1f(u.t, motionOn() ? tsec : 0); gl.uniform1f(u.k, KINDS[c.kind] || 0);
    gl.uniform1f(u.I, c.intensity == null ? 0.8 : +c.intensity); gl.uniform1f(u.gr, c.grain ? 1 : 0);
    gl.uniform3fv(u.c1, v3(c.c1, "#48d8ff")); gl.uniform3fv(u.c2, v3(c.c2, "#b45cff")); gl.uniform3fv(u.c3, v3(c.c3, "#6d28d9")); gl.uniform3fv(u.bg, v3(c.base, "#000000"));
    gl.uniform3fv(u.g, gyro);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function bgLoop(now) {
    BG.raf = 0; if (!BG.on || D.hidden) return;
    var fps = prefs().level === "high" ? 60 : 30;
    if (now - BG.last >= 1000 / fps - 2) { BG.last = now; bgFrame(); }
    if (motionOn()) BG.raf = requestAnimationFrame(bgLoop);
  }
  function bgSchedule() { if (BG.on && !D.hidden && !BG.raf) { bgFrame(); if (motionOn()) BG.raf = requestAnimationFrame(bgLoop); } }
  function background(t) {
    if (NAME === "core") return;   /* Core's page is its 3D world: the theme colours its windows, never replaces the world */
    var b = t && t.bg, own = b && b.kind && b.kind !== "meridian" && b.kind !== "solid" && KINDS[b.kind] != null;
    try { if (W.MfxGL && W.MfxGL.show && NAME !== "core") W.MfxGL.show(!(b && b.kind && b.kind !== "meridian")); } catch (e) { }
    if (!own) { BG.on = false; if (BG.cv) BG.cv.style.display = "none"; return; }
    if (!bgInit()) return;
    var c = t.colors || {};
    BG.cfg = { kind: b.kind, c1: b.c1 || c.accent, c2: b.c2 || c.accent2 || c.accent, c3: b.c3 || c.muted || c.accent, base: c.bg || "#000000", intensity: b.intensity, speed: b.speed, gyro: b.gyro, grain: !!b.grain };
    BG.cv.style.display = "block"; BG.on = true; bgSchedule();
  }

  /* the Studio's preview: the same picture in a small canvas of its own, while that canvas is on the page */
  function preview(cv, t) {
    var m = merged(clean(t)); if (!cv || !m || !m.bg) return false;
    var gl = cv.getContext("webgl", { antialias: false, alpha: false, depth: false }); if (!gl) return false;
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    var vs = sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return false;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr); var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var al = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    var u = {}; ["r", "t", "k", "I", "gr", "c1", "c2", "c3", "bg", "g"].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
    var b = m.bg, c = m.colors || {}, t0 = performance.now(), last = 0;
    cv.width = Math.round(cv.clientWidth * 1.2) || 300; cv.height = Math.round(cv.clientHeight * 1.2) || 180; gl.viewport(0, 0, cv.width, cv.height);
    function frame(now) {
      if (!cv.isConnected) return;
      if (now - last > 33) {
        last = now; var mv = gyroOn() && W.MfxMotion ? MfxMotion.get() : { x: 0, y: 0, z: 0 }, gk = b.gyro == null ? 1 : b.gyro;
        gl.uniform2f(u.r, cv.width, cv.height); gl.uniform1f(u.t, motionOn() ? (now - t0) / 1000 * (b.speed == null ? 1 : b.speed) : 0); gl.uniform1f(u.k, KINDS[b.kind] == null ? 0 : KINDS[b.kind]);
        gl.uniform1f(u.I, b.intensity == null ? 0.8 : b.intensity); gl.uniform1f(u.gr, b.grain ? 1 : 0);
        gl.uniform3fv(u.c1, v3(b.c1 || c.accent, "#48d8ff")); gl.uniform3fv(u.c2, v3(b.c2 || c.accent2 || c.accent, "#b45cff")); gl.uniform3fv(u.c3, v3(b.c3 || c.muted || c.accent, "#6d28d9")); gl.uniform3fv(u.bg, v3(c.bg, "#000000"));
        gl.uniform3fv(u.g, [mv.x * gk, mv.y * gk, mv.z * gk]); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (motionOn()) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame); return true;
  }

  /* a light theme turns on each app's own light mode too (its bars, fields and shadows), and keeps it on while the app redraws;
     the owner's own theme setting comes back when the theme is dark again or removed */
  var lightMo = null, ownTheme = null;
  function lightMode(on) {
    if (lightMo) { lightMo.disconnect(); lightMo = null; }
    if (on) {
      if (ownTheme === null) ownTheme = { attr: R.getAttribute("data-theme"), cls: R.classList.contains("mfx-light") };
      var set = function () { if (R.getAttribute("data-theme") !== "light") R.setAttribute("data-theme", "light"); if (!R.classList.contains("mfx-light")) R.classList.add("mfx-light"); };
      set();
      if (W.MutationObserver) { lightMo = new MutationObserver(function () { lightMo.disconnect(); set(); lightMo.observe(R, { attributes: true, attributeFilter: ["data-theme", "class"] }); }); lightMo.observe(R, { attributes: true, attributeFilter: ["data-theme", "class"] }); }
    } else if (ownTheme) {
      if (ownTheme.attr == null) R.removeAttribute("data-theme"); else R.setAttribute("data-theme", ownTheme.attr);
      R.classList.toggle("mfx-light", ownTheme.cls); ownTheme = null;
    }
  }

  /* ---------------------------------------------------------------- apply */
  function apply(t, keep) {
    t = t ? clean(t) : null;
    var m = merged(t);
    cur = t || null;
    if (!m) { R.classList.remove("mth"); style().textContent = ""; watchIcons(null); background(null); }
    else { R.classList.add("mth"); style().textContent = css(m); watchIcons(m.icons && m.icons.pack); background(m); }
    lightMode(!!m && (m.mode === "light" || (m.colors && hex(m.colors.bg) && lum(m.colors.bg) > 0.4)));
    if (keep !== false) try { if (t) localStorage.setItem(KEY, JSON.stringify(t)); else localStorage.removeItem(KEY); } catch (e) { }
    try { W.dispatchEvent(new CustomEvent("meridian-theme", { detail: m })); } catch (e) { }
  }
  var seq = -1;
  function sync() {
    var f = fromCore();
    if (!f) return;   /* no Core: the last theme stays */
    if (f.seq === seq) return; seq = f.seq;
    apply(f.t);
  }
  /* first paint: the theme kept here, at once; then Core's, which wins */
  var c0 = cached(); if (c0) { if (D.body) apply(c0, false); else D.addEventListener("DOMContentLoaded", function () { apply(c0, false); }); }
  function start() { sync(); try { if (W.MeridianBus) MeridianBus.subscribe("prm.theme", function () { sync(); }); } catch (e) { } }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
  D.addEventListener("visibilitychange", function () { if (!D.hidden) sync(); });
  W.addEventListener("storage", function (e) { if (e.key === "m-prefs" && BG.on) bgSchedule(); });

  W.MeridianTheme = {
    current: function () { return cur; },
    apply: function (t) { apply(t, false); },
    publish: function (t) {
      if (!W.MeridianData || typeof MeridianData.pub !== "function") return { ok: false, why: "Only Core's page publishes the theme." };
      var data = t ? Object.assign(clean(t), { v: 1, at: Date.now() }) : { v: 1, name: "Meridian", reset: true, at: Date.now() };
      var r = {}; try { r = JSON.parse(MeridianData.pub("prm.theme", JSON.stringify(data)) || "{}"); } catch (e) { r = { ok: false, why: String(e) }; }
      if (r.ok) apply(t);
      return r;
    },
    /* one frame drawn and its centre pixel read at once (WebGL clears the canvas after each frame); null without a background */
    probe: function () { if (!BG.gl || !BG.on) return null; bgFrame(); var px = new Uint8Array(4); BG.gl.readPixels(BG.cv.width >> 1, BG.cv.height >> 1, 1, 1, BG.gl.RGBA, BG.gl.UNSIGNED_BYTE, px); return [px[0], px[1], px[2]]; },
    clean: clean, preview: preview, cssOf: function (t) { var m = merged(clean(t)); return m ? css(m) : ""; },
    contrast: contrast, readable: readable, mix: mix, ink: ink, kinds: Object.keys(KINDS).concat(["meridian", "solid"]), fonts: Object.keys(FONTS), app: NAME
  };
})();
