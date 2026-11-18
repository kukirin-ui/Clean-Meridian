/* Meridian AutoFeed: the generator feeds Diagnose on its own, and every fix the Sandbox proves becomes a card.
   One cycle:  MeridianGen.make -> MeridianRepair.repair (fix templates, each candidate verified in the Sandbox)
               -> only if no template passed within its budget: MeridianDiag.fixCase (the model) -> MeridianSandbox.verify
               pass -> MeridianSandbox.keep (proven/<id>/) + MeridianLibrary.put(card, source "generator"), no questions
               fail -> recorded (counters and the recent-failures list)
               then wait intervalS and start the next case.
   Templates go first because they need no model: a small local model rarely writes a usable EDIT block, and a template
   pass is proven exactly like a model's (same verify). The card says which one made it: tools.repair = "template:<pattern>"
   or "model:<model>".
   Up to two cycles run side by side (the Sandbox's own limit of 2 sessions; 1 without Meridian Core, the Sandbox queues the
   rest). A card is written only for a fix verify() passed: stdout byte-for-byte the clean program's, exit 0.
   API (window.MeridianAutoFeed): start({ langs, size, files, faults, intervalS, cycles }), stop(), status(), on(event, fn)
   2.6.30: runOwn({ lang, code, expect }, onStep) and stopOwn(): your own code through the same path (see "your own code" below).
   Events: "case" (a new case), "try" (one template candidate was run), "fix" (the fix to verify: by template or Diagnose),
   "verdict" (pass or fail, with by: "template"|"model"), "error" (a step could not run), "idle" (the loop ended). Each listener gets one object; the same objects go out as the DOM event "meridian-autofeed".
   Counters (cases, fixed, byTemplate, byModel = byModelReader + byModelPlain, failed, errors, by language) and the last
   failures (with the reader model's summary when Diagnose used one) are kept in localStorage. */
