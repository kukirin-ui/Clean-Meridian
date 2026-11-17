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
  function readCore(cb) {
    if (!hasCore() || pg.busy) { if (cb) cb(); return; }
    pg.busy = true;
    MeridianExec.run(READ, "shell", function (r) {
      pg.busy = false; pg.at = Date.now();
      var out = String((r && r.out) || ""), c = { props: {}, zones: [], hal: [] }, seen = {};
      out.split("\n").forEach(function (l) {
        var h = l.match(/mValue=(-?[\d.]+), mType=(-?\d+), mName=([^,}]+)/);
        if (h) { var nm = h[3].trim(), tv = Number(h[1]); if (!seen[nm] && tv > -30 && tv < 150) { seen[nm] = 1; c.hal.push([nm, Math.round(tv * 10) / 10, Number(h[2])]); } return; }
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
    var zs = (pg.core && pg.core.zones) || [], typed = zs.filter(function (z) { return z[2] != null && HAL_TYPE[z[2]] === kind; }), best = null;
    (typed.length ? typed : zs.filter(function (z) { return z[2] == null && rx.test(z[0]) && !(not && not.test(z[0])); })).forEach(function (z) { if (best == null || z[1] > best) best = z[1]; });
    return best;
  }
  function apZone() {
    var zs = (pg.core && pg.core.zones) || [];
    var z = zs.filter(function (z) { return /^ap$|^ap[_ -]|ap_?therm/i.test(z[0]); });
    if (!z.length) z = zs.filter(function (z) { return z[2] === 3 || z[2] === 13 || (z[2] == null && /^(soc|skin)|skin|soc_?therm/i.test(z[0])); });
    return z.length ? z.slice().sort(function (a, b) { return b[1] - a[1]; })[0] : null;
  }
  function temps() {
    var b = null; try { var v = Number(MeridianPhone.batteryTemp()); if (v > -1000) b = cel(v > 200 ? v / 10 : v); } catch (e) { }
    if (b == null) b = maxOf(/batt|battery/i, null, "batt");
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
    var fam = /^s5e\d/i.test(s) ? "Exynos" : /^(sm|sdm|msm)\d/i.test(s) ? "Snapdragon" : /^mt\d/i.test(s) ? "MediaTek" : /tensor|^gs\d|zuma/i.test(s) ? "Google Tensor"
      : /qualcomm|qti/i.test(man) ? "Snapdragon" : /samsung/i.test(man) ? "Exynos" : /mediatek/i.test(man) ? "MediaTek" : "";
    return fam ? fam + (s && fam.toLowerCase() !== s.toLowerCase() ? " (" + s + ")" : "") : (s || man);
  }

  /* ---------- Heat Guard and Safeguard settings ---------- */
  function guard() {
    if (!X.guard) {
      var old = meshTune().heatC;
      X.guard = { heat: { on: !!old, batt: old || 45, cpu: 85, gpu: 80, ap: 75 }, safe: { on: true, batt: 38, cpu: 70, gpu: 65, ap: 60 } };
    }
    return X.guard;
  }
  function guardSet(side, k, v) {
    var g = guard(), r = RANGE[side][k]; v = Math.max(r[0], Math.min(r[1], Math.round(Number(v))));
    g[side][k] = v;
    if (side === "heat" && g.safe[k] > v - 2) g.safe[k] = Math.max(RANGE.safe[k][0], v - 2);
    if (side === "safe" && v > g.heat[k] - 2) g.safe[k] = g.heat[k] - 2;
    saveX();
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
    [["Answers", focus()], ["Fixer", fixerModel()], ["Helper", roleModel("helper")], ["Judge", roleModel("judge")]].forEach(function (x) {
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
  function sensHtml() { return ((pg.core && pg.core.zones) || []).map(function (z) { return '<span>' + esc(z[0]) + '</span><b>' + z[1] + ' °C</b>'; }).join(""); }

  function deviceCard() {
    var name = deviceName(), t = temps(), p = (pg.core && pg.core.props) || {};
    if (!hasCore()) return card("phone", "This phone", "Names and sensors are read by Meridian Core.", "",
      '<p class="pg-note">Start Core\'s helper and this page shows the phone, its chip and every temperature sensor.</p>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" data-open-pkg="com.meridian.core">Open Meridian Core</button></div>'
      + (t.batt != null ? '<div class="pg-temps">' + tempsHtml(t) + '</div>' : ''));
    var n = ((pg.core && pg.core.zones) || []).length;
    return card("phone", '<span id="pgname">' + esc(name || "Reading…") + '</span>', '<span id="pgsoc">' + esc(name ? socName() + (p["ro.build.version.release"] ? " · Android " + p["ro.build.version.release"] : "") : "") + '</span>', "",
      '<div class="pg-temps" id="pgtemps">' + tempsHtml(t) + '</div>'
      + '<details class="pg-d" data-pgopen="sens"' + (pg.open.sens ? " open" : "") + '><summary><small class="pg-note" style="margin:8px 0 0">All sensors (<span id="pgsensn">' + n + '</span>)</small></summary><div class="pg-sens" id="pgsens">' + sensHtml() + '</div></details>');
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
        + '<small>Cores ' + esc(c.ids.length ? c.ids[0] + (c.ids.length > 1 ? "–" + c.ids[c.ids.length - 1] : "") : c.name) + ' · ' + (c.min || 0) + '–' + (c.limit || c.hw) + ' MHz · hardware max ' + c.hw + ' MHz</small>'
        + '<div class="pg-bar"><i data-pgbar="' + i + '" style="width:' + (c.hw ? Math.round(100 * c.now / c.hw) : 0) + '%"></i></div>'
        + '</div>';
    }).join("");
    return dcard("clu", "chip", "CPU clusters (" + cl.length + ")", m ? "Ticked clusters run " + esc(m.name) + "." : "Add a model to choose where it runs.",
      '<button type="button" class="x-ib sm" id="pgref" aria-label="Read again">' + svg("refresh") + '</button>',
      (rows || '<p class="pg-note">The kernel lists no CPU policies here.</p>')
      + '<p class="pg-note">Termux starts llama-server on the ticked clusters only (taskset). No root needed. The model is the one chosen in llama.cpp settings; each model keeps its own clusters.</p>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" id="pgcluchk"' + (pg.cluBusy ? " disabled" : "") + '>' + (pg.cluBusy ? "Checking…" : "Check where the models run") + '</button></div>'
      + (pg.cluChk ? '<p class="pg-note" style="white-space:pre-line">' + esc(pg.cluChk) + '</p>' : ''));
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
  function modelCard() {
    refreshKeyFlag();
    var ms = meshModels().slice().sort(bySize), m = focus(), local = X.choice === "local", sc = X.mesh.scan || {};
    var cur = X.choice === "online" ? "online" : local ? (X.mesh.lock || "auto") : "";
    var opts = (cur ? "" : '<option value="" selected>Choose the model that answers</option>')
      + (ms.length ? '<option value="auto"' + (cur === "auto" ? " selected" : "") + '>Auto: the smallest model that can answer</option>' : '')
      + ms.map(function (x) { return '<option value="' + esc(x.id) + '"' + (cur === x.id ? " selected" : "") + '>' + esc(mLabel(x)) + (x.missing ? " · file not found" : "") + '</option>'; }).join("")
      + (keyPresent || X.choice === "online" ? '<option value="online"' + (cur === "online" ? " selected" : "") + '>Online: ' + esc(shortModel(provModel(cfg.provider) || cfg.provider)) + '</option>' : '');
    var h = '<div class="pg-model"><select id="pgmodel" aria-label="Model">' + opts + foundOpts() + '</select>'
      + '<button type="button" class="x-ib" id="xmscan" aria-label="Find models on this phone"' + (sc.busy ? " disabled" : "") + '>' + svg("folder") + '</button>'
      + (m ? '<button type="button" class="x-ib" data-xmload="' + X.mesh.models.indexOf(m) + '" aria-label="Load now">' + svg("play") + '</button>' : '') + '</div>';
    if (m) {
      var tu = meshTuneFor(m), q = (String(m.file).match(/(I?Q\d_[A-Z0-9_]+|Q\d_\d|F16|BF16|F32)/i) || [])[1];
      var loaded = X.mesh.loaded === m.id;
      h += '<div class="pg-meta"><span>Format</span><b>GGUF' + (q ? " · " + esc(q.toUpperCase()) : "") + '</b><span>Size</span><b>' + (m.bytes ? (m.bytes / 1073741824).toFixed(1) + " GB" : paramsOf(m) + "B") + '</b>'
        + '<span>Backend</span><b>' + esc(loaded && m.ran ? m.ran : ({ gpu: "GPU (Vulkan)", cpu: "CPU", hybrid: "CPU + GPU", auto: "Auto" })[tu.backend] || tu.backend) + '</b>'
        + '<span>State</span><b class="' + (loaded ? "pg-ok" : "") + '">' + (m.missing ? "file not found" : loaded ? "loaded" + (m.nctx ? " · context " + m.nctx : "") : "loads on the first message") + '</b></div>';
      h += speedHtml(m, benchLast(m), "Speed test");
    } else h += '<p class="pg-note">No model in the list yet. The folder button finds the .gguf files on this phone.</p>';
    if (sc.msg) h += '<p class="pg-note">' + esc(sc.msg) + '</p>';
    var found = (sc.list || []).filter(function (f) { return !/mmproj/i.test(f.path) && !meshModels().some(function (x) { return meshPath(x.file) === f.path; }); });
    found.forEach(function (f) {
      h += '<button type="button" class="x-pickrow" data-xpickadd="' + sc.list.indexOf(f) + '"><span><b>' + esc(f.path.replace(/^.*\//, "").replace(/\.gguf$/i, "")) + '</b><small>' + (f.bytes / 1073741824).toFixed(1) + ' GB · ' + esc(f.path.replace(/\/[^\/]*$/, "").replace(TERMUX_HOME, "~")) + '</small></span><em>Add and use</em></button>';
    });
    h += '<div class="x-btns"><button type="button" class="x-btn ghost" id="pgfit">Fit check</button>'
      + (m ? '<button type="button" class="x-btn ghost" data-xmbench="' + X.mesh.models.indexOf(m) + '"' + (benchBusy ? " disabled" : "") + '>' + (benchBusy === m.id ? "Testing…" : "Speed test") + '</button>' : '') + '</div>';
    if (m && fixerStale(m)) h += '<p class="pg-note">' + esc(m.name) + ' runs with older settings than the ones shown.</p><div class="x-btns"><button type="button" class="x-btn" id="pgrestart1">Restart with the new settings</button></div>';
    h += missingNote();
    return card("bolt", "Local model", "llama.cpp in Termux", "", h);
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
  function foundOpts() {
    var fl = foundList(); if (!fl.length) return "";
    return '<optgroup label="Found on this phone, not in the list">' + fl.map(function (x) { return '<option value="add:' + x.i + '">add: ' + esc(x.f.path.replace(/^.*\//, "").replace(/\.gguf$/i, "")) + ' · ' + (x.f.bytes / 1073741824).toFixed(1) + ' GB</option>'; }).join("") + '</optgroup>';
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
     WebView, Bluetooth, media) and, unless turned off, Google Play services. Only apps the user installed are stopped,
     plus the Samsung and Google extras when ticked. The RAM it gave back is measured. ---------- */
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
      + row("gms", "Keep Google Play services", "Most apps need it to sign in; it starts again by itself when asked.")
      + row("extras", "Also stop Samsung and Google extras", "Bixby, Samsung Free, Tips, Galaxy Store, Samsung Internet, YouTube, Gmail, Chrome, Google Photos, Quick Share, Facebook services.")
      + row("auto", "Focus before loading models", "Load all and Restart run Focus first, so the models get the RAM.")
      + (pg.focusMsg ? '<p class="pg-note">' + esc(pg.focusMsg) + '</p>' : '')
      + '<div class="x-btns"><button type="button" class="x-btn" id="pgfocus"' + (pg.focusBusy || !hasCore() ? " disabled" : "") + '>' + (pg.focusBusy ? "Stopping apps…" : "Focus now") + '</button></div>';
    return dcard("focus", "shield", "Focus", hasCore() ? "Stop everything the models do not need" : "Needs Meridian Core", "", h);
  }

  /* ---------- Pipeline: the fix ladder (chat.js runs the servers, Parallel's Diagnose asks them) ---------- */
  function pipeCard(r) {
    var p = pipeState(), ms = meshModels().slice().sort(bySize), fx = fixerModel(), answer = pipeModel(X.mesh.lock) || pipeModel(X.mesh.loaded);
    var opt = function (v, cur, label) { return '<option value="' + esc(v) + '"' + (cur === v ? " selected" : "") + '>' + esc(label) + '</option>'; };
    var list = function (cur) { return ms.map(function (x) { return opt(x.id, cur, mLabel(x) + (x.missing ? " · file not found" : "")); }).join(""); };
    var sel = function (k, none) { return '<label class="x-muted">' + (k === "fixer" ? "1 · Fixer" : k === "helper" ? "2 · Helper" : "3 · Judge") + '<select data-ppsel="' + k + '">' + opt("", p[k] || "", none) + list(p[k] || "") + foundOpts() + '</select></label>'; };
    var h = '<p class="pg-math">f = F(x, e)<i>V(f)=1 ✓</i><br>h = H(x, e, f, D(f))<i>V(h)=1 ✓</i><br>j = J(x, e, f, h, D)<i>V(j)=1 ✓ · else ✗</i></p>'
      + sel("fixer", "Same as the model that answers" + (answer && !p.fixer ? " (" + answer.name + ")" : "")) + sel("helper", "None: the fixer looks again") + sel("judge", "None: stop after the helper");
    /* where each one is now, and its last speed */
    var row = function (title, m, port, up, busyNow) {
      var st = !m ? "not picked" : m.missing ? "file not found" : up ? "running · port " + port : busyNow ? "starting…" : "starts with Load all, or when Parallel needs it";
      var b = m ? benchLast(m) : null;
      return '<span>' + title + (m ? " · " + esc(m.name) : "") + '</span><b class="' + (up ? "pg-ok" : "") + '">' + esc(st) + (b ? '<small class="pg-note" style="display:block;margin:2px 0 0;font-weight:400">' + benchFmt(b.tg) + ' tok/s writing · ' + benchFmt(b.pp) + ' reading</small>' : "") + '</b>';
    };
    h += '<div class="pg-meta" style="margin-top:10px">' + row("Fixer", fx, 8080, fx && X.mesh.loaded === fx.id, false)
      + ROLE_KEYS.map(function (k) { var m = roleModel(k); return row(ROLES[k].title, m, ROLES[k].port, m && p.up[k] === m.id, roleBusy === k); }).join("") + '</div>';
    if (pipeModel(p.helper) && !roleModel("helper") || pipeModel(p.judge) && !roleModel("judge")) h += '<p class="pg-note">A helper or judge that is the fixer itself is left out: the fixer already looks again on its own.</p>';
    if (p.note) h += '<p class="pg-note">' + esc(p.note) + '</p>';
    if (anyStale()) h += '<p class="pg-note">A model runs with older settings than the ones shown.</p><div class="x-btns"><button type="button" class="x-btn" id="pprestart">Restart with the new settings</button></div>';
    h += '<div class="x-btns"><button type="button" class="x-btn ghost" id="ppload"' + (fx ? "" : " disabled") + '>Load all now</button>'
      + '<button type="button" class="x-btn ghost" id="ppbench"' + (fx && !benchBusy ? "" : " disabled") + '>' + (benchBusy ? "Testing…" : "Test all") + '</button></div>';
    h += '<details class="pg-d" data-pgopen="pphow"' + (pg.open.pphow ? " open" : "") + ' style="margin-top:8px"><summary><small class="pg-note" style="margin:0">How it works</small></summary>'
      + '<p class="pg-note">x is the program, e its error, V the Sandbox (1 = the program now gives the expected output), D what the debugger sees when it runs an attempt (call stack and variables at the line that matters).</p>'
      + '<p class="pg-note">1 · The fixer writes three candidates. 2 · If none passes, the debugger runs the best failed one and the helper gets the error, that attempt and the debugger\'s view, and looks at the problem anew. 3 · If that fails too, the debugger runs the helper\'s attempt and the judge gets both attempts and both views and writes the last fix. Every fix that passes becomes a card in Core\'s library.</p>'
      + '<p class="pg-note">Each model has its own full llama.cpp settings (pick it in llama.cpp settings above). Each one runs on its own port and stays in RAM; Parallel starts any that is not running. A helper or judge whose Thinking is on may think before it answers.</p></details>';
    return dcard("pipe", "search", "Pipeline", "Fixer → helper → judge", "", h);
  }
  function llamaCard(r) {
    var m = llamaModel(); if (!m) return "";
    var gs = llamaGroups();
    var forHtml = gs.length > 1 ? '<div class="x-chips" style="margin:10px 0 2px">' + gs.map(function (x) {
      var on = x.m.id === m.id;
      return '<button type="button" class="x-chip' + (on ? " on" : "") + '" data-pgfor="' + esc(x.m.id) + '" aria-pressed="' + on + '">' + esc(x.jobs.join(" + ") + ": " + mLabel(x.m)) + '</button>'; }).join("") + '</div>' : "";
    var i = X.mesh.models.indexOf(m), tu = meshTuneFor(m), L = m.meta && m.meta.layers, nC = Math.max(1, (r.cores || []).length || 8);
    var ctxMax = Math.max(4096, Math.min(131072, (m.meta && m.meta.trainCtx) || 32768)), ngl = meshNgl(m, tu);
    var sel = function (k, opts) { return '<select data-xmt="' + i + '|' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(tu[k]) === String(o[0]) ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select>'; };
    var slide = function (k, lab, v, a, b, step, dis, unit) { return '<div class="pg-row2"><label>' + lab + ' <em data-pgvx="' + k + '">' + v + (unit || "") + '</em></label>' + range('data-xmt="' + i + '|' + k + '" data-pgunit="' + (unit || "") + '"', v, a, b, step, dis) + '</div>'; };
    var num = function (k, lab, ph) { return '<label class="x-muted">' + lab + '<input data-xmt="' + i + '|' + k + '" inputmode="numeric" autocapitalize="off" value="' + esc(String(tu[k] || "")) + '" placeholder="' + ph + '"></label>'; };
    var sum = '<div class="pg-sum"><span>CTX ' + (tu.ctx >= 1024 ? Math.round(tu.ctx / 1024) + "K" : tu.ctx) + '</span><span>KV ' + esc(tu.ctk.toUpperCase()) + '</span><span>GPU ' + (tu.backend === "cpu" ? 0 : ngl) + '</span><span>Threads ' + tu.threads + '</span>' + (tu.cores ? '<span>Cores ' + esc(tu.cores) + '</span>' : '') + '</div>';
    return '<section class="pg-c"><details class="pg-d" data-pgopen="llama"' + (pg.open.llama ? " open" : "") + '><summary><span class="pg-ic">' + svg("gear") + '</span><span style="flex:1;min-width:0"><b style="font-size:14.5px">llama.cpp settings</b><small style="display:block;color:var(--x-mut);font-size:12px">' + esc(mLabel(m)) + '</small></span></summary>'
      + forHtml + '<div style="margin:10px 0 4px">' + sum + '</div>'
      + '<label class="x-muted">Backend' + sel("backend", [["gpu", "GPU (Vulkan)"], ["cpu", "CPU only"], ["hybrid", "CPU + GPU (split layers)"], ["auto", "Auto"]]) + '</label>'
      + slide("ctx", "Context (-c)", tu.ctx, 1024, ctxMax, 1024, false, " tokens")
      + slide("threads", "Threads (-t)", tu.threads, 1, nC, 1, false, "")
      + slide("ngl", "GPU layers (-ngl)", Math.min(ngl, L || 99), 0, L || 99, 1, tu.backend === "cpu", L ? " of " + L : "")
      + '<div class="pg-grid"><label class="x-muted">KV cache' + sel("ctk", [["f16", "f16"], ["q8_0", "q8_0 (half)"], ["q4_0", "q4_0 (least)"]]) + '</label>'
      + '<label class="x-muted">Flash attention' + sel("fa", [["auto", "Auto"], ["on", "On"], ["off", "Off"]]) + '</label></div>'
      + '<div class="pg-grid">' + num("b", "Batch (-b)", "default") + num("ub", "Micro batch (-ub)", "default") + '</div>'
      + '<div class="pg-grid">' + num("n", "Max reply (-n)", "no limit") + '<label class="x-muted">Cores (taskset)<input data-xmt="' + i + '|cores" autocapitalize="off" value="' + esc(tu.cores) + '" placeholder="all"></label></div>'
      + '<div class="pg-row2" style="grid-template-columns:1fr auto"><span style="font-size:13px">Thinking<small style="display:block;color:var(--x-mut);font-size:12px">Off is much faster.</small></span>' + sw('data-xmthink="' + i + '"', tu.think) + '</div>'
      + '<label class="x-muted">Extra flags<input data-xmt="' + i + '|extra" value="' + esc(tu.extra) + '" placeholder="e.g. --temp 0.6 --top-k 20" autocapitalize="off"></label>'
      + advHtml(i, tu)
      + '<p class="pg-note">Saved at once; applies on the next load. A new context restarts the loaded model.</p>'
      + '</details></section>';
  }

  /* every model: in the mesh or not, what it answers, speed test, move, copy, remove; adding and downloading (chat.js) */
  function modelsCard() {
    var tu = meshTune(), n = meshModels().length;
    return '<section class="pg-c"><details class="pg-d" data-pgopen="models"' + (pg.open.models ? " open" : "") + '><summary><span class="pg-ic">' + svg("layers") + '</span><span style="flex:1;min-width:0"><b style="font-size:14.5px">Models</b><small style="display:block;color:var(--x-mut);font-size:12px">' + n + ' in the list · add, download, speed test</small></span></summary>'
      + '<div class="pg-row2" style="grid-template-columns:1fr auto"><span style="font-size:13px">Smallest model first<small style="display:block;color:var(--x-mut);font-size:12px">With Auto: each message goes to the smallest model that does the job.</small></span>' + sw('id="xmauto"', tu.auto) + '</div>'
      + '<div class="pg-row2" style="grid-template-columns:1fr auto"><span style="font-size:13px">Free RAM before loading<small style="display:block;color:var(--x-mut);font-size:12px">Core closes cached background apps first.</small></span>' + sw('id="xmfree"', tu.freeRam) + '</div>'
      + missingNote() + meshListBody() + '</details></section>';
  }
  function open(section) { pg.open[section] = true; }
  /* llama-server's own options beyond the usual ones; chat.js turns each into one checked flag (ADV_FLAGS) */
  function advHtml(i, tu) {
    var a = tu.adv || {};
    var sel = function (k, lab, opts, note) { return '<label class="x-muted">' + lab + '<select data-xmt="' + i + '|' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(a[k] || "") === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select>' + (note ? '<small style="display:block;color:var(--x-mut);font-size:11.5px;margin-top:3px">' + note + '</small>' : '') + '</label>'; };
    var num = function (k, lab, ph, note) { return '<label class="x-muted">' + lab + '<input data-xmt="' + i + '|' + k + '" inputmode="decimal" autocapitalize="off" value="' + esc(a[k] || "") + '" placeholder="' + ph + '">' + (note ? '<small style="display:block;color:var(--x-mut);font-size:11.5px;margin-top:3px">' + note + '</small>' : '') + '</label>'; };
    return '<details class="pg-d" data-pgopen="adv"' + (pg.open.adv ? " open" : "") + ' style="margin-top:10px;border-top:1px solid var(--x-line);padding-top:10px"><summary><b style="font-size:13.5px;font-weight:600">Advanced llama-server options</b></summary>'
      + '<p class="pg-note">Memory and speed</p>'
      + '<div class="pg-grid">' + sel("mlock", "Lock in RAM (--mlock)", [["", "Off"], ["on", "On"]], "Keeps the model from being swapped out.") + sel("mmap", "Memory map (--no-mmap)", [["", "On (default)"], ["off", "Off: read fully"]], "Off loads slower, can run steadier.") + '</div>'
      + '<div class="pg-grid">' + num("ncmoe", "MoE experts on CPU (--n-cpu-moe)", "none", "MoE models: first N layers' experts on the CPU.") + sel("nkvo", "KV cache on CPU (-nkvo)", [["", "Off"], ["on", "On"]], "Frees GPU memory, slower.") + '</div>'
      + '<div class="pg-grid">' + sel("prio", "Thread priority (--prio)", [["", "Normal"], ["1", "Medium"], ["2", "High"], ["3", "Realtime"]]) + num("poll", "Polling (--poll)", "50", "0 to 100: busy-wait level of idle threads.") + '</div>'
      + '<div class="pg-grid">' + num("creuse", "Cache reuse (--cache-reuse)", "off", "Tokens: reuses the prompt cache between chats.") + '<span></span></div>'
      + '<p class="pg-note">Sampling (defaults of the server)</p>'
      + '<div class="pg-grid">' + num("temp", "Temperature (--temp)", "0.8") + num("topk", "Top-k (--top-k)", "40") + '</div>'
      + '<div class="pg-grid">' + num("topp", "Top-p (--top-p)", "0.95") + num("minp", "Min-p (--min-p)", "0.05") + '</div>'
      + '<div class="pg-grid">' + num("rep", "Repeat penalty", "1.0") + '<span></span></div>'
      + '<p class="pg-note">Speculative decoding</p>'
      + '<div class="pg-grid"><label class="x-muted">Draft model (-md)<input data-xmt="' + i + '|draft" autocapitalize="off" value="' + esc(a.draft || "") + '" placeholder="small.gguf"><small style="display:block;color:var(--x-mut);font-size:11.5px;margin-top:3px">A small model of the same family.</small></label>' + num("dmax", "Draft tokens (--draft-max)", "16") + '</div>'
      + '<p class="pg-note">A value in the wrong form is ignored; empty means llama-server\'s default.</p></details>';
  }
  function page() {
    var r = readPhone();
    if (hasCore() && !pg.core && !pg.busy) readCore(function () { if (xsheet === "phone") paint(); });
    return '<div class="x-sheet pg"><div class="pg-h"><button type="button" class="x-ib sm" id="xsclose" aria-label="Close">' + svg("back") + '</button><b>Tweaks</b><small>this phone and its models</small></div>'
      + (pickSend ? '<p class="pg-note" style="margin:0 0 10px">Choose the model that answers; your message goes out then.</p>' + modelCard() : '')
      + deviceCard() + (pickSend ? '' : modelCard()) + llamaCard(r) + pipeCard(r) + focusCard() + modelsCard() + guardCard("heat") + guardCard("safe") + clustersCard(r) + memCard(r)
      + '</div>';
  }
  function fitPage() {
    return '<div class="x-sheet pg"><div class="pg-h"><button type="button" class="x-ib sm" id="pgback" aria-label="Back">' + svg("back") + '</button><b>Fit check</b><small>will it run here?</small></div>' + fitBody() + '</div>';
  }

  /* ---------- live numbers while the page is open (the inputs are not repainted) ---------- */
  function tick() {
    if (xsheet !== "phone" || document.hidden) return;
    readCore(function () {
      var t = temps(), r = readPhone(), el;
      if ((el = document.getElementById("pgtemps"))) el.innerHTML = tempsHtml(t);
      if ((el = document.getElementById("pgsens"))) el.innerHTML = sensHtml();
      if ((el = document.getElementById("pgsensn"))) el.textContent = ((pg.core && pg.core.zones) || []).length;
      if ((el = document.getElementById("pgmem"))) el.innerHTML = memHtml(r);
      if ((el = document.getElementById("pgname")) && deviceName() && el.textContent !== deviceName()) paint();
      (r.clusters || []).forEach(function (c, i) {
        var n = document.querySelector('[data-pgnow="' + i + '"]'), b = document.querySelector('[data-pgbar="' + i + '"]');
        if (n) n.textContent = (c.now || "—") + " MHz"; if (b) b.style.width = (c.hw ? Math.round(100 * c.now / c.hw) : 0) + "%";
      });
    });
  }

  function wire() {
    clearInterval(pg.timer); pg.timer = 0;
    if (xsheet === "fit") { var bk = document.getElementById("pgback"); if (bk) bk.onclick = function () { xsheet = "phone"; paint(); }; return; }
    if (xsheet !== "phone") return;
    pg.timer = setInterval(tick, 2000);
    var q = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    q("input.pg-r").forEach(function (el) {
      el.addEventListener("input", function () {
        el.style.setProperty("--p", pct(Number(el.value), Number(el.min), Number(el.max)));
        var row = el.closest(".pg-row2"), em = row && row.querySelector("label em");
        if (em) em.textContent = el.value + (el.getAttribute("data-pgunit") || "");
      });
    });
    q("[data-pgfor]").forEach(function (b) { b.onclick = function () { pg.llamaFor = b.getAttribute("data-pgfor"); pg.open.llama = true; paint(); }; });
    q("details.pg-d").forEach(function (d) { d.addEventListener("toggle", function () { pg.open[d.getAttribute("data-pgopen")] = d.open; }); });
    q("[data-pgon]").forEach(function (c) { c.onchange = function () { guard()[c.getAttribute("data-pgon")].on = c.checked; saveX(); paint(); }; });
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
        var out = String(res.out || ""), lines = [], name = { "8080": "fixer / chat", "8081": "helper", "8082": "judge" };
        if (!res.ok) lines.push(String(res.out || "Termux did not answer."));
        else {
          lines.push(/TASKSET yes/.test(out) ? "taskset is installed." : "taskset is missing, so every model runs on all cores. In Termux: pkg install util-linux, then Load all now.");
          out.split("\n").forEach(function (l) { var m2 = l.match(/^SRV (\d*) (\S+)/); if (m2) lines.push("Port " + (m2[1] || "?") + " (" + (name[m2[1]] || "model") + "): cores " + m2[2]); });
          if (lines.length === 1) lines.push("No llama-server is running now. Load a model, then check again.");
        }
        pg.cluChk = lines.join("\n"); pg.cluBusy = false; paint();
      });
    };
    q("[data-ppsel]").forEach(function (el) {
      el.onchange = function () {
        var p = pipeState(), v = el.value;
        if (/^add:/.test(v)) { var m = addFound(v); if (!m) { paint(); return; } v = m.id; }
        p[el.getAttribute("data-ppsel")] = v; p.note = ""; saveX(); pipeSync(); paint();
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
    var sel = document.getElementById("pgmodel");
    if (sel) sel.onchange = function () {
      var v = sel.value; if (!v) return;
      if (v === "online") { setChoice("online"); if (pickSend && (draft || "").trim()) { pickSend = false; xsheet = null; paint(); doSend(); return; } paint(); toast("Online answers"); return; }
      var m = v === "auto" ? null : /^add:/.test(v) ? addFound(v) : meshModels().find(function (x) { return x.id === v; });
      if (v !== "auto" && !m) { paint(); return; }
      if (window.__useLocal) window.__useLocal(m);
    };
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
  window.PhonePage = { page: page, fitPage: fitPage, wire: wire, guardStart: guardStart, guardStop: guardStop, guardPaused: function () { return !!run.paused; }, temps: temps, report: report, open: open };
})();
