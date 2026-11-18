/* Meridian Diag fix: Diagnose's code-fix step for whole programs (the generator's cases, Code on request).
   window.MeridianDiag.fixCase(caseObj, opts) -> Promise<{ files: [{ path, text }], note, slice, changed, model, cards, reply?, candidates? }>
   window.MeridianDiag.fixCandidates(caseObj, n, opts) -> Promise<[{ files, note, changed, temperature, ... }]>
     opts: candidates n (1-3)  fixCase samples n replies (temperatures 0.2, 0.6, 0.9) and returns the first changed one,
                               all of them in .candidates; the caller verifies each (Agentless: sample, then test).
           feedback { files, error, trace }  self-debug: an earlier attempt and the error it got go into the prompt.
           editable [paths]    only these files may change (Code on request locks its tests; or repairs only the tests).
           goal "<text>"       replaces the default task line (e.g. "the test file is broken, fix only it").
           sample k            use temperature k of 0.2, 0.6, 0.9 for a single reply.
   Built on the existing Diagnose engine, which it does not change:
     1. read   MeridianDiag.readError / snapshot / classify (meridian-diag.js) read the real error the Sandbox printed:
               its key line and failure family; every file:line the error names is taken from the text (per language).
     2. slice  for a program over SMALL_LINES, only the error, the lines around each named line, the whole function they
               sit in and the functions those lines call go to the model (about 50-300 lines, numbered with the real
               line numbers). A program of up to 5000 lines is sliced the same way; the Sandbox always runs all of it.
     3. ask    the model rewrites whole regions (the function or block around the error) and answers with one JSON object
               { cause, regions: [{ file, start, end, code }] } (1-3 regions). Whole regions, not diffs: small models
               apply a whole-region rewrite far more reliably than a line-exact edit (Aider's finding). Chat's local
               llama-server gets the JSON schema in response_format, so its decoder cannot leave the form at all.
               Models, in order: a model set with setModel() (Code on request's runner), Chat's engine through Meridian
               Core (prm.engine, a Core "http" job, the way Chat itself asks it), then the online platform saved in
               Parallel (Parallel's existing ask channel, MeridianPhone.askNetStart). No new bridge method.
               Replies that are not JSON are still read: a JSON object inside text or a fence, the old EDIT blocks, a
               fenced code block for a single suggested region, or a whole small file.
     4. apply  regions go back into the whole file, bottom-up, only inside the lines the model was shown.
   The fix ladder (2.6.13), driven by meridian-autofeed.js:  x program, e error, V Sandbox verdict, D debugger view
     f_k = F(x, e)                          k = 1..3 candidates from the fixer (8080); V(f_k) = 1 -> fixed
     h   = H(x, e, f*, V(f*), D(f*))        the helper (8081): the problem seen anew;  V(h) = 1 -> fixed
     j   = J(x, e, f*, h, V, D(f*), D(h))   the judge (8082) weighs both;            V(j) = 1 -> fixed, else failed
   fixRole(c, "helper"|"judge", { history, debug }) asks one of them; roles() says which ones Chat publishes.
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

  /* the lines the error points at, best first */
  function hitsOf(c, files) {
    var err = String((c.error && c.error.text) || ""), lang = c.lang, hits = locations(err, files);
    /* no file:line in the error (wrong output, a bare exception): names the error mentions, then printed text that differs */
    if (!hits.length) hits = namedLines(err, files, lang);
    if (!hits.length) hits = outputLines(c, files);
    if (!hits.length) files.forEach(function (f) { var m = mainLine(f.L, lang); if (m) hits.push({ file: f.path, line: m }); });
    return hits.slice(0, 6);
  }
  function makeSlice(c, files) {
    var total = files.reduce(function (n, f) { return n + f.L.length; }, 0), hits = hitsOf(c, files);
    /* a short program is shown whole; its hits still pick the regions the model is asked to rewrite */
    if (total <= SMALL_LINES) return { whole: true, segs: files.map(function (f) { return { file: f.path, a: 1, b: f.L.length }; }), total: total, hits: hits };
    var lang = c.lang, segs = [];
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

  /* ---------- the regions the model is asked to rewrite whole ---------- */
  var MAX_REGIONS = 3, REGION_AROUND = 8, REGION_MAX = 120;
  function fileOf(files, p) { return files.filter(function (x) { return x.path === p; })[0]; }
  function headName(line) {
    var m = /\b(?:def|class|function|fn|func|module)\s+([\w.:]+)/.exec(line || "") || /([A-Za-z_]\w*)\s*\([^()]*\)?[^()]*$/.exec(line || "");
    return m ? m[1] : "";
  }
  /* where called functions are defined in files that may change */
  function defsOf(names, files, lang, ok) {
    var out = [];
    names.forEach(function (name) {
      files.some(function (f) {
        if (!ok(f.path)) return false;
        var re = defRe(lang, name);
        for (var i = 0; i < f.L.length; i++) if (re.test(f.L[i])) { var b = blockFrom(f.L, i + 1, lang); out.push({ file: f.path, a: i + 1, b: Math.min(b[1], i + REGION_MAX), name: name }); return true; }
        return false;
      });
    });
    return out;
  }
  /* The function (or a few lines) around each hit, then the functions the failing line calls. When the hit is in a file
     that may not change (a locked test), the bug is in what that line calls, so those definitions are the regions. */
  function regionsFor(c, files, sl, ok) {
    var lang = c.lang, out = [];
    sl.hits.forEach(function (h) {
      var f = fileOf(files, h.file); if (!f) return;
      var blk = enclosing(f.L, h.line, lang);
      if (ok(h.file)) {
        if (blk && blk[1] - blk[0] < REGION_MAX) out.push({ file: h.file, a: blk[0], b: blk[1], name: headName(f.L[blk[0] - 1]) });
        else out.push({ file: h.file, a: h.line - REGION_AROUND, b: h.line + REGION_AROUND });
      }
      var names = calls(f.L.slice(Math.max(0, h.line - 2), h.line + 1).join("\n"));
      if (!ok(h.file) && !names.length && blk) names = calls(f.L.slice(blk[0] - 1, blk[1]).join("\n"));
      defsOf(names, files, lang, ok).forEach(function (r) { out.push(r); });
    });
    /* only lines the model is shown; overlapping regions become one */
    var clipped = [];
    out.forEach(function (r) {
      var s = sl.segs.filter(function (x) { return x.file === r.file && x.a <= r.b && x.b >= r.a; })[0]; if (!s) return;
      var a = Math.max(r.a, s.a), b = Math.min(r.b, s.b), f = fileOf(files, r.file);
      while (b > a && !String(f.L[b - 1]).trim()) b--;   /* a Python block ends at the next header: its trailing blank lines are not part of it */
      var same = clipped.filter(function (x) { return x.file === r.file && a <= x.b + 1 && b >= x.a - 1; })[0];
      if (same) { same.a = Math.min(same.a, a); same.b = Math.max(same.b, b); if (same.name !== r.name) same.name = ""; }
      else clipped.push({ file: r.file, a: a, b: b, name: r.name || "" });
    });
    if (!clipped.length) clipped = sl.segs.filter(function (s) { return ok(s.file); }).map(function (s) { return { file: s.file, a: s.a, b: s.b, name: "" }; });
    return clipped.slice(0, MAX_REGIONS + 1);
  }

  /* ---------- the prompt ---------- */
  function numbered(f, s) { var out = []; for (var i = s.a; i <= s.b; i++) out.push(i + "| " + f.L[i - 1]); return out.join("\n"); }
  function errorPart(c) {
    var t = String((c.error && c.error.text) || "").replace(/\r/g, "");
    if (t.length > ERR_CHARS) t = t.slice(0, ERR_CHARS / 4) + "\n[...]\n" + t.slice(-ERR_CHARS * 3 / 4);
    return t;
  }
  /* self-debug: what an earlier attempt changed (common lines cut from both ends) and the error it got next */
  function attemptPart(files, fb) {
    var out = [];
    (fb.files || []).forEach(function (g) {
      var f = fileOf(files, g.path); if (!f) return;
      var a = f.L, b = String(g.text == null ? "" : g.text).split("\n"), s = 0, ea = a.length, eb = b.length;
      while (s < ea && s < eb && a[s] === b[s]) s++;
      while (ea > s && eb > s && a[ea - 1] === b[eb - 1]) { ea--; eb--; }
      if (s === ea && s === eb) return;
      var nl = b.slice(s, eb); if (nl.length > 60) nl = nl.slice(0, 60).concat(["[... " + (eb - s - 60) + " more lines]"]);
      out.push(g.path + (ea > s ? " lines " + (s + 1) + "-" + ea + " were replaced with:\n" : " got these lines after line " + s + ":\n") + (nl.join("\n") || "(nothing: the lines were deleted)"));
    });
    var err = String(fb.error || "").replace(/\r/g, ""); if (err.length > 1500) err = err.slice(0, 300) + "\n[...]\n" + err.slice(-1200);
    var tr = String(fb.trace || "").trim(); if (tr.length > 2500) tr = tr.slice(0, 600) + "\n[...]\n" + tr.slice(-1900);
    return "An earlier attempt was tested and failed. " + (out.length ? "It changed:\n" + out.join("\n\n") : "It changed nothing.") +
      "\nThe test run then printed:\n" + (err || "(no output)") +
      (tr ? "\nA trace of that attempt while it ran (line number, then the variables that changed there; read it to see what the program really did):\n" + tr : "") +
      "\nDo not repeat that attempt; fix the real cause.";
  }
  /* the fix ladder (2.6.13): what each step is asked */
  var GOALS = {
    fixer: "",
    helper: "The fixer model could not fix this; its attempts and their results are above. Look at the problem from another side: read the error and the debugger's values again, find the real cause (it may be somewhere the fixer did not look), then fix it.",
    judge: "Two models could not fix this; both attempts, what each did and the debugger's values are above. Compare them, decide what is really wrong, and write the final fix."
  };
  var SYSTEMS = {
    helper: "You are a second debugger. Another model failed to fix this program. You find the real cause and fix it. You answer with one JSON object.",
    judge: "You are the last debugger. Two models failed to fix this program. You weigh their attempts and the real values, then fix it. You answer with one JSON object."
  };
  /* x: { regions, ok, feedback, goal, history, debug } (all optional, so the old five-argument call still works) */
  function prompt(c, files, sl, reading, knowledge, x) {
    x = x || {};
    var lang = LABEL[c.lang] || c.lang, parts = [], ok = x.ok || function () { return true; };
    parts.push("Language: " + lang + ". Build: " + ((c.run && c.run.build) || "(none)") + ". Run: " + ((c.run && c.run.cmd) || "") + ".");
    parts.push("The program fails. What the real run printed (exit " + (c.error && c.error.exit != null ? c.error.exit : "?") + ", from " + ((c.error && c.error.tool) || "the run") + "):\n" + errorPart(c));
    if (reading) parts.push("Diagnose's reading of the error: " + reading);
    /* it ran to the end but printed the wrong thing: the expected output is the test it failed, as a user's test would show */
    if (c.error && Number(c.error.exit) === 0 && c.expect) parts.push("It runs, but its output is wrong. The expected output starts:\n" + String(c.expect).split("\n").slice(0, 15).join("\n"));
    var code = sl.segs.map(function (s) { var f = fileOf(files, s.file); return "=== " + s.file + " lines " + s.a + "-" + s.b + " of " + f.L.length + " ===\n" + numbered(f, s); }).join("\n\n");
    parts.push((sl.whole ? "The whole program" : "The parts of the program that matter (" + sl.total + " lines in all; lines not shown are correct and stay as they are)") +
      ". Each line starts with its line number and \"| \", which are not part of the code:\n" + code);
    /* the ICM router's cards go before the reply rules, so the last thing the model reads is still the reply form */
    if (knowledge) parts.push("Knowledge for this error (picked by the ICM router; it is guidance, not part of the program):\n" + knowledge);
    if (x.feedback) parts.push(attemptPart(files, x.feedback));
    (x.history || []).forEach(function (h, i) { parts.push("Attempt " + (i + 1) + ", by the " + (h.by || "fixer") + " model:\n" + attemptPart(files, h)); });
    if (x.debug) parts.push("What the debugger saw when it ran the program (real values, not guesses):\n" + String(x.debug).slice(0, 3000));
    var may = files.map(function (f) { return f.path; }).filter(ok), regs = x.regions || [];
    var first = regs[0] || { file: may[0] || "", a: 1, b: 1 };
    parts.push((x.goal || "Fix the cause of the failure.") +
      (may.length < files.length ? " Only " + may.join(", ") + " may change; the other files are shown for reference and stay as they are." : "") +
      " Rewrite whole regions: for each region give its first and last line number and ALL of its new lines (the whole function or block, not only the changed line)," +
      " with the original indentation and without the line numbers. 1 to " + MAX_REGIONS + " regions, only lines that are shown." +
      (regs.length ? "\nThe regions around the error: " + regs.map(function (r) { return r.file + " " + r.a + "-" + r.b + (r.name ? " (" + r.name + ")" : ""); }).join(", ") + "." : "") +
      "\nReply with one JSON object and nothing else. The form, with code still holding the lines as they are now (write them corrected; the same lines again fix nothing):\n" +
      JSON.stringify({ cause: "what is wrong, in one sentence", regions: [{ file: first.file, start: first.a, end: first.b, code: (fileOf(files, first.file) || { L: [] }).L.slice(first.a - 1, first.b).join("\n") }] }));
    return { system: "You fix bugs in programs. You answer only with one JSON object.", user: parts.join("\n\n") };
  }
  /* the reply form as a JSON schema: llama-server turns it into a grammar, so a small model's reply always parses;
     the file enum keeps it to the files that may change */
  function schemaFor(paths) {
    return { type: "object", additionalProperties: false, required: ["cause", "regions"], properties: {
      cause: { type: "string", maxLength: 300 },
      regions: { type: "array", minItems: 1, maxItems: MAX_REGIONS, items: { type: "object", additionalProperties: false, required: ["file", "start", "end", "code"], properties: {
        file: { type: "string", enum: paths }, start: { type: "integer", minimum: 1 }, end: { type: "integer", minimum: 0 }, code: { type: "string" } } } } } };
  }
  function readingOf(c) {
    try {
      var snap = D.snapshot({ cmd: (c.run && c.run.cmd) || "", out: String((c.error && c.error.text) || "") + "\nexit " + ((c.error && c.error.exit) != null ? c.error.exit : 1), exitKnown: true });
      var cls = D.classify ? D.classify(snap) : null;
      return (snap.keyLine || "") + (cls && cls.primary ? " (failure family: " + cls.primary + ")" : "");
    } catch (e) { return ""; }
  }

  /* ---------- the reply -> edits [{ file, a, b, lines }] ---------- */
  function stripThink(t) { return String(t || "").replace(/\r/g, "").replace(/<think>[\s\S]*?(<\/think>|$)/g, ""); }
  function cleanLines(body) {
    body = String(body).replace(/\n$/, ""); var lines = body === "" ? [] : body.split("\n");
    lines = lines.filter(function (l, i) { return !(i === 0 || i === lines.length - 1) || !/^\s*```/.test(l); });   /* a fence around the text */
    if (lines.length && lines.every(function (l) { return /^\s*\d+\| ?/.test(l); })) lines = lines.map(function (l) { return l.replace(/^\s*\d+\| ?/, ""); });   /* echoed numbers */
    return lines;
  }
  /* the first balanced JSON value in free text that want() accepts (strings and escapes respected) */
  function firstJson(t, want) {
    for (var start = 0, tries = 0; tries < 8; tries++) {
      var i = t.slice(start).search(/[{\[]/); if (i < 0) return null; i += start;
      var depth = 0, str = false, esc = false;
      for (var j = i; j < t.length; j++) {
        var ch = t[j];
        if (str) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === "\"") str = false; continue; }
        if (ch === "\"") str = true;
        else if (ch === "{" || ch === "[") depth++;
        else if ((ch === "}" || ch === "]") && --depth === 0) { try { var v = JSON.parse(t.slice(i, j + 1)); if (want(v)) return v; } catch (e) { } break; }
      }
      start = i + 1;
    }
    return null;
  }
  function jsonOf(t, want) {
    var s = t.trim(), v;
    try { v = JSON.parse(s); if (want(v)) return v; } catch (e) { }
    var m = /```(?:json)?[ \t]*\n([\s\S]*?)\n?```/.exec(s);
    if (m) { try { v = JSON.parse(m[1]); if (want(v)) return v; } catch (e) { } }
    return firstJson(s, want);
  }
  function listOf(j) {
    if (!j || typeof j !== "object") return [];
    if (Array.isArray(j)) return j.filter(function (x) { return x && typeof x === "object"; });
    var l = j.regions || j.edits || j.changes || j.fixes;
    if (Array.isArray(l)) return l.filter(function (x) { return x && typeof x === "object"; });
    return j.start != null || j.from != null ? [j] : [];
  }
  function pick(o, keys) { for (var i = 0; i < keys.length; i++) if (o[keys[i]] != null) return o[keys[i]]; return null; }
  /* a region that names no file: the one file, else the suggested region or shown segment holding its first line */
  function placeOf(a, files, hint) {
    if (files.length === 1) return files[0];
    var pools = [hint.regions || [], hint.segs || []];
    for (var k = 0; k < pools.length; k++) { var r = pools[k].filter(function (s) { return s.a <= a && s.b >= a; })[0]; if (r) return matchFile(r.file, files); }
    return null;
  }
  function parseRegions(reply, files, hint) {
    hint = hint || {};
    var j = jsonOf(stripThink(reply), function (v) { return listOf(v).length > 0; }), out = [];
    listOf(j).forEach(function (it) {
      var a = Number(pick(it, ["start", "first", "from"])), b = Number(pick(it, ["end", "last", "to"])), code = pick(it, ["code", "text", "replacement", "new", "lines"]);
      if (!(a >= 1) || !(b >= 0) || code == null) return;
      code = (Array.isArray(code) ? code.map(String).join("\n") : String(code)).replace(/\r/g, "");
      if (/^\s*<[^>\n]*>\s*$/.test(code)) return;   /* the form's placeholder copied back */
      if (code.indexOf("\n") < 0 && b > a && /\\n/.test(code)) code = code.replace(/\\n/g, "\n").replace(/\\t/g, "\t");   /* escaped twice */
      var f = it.file || it.path ? matchFile(it.file || it.path, files) : placeOf(a, files, hint);
      if (f) out.push({ file: f.path, a: a, b: b, lines: cleanLines(code) });
    });
    return { edits: out, cause: j && !Array.isArray(j) && typeof j.cause === "string" ? j.cause.trim().slice(0, 300) : "" };
  }
  /* the old form, kept as a fallback for online models that still answer with it */
  function parseEdits(reply, files) {
    var t = stripThink(reply).replace(/^ANSWER:\s*/m, ""), out = [], re = /^EDIT\s+(\S+)\s+(\d+)\s*-\s*(\d+)\s*\n([\s\S]*?)^END\s*$/gm, m;
    while ((m = re.exec(t))) {
      var f = matchFile(m[1], files); if (!f) continue;
      out.push({ file: f.path, a: Number(m[2]), b: Number(m[3]), lines: cleanLines(m[4]) });
    }
    return out;
  }
  function fencedWhole(reply) { var m = /```[\w+#-]*\n([\s\S]*?)\n```/.exec(stripThink(reply)); return m ? m[1] : null; }
  /* a bare code block is taken as the rewrite only when exactly one region was suggested: otherwise its place is a guess */
  function fencedRegion(reply, regs) {
    if (regs.length !== 1) return null;
    var m = /```(?!json)[\w+#-]*\n([\s\S]*?)\n```/.exec(stripThink(reply));
    return m ? [{ file: regs[0].file, a: regs[0].a, b: regs[0].b, lines: cleanLines(m[1]) }] : null;
  }
  /* small models often drop a region's leading indentation, or repeat the line just outside the region */
  function tidy(e, f) {
    if (e.a < 1 || e.b > f.L.length) return e;
    var orig = f.L.slice(e.a - 1, e.b), lines = e.lines.slice();
    var o = orig.filter(function (l) { return l.trim(); })[0], n = lines.filter(function (l) { return l.trim(); })[0];
    if (o != null && n != null) {
      var oi = /^[ \t]*/.exec(o)[0], ni = /^[ \t]*/.exec(n)[0];
      if (ni.length < oi.length && oi.indexOf(ni) === 0) { var add = oi.slice(ni.length); lines = lines.map(function (l) { return l.trim() ? add + l : l; }); }
    }
    var above = f.L[e.a - 2], below = f.L[e.b];
    if (lines.length > 1 && above != null && above.trim() && lines[0].trim() === above.trim() && (orig[0] || "").trim() !== above.trim()) lines.shift();
    if (lines.length > 1 && below != null && below.trim() && lines[lines.length - 1].trim() === below.trim() && (orig[orig.length - 1] || "").trim() !== below.trim()) lines.pop();
    return { file: e.file, a: e.a, b: e.b, lines: lines };
  }
  function applyEdits(files, edits, sl, ok) {
    var applied = [], refused = [];
    ok = ok || function () { return true; };
    function shown(e) { return sl.segs.some(function (s) { return s.file === e.file && e.a >= s.a - 2 && e.b <= s.b + 2; }); }
    files.forEach(function (f) {
      var mine = edits.filter(function (e) { return e.file === f.path; }).sort(function (x, y) { return y.a - x.a; }), lastA = Infinity;
      mine.forEach(function (e) {
        if (!ok(e.file) || e.a < 1 || e.b < e.a - 1 || e.b > f.L.length || e.b >= lastA || !shown(e)) { refused.push(e.file + " " + e.a + "-" + e.b); return; }
        f.L.splice.apply(f.L, [e.a - 1, e.b - e.a + 1].concat(e.lines));   /* bottom-up, so earlier line numbers still hold */
        lastA = e.a; applied.push(e.file + " " + e.a + "-" + e.b);
      });
    });
    return { applied: applied, refused: refused };
  }
  function unusable(raw) {
    var t = stripThink(raw).trim();
    if (!String(raw || "").trim()) return "The model returned nothing.";
    if (!t) return "The model returned only its thinking and no answer (" + String(raw).length + " characters).";
    return "The model's reply had no usable edit (no JSON regions, no EDIT block). It returned: \"" + t.slice(0, 200).replace(/\s+/g, " ") + (t.length > 200 ? "…" : "") + "\"";
  }

  /* ---------- the model ---------- */
  var custom = null;
  function setModel(fn) { custom = typeof fn === "function" ? fn : null; }
  function engine() { try { var e = W.MeridianBus && W.MeridianBus.read("prm.engine"); return e && e.data && e.data.url ? e.data : null; } catch (e) { return null; } }
  function coreReady() { try { return !!(W.MeridianWork && W.MeridianData && W.MeridianWork.available() === "1"); } catch (e) { return false; } }
  /* Chat's engine through Core: a Core "http" job to its OpenAI-style /v1/chat/completions, read back from the
     tlm.work.parallel port (as Chat's coreAnswer does). response_format json_schema makes llama-server decode under the
     schema's grammar. Thinking is switched off: a small thinking model otherwise spends the whole token budget thinking
     and never reaches the answer. A server that refuses the schema (HTTP 4xx/5xx) is asked once more without it. */
  function askCore(p, eng) {
    function once(useSchema) {
      return new Promise(function (resolve, reject) {
        var id = "fx" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t0 = Date.now();
        var who = p.label || "Chat's model", lim = p.until || t0 + ASK_MS;   /* the reader passes its own label and deadline */
        var body = { model: eng.name || "local", stream: false, temperature: p.temperature != null ? p.temperature : 0.2, max_tokens: p.maxTokens || 2048,
          /* 2.6.21: llama-server stops writing by itself before our deadline. A request we give up on otherwise keeps the
             model's only slot busy until max_tokens, and every request behind it times out too. llama-server applies the
             limit to the writing phase once the answer has a line break. */
          t_max_predict_ms: Math.max(15000, lim - Date.now() - 8000),
          cache_prompt: true, chat_template_kwargs: { enable_thinking: !!p.think }, messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }] };
        if (useSchema) body.response_format = { type: "json_schema", json_schema: { name: "fix", strict: true, schema: p.schema } };
        var url = String(eng.url).replace(/\/+$/, "") + "/chat/completions";
        if (W.MeridianWork.start("http", id, JSON.stringify({ url: url, body: JSON.stringify(body) })) !== "ok") { reject(new Error("Meridian Core did not take the request.")); return; }
        var timer = setInterval(function () {
          var rec = null; try { var e = W.MeridianBus.read("tlm.work.parallel", id); rec = e ? e.data : null; } catch (e2) { rec = null; }
          if (rec && rec.state !== "running") {
            clearInterval(timer);
            if (rec.state !== "done") { reject(new Error(rec.err || who + " did not answer.")); return; }
            if (Number(rec.code) >= 400) { var x = new Error(who + " answered HTTP " + rec.code + "."); x.refused = useSchema; reject(x); return; }
            try {
              var m = (((JSON.parse(rec.text || "{}").choices || [])[0] || {}).message) || {};
              /* thinking that came back apart from the answer is kept wrapped, so an answer-less reply can be told apart */
              resolve(String(m.content || "") || (m.reasoning_content ? "<think>" + m.reasoning_content + "</think>" : ""));
            } catch (e3) { reject(new Error(who + " sent something that is not an answer.")); }
            return;
          }
          if (Date.now() > lim) { clearInterval(timer); try { W.MeridianWork.cancel(id); } catch (e4) { } var t = new Error(who + " did not answer in time."); t.late = true; reject(t); }
        }, 700);
      });
    }
    return once(!!p.schema).catch(function (e) { if (e && e.refused && (!p.until || Date.now() < p.until)) return once(false); throw e; });
  }
  /* The online platform through Parallel's own ask channel. Its native side frames the text for shell answers; the reply
     comes back as { answer, steps }, so both are joined before the JSON (or EDIT blocks) is read. No schema here: the
     tolerant parser reads the JSON out of the text. */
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
      try { W.MeridianPhone.askNetStart(ticket, W.apiBase(), W.apiSecret(), model, "ANSWER: only one JSON object.\n" + p.system + "\n\n" + p.user); }
      catch (e) { done = true; delete askWaits[ticket]; reject(new Error("The online model could not be asked.")); }
    });
  }
  /* ---------- waking Chat's models (2.6.11) ----------
     Chat's llama-servers stop when a speed test or Fit check runs, or when Termux is restarted, and only Chat started them
     again (on its next message). Chat now keeps the exact script it last started each one with in
     ~/.meridian/engine/fixer.sh, helper.sh and judge.sh; when a server does not answer at all (connection refused), Parallel runs
     that script through the Sandbox's runner, waits for its READY, and asks once more. One wake at a time per server; a
     wake that failed is not tried again for WAKE_PAUSE_MS, so a missing model does not cost minutes on every case. */
  var WAKE_MS = 200000, WAKE_PAUSE_MS = 120000, waking = {}, wakeFail = {};
  function refused(e) { return /Failed to connect|ConnectException|ECONNREFUSED|Connection refused|connect timed out/i.test(String(e && e.message || e)); }
  function wake(which) {
    if (waking[which]) return waking[which];
    if (wakeFail[which] && Date.now() - wakeFail[which].at < WAKE_PAUSE_MS) return Promise.resolve({ ok: false, why: wakeFail[which].why });
    var SB = W.MeridianSandbox;
    if (!SB || typeof SB.job !== "function") return Promise.resolve({ ok: false, why: "the Sandbox runner is not on this page" });
    var cmd = 'S="$HOME/.meridian/engine/' + which + '.sh"; [ -f "$S" ] || { echo NOWAKE; exit 0; }; sh "$S"';
    var pr = SB.job(cmd, WAKE_MS).then(function (r) {
      var out = String(r.out || "");
      if (/READY/.test(out)) return { ok: true };
      var why = /NOWAKE/.test(out) ? "Chat has not started the " + which + " yet on this version (open Chat › Tweaks › Pipeline › Load both now once)"
        : /MISSING/.test(out) ? "the " + which + "'s model file is not on the phone" : "the " + which + " did not start: " + out.split("\n").filter(Boolean).slice(-2).join(" ").slice(0, 160);
      return { ok: false, why: why };
    }, function (e) { return { ok: false, why: String(e && e.message || e) }; }).then(function (r) {
      delete waking[which];
      if (r.ok) delete wakeFail[which]; else wakeFail[which] = { at: Date.now(), why: r.why };
      return r;
    });
    waking[which] = pr; return pr;
  }
  /* ask once; a server that is not running is woken and asked again (with a fresh deadline) */
  function askWoken(p, eng, which) {
    return askCore(p, eng).catch(function (e) {
      if (!refused(e)) throw e;
      return wake(which).then(function (w) {
        if (!w.ok) { var x = new Error(String(e && e.message || e) + " (woke the " + which + ": " + w.why + ")"); x.wake = w.why; throw x; }
        var q = Object.assign({}, p); delete q.until;   /* a fresh deadline (ASK_MS) after the wake */
        return askCore(q, eng);
      });
    });
  }
  /* p: { system, user, schema, temperature, maxTokens }; a custom model gets all of it and uses what its endpoint takes */
  /* role: "fixer" (prm.engine.url, 8080), "helper" (8081) or "judge" (8082), each a model of its own that Chat runs.
     A helper or judge whose thinking is on in its llama.cpp settings may think: no schema then (a grammar would forbid
     the thinking), more tokens, and the tolerant parser reads the JSON after it. */
  function roleEngine(role) { var e = engine(); return role === "fixer" || !role ? e : e && e[role] && e[role].url ? e[role] : null; }
  function roles() { return { helper: !!(roleEngine("helper") && coreReady()), judge: !!(roleEngine("judge") && coreReady()) }; }
  function ask(p, role) {
    role = role || "fixer";
    if (custom) return Promise.resolve(custom(p)).then(function (r) { return { text: String(r || ""), model: "custom" }; });
    var eng = roleEngine(role);
    if (role !== "fixer") {
      if (!eng || !coreReady()) return Promise.reject(new Error("No " + role + " model is picked in Chat › Tweaks › Pipeline."));
      p = Object.assign({}, p, { label: "The " + role + " model" });
      if (eng.think) p = Object.assign(p, { schema: null, think: true, maxTokens: (p.maxTokens || 2048) + 3000 });   /* 2.6.21: was +6000, longer than a 2B model can think in the time it has */
      return askWoken(p, eng, role).then(function (r) { return { text: r, model: role + ":" + (eng.name || "local") }; });
    }
    if (eng && coreReady()) return askWoken(p, eng, "fixer").then(function (r) { return { text: r, model: "chat:" + (eng.name || "local") }; });
    if (onlineReady()) return askOnline(p).then(function (r) { return { text: r, model: "online" }; });
    return Promise.reject(new Error("No model: start Chat's model (with Meridian Core) or save an API platform in Parallel."));
  }

  /* ---------- the ICM router: proven fixes for this error, the one skill card for this language's types, interfaces and
     errors, and a recipe; nothing when nothing scores high enough. A slow library never holds Diagnose back. ---------- */
  var ROUTE_MS = 2500;
  /* rd: the reader's answer or null. With one, its kind and symbols go into the error the router matches on (the router
     reads error.text's key lines plus error.signature), so recipes and proven fixes for that kind of error rank first. */
  function knowledgeFor(c, files, sl, rd, role) {
    var R = W.MeridianRouter, none = { text: "", used: [] };
    if (!R || typeof R.route !== "function") return Promise.resolve(none);
    var shown = sl.segs.map(function (s) { var f = fileOf(files, s.file); return f ? f.L.slice(s.a - 1, s.b).join("\n") : ""; }).join("\n");
    /* the more the library holds, the more a step may take: the fixer up to 3 proven fixes, the helper and judge 5 */
    var big = role === "helper" || role === "judge";
    var err = c.error, q = { kind: "diagnose", lang: c.lang, error: err, slice: shown, budgetTokens: big ? 3000 : 1600, provenMax: big ? 5 : 3 };
    if (rd) {
      err = Object.assign({}, c.error || {}); err.signature = [err.signature || "", rd.kind + " error", rd.symbols.join(" ")].filter(Boolean).join(" ");
      q.error = err; q.readerKind = rd.kind; q.symbols = rd.symbols;
    }
    var late = new Promise(function (res) { setTimeout(function () { res(null); }, ROUTE_MS); });
    /* 2.6.27: the skill this kind of error calls for (MeridianRepair's skill map) goes with the request, so the router
       brings that skill card from the skill tree with the proven fixes */
    var MR = W.MeridianRepair, sid = MR && MR.skillsFor ? MR.skillsFor(c.lang, MR.errClass(c.error))[0] : "";
    return Promise.race([Promise.resolve(R.route(errorPart(c) + (sid ? " " + sid : ""), q)), late])
      .then(function (r) { return r && !r.empty ? { text: r.text, used: r.used } : none; }, function () { return none; });
  }

  /* ---------- fixCase, fixCandidates ---------- */
  var TEMPS = [0.2, 0.6, 0.9];   /* one per candidate: the first stays close to the likeliest patch, the others spread out */
  function textsOf(files) { return files.map(function (f) { return { path: f.path, text: f.L.join("\n") }; }); }
  function unchanged(files, note, slice) { return { files: textsOf(files), note: note, slice: slice || null, changed: false, model: "" }; }
  /* what every sample of one case shares: the slice, the regions, the router's cards and the prompt (asked once) */
  function prepare(c, o) {
    c = c || {};
    var files = (c.files || []).map(function (f) { return { path: String(f.path), L: String(f.broken == null ? "" : f.broken).split("\n") }; });
    var only = Array.isArray(o.editable) && o.editable.length ? o.editable.map(String) : null;
    function ok(p) { return !only || only.indexOf(p) >= 0; }
    if (!files.length) return Promise.resolve({ done: unchanged(files, "The case has no files.") });
    var total = files.reduce(function (n, f) { return n + f.L.length; }, 0);
    if (total > MAX_PROGRAM + 50) return Promise.resolve({ done: unchanged(files, "The program has " + total + " lines; Diagnose takes up to " + MAX_PROGRAM + ".") });
    var sl = makeSlice(c, files);
    function sliceInfo(x) { return { whole: x.whole, lines: count(x.segs), total: x.total, segments: x.segs.map(function (s) { return { file: s.file, from: s.a, to: s.b }; }), hits: x.hits }; }
    if (!files.some(function (f) { return ok(f.path); })) return Promise.resolve({ done: unchanged(files, "None of the files may change.", sliceInfo(sl)) });
    var regs = regionsFor(c, files, sl, ok), role = o.role === "helper" || o.role === "judge" ? o.role : "fixer";
    /* tokens for the reply: the regions rewritten whole, JSON-escaped (about 16 tokens a line), plus the cause */
    var lines = regs.reduce(function (n, r) { return n + r.b - r.a + 1; }, 0);
    return knowledgeFor(c, files, sl, null, role).then(function (kn) {
      var p = prompt(c, files, sl, readingOf(c), kn.text, { regions: regs, ok: ok, feedback: o.feedback, goal: o.goal || GOALS[role], history: o.history, debug: o.debug });
      if (role !== "fixer") p.system = SYSTEMS[role];
      p.schema = schemaFor(files.map(function (f) { return f.path; }).filter(ok));
      p.maxTokens = Math.max(1024, Math.min(6144, lines * 16 + 400));
      /* cards: [{ id, version, src }] of the router cards the model got; AutoFeed keeps them in case.json and the library card */
      return { files: files, sl: sl, slice: sliceInfo(sl), ok: ok, regs: regs, p: p, cards: kn.used, role: role };
    });
  }
  /* one reply at one temperature, applied to a fresh copy of the files */
  function sample(ctx, temp) {
    var files = ctx.files.map(function (f) { return { path: f.path, L: f.L.slice() }; });
    function tag(res) { res.cards = ctx.cards; res.temperature = temp; res.role = ctx.role; return res; }
    return ask(Object.assign({}, ctx.p, { temperature: temp }), ctx.role).then(function (r) {
      var raw = String(r.text || ""), parsed = parseRegions(raw, files, { regions: ctx.regs, segs: ctx.sl.segs }), edits = parsed.edits, how = "json";
      if (!edits.length) { edits = parseEdits(raw, files); how = "edit"; }
      if (!edits.length && ctx.sl.whole && files.length === 1 && ctx.ok(files[0].path)) {
        var whole = fencedWhole(raw);
        if (whole != null && (ctx.regs.length !== 1 || whole.split("\n").length >= files[0].L.length * 0.6))
          return tag({ files: [{ path: files[0].path, text: whole }], note: "The model returned the whole file. Not verified yet.", slice: ctx.slice, changed: true, model: r.model, format: "whole" });
      }
      if (!edits.length) { edits = fencedRegion(raw, ctx.regs) || []; how = "fence"; }
      if (!edits.length) { var u = unchanged(files, unusable(raw), ctx.slice); u.model = r.model; u.reply = raw.slice(0, 2000); return tag(u); }
      var res = applyEdits(files, edits.map(function (e) { var f = fileOf(files, e.file); return f ? tidy(e, f) : e; }), ctx.sl, ctx.ok);
      var note = "Edited " + (res.applied.join(", ") || "nothing") + (res.refused.length ? "; refused (outside the lines shown, overlapping, or in a file that may not change) " + res.refused.join(", ") : "") +
        "." + (ctx.role !== "fixer" ? " By the " + ctx.role + "." : "") +
        (parsed.cause && how === "json" ? " The model's reading: " + parsed.cause.replace(/([^.!?])$/, "$1.") : "") + " Not verified yet.";
      return tag({ files: textsOf(files), note: note, slice: ctx.slice, changed: res.applied.length > 0, model: r.model, format: how });
    }, function (e) { return tag(unchanged(files, String(e && e.message || e), ctx.slice)); });
  }
  function clampN(n) { return Math.max(1, Math.min(TEMPS.length, Math.round(Number(n)) || 1)); }
  /* n samples, one after the other (one phone, one model: asking at once would only queue); an identical patch is kept once */
  /* 2.6.23, the wide search: o.wide asks for up to 16 samples (temperatures rise past the list), o.minimal tells the model
     to change one line or one expression and keeps its answer short, o.maxLines drops a patch that changes more lines,
     o.onEach(r) -> Promise<true to stop> checks each kept patch as it arrives (the Sandbox stops the search at a pass). */
  function changedLines(ctx, r) {
    var n = 0;
    r.files.forEach(function (f) {
      var a = ((ctx.files.filter(function (g) { return g.path === f.path; })[0] || {}).L || []), b = String(f.text).split("\n");
      if (a.length !== b.length) { n += Math.abs(a.length - b.length) + 1; return; }
      for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
    });
    return n;
  }
  function fixCandidates(c, n, o) {
    o = o || {}; n = o.wide ? Math.max(1, Math.min(16, Math.round(Number(n)) || 1)) : clampN(n);
    return prepare(c, o).then(function (ctx) {
      if (ctx.done) return [ctx.done];
      if (o.minimal) ctx.p = Object.assign({}, ctx.p, { maxTokens: 700, user: ctx.p.user + "\n\nChange as little as possible: the bug is almost always one line or one expression (an operator, a comparison, a number, a name). Do not rewrite blocks or functions." });
      var list = [], seen = {};
      function next(k) {
        if (k >= n) return list;
        var t = Math.min(1.2, TEMPS[k % TEMPS.length] + 0.15 * Math.floor(k / TEMPS.length));
        return sample(ctx, t).then(function (r) {
          var key = r.changed ? r.files.map(function (f) { return f.text; }).join("\u0000") : null;
          if (key != null && seen[key]) return next(k + 1);
          if (key != null) seen[key] = 1;
          if (r.changed && o.maxLines && changedLines(ctx, r) > o.maxLines) return next(k + 1);   /* a rewrite, not a fix */
          list.push(r);
          if (typeof o.onEach !== "function") return next(k + 1);
          return Promise.resolve(o.onEach(r)).then(function (stop) { return stop ? list : next(k + 1); });
        });
      }
      return next(0);
    });
  }
  function fixCase(c, o) {
    o = o || {};
    if (clampN(o.candidates) > 1) return fixCandidates(c, o.candidates, o).then(function (list) {
      var first = Object.assign({}, list.filter(function (x) { return x.changed; })[0] || list[0]);
      first.candidates = list; return first;
    });
    var t = TEMPS[Math.max(0, Math.min(TEMPS.length - 1, Math.round(Number(o.sample)) || 0))];
    return prepare(c, o).then(function (ctx) { return ctx.done || sample(ctx, t); });
  }

  D.fixCase = fixCase;
  /* one fix by the helper or the judge: o { history: [{ by, files, error }], debug } */
  D.fixRole = function (c, role, o) { o = Object.assign({}, o || {}, { role: role }); return prepare(c, o).then(function (ctx) { return ctx.done || sample(ctx, 0.3); }); };
  D.fixCandidates = fixCandidates;
  D.fix = { setModel: setModel, slice: function (c) { var f = (c.files || []).map(function (x) { return { path: String(x.path), L: String(x.broken || "").split("\n") }; }); return makeSlice(c, f); },
            parseEdits: parseEdits, parseRegions: parseRegions, prompt: prompt, schema: schemaFor, temps: TEMPS.slice(),
            roles: roles,
            /* file:line places an error names, innermost first for a Python traceback; files: [{ path }] */
            locate: function (text, files) { return locations(String(text || ""), (files || []).map(function (f) { return { path: String(f.path) }; })); } };
})(typeof window !== "undefined" ? window : globalThis);
