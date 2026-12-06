/* Meridian Chat 3.0.35: Tweaks › llama.cpp, one page for everything llama.cpp is: how a port's model runs (Run), the
   llama.cpp it runs with (Build), what the backends read at start (Drivers) and saved setups (Presets).
   One port at a time, picked at the top (8080, 8081, 8082, the ports the owner added, and 8085, the search model).
   Every page fits one screen: the options most runs need are on it, each with one sentence where there is room and only
   its name where there is not; the rest open as a fast pick (a panel over the page, one group at a time).
   Every change is saved the moment it is made and the row shows it (✓ saved); what needs a restart says so.
   The saving itself is the one each setting always had: a model's settings through chat.js (data-xmt, mSet), the build
   switches in X.build (TweaksPro), the backend switches in X.build.env (written to ~/.meridian/env by TweaksPro.envScript),
   a port's build and driver through the port windows (data-pwpre, data-pwbld). */
(function (W) {
  "use strict";
  var D = document, L = { fp: "", g: "", flash: { k: "", at: 0 }, envT: 0, presMsg: "", parts: { run: true, build: true, drivers: true, guard: false, focus: false } };
  function e(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function TP() { return W.TweaksPro; }
  function MP() { return W.MeridianPorts; }
  function PW() { return W.MeridianPortWin; }
  function ports() { return MP() ? MP().syncExtra() : [{ port: MAIN_PORT, t: "Seat 1 · Master" }]; }
  function port() { var p = Number(X.llamaPort); return ports().some(function (x) { return x.port === p; }) ? p : (typeof workPort === "function" ? workPort() : MAIN_PORT); }
  function isSearch(p) { var x = ports().find(function (y) { return y.port === p; }); return !!(x && x.role === "embed"); }
  function modelOf(p) { return PW() ? PW().modelOf(p) : null; }
  function seg() { var s = X.llamaSeg; return ["run", "build", "drivers", "presets"].indexOf(s) >= 0 ? s : "run"; }
  function flashed(k) { return L.flash.k === k && Date.now() - L.flash.at < 1800; }
  function flash(k) { L.flash = { k: k, at: Date.now() }; var el = D.querySelector('.tw-opt[data-twk="' + k + '"]'); if (el) { el.classList.remove("saved"); void el.offsetWidth; el.classList.add("saved"); } }

  /* ---------------------------------------------------------------- the pieces every page is made of */
  /* a row: the glowing line at its start, the name, one sentence (or none), the control */
  /* the flag or variable behind a setting: only on "?", never in its name */
  var FLAG = { backend: "-ngl / -ot", ctx: "-c", ngl: "-ngl", cores: "taskset -c", threads: "-t", ctk: "-ctk -ctv", fa: "-fa", b: "-b", ub: "-ub", n: "-n", think: "-rea off · --reasoning-budget 0", extra: "added as typed",
    mlock: "--mlock", mmap: "--no-mmap", moe: "--cpu-moe", ncmoe: "--n-cpu-moe", nkvo: "-nkvo", cram: "--cache-ram", creuse: "--cache-reuse", slots: "--slot-save-path", slotcap: "Meridian keeps the newest saved chats within this",
    temp: "--temp", topk: "--top-k", topp: "--top-p", minp: "--min-p", rep: "--repeat-penalty", pres: "--presence-penalty", freq: "--frequency-penalty", seed: "-s", miro: "--mirostat", typ: "--typical", xtc: "--xtc-probability", dry: "--dry-multiplier",
    tb: "-tb", cpumask: "-C", cpustrict: "--cpu-strict", prio: "--prio", poll: "--poll", thttp: "--threads-http", sme: "GGML_KLEIDIAI_SME", dev: "--device", nopoff: "--no-op-offload", ot: "-ot", kvu: "--kv-unified", swafull: "--swa-full",
    ropes: "--rope-scaling", ropefb: "--rope-freq-base", ropefs: "--rope-freq-scale", spec: "--spec-type", dmax: "--spec-draft-n-max", ngn: "--spec-ngram-size", draft: "-md" };
  function qBtn(k, name, i) {
    var key = String(k).replace(/^(b|env)\./, ""), H = typeof HELP !== "undefined" ? HELP : {};
    if (i != null && H[key]) return ' <button type="button" class="tw-q" data-xhelp="' + key + '|' + i + '" aria-label="What ' + e(name) + ' does">?</button>';
    var f = /^env\./.test(k) ? key : /^b\./.test(k) ? (function () { var it = bItem(key); return it && it.f ? "-D" + it.f : ""; })() : FLAG[key];
    return f ? ' <button type="button" class="tw-q" data-twflag="' + e(f) + '" aria-label="' + e(name) + ': ' + e(f) + '">?</button>' : '';
  }
  function opt(k, name, sentence, ctrl, help) {
    var hi = help && String(help).indexOf("|") > 0 ? String(help).split("|")[1] : null;
    return '<div class="tw-opt' + (flashed(k) ? " saved" : "") + (sentence ? "" : " tight") + '" data-twk="' + e(k) + '"><div class="tw-l"><b>' + e(name) + (help !== false ? qBtn(k, name, hi) : '') + '<em class="tw-ok">✓ saved</em></b>'
      + (sentence ? '<span>' + e(sentence) + '</span>' : '') + '</div>' + ctrl + '</div>';
  }
  function title(t, aside) { return '<div class="tw-t"><b>' + e(t) + '</b>' + (aside ? '<span>' + e(aside) + '</span>' : '') + '</div>'; }
  function sel(attr, v, opts) { return '<select class="tw-sel" ' + attr + '>' + opts.map(function (o) { return '<option value="' + e(o[0]) + '"' + (String(v) === String(o[0]) ? " selected" : "") + '>' + e(o[1]) + '</option>'; }).join("") + '</select>'; }
  function inp(attr, v, ph, wide, mode) { return '<input class="tw-in' + (wide ? " wide" : "") + '" ' + attr + ' value="' + e(v == null ? "" : v) + '" placeholder="' + e(ph == null ? "" : ph) + '" inputmode="' + (mode || "text") + '" autocapitalize="off" autocomplete="off" spellcheck="false">'; }
  function tg(attr, on) { return '<label class="tw-tg"><input type="checkbox" ' + attr + (on ? " checked" : "") + '><i></i></label>'; }
  function fpBtn(id, name, count) { return '<button type="button" class="tw-fpb" data-tlfp="' + id + '"><span>' + e(name) + '</span><i>' + e(count) + '</i></button>'; }

  /* ---------------------------------------------------------------- Run: how this port's model runs */
  var ESS = [
    ["backend", "Where it runs", "GPU, CPU, or both with the layers split by kind.", "sel", [["gpu", "GPU"], ["cpu", "CPU"], ["hybrid", "CPU + GPU"], ["gpu-ffn", "GPU, feed-forward on CPU"], ["gpu-attn", "GPU, attention on CPU"], ["auto", "Auto"]]],
    ["ctx", "Context", "How much of the chat it keeps in view; each doubling doubles that memory.", "num"],
    ["ngl", "GPU layers", "Layers the GPU computes; the rest run on the cores below.", "num"],
    ["cores", "Cores", "The CPU cores it may use, like 6-9; empty means all of them.", "text"],
    ["threads", "Threads", "Workers on those cores; more workers than cores only adds waiting.", "num"]
  ];
  var SPEED = [["ctk", "Chat memory", "sel", [["f16", "f16"], ["q8_0", "q8_0 · half"], ["q4_0", "q4_0 · quarter"]]], ["fa", "Flash attention", "sel", [["auto", "Auto"], ["on", "On"], ["off", "Off"]]], ["b", "Prompt step", "num"], ["ub", "Micro step", "num"]];
  /* every other llama-server option, one group at a time in the fast pick (chat.js ADV_KEYS checks each flag) */
  var ADV = [
    ["mem", "Memory", [["mlock", "Lock in RAM", "sel", [["", "Off"], ["on", "On"]]], ["mmap", "Map the file", "sel", [["", "On"], ["off", "Off · read fully"]]], ["moe", "MoE experts mapped", "sel", [["", "Auto"], ["off", "Off"]]], ["ncmoe", "MoE layers on CPU", "num", "none"],
      ["nkvo", "Chat memory on CPU", "sel", [["", "Off"], ["on", "On"]]], ["cram", "Prompt cache, MiB", "num", "2048"], ["creuse", "Cache reuse, tokens", "num", "off"], ["slots", "Chats kept on disk", "sel", [["", "On"], ["off", "Off"]]], ["slotcap", "Disk for chats, MB", "num", "2048"]]],
    ["samp", "Sampling", [["temp", "Temperature", "num", "model"], ["topk", "Top-k", "num", "model"], ["topp", "Top-p", "num", "model"], ["minp", "Min-p", "num", "model"], ["rep", "Repeat penalty", "num", "1.0"], ["pres", "Presence penalty", "num", "model"],
      ["freq", "Frequency penalty", "num", "0"], ["seed", "Seed", "num", "random"], ["miro", "Mirostat", "sel", [["", "Off"], ["1", "1"], ["2", "2.0"]]], ["typ", "Typical-p", "num", "1.0"], ["xtc", "XTC chance", "num", "0"], ["dry", "DRY repetition", "num", "0"]]],
    ["thr", "Threads", [["tb", "Prompt threads", "num", "as threads"], ["cpumask", "CPU mask", "text", "0xF0"], ["cpustrict", "One core per thread", "sel", [["", "Off"], ["on", "On"]]], ["prio", "Priority", "sel", [["", "Normal"], ["1", "Medium"], ["2", "High"], ["3", "Realtime"]]],
      ["poll", "Idle polling", "num", "50"], ["thttp", "Server threads", "num", "auto"], ["sme", "SME2 threads", "sel", [["", "Auto"], ["off", "Off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]]]],
    ["dev", "Devices", [["dev", "Devices", "text", "auto"], ["nopoff", "Ops stay on their device", "sel", [["", "Off"], ["on", "On"]]], ["ot", "Tensor placement", "text", "exps=CPU"], ["kvu", "One chat memory for all", "sel", [["", "Off"], ["on", "On"]]], ["swafull", "Full sliding window", "sel", [["", "Off"], ["on", "On"]]]]],
    ["rope", "Longer context", [["ropes", "RoPE scaling", "sel", [["", "Model default"], ["none", "None"], ["linear", "Linear"], ["yarn", "YaRN"]]], ["ropefb", "Frequency base", "num", "model"], ["ropefs", "Frequency scale", "num", "model"]]],
    ["spec", "Drafting", [["spec", "Method", "sel", [["", "Auto · MTP, n-gram"], ["mtp", "MTP only"], ["ngram", "N-gram only"], ["draft", "Draft model only"], ["off", "Off"]]], ["dmax", "Words drafted ahead", "num", "3"], ["ngn", "N-gram length", "num", "3"], ["draft", "Draft model file", "text", "auto"]]]
  ];
  function ctrlFor(i, k, type, v, ph, opts, wide) {
    var a = 'data-xmt="' + i + '|' + k + '"';
    if (type === "sel") return sel(a, v == null ? "" : v, opts);
    return inp(a, v, ph, wide, type === "num" ? "decimal" : "text");
  }
  function runPage(p) {
    if (isSearch(p)) return searchPage();
    if (PW() && PW().isSem(p)) {
      var rer = ports().find(function (x) { return x.port === p; }).role === "rerank", up = PW().state(p).k === "up";
      return title(rer ? "Reranker" : "Embedding", rer ? "only reranker settings" : "only embedding settings") + PW().semRows(p)
        + '<div class="tw-foot"><div class="tw-acts"><button type="button" class="tw-b pri" data-pwload="' + p + '">' + (up ? "Reload" : "Load") + '</button><button type="button" class="tw-b" data-pwstop="' + p + '">Stop</button>'
        + '<button type="button" class="tw-b" data-pwpage="' + p + '|test">' + (rer ? "Score a known pair" : "Make one vector") + '</button></div></div>';
    }
    var m = modelOf(p);
    if (!m) return '<div class="tw-empty"><b>No model on port ' + p + '</b><span>Put one on it in Ports: tap its number on a model.</span></div>';
    var i = X.mesh.models.indexOf(m), tu = meshTuneFor(m), raw = m.tune || {};
    var h = title("Essentials", m.name);
    /* what llama-server really runs with: the context it gave, the prompt of the last answer */
    if (m.nctx || m.lastPrompt || X.mesh.loaded === m.id) h += '<div class="tw-stat"><span id="xctxline">Context: ' + (m.nctx ? m.nctx + " tokens (read from llama-server; setting " + tu.ctx + ")" : "not read yet (setting " + tu.ctx + ")") + '</span> · <span id="xpromptline">Last answer: '
      + (m.lastPrompt ? m.lastPrompt.tokens + " prompt tokens" + (m.lastPrompt.exact ? " (from llama-server)" : " (from the reply's token count)") : "no token count yet") + '</span></div>';
    ESS.forEach(function (o) {
      var ph = o[0] === "cores" ? "all" : String(tu[o[0]] == null ? "" : tu[o[0]]);
      h += opt(o[0], o[1], o[2], o[3] === "sel" ? ctrlFor(i, o[0], "sel", tu[o[0]], "", o[4]) : ctrlFor(i, o[0], o[3], raw[o[0]], ph), o[0] + "|" + i);
    });
    h += title("Speed") + '<div class="tw-g2">' + SPEED.map(function (o) { return opt(o[0], o[1], "", o[2] === "sel" ? ctrlFor(i, o[0], "sel", tu[o[0]], "", o[3]) : ctrlFor(i, o[0], o[2], raw[o[0]], "default"), o[0] + "|" + i); }).join("") + '</div>';
    h += title("Answers") + '<div class="tw-g2">' + opt("think", "Thinking", "", tg('data-xmthink="' + i + '"', !!tu.think)) + opt("n", "Reply limit", "", ctrlFor(i, "n", "num", raw.n, "none")) + '</div>'
      + opt("extra", "Extra flags", "", ctrlFor(i, "extra", "text", raw.extra, "e.g. --temp 0.6", null, true), "extra|" + i);
    h += '<div class="tw-foot">' + fpBtn("adv", "All llama-server options", ADV.reduce(function (n, g) { return n + g[2].length; }, 0) + " · 6 groups") + '<p class="tw-note">Saved at once. A running model takes them when it reloads' + (m.dirty || (typeof fixerStale === "function" && fixerStale(m)) ? ': this one runs with older settings.' : '.') + '</p></div>';
    return h;
  }
  function advPanel(p) {
    var m = modelOf(p); if (!m) return "";
    var i = X.mesh.models.indexOf(m), tu = meshTuneFor(m), a = Object.assign({}, tu.adv || {}, m.tune || {}), g = ADV.find(function (x) { return x[0] === L.g; }) || ADV[0];
    var body = '<div class="tw-g2">' + g[2].map(function (o) {
      var v = o[0] === "sme" ? (tu.sme === "auto" ? "" : tu.sme) : a[o[0]];
      return opt(o[0], o[1], "", o[2] === "sel" ? ctrlFor(i, o[0], "sel", v == null ? "" : v, "", o[3]) : ctrlFor(i, o[0], o[2], v, o[3]), o[0] + "|" + i);
    }).join("") + '</div>';
    if (g[0] === "spec") body += '<div class="tw-acts"><button type="button" class="tw-b" data-xmspec="' + i + '">Test speed with and without</button></div>' + (m.specTest ? '<p class="tw-note">' + e(m.specTest.err || (typeof specVerdict === "function" ? specVerdict(m.specTest) : "")) + '</p>' : '')
      + (m.mtp === 0 && /qwen[_-]?3\.?5/i.test(String(m.file || "")) ? '<p class="tw-note">This file has no MTP head. bartowski/Qwen_Qwen3.5-4B-GGUF (made with llama.cpp b9180 or newer) has one; same base model, so the adapters stay valid.</p>' : '');
    if (g[0] === "samp") body += '<p class="tw-note">Empty: Qwen models take their model card\'s values, the others llama-server\'s.</p>';
    return panel("All llama-server options", m.name + " · port " + p, ADV.map(function (x) { return [x[0], x[1]]; }), g[0], body);
  }
  /* the fast pick: a panel over the page with its groups on top, one group on screen */
  function panel(t, sub, groups, on, body) {
    return '<div class="tw-fp" role="dialog" aria-label="' + e(t) + '"><div class="tw-fph"><div><b>' + e(t) + '</b><span>' + e(sub) + '</span></div><button type="button" class="tw-x" data-tlfpx="1" aria-label="Close">×</button></div>'
      + (groups.length ? '<div class="tw-fpg">' + groups.map(function (g) { return '<button type="button" data-tlfpg="' + g[0] + '" class="' + (g[0] === on ? "on" : "") + '">' + e(g[1]) + '</button>'; }).join("") + '</div>' : '')
      + '<div class="tw-fpb2">' + body + '</div></div>';
  }
  function searchPage() {
    var SM = W.MeridianSearchModel, ES = W.MeridianEmbeddingSearch, st = ES ? ES.state() : null;
    return (SM ? '<div class="tw-legacy">' + SM.card() + '</div>' : '')
      + (st ? '<div class="tw-stat' + (st.ready ? "" : " off") + '">Search index: ' + e(st.ready ? st.count + " cards, " + st.dim + " dimensions" : st.reason || "not ready") + '</div>'
        + '<div class="tw-acts"><button type="button" class="tw-b" data-embaction="start">Start</button><button type="button" class="tw-b" data-embaction="build">Build index</button><button type="button" class="tw-b" data-embaction="stop">Stop</button></div>' : '');
  }

  /* ---------------------------------------------------------------- Build: the llama.cpp this port runs */
  var MINE = [["shared", "One program", "Nothing from Termux or another build can slip into this port.", true], ["native", "Every instruction of this CPU", "SME too; Termux's clang 21 crashes on it, so it stays off.", false],
    ["arch", "ARM level", "What the build may assume of the CPU while the one above is off.", false], ["vulkan", "Vulkan", "The GPU backend; GPU layers need it.", false], ["kleidi", "KleidiAI", "Arm's matrix kernels for Q4_0 and Q8_0.", false], ["ref", "Source", "The llama.cpp branch, tag or commit.", false]];
  function bItem(k) { var T = TP(); var f = null; T.cats.forEach(function (c) { c.items.forEach(function (it) { if (it.k === k) f = it; }); }); return f; }
  function bCtrl(it, b, inv) {
    var v = b[it.k];
    if (it.type === "bool") return tg('data-twb="' + it.k + '"' + (inv ? ' data-inv="1"' : ""), inv ? !v : !!v);
    if (it.type === "sel") return sel('data-twv="' + it.k + '"', v, it.o.map(function (o) { return [o[0], o[1].replace(/ \(.*\)$/, "")]; }));
    if (it.type === "multi") return '<div class="tw-chips">' + it.o.map(function (o) { var on = v.indexOf(o) >= 0; return '<button type="button" class="' + (on ? "on" : "") + '" data-twm="' + it.k + '|' + o + '">' + e(o.replace(/^llama-/, "")) + '</button>'; }).join("") + '</div>';
    return inp('data-twv="' + it.k + '"', v, it.def || "", false);
  }
  function buildPage(p) {
    var M = MP(), T = TP(); if (!M || !T) return "";
    var v = M.profile(p), s = (M.st() || {})[p] || {}, b = T.cfg(), pr = T.problems(b);
    var h = title("Port " + p + "'s llama.cpp", M.label(v))
      + '<div class="tw-seg">' + M.PROFILES.map(function (x) { return '<button type="button" class="' + (x[0] === v ? "on" : "") + '" data-pwpre="' + p + '|' + x[0] + '">' + e({ gpu: "GPU", cpu: "CPU", mine: "Mine", package: "Package" }[x[0]]) + '</button>'; }).join("") + '</div>'
      + '<div class="tw-stat' + (s.bstate === "failed" ? " bad" : s.bstate === "building" ? " busy" : "") + '">' + e(M.bline(p, s)) + '</div>'
      + '<div class="tw-acts">' + (v !== "package" ? '<button type="button" class="tw-b pri" data-pwbld="' + p + '|now"' + (s.bstate === "building" || (v === "mine" && pr.length) ? " disabled" : "") + '>Build now</button><button type="button" class="tw-b" data-pwbld="' + p + '|re"' + (s.bstate === "building" || (v === "mine" && pr.length) ? " disabled" : "") + '>Rebuild</button>' : '')
      + '<button type="button" class="tw-b" data-pwpage="' + p + '|build">Live log</button></div>';
    h += title("Mine", "used by ports set to Mine");
    MINE.forEach(function (x) { var it = bItem(x[0]); if (it) h += opt("b." + x[0], x[1], x[2], bCtrl(it, b, x[3])); });
    pr.forEach(function (x) { h += '<p class="tw-note bad">' + e(x) + '</p>'; });
    var n = 0; T.cats.forEach(function (c) { n += c.items.length; });
    h += '<div class="tw-foot">' + fpBtn("cmake", "Every build switch", n + " · " + T.cats.length + " groups") + '</div>';
    return h;
  }
  function cmakePanel() {
    var T = TP(), b = T.cfg(), c = T.cats.find(function (x) { return x.id === L.g; }) || T.cats[0];
    var body = '<div class="tw-g2">' + c.items.map(function (it) { return opt("b." + it.k, it.t.replace(/ \(.*\)$/, ""), "", bCtrl(it, b, it.k === "shared")); }).join("") + '</div>';
    if (c.id === "src") body += '<p class="tw-note">The commands it runs:</p><pre class="tw-pre">' + e(T.script(b)) + '</pre>';
    return panel("Every build switch", "Mine · saved for the next build", T.cats.map(function (x) { return [x.id, x.t.replace(/ and .*| \(.*\)/, "")]; }), c.id, body);
  }

  /* ---------------------------------------------------------------- Drivers: what the backends read at start */
  var ENV = { GGML_VK_PREFER_HOST_MEMORY: ["Shared CPU-GPU memory", "Buffers in memory both can see; often faster on phones."], GGML_VK_DISABLE_F16: ["No half-precision shaders", "Only for a driver that computes them wrong."],
    GGML_VK_DISABLE_COOPMAT: ["No GPU matrix extension", "For a driver whose matrix cores are slow or wrong."], GGML_VK_DISABLE_INTEGER_DOT_PRODUCT: ["No integer dot product", "For a driver that mis-handles it."],
    GGML_VK_DISABLE_GDN_CHUNKED: ["Qwen3.5 linear layers, old path", "The new path needs GPU matrix cores; the old one runs everywhere."], OCL_VENDOR: ["OpenCL from the phone", "Adreno's own OpenCL driver from /vendor."],
    GGML_VK_VISIBLE_DEVICES: ["Vulkan devices", "Which GPUs llama.cpp sees, like 0."], GGML_KLEIDIAI_SME: ["SME2 threads, all ports", "Empty lets llama.cpp decide; 0 is off."] };
  function driversPage(p) {
    var M = MP(), T = TP(); if (!T) return "";
    var s = (M && M.st() || {})[p] || {}, b = T.cfg();
    var h = title("GPU driver of port " + p, s.driver === "radv" ? "RADV" : "Android's")
      + '<div class="tw-seg two"><button type="button" class="' + (s.driver === "radv" ? "" : "on") + '" data-pwbld="' + p + '|system">Android\'s</button><button type="button" class="' + (s.driver === "radv" ? "on" : "") + '" data-pwbld="' + p + '|radv">RADV</button></div>'
      + '<p class="tw-note">RADV runs on this port only, from Download/radv-xclipse.zip; the other ports keep theirs.</p>'
      + opt("drv", "Driver for all ports", "Turnip and the wrapper are for Adreno GPUs.", sel('data-twdrv="1"', b.driver === "radv" ? "system" : b.driver, T.drivers.filter(function (d) { return d[0] !== "radv"; }).map(function (d) { return [d[0], { system: "Android's", turnip: "Turnip", wrapper: "Mesa wrapper" }[d[0]] || d[1]]; })));
    h += title("Read at every start", b.envDirty ? "writing…" : "all ports");
    T.runEnv.forEach(function (x) {
      var w = ENV[x.k] || [x.t, x.d], v = b.env[x.k] || "", bin = String(x.rx) === String(/^[01]$/);
      h += opt("env." + x.k, w[0], w[1], bin ? tg('data-twenv="' + x.k + '"', v === "1") : inp('data-twenv="' + x.k + '"', v, "auto", false, "numeric"), "env." + x.k);
    });
    return h;
  }

  /* ---------------------------------------------------------------- Presets: saved setups */
  function presetsPage(p) {
    var T = TP(); if (!T) return "";
    var m = modelOf(p), list = T.builtin.concat(T.saved());
    var h = title("Save what port " + p + " has now", m ? m.name : "no model: the model part is left out")
      + '<div class="tw-chips">' + [["run", "Model"], ["build", "Build"], ["drivers", "Drivers"], ["guard", "Heat"], ["focus", "Quiet"]].map(function (x) { return '<button type="button" class="' + (L.parts[x[0]] ? "on" : "") + '" data-twpart="' + x[0] + '">' + x[1] + '</button>'; }).join("") + '</div>'
      + '<div class="tw-save">' + inp('id="twpname" maxlength="40"', "", "Name, like MoE cool", true) + '<button type="button" class="tw-b pri" data-twsave="1">Save</button></div>';
    h += title("Presets", T.saved().length + " yours · " + T.builtin.length + " Meridian's");
    h += '<div class="tw-list">' + list.map(function (pr, i) {
      var parts = ["run", "build", "env", "guard", "focus"].filter(function (k) { return pr[k] || (k === "env" && pr.driver); }).map(function (k) { return { run: "model", build: "build", env: "drivers", guard: "heat", focus: "quiet" }[k]; });
      var line = pr.line || (pr.builtin ? "" : "Yours, " + new Date(pr.at).toLocaleDateString() + ": " + parts.join(", ") + ".");
      return '<div class="tw-pr"><div><b>' + e(pr.name) + '</b><span>' + e(line) + '</span></div>'
        + '<button type="button" class="tw-b" data-twload="' + i + '">Load</button>' + (pr.builtin ? '' : '<button type="button" class="tw-x" data-twdel="' + (i - T.builtin.length) + '" aria-label="Delete ' + e(pr.name) + '">×</button>') + '</div>';
    }).join("") + '</div>';
    h += '<div class="tw-foot">' + fpBtn("share", "Export and import", "as text") + (L.presMsg ? '<p class="tw-note">' + e(L.presMsg) + '</p>' : '') + '</div>';
    return h;
  }
  function sharePanel() {
    var T = TP(), last = T.saved().length ? JSON.stringify(T.saved()[T.saved().length - 1], null, 1) : "";
    return panel("Export and import", "a preset as text", [], "", '<textarea class="tw-ta" id="twjson" rows="9" spellcheck="false" placeholder="Paste a preset here">' + e(last) + '</textarea>'
      + '<div class="tw-acts"><button type="button" class="tw-b" data-twcopy="1">Copy the newest</button><button type="button" class="tw-b pri" data-twimport="1">Import</button></div>');
  }

  /* ---------------------------------------------------------------- the page */
  function page() {
    var p = port(), m = isSearch(p) ? null : modelOf(p), sg = seg(), st = PW() ? PW().state(p) : { t: "" };
    var head = '<div class="tw-ph"><div class="tw-who"><b>' + e(isSearch(p) ? "Search model" : m ? m.name : PW() && PW().isSem(p) ? "No file yet" : "No model") + '</b><span>port ' + p + ' · ' + e(st.t) + '</span></div>'
      + '<div class="tw-pick" role="radiogroup" aria-label="Port">' + ports().map(function (x) { return '<button type="button" role="radio" aria-checked="' + (x.port === p) + '" class="' + (x.port === p ? "on" : "") + '" data-tlport="' + x.port + '">' + x.port + '</button>'; }).join("") + '</div></div>'
      + '<div class="tw-tabs">' + [["run", "Run"], ["build", "Build"], ["drivers", "Drivers"], ["presets", "Presets"]].map(function (x) { return '<button type="button" class="' + (x[0] === sg ? "on" : "") + '" data-tlseg="' + x[0] + '">' + x[1] + '</button>'; }).join("") + '</div>';
    var body = sg === "build" ? buildPage(p) : sg === "drivers" ? driversPage(p) : sg === "presets" ? presetsPage(p) : runPage(p);
    var fp = L.fp === "adv" ? advPanel(p) : L.fp === "cmake" ? cmakePanel() : L.fp === "share" ? sharePanel() : "";
    return '<div class="tw-page tw-llama">' + head + '<div class="tw-body">' + body + '</div>' + fp + '</div>';
  }
  function repaint() { paint(); }
  function wire() {
    if (W.MeridianSearchModel && isSearch(port()) && seg() === "run") MeridianSearchModel.wire(repaint);
    if (!L.read && MP() && typeof termuxFree === "function" && termuxFree()) { L.read = true; termuxRun(MP().statusScript(), 20).then(function (r) { MP().take(r.out); if (xsheet === "phone") paint(); }); }
  }
  /* the backends' switches are written to ~/.meridian/env a moment after the last change (one Termux job) */
  function envSoon() {
    clearTimeout(L.envT);
    L.envT = setTimeout(function () {
      var T = TP(), b = T.cfg(); if (typeof termuxFree === "function" && !termuxFree()) { envSoon(); return; }
      try { if (W.MeridianWatch) MeridianWatch.quiet(); } catch (x) { }
      termuxRun(T.envScript(b), 120).then(function () { b.envDirty = false; saveX(); if (xsheet === "phone" && seg() === "drivers") paint(); });
    }, 1500);
  }
  function on(ev, sel2, fn) { D.addEventListener(ev, function (x) { var t = x.target && x.target.closest && x.target.closest(sel2); if (t && t.closest(".tw-page,.tw-fp")) fn(t, x); }, true); }
  on("click", "[data-tlport]", function (t) { X.llamaPort = Number(t.getAttribute("data-tlport")); var m = modelOf(X.llamaPort); if (m && W.PhonePage) PhonePage.llamaFor(m.id); L.fp = ""; saveX(); paint(); });
  on("click", "[data-tlseg]", function (t) { X.llamaSeg = t.getAttribute("data-tlseg"); L.fp = ""; saveX(); paint(); });
  on("click", "[data-tlfp]", function (t) { L.fp = t.getAttribute("data-tlfp"); L.g = ""; paint(); });
  on("click", "[data-tlfpg]", function (t) { L.g = t.getAttribute("data-tlfpg"); paint(); });
  on("click", "[data-tlfpx]", function () { L.fp = ""; paint(); });
  /* a model setting: chat.js saves it (data-xmt, data-xmthink); the row says so */
  on("change", "[data-xmt],[data-xmthink]", function (t) { var o = t.closest(".tw-opt"); if (o) setTimeout(function () { flash(o.getAttribute("data-twk")); }, 0); });
  on("change", "[data-twb]", function (t) { var b = TP().cfg(), k = t.getAttribute("data-twb"); b[k] = t.hasAttribute("data-inv") ? !t.checked : t.checked; saveX(); L.flash = { k: "b." + k, at: Date.now() }; paint(); });
  on("change", "[data-twv]", function (t) { var b = TP().cfg(), k = t.getAttribute("data-twv"); b[k] = String(t.value || "").trim(); saveX(); L.flash = { k: "b." + k, at: Date.now() }; paint(); });
  on("click", "[data-twm]", function (t) { var a = t.getAttribute("data-twm").split("|"), b = TP().cfg(), l = b[a[0]], i = l.indexOf(a[1]); if (i >= 0) l.splice(i, 1); else l.push(a[1]); saveX(); L.flash = { k: "b." + a[0], at: Date.now() }; paint(); });
  on("change", "[data-twdrv]", function (t) { var b = TP().cfg(); b.driver = t.value; b.envDirty = true; saveX(); L.flash = { k: "drv", at: Date.now() }; envSoon(); paint(); });
  on("change", "[data-twenv]", function (t) {
    var T = TP(), b = T.cfg(), k = t.getAttribute("data-twenv"), x = T.runEnv.find(function (y) { return y.k === k; });
    var v = t.type === "checkbox" ? (t.checked ? "1" : "") : String(t.value || "").trim();
    if (v && x && !x.rx.test(v)) { toast("Not a value " + k + " takes"); t.value = b.env[k] || ""; return; }
    if (v) b.env[k] = v; else delete b.env[k];
    b.envDirty = true; saveX(); flash("env." + k); envSoon();
  });
  on("click", "[data-twflag]", function (t) { toast(t.getAttribute("data-twflag")); });
  on("click", "[data-twpart]", function (t) { var k = t.getAttribute("data-twpart"); L.parts[k] = !L.parts[k]; paint(); });
  on("click", "[data-twsave]", function () {
    var T = TP(), nm = ((D.getElementById("twpname") || {}).value || "").trim(); if (!nm) { toast("Give the preset a name"); return; }
    if (!Object.keys(L.parts).some(function (k) { return L.parts[k]; })) { toast("Choose what to save"); return; }
    var pr = T.capture(modelOf(port()), L.parts); pr.name = nm.slice(0, 40);
    var l = T.saved(), at = l.findIndex(function (x) { return x.name === pr.name; }); if (at >= 0) l[at] = pr; else l.push(pr);
    saveX(); L.presMsg = "Saved \"" + pr.name + "\"."; paint();
  });
  on("click", "[data-twload]", function (t) {
    var T = TP(), pr = T.builtin.concat(T.saved())[Number(t.getAttribute("data-twload"))]; if (!pr) return;
    var did = T.apply(pr, modelOf(port())); L.presMsg = "\"" + pr.name + "\" loaded on port " + port() + ": " + (did.join(", ") || "nothing to change") + "." + (pr.env || pr.driver ? " The drivers are written now." : "");
    if (pr.env || pr.driver) envSoon(); saveX(); paint();
  });
  on("click", "[data-twdel]", function (t) { var T = TP(), i = Number(t.getAttribute("data-twdel")), pr = T.saved()[i]; if (!pr) return; mfConfirm("Delete the preset \"" + pr.name + "\"?", { ok: "Delete", danger: true }).then(function (ok) { if (!ok) return; T.saved().splice(i, 1); saveX(); L.presMsg = "Deleted."; paint(); }); });
  on("click", "[data-twcopy]", function () { var t = D.getElementById("twjson"); try { navigator.clipboard.writeText(t.value); } catch (x) { } toast("Copied"); });
  on("click", "[data-twimport]", function () { var T = TP(), o = null; try { o = JSON.parse(D.getElementById("twjson").value); } catch (x) { o = null; } var pr = T.clean(o); if (!pr) { toast("That is not a preset"); return; } T.saved().push(pr); saveX(); L.presMsg = "Imported \"" + pr.name + "\". Load it to use it."; L.fp = ""; paint(); });

  W.MeridianLlama = { page: page, wire: wire, port: port, ESS: ESS, ADV: ADV, open: function (p, s) { if (p) X.llamaPort = Number(p); if (s) X.llamaSeg = s; L.fp = ""; }, fastPick: function (id, g) { L.fp = id || ""; L.g = g || ""; } };
})(window);
