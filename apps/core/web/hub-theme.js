/* 3.0.00: Settings > Theme Studio on Core's own page. One theme for the whole suite, made here and published on prm.theme;
   every app applies it live (shared/web/meridian-theme.js).
   Meridian is the default and Meridian's own look: each app's living scene with the gyroscope. Everything else is a choice:
   a look from the Looks folder (Meridian's own, Meridian's scene with effects, or a palette from an open project, credited
   with its licence), then any part changed on its own: colours (or all of them from one colour), shape, type, spacing,
   glass, effects (lens glass, tilt, depth, shadows), icons, background, and changes for one app only. Contrast is checked as you go
   (WCAG AA), with a one-tap fix. A theme can be copied out and pasted back as text. */
(function () {
  "use strict";
  var D = document, W = window;
  var $ = function (id) { return D.getElementById(id); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var T = function () { return W.MeridianTheme; };

  /* Meridian's own presets. The first is the default: no theme at all (each app's gyro scene, untouched). */
  var OWN = [
    { name: "Meridian", own: true, meridian: true },
    { name: "OLED Edge", mode: "dark", colors: { bg: "#000000", surface: "#0b0b10", text: "#f2f4f8", muted: "#9aa3b2", accent: "#48d8ff", accent2: "#b45cff", ok: "#34d399", warn: "#fbbf24", bad: "#fb7185" }, shape: { radius: 10, buttons: "cut", cards: "outline", border: 1, rim: true }, bg: { kind: "solid" } },
    { name: "Neon Grid", mode: "dark", colors: { bg: "#05030a", surface: "#120a1f", text: "#f5f3ff", muted: "#a59bc4", accent: "#00ffd1", accent2: "#ff2bd6", ok: "#4ade80", warn: "#facc15", bad: "#ff4d6d" }, shape: { radius: 4, buttons: "cut", cards: "glass", border: 1 }, icons: { pack: "tabler", stroke: 1.75 }, bg: { kind: "grid", intensity: 0.9, speed: 1, gyro: 1 } },
    { name: "Aurora Glass", mode: "dark", colors: { bg: "#04070f", surface: "#0d1426", text: "#eaf2ff", muted: "#9fb3d1", accent: "#7cf7d4", accent2: "#8b5cf6", ok: "#4ade80", warn: "#fcd34d", bad: "#f87171" }, glass: { blur: 28, alpha: 0.45 }, shape: { radius: 20, buttons: "pill" }, bg: { kind: "aurora", intensity: 0.85, speed: 0.8, gyro: 1 } },
    { name: "Ember", mode: "dark", colors: { bg: "#0c0605", surface: "#1a0e0b", text: "#fdeee8", muted: "#c9a296", accent: "#ff6a3d", accent2: "#ffb347", ok: "#86efac", warn: "#fde047", bad: "#f43f5e" }, shape: { radius: 16, buttons: "pill" }, bg: { kind: "nebula", intensity: 0.8, speed: 0.6, gyro: 1 } },
    { name: "Deep Sea", mode: "dark", colors: { bg: "#020b14", surface: "#07192b", text: "#e3f4ff", muted: "#8fb3c9", accent: "#3dd5ff", accent2: "#2f6bff", ok: "#5eead4", warn: "#fde68a", bad: "#fda4af" }, shape: { radius: 18 }, icons: { pack: "lucide" }, bg: { kind: "waves", intensity: 0.75, speed: 0.7, gyro: 1 } },
    { name: "Mono", mode: "dark", colors: { bg: "#0a0a0a", surface: "#161616", text: "#ededed", muted: "#a3a3a3", accent: "#ffffff", accent2: "#a3a3a3", ok: "#d4d4d4", warn: "#e5e5e5", bad: "#fafafa" }, shape: { radius: 2, buttons: "sharp", cards: "outline", border: 1, rim: false }, type: { family: "mono" }, bg: { kind: "stars", intensity: 0.5, speed: 0.4, gyro: 1 } },
    { name: "Paper", mode: "light", colors: { bg: "#f6f3ee", surface: "#ffffff", text: "#1d1b18", muted: "#5f5950", accent: "#c2410c", accent2: "#0f766e", ok: "#15803d", warn: "#a16207", bad: "#b91c1c" }, shape: { radius: 12, buttons: "rounded", cards: "solid", border: 1, rim: false }, type: { family: "serif", weight: 700 }, glass: { blur: 0, alpha: 1 }, bg: { kind: "solid" } },
    { name: "Mesh Candy", mode: "dark", colors: { bg: "#0b0614", surface: "#1a1030", text: "#fbf7ff", muted: "#c4b5fd", accent: "#f472b6", accent2: "#60a5fa", ok: "#6ee7b7", warn: "#fcd34d", bad: "#fb7185" }, shape: { radius: 24, buttons: "pill" }, icons: { pack: "phosphor" }, bg: { kind: "mesh", intensity: 0.9, speed: 0.6, gyro: 1, grain: true } }
  ];
  /* Meridian's own scene, untouched, with the effects on top: the default look, only deeper */
  var SCENE = [
    { name: "Meridian Liquid", bg: { kind: "meridian" }, fx: { glass: 0.85, shadow: 0.45, tilt: 0.35, depth: 0.4 }, shape: { cards: "glass" } },
    { name: "Meridian Depth", bg: { kind: "meridian" }, fx: { shadow: 0.9, tilt: 0.6, depth: 1 } },
    { name: "Meridian Lens", bg: { kind: "meridian" }, fx: { glass: 1 }, glass: { alpha: 0.25 } }
  ];
  /* the credited presets, read from each project's own files (tools/themepresets.py) */
  function credited() { return (W.MERIDIAN_THEME_PRESETS || []).map(function (p) { var t = JSON.parse(JSON.stringify(p)); if (!t.bg) t.bg = { kind: "meridian" }; return t; }); }

  var S = { open: false, tab: "looks", draft: null, appSel: "gaming", msg: "", seedMode: "dark" };
  function current() { var c = T() && T().current(); return c ? JSON.parse(JSON.stringify(c)) : null; }
  function draft() { if (!S.draft) S.draft = current() || { name: "Custom", colors: {}, bg: { kind: "meridian" } }; return S.draft; }
  function preview() { if (T()) T().apply(S.draft && !S.draft.meridian ? S.draft : null); }
  function set(path, v) {
    var d = draft(), o = d, ks = path.split(".");
    if (S.tab === "apps") { d.apps = d.apps || {}; d.apps[S.appSel] = d.apps[S.appSel] || {}; o = d.apps[S.appSel]; }
    for (var i = 0; i < ks.length - 1; i++) { o[ks[i]] = o[ks[i]] || {}; o = o[ks[i]]; }
    if (v === "" || v == null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v;
    delete d.meridian; if (d.credit && path.indexOf("colors.") === 0) d.name = d.name.replace(/ \(changed\)$/, "") + " (changed)";
    preview();
  }
  function get(path) { if (path === "__seedmode") return S.seedMode; var o = draft(); if (S.tab === "apps") o = (o.apps || {})[S.appSel] || {}; path.split(".").forEach(function (k) { o = o == null ? undefined : o[k]; }); return o; }

  /* ---------------------------------------------------------------- the parts */
  function seg(path, opts) { var v = get(path); return '<div class="ts-seg">' + opts.map(function (o) { return '<button type="button" data-ts-set="' + path + '" data-ts-v=\'' + JSON.stringify(o[0]) + '\' class="' + (JSON.stringify(v) === JSON.stringify(o[0]) ? "on" : "") + '">' + esc(o[1]) + '</button>'; }).join("") + '</div>'; }
  function rng(path, a, b, step, def, unit) { var v = get(path); v = v == null ? def : v; return '<div class="ts-rng"><input type="range" min="' + a + '" max="' + b + '" step="' + step + '" value="' + v + '" data-ts-rng="' + path + '"><b>' + v + (unit || "") + '</b></div>'; }
  /* fb: the colour used while this one is not set (a background colour follows the theme's accents) */
  function col(path, label, fb) { var v = get(path), f = fb ? get(fb) || ((draft().colors || {})[fb.split(".")[1]]) : null; return '<label class="ts-col"><input type="color" value="' + (v || f || "#000000") + '" data-ts-col="' + path + '"><span>' + esc(label) + '</span><code>' + esc(v || (f ? "from the theme" : "—")) + '</code>' + (v ? '<button type="button" class="ts-x" data-ts-clear="' + path + '">×</button>' : "") + '</label>'; }
  function card(t, i, group) {
    var c = t.colors || {}, sw = t.meridian || !t.colors ? ["#48d8ff", "#b45cff", "#6d28d9", "#000000"] : [c.bg, c.accent, c.accent2, c.text];
    var on = S.draft && S.draft.name === t.name;
    return '<button type="button" class="ts-card' + (on ? " on" : "") + '" data-ts-preset="' + group + ':' + i + '"><span class="ts-sw">' + sw.map(function (x) { return '<i style="background:' + esc(x || "#222") + '"></i>'; }).join("") + '</span><b>' + esc(t.name) + '</b><small>'
      + (t.meridian ? "default · each app's gyro scene" : t.fx && !t.colors ? "Meridian's scene · " + fxWords(t.fx) : t.credit ? esc(t.credit.project) + " · " + esc(t.credit.licence.split(" ")[0]) : esc((t.bg && t.bg.kind) || "meridian") + " background") + '</small></button>';
  }
  function fxWords(f) { return ["glass", "tilt", "depth", "shadow"].filter(function (k) { return f[k] > 0; }).map(function (k) { return k === "glass" ? "lens glass" : k; }).join(", "); }
  function contrastHtml() {
    if (!T()) return "";
    var d = draft(); if (d.meridian) return '<p class="ts-ok">Meridian: checked by design.</p>';
    var r = T().readable(d), c = d.colors || {};
    var line = hexOk(c.text) && hexOk(c.bg) ? "Text " + T().contrast(c.text, c.bg).toFixed(1) + ":1" : "";
    if (!r.length) return '<p class="ts-ok">Readable' + (line ? " · " + line : "") + ' (WCAG AA).</p>';
    return r.map(function (x) { return '<p class="ts-warn">' + esc(x.part) + " " + x.ratio.toFixed(1) + ":1, needs " + x.need + ':1 <button type="button" class="ts-fix" data-ts-fix="' + esc(x.part) + '" data-ts-to="' + esc(x.fix) + '">Fix</button></p>'; }).join("");
  }
  function hexOk(x) { return /^#[0-9a-f]{6}$/i.test(x || ""); }
  var ICONS6 = ["home", "hardware", "battery", "security", "tools", "library"];
  function iconRow(pack) {
    var P = pack && pack !== "meridian" && W.MERIDIAN_ICONS ? W.MERIDIAN_ICONS[pack] : null;
    if (!P) return '<p class="ts-note">Meridian\'s own icons.</p>';
    return '<div class="ts-icons">' + ICONS6.map(function (n) { return '<svg viewBox="' + P.viewBox + '" style="' + (P.mode === "fill" ? "fill:currentColor;stroke:none" : "fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:" + (get("icons.stroke") || 2)) + '">' + P.icons[n] + '</svg>'; }).join("") + '</div><p class="ts-note">' + esc(P.name) + ' · ' + esc(P.licence) + ' · on every app\'s navigation</p>';
  }
  var KIND_TEXT = { meridian: "Meridian (default): each app's scene", aurora: "Aurora", nebula: "Nebula", mesh: "Mesh", waves: "Waves", grid: "Grid horizon", stars: "Star layers", gradient: "Gradient", solid: "Solid colour" };
  function body() {
    var d = draft(), h = "";
    switch (S.tab) {
      case "looks":
        h += '<p class="ts-note">The Looks folder: every look is a starting point, and every part of it can be changed in the other tabs.</p>';
        h += '<p class="ts-sub">Meridian</p><div class="ts-grid">' + OWN.map(function (t, i) { return card(t, i, "own"); }).join("") + '</div>';
        h += '<p class="ts-sub">Meridian\'s scene with effects</p><div class="ts-grid">' + SCENE.map(function (t, i) { return card(t, i, "scene"); }).join("") + '</div>';
        h += '<p class="ts-sub">From open projects</p><div class="ts-grid">' + credited().map(function (t, i) { return card(t, i, "cr"); }).join("") + '</div>';
        break;
      case "colors":
        h += '<p class="ts-sub">From one colour</p><div class="ts-seed"><input type="color" id="tsseed" value="' + esc(d.seed || (d.colors && d.colors.accent) || "#48d8ff") + '" aria-label="The one colour">'
          + seg("__seedmode", [["dark", "Dark"], ["light", "Light"]]) + '<button type="button" class="ghost" data-ts="seed">Make the palette</button></div>'
          + '<p class="ts-note">Background, surface, text, both accents and the three states, all in that colour\'s hue, checked for contrast. Then change any of them below.</p>';
        h += '<div class="ts-cols">' + [["colors.bg", "Background"], ["colors.surface", "Surface"], ["colors.text", "Text"], ["colors.muted", "Muted text"], ["colors.accent", "Accent"], ["colors.accent2", "Second accent"], ["colors.ok", "Good"], ["colors.warn", "Warning"], ["colors.bad", "Problem"]].map(function (c) { return col(c[0], c[1]); }).join("") + '</div>';
        h += '<p class="ts-sub">Mode</p>' + seg("mode", [["dark", "Dark"], ["light", "Light"]]);
        break;
      case "shape":
        h += '<p class="ts-sub">Corner radius</p>' + rng("shape.radius", 0, 32, 1, 18, " px");
        h += '<p class="ts-sub">Buttons</p>' + seg("shape.buttons", [["pill", "Pill"], ["rounded", "Rounded"], ["sharp", "Sharp"], ["cut", "Cut corners"]]);
        h += '<p class="ts-sub">Cards</p>' + seg("shape.cards", [["glass", "Glass"], ["solid", "Solid"], ["outline", "Outline"]]);
        h += '<p class="ts-sub">Border</p>' + rng("shape.border", 0, 3, 0.5, 0, " px");
        h += '<p class="ts-sub">Travelling light round windows</p>' + seg("shape.rim", [[true, "On"], [false, "Off"]]);
        h += '<p class="ts-sub">Glass blur</p>' + rng("glass.blur", 0, 40, 1, 20, " px") + '<p class="ts-sub">Glass strength</p>' + rng("glass.alpha", 0, 1, 0.05, 0.55, "");
        h += '<p class="ts-sub">Spacing</p>' + seg("space", [["compact", "Compact"], ["regular", "Regular"], ["roomy", "Roomy"]]);
        break;
      case "fx":
        h += '<p class="ts-sub">Lens glass</p>' + rng("fx.glass", 0, 1, 0.05, 0, "") + '<p class="ts-note">Cards and the tab bar bend what lies behind them at their edges, like a lens: Meridian\'s own scene too, live.</p>';
        h += '<p class="ts-sub">Tilt</p>' + rng("fx.tilt", 0, 1, 0.05, 0, "") + '<p class="ts-note">Cards lean with the phone (gyroscope) and toward the finger that presses them.</p>';
        h += '<p class="ts-sub">Depth</p>' + rng("fx.depth", 0, 1, 0.05, 0, "") + '<p class="ts-note">Cards and the tab bar float above the page and move against it as the phone tilts.</p>';
        h += '<p class="ts-sub">Shadows</p>' + rng("fx.shadow", 0, 1, 0.05, 0, "") + '<p class="ts-note">One light for the whole page: shadows fall away from it and slide as the phone tilts.</p>';
        h += '<p class="ts-note">The gyroscope moves them with Motion On (Settings, Look); with Motion off the light stands still. Effects sit on any look, Meridian\'s scene included.</p>';
        break;
      case "type":
        h += '<p class="ts-sub">Typeface</p>' + seg("type.family", [["system", "System"], ["condensed", "Condensed"], ["serif", "Serif"], ["mono", "Mono"]]);
        h += '<p class="ts-sub">Headings</p>' + seg("type.weight", [[500, "Medium"], [600, "Semibold"], [700, "Bold"], [800, "Heavy"]]);
        h += '<p class="ts-note">Typefaces are the phone\'s own: nothing is downloaded.</p>';
        break;
      case "icons":
        h += '<p class="ts-sub">Icon set</p>' + seg("icons.pack", [["meridian", "Meridian"], ["lucide", "Lucide"], ["tabler", "Tabler"], ["phosphor", "Phosphor"]]) + iconRow(get("icons.pack"));
        h += '<p class="ts-sub">Line weight (every line icon)</p>' + rng("icons.stroke", 1, 3, 0.25, 2, "");
        h += '<p class="ts-sub">Duotone navigation</p>' + seg("icons.duo", [[true, "On"], [false, "Off"]]);
        break;
      case "bg":
        h += '<div class="ts-kinds">' + ["meridian", "aurora", "nebula", "mesh", "waves", "grid", "stars", "gradient", "solid"].map(function (k) { return '<button type="button" data-ts-set="bg.kind" data-ts-v=\'"' + k + '"\' class="' + ((get("bg.kind") || "meridian") === k ? "on" : "") + '">' + esc(KIND_TEXT[k]) + '</button>'; }).join("") + '</div>';
        if (get("bg.kind") && get("bg.kind") !== "meridian" && get("bg.kind") !== "solid") {
          h += '<canvas id="tsprev" class="ts-prev"></canvas>';
          h += '<div class="ts-cols">' + col("bg.c1", "Colour 1", "colors.accent") + col("bg.c2", "Colour 2", "colors.accent2") + col("bg.c3", "Colour 3", "colors.muted") + '</div>';
          h += '<p class="ts-sub">Intensity</p>' + rng("bg.intensity", 0, 1, 0.05, 0.8, "") + '<p class="ts-sub">Speed</p>' + rng("bg.speed", 0, 2, 0.05, 1, "×") + '<p class="ts-sub">Gyroscope</p>' + rng("bg.gyro", 0, 1, 0.05, 1, "");
          h += '<p class="ts-sub">Film grain</p>' + seg("bg.grain", [[true, "On"], [false, "Off"]]);
          h += '<p class="ts-note">Tilt and twist come from the same motion engine as Meridian\'s scenes (Motion On). 30 frames a second, 60 on Motion level High, nothing while an app is hidden.</p>';
        } else if (get("bg.kind") === "solid") h += '<p class="ts-note">The background colour from Colours, nothing moving: the lightest on the battery.</p>';
        else h += '<p class="ts-note">Meridian: each app\'s own living picture with the gyroscope. The default.</p>';
        break;
      case "apps":
        h += '<p class="ts-note">Changes for one app only, on top of the suite\'s theme.</p>' + '<div class="ts-seg">' + ["chat", "gaming", "parallel", "nullcloud", "core"].map(function (a) { return '<button type="button" data-ts-app="' + a + '" class="' + (S.appSel === a ? "on" : "") + '">' + a.charAt(0).toUpperCase() + a.slice(1) + '</button>'; }).join("") + '</div>';
        h += '<div class="ts-cols">' + col("colors.accent", "Accent") + col("colors.bg", "Background") + '</div><p class="ts-sub">Background</p><div class="ts-kinds">' + ["", "meridian", "aurora", "nebula", "mesh", "waves", "grid", "stars", "solid"].map(function (k) { return '<button type="button" data-ts-set="bg.kind" data-ts-v=\'' + JSON.stringify(k) + '\' class="' + ((get("bg.kind") || "") === k ? "on" : "") + '">' + esc(k ? KIND_TEXT[k] : "Same as the suite") + '</button>'; }).join("") + '</div>';
        h += '<p class="ts-sub">Icon set</p>' + seg("icons.pack", [["", "Same as the suite"], ["meridian", "Meridian"], ["lucide", "Lucide"], ["tabler", "Tabler"], ["phosphor", "Phosphor"]]);
        break;
      case "credits":
        var seen = {};
        h += '<p class="ts-note">Every preset from an open project keeps its credit. Colours are read from each project\'s own files; the full licence texts are under Licenses.</p>';
        credited().concat(Object.keys(W.MERIDIAN_ICONS || {}).map(function (k) { var p = W.MERIDIAN_ICONS[k]; return { credit: { project: p.name, licence: p.licence, url: p.url, from: "icons" } }; })).forEach(function (t) {
          var c = t.credit; if (seen[c.project]) return; seen[c.project] = 1;
          h += '<div class="ts-cr"><b>' + esc(c.project) + '</b><small>' + esc(c.licence) + ' · ' + esc(c.url) + '</small></div>';
        });
        break;
      case "share":
        h += '<p class="ts-note">A theme is plain text. Copy it to share; paste one to try it.</p><textarea id="tsjson" rows="8">' + esc(JSON.stringify(T() ? T().clean(draft()) : draft(), null, 1)) + '</textarea>'
          + '<div class="ts-btns"><button type="button" class="ghost" data-ts="copy">Copy</button><button type="button" class="ghost" data-ts="paste">Use the pasted theme</button></div>';
        break;
    }
    return h;
  }
  var TABS = [["looks", "Looks"], ["colors", "Colours"], ["fx", "Effects"], ["shape", "Shape"], ["type", "Type"], ["icons", "Icons"], ["bg", "Background"], ["apps", "Per app"], ["credits", "Credits"], ["share", "Share"]];
  function html() {
    var d = draft();
    return '<div class="ts-pane"><div class="ts-top"><div><small>THEME STUDIO</small><b>' + esc(d.meridian ? "Meridian" : d.name || "Custom") + '</b></div><button type="button" class="ghost" data-ts="close">Close</button></div>'
      + '<div class="ts-contrast">' + contrastHtml() + '</div>'
      + '<div class="ts-tabs">' + TABS.map(function (t) { return '<button type="button" data-ts-tab="' + t[0] + '" class="' + (S.tab === t[0] ? "on" : "") + '">' + t[1] + '</button>'; }).join("") + '</div>'
      + '<div class="ts-body">' + body() + '</div>'
      + '<div class="ts-act"><button type="button" class="ghost" data-ts="reset">Back to Meridian</button><button type="button" class="btn" data-ts="publish">Use in all apps</button></div>'
      + (S.msg ? '<p class="ts-note" role="status">' + esc(S.msg) + '</p>' : "") + '</div>';
  }
  function paint() {
    var el = $("tstudio"); if (!el) return;
    var top = el.querySelector(".ts-body") ? el.querySelector(".ts-body").scrollTop : 0;
    el.innerHTML = html();
    var b = el.querySelector(".ts-body"); if (b) b.scrollTop = top;
    var cv = $("tsprev"); if (cv && T()) T().preview(cv, draft());
  }
  function open() {
    var el = $("tstudio"); if (!el) { el = D.createElement("div"); el.id = "tstudio"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Theme Studio"); D.body.appendChild(el); }
    S.open = true; S.draft = current() || { name: "Meridian", meridian: true }; S.msg = ""; el.hidden = false; paint();
  }
  function close() { var el = $("tstudio"); if (el) el.hidden = true; S.open = false; if (T()) T().apply(current()); S.draft = null; }

  D.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("#tsopen,#tstudio [data-ts],#tstudio [data-ts-tab],#tstudio [data-ts-set],#tstudio [data-ts-preset],#tstudio [data-ts-app],#tstudio [data-ts-fix],#tstudio [data-ts-clear]"); if (!b) return;
    if (b.id === "tsopen") { open(); return; }
    var a = function (n) { return b.getAttribute(n); };
    if (a("data-ts-tab")) { S.tab = a("data-ts-tab"); paint(); return; }
    if (a("data-ts-app")) { S.appSel = a("data-ts-app"); paint(); return; }
    if (a("data-ts-set") === "__seedmode") { S.seedMode = JSON.parse(a("data-ts-v")); paint(); return; }
    if (a("data-ts-set")) { var v = JSON.parse(a("data-ts-v")); set(a("data-ts-set"), v === "" ? null : v); paint(); return; }
    if (a("data-ts-clear")) { set(a("data-ts-clear"), null); paint(); return; }
    if (a("data-ts-fix")) { set("colors." + a("data-ts-fix"), a("data-ts-to")); paint(); return; }
    if (a("data-ts-preset")) {
      var p = a("data-ts-preset").split(":"), list = p[0] === "own" ? OWN : p[0] === "scene" ? SCENE : credited(), t = JSON.parse(JSON.stringify(list[+p[1]]));
      S.draft = t; preview(); paint(); return;
    }
    switch (a("data-ts")) {
      case "close": close(); break;
      case "seed": {
        var sv = $("tsseed"), made = sv && T() ? T().fromSeed(sv.value, S.seedMode) : null;
        if (!made) break;
        var dd = draft(); delete dd.meridian; delete dd.credit; dd.name = made.name; dd.mode = made.mode; dd.seed = made.seed; dd.colors = made.colors;
        if (!dd.bg) dd.bg = { kind: "meridian" };
        preview(); S.msg = "Palette made from " + made.seed + ". Change any colour below."; paint(); break;
      }
      case "reset": S.draft = { name: "Meridian", meridian: true }; preview(); paint(); break;
      case "publish": {
        if (!T()) { S.msg = "The theme engine is not in this build."; paint(); break; }
        var d = draft(), r = T().publish(d.meridian ? null : d);
        S.msg = r.ok ? (d.meridian ? "Meridian is back in every app." : "\"" + (d.name || "Custom") + "\" is now in every app.") : "Not published: " + (r.why || "Core refused it"); paint(); break;
      }
      case "copy": { var tx = $("tsjson"); if (tx) { tx.select(); try { navigator.clipboard.writeText(tx.value); S.msg = "Copied."; } catch (e) { D.execCommand && D.execCommand("copy"); S.msg = "Copied."; } paint(); } break; }
      case "paste": {
        var tj = $("tsjson"), o = null; try { o = JSON.parse(tj.value); } catch (e) { o = null; }
        var c = o && T() ? T().clean(o) : null;
        if (!c) { S.msg = "That is not a theme."; paint(); break; }
        S.draft = c; preview(); S.msg = "Loaded \"" + c.name + "\". Use in all apps to keep it."; paint(); break;
      }
    }
  });
  D.addEventListener("input", function (ev) {
    var e = ev.target; if (!e || !e.closest || !e.closest("#tstudio")) return;
    if (e.hasAttribute("data-ts-rng")) { var v = Number(e.value); set(e.getAttribute("data-ts-rng"), v); var bl = e.nextElementSibling; if (bl) bl.textContent = e.value; if (e.getAttribute("data-ts-rng").indexOf("bg.") === 0) { var cv = $("tsprev"); if (cv) { var n = cv.cloneNode(); cv.parentNode.replaceChild(n, cv); T().preview(n, draft()); } } }
    else if (e.hasAttribute("data-ts-col")) { set(e.getAttribute("data-ts-col"), e.value); var cd = e.parentNode.querySelector("code"); if (cd) cd.textContent = e.value; var ct = D.querySelector("#tstudio .ts-contrast"); if (ct) ct.innerHTML = contrastHtml(); }
  });
  D.addEventListener("change", function (ev) { if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute("data-ts-col")) paint(); });

  (function styles() {
    var s = D.createElement("style");
    s.textContent = [
      "#tstudio{position:fixed;inset:0;z-index:60;display:flex;justify-content:center;background:var(--g-scrim,rgba(4,5,12,.42));backdrop-filter:blur(6px)}#tstudio[hidden]{display:none}",
      ".ts-pane{width:min(720px,100%);height:100%;display:flex;flex-direction:column;gap:10px;padding:16px;box-sizing:border-box;background:var(--g-fill,rgba(10,12,24,.85));backdrop-filter:var(--g-blur,blur(20px));color:var(--q-text,#eef1f8)}",
      ".ts-top{display:flex;justify-content:space-between;align-items:center}.ts-top small{display:block;letter-spacing:.2em;color:var(--th-accent,var(--acc,#48d8ff));font-weight:700}.ts-top b{font-size:20px}",
      ".ts-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.ts-tabs button,.ts-seg button,.ts-kinds button{flex:none;padding:8px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:transparent;color:inherit}",
      ".ts-tabs button.on,.ts-seg button.on,.ts-kinds button.on{background:var(--th-accent,var(--acc,#48d8ff));color:var(--th-ink,#04120e);border-color:transparent}",
      ".ts-body{flex:1;overflow:auto;display:flex;flex-direction:column;gap:8px}.ts-sub{margin:8px 0 0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.75}.ts-note{font-size:12px;opacity:.72;margin:4px 0}",
      ".ts-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.ts-card{text-align:left;padding:10px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.03);color:inherit;display:flex;flex-direction:column;gap:4px}",
      ".ts-card.on{border-color:var(--th-accent,var(--acc,#48d8ff));box-shadow:0 0 18px -4px var(--th-accent,var(--acc,#48d8ff))}.ts-card small{opacity:.65;font-size:11px}.ts-sw{display:flex;gap:3px}.ts-sw i{flex:1;height:22px;border-radius:5px;border:1px solid rgba(255,255,255,.12)}",
      ".ts-seg,.ts-kinds{display:flex;flex-wrap:wrap;gap:6px}.ts-rng{display:flex;align-items:center;gap:10px}.ts-rng input{flex:1}.ts-rng b{min-width:56px;text-align:right;font-variant-numeric:tabular-nums}",
      ".ts-cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}.ts-col{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:12px;background:rgba(255,255,255,.04)}.ts-col input{width:38px;height:30px;border:0;padding:0;background:none}.ts-col span{flex:1;font-size:13px}.ts-col code{font-size:11px;opacity:.7}.ts-x{border:0;background:none;color:inherit;opacity:.6;font-size:16px}",
      ".ts-icons{display:flex;gap:14px;padding:10px 4px}.ts-icons svg{width:28px;height:28px;color:var(--th-accent,var(--acc,#48d8ff))}.ts-prev{width:100%;height:180px;border-radius:16px;display:block;background:#000}",
      ".ts-seed{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.ts-seed input{width:46px;height:38px;border:0;padding:0;background:none}",
      ".ts-ok{color:var(--th-ok,#34d399);margin:0;font-size:13px}.ts-warn{color:var(--th-warn,#fbbf24);margin:0;font-size:13px}.ts-fix{margin-left:8px;padding:3px 10px;border-radius:999px;border:1px solid currentColor;background:none;color:inherit}",
      "#tstudio .btn,#tstudio .ghost{padding:10px 16px;border-radius:999px;font:inherit;font-weight:600;color:inherit;border:1px solid rgba(255,255,255,.18);background:transparent;box-shadow:none}",
      "#tstudio .btn{background:var(--th-accent,var(--acc,#48d8ff));color:var(--th-ink,#04120e);border-color:transparent}",
      ".ts-act{display:flex;gap:8px;justify-content:flex-end}.ts-btns{display:flex;gap:8px}.ts-cr{padding:8px 0;border-bottom:1px solid rgba(255,255,255,.08)}.ts-cr small{display:block;opacity:.65;font-size:11px;overflow-wrap:anywhere}#tsjson{width:100%;box-sizing:border-box;font:12px ui-monospace,monospace}"
    ].join("\n");
    (D.head || D.documentElement).appendChild(s);
  })();
  W.ThemeStudio = { open: open, close: close, state: function () { return S; }, presets: function () { return OWN.concat(SCENE, credited()); } };
})();
