/* Meridian Diag fix: Diagnose's code-fix step for whole programs (the generator's cases, Code on request).
   window.MeridianDiag.fixCase(caseObj) -> Promise<{ files: [{ path, text }], note, slice, changed, model, cards }>
   Built on the existing Diagnose engine, which it does not change:
     1. read   MeridianDiag.readError / snapshot / classify (meridian-diag.js) read the real error the Sandbox printed:
               its key line and failure family; every file:line the error names is taken from the text (per language).
     2. slice  for a program over SMALL_LINES, only the error, the lines around each named line, the whole function they
               sit in and the functions those lines call go to the model (about 50-300 lines, numbered with the real
               line numbers). A program of up to 5000 lines is sliced the same way; the Sandbox always runs all of it.
     3. ask    the model returns EDIT blocks on those line numbers. Models, in order: a model set with setModel() (the
               integrator can point it at Code on request's runner), Chat's engine through Meridian Core (prm.engine, a
               Core "http" job, the way Chat itself asks it), then the online platform saved in Parallel (Parallel's
               existing ask channel, MeridianPhone.askNetStart). No new bridge method.
     4. apply  edits go back into the whole file, bottom-up, only inside the lines the model was shown.
   The prompt also carries what the ICM router (meridian-router.js, kind "diagnose") picked for the error: proven fixes, the
   pinned skill card for the language (types, interfaces, errors) and a recipe, or nothing; cards = [{ id, version, src }].
   The case's faults list is never read here: it is the generator's answer key, and Diagnose must find the fault from the
   error alone. Nothing here says a fix works: only MeridianSandbox.verify can. */
