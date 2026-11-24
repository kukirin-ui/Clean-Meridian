/* Meridian Chat 3.0.00: Auto-tweak. Tunes the llama.cpp that is ALREADY installed for the model in focus: no rebuild, no
   build settings touched, clocks never written (it only reads them, to mark a throttled run).
   1. Detect: SoC (ro.soc.model, ro.hardware, ro.board.platform), cores per cluster (cpuinfo_max_freq), CPU part ids, RAM,
      the build's devices (llama-server --list-devices) and the GPU name (vulkaninfo).
   2. Known SoC (soc-presets.js): its preset is applied at once and checked by a confirm bench of seconds (llama-bench
      -p 64 -n 16 -r 1, preset against the settings it replaced); a preset that is slower here is undone by itself.
      Unknown SoC (or Full sweep): a short screen with the same tiny bench, cores per cluster with -C masks, CPU against
      GPU when the build has one, then flash attention and ubatch on the winner; the top 3 are confirmed with -r 3.
   3. It waits (up to 90 s) for a cool phone before measuring, marks any run where the big cores' scaling_max_freq was cut
      as throttled (and never lets a throttled run win untested), and Stop ends it at once.
   4. When the model has a draft (a same-family 0.8B in ~/models, found by the start script) or an MTP head, speculative
      decoding is measured with the new settings in llama-server (specTest) and kept unless it slows writing down.
   5. The result is written to the model's settings (Tweaks › llama.cpp) with Undo. KV cache type is never lowered (that
      is quality), context only ever grows, to the largest that fits free RAM (llama-server --fit does the same).
   Method from llama.cpp's llama-bench (MIT; -o jsonl, comma lists, -C masks), thread rules seen in Ollama (performance
   cores, PR #6264) and PocketPal (src/utils/deviceCapabilities.ts); a score of 800/pp + 256/tg seconds per typical turn
   (docs/claude_handoff_v1.md). Sources per SoC are in soc-presets.js. */
