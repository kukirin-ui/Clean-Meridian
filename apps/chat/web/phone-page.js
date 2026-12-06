/* Meridian Chat: the Phone page. One page for this phone and the local model:
   - names and sensors come from Meridian Core (its helper reads getprop and /sys/class/thermal); nothing is guessed
     before Core answers;
   - Heat Guard pauses the local model at a limit and Safeguard resumes it (Termux owns llama-server, so Termux sends the
     STOP and CONT signals); with Safeguard off the answer stops instead;
   - CPU clusters as the kernel lists them (one per cpufreq policy): ticked clusters are where llama-server runs
     (Termux starts it with taskset);
   - memory, the model that answers, every llama.cpp setting of that model, and Fit check as a sub-page;
   - Pipeline (2.6.13): the fix ladder for Parallel's Diagnose: fixer (8080), helper (8081), judge (8082) (chat.js);
   - Speed test of the model in focus and of every ladder model, with the last result next to it.
   It uses Chat's own state and helpers (chat.js); it adds no second store. */
(function () {
  "use strict";
  var pg = { core: null, busy: false, at: 0, timer: 0, open: {} };
  var PROPS = ["ro.product.marketname", "ro.product.vendor.marketname", "ro.config.marketing_name", "ro.product.manufacturer", "ro.product.model",
    "ro.soc.manufacturer", "ro.soc.model", "ro.hardware.chipname", "ro.board.platform", "ro.build.version.release"];
  /* 2.6.58: with core-telemetry.js Chat reads only the phone's name (once); every temperature comes from Core's tlm.phone.
     The thermal read below is only for an older Core that does not publish tlm.phone. */
  var NAME_ONLY = 'echo "PROP|' + PROPS.map(function (p) { return "$(getprop " + p + ")"; }).join("|") + '"\n';
  var READ = 'echo "PROP|' + PROPS.map(function (p) { return "$(getprop " + p + ")"; }).join("|") + '"\n'
    + 'dumpsys thermalservice 2>/dev/null | grep -o "Temperature{mValue=[^}]*}"\n'
    + 'for z in /sys/class/thermal/thermal_zone*; do t=$(cat $z/temp 2>/dev/null) || continue; echo "Z|$(cat $z/type 2>/dev/null)|$t"; done';
  /* Android's thermal service (adb shell may read it on every phone; /sys/class/thermal is closed on many): its types */
  var HAL_TYPE = { 0: "cpu", 1: "gpu", 2: "batt", 3: "skin", 9: "npu", 13: "soc" };
  var KEYS = [["batt", "Battery", "bat"], ["cpu", "CPU", "chip"], ["gpu", "GPU", "gpu"], ["ap", "AP", "layers"]];
  var RANGE = { heat: { batt: [30, 65], cpu: [50, 100], gpu: [50, 100], ap: [45, 95] }, safe: { batt: [25, 60], cpu: [40, 95], gpu: [40, 95], ap: [35, 90] } };

  function hasCore() { try { return MeridianCap.has("shell"); } catch (e) { return false; } }

  /* ---------- readings from Core ---------- */
  function cel(raw) { var v = Number(String(raw).trim()); if (!isFinite(v)) return null; if (Math.abs(v) >= 1000) v = v / 1000; else if (Math.abs(v) >= 150) v = v / 10; return v > -30 && v < 150 ? Math.round(v * 10) / 10 : null; }
  /* 2.6.58: Core is the suite's one telemetry reader (tlm.phone, core-telemetry.js); this page reads the sensors itself only
     when Core does not publish (an older Core, or its helper is off). The phone's name is read once. */
  function tlm() { return window.MeridianTelemetry ? MeridianTelemetry.fresh() : null; }
  function zonesNow() {
    var d = tlm(); if (d && d.zones) return d.zones.map(function (z) { return [z.n, z.t, z.type]; });
    if (pg.core && pg.core.zones && pg.core.zones.length) return pg.core.zones;
    return pg.local && Date.now() - pg.local.at < 30000 ? pg.local.zones : [];
  }
  /* 3.0.00: live readings follow the model. Off by default; while a model runs (or always, or only on this page, as the owner
     picks in Tweaks) Chat asks Core to read every 10 s. Without Core it reads /sys/class/thermal itself (the same files and the
     same app permission Termux would have, without taking Termux's job slot); phones that close those files show nothing then. */
  var LIVE = [["model", "While a model runs"], ["always", "Always"], ["page", "Only on this page"]];
  function liveMode() { var m = X.liveRead; return m === "always" || m === "page" ? m : "model"; }
  function modelUp() { try { return !!(X.mesh && X.mesh.loaded) || (typeof anyRoleUp === "function" && anyRoleUp()); } catch (e) { return false; } }
  function liveWanted() { var m = liveMode(); return xsheet === "phone" || m === "always" || (m === "model" && modelUp()); }
  function readLocal() {
    if (typeof sys !== "function") return;
    var zs = [], miss = 0;
    for (var i = 0; i < 96 && miss < 4; i++) {
      var dir = "/sys/class/thermal/thermal_zone" + i + "/", ty = sys(dir + "type").trim();
      if (!ty) { miss++; continue; }
      miss = 0; var t = cel(sys(dir + "temp")); if (t != null) zs.push([ty, t]);
    }
    pg.local = { at: Date.now(), zones: zs };
  }
  /* Chat reads the files itself only when Core gives nothing: no Core, or Core silent for 8 s (helper off, older Core) */
  function needLocal() {
    if (tlm() || (pg.core && pg.core.zones && pg.core.zones.length)) return false;
    return !hasCore() || Date.now() - (pg.liveSince || Date.now()) > 8000;
  }
  function liveTick() {
    var on = liveWanted();
    if (window.MeridianTelemetry) MeridianTelemetry.want(on);
    if (!on || document.hidden) { pg.liveSince = 0; return; }
    if (!pg.liveSince) pg.liveSince = Date.now();
    /* Core gets 8 s to publish; without Core (or with Core silent) Chat reads the files itself */
    if (needLocal()) readLocal();
  }
  setInterval(liveTick, 10000);
  function readCore(cb) {
    if (!hasCore() || pg.busy) { if (cb) cb(); return; }
    var viaCore = !!(window.MeridianTelemetry && (tlm() || Date.now() - (pg.t0 || (pg.t0 = Date.now())) < 8000));   /* Core gets 8 s to answer */
    if (viaCore && pg.core && pg.core.props && pg.core.props["ro.product.model"]) { if (cb) cb(); return; }   /* no second reader */
    pg.busy = true;
    MeridianExec.run(viaCore ? NAME_ONLY : READ, "shell", function (r) {
      pg.busy = false; pg.at = Date.now();
      var out = String((r && r.out) || ""), c = { props: {}, zones: [], hal: [] }, seen = {};
      out.split("\n").forEach(function (l) {
        var h = l.match(/mValue=(-?[\d.]+), mType=(-?\d+), mName=([^,}]+)/);
        /* 2.6.58: dumpsys thermalservice lists "Cached temperatures" (old) before "Current temperatures from HAL": the last
           reading of a sensor is the live one (the first one kept the numbers frozen) */
        if (h) { var nm = h[3].trim(), tv = Number(h[1]); if (tv > -30 && tv < 150) { if (seen[nm] != null) c.hal[seen[nm]] = [nm, Math.round(tv * 10) / 10, Number(h[2])]; else { seen[nm] = c.hal.length; c.hal.push([nm, Math.round(tv * 10) / 10, Number(h[2])]); } } return; }
        var f = l.split("|");
        if (f[0] === "PROP") PROPS.forEach(function (p, i) { c.props[p] = String(f[i + 1] || "").trim(); });
        else if (f[0] === "Z" && f[1]) { var t = cel(f[2]); if (t != null) c.zones.push([f[1].trim(), t]); }
      });
      if (c.hal.length) c.zones = c.hal.map(function (z) { return [z[0], z[1], z[2]]; }).concat(c.zones);
      if (c.props["ro.product.model"] || c.zones.length) pg.core = c;
      if (cb) cb();
    });
  }
  /* the highest reading of one kind: Android's own type when the thermal service gave one, else the zone's name */
  function maxOf(rx, not, kind) {
    var zs = zonesNow(), typed = zs.filter(function (z) { return z[2] != null && HAL_TYPE[z[2]] === kind; }), best = null;
    (typed.length ? typed : zs.filter(function (z) { return z[2] == null && rx.test(z[0]) && !(not && not.test(z[0])); })).forEach(function (z) { if (best == null || z[1] > best) best = z[1]; });
    return best;
  }
  function apZone() {
    var zs = zonesNow();
    var z = zs.filter(function (z) { return /^ap$|^ap[_ -]|ap_?therm/i.test(z[0]); });
    if (!z.length) z = zs.filter(function (z) { return z[2] === 3 || z[2] === 13 || (z[2] == null && /^(soc|skin)|skin|soc_?therm/i.test(z[0])); });
    return z.length ? z.slice().sort(function (a, b) { return b[1] - a[1]; })[0] : null;
  }
  function temps() {
    /* 2.6.58: Android's thermal service (type battery) first; the app's own battery reading only when it is missing, and only
       when it makes sense once scaled (some phones report tenths, some hundredths: 140 °C was a hundredths value read as tenths) */
    var b = tlm() && tlm().battery != null ? tlm().battery : maxOf(/^bat|battery/i, /sub/i, "batt");
    if (b == null) try { var v = Number(MeridianPhone.batteryTemp()); [v, v / 10, v / 100].some(function (x) { if (x >= 5 && x <= 80) { b = Math.round(x * 10) / 10; return true; } return false; }); } catch (e) { }
    var ap = apZone();
    return { batt: b, cpu: maxOf(/cpu|big|mid|little|prime|cluster|silver|gold|tsens/i, /gpu|ddr|batt|g3d/i, "cpu"), gpu: maxOf(/gpu|g3d|mali|adreno|kgsl/i, null, "gpu"), ap: ap ? ap[1] : null, apName: ap ? (/^ap/i.test(ap[0]) ? "AP" : (ap[2] === 3 || /skin/i.test(ap[0])) ? "Skin" : "SoC") : "AP" };
  }
  function deviceName() {
    var p = (pg.core && pg.core.props) || {}; if (!p["ro.product.model"]) return "";
    var mk = p["ro.product.marketname"] || p["ro.product.vendor.marketname"] || p["ro.config.marketing_name"];
    var man = p["ro.product.manufacturer"] || ""; man = man.charAt(0).toUpperCase() + man.slice(1);
    return mk ? (mk.toLowerCase().indexOf(man.toLowerCase()) === 0 ? mk : man + " " + mk) : (man + " " + p["ro.product.model"]).trim();
  }
  /* the family from the code Android reports, the code itself in brackets: "Exynos (s5e9955)", "Snapdragon (SM8750)" */
  function socName() {
    var p = (pg.core && pg.core.props) || {}, man = p["ro.soc.manufacturer"] || "";
    var s = p["ro.soc.model"] || p["ro.hardware.chipname"] || p["ro.board.platform"] || "";
    if (/exynos/i.test(s)) return s.replace(/exynos\s*/i, "Exynos ");
    var fam = /^s5e\d/i.test(s) ? "Exynos" : /^(sm|sdm|msm)\d/i.test(s) ? "Snapdragon" : /^mt\d/i.test(s) ? "MediaTek" : /qualcomm|qti/i.test(man) ? "Snapdragon" : /samsung/i.test(man) ? "Exynos" : /mediatek/i.test(man) ? "MediaTek" : "";
    return fam ? fam + (s && fam.toLowerCase() !== s.toLowerCase() ? " (" + s + ")" : "") : (s || man);
  }

  /* ---------- Heat Guard and Safeguard settings ----------
     3.0.00: the limits are the owner's, for the whole family: they live in Core (prm.suite) and every app follows the same
     ones. Chat keeps its own copy (X.guard) so it still guards without Core; with Core, Core's values win, a change here goes
     to Core (Core keeps Safeguard 2 °C under Heat Guard), and a change made in Core or another app arrives here. The first
     time Core is there and has no limits yet, Chat hands it the ones the owner already set here. */
  var guardPushed = false;
  function mindApi() { return window.MeridianMind && typeof MeridianMind.suite === "function" ? MeridianMind : null; }
  function adoptGuard(s) { ["heat", "safe"].forEach(function (side) { if (s && s[side]) X.guard[side] = Object.assign({}, X.guard[side], s[side]); }); }
  function guardToCore(side) {
    var m = mindApi(); if (!m) return;
    var o = {}; o[side] = X.guard[side];
    var r = m.setSuite(o); if (r && r.ok) adoptGuard(r);
  }
  function guard() {
    if (!X.guard) {
      var old = meshTune().heatC;
      X.guard = { heat: { on: !!old, batt: old || 45, cpu: 85, gpu: 80, ap: 75 }, safe: { on: true, batt: 38, cpu: 70, gpu: 65, ap: 60 } };
    }
    var m = mindApi(), s = m ? m.suite() : null;
    if (s && s.heat && s.safe) adoptGuard(s);
    else if (m && !guardPushed) { guardPushed = true; var r = m.setSuite({ heat: X.guard.heat, safe: X.guard.safe }); if (r && r.ok) adoptGuard(r); }
    return X.guard;
  }
  function guardSet(side, k, v) {
    var g = guard(), r = RANGE[side][k]; v = Math.max(r[0], Math.min(r[1], Math.round(Number(v))));
    g[side][k] = v;
    if (side === "heat" && g.safe[k] > v - 2) g.safe[k] = Math.max(RANGE.safe[k][0], v - 2);
    if (side === "safe" && v > g.heat[k] - 2) g.safe[k] = g.heat[k] - 2;
    saveX();
    guardToCore(side);
  }

  /* ---------- the model in focus: the one chosen, else the loaded one, else the smallest ---------- */
  function focus() {
    var ms = meshModels();
    return ms.find(function (m) { return m.id === X.mesh.lock; }) || ms.find(function (m) { return m.id === X.mesh.loaded; }) || ms.slice().sort(bySize)[0] || null;
  }
  /* the quantization in the file name: two files of one model (Q4_K_M and Q8_0) have the same name in the list */
  function qOf(m) { return ((String(m && m.file || "").match(/(I?Q\d_[A-Z0-9_]+|Q\d_\d|F16|BF16|F32)/i) || [])[1] || "").toUpperCase(); }
  function mLabel(x) { var q = qOf(x); return x.name + (q ? " · " + q : "") + " · " + paramsOf(x) + "B"; }
  /* which model the llama.cpp settings card edits: every model in use (the one that answers, the fixer, the helper, the
     judge) has its own full settings; one chip per model, named by the jobs it does */
  function llamaGroups() {
    var g = [];
    /* 3.0.34 named by port; a port the owner added brings its model too */
    var extra = window.MeridianPortWin ? MeridianPortWin.extraModels() : [];
    [[String(MAIN_PORT), fixerModel()], [String(ROLES.helper.port), roleModel("helper")], [String(ROLES.judge.port), roleModel("judge")]].concat(extra, [["Chat", focus()]]).forEach(function (x) {
      if (!x[1]) return; var have = g.filter(function (y) { return y.m.id === x[1].id; })[0];
      if (have) have.jobs.push(x[0]); else g.push({ m: x[1], jobs: [x[0]] });
    });
    return g;
  }
  function llamaModel() { var g = llamaGroups(), w = g.filter(function (x) { return x.m.id === pg.llamaFor; })[0]; return (w || g[0] || { m: null }).m; }

  /* ---------- pieces ---------- */
  function sw(attr, on) { return '<label class="pg-sw"><input type="checkbox" ' + attr + (on ? " checked" : "") + '><i></i></label>'; }
  function pct(v, a, b) { return Math.max(0, Math.min(100, 100 * (v - a) / ((b - a) || 1))) + "%"; }
  function range(attr, v, a, b, step, dis) { return '<input type="range" class="pg-r" ' + attr + ' min="' + a + '" max="' + b + '" step="' + (step || 1) + '" value="' + v + '" style="--p:' + pct(v, a, b) + '"' + (dis ? " disabled" : "") + '>'; }
  /* 2.6.13: a card that folds (Tweaks has no long scroll of everything at once); open state is kept per key */
  function dcard(key, icon, title, sub, tail, body) {
    return '<section class="pg-c"><details class="pg-d" data-pgopen="' + key + '"' + (pg.open[key] ? " open" : "") + '><summary><span class="pg-ic">' + svg(icon) + '</span><span style="flex:1;min-width:0"><b style="font-size:14.5px">' + title + '</b>' + (sub ? '<small style="display:block;color:var(--x-mut);font-size:12px">' + sub + '</small>' : '') + '</span></summary>'
      + (tail ? '<div style="display:flex;justify-content:flex-end;margin:8px 0 2px">' + tail + '</div>' : '') + body + '</details></section>';
  }
  function card(icon, title, sub, tail, body) { return '<section class="pg-c"><div class="pg-ch"><span class="pg-ic">' + svg(icon) + '</span><span class="pg-tt"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (tail || "") + '</div>' + body + '</section>'; }
  function tempsHtml(t) {
    var chip = function (icon, name, v, lim) { return v == null ? "" : '<span class="pg-t' + (lim && v >= lim ? " hot" : "") + '">' + svg(icon) + '<em>' + name + '</em><b>' + Math.round(v) + '°</b></span>'; };
    var g = guard();
    return chip("bat", "Battery", t.batt, g.heat.batt) + chip("chip", "CPU", t.cpu, g.heat.cpu) + chip("gpu", "GPU", t.gpu, g.heat.gpu) + chip("layers", t.apName, t.ap, g.heat.ap);
  }
  function sensHtml() { return (zonesNow()).map(function (z) { return '<span>' + esc(z[0]) + '</span><b>' + z[1] + ' °C</b>'; }).join(""); }

  function liveHtml() {
    return '<label class="x-muted" style="display:block;margin-top:10px">Live readings<select data-pglive="1">' + LIVE.map(function (o) { return '<option value="' + o[0] + '"' + (liveMode() === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></label>'
      + '<p class="pg-note">Meridian Core reads the sensors; without Core, Chat reads the ones Android lets an app read.</p>';
  }
  function deviceCard() {
    var name = deviceName(), t = temps(), p = (pg.core && pg.core.props) || {};
    if (!hasCore()) return card("phone", "This phone", "Names and sensors are read by Meridian Core.", "",
      '<p class="pg-note">Start Core\'s helper and this page shows the phone, its chip and every temperature sensor.</p>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" data-open-pkg="com.meridian.core">Open Meridian Core</button></div>'
      + '<div class="pg-temps" id="pgtemps">' + tempsHtml(t) + '</div>' + liveHtml());
    var n = (zonesNow()).length;
    return card("phone", '<span id="pgname">' + esc(name || "Reading…") + '</span>', '<span id="pgsoc">' + esc(name ? socName() + (p["ro.build.version.release"] ? " · Android " + p["ro.build.version.release"] : "") : "") + '</span>', "",
      '<div class="pg-temps" id="pgtemps">' + tempsHtml(t) + '</div>'
      + '<details class="pg-d" data-pgopen="sens"' + (pg.open.sens ? " open" : "") + '><summary><small class="pg-note" style="margin:8px 0 0">All sensors (<span id="pgsensn">' + n + '</span>)</small></summary><div class="pg-sens" id="pgsens">' + sensHtml() + '</div></details>' + liveHtml());
  }
  function guardCard(side) {
    var g = guard(), s = g[side], t = temps(), heat = side === "heat";
    var rows = KEYS.map(function (k) {
      var key = k[0], r = RANGE[side][key], v = s[key], have = t[key] != null, label = key === "ap" ? t.apName : k[1];
      return '<div class="pg-row' + (have || key === "batt" ? "" : " off") + '"><span>' + svg(k[2]) + esc(label) + '</span><span class="pg-v" id="pgv-' + side + key + '">' + (heat ? "≤ " : "≤ ") + v + '°C</span>'
        + '<button type="button" class="pg-pm" data-pgpm="' + side + '|' + key + '|-1" aria-label="Lower">−</button>'
        + range('data-pgg="' + side + '|' + key + '" aria-label="' + esc(label) + '"', v, r[0], r[1], 1, !s.on)
        + '<button type="button" class="pg-pm" data-pgpm="' + side + '|' + key + '|1" aria-label="Higher">+</button></div>';
    }).join("");
    return dcard(heat ? "heat" : "safe", heat ? "therm" : "shield", heat ? "Heat Guard" + (s.on ? " · on" : "") : "Safeguard" + (s.on ? " · on" : ""),
      heat ? "Pauses the local model when a reading reaches its limit." : "Resumes the model when every reading is at or below.",
      sw('data-pgon="' + side + '"', s.on), rows
      + (heat ? '' : '<p class="pg-note">' + (s.on ? "A paused answer continues by itself." : "Off: at a Heat Guard limit the answer stops instead of pausing.") + (hasCore() ? '' : ' CPU, GPU and AP need Core; the battery is read without it.') + '</p>'));
  }
  function kindOf(c, all) {
    var caps = all.map(function (x) { return x.cap; }).filter(Boolean); if (caps.length < 2 || !c.cap) return "";
    var lo = Math.min.apply(null, caps), hi = Math.max.apply(null, caps);
    return c.cap === lo ? "efficiency" : c.cap === hi && all.length > 2 ? "prime" : "performance";
  }
  function clustersCard(r) {
    var cl = r.clusters || [], m = llamaModel(), tu = m ? meshTuneFor(m) : null, use = coreSet(tu ? tu.cores : "");
    var rows = cl.map(function (c, i) {
      var on = !use || c.ids.every(function (id) { return use.indexOf(id) >= 0; }), k = kindOf(c, cl);
      return '<div class="pg-clu"><input type="checkbox" data-pgclu="' + i + '"' + (on ? " checked" : "") + (m ? "" : " disabled") + ' aria-label="Run the model on ' + esc(MClock.label(c)) + '">'
        + '<b>' + esc(MClock.label(c)) + (k ? '<em>' + k + '</em>' : '') + '</b><span data-pgnow="' + i + '">' + (c.now || "—") + ' MHz</span>'
        + '<small class="x-clk" data-pgclk="' + i + '">' + esc(clkText(c)) + '</small>'
        + '<div class="pg-bar"><i data-pgbar="' + i + '" style="width:' + (c.hw ? Math.round(100 * c.now / c.hw) : 0) + '%"></i></div>'
        + '</div>';
    }).join("");
    return gpuStat(r) + dcard("clu", "chip", "CPU clusters (" + cl.length + ")", m ? "Ticked clusters run " + esc(m.name) + "." : "Add a model to choose where it runs.",
      '<button type="button" class="x-ib sm" id="pgref" aria-label="Read again">' + svg("refresh") + '</button>',
      (rows || '<p class="pg-note">The kernel lists no CPU policies here.</p>')
      + '<p class="pg-note">Termux starts llama-server on the ticked clusters only (taskset). No root needed. The model is the one chosen in llama.cpp settings; each model keeps its own clusters.</p>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" id="pgcluchk"' + (pg.cluBusy ? " disabled" : "") + '>' + (pg.cluBusy ? "Checking…" : "Check where the models run") + '</button></div>'
      + (pg.cluChk ? '<p class="pg-note" style="white-space:pre-line">' + esc(pg.cluChk) + '</p>' : '')
      + sweepHtml(m));
  }
  /* 3.0.00 the thread sweep: llama-bench at 1, 2, 4, 6, 8... threads, then Threads (writing) and Prompt threads (reading)
     are set to the fastest of each */
  function sweepHtml(m) {
    if (!m) return "";
    var i = X.mesh.models.indexOf(m), s = m.sweep, b = typeof sweepBusy !== "undefined" && sweepBusy;
    var res = s ? (s.err ? s.err : "Fastest writing: " + s.tg + " threads · fastest reading: " + s.pp + " threads (set as Threads and Prompt threads). "
      + s.rows.map(function (r) { return r.t + ": " + r.tg.toFixed(1) + " / " + Math.round(r.pp); }).join(" · ") + " tok/s writing / reading.") : "";
    return '<p class="pg-note">Find the best thread count for ' + esc(m.name) + ': measures writing and reading speed at each count once (a few minutes; the model is unloaded meanwhile).</p>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" data-xmsweep="' + i + '"' + (b ? " disabled" : "") + '>' + (b ? "Measuring…" : "Find the best thread count") + '</button></div>'
      + (res ? '<p class="pg-note" role="status">' + esc(res) + '</p>' : '');
  }
  /* 2.6.58: "Cluster 0-3: Now 1300 · Limit 2000 of 2000 MHz", the same words as Core and Gaming (MClock); the cap is never
     called max. 45ce482 had dropped these lines and the GPU clock from Chat's phone panel. */
  function clkText(c) { return MClock.label(c) + ": " + MClock.text(c); }
  function gpuText(r) { return r.gpu ? MClock.text(r.gpu) : r.coreDown ? "needs Core" : "not readable here"; }
  function gpuStat(r) {
    var g = r.gpu, w = g && g.hw ? MClock.pct(g) : 0;
    return '<div class="x-stat" id="pggpu"><div class="x-stath"><b>GPU</b><span id="xgpuline">' + esc(gpuText(r)) + '</span></div>'
      + (g && g.hw ? '<div class="x-bar"><i id="pggpubar" style="width:' + w + '%"></i></div>' : '')
      + '<p class="x-muted">' + (r.gpuMhz ? [r.gpuBusy != null ? "Load " + r.gpuBusy + "%" : "", r.gpuC ? r.gpuC + " °C" : "", r.viaCore ? "read through Meridian Core" : ""].filter(Boolean).join(" · ")
        : r.coreDown ? "Start Meridian Core (helper) to see the GPU here." : "Android hides the GPU from apps. Install and start Meridian Core to read it here.") + '</p></div>';
  }
  function coreSet(str) {
    str = String(str || ""); if (!str) return null; var out = [];
    str.split(",").forEach(function (p) { var a = p.split("-").map(Number); if (a.length === 2) { for (var x = a[0]; x <= a[1]; x++) out.push(x); } else if (isFinite(a[0])) out.push(a[0]); });
    return out;
  }
  function coreStr(ids) {
    ids = ids.slice().sort(function (a, b) { return a - b; }); var out = [], s = null, prev = null;
    ids.forEach(function (n) { if (s == null) { s = prev = n; return; } if (n === prev + 1) { prev = n; return; } out.push(s === prev ? "" + s : s + "-" + prev); s = prev = n; });
    if (s != null) out.push(s === prev ? "" + s : s + "-" + prev);
    return out.join(",");
  }
  function memHtml(r) {
    var used = r.memTotal ? 1 - r.memAvail / r.memTotal : 0, C = 2 * Math.PI * 40;
    return '<div class="pg-ring"><svg viewBox="0 0 96 96"><circle cx="48" cy="48" r="40" stroke="var(--x-line)"/><circle cx="48" cy="48" r="40" stroke="color-mix(in srgb,var(--x-b) 70%,transparent)" stroke-linecap="round" stroke-dasharray="' + (C * used).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg>'
      + '<b>' + (r.memTotal ? gb(r.memTotal - r.memAvail) : "—") + '<small>used · ' + Math.round(100 * used) + '%</small></b></div>'
      + '<div class="pg-kv"><span>Total</span><b>' + (r.memTotal ? gb(r.memTotal) : "—") + '</b><span>Free</span><b>' + (r.memTotal ? gb(r.memAvail) : "—") + '</b>'
      + (r.swapTotal ? '<span>Swap</span><b>' + gb(r.swapTotal - r.swapFree) + ' of ' + gb(r.swapTotal) + '</b>' : '') + '</div>';
  }
  function memCard(r) {
    return dcard("mem", "ram", "Memory", "", "", '<div class="pg-mem" id="pgmem">' + memHtml(r) + '</div>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" id="xfreeram">Release RAM</button><button type="button" class="x-btn ghost" id="xask">Ask about this phone</button></div>');
  }
  /* 2.6.19: the model board. No system picker: three slots on top (1 answers in Chat and fixes first, 2 looks at a
     failed fix anew, 3 decides last), and every model in the list is one row with its own 1 2 3 boxes and an ×.
     Ticking a number puts that model there (a model holds one number); × takes it off the list, the file stays. */
  function slotOf(m) {
    var p = pipeState(), f = fixerModel();
    if (f && f.id === m.id) return 1; if (p.helper === m.id) return 2; if (p.judge === m.id) return 3; return 0;
  }
  function slotModel(n) { return n === 1 ? fixerModel() : pipeModel(pipeState()[n === 2 ? "helper" : "judge"]); }
  function slotUp(n, m) {
    if (!m) return false; var p = pipeState();
    return n === 1 ? X.mesh.loaded === m.id : p.up[n === 2 ? "helper" : "judge"] === m.id;
  }
  function slotState(n, m) {
    if (!m) return "empty"; if (m.missing) return "file not found";
    if (slotUp(n, m)) return "running · :" + (8079 + n);
    return roleBusy === (n === 2 ? "helper" : n === 3 ? "judge" : "") ? "starting…" : "off";
  }
  function setSlot(m, n) {
    var p = pipeState(), cur = slotOf(m);
    if (n === 1 && pickSend && (draft || "").trim() && window.__useLocal) { p.fixer = m.id; saveX(); window.__useLocal(m); return; }
    /* 2.6.58: a model shown as 1 only because it is loaded (fixerModel's fallback) is not chosen yet: a tap on its 1 chooses it
       (before, the tap "cleared" a choice that did not exist and the router kept sending to another model) */
    if (n === 1 && cur === 1 && p.fixer !== m.id && X.mesh.lock !== m.id) cur = 0;
    else if (cur === 1) { p.fixer = ""; X.mesh.lock = ""; } else if (cur === 2) p.helper = ""; else if (cur === 3) p.judge = "";
    if (n && n !== cur) {
      if (n === 1) { p.fixer = m.id; setChoice("local"); X.mesh.lock = m.id; }
      else p[n === 2 ? "helper" : "judge"] = m.id;
    }
    p.note = ""; saveX(); pipeSync();
    paint();
  }
  function shortQ(m) { var q = qOf(m); return q ? q.replace(/^Q(\d)_K_M$/, "Q$1_K_M") : ""; }
  function modelCard() {
    refreshKeyFlag();
    var ms = meshModels().slice().sort(bySize), sc = X.mesh.scan || {}, online = X.choice === "online";
    var slots = [1, 2, 3].map(function (n) {
      var m = slotModel(n), up = slotUp(n, m);
      return '<button type="button" class="pg-slot' + (m ? " on" : "") + (up ? " up" : "") + '" data-pgslot="' + n + '" aria-label="Slot ' + n + (m ? ": " + esc(m.name) : ", empty") + '">'
        + '<i>' + n + '</i><b>' + (m ? esc(m.name) : "—") + '</b><small>' + (m ? esc(shortQ(m) ? shortQ(m) + " · " : "") : "") + esc(slotState(n, m)) + '</small></button>';
    }).join("");
    var PW = window.MeridianPortWin, h = PW ? PW.cards() : '<div class="pg-slots">' + slots + '</div>';
    /* 2.6.58: the context llama-server really has and the last answer's prompt size, for the loaded model (the old phone panel had them) */
    var lm = meshModels().find(function (m) { return m.id === X.mesh.loaded; });
    if (lm) h += '<p class="pg-note" id="xctxline">Context: ' + (lm.nctx ? lm.nctx + " tokens (read from llama-server; setting " + meshTuneFor(lm).ctx + ")" : "not read yet (setting " + meshTuneFor(lm).ctx + ")") + '</p>'
      + '<p class="pg-note" id="xpromptline">Last answer: ' + (lm.lastPrompt ? lm.lastPrompt.tokens + " prompt tokens" + (lm.lastPrompt.exact ? " (from llama-server)" : " (from the reply's token count)") : "no token count yet") + '</p>';
    if (keyPresent || online) h += '<div class="pg-chat"><span>Chat answers with</span><div class="pg-seg"><button type="button" data-pgchat="local" class="' + (online ? "" : "on") + '">1</button><button type="button" data-pgchat="online" class="' + (online ? "on" : "") + '"' + (typeof ONLINE_OFF !== "undefined" && ONLINE_OFF ? ' aria-disabled="true" title="' + esc(ONLINE_OFF) + '"' : "") + '>Online' + (typeof ONLINE_OFF !== "undefined" && ONLINE_OFF ? " (off)" : "") + '</button></div></div>';
    h += ms.map(function (m) {
      var i = X.mesh.models.indexOf(m), n = slotOf(m), b = benchLast(m), q = shortQ(m), up = n && slotUp(n, m);
      /* 3.0.00 no speed test of its own yet: the speed predicted from what other models really did on this phone (speed-predict.js) */
      var pr = !b && !m.missing && window.MeridianSpeed ? window.MeridianSpeed.predict(m) : null;
      var tags = [q, m.bytes ? (m.bytes / 1073741824).toFixed(1) + " GB" : paramsOf(m) + "B", b ? benchFmt(b.tg) + " tok/s" : pr && !pr.measured ? "≈" + benchFmt(pr.tg) + " tok/s predicted (" + pr.backend + ")" : pr ? benchFmt(pr.tg) + " tok/s" : "", m.missing ? "file not found" : ""].filter(Boolean);
      return '<div class="pg-mrow' + (n ? " on" : "") + (m.missing ? " miss" : "") + '"><button type="button" class="pg-mname" data-pgset="' + esc(m.id) + '" aria-label="Settings of ' + esc(m.name) + '">'
        + '<b>' + (up ? '<em class="pg-dot"></em>' : '') + esc(m.name) + '</b><small>' + tags.map(esc).join(" · ") + '</small><small class="pg-path">' + esc(meshPath(m.file).replace(/\/[^\/]*$/, "").replace(TERMUX_HOME, "~")) + '</small></button>'
        + '<div class="pg-nums' + (PW ? " pw-nums" : "") + '">' + (PW ? PW.numButtons(m, i) : [1, 2, 3].map(function (k) { return '<button type="button" class="pg-num' + (n === k ? " on" : "") + '" data-pgnum="' + i + '|' + k + '" aria-pressed="' + (n === k) + '" aria-label="' + esc(m.name) + ' as ' + k + '"' + (m.missing ? " disabled" : "") + '>' + k + '</button>'; }).join(""))
        + '<button type="button" class="pg-x" data-pgrm="' + i + '" aria-label="Remove ' + esc(m.name) + ' from the list">×</button></div></div>';
    }).join("");
    if (!ms.length) h += '<p class="pg-note">No model in the list yet. The folder button finds the .gguf files on this phone.</p>';
    var found = foundList();
    if (found.length) h += '<details class="pg-d tp-d" data-pgopen="found"' + (pg.open.found ? " open" : "") + '><summary><b>Found on this phone</b><small>' + found.length + ' not in the list · tap to see</small></summary><div class="tp-in">' + found.map(function (x) {
      return '<div class="pg-mrow add"><span class="pg-mname"><b>' + esc(x.f.path.replace(/^.*\//, "").replace(/\.gguf$/i, "")) + '</b><small>' + (x.f.bytes / 1073741824).toFixed(1) + ' GB</small><small class="pg-path">' + esc(x.f.path.replace(/\/[^\/]*$/, "").replace(TERMUX_HOME, "~")) + '</small></span>'
        + '<div class="pg-nums"><button type="button" class="pg-add" data-pgadd="' + x.i + '">+ Add</button></div></div>';
    }).join("") + '</div></details>';
    if (sc.msg) h += '<p class="pg-note">' + esc(sc.msg) + '</p>';
    var f = fixerModel();
    h += '<div class="x-btns"><button type="button" class="x-btn ghost" id="xmscan"' + (sc.busy ? " disabled" : "") + '>' + (sc.busy ? "Looking…" : "Find models") + '</button><button type="button" class="x-btn ghost" id="pgfit">Fit check</button>'
      + (f ? '<button type="button" class="x-btn ghost" data-xmbench="' + X.mesh.models.indexOf(f) + '"' + (benchBusy ? " disabled" : "") + '>' + (benchBusy === f.id ? "Testing…" : "Speed test 1") + '</button>' : '') + '</div>';
    if (f && fixerStale(f)) h += '<p class="pg-note">1 runs with older settings than the ones shown.</p><div class="x-btns"><button type="button" class="x-btn" id="pgrestart1">Restart 1 with the new settings</button></div>';
    h += missingNote();
    return card("bolt", PW ? "Ports" : "Models", PW ? "tap a port to open its window · " + ms.length + " models on the phone" : ms.length + " in the list · tap a name for its settings", "", h);
  }
  /* the last speed test of one model: writing and reading tok/s, then the settings it ran with (llama-bench in Termux) */
  function speedHtml(m, r, label) {
    if (!r) return '<p class="pg-note">' + esc(label) + ': not run yet' + (m.benchErr ? ' · ' + esc(m.benchErr) : '') + '</p>';
    return '<div class="pg-meta"><span>' + esc(label) + '</span><b>' + benchFmt(r.tg) + ' tok/s writing · ' + benchFmt(r.pp) + ' reading</b></div>'
      + '<p class="pg-note">' + esc(benchCfg(r)) + (r.at ? ' · ' + esc(new Date(r.at).toLocaleDateString()) : '') + '</p>';
  }

  /* files found on the phone that are not in the list yet: offered in every model picker as "add: name", picking adds them */
  function foundList() {
    var sc = X.mesh.scan || {};
    return (sc.list || []).map(function (f, i) { return { f: f, i: i }; }).filter(function (x) { return !/mmproj/i.test(x.f.path) && !meshModels().some(function (m) { return meshPath(m.file) === x.f.path; }); });
  }
  /* "add:<i>" -> the model added from the last scan (or already in the list), else null */
  function addFound(v) {
    var f = ((X.mesh.scan || {}).list || [])[Number(String(v).slice(4))]; if (!f) return null;
    var have = meshModels().find(function (m) { return meshPath(m.file) === f.path; });
    if (!have) { addModel(f.path, "", f.bytes); have = meshModels().find(function (m) { return meshPath(m.file) === f.path; }); }
    return have || null;
  }
  function missingNote() {
    var n = meshModels().filter(function (m) { return m.missing; }).length;
    return n ? '<p class="pg-note">' + n + ' model' + (n > 1 ? "s" : "") + ' in the list ' + (n > 1 ? "are" : "is") + ' no longer on the phone.</p><div class="x-btns"><button type="button" class="x-btn ghost" id="pgrmmiss">Remove ' + (n > 1 ? "them" : "it") + ' from the list</button></div>' : '';
  }

  /* ---------- Focus (2.6.15): Gaming's Isolate for the models. Every running app is force-stopped through Core's shell
     except Termux (the models run there), the Meridian apps, what Android needs (System UI, phone, keyboard, launcher,
     WebView, Bluetooth, media) and, unless turned off, Play services. Only apps the user installed are stopped,
     plus the Samsung and system extras when ticked. The RAM it gave back is measured. ---------- */
  var FOCUS_KEEP = ["com.termux", "com.termux.api", "com.termux.x11", "com.termux.boot", "com.android.systemui", "com.android.phone", "com.android.server.telecom",
    "com.android.webview", "com.google.android.webview", "com.google.android.trichromelibrary", "com.samsung.android.honeyboard", "com.sec.android.app.launcher",
    "com.android.providers.media", "com.android.bluetooth", "com.samsung.android.networkstack", "com.android.networkstack"];
  var FOCUS_GMS = ["com.google.android.gms", "com.google.android.gsf", "com.android.vending"];
  var FOCUS_EXTRAS = ["com.samsung.android.bixby.agent", "com.samsung.android.app.spage", "com.samsung.android.app.tips", "com.sec.android.app.shealth", "com.samsung.android.voc",
    "com.sec.android.app.samsungapps", "com.sec.android.app.sbrowser", "com.google.android.youtube", "com.google.android.gm", "com.google.android.googlequicksearchbox",
    "com.android.chrome", "com.google.android.apps.photos", "com.samsung.android.app.sharelive", "com.samsung.android.visionintelligence", "com.facebook.services", "com.facebook.appmanager"];
  function focusOpt() { if (!X.focus || typeof X.focus !== "object") X.focus = { gms: true, extras: true, auto: false }; return X.focus; }
  function focusScript(o) {
    var keep = FOCUS_KEEP.concat(o.gms ? FOCUS_GMS : []).join(" "), extra = (o.extras ? FOCUS_EXTRAS.join(" ") : "") + (o.gms ? "" : " " + FOCUS_GMS.join(" "));
    return [
      "KEEP=' " + keep + " '",
      'IME=$(settings get secure default_input_method 2>/dev/null | cut -d/ -f1); HP=$(cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.HOME 2>/dev/null | tail -n1 | cut -d/ -f1)',
      'KEEP="$KEEP $IME $HP "',
      'STOPOK=" $(pm list packages -3 2>/dev/null | cut -d: -f2 | tr "\\n" " ") ' + extra + ' "',
      'B=$(grep MemAvailable /proc/meminfo | awk \'{print $2}\'); N=0',
      'for p in $(ps -A -o NAME 2>/dev/null | grep -E "^[a-zA-Z][a-zA-Z0-9_]*(\\.[a-zA-Z0-9_]+)+" | sed "s/:.*//" | sort -u); do',
      '  case "$p" in com.meridian.*) continue;; esac',
      '  case "$KEEP" in *" $p "*) continue;; esac',
      '  case "$STOPOK" in *" $p "*) am force-stop "$p" 2>/dev/null && N=$((N+1));; esac',
      'done',
      'sleep 2; A=$(grep MemAvailable /proc/meminfo | awk \'{print $2}\'); echo "FOCUS $N $B $A"'
    ].join("\n");
  }
  /* -> Promise<{ ok, msg }>; also run before Load all when "Focus before loading" is on */
  function focusRun() {
    return new Promise(function (resolve) {
      if (!hasCore()) { resolve({ ok: false, msg: "Focus needs Meridian Core running (open Core, start the helper)." }); return; }
      pg.focusBusy = true;
      MeridianExec.run(focusScript(focusOpt()), "shell", function (r) {
        pg.focusBusy = false;
        var m = String((r && r.out) || "").match(/FOCUS (\d+) (\d+) (\d+)/);
        var msg = m ? "Stopped " + m[1] + " app" + (m[1] === "1" ? "" : "s") + " · " + (Math.max(0, m[3] - m[2]) / 1048576).toFixed(2) + " GB back · " + (m[3] / 1048576).toFixed(1) + " GB free"
          : "Core did not run Focus" + (r && r.why ? ": " + r.why : ".");
        pg.focusMsg = msg; resolve({ ok: !!m, msg: msg });
      });
    });
  }
  window.PhoneFocus = { run: focusRun, auto: function () { return !!focusOpt().auto; } };
  function focusCard() {
    var o = focusOpt();
    var row = function (k, t, d) { return '<div class="pg-row2" style="grid-template-columns:1fr auto"><span style="font-size:13px">' + t + '<small style="display:block;color:var(--x-mut);font-size:12px">' + d + '</small></span>' + sw('data-pgfocus="' + k + '"', o[k]) + '</div>'; };
    var h = '<p class="pg-note">Like Gaming\'s Isolate, for the models: every running app is stopped through Core, except Termux, the Meridian apps and what Android needs (System UI, phone and network, keyboard, launcher, WebView, Bluetooth).</p>'
      + row("gms", "Keep Play services", "Most apps need it to sign in; it starts again by itself when asked.")
      + row("extras", "Also stop Samsung and system extras", "Bixby, Samsung Free, Tips, Galaxy Store, Samsung Internet, YouTube, Gmail, Chrome, Photos, Quick Share, Facebook services.")
      + row("auto", "Focus before loading models", "Load all and Restart run Focus first, so the models get the RAM.")
      + (pg.focusMsg ? '<p class="pg-note">' + esc(pg.focusMsg) + '</p>' : '')
      + '<div class="x-btns"><button type="button" class="x-btn" id="pgfocus"' + (pg.focusBusy || !hasCore() ? " disabled" : "") + '>' + (pg.focusBusy ? "Stopping apps…" : "Focus now") + '</button></div>';
    return dcard("focus", "shield", "Focus", hasCore() ? "Stop everything the models do not need" : "Needs Meridian Core", "", h);
  }

  /* ---------- Pipeline: the fix ladder (chat.js runs the servers, Parallel's Diagnose asks them) ---------- */
  function pipeCard(r) {
    var p = pipeState(), f = fixerModel();
    var h = '<p class="pg-math">y₁ = M₁(x, e)<i>V(y₁)=1 ✓</i><br>y₂ = M₂(x, e, y₁, D(y₁))<i>V(y₂)=1 ✓</i><br>y₃ = M₃(x, e, y₁, y₂, D(y₁), D(y₂))<i>V(y₃)=1 ✓ · else ✗</i></p>'
      + '<p class="pg-note">Pick 1, 2 and 3 in Models above. No 2: 1 looks again with D. No 3: it stops after 2.</p>';
    h += '<div class="pg-meta" style="margin-top:10px">' + [1, 2, 3].map(function (n) {
      var m = n === 1 ? f : roleModel(n === 2 ? "helper" : "judge"), b = m ? benchLast(m) : null, up = slotUp(n, m);
      return '<span>' + n + (m ? " · " + esc(m.name) : "") + '</span><b class="' + (up ? "pg-ok" : "") + '">' + esc(!m ? (n === 1 ? "empty" : "empty: skipped") : up ? "running · port " + (8079 + n) : slotState(n, m) === "starting…" ? "starting…" : m.missing ? "file not found" : "starts with Load all, or when Parallel needs it")
        + (b ? '<small class="pg-note" style="display:block;margin:2px 0 0;font-weight:400">' + benchFmt(b.tg) + ' tok/s writing · ' + benchFmt(b.pp) + ' reading</small>' : "") + '</b>';
    }).join("") + '</div>';
    if (p.note) h += '<p class="pg-note">' + esc(p.note) + '</p>';
    if (anyStale()) h += '<p class="pg-note">A model runs with older settings than the ones shown.</p><div class="x-btns"><button type="button" class="x-btn" id="pprestart">Restart with the new settings</button></div>';
    h += '<div class="x-btns"><button type="button" class="x-btn ghost" id="ppload"' + (f ? "" : " disabled") + '>Load all now</button>'
      + '<button type="button" class="x-btn ghost" id="ppbench"' + (f && !benchBusy ? "" : " disabled") + '>' + (benchBusy ? "Testing…" : "Test all") + '</button></div>';
    h += '<details class="pg-d" data-pgopen="pphow"' + (pg.open.pphow ? " open" : "") + ' style="margin-top:8px"><summary><small class="pg-note" style="margin:0">What the letters mean</small></summary>'
      + '<p class="pg-note">x the program, e its error, Mₙ model n, yₙ its fix, V the Sandbox (1 = the expected output), D the debugger\'s view of a failed fix (call stack and variables at the line that matters).</p>'
      + '<p class="pg-note">1 writes three fixes. If none passes, 2 gets the best failed one with D. If that fails, 3 gets both with both views. Every fix that passes becomes a card in Core. Each model keeps its own llama.cpp settings, runs on its own port (8080, 8081, 8082) and stays in RAM.</p></details>';
    if (window.MeridianMoE) h += MeridianMoE.card();
    return dcard("pipe", "search", "Pipeline", "1 → 2 → 3", "", h);
  }
  /* 3.0.32 one drawer of settings: its title, what is set inside it, open or closed as the owner left it */
  function grp(key, title, now, def, html) {
    var on = pg.open[key] === undefined ? def : pg.open[key];
    return '<details class="pg-d pg-grp" data-pgopen="' + key + '"' + (on ? " open" : "") + '><summary><span style="flex:1;min-width:0"><b>' + esc(title) + '</b><small>' + esc(now) + '</small></span></summary><div class="pg-gb">' + html + '</div></details>';
  }
  function backendName(b) { return { gpu: "GPU", cpu: "CPU", hybrid: "CPU + GPU", "gpu-ffn": "GPU + CPU (ffn on CPU)", "gpu-attn": "GPU + CPU (attn on CPU)", auto: "Auto" }[b] || b; }
  function llamaCard(r) {
    var m = llamaModel(); if (!m) return "";
    var gs = llamaGroups();
    var forHtml = gs.length > 1 ? '<div class="x-chips" style="margin:10px 0 2px">' + gs.map(function (x) {
      var on = x.m.id === m.id;
      return '<button type="button" class="x-chip' + (on ? " on" : "") + '" data-pgfor="' + esc(x.m.id) + '" aria-pressed="' + on + '">' + esc(x.jobs.join(" · ") + "  " + mLabel(x.m)) + '</button>'; }).join("") + '</div>' : "";
    var i = X.mesh.models.indexOf(m), tu = meshTuneFor(m), L = m.meta && m.meta.layers, nC = Math.max(1, (r.cores || []).length || 8);
    var ctxMax = Math.max(4096, Math.min(131072, (m.meta && m.meta.trainCtx) || 32768)), ngl = meshNgl(m, tu);
    var sel = function (k, opts) { return '<select data-xmt="' + i + '|' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(tu[k]) === String(o[0]) ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select>'; };
    /* 2.6.58: the "?" help window for every llama.cpp setting again (chat.js HELP, showHelp); 7b582ed moved the settings here without it */
    var hb = function (k) { return ' <button type="button" class="x-help" data-xhelp="' + k + '|' + i + '" aria-label="Help">?</button>'; };
    var slide = function (k, lab, v, a, b, step, dis, unit) { return '<div class="pg-row2"><label><span class="pg-lt">' + lab + hb(k) + '</span> <em data-pgvx="' + k + '">' + v + (unit || "") + '</em></label>' + range('data-xmt="' + i + '|' + k + '" data-pgunit="' + (unit || "") + '"', v, a, b, step, dis) + '</div>'; };
    var num = function (k, lab, ph) { return '<label class="x-muted"><span class="pg-lt">' + lab + hb(k) + '</span><input data-xmt="' + i + '|' + k + '" inputmode="numeric" autocapitalize="off" value="' + esc(String(tu[k] || "")) + '" placeholder="' + ph + '"></label>'; };
    var sum = '<div class="pg-sum"><span>CTX ' + (tu.ctx >= 1024 ? Math.round(tu.ctx / 1024) + "K" : tu.ctx) + '</span><span>KV ' + esc(tu.ctk.toUpperCase()) + '</span><span>GPU ' + (tu.backend === "cpu" ? 0 : ngl) + '</span><span>Threads ' + tu.threads + '</span>' + (tu.cores ? '<span>Cores ' + esc(tu.cores) + '</span>' : '') + '</div>';
    return '<section class="pg-c"><details class="pg-d" data-pgopen="llama"' + (pg.open.llama ? " open" : "") + '><summary><span class="pg-ic">' + svg("gear") + '</span><span style="flex:1;min-width:0"><b style="font-size:14.5px">llama.cpp settings</b><small style="display:block;color:var(--x-mut);font-size:12px">' + esc(mLabel(m)) + '</small></span></summary>'
      + forHtml + '<div style="margin:10px 0 4px">' + sum + '</div>'
      /* 3.0.32 the settings in drawers: what most runs need first, each drawer saying what is set inside it */
      + grp("l-basic", "Basics", [backendName(tu.backend), "context " + (tu.ctx >= 1024 ? Math.round(tu.ctx / 1024) + "K" : tu.ctx), tu.threads + " threads", tu.backend === "cpu" ? "no GPU layers" : "GPU " + Math.min(ngl, L || 99) + (L ? "/" + L : "")].join(" · "), true,
        '<label class="x-muted"><span class="pg-lt">Backend' + hb("backend") + '</span>' + sel("backend", [["gpu", "GPU (Vulkan)"], ["cpu", "CPU only"], ["hybrid", "CPU + GPU (split layers)"], ["gpu-ffn", "GPU + CPU (feed-forward on CPU)"], ["gpu-attn", "GPU + CPU (attention on CPU)"], ["auto", "Auto"]]) + '</label>'
        + (tu.backend !== "auto" ? '<p class="pg-split' + (meshSplit(m, tu).warn ? " warn" : "") + '">' + esc(meshSplit(m, tu).text) + '</p>' : "")
        + slide("ctx", "Context (-c)", tu.ctx, 1024, ctxMax, 1024, false, " tokens")
        + slide("threads", "Threads (-t)", tu.threads, 1, nC, 1, false, "")
        + slide("ngl", "GPU layers (-ngl)", Math.min(ngl, L || 99), 0, L || 99, 1, tu.backend === "cpu", L ? " of " + L : "")
        + '<label class="x-muted"><span class="pg-lt">Cores (taskset)' + hb("cores") + '</span><input data-xmt="' + i + '|cores" autocapitalize="off" value="' + esc(tu.cores) + '" placeholder="all"></label>')
      + grp("l-speed", "Speed", ["KV " + tu.ctk, "flash attention " + (tu.fa || "auto"), "batch " + (tu.b || "default"), "micro " + (tu.ub || "default")].join(" · "), false,
        '<div class="pg-grid"><label class="x-muted"><span class="pg-lt">KV cache' + hb("ctk") + '</span>' + sel("ctk", [["f16", "f16"], ["q8_0", "q8_0 (half)"], ["q4_0", "q4_0 (least)"]]) + '</label>'
        + '<label class="x-muted"><span class="pg-lt">Flash attention' + hb("fa") + '</span>' + sel("fa", [["auto", "Auto"], ["on", "On"], ["off", "Off"]]) + '</label></div>'
        + '<div class="pg-grid">' + num("b", "Batch (-b)", "default") + num("ub", "Micro batch (-ub)", "default") + '</div>')
      + grp("l-answer", "Answers", [tu.n ? "max " + tu.n + " tokens" : "no reply limit", "thinking " + (tu.think ? "on" : "off"), String(tu.extra || "").trim() ? "extra flags set" : "no extra flags"].join(" · "), false,
        '<div class="pg-grid">' + num("n", "Max reply (-n)", "no limit") + '<span></span></div>'
        + '<div class="pg-row2" style="grid-template-columns:1fr auto"><span style="font-size:13px">Thinking<small style="display:block;color:var(--x-mut);font-size:12px">Off is much faster.</small></span>' + sw('data-xmthink="' + i + '"', tu.think) + '</div>'
        + '<label class="x-muted"><span class="pg-lt">Extra flags' + hb("extra") + '</span><input data-xmt="' + i + '|extra" value="' + esc(tu.extra) + '" placeholder="e.g. --temp 0.6 --top-k 20" autocapitalize="off"></label>')
      + advDrawers(advHtml(i, tu))
      + '<p class="pg-note">Saved at once; applies on the next load. A new context restarts the loaded model.</p>'
      + '</details></section>';
  }

  /* every model: in the mesh or not, what it answers, speed test, move, copy, remove; adding and downloading (chat.js) */
  function embeddingSearchCard() {
    var ES = window.MeridianEmbeddingSearch, on = ES ? ES.enabled() : true, st = ES ? ES.state() : { ready:false, index:false, embedding:false, reason:"Search module unavailable" };
    var label = st.ready ? "Ready · " + st.count + " vectors · " + st.dim + " dimensions" : (st.reason || "Not ready");
    return '<div class="pg-row2" style="grid-template-columns:1fr auto;margin-top:10px"><span style="font-size:13px">Search model (embeddings)<small style="display:block;color:var(--x-mut);font-size:12px">Qwen3-Embedding · semantic card retrieval, separate from chat models</small></span>' + sw('data-embtoggle="1"', on) + '</div>'
      + '<p class="pg-note" id="embsearchstatus">' + esc(label) + '</p>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" data-embaction="start">Start search services</button><button type="button" class="x-btn ghost" data-embaction="build">Build / resume index</button><button type="button" class="x-btn ghost" data-embaction="stop">Stop</button><button type="button" class="x-btn ghost" data-embaction="refresh">Refresh status</button></div>'
      + '<p class="pg-note">The embedding server uses CPU only, port 8085. The search proxy is 8086. Start/build is manual and should be done while the phone is idle. If services or the index are missing, Chat stays keyword-only.</p>';
  }
  function modelsCard() {
    var tu = meshTune(), n = meshModels().length;
    return '<section class="pg-c"><details class="pg-d" data-pgopen="models"' + (pg.open.models ? " open" : "") + '><summary><span class="pg-ic">' + svg("layers") + '</span><span style="flex:1;min-width:0"><b style="font-size:14.5px">Model files</b><small style="display:block;color:var(--x-mut);font-size:12px">rename, move, download, models per chat</small></span></summary>'
      + '<div class="pg-row2" style="grid-template-columns:1fr auto"><span style="font-size:13px">Smallest model first<small style="display:block;color:var(--x-mut);font-size:12px">With Auto: each message goes to the smallest model that does the job.</small></span>' + sw('id="xmauto"', tu.auto) + '</div>'
      + '<div class="pg-row2" style="grid-template-columns:1fr auto"><span style="font-size:13px">Free RAM before loading<small style="display:block;color:var(--x-mut);font-size:12px">Core closes cached background apps first.</small></span>' + sw('id="xmfree"', tu.freeRam) + '</div>'
      + embeddingSearchCard() + missingNote() + meshListBody() + '</details></section>';
  }
  function open(section) { pg.open[section] = true; if (section === "models") X.tweaksSec = "models"; }
  /* llama-server's own options beyond the usual ones; chat.js turns each into one checked flag (ADV_FLAGS) */
  function advHtml(i, tu) {
    var a = tu.adv || {};
    /* the note sits under the title, above the field, so two fields in a row stay level whatever the notes' length (2.6.58) */
    var nt = function (note) { return note ? '<small style="display:block;color:var(--x-mut);font-size:11.5px;margin:2px 0 3px">' + note + '</small>' : ''; };
    var sel = function (k, lab, opts, note) { return '<label class="x-muted">' + lab + nt(note) + '<select data-xmt="' + i + '|' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(a[k] || "") === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></label>'; };
    var num = function (k, lab, ph, note) { return '<label class="x-muted">' + lab + nt(note) + '<input data-xmt="' + i + '|' + k + '" inputmode="decimal" autocapitalize="off" value="' + esc(a[k] || "") + '" placeholder="' + ph + '"></label>'; };
    /* 3.0.00: a slider for a number (saved when you let go); def is what applies while nothing was set */
    var rng = function (k, lab, min, max, step, def, note, unit) { var v = a[k] !== undefined && a[k] !== "" ? Number(a[k]) : def; return '<label class="x-muted">' + lab + ' <b>' + v + (unit || "") + '</b>' + nt(note) + range('data-xmt="' + i + '|' + k + '"', v, min, max, step) + '</label>'; };
    var m = X.mesh.models[i] || {}, dr = typeof draftFor === "function" && a.spec === "draft" ? draftFor(m, tu) : null, st = m.specTest;
    var noMtp = m.mtp === 0 && /qwen[_-]?3\.?5/i.test(String(m.file || ""));
    return '<details class="pg-d" data-pgopen="adv"' + (pg.open.adv ? " open" : "") + ' style="margin-top:10px;border-top:1px solid var(--x-line);padding-top:10px"><summary><b style="font-size:13.5px;font-weight:600">Advanced llama-server options</b></summary>'
      + '<p class="pg-note">Memory and speed</p>'
      + '<div class="pg-grid">' + sel("mlock", "Lock in RAM (--mlock)", [["", "Off"], ["on", "On"]], "Keeps the model from being swapped out.") + sel("mmap", "Memory map (--no-mmap)", [["", "On (default)"], ["off", "Off: read fully"]], "Off loads slower, can run steadier.") + '</div>'
      + '<div class="pg-grid">' + num("ncmoe", "MoE experts on CPU (--n-cpu-moe)", "none", "MoE models: first N layers' experts on the CPU.") + sel("nkvo", "KV cache on CPU (-nkvo)", [["", "Off"], ["on", "On"]], "Frees GPU memory, slower.") + '</div>'
      + '<div class="pg-grid">' + sel("prio", "Thread priority (--prio)", [["", "Normal"], ["1", "Medium"], ["2", "High"], ["3", "Realtime"]]) + num("poll", "Polling (--poll)", "50", "0 to 100: busy-wait level of idle threads.") + '</div>'
      + '<div class="pg-grid">' + num("creuse", "Cache reuse (--cache-reuse)", "off", "Tokens: reuses the prompt cache between chats. No effect on Qwen3.5-type (hybrid) models or with an image projector: the server turns it off.") + rng("cram", "Prompt cache in RAM (--cache-ram)", 0, 8192, 256, 2048, "Earlier prompts kept in RAM so a chat you return to is not read again. 0 = off.", " MiB") + '</div>'
      + '<div class="pg-grid">' + sel("slots", "Keep chats on disk (--slot-save-path)", [["", "On"], ["off", "Off"]], "The open chat is saved before the model restarts and comes back from disk.") + rng("slotcap", "Disk space for saved chats", 256, 8192, 256, 2048, "Oldest saved chats are dropped past this.", " MB") + '</div>'
      + '<div class="pg-grid">' + sel("moe", "MoE experts in mapped memory (--cpu-moe)", [["", "Auto: MoE models on the GPU"], ["off", "Off"]], "Experts stay in memory that can be read again from storage, so a big MoE model needs less RAM. Dense models: no effect." + (m.moeOn ? " On for this model." : "")) + '<span></span></div>'
      + '<p class="pg-note">Sampling. Empty: Qwen models get the values from their model card (temperature 0.7, top-p 0.8, top-k 20, min-p 0, presence 1.5; 0.6 / 0.95 / 20 / 0 / 0 when thinking), other models the server\'s defaults. A value you type wins.</p>'
      + '<div class="pg-grid">' + num("temp", "Temperature (--temp)", "0.8") + num("topk", "Top-k (--top-k)", "40") + '</div>'
      + '<div class="pg-grid">' + num("topp", "Top-p (--top-p)", "0.95") + num("minp", "Min-p (--min-p)", "0.05") + '</div>'
      + '<div class="pg-grid">' + num("rep", "Repeat penalty", "1.0") + '<span></span></div>'
      /* 3.0.00: the rest of llama-server's options, grouped; each is checked against its pattern (chat.js ADV_FLAGS) */
      + '<div class="pg-grid">' + num("seed", "Seed (-s)", "random", "The same seed gives the same answer.") + sel("miro", "Mirostat (--mirostat)", [["", "Off"], ["1", "1"], ["2", "2.0"]]) + '</div>'
      + '<div class="pg-grid">' + num("typ", "Typical-p (--typical)", "1.0") + num("xtc", "XTC chance (--xtc-probability)", "0", "Cuts the most likely words now and then.") + '</div>'
      + '<div class="pg-grid">' + num("pres", "Presence penalty", "0") + num("freq", "Frequency penalty", "0") + '</div>'
      + '<div class="pg-grid">' + num("dry", "DRY repetition (--dry-multiplier)", "0", "0.8 is a common start.") + '<span></span></div>'
      + '<p class="pg-note">Threads and placement</p>'
      + '<div class="pg-grid">' + num("tb", "Prompt threads (-tb)", "same as -t", "Reading the prompt may use more cores than writing.") + num("cpumask", "CPU mask (-C)", "0xF0", "Hex: which cores the threads may use.") + '</div>'
      + '<div class="pg-grid">' + sel("cpustrict", "Strict placement (--cpu-strict)", [["", "Off"], ["on", "On"]], "Each thread pinned to its own core.") + num("thttp", "Server threads (--threads-http)", "auto") + '</div>'
      + '<div class="pg-grid">' + '<label class="x-muted">SME2 kernels' + nt("KleidiAI builds on CPUs with SME2 (GGML_KLEIDIAI_SME). Auto finds SME2 and uses it on every thread that helps.") + '<select data-xmt="' + i + '|sme">'
        + [["", "Auto"], ["off", "Off"], ["1", "At most 1 thread"], ["2", "At most 2 threads"], ["3", "At most 3 threads"], ["4", "At most 4 threads"]].map(function (o) { return '<option value="' + o[0] + '"' + ((o[0] || "auto") === tu.sme ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></label>' + '<span></span></div>'
      + '<p class="pg-note">Devices and tensors</p>'
      + '<div class="pg-grid">' + num("dev", "Devices (--device)", "auto", "none, Vulkan0, GPUOpenCL, or several with commas.") + sel("nopoff", "Keep ops on their device (--no-op-offload)", [["", "Off"], ["on", "On"]]) + '</div>'
      + (m.vkinfo ? '<p class="pg-note">GPU at the last start: ' + esc(m.vkinfo) + '</p>' : '')
      + '<label class="x-muted">Tensor override (-ot)' + nt("pattern=device, e.g. exps=CPU keeps MoE experts on the CPU, the rest on the GPU.") + '<input data-xmt="' + i + '|ot" autocapitalize="off" spellcheck="false" value="' + esc(a.ot || "") + '" placeholder="exps=CPU"></label>'
      + '<p class="pg-note">Memory layout</p>'
      + '<div class="pg-grid">' + sel("kvu", "One KV cache (--kv-unified)", [["", "Off"], ["on", "On"]]) + sel("swafull", "Full sliding-window cache (--swa-full)", [["", "Off"], ["on", "On"]], "For models with sliding-window attention.") + '</div>'
      + '<p class="pg-note">RoPE (longer context than trained)</p>'
      + '<div class="pg-grid">' + sel("ropes", "Scaling (--rope-scaling)", [["", "Model default"], ["none", "None"], ["linear", "Linear"], ["yarn", "YaRN"]]) + num("ropefb", "Frequency base", "model") + '</div>'
      + '<div class="pg-grid">' + num("ropefs", "Frequency scale", "model", "e.g. 0.25 for 4x context.") + '<span></span></div>'
      + '<p class="pg-note">Speculative decoding</p>'
      + '<div class="pg-grid">' + sel("spec", "Method (--spec-type)", [["", "Auto: MTP head, n-gram"], ["mtp", "MTP only"], ["ngram", "N-gram only"], ["draft", "Draft model only (not advised)"], ["off", "Off"]], "Auto drafts the next words with the model's own MTP head when the file has one, plus words already in the chat; no second model. A separate draft model is never used on its own: on a phone GPU llama.cpp runs it behind the main model (issue #23126), so it only costs RAM and speed. The big model checks every word, so answers stay the same." + (m.specOn ? " Now: " + esc(m.specOn) + "." : "")) + rng("dmax", "Draft tokens (--spec-draft-n-max)", 1, 16, 1, 3, "Words drafted ahead. Phones do best with few.") + '</div>'
      + '<div class="pg-grid"><label class="x-muted">Draft model (-md)' + nt(dr ? (dr.typed ? "Typed by you." : "Found on the phone: " + esc(String(dr.file).replace(/^.*\//, "")) + (dr.bytes ? ", " + (dr.bytes / 1073741824).toFixed(2) + " GB file; about " + ((dr.bytes + 0.15e9) / 1073741824).toFixed(2) + " GB more RAM with it." : ".")) : "Only used with Method: Draft model only. Empty there: the smallest same-family model on the phone (the vocabulary must match).") + '<input data-xmt="' + i + '|draft" autocapitalize="off" value="' + esc(a.draft || "") + '" placeholder="auto"></label>'
        + rng("ngn", "N-gram match length", 2, 8, 1, 3, "Words that must repeat before n-gram drafting starts.") + '</div>'
      + (noMtp ? '<p class="pg-note">This model file has no MTP head. The same Qwen3.5-4B Q4_K_M with the head: bartowski/Qwen_Qwen3.5-4B-GGUF (quants made with llama.cpp b9180 or newer) at huggingface.co/bartowski/Qwen_Qwen3.5-4B-GGUF. Same base model, so Meridian\'s adapters stay valid; keep the file name and they load as before.</p>' : '')
      + '<div class="pg-grid"><button type="button" class="x-btn ghost" data-xmspec="' + i + '"' + (typeof specBusy !== "undefined" && specBusy ? " disabled" : "") + '>' + (typeof specBusy !== "undefined" && specBusy ? "Testing…" : "Test speed with and without") + '</button><span></span></div>'
      + (st ? '<p class="pg-note" role="status">' + esc(st.err || (typeof specVerdict === "function" ? specVerdict(st) : "")) + '</p>' : '')
      + '<p class="pg-note">A value in the wrong form is ignored; empty means llama-server\'s default.</p></details>';
  }
  /* 3.0.32 the long list of llama-server options, one drawer per subject (the headings it already had) */
  var ADV_HEADS = [["Memory and speed", "a-mem", "lock, map, MoE, cache"], ["Sampling", "a-samp", "temperature, top-k, top-p, penalties"], ["Threads and placement", "a-thr", "prompt threads, CPU mask, SME2"],
    ["Devices and tensors", "a-dev", "devices, tensor override"], ["Memory layout", "a-lay", "KV layout, sliding window"], ["RoPE", "a-rope", "longer context than trained"], ["Speculative decoding", "a-spec", "MTP, n-gram, draft model"]];
  function advDrawers(h) {
    var marks = ADV_HEADS.map(function (x) { var at = h.indexOf('<p class="pg-note">' + x[0]); return { x: x, at: at }; }).filter(function (o) { return o.at >= 0; }).sort(function (a, b) { return a.at - b.at; });
    if (!marks.length) return h;
    var tailAt = h.lastIndexOf('<p class="pg-note">A value in the wrong form'), out = h.slice(0, marks[0].at);
    marks.forEach(function (o, k) {
      var end = k + 1 < marks.length ? marks[k + 1].at : tailAt, part = h.slice(o.at, end);
      var head = part.match(/^<p class="pg-note">([^<]*)<\/p>/), body = part;
      /* a heading that is only a title goes into the drawer's summary; one that is a whole note (Sampling) stays inside */
      if (head && head[1].length <= o.x[0].length + 40) body = part.slice(head[0].length);
      out += grp(o.x[1], o.x[0], o.x[2], false, body);
    });
    return out + h.slice(tailAt);
  }
  /* 3.0.00: Tweaks in sections. One section on screen at a time, chosen in a bar that stays at the top while you scroll, so
     nothing is a long way down; the temperatures stay in view in every section. */
  /* 3.0.34 the first section is the ports (one card per port, each opens its own window, port-windows.js); the old Ports
     section lives in those windows (Build), so it is not a second place */
  var SECS = [["models", "Ports"], ["run", "llama.cpp"], ["search", "Search model"], ["build", "Build"], ["drivers", "Drivers"], ["presets", "Presets"], ["pipe", "Pipeline"],
    ["focus", "Focus"], ["heat", "Heat Guard"], ["cpu", "CPU"], ["mem", "Memory"], ["phone", "Phone"]];
  function sec() { var s = X.tweaksSec; if (s === "ports") s = X.tweaksSec = "models"; return SECS.some(function (x) { return x[0] === s; }) ? s : "models"; }
  function body(s, r) {
    var T = window.TweaksPro, m = llamaModel();
    switch (s) {
      case "run": pg.open.llama = true; return m ? llamaCard(r) : '<p class="pg-note">Put a model on a port in Ports: its llama.cpp settings are here.</p>';
      case "search": return window.MeridianSearchModel ? MeridianSearchModel.card() : "";
      case "build": return (window.MeridianAutoTune ? MeridianAutoTune.card(m) : "") + (T ? T.buildPage() : "");
      case "drivers": return T ? T.driversPage() : "";
      case "presets": return T ? T.presetsPage(m) : "";
      case "pipe": pg.open.pipe = true; return pipeCard(r);
      case "focus": pg.open.focus = true; return focusCard();
      case "heat": return guardCard("heat") + guardCard("safe");
      case "cpu": return clustersCard(r);
      case "mem": return memCard(r);
      case "phone": return deviceCard();
      default: return modelCard() + modelsCard();
    }
  }
  function page() {
    var r = readPhone(), s = sec();
    if (hasCore() && !pg.core && !pg.busy) readCore(function () { if (xsheet === "phone") paint(); });
    var head = '<div class="pg-h"><button type="button" class="x-ib sm" id="xsclose" aria-label="Close">' + svg("back") + '</button><b>Tweaks</b><small>' + esc(deviceName() || "this phone and its models") + '</small></div>';
    if (pickSend) return '<div class="x-sheet pg">' + head + '<p class="pg-note" style="margin:0 0 10px">Choose the model that answers; your message goes out then.</p>' + modelCard() + '</div>';
    return '<div class="x-sheet pg">' + head
      + '<div class="pg-secbar"><div class="pg-strip" id="pghtemps">' + tempsHtml(temps()) + '</div><div class="pg-nav" role="tablist" aria-label="Tweaks sections">'
      + SECS.map(function (x) { return '<button type="button" role="tab" data-pgsec="' + x[0] + '" class="' + (x[0] === s ? "on" : "") + '" aria-selected="' + (x[0] === s) + '">' + x[1] + '</button>'; }).join("") + '</div></div>'
      + '<div class="pg-body" data-pgsecnow="' + s + '">' + body(s, r) + '</div></div>';
  }
  function fitPage() {
    return '<div class="x-sheet pg"><div class="pg-h"><button type="button" class="x-ib sm" id="pgback" aria-label="Back">' + svg("back") + '</button><b>Fit check</b><small>will it run here?</small></div>' + fitBody() + '</div>';
  }

  /* ---------- live numbers while the page is open (the inputs are not repainted) ---------- */
  function tick() {
    if (xsheet !== "phone" || document.hidden) return;
    if (!pg.liveSince) pg.liveSince = Date.now();
    if (needLocal() && Date.now() - ((pg.local && pg.local.at) || 0) > 4000) readLocal();
    readCore(function () {
      var t = temps(), r = readPhone(), el;
      if ((el = document.getElementById("pgtemps"))) el.innerHTML = tempsHtml(t);
      if ((el = document.getElementById("pghtemps"))) el.innerHTML = tempsHtml(t);
      if ((el = document.getElementById("pgsens"))) el.innerHTML = sensHtml();
      if ((el = document.getElementById("pgsensn"))) el.textContent = (zonesNow()).length;
      if ((el = document.getElementById("pgmem"))) el.innerHTML = memHtml(r);
      if ((el = document.getElementById("pgname")) && deviceName() && el.textContent !== deviceName()) paint();
      (r.clusters || []).forEach(function (c, i) {
        var n = document.querySelector('[data-pgnow="' + i + '"]'), b = document.querySelector('[data-pgbar="' + i + '"]');
        if (n) n.textContent = (c.now || "—") + " MHz"; if (b) b.style.width = (c.hw ? Math.round(100 * c.now / c.hw) : 0) + "%";
        var k = document.querySelector('[data-pgclk="' + i + '"]'); if (k) k.textContent = clkText(c);
      });
      if ((el = document.getElementById("xgpuline"))) el.textContent = gpuText(r);
      if ((el = document.getElementById("pggpubar")) && r.gpu && r.gpu.hw) el.style.width = MClock.pct(r.gpu) + "%";
    });
  }

  function wire() {
    clearInterval(pg.timer); pg.timer = 0;
    liveTick();   /* Core reads the phone while this page is open, and as Tweaks > live readings says when it is closed */
    if (xsheet === "fit") { var bk = document.getElementById("pgback"); if (bk) bk.onclick = function () { xsheet = "phone"; paint(); }; return; }
    if (xsheet !== "phone") return;
    pg.timer = setInterval(tick, 2000);
    Array.prototype.forEach.call(document.querySelectorAll("[data-pglive]"), function (el) { el.onchange = function () { X.liveRead = el.value; saveX(); liveTick(); }; });
    var q = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    q("[data-pgsec]").forEach(function (b) { b.onclick = function () { X.tweaksSec = b.getAttribute("data-pgsec"); saveX(); paint(); var sh = document.querySelector(".x-sheet.pg"); if (sh) sh.scrollTop = 0; var on = document.querySelector('[data-pgsec].on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest", inline: "center" }); }; });
    if (window.TweaksPro && !pickSend) TweaksPro.wire(sec(), paint, llamaModel());
    if (window.MeridianAutoTune && !pickSend && sec() === "build") MeridianAutoTune.wire(paint, llamaModel());
    if (window.MeridianSearchModel && !pickSend && sec() === "search") MeridianSearchModel.wire(paint);
    if (window.MeridianMoE && !pickSend && sec() === "pipe") MeridianMoE.wire(paint);
    q("input.pg-r").forEach(function (el) {
      el.addEventListener("input", function () {
        el.style.setProperty("--p", pct(Number(el.value), Number(el.min), Number(el.max)));
        var row = el.closest(".pg-row2"), em = row && row.querySelector("label em");
        if (em) em.textContent = el.value + (el.getAttribute("data-pgunit") || "");
      });
    });
    q("[data-pgfor]").forEach(function (b) { b.onclick = function () { pg.llamaFor = b.getAttribute("data-pgfor"); pg.open.llama = true; paint(); }; });
    q("details.pg-d").forEach(function (d) { d.addEventListener("toggle", function (ev) { if (ev.target !== d) return; pg.open[d.getAttribute("data-pgopen")] = d.open; }); });
    q("[data-pgon]").forEach(function (c) { c.onchange = function () { var side = c.getAttribute("data-pgon"); guard()[side].on = c.checked; saveX(); guardToCore(side); paint(); }; });
    var showG = function (side, key) { var v = guard()[side][key], el = document.getElementById("pgv-" + side + key), rg = document.querySelector('[data-pgg="' + side + '|' + key + '"]'); if (el) el.textContent = "≤ " + v + "°C"; if (rg) { rg.value = v; rg.style.setProperty("--p", pct(v, Number(rg.min), Number(rg.max))); } };
    var bothG = function (key) { showG("heat", key); showG("safe", key); };
    q("[data-pgg]").forEach(function (el) {
      var a = el.getAttribute("data-pgg").split("|");
      el.addEventListener("input", function () { var v2 = document.getElementById("pgv-" + a[0] + a[1]); if (v2) v2.textContent = "≤ " + el.value + "°C"; });
      el.onchange = function () { guardSet(a[0], a[1], el.value); bothG(a[1]); };
    });
    q("[data-pgpm]").forEach(function (b) { b.onclick = function () { var a = b.getAttribute("data-pgpm").split("|"), g = guard(); if (!g[a[0]].on) return; guardSet(a[0], a[1], g[a[0]][a[1]] + Number(a[2])); bothG(a[1]); }; });
    q("[data-pgclu]").forEach(function (c) {
      c.onchange = function () {
        var m = llamaModel(); if (!m) return;
        var cl = readPhone().clusters || [], ids = [];
        q("[data-pgclu]").forEach(function (x) { if (x.checked) ids = ids.concat((cl[Number(x.getAttribute("data-pgclu"))] || { ids: [] }).ids); });
        if (!ids.length) { c.checked = true; toast("Keep at least one cluster"); return; }
        var all = cl.reduce(function (n, x) { return n + x.ids.length; }, 0), tu = m.tune = Object.assign({}, m.tune || {});
        tu.cores = ids.length >= all ? "" : coreStr(ids);
        if (Number(tu.threads || meshTuneFor(m).threads) > ids.length) tu.threads = ids.length;
        if (X.mesh.loaded === m.id) m.dirty = true;
        saveX(); toast(m.name + ": " + (tu.cores ? "cores " + tu.cores + ", " + meshTuneFor(m).threads + " threads" : "all cores") + ". Applies on the next load."); paint();
      };
    });
    q("[data-pgfocus]").forEach(function (c) { c.onchange = function () { focusOpt()[c.getAttribute("data-pgfocus")] = c.checked; saveX(); }; });
    var fb = document.getElementById("pgfocus");
    if (fb) fb.onclick = function () { fb.disabled = true; fb.textContent = "Stopping apps…"; focusRun().then(function (r) { toast(r.msg); paint(); }); };
    /* proof, not a promise: the CPUs each running llama-server may use, read from the kernel (/proc/<pid>/status) */
    var chk = document.getElementById("pgcluchk");
    if (chk) chk.onclick = function () {
      if (!termuxFree()) { toast("Termux is busy. Try again when it is free."); return; }
      pg.cluBusy = true; paint();
      var sc = 'command -v taskset >/dev/null 2>&1 && echo "TASKSET yes" || echo "TASKSET no"\n'
        + 'for p in $(pgrep -x llama-server); do echo "SRV $(tr \'\\0\' \' \' < /proc/$p/cmdline | grep -o -- \'--port [0-9]*\' | grep -o \'[0-9]*$\') $(grep Cpus_allowed_list /proc/$p/status | awk \'{print $2}\')"; done; echo END';
      termuxRun(sc, 40).then(function (res) {
        var out = String(res.out || ""), lines = [], name = { "8080": "1, also Chat", "8081": "2", "8082": "3" };
        if (!res.ok) lines.push(String(res.out || "Termux did not answer."));
        else {
          lines.push(/TASKSET yes/.test(out) ? "taskset is installed." : "taskset is missing, so every model runs on all cores. In Termux: pkg install util-linux, then Load all now.");
          out.split("\n").forEach(function (l) { var m2 = l.match(/^SRV (\d*) (\S+)/); if (m2) lines.push("Port " + (m2[1] || "?") + " (" + (name[m2[1]] || "model") + "): cores " + m2[2]); });
          if (lines.length === 1) lines.push("No llama-server is running now. Load a model, then check again.");
        }
        pg.cluChk = lines.join("\n"); pg.cluBusy = false; paint();
      });
    };
    q("[data-embtoggle]").forEach(function (el) { el.onchange = function () { if (window.MeridianEmbeddingSearch) { MeridianEmbeddingSearch.setEnabled(el.checked); toast(el.checked ? "Semantic search enabled when ready" : "Keyword-only search"); } }; });
    q("[data-embaction]").forEach(function (bt) { bt.onclick = function () {
      var action = bt.getAttribute("data-embaction"), st = document.getElementById("embsearchstatus");
      if (action === "refresh") { bt.disabled = true; var modelNote = "Embedding model file status unavailable";
        if (termuxFree()) termuxRun('F="$HOME/models/Qwen3-Embedding-0.6B-Q8_0.gguf"; [ -f "$F" ] && echo MODEL_FOUND || echo MODEL_MISSING; [ -x "$HOME/.meridian/bin/meridian-embedding" ] && echo TOOLS_INSTALLED || echo TOOLS_MISSING', 30).then(function (r) { modelNote = String(r.out || "").trim().replace(/\n/g, " · "); if (window.MeridianEmbeddingSearch) MeridianEmbeddingSearch.refresh().then(function (v) { if (st) st.textContent = (v.ready ? "Ready · " + v.count + " vectors · " + v.dim + " dimensions" : v.reason) + " · " + modelNote; bt.disabled = false; }); });
        else if (window.MeridianEmbeddingSearch) MeridianEmbeddingSearch.refresh().then(function (v) { if (st) st.textContent = (v.ready ? "Ready · " + v.count + " vectors · " + v.dim + " dimensions" : v.reason) + " · Termux busy"; bt.disabled = false; }); return; }
      if (!termuxFree()) { toast("Termux is busy. Wait for the current task to finish."); return; }
      var cmd = action === "start" ? "$HOME/.meridian/bin/meridian-embedding start" : action === "build" ? "$HOME/.meridian/bin/meridian-embedding build" : "$HOME/.meridian/bin/meridian-embedding stop";
      bt.disabled = true; if (st) st.textContent = action === "build" ? "Indexing… this can take several minutes" : action === "start" ? "Starting services…" : "Stopping…";
      var result = ""; try { result = String(MeridianPhone.startJob(wakeWrite() + cmd + " 2>&1")); } catch (e) { result = "error"; }
      if (result !== "ok" && result !== "open") { bt.disabled = false; if (st) st.textContent = "Termux could not start the job: " + result; toast("Termux job could not start"); return; }
      var polls = 0, timer = setInterval(function () { polls++; var js = null; try { js = JSON.parse(MeridianPhone.jobStatus() || "{}"); } catch (e) {}
        var out = String(js && js.out || ""), progress = out.match(/INDEXED\s+(\d+)\s*\/\s*(\d+)/);
        if (st && progress) st.textContent = "Indexing cards for search: " + progress[1] + " / " + progress[2];
        if ((!js || !js.done) && polls < 2400) return;
        clearInterval(timer); bt.disabled = false;
        if (!js || !js.done) { try { MeridianPhone.cancelJob(); } catch (e) {} if (st) st.textContent = "Job timed out; partial index is resumable. Tap Build / resume again."; return; }
        if (st) st.textContent = out.slice(-500) || (js.done ? "Task finished." : "Task stopped.");
        if (window.MeridianEmbeddingSearch) MeridianEmbeddingSearch.refresh().then(function (v) { if (st) st.textContent = v.ready ? "Ready · " + v.count + " vectors · " + v.dim + " dimensions" : v.reason; paint(); });
        paint();
      }, 500);
    }; });
    q("[data-pgnum]").forEach(function (bt) { bt.onclick = function () { var a = bt.getAttribute("data-pgnum").split("|"), m = X.mesh.models[Number(a[0])]; if (m) setSlot(m, Number(a[1])); }; });
    q("[data-pgslot]").forEach(function (bt) { bt.onclick = function () { var m = slotModel(Number(bt.getAttribute("data-pgslot"))); if (!m) { toast("Tick " + bt.getAttribute("data-pgslot") + " on a model below"); return; } pg.llamaFor = m.id; pg.open.llama = true; paint(); var el = document.querySelector('[data-pgopen="llama"]'); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); }; });
    q("[data-pgset]").forEach(function (bt) { bt.onclick = function () { var id = bt.getAttribute("data-pgset"); if (!slotOf(pipeModel(id) || {})) { toast("Settings open for models 1, 2 and 3. Tick a number first."); return; } pg.llamaFor = id; pg.open.llama = true; paint(); var el = document.querySelector('[data-pgopen="llama"]'); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); }; });
    q("[data-pgadd]").forEach(function (bt) { bt.onclick = function () { var m = addFound("add:" + bt.getAttribute("data-pgadd")); if (m) toast(m.name + " added. Tap a port number on it to use it."); paint(); }; });
    q("[data-pgchat]").forEach(function (bt) { bt.onclick = function () { var on = bt.getAttribute("data-pgchat"); if (on === "online") { if (typeof ONLINE_OFF !== "undefined" && ONLINE_OFF) { toast(ONLINE_OFF); return; } setChoice("online"); if (pickSend && (draft || "").trim()) { pickSend = false; xsheet = null; paint(); doSend(); return; } toast("Chat answers online"); } else { setChoice("local"); var f = fixerModel(); X.mesh.lock = f ? f.id : ""; saveX(); toast("Chat answers with 1"); } paint(); }; });
    q("[data-pgrm]").forEach(function (bt) {
      bt.onclick = function () {
        var i = Number(bt.getAttribute("data-pgrm")), m = X.mesh.models[i]; if (!m) return;
        var go = function () {
          X.mesh.models.splice(i, 1);
          if (X.mesh.lock === m.id) X.mesh.lock = ""; if (X.mesh.loaded === m.id) X.mesh.loaded = "";
          var pp = pipeState(); ["fixer", "helper", "judge"].forEach(function (k) { if (pp[k] === m.id) pp[k] = ""; });
          if (typeof chats !== "undefined") chats.forEach(function (c) { if (c.meshOn) delete c.meshOn[m.id]; });
          if (typeof saveChats === "function") saveChats(chats);
          saveX(); pipeSync(); paint(); toast(m.name + " removed from the list. The file stays.");
        };
        if (window.mfConfirm) window.mfConfirm("Remove " + m.name + " from the list? The file stays on the phone.", { ok: "Remove", danger: true }).then(function (ok) { if (ok) go(); }); else go();
      };
    });
    var ppl = document.getElementById("ppload"); if (ppl) ppl.onclick = function () { ppl.disabled = true; pipeLoad(); };
    /* restart what runs with old settings, one after the other */
    var ppr = document.getElementById("pprestart");
    if (ppr) ppr.onclick = function () { ppr.disabled = true; ppr.textContent = "Restarting…"; pipeLoad(true); };
    var ppb = document.getElementById("ppbench"); if (ppb) ppb.onclick = function () { ppb.disabled = true; ppb.textContent = "Testing…"; pipeBench(); };
    var ref = document.getElementById("pgref"); if (ref) ref.onclick = function () { pg.core = null; readCore(function () { paint(); }); };
    var r1 = document.getElementById("pgrestart1");
    if (r1) r1.onclick = function () { var m = focus(); if (!m || !termuxFree()) { toast("Termux is busy. Try again when it is free."); return; } r1.disabled = true; r1.textContent = "Restarting…"; X.mesh.loaded = ""; meshLoad(m).then(function (r) { if (!r.ok) toast(String(r.msg || "").split("\n")[0]); paint(); }); };
    var rm = document.getElementById("pgrmmiss");
    if (rm) rm.onclick = function () {
      var gone = meshModels().filter(function (m) { return m.missing; }), ids = gone.map(function (m) { return m.id; });
      X.mesh.models = X.mesh.models.filter(function (m) { return !m.missing; });
      if (ids.indexOf(X.mesh.lock) >= 0) X.mesh.lock = ""; if (ids.indexOf(X.mesh.loaded) >= 0) X.mesh.loaded = "";
      var pp = X.pipe; if (pp) ["fixer", "helper", "judge"].forEach(function (k) { if (ids.indexOf(pp[k]) >= 0) pp[k] = ""; });
      saveX(); paint(); toast("Removed " + gone.length + " from the list (no files were deleted)");
    };
    if (!pg.scanned && !(X.mesh.scan || {}).busy && typeof scanModels === "function") { pg.scanned = true; setTimeout(function () { if (xsheet === "phone" && !busy) scanModels(); }, 600); }
    var fit = document.getElementById("pgfit"); if (fit) fit.onclick = function () { xsheet = "fit"; paint(); };
  }

  /* ---------- Heat Guard at work: while a local model answers ---------- */
  var run = { t: 0, paused: false, since: 0 };
  function signal(sig) { return termuxRun("pkill -" + sig + " -x llama-server && echo OK", 40).then(function (r) { return /OK/.test(String((r && r.out) || "")); }); }
  function guardStart(onStop, onStatus) {
    guardStop(); var g = guard(); if (!g.heat.on) return;
    var step = function () {
      readCore(function () {
        var t = temps(), names = { batt: "battery", cpu: "CPU", gpu: "GPU", ap: t.apName };
        if (!run.paused) {
          var over = KEYS.map(function (k) { return k[0]; }).find(function (k) { return t[k] != null && t[k] >= g.heat[k]; });
          if (over) {
            var info = { what: names[over], t: t[over], lim: g.heat[over] };
            if (!g.safe.on) { onStop(info); return; }
            signal("STOP").then(function (ok) {
              if (!ok) { onStop(info); return; }
              run.paused = true; run.since = Date.now();
              onStatus("Paused by Heat Guard: " + info.what + " " + Math.round(info.t) + " °C. Resumes at Safeguard.");
              run.t = setTimeout(step, 5000);
            });
            return;
          }
        } else {
          var cool = KEYS.every(function (k) { return t[k[0]] == null || t[k[0]] <= g.safe[k[0]]; });
          if (cool) { signal("CONT"); run.paused = false; onStatus("Cooled down. Answering again…"); }
          else if (Date.now() - run.since > 15 * 60000) { signal("CONT"); run.paused = false; onStop({ what: "the phone", t: Math.max(t.cpu || 0, t.batt || 0), lim: g.safe.cpu }); return; }
        }
        run.t = setTimeout(step, 5000);
      });
    };
    run.t = setTimeout(step, 5000);
  }
  function guardStop() { clearTimeout(run.t); run.t = 0; if (run.paused) { run.paused = false; signal("CONT"); } }

  /* "Ask about this phone": the readings and what was measured here, never a model's guess */
  function report() {
    var r = readPhone(), t = temps(), name = deviceName(), L = [];
    L.push("**This phone**" + (name ? ": " + name + " · " + socName() : "") + (pg.core && pg.core.props["ro.build.version.release"] ? " · Android " + pg.core.props["ro.build.version.release"] : ""));
    if (r.memTotal) L.push("- RAM: " + gb(r.memTotal) + ", " + gb(r.memAvail) + " free now" + (r.swapTotal ? " · swap " + gb(r.swapTotal - r.swapFree) + " of " + gb(r.swapTotal) + " used" : ""));
    var cl = r.clusters || [];
    if (cl.length) L.push("- CPU: " + (r.cores || []).length + " cores in " + cl.length + " clusters: " + cl.map(function (c) { return MClock.label(c) + " up to " + c.hw + " MHz"; }).join(", "));
    L.push("- GPU: " + (r.gpu ? MClock.text(r.gpu) : "clock not readable here"));
    var tt = [["Battery", t.batt], ["CPU", t.cpu], ["GPU", t.gpu], [t.apName, t.ap]].filter(function (x) { return x[1] != null; });
    if (tt.length) L.push("- Temperatures: " + tt.map(function (x) { return x[0] + " " + Math.round(x[1]) + " °C"; }).join(", "));
    var ms = meshModels().slice().sort(bySize), runs = [];
    ms.forEach(function (m) { (m.benchRuns || []).forEach(function (b) { if (b.tg) runs.push({ m: m, b: b }); }); });
    L.push(""); L.push("**Measured on this phone** (Speed test, best run per model)");
    var best = {};
    runs.forEach(function (x) { if (!best[x.m.id] || x.b.tg > best[x.m.id].b.tg) best[x.m.id] = x; });
    var rows = Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return paramsOf(b.m) - paramsOf(a.m); });
    if (!rows.length) L.push("- No speed test yet. Run Speed test on your models in Tweaks › Models: the answer then comes from measured numbers.");
    rows.forEach(function (x) {
      var b = x.b, cfg = [b.mode || b.backend, b.threads ? b.threads + " threads" : "", b.cores ? "cores " + b.cores : "", b.ngl !== "" && b.ngl != null ? "ngl " + b.ngl : "", b.fa ? "flash attention" : ""].filter(Boolean).join(", ");
      L.push("- " + x.m.name + " (" + paramsOf(x.m) + "B" + (x.m.bytes ? ", " + (x.m.bytes / 1073741824).toFixed(1) + " GB" : "") + "): **" + Math.round(b.tg * 10) / 10 + " tok/s** writing, " + Math.round(b.pp) + " tok/s reading" + (cfg ? " · " + cfg : ""));
    });
    var fits = (typeof fitStore === "function" ? fitStore() : []).filter(function (f) { return f.ok; });
    if (fits.length) L.push("- Fit check passed: " + fits.slice(0, 6).map(function (f) { return String(f.file || "").replace(/^.*\//, "").replace(/\.gguf$/i, "") + " at " + f.ctx + " context"; }).join("; "));
    L.push("");
    var good = rows.filter(function (x) { return x.b.tg >= 8; })[0];
    if (good) L.push("**Best fit:** " + good.m.name + ", the largest model that writes at 8 tok/s or more here (" + Math.round(good.b.tg * 10) / 10 + " tok/s with the settings above).");
    else if (rows.length) L.push("**Best fit:** " + rows[rows.length - 1].m.name + " is the fastest measured (" + Math.round(rows[rows.length - 1].b.tg * 10) / 10 + " tok/s); none reached 8 tok/s yet.");
    else if (r.memAvail) {
      var room = r.memAvail / 1048576 - 1.5, est = ms.filter(function (m) { return m.bytes && m.bytes / 1073741824 <= room; }).pop();
      L.push("**Estimate, not measured:** " + (est ? est.name + " is the largest of your models that fits in the free RAM now (" + (est.bytes / 1073741824).toFixed(1) + " GB of " + room.toFixed(1) + " GB)." : "none of your models fits in the free RAM now; release RAM in Tweaks first."));
    }
    return L.join("\n");
  }
  /* Heat Guard sends STOP and CONT to every llama-server by name (pkill -x), so the helper and judge pause and resume
     with the model on 8080 */
  window.PhonePage = { setSlot: setSlot, slotOf: slotOf, llamaFor: function (id) { pg.llamaFor = id; pg.open.llama = true; }, page: page, fitPage: fitPage, wire: wire, guardStart: guardStart, guardStop: guardStop, guardPaused: function () { return !!run.paused; }, temps: temps, report: report, open: open,
    section: function (s) { if (s && SECS.some(function (x) { return x[0] === s; })) X.tweaksSec = s; return sec(); }, sections: function () { return SECS.map(function (x) { return x[0]; }); } };
})();