(function (W) {
  "use strict";
  var D = W.MeridianDiag; if (!D) return;

  var SMALL_LINES = 300;     /* a program this short goes to the model whole */
  var MAX_LINES = 300, MIN_LINES = 50, AROUND = 20, CALLEE_LINES = 60, BLOCK_MAX = 150, MAX_PROGRAM = 5000;
  var ERR_CHARS = 4000, ASK_MS = 300000;
  var LABEL = { python: "Python", c: "C", cpp: "C++", javascript: "JavaScript", typescript: "TypeScript", bash: "Bash", go: "Go", rust: "Rust", lua: "Lua", ruby: "Ruby" };
  var KEYWORDS = /^(if|for|while|switch|return|sizeof|catch|function|elif|print|printf|puts|len|range|int|str|float|list|dict|set|tuple|new|typeof|match|defer|go|fn|func|def|end|then|do|and|or|not|in|is|let|const|var|local|require|include|static_cast|reinterpret_cast|const_cast|dynamic_cast)$/;

  /* ---------- where the error points: [{ file, line }] in the order the error names them ---------- */
  var LOC = [
    /File "([^"]+)", line (\d+)/g,                     /* Python traceback and SyntaxError */
    /-->\s*([^\s:]+):(\d+):\d+/g,                      /* rustc */
    /(?:^|[\s(])((?:\.{0,2}\/)?[\w.\/-]+\.(?:c|h|cc|cpp|cxx|hpp|go|rs|js|mjs|cjs|ts|lua|rb|py|sh)):(\d+)(?::\d+)?/gm,   /* gcc/clang/go/node/tsc/lua/ruby */
    /([\w.\/-]+\.(?:ts|tsx))\((\d+),\d+\)/g,           /* tsc --pretty false */
    /([\w.\/-]+\.(?:sh|bash)): line (\d+)/g            /* bash */
  ];
  function locations(text, files) {
    var out = [], seen = {};
    LOC.forEach(function (re) {
      re.lastIndex = 0; var m;
      while ((m = re.exec(text))) {
        var f = matchFile(m[1], files), n = Number(m[2]);
        if (!f || !(n >= 1)) continue;
        var k = f.path + ":" + n; if (seen[k]) continue; seen[k] = 1;
        out.push({ file: f.path, line: n, at: m.index });
      }
    });
    out.sort(function (a, b) { return a.at - b.at; });
    /* a Python traceback lists the outermost call first; the line that failed is the last frame */
    if (/Traceback \(most recent call last\)/.test(text)) out.reverse();
    return out;
  }
  function matchFile(p, files) {
    p = String(p || "").replace(/^\.\//, "");
    for (var i = 0; i < files.length; i++) if (files[i].path === p) return files[i];
    var base = p.replace(/^.*\//, "");
    for (i = 0; i < files.length; i++) if (files[i].path.replace(/^.*\//, "") === base) return files[i];
    return null;
  }

  /* ---------- blocks: the function a line sits in, and where a called function is defined ---------- */
  function indentOf(s) { return /^[ \t]*/.exec(s)[0].replace(/\t/g, "    ").length; }
  function blank(s) { return !String(s).trim() || /^\s*(#|\/\/|--)/.test(s); }
  var HEAD = {
    python: /^\s*(async\s+)?(def|class)\s+\w+/, ruby: /^\s*(def|class|module)\s+/, lua: /^\s*(local\s+)?function\b/,
    bash: /^\s*(function\s+\w+|\w+\s*\(\s*\))/,
    brace: /^[A-Za-z_][^;]*\)\s*(const\s*)?(->\s*[^{]+)?\{?\s*$|^\s*(pub\s+)?(async\s+)?fn\s+\w+|^func\s+|^\s*(export\s+)?(async\s+)?function\b|^\s*(public|private|static|async|\w+)\s*\w*\s*\([^;]*\)\s*\{\s*$/
  };
  function kind(lang) { return lang === "python" ? "python" : lang === "ruby" || lang === "lua" ? lang : lang === "bash" ? "bash" : "brace"; }
  /* lines [a, b] (1-based) of the block that starts at line s */
  function blockFrom(L, s, lang) {
    var k = kind(lang), i;
    if (k === "python") {
      var ind = indentOf(L[s - 1]);
      for (i = s; i < L.length; i++) if (!blank(L[i]) && indentOf(L[i]) <= ind) break;
      return [s, i];
    }
    if (k === "ruby" || k === "lua") {
      var ind2 = indentOf(L[s - 1]);
      for (i = s; i < L.length; i++) if (/^\s*end\b/.test(L[i]) && indentOf(L[i]) === ind2) return [s, i + 1];
      return [s, Math.min(L.length, s + BLOCK_MAX)];
    }
    /* braces: count { } outside strings and comments, roughly; good enough to find a function's end */
    var depth = 0, opened = false;
    for (i = s - 1; i < L.length && i < s - 1 + 4 * BLOCK_MAX; i++) {
      var t = L[i].replace(/"(\\.|[^"\\])*"|'(\\.|[^'\\])*'|`[^`]*`/g, "\"\"").replace(/\/\/.*$|#.*$/, "");
      for (var c = 0; c < t.length; c++) { if (t[c] === "{") { depth++; opened = true; } else if (t[c] === "}") depth--; }
      if (opened && depth <= 0) return [s, i + 1];
    }
    return [s, Math.min(L.length, s + BLOCK_MAX)];
  }
  /* the block (function) that contains line n, or null */
  function enclosing(L, n, lang) {
    var re = HEAD[kind(lang)], want = indentOf(L[n - 1] || "");
    for (var i = n - 1; i >= 0 && i >= n - 1 - 2 * BLOCK_MAX; i--) {
      if (!re.test(L[i])) continue;
      if (kind(lang) === "python" && i !== n - 1 && indentOf(L[i]) >= want) continue;
      var b = blockFrom(L, i + 1, lang);
      if (b[1] >= n) return b;
      if (kind(lang) !== "python") return null;   /* the nearest header above ended before n: n is at top level */
    }
    return null;
  }
  function defRe(lang, name) {
    var n = name.replace(/[$]/g, "\\$");
    switch (lang) {
      case "python": return new RegExp("^\\s*(async\\s+)?(def|class)\\s+" + n + "\\b");
      case "ruby": return new RegExp("^\\s*def\\s+(self\\.)?" + n + "\\b");
      case "lua": return new RegExp("^\\s*(local\\s+)?function\\s+([\\w.:]*[.:])?" + n + "\\s*\\(");
      case "bash": return new RegExp("^\\s*(function\\s+" + n + "\\b|" + n + "\\s*\\(\\s*\\))");
      case "go": return new RegExp("^func\\s+(\\([^)]*\\)\\s*)?" + n + "\\s*[\\[(]");
      case "rust": return new RegExp("^\\s*(pub(\\([^)]*\\))?\\s+)?(const\\s+)?(async\\s+)?(unsafe\\s+)?fn\\s+" + n + "\\b");
      case "javascript": case "typescript":
        return new RegExp("^\\s*(export\\s+)?(async\\s+)?function\\s*\\*?\\s*" + n + "\\b|^\\s*(export\\s+)?(const|let|var)\\s+" + n + "\\s*=\\s*(async\\s+)?(function|\\(|\\w+\\s*=>)|^\\s*(static\\s+|async\\s+|public\\s+|private\\s+)*" + n + "\\s*\\([^)]*\\)\\s*(:\\s*[^={]+)?\\{\\s*$");
      default: return new RegExp("^[A-Za-z_][\\w\\s\\*&:<>,]*\\b" + n + "\\s*\\([^;]*$");   /* C, C++ */
    }
  }
  function calls(text) {
    var out = {}, re = /\b([A-Za-z_][\w]*)\s*\(/g, m;
    while ((m = re.exec(text))) if (!KEYWORDS.test(m[1])) out[m[1]] = 1;
    return Object.keys(out);
  }

  /* ---------- the slice: segments per file, with a line budget ---------- */
  function addSeg(segs, file, a, b) { segs.push({ file: file, a: Math.max(1, a), b: b }); }
  function merge(segs, files) {
    var by = {}, out = [];
    segs.forEach(function (s) { var f = files.filter(function (x) { return x.path === s.file; })[0]; if (!f) return; s.b = Math.min(s.b, f.L.length); if (s.b >= s.a) (by[s.file] = by[s.file] || []).push(s); });
    files.forEach(function (f) {
      var list = (by[f.path] || []).sort(function (x, y) { return x.a - y.a; }), cur = null;
      list.forEach(function (s) { if (cur && s.a <= cur.b + 3) cur.b = Math.max(cur.b, s.b); else { cur = { file: s.file, a: s.a, b: s.b }; out.push(cur); } });
    });
    return out;
  }
  function count(segs) { return segs.reduce(function (n, s) { return n + s.b - s.a + 1; }, 0); }

  function makeSlice(c, files) {
    var total = files.reduce(function (n, f) { return n + f.L.length; }, 0);
    if (total <= SMALL_LINES) return { whole: true, segs: files.map(function (f) { return { file: f.path, a: 1, b: f.L.length }; }), total: total, hits: [] };
    var err = String((c.error && c.error.text) || ""), lang = c.lang, segs = [], hits = locations(err, files);
    /* no file:line in the error (wrong output, a bare exception): names the error mentions, then printed text that differs */
    if (!hits.length) hits = namedLines(err, files, lang);
    if (!hits.length) hits = outputLines(c, files);
    if (!hits.length) files.forEach(function (f) { var m = mainLine(f.L, lang); if (m) hits.push({ file: f.path, line: m }); });
    hits = hits.slice(0, 6);
    /* 1. each named line: its function (cut to BLOCK_MAX), at least AROUND lines either side */
    hits.forEach(function (h) {
      var f = files.filter(function (x) { return x.path === h.file; })[0];
      var blk = enclosing(f.L, h.line, lang);
      if (blk && blk[1] - blk[0] < BLOCK_MAX) addSeg(segs, h.file, Math.min(blk[0], h.line - AROUND), Math.max(blk[1], h.line + AROUND));
      else addSeg(segs, h.file, h.line - AROUND, h.line + AROUND);
    });
    segs = merge(segs, files);
    /* 2. the functions those lines call, defined anywhere in the program, while the budget lasts */
    var used = {}, called = [];
    segs.forEach(function (s) { var f = files.filter(function (x) { return x.path === s.file; })[0]; calls(f.L.slice(s.a - 1, s.b).join("\n")).forEach(function (n) { if (!used[n]) { used[n] = 1; called.push(n); } }); });
    called.forEach(function (name) {
      if (count(segs) >= MAX_LINES) return;
      files.some(function (f) {
        var re = defRe(lang, name);
        for (var i = 0; i < f.L.length; i++) if (re.test(f.L[i])) {
          if (segs.some(function (s) { return s.file === f.path && s.a <= i + 1 && s.b >= i + 1; })) return true;
          var b = blockFrom(f.L, i + 1, lang), end = Math.min(b[1], i + CALLEE_LINES, i + MAX_LINES - count(segs));
          if (end > i) { segs.push({ file: f.path, a: i + 1, b: end }); segs = merge(segs, files); }
          return true;
        }
        return false;
      });
    });
    /* 3. at least MIN_LINES: widen around the first hit */
    for (var r = MIN_LINES / 2; count(segs) < MIN_LINES && hits.length && r <= MAX_LINES; r += MIN_LINES / 2) {
      segs.push({ file: hits[0].file, a: hits[0].line - r, b: hits[0].line + r }); segs = merge(segs, files);
    }
    /* 4. never over MAX_LINES: cut segments far from the first hit */
    function holdsHit(s) { return hits[0] && s.file === hits[0].file && s.a <= hits[0].line && s.b >= hits[0].line; }
    for (var k = segs.length - 1; k >= 0 && count(segs) > MAX_LINES && segs.length > 1; k--) if (!holdsHit(segs[k])) segs.splice(k, 1);
    if (count(segs) > MAX_LINES) { var s0 = segs.filter(holdsHit)[0] || segs[0], mid = hits[0] ? hits[0].line : s0.a; segs = [s0]; s0.a = Math.max(s0.a, mid - MAX_LINES / 2); s0.b = Math.min(s0.b, s0.a + MAX_LINES - 1); }
    return { whole: false, segs: segs, total: total, hits: hits };
  }
  function namedLines(err, files, lang) {
    var out = [], names = {}, m, re = /(?:name|function|method|variable|identifier|symbol|undefined|undeclared|attribute|field|member)\s+['"`‘]?([A-Za-z_]\w{2,})['"`’]?/gi;
    while ((m = re.exec(err))) names[m[1]] = 1;
    Object.keys(names).slice(0, 4).forEach(function (n) {
      var w = new RegExp("\\b" + n + "\\b");
      files.forEach(function (f) { for (var i = 0; i < f.L.length && out.length < 6; i++) if (w.test(f.L[i])) { out.push({ file: f.path, line: i + 1 }); break; } });
    });
    return out;
  }
  /* wrong output: the first expected line the program did not print; find the print of its longest literal-looking word run */
  function outputLines(c, files) {
    var want = String(c.expect || "").split("\n"), errTxt = String((c.error && c.error.text) || ""), out = [];
    for (var i = 0; i < want.length && out.length < 2; i++) {
      if (!want[i] || errTxt.indexOf(want[i]) >= 0) continue;
      var words = (want[i].match(/[A-Za-z][A-Za-z ]{3,}/g) || []).sort(function (a, b) { return b.length - a.length; });
      if (!words.length) continue;
      var w = words[0].trim();
      files.forEach(function (f) { for (var j = 0; j < f.L.length; j++) if (f.L[j].indexOf(w) >= 0) { out.push({ file: f.path, line: j + 1 }); break; } });
      if (out.length) break;
    }
    return out;
  }
  function mainLine(L, lang) {
    var re = { python: /^if __name__\s*==|^def main\b/, go: /^func main\(/, rust: /^\s*fn main\(/, c: /\bmain\s*\(/, cpp: /\bmain\s*\(/ }[lang] || /\bmain\s*\(/;
    for (var i = 0; i < L.length; i++) if (re.test(L[i])) return i + 1;
    return L.length ? 1 : 0;
  }

  /* ---------- the prompt ---------- */
  function numbered(f, s) { var out = []; for (var i = s.a; i <= s.b; i++) out.push(i + "| " + f.L[i - 1]); return out.join("\n"); }
  function errorPart(c) {
    var t = String((c.error && c.error.text) || "").replace(/\r/g, "");
    if (t.length > ERR_CHARS) t = t.slice(0, ERR_CHARS / 4) + "\n[...]\n" + t.slice(-ERR_CHARS * 3 / 4);
    return t;
  }
  function prompt(c, files, sl, reading, knowledge) {
    var lang = LABEL[c.lang] || c.lang, parts = [];
    parts.push("Language: " + lang + ". Build: " + ((c.run && c.run.build) || "(none)") + ". Run: " + ((c.run && c.run.cmd) || "") + ".");
    parts.push("The program fails. What the real run printed (exit " + (c.error && c.error.exit != null ? c.error.exit : "?") + ", from " + ((c.error && c.error.tool) || "the run") + "):\n" + errorPart(c));
    if (reading) parts.push("Diagnose's reading of the error: " + reading);
    /* it ran to the end but printed the wrong thing: the expected output is the test it failed, as a user's test would show */
    if (c.error && Number(c.error.exit) === 0 && c.expect) parts.push("It runs, but its output is wrong. The expected output starts:\n" + String(c.expect).split("\n").slice(0, 15).join("\n"));
    var code = sl.segs.map(function (s) { var f = files.filter(function (x) { return x.path === s.file; })[0]; return "=== " + s.file + " lines " + s.a + "-" + s.b + " of " + f.L.length + " ===\n" + numbered(f, s); }).join("\n\n");
    parts.push((sl.whole ? "The whole program" : "The parts of the program that matter (" + sl.total + " lines in all; lines not shown are correct and stay as they are)") +
      ". Each line starts with its line number and \"| \", which are not part of the code:\n" + code);
    /* the ICM router's cards go before the reply rules, so the last thing the model reads is still the EDIT form */
    if (knowledge) parts.push("Knowledge for this error (picked by the ICM router; it is guidance, not part of the program):\n" + knowledge);
    parts.push("Fix the cause of the failure with the smallest change. Reply with edits in exactly this form and nothing else:\n" +
      "EDIT <file> <first line>-<last line>\n<the new text for those lines, without line numbers, with the original indentation>\nEND\n" +
      "The new text replaces the given lines (it may have more or fewer lines). Leave it empty to delete them. Only edit lines that are shown.");
    return { system: "You fix bugs in programs. You answer only with EDIT blocks.", user: parts.join("\n\n") };
  }
  function readingOf(c) {
    try {
      var snap = D.snapshot({ cmd: (c.run && c.run.cmd) || "", out: String((c.error && c.error.text) || "") + "\nexit " + ((c.error && c.error.exit) != null ? c.error.exit : 1), exitKnown: true });
      var cls = D.classify ? D.classify(snap) : null;
      return (snap.keyLine || "") + (cls && cls.primary ? " (failure family: " + cls.primary + ")" : "");
    } catch (e) { return ""; }
  }

  /* ---------- the reply: EDIT blocks -> whole files ---------- */
  function parseEdits(reply, files) {
    var t = String(reply || "").replace(/\r/g, "").replace(/^ANSWER:\s*/m, ""), out = [], re = /^EDIT\s+(\S+)\s+(\d+)\s*-\s*(\d+)\s*\n([\s\S]*?)^END\s*$/gm, m;
    while ((m = re.exec(t))) {
      var f = matchFile(m[1], files); if (!f) continue;
      var body = m[4].replace(/\n$/, ""), lines = body === "" ? [] : body.split("\n");
      lines = lines.filter(function (l, i) { return !(i === 0 || i === lines.length - 1) || !/^\s*```/.test(l); });   /* a fence around the text */
      if (lines.length && lines.every(function (l) { return /^\s*\d+\| ?/.test(l); })) lines = lines.map(function (l) { return l.replace(/^\s*\d+\| ?/, ""); });   /* echoed numbers */
      out.push({ file: f.path, a: Number(m[2]), b: Number(m[3]), lines: lines });
    }
    return out;
  }
  function fencedWhole(reply) { var m = /```[\w+#-]*\n([\s\S]*?)\n```/.exec(String(reply || "")); return m ? m[1] : null; }
  function applyEdits(files, edits, sl) {
    var applied = [], refused = [];
    function shown(e) { return sl.segs.some(function (s) { return s.file === e.file && e.a >= s.a - 2 && e.b <= s.b + 2; }); }
    files.forEach(function (f) {
      var mine = edits.filter(function (e) { return e.file === f.path; }).sort(function (x, y) { return y.a - x.a; }), lastA = Infinity;
      mine.forEach(function (e) {
        if (e.a < 1 || e.b < e.a - 1 || e.b > f.L.length || e.b >= lastA || !shown(e)) { refused.push(e.file + " " + e.a + "-" + e.b); return; }
        f.L.splice(e.a - 1, e.b - e.a + 1, ...e.lines);   /* bottom-up, so earlier line numbers still hold */
        lastA = e.a; applied.push(e.file + " " + e.a + "-" + e.b);
      });
    });
    return { applied: applied, refused: refused };
  }

  /* ---------- the model ---------- */
  var custom = null;
  function setModel(fn) { custom = typeof fn === "function" ? fn : null; }
  function engine() { try { var e = W.MeridianBus && W.MeridianBus.read("prm.engine"); return e && e.data && e.data.url ? e.data : null; } catch (e) { return null; } }
  function coreReady() { try { return !!(W.MeridianWork && W.MeridianData && W.MeridianWork.available() === "1"); } catch (e) { return false; } }
  /* Chat's engine through Core: a Core "http" job, read back from the tlm.work.parallel port (as Chat's coreAnswer does) */
  function askCore(p, eng) {
    return new Promise(function (resolve, reject) {
      var id = "fx" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t0 = Date.now();
      var body = { model: eng.name || "local", stream: false, temperature: 0, max_tokens: 1500, messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }] };
      var url = String(eng.url).replace(/\/+$/, "") + "/chat/completions";
      if (W.MeridianWork.start("http", id, JSON.stringify({ url: url, body: JSON.stringify(body) })) !== "ok") { reject(new Error("Meridian Core did not take the request.")); return; }
      var timer = setInterval(function () {
        var rec = null; try { var e = W.MeridianBus.read("tlm.work.parallel", id); rec = e ? e.data : null; } catch (e2) { rec = null; }
        if (rec && rec.state !== "running") {
          clearInterval(timer);
          if (rec.state !== "done") { reject(new Error(rec.err || "Chat's model did not answer.")); return; }
          try { var j = JSON.parse(rec.text || "{}"); resolve(String((((j.choices || [])[0] || {}).message || {}).content || "")); } catch (e3) { reject(new Error("Chat's model sent something that is not an answer.")); }
          return;
        }
        if (Date.now() - t0 > ASK_MS) { clearInterval(timer); try { W.MeridianWork.cancel(id); } catch (e4) { } reject(new Error("Chat's model did not answer in time.")); }
      }, 700);
    });
  }
  /* The online platform through Parallel's own ask channel. Its native side frames the text for shell answers; the reply
     comes back as { answer, steps }, so both are joined before the EDIT blocks are read. */
  function onlineReady() { try { return typeof W.apiSecret === "function" && !!W.apiSecret() && W.MeridianPhone && typeof W.MeridianPhone.askNetStart === "function" && typeof askWaits === "object"; } catch (e) { return false; } }
  function askOnline(p) {
    return new Promise(function (resolve, reject) {
      var ticket = "fx" + Date.now() + Math.random().toString(16).slice(2), done = false;
      /* global const askWaits (index.html) routes window.onAskDone(ticket, raw) to us */
      askWaits[ticket] = function (raw) {
        if (done) return; done = true;
        var j = null; try { j = JSON.parse(raw); } catch (e) { j = null; }
        if (!j || j.error) { reject(new Error((j && j.error) || "The online model did not answer.")); return; }
        resolve(String(j.answer || "") + "\n" + (j.steps || []).map(function (s) { return typeof s === "object" ? (s.cmd || s.command || "") : String(s); }).join("\n"));
      };
      setTimeout(function () { if (!done) { done = true; delete askWaits[ticket]; reject(new Error("The online model did not answer in time.")); } }, 120000);
      var model = (typeof W.apiModel === "function" && W.apiModel()) || "openai/gpt-oss-120b";
      try { W.MeridianPhone.askNetStart(ticket, W.apiBase(), W.apiSecret(), model, "ANSWER: only EDIT blocks.\n" + p.system + "\n\n" + p.user); }
      catch (e) { done = true; delete askWaits[ticket]; reject(new Error("The online model could not be asked.")); }
    });
  }
  function ask(p) {
    if (custom) return Promise.resolve(custom(p)).then(function (r) { return { text: String(r || ""), model: "custom" }; });
    var eng = engine();
    if (eng && coreReady()) return askCore(p, eng).then(function (r) { return { text: r, model: "chat:" + (eng.name || "local") }; });
    if (onlineReady()) return askOnline(p).then(function (r) { return { text: r, model: "online" }; });
    return Promise.reject(new Error("No model: start Chat's model (with Meridian Core) or save an API platform in Parallel."));
  }

  /* ---------- the ICM router: proven fixes for this error, the one skill card for this language's types, interfaces and
     errors, and a recipe; nothing when nothing scores high enough. A slow library never holds Diagnose back. ---------- */
  var ROUTE_MS = 2500;
  function knowledgeFor(c, files, sl) {
    var R = W.MeridianRouter, none = { text: "", used: [] };
    if (!R || typeof R.route !== "function") return Promise.resolve(none);
    var shown = sl.segs.map(function (s) { var f = files.filter(function (x) { return x.path === s.file; })[0]; return f ? f.L.slice(s.a - 1, s.b).join("\n") : ""; }).join("\n");
    var late = new Promise(function (res) { setTimeout(function () { res(null); }, ROUTE_MS); });
    return Promise.race([Promise.resolve(R.route(errorPart(c), { kind: "diagnose", lang: c.lang, error: c.error, slice: shown })), late])
      .then(function (r) { return r && !r.empty ? { text: r.text, used: r.used } : none; }, function () { return none; });
  }

  /* ---------- fixCase ---------- */
  function fixCase(c) {
    c = c || {};
    var files = (c.files || []).map(function (f) { return { path: String(f.path), L: String(f.broken == null ? "" : f.broken).split("\n") }; });
    function unchanged(note, sl) { return { files: files.map(function (f) { return { path: f.path, text: f.L.join("\n") }; }), note: note, slice: sl || null, changed: false, model: "" }; }
    if (!files.length) return Promise.resolve(unchanged("The case has no files."));
    var total = files.reduce(function (n, f) { return n + f.L.length; }, 0);
    if (total > MAX_PROGRAM + 50) return Promise.resolve(unchanged("The program has " + total + " lines; Diagnose takes up to " + MAX_PROGRAM + "."));
    var sl = makeSlice(c, files), cards = [];
    var slice = { whole: sl.whole, lines: count(sl.segs), total: sl.total, segments: sl.segs.map(function (s) { return { file: s.file, from: s.a, to: s.b }; }), hits: sl.hits };
    /* cards: [{ id, version, src }] of the router cards the model got; AutoFeed keeps them in case.json and the library card */
    function tag(res) { res.cards = cards; return res; }
    return knowledgeFor(c, files, sl).then(function (kn) {
      cards = kn.used;
      return ask(prompt(c, files, sl, readingOf(c), kn.text));
    }).then(function (r) {
      var edits = parseEdits(r.text, files);
      if (!edits.length && sl.whole && files.length === 1) {
        var whole = fencedWhole(r.text);
        if (whole != null) { files[0].L = whole.split("\n"); return tag({ files: [{ path: files[0].path, text: whole }], note: "The model returned the whole file.", slice: slice, changed: true, model: r.model }); }
      }
      if (!edits.length) { var u = unchanged("The model's reply had no usable EDIT block.", slice); u.model = r.model; u.reply = String(r.text).slice(0, 2000); return tag(u); }
      var res = applyEdits(files, edits, sl);
      var note = "Edited " + (res.applied.join(", ") || "nothing") + (res.refused.length ? "; refused (outside the lines shown, or overlapping) " + res.refused.join(", ") : "") + ". Not verified yet.";
      return tag({ files: files.map(function (f) { return { path: f.path, text: f.L.join("\n") }; }), note: note, slice: slice, changed: res.applied.length > 0, model: r.model });
    }, function (e) { return tag(unchanged(String(e && e.message || e), slice)); });
  }

  D.fixCase = fixCase;
  D.fix = { setModel: setModel, slice: function (c) { var f = (c.files || []).map(function (x) { return { path: String(x.path), L: String(x.broken || "").split("\n") }; }); return makeSlice(c, f); },
            parseEdits: parseEdits, prompt: prompt };
})(typeof window !== "undefined" ? window : globalThis);