(function (W) {
  "use strict";
  var COOL_C = 42;   /* a cold phone: 36-41 C in the public 778G / 8 Gen 2 sweep (soc-presets.js, sd778_8g2) */
  var BENCH = "-p 64 -n 16";
  var CTX_STEPS = [4096, 8192, 12288, 16384, 24576, 32768];
  var ST = { run: false, stop: false, msg: "", rows: [], det: null, preset: null, log: [] };
  function store() { if (!X.autotune || typeof X.autotune !== "object") X.autotune = {}; var a = X.autotune; a.undo = a.undo || {}; a.last = a.last || {}; return a; }
  function e(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------------------------------------------------------------- 1. detect */
  var DETECT = [
    "set +f",   /* llamaEnv turns globbing off; the core and thermal lists need it */
    'echo "SOC|$(getprop ro.soc.manufacturer)|$(getprop ro.soc.model)|$(getprop ro.hardware)|$(getprop ro.board.platform)|$(getprop ro.product.model)"',
    'for c in ${MSYS:-/sys}/devices/system/cpu/cpu[0-9]*; do n=${c##*cpu}; echo "CPU|$n|$(cat $c/cpufreq/cpuinfo_max_freq 2>/dev/null)"; done',
    "awk -F: '/^processor/{p=$2+0} /^CPU part/{gsub(/ /,\"\",$2); print \"PART|\" p \"|\" $2}' ${MPROC:-/proc}/cpuinfo 2>/dev/null",
    'grep -m1 -E "^Features" ${MPROC:-/proc}/cpuinfo | sed "s/^[^:]*: */FEAT|/"',
    'echo "MEM|$(grep MemTotal ${MPROC:-/proc}/meminfo | tr -dc 0-9)|$(grep MemAvailable ${MPROC:-/proc}/meminfo | tr -dc 0-9)"',
    'command -v llama-bench >/dev/null 2>&1 && echo "BENCH yes"',
    'echo "BUILD|$(llama-server --version 2>&1 | grep -m1 -oE "version: [0-9]+" | tr -dc 0-9)"',
    'timeout 20 llama-server --list-devices 2>&1 | grep -E "^ +[A-Za-z]+[0-9]*: " | sed "s/^ */DEV|/"',
    'command -v vulkaninfo >/dev/null 2>&1 && vulkaninfo --summary 2>/dev/null | grep -m1 deviceName | sed "s/.*= */GPU|/"',
    'T=0; for z in ${MSYS:-/sys}/class/thermal/thermal_zone*; do case "$(cat $z/type 2>/dev/null)" in *cpu*|*CPU*|*soc*|*SOC*|*big*|*mid*|*little*|*cluster*|*tsens*) v=$(cat $z/temp 2>/dev/null); [ -n "$v" ] && [ "$v" -gt "$T" ] 2>/dev/null && T=$v;; esac; done; echo "TEMP|$T"'
  ].join("\n");
  /* the draft model the start script would use (added in Chat, or found in ~/models: chat.js draftFind) */
  function draftProbe(m) {
    var d = typeof draftFor === "function" ? draftFor(m) : null;
    return 'DR=' + sq(d ? d.file : "") + '\n' + (typeof draftFind === "function" ? draftFind(m) : "") + '[ -n "$DR" ] && [ -f "$DR" ] && echo "DRAFT|$DR|$(stat -c %s "$DR" 2>/dev/null)"\n';
  }
  function parseDetect(out) {
    var d = { soc: "", hw: "", plat: "", maker: "", model: "", cpus: [], parts: {}, feat: "", memTotal: 0, memAvail: 0, bench: false, build: 0, devs: [], gpu: "", tempC: 0 };
    String(out || "").split("\n").forEach(function (l) {
      var f = l.split("|");
      if (f[0] === "SOC") { d.maker = f[1] || ""; d.soc = f[2] || ""; d.hw = f[3] || ""; d.plat = f[4] || ""; d.model = f.slice(5).join("|"); }
      else if (f[0] === "CPU" && /^\d+$/.test(f[1])) d.cpus.push({ id: Number(f[1]), max: Number(f[2]) || 0 });
      else if (f[0] === "PART") d.parts[f[1]] = f[2];
      else if (f[0] === "FEAT") d.feat = f.slice(1).join("|").trim();
      else if (f[0] === "MEM") { d.memTotal = Number(f[1]) || 0; d.memAvail = Number(f[2]) || 0; }
      else if (/^BENCH yes/.test(l)) d.bench = true;
      else if (f[0] === "BUILD") d.build = Number(f[1]) || 0;
      else if (f[0] === "DEV") d.devs.push(f.slice(1).join("|").trim());
      else if (f[0] === "GPU") d.gpu = f.slice(1).join("|").trim();
      else if (f[0] === "DRAFT") { d.draft = f[1] || ""; d.draftBytes = Number(f[2]) || 0; }
      else if (f[0] === "TEMP") { var t = Number(f[1]) || 0; d.tempC = t > 1000 ? t / 1000 : t; }
    });
    d.cpus.sort(function (a, b) { return a.id - b.id; });
    d.hasVk = d.devs.some(function (x) { return /vulkan/i.test(x); });
    d.hasOcl = d.devs.some(function (x) { return /opencl/i.test(x); });
    d.hasGpu = d.hasVk || d.hasOcl;
    return d;
  }
  /* clusters by max clock, fastest first; each with its core ids and a -C mask */
  function clusters(d) {
    var by = {};
    (d.cpus || []).forEach(function (c) { if (c.max) (by[c.max] = by[c.max] || []).push(c.id); });
    return Object.keys(by).map(Number).sort(function (a, b) { return b - a; }).map(function (mhz) { return { max: mhz, ids: by[mhz] }; });
  }
  function mask(ids) { var v = 0; ids.forEach(function (i) { v += Math.pow(2, i); }); return "0x" + v.toString(16).toUpperCase(); }
  function haystack(d) { return [d.soc, d.hw, d.plat, d.maker, "|", d.gpu].concat(d.devs || []).join(" ").toLowerCase(); }
  function match(d) { var L = (W.SOC_PRESETS && W.SOC_PRESETS.list) || [], h = haystack(d); for (var i = 0; i < L.length; i++) if (L[i].match.test(h)) return L[i]; return null; }

  /* ---------------------------------------------------------------- 2. what a preset means on this phone */
  function val(p) { return p ? p[0] : undefined; }
  /* the tune changes for this preset on this build; only values the source gives, the rest stays as the owner had it */
  function resolve(p, d) {
    var c = {}, why = [], gpuOk = d.hasGpu || !d.devs.length;   /* no device list (older build): let the confirm bench tell */
    if (!p) return { set: c, why: why };
    var be = val(p.backend);
    if (be === "opencl") {
      if (d.hasOcl) { c.backend = "gpu"; why.push("OpenCL in this build"); }
      else { be = "cpu"; why.push("this build has no OpenCL, so the preset's CPU values apply"); }
    }
    if (be === "cpu") c.backend = "cpu";
    else if (be === "gpu" || be === "hybrid") {
      if (gpuOk) c.backend = be; else { c.backend = "cpu"; why.push("this build has no GPU backend: CPU"); }
    }
    var src = c.backend === "cpu" && p.cpu ? Object.assign({}, p, p.cpu) : p;
    if (c.backend !== "cpu" && val(p.ngl)) c.ngl = val(p.ngl);
    if (val(src.threads)) c.threads = val(src.threads);
    if (val(src.cpumask)) { c.cpumask = val(src.cpumask).toLowerCase(); c.cores = ""; }
    if (val(p.ub) && (!p.ubUntil || (d.build && d.build < p.ubUntil))) c.ub = val(p.ub);
    if (val(p.fa) && !(c.backend === "cpu" && p.cpu)) c.fa = val(p.fa);
    if (val(p.ctk) === "f16") c.ctk = "f16";   /* f16 is the full-quality cache; a preset never lowers it */
    var env = {}; Object.keys(p.env || {}).forEach(function (k) { env[k] = val(p.env[k]); });
    return { set: c, env: env, why: why };
  }
  /* the largest context that fits free RAM with room to spare (Fit's own "Fits" rule, 85%), up to what the model was
     trained for; never smaller than the owner's */
  function fitCtx(m, d, tu) {
    if (typeof fitEstimate !== "function" || !d.memAvail) return 0;
    var avail = d.memAvail * 1024, cap = (m.meta && m.meta.trainCtx) || 32768, best = 0;
    CTX_STEPS.forEach(function (c) { if (c <= cap && fitEstimate(m, c, tu.ctk || "f16").need <= avail * 0.85) best = c; });
    return best > (tu.ctx || 0) ? best : 0;
  }

  /* ---------------------------------------------------------------- llama-bench */
  /* one candidate -> llama-bench arguments (the same flags the server gets from Tweaks) */
  function args(m, s) {
    var ngl = s.backend === "cpu" ? 0 : s.backend === "hybrid" ? (Number(s.ngl) > 0 && Number(s.ngl) < 99 ? Number(s.ngl) : Math.max(1, Math.floor(((m.meta && m.meta.layers) || 32) / 2))) : (s.ngl === undefined || s.ngl === "" ? 99 : Number(s.ngl));
    var a = ["-ngl " + ngl, "-t " + (s.threads || 4)];
    if (/^0x[0-9a-f]+$/i.test(s.cpumask || "")) a.push("-C " + s.cpumask);
    if (/^\d+$/.test(String(s.ub || ""))) a.push("-ub " + s.ub);
    var q = s.ctk && s.ctk !== "f16";
    if (q) a.push("-fa 1 -ctk " + s.ctk + " -ctv " + s.ctk); else if (s.fa === "on") a.push("-fa 1"); else if (s.fa === "off") a.push("-fa 0");
    return a.join(" ");
  }
  /* throttle check after each run: big cores' scaling_max_freq below their hardware max = the kernel cut them (read only) */
  function heat(d, tag) {
    var cl = clusters(d), top = cl[0] && cl[0].ids[cl[0].ids.length - 1];
    var cpu = top == null ? 0 : top;
    return 'echo "HEAT|' + tag + '|$(cat ${MSYS:-/sys}/devices/system/cpu/cpu' + cpu + '/cpufreq/scaling_max_freq 2>/dev/null)|$(cat ${MSYS:-/sys}/devices/system/cpu/cpu' + cpu + '/cpufreq/cpuinfo_max_freq 2>/dev/null)"\n';
  }
  var COOL = 'set +f; i=0; while [ $i -lt 18 ]; do T=0; for z in ${MSYS:-/sys}/class/thermal/thermal_zone*; do case "$(cat $z/type 2>/dev/null)" in *cpu*|*CPU*|*soc*|*SOC*|*big*|*mid*|*little*|*cluster*|*tsens*) v=$(cat $z/temp 2>/dev/null); [ -n "$v" ] && [ "$v" -gt "$T" ] 2>/dev/null && T=$v;; esac; done; [ "$T" -gt 1000 ] && T=$((T/1000)); [ "$T" -le ' + COOL_C + ' ] && break; i=$((i+1)); sleep 5; done; echo "COOL|$T|$((i*5))"\n';
  /* jobs: [{tag, s (one candidate) | list (llama-bench comma args)}] */
  function script(m, d, jobs, reps, env, cool) {
    var L = 'F=' + sq(meshPath(m.file)) + '\n[ -f "$F" ] || { echo "MISSING $F"; exit 3; }\n' + llamaEnv(meshTuneFor(m))
      + 'command -v llama-bench >/dev/null 2>&1 || { echo "NOBENCH"; exit 4; }\npkill -x llama-server; sleep 1\n';
    Object.keys(env || {}).forEach(function (k) { if (/^[A-Z0-9_]+$/.test(k) && /^[\w.-]*$/.test(String(env[k]))) L += "export " + k + "=" + env[k] + "\n"; });
    if (cool) L += COOL;
    jobs.forEach(function (j) {
      L += 'echo "TAG|' + j.tag + '"\ntimeout 300 llama-bench -m "$F" ' + (j.raw || args(m, j.s)) + " " + BENCH + " -r " + (reps || 1) + ' -o jsonl 2>/dev/null | grep "^{"\n' + heat(d, j.tag);
    });
    return L + "echo AT_END\n";
  }
  /* jsonl -> one row per tested setting, prompt and generation speed side by side */
  function parseBench(out) {
    var rows = {}, order = [], tag = "", hot = {};
    String(out || "").split("\n").forEach(function (l) {
      if (/^TAG\|/.test(l)) { tag = l.slice(4).trim(); return; }
      var h = l.match(/^HEAT\|([^|]*)\|(\d*)\|(\d*)/); if (h) { if (Number(h[2]) && Number(h[3]) && Number(h[2]) < Number(h[3]) * 0.97) hot[h[1]] = true; return; }
      if (l.charAt(0) !== "{") return;
      var o; try { o = JSON.parse(l); } catch (x) { return; }
      var k = [tag, o.n_threads, o.cpu_mask, o.n_gpu_layers, o.n_ubatch, o.flash_attn, o.type_k].join("~");
      var r = rows[k]; if (!r) { r = rows[k] = { tag: tag, t: o.n_threads, mask: o.cpu_mask, ngl: o.n_gpu_layers, ub: o.n_ubatch, fa: o.flash_attn, ctk: o.type_k, pp: 0, tg: 0 }; order.push(k); }
      if (o.n_prompt > 0 && !o.n_gen) r.pp = Number(o.avg_ts) || 0; else if (o.n_gen > 0) r.tg = Number(o.avg_ts) || 0;
    });
    return order.map(function (k) { var r = rows[k]; r.hot = !!hot[r.tag]; r.score = score(r); return r; }).filter(function (r) { return r.pp > 0 && r.tg > 0; });
  }
  function score(r) { return r.pp > 0 && r.tg > 0 ? 800 / r.pp + 256 / r.tg : Infinity; }
  function faOf(v) { return v === true || v === 1 || v === "1" || v === "on" ? "on" : v === false || v === 0 || v === "0" || v === "off" ? "off" : "auto"; }

  /* ---------------------------------------------------------------- the short sweep's candidates */
  function sweepJobs(m, d, tu) {
    var cl = clusters(d), J = [], seen = {};
    var add = function (tag, s) { var a = args(m, s); if (seen[a]) return; seen[a] = 1; J.push({ tag: tag, s: s }); };
    var sets = [];
    if (cl.length) {
      var top = cl[0].ids.length >= 2 || cl.length < 2 ? cl[0].ids : cl[0].ids.concat(cl[1].ids);
      sets.push(top);
      if (cl.length >= 2) sets.push(cl[0].ids.concat(cl[1].ids));
      if (cl.length >= 3) sets.push(cl.slice(0, cl.length - 1).reduce(function (a, c) { return a.concat(c.ids); }, []));
    }
    var n = (d.cpus || []).length || 8;
    sets.forEach(function (ids, i) { ids = ids.slice().sort(function (a, b) { return a - b; }); add("cpu" + i, { backend: "cpu", threads: ids.length, cpumask: mask(ids), ub: tu.ub, ctk: tu.ctk }); });
    add("cpuall", { backend: "cpu", threads: n > 4 ? Math.floor(n * 0.8) : n, ub: tu.ub, ctk: tu.ctk });   /* PocketPal's rule */
    if (d.hasGpu || !d.devs.length) {
      var g = sets[0] ? sets[0].slice().sort(function (a, b) { return a - b; }) : null;
      add("gpu", { backend: "gpu", ngl: 99, threads: g ? g.length : 4, cpumask: g ? mask(g) : "", ub: tu.ub, ctk: tu.ctk });
      add("hyb", { backend: "hybrid", threads: g ? g.length : 4, cpumask: g ? mask(g) : "", ub: tu.ub, ctk: tu.ctk });
    }
    return J;
  }
  /* stage 2 on the winner: flash attention on/off, ubatch (64 only on Xclipse, see soc-presets.js) */
  function fineJobs(m, d, w) {
    var J = [], ubs = [128, 256, 512]; if (/xclipse/i.test(d.gpu + " " + d.devs.join(" "))) ubs.unshift(64);
    ["off", "on"].forEach(function (fa) { ubs.forEach(function (ub) { J.push({ tag: "f" + fa + ub, s: Object.assign({}, w, { fa: fa, ub: ub }) }); }); });
    return J;
  }
  function rowToSet(r, base) {
    var s = Object.assign({}, base);
    s.threads = r.t; if (r.mask && r.mask !== "0x0") s.cpumask = String(r.mask).toLowerCase();
    if (Number(r.ngl) === 0) s.backend = "cpu"; else s.ngl = r.ngl;
    s.ub = r.ub; s.fa = faOf(r.fa);
    return s;
  }

  /* ---------------------------------------------------------------- run */
  function say(msg, repaint) { ST.msg = msg; ST.log.push(msg); if (repaint) repaint(); }
  function job(sc, polls) { return termuxRun((typeof wakeWrite === "function" ? wakeWrite() : "") + sc, polls || 1200); }
  function stopped(repaint) { if (!ST.stop) return false; ST.run = false; say("Stopped. Nothing was changed by this run.", repaint); return true; }
  function cur(m) { var t = meshTuneFor(m); return { backend: t.backend, ngl: t.ngl, threads: t.threads, cpumask: t.adv.cpumask || "", ub: t.ub, fa: t.fa, ctk: t.ctk }; }
  function keep(m) { var a = store(); a.undo[m.id] = { tune: JSON.parse(JSON.stringify(m.tune || {})), env: JSON.parse(JSON.stringify((X.build && X.build.env) || {})), at: Date.now() }; }
  function write(m, set, env) {
    m.tune = Object.assign({}, m.tune || {}); Object.keys(set).forEach(function (k) { m.tune[k] = set[k] === undefined || set[k] === null ? "" : String(set[k]); });
    var ch = Object.keys(env || {}).length;
    if (ch && W.TweaksPro) { var b = TweaksPro.cfg(); Object.keys(env).forEach(function (k) { b.env[k] = env[k]; }); }
    saveX();
    if (ch && W.TweaksPro) termuxRun(TweaksPro.envScript(TweaksPro.cfg()), 60);
  }
  function undo(m, repaint) {
    var a = store(), u = a.undo[m.id]; if (!u) return false;
    m.tune = u.tune; if (X.build) { X.build.env = u.env; if (W.TweaksPro) termuxRun(TweaksPro.envScript(TweaksPro.cfg()), 60); }
    delete a.undo[m.id]; delete a.last[m.id]; saveX(); say("Undone: " + m.name + " has its earlier settings again.", repaint); return true;
  }
  function stop(repaint) {
    if (!ST.run) return;
    ST.stop = true; try { if (typeof jobGiveUp === "function") jobGiveUp(); } catch (x) { }
    setTimeout(function () { termuxRun("pkill -x llama-bench; pkill -x llama-server; echo OK", 20); }, 600);
    say("Stopping…", repaint);
  }
  function label(s) { return (s.backend === "cpu" ? "CPU" : s.backend === "hybrid" ? "CPU+GPU" + (s.ngl ? " ngl " + s.ngl : "") : "GPU ngl " + (s.ngl || 99)) + " · " + s.threads + " threads" + (s.cpumask ? " · -C " + s.cpumask : "") + (s.ub ? " · ub " + s.ub : "") + (s.fa && s.fa !== "auto" ? " · FA " + s.fa : ""); }
  function finish(m, d, best, base, how, repaint) {
    var set = { backend: best.backend, threads: best.threads, cpumask: best.cpumask || "", ub: best.ub || "", fa: best.fa || "auto" };
    if (best.backend !== "cpu" && best.ngl !== undefined) set.ngl = best.ngl;
    if (set.cpumask) set.cores = "";
    var cx = fitCtx(m, d, meshTuneFor(m)); if (cx) set.ctx = cx;
    keep(m); write(m, set, best.env);
    store().last[m.id] = { at: Date.now(), how: how, label: label(best), pp: best.pp, tg: best.tg, base: base ? { pp: base.pp, tg: base.tg } : null, hot: !!best.hot, ctx: cx || 0 };
    saveX();
    var done = "Applied to " + m.name + ": " + label(best) + (cx ? " · context " + cx : "") + ".";
    var t0 = meshTuneFor(m), spOn = !(t0.adv.spec === "off");
    if (!spOn || ST.stop || !(d.draft || m.mtp > 0 || (m.meta && m.meta.nextn > 0)) || typeof specTest !== "function") { ST.run = false; say(done + " Undo puts the earlier settings back. Load the model again to use it.", repaint); return; }
    specCheck(m, d, done, repaint);
  }
  /* speculative decoding with the new settings, measured in llama-server itself (llama-bench cannot draft): the same prompt
     with and without (Chat's Speed test, specTest). On by default; kept only when it does not slow writing down here (Qwen3.5
     drafts are known to be slower on some builds, llama.cpp issue #32776). The change is part of the same Undo. */
  function specCheck(m, d, done, repaint) {
    say(done + " Now checking speculative decoding" + (d.draft ? " with the draft model " + String(d.draft).replace(/^.*\//, "") : "") + " (about a minute)…", repaint);
    return specTest(m).then(function (ok) {
      ST.run = false;
      if (ST.stop) { say(done + " Speculative decoding check stopped; it stays as it was.", repaint); return; }
      var t = m.specTest, x = ok && t && t.on && t.off && t.off.tps ? t.on.tps / t.off.tps : 0, last = store().last[m.id] || {};
      if (!ok || !x) { say(done + " The speculative decoding check did not finish, so it stays on. Undo puts the earlier settings back.", repaint); return; }
      last.spec = { on: t.on.tps, off: t.off.tps, how: t.on.how, kept: x >= 0.97 };
      if (x < 0.97) { m.tune = Object.assign({}, m.tune, { spec: "off" }); }
      saveX();
      say(done + " " + specVerdict(t).replace(/: Off is recommended \(Method, Off\)\./, ".") + (x < 0.97 ? " Turned off for this model." : " Kept on.") + " Undo puts the earlier settings back. Load the model again to use it.", repaint);
    });
  }
  function start(m, full, repaint) {
    if (ST.run) return;
    if (typeof busy !== "undefined" && busy) { toast("Wait for the answer to finish"); return; }
    ST = { run: true, stop: false, msg: "", rows: [], det: null, preset: null, log: [] };
    if (typeof X.mesh === "object") X.mesh.loaded = ""; if (typeof rolesDown === "function") rolesDown(); saveX();
    say("Reading this phone…", repaint);
    job(llamaEnv(meshTuneFor(m)) + DETECT + "\n" + draftProbe(m), 120).then(function (r) {
      if (stopped(repaint)) return;
      var d = ST.det = parseDetect(r.out);
      if (d.draft) { m.draftSeen = { file: d.draft, bytes: d.draftBytes || 0 }; saveX(); }   /* Fit counts its memory */
      if (!d.bench) { ST.run = false; say("llama-bench is not installed with this llama.cpp. In Termux: pkg install llama-cpp (or build it in Tweaks › Build).", repaint); return; }
      var p = full ? null : match(d); ST.preset = p;
      var base = cur(m);
      if (p) {
        var rs = resolve(p, d), pre = Object.assign({}, base, rs.set);
        if (!Object.keys(rs.set).length) { say((p.name) + ": no public numbers to start from, so this runs the short sweep.", repaint); return sweep(m, d, base, repaint); }
        say(p.name + ": checking its preset against your settings (seconds)…" + (rs.why.length ? " " + rs.why.join("; ") + "." : ""), repaint);
        return job(script(m, d, [{ tag: "now", s: base }, { tag: "preset", s: pre }], 1, rs.env, true), 900).then(function (r2) {
          if (stopped(repaint)) return;
          var rows = ST.rows = parseBench(r2.out), a = rows.filter(function (x) { return x.tag === "now"; })[0], b = rows.filter(function (x) { return x.tag === "preset"; })[0];
          if (!b) { ST.run = false; say("The preset did not run on this build" + (a ? "" : " (nor did the current settings)") + ": nothing changed. Try Full sweep.", repaint); return; }
          if (a && b.score > a.score * 1.03) { ST.run = false; say(p.name + " preset is slower here than your settings (" + b.tg.toFixed(1) + " vs " + a.tg.toFixed(1) + " t/s writing): kept yours. Full sweep looks wider.", repaint); return; }
          pre.pp = b.pp; pre.tg = b.tg; pre.hot = b.hot; pre.env = rs.env;
          finish(m, d, pre, a, "preset " + p.id, repaint);
        });
      }
      say("This phone (" + (d.soc || d.hw || "unknown SoC") + ") has no preset: short sweep, a few minutes at most…", repaint);
      return sweep(m, d, base, repaint);
    });
  }
  function sweep(m, d, base, repaint) {
    var tu = meshTuneFor(m), J = sweepJobs(m, d, tu);
    say("Screening " + J.length + " ways to run (cores, CPU or GPU)…", repaint);
    return job(script(m, d, [{ tag: "now", s: base }].concat(J), 1, {}, true), 2400).then(function (r) {
      if (stopped(repaint)) return;
      var rows = ST.rows = parseBench(r.out); if (!rows.length) { ST.run = false; say("No run finished, nothing changed." + (/MISSING/.test(r.out) ? " The model file was not found." : ""), repaint); return; }
      var now = rows.filter(function (x) { return x.tag === "now"; })[0];
      var w0 = rows.filter(function (x) { return x.tag !== "now"; }).sort(function (a, b) { return a.score - b.score; })[0] || now;
      var wj = J.filter(function (j) { return j.tag === w0.tag; })[0], w = wj ? wj.s : base;
      var F = fineJobs(m, d, w);
      say("Best so far: " + label(w) + ". Now flash attention and batch size…", repaint);
      return job(script(m, d, F, 1, {}, false), 2400).then(function (r2) {
        if (stopped(repaint)) return;
        var fine = parseBench(r2.out), all = rows.concat(fine).filter(function (x) { return x.tag !== "now"; });
        var top = all.slice().sort(function (a, b) { return a.score - b.score; }).slice(0, 3);
        var sets = top.map(function (x) { var j = J.concat(F).filter(function (y) { return y.tag === x.tag; })[0]; return rowToSet(x, j ? j.s : w); });
        say("Confirming the top " + sets.length + " (3 runs each)…", repaint);
        return job(script(m, d, sets.map(function (s, i) { return { tag: "c" + i, s: s }; }).concat(now ? [{ tag: "now", s: base }] : []), 3, {}, true), 2400).then(function (r3) {
          if (stopped(repaint)) return;
          var conf = parseBench(r3.out); ST.rows = rows.concat(fine, conf);
          var cool = conf.filter(function (x) { return /^c/.test(x.tag) && !x.hot; }), pool = cool.length ? cool : conf.filter(function (x) { return /^c/.test(x.tag); });
          var best = pool.sort(function (a, b) { return a.score - b.score; })[0], nowC = conf.filter(function (x) { return x.tag === "now"; })[0] || now;
          if (!best) { ST.run = false; say("The confirm runs did not finish: nothing changed.", repaint); return; }
          if (nowC && best.score > nowC.score * 0.97) { ST.run = false; say("Your settings are already as fast as anything tried (" + nowC.tg.toFixed(1) + " t/s writing): kept them.", repaint); return; }
          var s = sets[Number(best.tag.slice(1))]; s.pp = best.pp; s.tg = best.tg; s.hot = best.hot;
          finish(m, d, s, nowC, "sweep", repaint);
        });
      });
    });
  }

  /* ---------------------------------------------------------------- the card on Tweaks › Build */
  function card(m) {
    var h = '<div class="x-card" id="atcard"><div class="x-cardh"><b>Auto-tweak</b><span>no rebuild · a few minutes</span></div>'
      + '<p class="x-muted">Finds the fastest way to run ' + (m ? "<b>" + e(m.name) + "</b>" : "the model in focus") + ' on the llama.cpp already installed: CPU or GPU, which cores, threads, batch and flash attention, and the largest context that fits. Known phones start from published numbers and need only seconds. Clocks are never changed; KV cache quality is never lowered.</p>';
    if (!m) return h + '<p class="pg-note">Tick a model in Models first.</p></div>';
    var a = store(), last = a.last[m.id], d = ST.det;
    if (d) h += '<p class="x-muted">This phone: ' + e([d.model, d.soc || d.hw, d.gpu].filter(Boolean).join(" · ")) + (ST.preset ? ' · preset <b>' + e(ST.preset.name) + '</b>' : "") + (d.tempC ? " · " + Math.round(d.tempC) + " °C" : "") + '</p>';
    if (ST.preset) h += '<p class="x-muted">' + e(ST.preset.note || "") + '</p>';
    if (ST.msg) h += '<p class="x-muted" id="atmsg">' + e(ST.msg) + '</p>';
    if (ST.rows.length) h += '<details><summary>Measured (' + ST.rows.length + ')</summary><table class="x-tbl"><tr><th>Run</th><th>Read t/s</th><th>Write t/s</th><th></th></tr>'
      + ST.rows.map(function (r) { return "<tr><td>" + e(r.tag + " · t" + r.t + (r.mask && r.mask !== "0x0" ? " " + r.mask : "") + " ngl " + r.ngl + " ub " + r.ub + " fa " + faOf(r.fa)) + "</td><td>" + r.pp.toFixed(0) + "</td><td>" + r.tg.toFixed(1) + "</td><td>" + (r.hot ? "throttled" : "") + "</td></tr>"; }).join("") + "</table></details>";
    if (last && !ST.run) h += '<p class="x-muted">Last result: ' + e(last.label) + ' · ' + last.tg.toFixed(1) + ' t/s writing, ' + Math.round(last.pp) + ' reading' + (last.base ? ' (was ' + last.base.tg.toFixed(1) + ' / ' + Math.round(last.base.pp) + ')' : "") + (last.hot ? " · measured while throttled" : "") + '</p>';
    h += '<div class="x-row">' + (ST.run ? '<button class="btn" id="atstop">Stop</button>' : '<button class="btn primary" id="atgo">Auto-tweak</button><button class="btn" id="atsweep">Full sweep</button>')
      + (a.undo[m.id] && !ST.run ? '<button class="btn" id="atundo">Undo</button>' : "") + '</div></div>';
    return h;
  }
  function wire(repaint, m) {
    var g = function (id) { return document.getElementById(id); };
    if (g("atgo")) g("atgo").onclick = function () { start(m, false, repaint); };
    if (g("atsweep")) g("atsweep").onclick = function () { start(m, true, repaint); };
    if (g("atstop")) g("atstop").onclick = function () { stop(repaint); };
    if (g("atundo")) g("atundo").onclick = function () { undo(m, repaint); repaint(); };
  }

  W.MeridianAutoTune = { DETECT: DETECT, parseDetect: parseDetect, clusters: clusters, mask: mask, match: match, resolve: resolve, fitCtx: fitCtx, args: args, script: script,
    parseBench: parseBench, score: score, sweepJobs: sweepJobs, fineJobs: fineJobs, start: start, stop: stop, undo: undo, card: card, wire: wire, state: function () { return ST; } };
})(window);