(function (W) {
  "use strict";

  var STORE = "md-autofeed-v1", FAIL_MAX = 30, WORKERS = 3, WIDE = 12;
  var SIZES = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000];   /* MeridianGen's sizes: below 100 lines it writes one-file snippets */
  var listeners = {}, run = null;

  /* ---------- counters ---------- */
  function load() {
    var s = null; try { s = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object") s = {};
    s.cases = s.cases || 0; s.fixed = s.fixed || 0; s.failed = s.failed || 0; s.errors = s.errors || 0;
    s.byTemplate = s.byTemplate || 0; s.byModel = s.byModel || 0;
    s.byFixer = s.byFixer || 0; s.byHelper = s.byHelper || 0; s.byJudge = s.byJudge || 0;   /* byModel split by ladder step */
    s.byLang = s.byLang || {}; s.failures = Array.isArray(s.failures) ? s.failures : [];
    return s;
  }
  function save(s) { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { } }
  function bump(field, lang, extra) {
    var s = load(); s[field]++;
    var b = s.byLang[lang] = s.byLang[lang] || { cases: 0, fixed: 0, failed: 0, errors: 0 }; b[field] = (b[field] || 0) + 1;
    if (field === "fixed" && extra && extra.by) {
      var k = extra.by === "template" ? "byTemplate" : "byModel"; s[k]++; b[k] = (b[k] || 0) + 1;
      if (k === "byModel") { var k2 = extra.by === "helper" ? "byHelper" : extra.by === "judge" ? "byJudge" : "byFixer"; s[k2]++; b[k2] = (b[k2] || 0) + 1; }
      extra = null;
    }
    if (extra) { s.failures.unshift(extra); s.failures = s.failures.slice(0, FAIL_MAX); }
    save(s);
  }

  /* ---------- events ---------- */
  function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); return function () { listeners[ev] = (listeners[ev] || []).filter(function (f) { return f !== fn; }); }; }
  function emit(ev, data) {
    data = Object.assign({ event: ev, at: Date.now() }, data || {});
    /* 2.6.30: the steps of your own code go to its own listener, not to the generator's counters and live view */
    if (/^own-/.test(String(data.id || ""))) { if (ownFn) try { ownFn(data); } catch (e) { } return; }
    (listeners[ev] || []).slice().forEach(function (fn) { try { fn(data); } catch (e) { } });
    try { if (W.document && W.CustomEvent) W.document.dispatchEvent(new W.CustomEvent("meridian-autofeed", { detail: data })); } catch (e) { }
  }

  /* ---------- the card ---------- */
  /* The changed region of the first file that changed: common lines cut from both ends. */
  /* 2.6.27: a skill id with its title from the skill tree (skill-trees.js), and how many proven fixes each skill holds */
  function skillName(id) {
    try { var T = typeof SKILL_TREES !== "undefined" ? SKILL_TREES : W.SKILL_TREES; for (var k in T) { var hit = (T[k].skills || []).filter(function (x) { return x.id === id; })[0]; if (hit) return id + " " + hit.title; } } catch (e) { }
    return id;
  }
  var XP_KEY = "meridian-skill-xp";
  function skillXp() { try { return JSON.parse(localStorage.getItem(XP_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function addXp(ids) { var x = skillXp(); (ids || []).forEach(function (id) { x[id] = (x[id] || 0) + 1; }); try { localStorage.setItem(XP_KEY, JSON.stringify(x)); } catch (e) { } }
  function region(c, fixed) {
    var byPath = {}; (fixed || []).forEach(function (f) { byPath[f.path] = String(f.text); });
    for (var i = 0; i < (c.files || []).length; i++) {
      var f = c.files[i], a = String(f.broken || "").split("\n"), b = String(byPath.hasOwnProperty(f.path) ? byPath[f.path] : f.broken || "").split("\n");
      var s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++;
      if (s === a.length && s === b.length) continue;
      var ea = a.length - 1, eb = b.length - 1; while (ea >= s && eb >= s && a[ea] === b[eb]) { ea--; eb--; }
      return { file: f.path, line: s + 1, lines: [s + 1, Math.max(s + 1, ea + 1)], wrong: a.slice(s, ea + 1).slice(0, 200).join("\n"), fixed: b.slice(s, eb + 1).slice(0, 200).join("\n") };
    }
    return null;
  }
  /* error signature: the key line with what changes from case to case taken out (numbers, paths, quoted names) */
  function signature(c) {
    var t = String((c.error && c.error.text) || ""), key = "";
    try { key = W.MeridianDiag && W.MeridianDiag.readError ? W.MeridianDiag.readError(t).keyLine : ""; } catch (e) { key = ""; }
    if (!key) key = t.split("\n").filter(function (l) { return l.trim(); }).pop() || "";
    return (c.lang + ": " + key).replace(/(?:\/[\w.-]+)+\/([\w.-]+)/g, "$1").replace(/(["'`‘])[^"'`’\n]{1,80}(["'`’])/g, "$1…$2").replace(/\b0x[0-9a-f]+\b/gi, "0x…").replace(/\d+/g, "N").replace(/\s+/g, " ").trim().slice(0, 300);
  }
  function hash(text) {
    var s = String(text);
    try {
      if (W.crypto && W.crypto.subtle && W.TextEncoder) return W.crypto.subtle.digest("SHA-256", new W.TextEncoder().encode(s)).then(function (buf) {
        return "sha256:" + Array.prototype.map.call(new Uint8Array(buf), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      });
    } catch (e) { }
    var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }   /* no WebCrypto: FNV-1a */
    return Promise.resolve("fnv1a:" + ("0000000" + h.toString(16)).slice(-8));
  }
  function toolsFor(lang, versions) {
    var names = { python: ["python3", "python"], c: ["clang", "gcc", "cc"], cpp: ["clang++", "g++", "c++"], javascript: ["node"], typescript: ["tsc", "tsx", "node"],
                  bash: ["bash"], go: ["go"], rust: ["rustc"], lua: ["lua5.4", "lua", "lua5.3", "luajit"], ruby: ["ruby"] }[lang] || [], out = {};
    names.some(function (n) { if (versions[n]) { out[n] = versions[n]; return true; } return false; });
    return out;
  }
  /* the router cards the fix was made with, as "card:<id>": version (Core keeps tools, not unknown fields), so a card
     change can be traced to the fixes that relied on it */
  function withCards(tools, cards) {
    var R = W.MeridianRouter, more = R && typeof R.toolsOf === "function" ? R.toolsOf(cards) : {};
    Object.keys(more).forEach(function (k) { if (Object.keys(tools).length < 32) tools[k] = more[k]; });
    return tools;
  }
  function makeCard(c, fixed, versions, via) {
    var r = region(c, fixed); if (!r) return Promise.resolve(null);
    var test = (c.run && c.run.cmd) || "";
    return hash(test + "\n" + String(c.expect || "")).then(function (h) {
      var M = W.MeridianRepair, sk = M && M.skillsFor ? M.skillsFor(c.lang, M.errClass(c.error), via) : [];
      return { kind: "fix", tier: "proven", lang: c.lang, skills: sk, error: { signature: signature(c), text: String((c.error && c.error.text) || "").slice(0, 2000) },
               wrong: r.wrong, fixed: r.fixed, file: r.file, line: r.line, lines: r.lines, test: { cmd: test, hash: h },
               tools: Object.assign(withCards(toolsFor(c.lang, versions || {}), c.cards), via ? { repair: via } : {}), source: "generator", app: "parallel", at: new Date().toISOString(),
               /* ICM (Core keeps it on every card, and writes it itself when an app leaves it out) */
               icm: { intent: "Fix a " + c.lang + " program that fails with: " + signature(c), skills: sk.map(skillName).join(", "),
                      context: c.lang + ", " + (c.size || "?") + " lines in " + ((c.files || []).length || 1) + " file(s); the fault at " + r.file + ":" + r.line + "; tested by: " + test,
                      method: (via || "fix") + (c.steps ? " (" + c.steps + ")" : "") + "; rewrite " + r.file + " lines " + r.lines[0] + "-" + r.lines[1] + "; proven when the test passes in the Sandbox" } };
    });
  }

  /* ---------- one cycle ---------- */
  function sleep(ms, r) { return new Promise(function (res) { var t = setTimeout(res, ms); r.wake.push(function () { clearTimeout(t); res(); }); }); }
  function pickSize(o, n) { return Array.isArray(o.size) ? o.size[(n - 1) % o.size.length] : o.size; }
  /* 2.6.20: no repeats. A case's shape (language, fault kinds, the broken program with its numbers masked) is remembered
     across runs; a case seen before is made again with another seed, and after 4 repeats at one size the next size up is
     used, at most 3 sizes above the chosen one. Small sizes hold only a few programs, so the feed grows out of them by
     itself instead of feeding the same 'never closed' bracket again. */
  var SEEN_KEY = "meridian-gen-seen", SEEN_MAX = 3000, seen = null;
  function seenSet() {
    if (seen) return seen;
    try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); } catch (e) { seen = []; }
    if (!Array.isArray(seen)) seen = [];
    return seen;
  }
  function shapeOf(c) {
    var t = c.lang + "|" + (c.faults || []).map(function (f) { return f.kind; }).sort().join(",") + "|"
      + (c.files || []).map(function (f) { return String(f.broken || "").replace(/\d+(\.\d+)?/g, "#").replace(/\s+/g, " "); }).join("\u0000");
    var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }   /* FNV-1a */
    return h.toString(36);
  }
  function remember(k) {
    var s = seenSet(); s.push(k); if (s.length > SEEN_MAX) s.splice(0, s.length - SEEN_MAX);
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(s)); } catch (e) { }
  }
  function makeFresh(r, n, lang, size) {
    var o = r.opts, start = SIZES.indexOf(size), at = start, dupes = 0, k = 0;
    var once = function () {
      var seed = (Date.now() + n * 7919 + k++ * 104729) % 2147483647, sz = SIZES[at];
      return W.MeridianGen.make({ lang: lang, size: sz, files: o.files, faults: o.faults, seed: seed }).then(function (cs) {
        if (!cs || !cs.id) throw new Error("The generator returned no case.");
        var key = shapeOf(cs);
        if (seenSet().indexOf(key) < 0 || !r.on) { remember(key); if (at !== start) cs.grown = SIZES[start]; return cs; }
        if (++dupes >= 4 && at < SIZES.length - 1 && at - start < 3) { at++; dupes = 0; }
        else if (dupes >= 4) { remember(key); return cs; }   /* nothing new left even 3 sizes up: take it */
        return once();
      });
    };
    return once();
  }
  function cycle(r, n) {
    var o = r.opts, live = o.langs.filter(function (l) { return !r.skip || !r.skip[l]; }), size = pickSize(o, n), c = null, fix = null, stage = "make", tTries = 0;
    var lang = (live.length ? live : o.langs)[(n - 1) % (live.length || o.langs.length)];
    return makeFresh(r, n, lang, size)
      .then(function (cs) {
        c = cs; bump("cases", lang); emit("case", { n: n, id: c.id, lang: c.lang, size: c.size, grownFrom: c.grown || 0, faults: (c.faults || []).length, error: c.error });
        if (!r.on) throw { stopped: true };
        stage = "repair"; return templates(r, n, c);
      })
      .then(function (t) {
        tTries = t.tries; var part = t.best; t = t.fix;
        if (t) { fix = t; emit("fix", { n: n, id: c.id, changed: true, note: t.note, by: "template", pattern: t.pattern, tries: t.tries }); return t.verdict; }
        if (!r.on) throw { stopped: true };
        /* the templates got part of the way: the models get that program and its error, not the original */
        var mc = c;
        if (part && part.files && part.error) {
          var byPath = {}; part.files.forEach(function (f) { byPath[f.path] = f.text; });
          mc = Object.assign({}, c, { error: part.error, files: c.files.map(function (f) { return Object.assign({}, f, { broken: byPath.hasOwnProperty(f.path) ? byPath[f.path] : f.broken }); }) });
          emit("try", { id: c.id, stage: "part", note: "Templates fixed part of it (" + part.chain.join(" + ") + "): the models get the rest" });
        }
        stage = "fix"; return withModels(r, c, function () { return modelFix(r, n, mc); }).then(function (m) { fix = m.fix; if (fix && part && part.chain) fix.steps = "templates: " + part.chain.join("+") + " · " + (fix.steps || ""); return m.v; });
      })
      .then(function (v) {
        if (v.error) { var e = new Error(v.error); e.stage = "verify"; throw e; }   /* the Sandbox did not run: not a verdict on the fix */
        var verdict = { n: n, id: c.id, lang: c.lang, size: c.size, pass: !!v.pass, diff: v.diff || "", ms: v.ms, by: fix && fix.by || "model" };
        if (!v.pass) { bump("failed", c.lang, { id: c.id, lang: c.lang, size: c.size, diff: v.diff || "", note: fix && fix.note || "", model: fix && fix.model || "", templateRuns: tTries,
                                                 steps: fix && fix.steps || "", at: new Date().toISOString() }); emit("verdict", verdict); return; }
        bump("fixed", c.lang, { by: verdict.by });
        if (fix.pattern) verdict.pattern = fix.pattern;
        /* a pass is announced once, after it is kept and stored, with where it went (kept, card id, merged) */
        stage = "keep";
        return Promise.all([W.MeridianSandbox.keep(c, fix.files), W.MeridianSandbox.tools()]).then(function (res) {
          verdict.kept = !!res[0].ok;
          if (!res[0].ok) emit("error", { n: n, id: c.id, stage: "keep", message: res[0].error || "Not kept in proven/." });
          if (!W.MeridianLibrary || typeof W.MeridianLibrary.put !== "function") { emit("error", { n: n, id: c.id, stage: "library", message: "MeridianLibrary is not loaded; the proven fix is kept in proven/ only." }); emit("verdict", verdict); return; }
          stage = "library";
          var via = fix.by === "template" ? "template:" + fix.pattern : "model:" + (fix.model || "unknown"); c.steps = fix.steps || "";
          return makeCard(c, fix.files, res[1], via).then(function (card) {
            if (!card) { emit("verdict", verdict); return; }
            card.case = c.id; addXp(card.skills);
            return W.MeridianLibrary.put(card).then(function (p) { verdict.card = p && p.id; verdict.merged = !!(p && p.merged); verdict.stored = !!(p && p.ok); emit("verdict", verdict); },
              function (e) { emit("verdict", verdict); throw e; });
          });
        });
      })
      .catch(function (e) {
        if (e && e.stopped) return;
        /* 2.6.22: a language without its tools (TypeScript without tsc) is left out for the rest of the run, not retried */
        if (stage === "make" && /needs tsc|not installed|tools are not/i.test(String(e && e.message || e))) {
          r.skip = r.skip || {}; r.skip[lang] = 1;
          emit("error", { n: n, stage: "make", message: lang + " is left out of this run: " + String(e && e.message || e) });
          return;
        }
        bump("errors", lang);
        emit("error", { n: n, id: c && c.id, stage: (e && e.stage) || stage, message: String(e && e.message || e) });
      });
  }
  /* The model's turn (Agentless: several candidates, each validated; then self-debug): up to 3 candidates from
     MeridianDiag.fixCandidates, each verified in the Sandbox until one passes; if none does, one more attempt that is shown
     the best failed attempt and the error it produced. Resolves { fix, v } with v the verdict of the last verify. */
  /* ---------- the debugger's view (2.6.13) ----------
     D(f): the failed attempt runs once under the real debugger of Parallel's Debugger (meridian-debug.js: pdb, node
     inspect, lldb or gdb) to the line that matters, and the call stack and local variables there come back as text for
     the next step. The line: where the error points in the main file, else the first line the attempt changed, else the
     last line. Bash has no debugger: it gets bash -x (each command with its real values). One job; any problem means no
     view, never a failed case. The files go to ~/meridian-sandbox/dbg/<id>, removed when the job ends. */
  var HOME = "/data/data/com.termux/files/home", dbgTools = {};
  function b64(t) { return btoa(unescape(encodeURIComponent(String(t)))); }
  function mainOf(c) {
    var cmd = String((c.run && c.run.cmd) || ""), m = cmd.match(/(?:python3?|node)\s+(\S+\.(?:py|m?js|cjs))/), fs = c.files || [];
    if (m) return m[1];
    var src = fs.filter(function (f) { return /\.(c|cc|cpp|cxx)$/.test(f.path); });
    return src.length === 1 ? src[0].path : "";
  }
  function textsFor(c, files) { return (c.files || []).map(function (f) { var g = (files || []).filter(function (x) { return x.path === f.path; })[0]; return { path: f.path, text: g ? String(g.text) : String(f.broken || "") }; }); }
  function lineFor(c, all, main, errText) {
    var D = W.MeridianDiag, L = (all.filter(function (f) { return f.path === main; })[0] || { text: "" }).text.split("\n");
    try { var at = D && D.fix && D.fix.locate ? D.fix.locate(errText, all).filter(function (x) { return x.file === main; })[0] : null; if (at && at.line >= 1 && at.line <= L.length) return at.line; } catch (e) { }
    var b = String((c.files || []).filter(function (f) { return f.path === main; }).map(function (f) { return f.broken; })[0] || "").split("\n"), k = 0;
    while (k < L.length && k < b.length && L[k] === b[k]) k++;
    if (k < L.length && k !== b.length) return k + 1;
    for (var i = L.length; i >= 1; i--) if (L[i - 1].trim()) return i;
    return 1;
  }
  function toolFor(lang) {
    var MD = W.MeridianDebug, SB = W.MeridianSandbox, t = MD && MD.toolsFor(lang);
    if (!t) return Promise.resolve(null);
    if (t.debuggers.length === 1 && !t.needs.length) return Promise.resolve(t.debuggers[0]);
    if (dbgTools[lang] !== undefined) return Promise.resolve(dbgTools[lang]);
    return SB.job(MD.probeScript(lang), 30000).then(function (r) { var p = MD.parseProbe(lang, r.out); dbgTools[lang] = p.ok ? p.tool : null; return dbgTools[lang]; }, function () { return null; });
  }
  function viewText(s, line) {
    var v = s.view, cut = function (x) { x = String(x); return x.length > 90 ? x.slice(0, 87) + "..." : x; };
    var stack = (v.stack || []).filter(function (f) { return !f.lib; }).slice(0, 6).map(function (f) { return f.func + (f.file ? " (" + String(f.file).replace(/^.*\//, "") + (f.line ? ":" + f.line : "") + ")" : ""); });
    var vars = (v.locals || []).slice(0, 30).map(function (l) { return l.name + " = " + cut(l.value); });
    if (!stack.length && !vars.length) {
      var out = String(v.output || "").trim().split("\n").slice(-6).join("\n");
      return v.status === "finished" ? "The debugger did not stop at line " + line + " of " + s.base + "; the program ran to its end." + (out ? " It printed:\n" + out : "") : "";
    }
    return MDTOOL[s.tool] + " stopped at " + s.base + ":" + (v.line || line) + (v.func ? " in " + v.func + "()" : "") + ", before that line ran.\n" +
      (vars.length ? "Variables there: " + vars.join(", ") : "No local variables there.") + (stack.length ? "\nCall stack (innermost first): " + stack.join(" < ") : "");
  }
  var MDTOOL = { pdb: "pdb", node: "node inspect", lldb: "lldb", gdb: "gdb" };
  function debugView(c, files, errText) {
    var MD = W.MeridianDebug, SB = W.MeridianSandbox, all = textsFor(c, files);
    if (!SB || typeof SB.job !== "function") return Promise.resolve("");
    var id = ("v" + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6)).slice(0, 10), dir = HOME + "/meridian-sandbox/dbg/" + id;
    var put = all.map(function (f) { return 'mkdir -p "$(dirname "' + f.path + '")" && printf %s \'' + b64(f.text) + '\' | base64 -d > "' + f.path + '"'; }).join("\n");
    var head = 'DBGD="' + dir + '"; trap \'rm -rf "$DBGD"\' EXIT; mkdir -p "$DBGD" && cd "$DBGD" || exit 3\n' + put + "\n";
    if (c.lang === "bash") {
      var m = String((c.run && c.run.cmd) || "").match(/^(?:ba)?sh\s+(\S+)(.*)$/); if (!m) return Promise.resolve("");
      return SB.job(head + "PS4='+${LINENO}: ' timeout 30 bash -x " + m[1] + m[2] + " 2>&1 >/dev/null | tail -n 60", 60000).then(function (r) {
        var t = String(r.out || "").split("\n").filter(function (l) { return /^\++(\d+: | )/.test(l); }).slice(-40);
        return t.length ? "bash -x, each command with its real values (the last " + t.length + "):\n" + t.join("\n") : "";
      }, function () { return ""; });
    }
    var main = mainOf(c); if (!MD || !main) return Promise.resolve("");
    var lang = c.lang === "cpp" || c.lang === "c" || c.lang === "javascript" || c.lang === "python" ? c.lang : MD.langOf(main);
    return toolFor(lang).then(function (tool) {
      if (!tool) return "";
      var src = (all.filter(function (f) { return f.path === main; })[0] || { text: "" }).text, line = lineFor(c, all, main, errText);
      var s = MD.createSession({ id: id, file: dir + "/" + main, lang: lang, source: src, tool: tool });
      if (!s || s.error) return "";
      var a = MD.snapshotScript(s, line, { secs: 40 }); if (!a || a.error) return "";
      return SB.job(head + a.script, 120000).then(function (r) {
        try { MD.readAnswer(s, r.out); MD.readSession(s, r.out); } catch (e) { return ""; }
        return viewText(s, line);
      }, function () { return ""; });
    }).catch(function () { return ""; });
  }

  /* ---------- the fix ladder (2.6.13) ----------
       f_k = F(x, e), k = 1..3          the fixer's candidates          V(f_k) = 1  -> fixed by the fixer
       h   = H(x, e, f*, D(f*))         the helper sees it anew          V(h) = 1    -> fixed by the helper
       j   = J(x, e, f*, h, D(f*), D(h)) the judge weighs both           V(j) = 1    -> fixed by the judge, else failed
     x the program, e its error, V the Sandbox verdict, f* the fixer's last failed attempt, D the debugger's view of it.
     No helper picked: the fixer itself looks again with D(f*) (the old self-debug). No judge picked: the ladder ends at
     the helper. Resolves { fix, v } with v the verdict of the last verify; fix.steps says what each step did. */
  /* 2.6.21: one case at a time with the models. Templates run in up to 3 workers, but each llama-server answers one
     request at a time: three cases with three candidates each queued nine requests on model 1 and every one ran out of
     time while it waited. Now the next case waits its turn here, and its deadline starts when its own request starts. */
  var modelQ = Promise.resolve();
  function withModels(r, c, fn) {
    var turn = modelQ.then(function () {
      if (!r.on) throw { stopped: true };
      return fn();
    });
    modelQ = turn.then(function () { }, function () { });
    emit("try", { id: c.id, stage: "wait", note: "Templates did not fix it: waiting for the models (another case is with them)" });
    return turn;
  }
  function modelFix(r, n, c) {
    var D = W.MeridianDiag, hist = [], steps = [], last = null;
    var R = D.fix && D.fix.roles ? D.fix.roles() : { helper: false, judge: false };
    var tryOne = function (fx, by) {
      fx.by = by; if (fx.cards && fx.cards.length) c.cards = fx.cards;   /* cards go into proven/<id>/case.json for MeridianRouter.recheck */
      emit("fix", { n: n, id: c.id, changed: !!fx.changed, note: fx.note, slice: fx.slice, model: fx.model, by: by });
      if (!fx.changed) return Promise.resolve({ pass: false, diff: "No fix: " + (fx.note || "Diagnose changed nothing."), skipped: true });
      if (!r.on) return Promise.reject({ stopped: true });
      return W.MeridianSandbox.verify(c, fx.files).then(function (v) {
        if (!v.error && !v.pass) { last = { by: by, files: fx.files, error: v.diff || v.err || "" }; hist.push(last); }
        return v;
      });
    };
    var why = function (fx, v) {   /* 2.6.22: why a step failed, so the counters can be read */
      if (v.pass) return "";
      if (v.error) return " (Sandbox error)";
      if (v.skipped) return /in time|timeout/i.test(String(fx.note || "")) ? " (no answer in time)" : " (no change)";
      if (v.timedOut) return " (program too slow)";
      if (v.phase === "build") return " (does not build)";
      if (v.exit !== 0 && String(v.err || "").trim()) { var l = String(v.err).trim().split("\n").pop().trim(); return " (crashes: " + (l.length > 70 ? l.slice(0, 67) + "..." : l) + ")"; }
      return " (wrong output)";
    };
    var done = function (fx, v, word, tries) { steps.push((({ fixer: "1", "fixer again": "1 again", helper: "2", judge: "3" })[word] || word) + (tries > 1 ? " ×" + tries : "") + (v.pass ? " ✓" : " ✗" + why(fx, v))); fx.steps = steps.join(" · "); return { fix: fx, v: v }; };
    var step = function (by, prev) {
      if (!r.on) return Promise.reject({ stopped: true });
      if (!last) return Promise.resolve(prev);   /* nothing ran that a next step could learn from */
      var errText = last.error;
      emit("try", { id: c.id, stage: by, note: "The debugger runs the failed attempt, then " + ({ fixer: "1 looks again", helper: "2 tries", judge: "3 tries" })[by] });
      return debugView(c, last.files, errText).then(function (view) {
        emit("trace", { n: n, id: c.id, lines: view ? view.split("\n").length : 0, stage: by });
        var ask = by === "fixer" ? D.fixCase(c, { feedback: { files: last.files, error: errText }, debug: view })
                                 : D.fixRole(c, by, { history: hist.slice(-3), debug: view });
        return ask.then(function (fx) {
          if (view) fx.note = (fx.note || "") + " The debugger's view went with it.";
          return tryOne(fx, by).then(function (v) { return done(fx, v, by === "fixer" ? "fixer again" : by); });
        });
      });
    };
    /* 2.6.23: model 1 searches wide like the templates do: up to 12 small patches (one line or one expression each,
       rising temperature), each checked by the Sandbox as it arrives, stopping at the first pass. Rewrites of whole
       blocks are dropped before they cost a Sandbox run. */
    emit("try", { id: c.id, stage: "fixer", note: "Model 1 tries up to " + WIDE + " small fixes, each checked in the Sandbox (if it is not running, Termux starts it first)" });
    var win = null, lastFx = null, lastV = null, tried = 0;
    var each = function (fx) {
      tried++;
      return tryOne(fx, "fixer").then(function (v) { lastFx = fx; lastV = v; if (v.pass || v.error) { win = { fx: fx, v: v }; return true; } return !r.on; });
    };
    var search = typeof D.fixCandidates === "function" ? D.fixCandidates(c, WIDE, { wide: true, minimal: true, maxLines: 3, onEach: each })
                                                       : D.fixCase(c).then(function (fx) { return each(fx); });
    return Promise.resolve(search).then(function () {
      if (win) return done(win.fx, win.v, "fixer", tried);
      if (lastFx) return done(lastFx, lastV, "fixer", tried);
      var none = { changed: false, note: "Model 1 gave no small fix." };
      return tryOne(none, "fixer").then(function (v) { return done(none, v, "fixer", 0); });
    }).then(function (res) {
      if (res.v.pass || res.v.error) return res;
      return step(R.helper ? "helper" : "fixer", res);
    }).then(function (res) {
      if (res.v.pass || res.v.error || !R.judge) return res;
      return step("judge", res);
    });
  }
  /* Fix templates (meridian-repair.js): resolves { fix, tries }; fix is set only when a candidate passed verify, else the
     model gets the case. A missing module or a Sandbox error is not a verdict: the model still gets its turn. */
  function templates(r, n, c) {
    var M = W.MeridianRepair; if (!M || typeof M.repair !== "function") return Promise.resolve({ fix: null, tries: 0 });
    /* 2.6.26: Core's proven cards for this kind of error go with the templates (replayed first, and they seed the ranking) */
    var L = W.MeridianLibrary, cardsP = L && typeof L.search === "function"
      ? Promise.resolve(L.search(signature(c) + " " + String((c.error && c.error.text) || "").slice(0, 200), { lang: c.lang, limit: 12 })).catch(function () { return []; })
      : Promise.resolve([]);
    return cardsP.then(function (cards) {
      return M.repair(c, { cards: cards || [], stop: function () { return !r.on; }, onTry: function (t) { emit("try", Object.assign({ id: c.id }, t, { cycle: n })); } });
    }).then(function (res) {
      if (!res.ok) { if (res.error) emit("error", { n: n, id: c.id, stage: "repair", message: res.error }); return { fix: null, tries: res.tries || 0, best: res.best || null }; }
      return { tries: res.tries, fix: { files: res.files, changed: true, by: "template", pattern: res.pattern, model: "", tries: res.tries,
               note: "Fix template " + res.pattern + ": " + res.desc + " (" + res.tries + " Sandbox runs).",
               verdict: { pass: true, diff: "", ms: res.ms } } };   /* repair() returns only what MeridianSandbox.verify passed */
    }, function (e) { emit("error", { n: n, id: c.id, stage: "repair", message: String(e && e.message || e) }); return { fix: null, tries: 0 }; });
  }
  function worker(r) {
    if (!r.on || (r.opts.cycles > 0 && r.started >= r.opts.cycles)) return Promise.resolve();
    var n = ++r.started;
    return cycle(r, n).then(function () {
      r.done++;
      if (!r.on || (r.opts.cycles > 0 && r.started >= r.opts.cycles)) return;
      return sleep(r.opts.intervalS * 1000, r).then(function () { return worker(r); });
    });
  }

  /* ---------- public ---------- */
  function missing() {
    var m = [];
    if (!W.MeridianGen || typeof W.MeridianGen.make !== "function") m.push("MeridianGen (meridian-gen.js)");
    if (!W.MeridianDiag || typeof W.MeridianDiag.fixCase !== "function") m.push("MeridianDiag.fixCase (meridian-diag-fix.js)");
    if (!W.MeridianSandbox) m.push("MeridianSandbox (meridian-sandbox.js)");
    return m;
  }
  function start(opts) {
    if (run && run.on) return status();
    var miss = missing();
    if (miss.length) { emit("error", { stage: "start", message: "Not loaded: " + miss.join(", ") + "." }); emit("idle", { reason: "missing" }); return status(); }
    opts = opts || {};
    var langs = Array.isArray(opts.langs) && opts.langs.length ? opts.langs.slice() : (W.MeridianGen.langs ? W.MeridianGen.langs() : []);
    if (!langs.length) { emit("error", { stage: "start", message: "No language to generate." }); emit("idle", { reason: "nolang" }); return status(); }
    var size = Array.isArray(opts.size) ? opts.size.filter(function (s) { return SIZES.indexOf(Number(s)) >= 0; }).map(Number) : SIZES.indexOf(Number(opts.size)) >= 0 ? Number(opts.size) : 100;
    if (Array.isArray(size) && !size.length) size = 100;
    var o = { langs: langs, size: size, files: Math.max(1, Math.min(3, Number(opts.files) || 1)), faults: Math.max(1, Math.min(3, Number(opts.faults) || 1)),
              intervalS: Math.max(0, Number(opts.intervalS) >= 0 ? Number(opts.intervalS) : 30), cycles: Math.max(0, Math.floor(Number(opts.cycles) || 0)) };
    var r = run = { on: true, opts: o, started: 0, done: 0, wake: [], since: Date.now() };
    var lim = (W.MeridianSandbox.sessions && W.MeridianSandbox.sessions().limit) || 1, k = Math.max(1, Math.min(WORKERS, lim, o.cycles || WORKERS)), ws = [];
    for (var i = 0; i < k; i++) ws.push(worker(r));
    Promise.all(ws).then(function () { if (run === r) r.on = false; emit("idle", { reason: r.stopped ? "stopped" : "finished", cycles: r.done }); });
    return status();
  }
  function stop() {
    if (!run || !run.on) return status();
    run.on = false; run.stopped = true;
    run.wake.splice(0).forEach(function (f) { f(); });   /* a waiting worker ends now; a running cycle ends after its current step */
    return status();
  }
  function status() {
    var s = load();
    return { running: !!(run && run.on), started: run ? run.started : 0, done: run ? run.done : 0, since: run ? run.since : null, opts: run ? run.opts : null,
             sessions: W.MeridianSandbox && W.MeridianSandbox.sessions ? W.MeridianSandbox.sessions() : null,
             counters: { cases: s.cases, fixed: s.fixed, byTemplate: s.byTemplate, byModel: s.byModel, byModelReader: s.byModelReader, byModelPlain: s.byModelPlain, failed: s.failed, errors: s.errors, byLang: s.byLang }, failures: s.failures.slice(0, 10) };
  }

  /* ---------- your own code (2.6.30) ----------
     Code pasted in Diagnose goes the way a generated case goes: one real Sandbox run as it is, then the fix templates,
     then the models (the same ladder, one case at a time with them), and every fix is checked by MeridianSandbox.verify:
     it passes only when a real run prints exactly the expected output and exits with 0. Without an expected output the
     code runs once and the run is shown: nothing can be proven then. Your code is not counted in the generator's
     counters, not kept in proven/ and not made into a card (there is no clean copy of it to keep).
     runOwn({ lang, code, expect, maxLines }, onStep) -> Promise<{ pass, already, ranOnly, first, verdict, fix, stopped }>
     onStep gets the same step objects the generator's listeners get ("try", "fix", "trace", "error", "verdict"). */
  var OWN = {   /* the generator's own commands for one file (gen/<lang>.json), with the file named */
    python: { path: "main.py", build: "", cmd: "python3 main.py", tool: "python3", memMB: 512 },
    c: { path: "main.c", build: "clang -std=c11 -O0 -o app main.c -lm", cmd: "./app", tool: "app", buildTool: "clang", memMB: 1024 },
    cpp: { path: "main.cpp", build: "clang++ -std=c++17 -O0 -o app main.cpp", cmd: "./app", tool: "app", buildTool: "clang++", memMB: 1536 },
    javascript: { path: "main.js", build: "", cmd: "node main.js", tool: "node", memMB: 1024 }
  };
  var own = null, ownFn = null;
  /* the first run's real result in the generator's error shape (meridian-gen.js errorOf) */
  function ownError(o, v, want) {
    var a = want.split("\n"), b = String(v.out || "").split("\n"), i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    var diff = "stdout differs from the expected output at line " + (i + 1) + "\nexpected: " + (a[i] === undefined ? "(end of output)" : a[i]) +
      "\ngot:      " + (b[i] === undefined ? "(end of output)" : b[i]);
    var tool = v.phase === "build" ? o.buildTool : o.tool;
    if (v.timedOut) return { tool: tool, exit: v.exit, text: ("timed out\n" + (v.err || "")).slice(-4000) };
    if (v.phase === "build") return { tool: tool, exit: v.exit, text: ((v.err || "") + (v.out || "")).slice(-4000) };
    if (v.exit === 0) return { tool: "diff", exit: 0, text: "exit 0, but " + diff };
    if (v.err && String(v.err).trim()) return { tool: tool, exit: v.exit, text: String(v.err).slice(-4000) };
    return { tool: tool, exit: v.exit, text: ("exit " + v.exit + ", " + diff + "\n--- stdout (end) ---\n" + String(v.out || "").slice(-3000)) };
  }
  function runOwn(spec, onStep) {
    spec = spec || {};
    var S = W.MeridianSandbox, o = OWN[spec.lang];
    if (own && own.on) return Promise.reject(new Error("Your code is already in the Sandbox. Stop it first."));
    if (!S || typeof S.verify !== "function") return Promise.reject(new Error("Not loaded: MeridianSandbox (meridian-sandbox.js)."));
    if (!o) return Promise.reject(new Error("Your own code runs as Python, C, C++ or JavaScript."));
    var code = String(spec.code == null ? "" : spec.code).replace(/\r\n?/g, "\n");
    if (!code.trim()) return Promise.reject(new Error("Paste the code first."));
    if (!/\n$/.test(code)) code += "\n";
    var lines = code.split("\n").length - 1, cap = Math.max(1, Math.min(5000, Number(spec.maxLines) || 5000));
    if (lines > cap) return Promise.reject(new Error("This code has " + lines + " lines; the Sandbox takes up to " + cap + " here."));
    /* the expected output as print() writes it: the same text, ending with one line break */
    var given = spec.expect != null && String(spec.expect).trim() !== "";
    var want = given ? String(spec.expect).replace(/\r\n?/g, "\n").replace(/\n+$/, "") + "\n" : "";
    var r = own = { on: true, wake: [], opts: { intervalS: 0, cycles: 1 }, own: true };
    ownFn = typeof onStep === "function" ? onStep : function () { };
    var c = { id: "own-" + spec.lang + "-" + Date.now().toString(36), lang: spec.lang, size: lines, own: true,
              files: [{ path: o.path, broken: code }], run: { build: o.build, cmd: o.cmd, memMB: o.memMB }, expect: want, faults: [], created: new Date().toISOString() };
    var first = null, fix = null;
    var end = function (res) { if (own === r) r.on = false; if (ownFn && res.verdict) emit("verdict", Object.assign({ id: c.id }, res.verdict)); ownFn = null; return res; };
    emit("try", { id: c.id, stage: "run", note: "The Sandbox runs your code as it is" + (o.build ? " (build, then run)" : "") });
    var firstRun = given ? S.verify(c, null)
      : S.run({ lang: c.lang, files: [{ path: o.path, text: code }], build: o.build, cmd: o.cmd, memMB: o.memMB }).then(function (x) {
          return { pass: false, out: x.out, err: x.err, ms: x.ms, exit: x.exit, timedOut: x.timedOut, phase: x.phase, error: x.error, cut: x.cut };
        });
    return firstRun.then(function (v) {
      if (v.error) throw new Error("The Sandbox could not run: " + v.error);
      first = { exit: v.exit, out: v.out || "", err: v.err || "", ms: v.ms, timedOut: !!v.timedOut, phase: v.phase, diff: v.diff || "" };
      if (!given) return end({ ranOnly: true, pass: false, first: first });
      if (v.pass) return end({ already: true, pass: true, first: first, verdict: { pass: true, ms: v.ms, by: "", diff: "" } });
      if (/more than the Sandbox keeps/.test(v.diff || "")) return end({ pass: false, first: first, verdict: { pass: false, diff: v.diff, by: "" } });
      if (!r.on) throw { stopped: true };
      c.error = ownError(o, v, want);
      return templates(r, 1, c).then(function (t) {
        var part = t.best;
        if (t.fix) { fix = t.fix; emit("fix", { id: c.id, changed: true, note: fix.note, by: "template", pattern: fix.pattern, tries: fix.tries }); return fix.verdict; }
        if (!r.on) throw { stopped: true };
        var D = W.MeridianDiag;
        if (!D || typeof D.fixCase !== "function") return { pass: false, diff: "The fix templates did not fix it, and Diagnose's model step (meridian-diag-fix.js) is not loaded." };
        var mc = c;   /* the templates got part of the way: the models get that program and its error, as with a generated case */
        if (part && part.files && part.error) {
          var byPath = {}; part.files.forEach(function (f) { byPath[f.path] = f.text; });
          mc = Object.assign({}, c, { error: part.error, files: c.files.map(function (f) { return Object.assign({}, f, { broken: byPath.hasOwnProperty(f.path) ? byPath[f.path] : f.broken }); }) });
          emit("try", { id: c.id, stage: "part", note: "Templates fixed part of it (" + part.chain.join(" + ") + "): the models get the rest" });
        }
        return withModels(r, c, function () { return modelFix(r, 1, mc); }).then(function (m) {
          fix = m.fix; if (fix && part && part.chain) fix.steps = "templates: " + part.chain.join("+") + " · " + (fix.steps || "");
          return m.v;
        });
      }).then(function (v2) {
        if (v2.error) throw new Error("The Sandbox could not run the fix: " + v2.error);
        var ok = !!v2.pass && !!fix;
        return end({ pass: ok, first: first,
          verdict: { pass: ok, ms: v2.ms, diff: v2.diff || "", by: fix ? fix.by || "model" : "", out: ok ? (v2.out != null ? v2.out : want) : v2.out },
          fix: fix ? { by: fix.by || "model", pattern: fix.pattern || "", model: fix.model || "", note: fix.note || "", steps: fix.steps || "",
                       files: (fix.files || []).map(function (f) { return { path: f.path, text: String(f.text) }; }) } : null });
      });
    }).catch(function (e) {
      if (e && e.stopped) return end({ stopped: true, pass: false, first: first });
      if (own === r) r.on = false; ownFn = null; throw e;
    });
  }
  function stopOwn() {
    if (!own || !own.on) return false;
    own.on = false; own.wake.splice(0).forEach(function (f) { f(); });   /* the step that runs now ends first */
    return true;
  }

  W.MeridianAutoFeed = { start: start, stop: stop, status: status, on: on, skillXp: function () { var x = skillXp(); return Object.keys(x).map(function (id) { return { id: id, name: skillName(id), fixes: x[id] }; }).sort(function (a, b) { return b.fixes - a.fixes; }); },
                         reset: function () { save({}); return status(); },
                         runOwn: runOwn, stopOwn: stopOwn, ownLangs: function () { return Object.keys(OWN); },
                         _card: makeCard, _debugView: debugView, _signature: signature };
})(typeof window !== "undefined" ? window : globalThis);
