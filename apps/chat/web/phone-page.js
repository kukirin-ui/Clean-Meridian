/* Meridian Chat: the Phone page. One page for this phone and the local model:
   - names and sensors come from Meridian Core (its helper reads getprop and /sys/class/thermal); nothing is guessed
     before Core answers;
   - Heat Guard pauses the local model at a limit and Safeguard resumes it (Termux owns llama-server, so Termux sends the
     STOP and CONT signals); with Safeguard off the answer stops instead;
   - CPU clusters as the kernel lists them (one per cpufreq policy): ticked clusters are where llama-server runs
     (taskset), and with root through Core each cluster's limit can be set here; only Chat changes clusters;
   - memory, the model that answers, every llama.cpp setting of that model, and Fit check as a sub-page.
   It uses Chat's own state and helpers (chat.js); it adds no second store. */
(function () {
  "use strict";
  var pg = { core: null, busy: false, at: 0, timer: 0, open: {} };
  var PROPS = ["ro.product.marketname", "ro.product.vendor.marketname", "ro.config.marketing_name", "ro.product.manufacturer", "ro.product.model",
    "ro.soc.manufacturer", "ro.soc.model", "ro.hardware.chipname", "ro.board.platform", "ro.build.version.release"];
  var READ = 'echo "PROP|' + PROPS.map(function (p) { return "$(getprop " + p + ")"; }).join("|") + '"\n'
    + 'for z in /sys/class/thermal/thermal_zone*; do t=$(cat $z/temp 2>/dev/null) || continue; echo "Z|$(cat $z/type 2>/dev/null)|$t"; done';
  var KEYS = [["batt", "Battery", "bat"], ["cpu", "CPU", "chip"], ["gpu", "GPU", "gpu"], ["ap", "AP", "layers"]];
  var RANGE = { heat: { batt: [30, 55], cpu: [50, 100], gpu: [50, 100], ap: [45, 95] }, safe: { batt: [25, 50], cpu: [40, 95], gpu: [40, 95], ap: [35, 90] } };

  function hasCore() { try { return MeridianCap.has("shell"); } catch (e) { return false; } }
  function hasRoot() { try { return MeridianCap.has("root"); } catch (e) { return false; } }

  /* ---------- readings from Core ---------- */
  function cel(raw) { var v = Number(String(raw).trim()); if (!isFinite(v)) return null; if (Math.abs(v) >= 1000) v = v / 1000; else if (Math.abs(v) >= 150) v = v / 10; return v > -30 && v < 150 ? Math.round(v * 10) / 10 : null; }
  function readCore(cb) {
    if (!hasCore() || pg.busy) { if (cb) cb(); return; }
    pg.busy = true;
    MeridianExec.run(READ, "shell", function (r) {
      pg.busy = false; pg.at = Date.now();
      var out = String((r && r.out) || ""), c = { props: {}, zones: [] };
      out.split("\n").forEach(function (l) {
        var f = l.split("|");
        if (f[0] === "PROP") PROPS.forEach(function (p, i) { c.props[p] = String(f[i + 1] || "").trim(); });
        else if (f[0] === "Z" && f[1]) { var t = cel(f[2]); if (t != null) c.zones.push([f[1].trim(), t]); }
      });
      if (c.props["ro.product.model"] || c.zones.length) pg.core = c;
      if (cb) cb();
    });
  }
  function maxOf(rx, not) {
    var best = null; ((pg.core && pg.core.zones) || []).forEach(function (z) { if (rx.test(z[0]) && !(not && not.test(z[0])) && (best == null || z[1] > best)) best = z[1]; });
    return best;
  }
  function apZone() { var z = ((pg.core && pg.core.zones) || []).filter(function (z) { return /^(ap|soc|skin)|ap_?therm|skin|soc_?therm/i.test(z[0]); }); return z.length ? z.sort(function (a, b) { return b[1] - a[1]; })[0] : null; }
  function temps() {
    var b = null; try { var v = Number(MeridianPhone.batteryTemp()); if (v > -1000) b = cel(v > 200 ? v / 10 : v); } catch (e) { }
    if (b == null) b = maxOf(/batt|battery/i);
    var ap = apZone();
    return { batt: b, cpu: maxOf(/cpu|big|mid|little|prime|cluster|silver|gold|tsens/i, /gpu|ddr|batt|g3d/i), gpu: maxOf(/gpu|g3d|mali|adreno|kgsl/i), ap: ap ? ap[1] : null, apName: ap ? (/^ap/i.test(ap[0]) ? "AP" : /skin/i.test(ap[0]) ? "Skin" : "SoC") : "AP" };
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

  /* ---------- pieces ---------- */
  function sw(attr, on) { return '<label class="pg-sw"><input type="checkbox" ' + attr + (on ? " checked" : "") + '><i></i></label>'; }
  function pct(v, a, b) { return Math.max(0, Math.min(100, 100 * (v - a) / ((b - a) || 1))) + "%"; }
  function range(attr, v, a, b, step, dis) { return '<input type="range" class="pg-r" ' + attr + ' min="' + a + '" max="' + b + '" step="' + (step || 1) + '" value="' + v + '" style="--p:' + pct(v, a, b) + '"' + (dis ? " disabled" : "") + '>'; }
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
    return card(heat ? "therm" : "shield", heat ? "Heat Guard" : "Safeguard",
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
    var cl = r.clusters || [], m = focus(), tu = m ? meshTuneFor(m) : null, use = coreSet(tu ? tu.cores : ""), root = hasRoot();
    var rows = cl.map(function (c, i) {
      var on = !use || c.ids.every(function (id) { return use.indexOf(id) >= 0; }), k = kindOf(c, cl);
      return '<div class="pg-clu"><input type="checkbox" data-pgclu="' + i + '"' + (on ? " checked" : "") + (m ? "" : " disabled") + ' aria-label="Run the model on ' + esc(MClock.label(c)) + '">'
        + '<b>' + esc(MClock.label(c)) + (k ? '<em>' + k + '</em>' : '') + '</b><span data-pgnow="' + i + '">' + (c.now || "—") + ' MHz</span>'
        + '<small>Cores ' + esc(c.ids.length ? c.ids[0] + (c.ids.length > 1 ? "–" + c.ids[c.ids.length - 1] : "") : c.name) + ' · ' + (c.min || 0) + '–' + (c.limit || c.hw) + ' MHz · hardware max ' + c.hw + ' MHz</small>'
        + '<div class="pg-bar"><i data-pgbar="' + i + '" style="width:' + (c.hw ? Math.round(100 * c.now / c.hw) : 0) + '%"></i></div>'
        + (root && c.hw && /^\/sys\/devices\/system\/cpu\/cpufreq\/policy\d+\/scaling_max_freq$/.test(c.src.limit || "")
          ? '<div class="pg-row2"><label>Limit <em data-pgvl="' + i + '">' + (c.limit || c.hw) + ' MHz</em></label>' + range('data-pglim="' + i + '" aria-label="Limit"', c.limit || c.hw, Math.max(c.min || 300, 300), c.hw, 1) + '</div>' : '')
        + '</div>';
    }).join("");
    return card("chip", "CPU clusters (" + cl.length + ")", m ? "Ticked clusters run " + esc(m.name) + "." : "Add a model to choose where it runs.",
      '<button type="button" class="x-ib sm" id="pgref" aria-label="Read again">' + svg("refresh") + '</button>',
      (rows || '<p class="pg-note">The kernel lists no CPU policies here.</p>')
      + '<p class="pg-note">' + (root ? "Limits are written with root through Core." : "Limits need root through Core; without root they are shown, not changed.") + ' Clusters change only here, in Chat.</p>');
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
    return card("ram", "Memory", "", "", '<div class="pg-mem" id="pgmem">' + memHtml(r) + '</div>'
      + '<div class="x-btns"><button type="button" class="x-btn ghost" id="xfreeram">Release RAM</button><button type="button" class="x-btn ghost" id="xask">Ask about this phone</button></div>');
  }
  function modelCard() {
    refreshKeyFlag();
    var ms = meshModels().slice().sort(bySize), m = focus(), local = X.choice === "local", sc = X.mesh.scan || {};
    var cur = X.choice === "online" ? "online" : local ? (X.mesh.lock || "auto") : "";
    var opts = (cur ? "" : '<option value="" selected>Choose the model that answers</option>')
      + (ms.length ? '<option value="auto"' + (cur === "auto" ? " selected" : "") + '>Auto: the smallest model that can answer</option>' : '')
      + ms.map(function (x) { return '<option value="' + esc(x.id) + '"' + (cur === x.id ? " selected" : "") + '>' + esc(x.name) + ' · ' + paramsOf(x) + 'B' + (x.missing ? " · file not found" : "") + '</option>'; }).join("")
      + (keyPresent || X.choice === "online" ? '<option value="online"' + (cur === "online" ? " selected" : "") + '>Online: ' + esc(shortModel(provModel(cfg.provider) || cfg.provider)) + '</option>' : '');
    var h = '<div class="pg-model"><select id="pgmodel" aria-label="Model">' + opts + '</select>'
      + '<button type="button" class="x-ib" id="xmscan" aria-label="Find models on this phone"' + (sc.busy ? " disabled" : "") + '>' + svg("folder") + '</button>'
      + (m ? '<button type="button" class="x-ib" data-xmload="' + X.mesh.models.indexOf(m) + '" aria-label="Load now">' + svg("play") + '</button>' : '') + '</div>';
    if (m) {
      var tu = meshTuneFor(m), q = (String(m.file).match(/(I?Q\d_[A-Z0-9_]+|Q\d_\d|F16|BF16|F32)/i) || [])[1];
      var loaded = X.mesh.loaded === m.id;
      h += '<div class="pg-meta"><span>Format</span><b>GGUF' + (q ? " · " + esc(q.toUpperCase()) : "") + '</b><span>Size</span><b>' + (m.bytes ? (m.bytes / 1073741824).toFixed(1) + " GB" : paramsOf(m) + "B") + '</b>'
        + '<span>Backend</span><b>' + esc(loaded && m.ran ? m.ran : ({ gpu: "GPU (Vulkan)", cpu: "CPU", hybrid: "CPU + GPU", auto: "Auto" })[tu.backend] || tu.backend) + '</b>'
        + '<span>State</span><b class="' + (loaded ? "pg-ok" : "") + '">' + (m.missing ? "file not found" : loaded ? "loaded" + (m.nctx ? " · context " + m.nctx : "") : "loads on the first message") + '</b></div>';
    } else h += '<p class="pg-note">No model in the list yet. The folder button finds the .gguf files on this phone.</p>';
    if (sc.msg) h += '<p class="pg-note">' + esc(sc.msg) + '</p>';
    var found = (sc.list || []).filter(function (f) { return !/mmproj/i.test(f.path) && !meshModels().some(function (x) { return meshPath(x.file) === f.path; }); });
    found.forEach(function (f) {
      h += '<button type="button" class="x-pickrow" data-xpickadd="' + sc.list.indexOf(f) + '"><span><b>' + esc(f.path.replace(/^.*\//, "").replace(/\.gguf$/i, "")) + '</b><small>' + (f.bytes / 1073741824).toFixed(1) + ' GB · ' + esc(f.path.replace(/\/[^\/]*$/, "").replace(TERMUX_HOME, "~")) + '</small></span><em>Add and use</em></button>';
    });
    h += '<div class="x-btns"><button type="button" class="x-btn ghost" id="pgfit">Fit check</button><button type="button" class="x-btn ghost" data-xgo="mesh">All local models</button></div>';
    return card("bolt", "Local model", "llama.cpp in Termux", "", h);
  }
  function llamaCard(r) {
    var m = focus(); if (!m) return "";
    var i = X.mesh.models.indexOf(m), tu = meshTuneFor(m), L = m.meta && m.meta.layers, nC = Math.max(1, (r.cores || []).length || 8);
    var ctxMax = Math.max(4096, Math.min(131072, (m.meta && m.meta.trainCtx) || 32768)), ngl = meshNgl(m, tu);
    var sel = function (k, opts) { return '<select data-xmt="' + i + '|' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(tu[k]) === String(o[0]) ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select>'; };
    var slide = function (k, lab, v, a, b, step, dis, unit) { return '<div class="pg-row2"><label>' + lab + ' <em data-pgvx="' + k + '">' + v + (unit || "") + '</em></label>' + range('data-xmt="' + i + '|' + k + '" data-pgunit="' + (unit || "") + '"', v, a, b, step, dis) + '</div>'; };
    var num = function (k, lab, ph) { return '<label class="x-muted">' + lab + '<input data-xmt="' + i + '|' + k + '" inputmode="numeric" autocapitalize="off" value="' + esc(String(tu[k] || "")) + '" placeholder="' + ph + '"></label>'; };
    var sum = '<div class="pg-sum"><span>CTX ' + (tu.ctx >= 1024 ? Math.round(tu.ctx / 1024) + "K" : tu.ctx) + '</span><span>KV ' + esc(tu.ctk.toUpperCase()) + '</span><span>GPU ' + (tu.backend === "cpu" ? 0 : ngl) + '</span><span>Threads ' + tu.threads + '</span>' + (tu.cores ? '<span>Cores ' + esc(tu.cores) + '</span>' : '') + '</div>';
    return '<section class="pg-c"><details class="pg-d" data-pgopen="llama"' + (pg.open.llama ? " open" : "") + '><summary><span class="pg-ic">' + svg("gear") + '</span><span style="flex:1;min-width:0"><b style="font-size:14.5px">llama.cpp settings</b><small style="display:block;color:var(--x-mut);font-size:12px">' + esc(m.name) + '</small></span></summary>'
      + '<div style="margin:10px 0 4px">' + sum + '</div>'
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
      + '<p class="pg-note">Saved at once; applies on the next load. A new context restarts the loaded model.</p>'
      + '</details></section>';
  }

  function page() {
    var r = readPhone();
    if (hasCore() && !pg.core && !pg.busy) readCore(function () { if (xsheet === "phone") paint(); });
    return '<div class="x-sheet pg"><div class="pg-h"><button type="button" class="x-ib sm" id="xsclose" aria-label="Close">' + svg("back") + '</button><b>Phone</b></div>'
      + (pickSend ? '<p class="pg-note" style="margin:0 0 10px">Choose the model that answers; your message goes out then.</p>' + modelCard() : '')
      + deviceCard() + guardCard("heat") + guardCard("safe") + clustersCard(r) + memCard(r) + (pickSend ? '' : modelCard()) + llamaCard(r)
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
        if (em) em.textContent = el.value + (el.getAttribute("data-pgunit") || (el.hasAttribute("data-pglim") ? " MHz" : ""));
      });
    });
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
        var m = focus(); if (!m) return;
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
    q("[data-pglim]").forEach(function (el) {
      el.onchange = function () {
        var c = (readPhone().clusters || [])[Number(el.getAttribute("data-pglim"))]; if (!c) return;
        var p = c.src.limit, khz = Math.round(Number(el.value)) * 1000;
        if (!/^\/sys\/devices\/system\/cpu\/cpufreq\/policy\d+\/scaling_max_freq$/.test(p) || !(khz > 0)) return;
        MeridianExec.run("echo " + khz + " > " + p + " && cat " + p, "root", function (r) {
          var got = Math.round(Number(String((r && r.out) || "").trim()) / 1000);
          toast(got ? MClock.label(c) + ": limit " + got + " MHz" : "Root did not accept the limit"); paint();
        });
      };
    });
    var ref = document.getElementById("pgref"); if (ref) ref.onclick = function () { pg.core = null; readCore(function () { paint(); }); };
    var fit = document.getElementById("pgfit"); if (fit) fit.onclick = function () { xsheet = "fit"; paint(); };
    var sel = document.getElementById("pgmodel");
    if (sel) sel.onchange = function () {
      var v = sel.value; if (!v) return;
      if (v === "online") { setChoice("online"); if (pickSend && (draft || "").trim()) { pickSend = false; xsheet = null; paint(); doSend(); return; } paint(); toast("Online answers"); return; }
      var m = v === "auto" ? null : meshModels().find(function (x) { return x.id === v; });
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

  window.PhonePage = { page: page, fitPage: fitPage, wire: wire, guardStart: guardStart, guardStop: guardStop, temps: temps };
})();
