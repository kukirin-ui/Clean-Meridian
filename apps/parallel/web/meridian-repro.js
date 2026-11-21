/* MERIDIAN_REPRO  meridian-repro.js: Parallel's Repro Lab (3.0.00).

   Every problem as a package that can be run again, on this phone, at any time:
     capture    the files, the exact commands, what came out (exit code, output, time) and the environment (Android, Termux,
                the tools the commands use, the environment's names and values with secrets left out), each file's SHA-256.
                Kept in Termux at ~/meridian-repro/<id>/, any size; an index here.
     signature  the failure's fingerprint: the exit code and the first error line with paths, numbers and addresses taken
                out, so "the same failure" survives a new temp path or line number
     replay     the package in a fresh folder: still the same failure, gone, or a different one
     minimize   ddmin (Zeller's delta debugging), no model: the smallest set of lines that still gives the same failure,
                one real run per try, every try remembered so none runs twice; you can stop it at any point and keep the best
     recheck    after an update (Termux packages or tools changed: the environment's fingerprint moved), every kept problem is
                run again: what got fixed by itself, what still fails, what fails differently now
     export     one .tar.gz in Downloads (or in ~/meridian-repro when storage is not set up)
   Models are optional: the main model reads the minimized case (a few lines instead of hundreds) and proposes a cause; a fix
   recipe goes through the Recipe Compiler. A recipe that makes the replay stop failing is linked to the problem. */
(function (W) {
  "use strict";
  if (W.MeridianRepro) return;
  /* CHUNK: characters per upload job. READ: bytes per read; its base64 (4/3 larger) must fit the quiet runner's 24 000-character
     answer, which keeps only the end of longer output */
  var KEY = "m-repro", ROOT = "$HOME/meridian-repro", CHUNK = 60000, READ = 16000;

  function index() { try { return JSON.parse(W.localStorage.getItem(KEY) || "[]") || []; } catch (e) { return []; } }
  function keep(list) { try { W.localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { } }
  function put(b) { var l = index().filter(function (x) { return x.id !== b.id; }); l.unshift(meta(b)); keep(l); return b; }
  function meta(b) { var m = {}; Object.keys(b).forEach(function (k) { if (k !== "files" && k !== "work") m[k] = b[k]; }); return m; }
  function sq(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
  function b64(s) { return btoa(unescape(encodeURIComponent(String(s)))); }
  function unb64(s) { try { return decodeURIComponent(escape(atob(String(s).replace(/\s+/g, "")))); } catch (e) { return ""; } }
  function okPath(p) { p = String(p || ""); return p.length > 0 && p.length < 240 && p.charAt(0) !== "/" && p.indexOf("..") < 0 && /^[A-Za-z0-9._\/ -]+$/.test(p); }

  /* ---------------------------------------------------------------- the runner: Termux, with markers of its own */
  var RUN = null;
  function termux(script) {
    return new Promise(function (res) {
      var f = RUN && RUN.termux; if (typeof f !== "function") { res(null); return; }
      try { f(script, function (o) { res(o == null ? null : String(o)); }); } catch (e) { res(null); }
    });
  }
  function between(out, a, b) { var i = out.indexOf(a), j = out.indexOf(b, i + a.length); return i < 0 || j < 0 ? null : out.slice(i + a.length, j); }

  /* ---------------------------------------------------------------- the failure's fingerprint */
  var ERR = /(error|fatal|panic|traceback|exception|undefined reference|not found|segmentation|failed|cannot|no such|denied|abort)/i;
  function norm(l) {
    return String(l).toLowerCase().replace(/(?:[\w.~-]+)?\/[^\s:'"]+/g, "<path>").replace(/0x[0-9a-f]+/g, "<addr>").replace(/\b\d+(\.\d+)*\b/g, "<n>")
      .replace(/'[^']*'|"[^"]*"/g, function (q) { return q.length > 40 ? "<str>" : q; }).replace(/\s+/g, " ").trim();
  }
  function signature(code, out) {
    var lines = String(out || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
    var e = lines.filter(function (l) { return ERR.test(l); })[0] || lines[lines.length - 1] || "";
    return String(code) + "|" + norm(e);
  }

  /* ---------------------------------------------------------------- the environment */
  var ENV_SH = [
    'echo "android=$(getprop ro.build.version.release 2>/dev/null)/$(getprop ro.build.version.sdk 2>/dev/null)"',
    'echo "model=$(getprop ro.product.model 2>/dev/null)"', 'echo "kernel=$(uname -r)"', 'echo "termux=${TERMUX_VERSION:-}"',
    'echo "pkgs=$(dpkg-query -W -f "${Package}=${Version}\\n" 2>/dev/null | sha256sum | cut -c1-16)"',
    /* names and values, with anything that looks like a secret left out */
    'env | grep -vE "(KEY|TOKEN|SECRET|PASS|AUTH|COOKIE|CRED)" | grep -E "^(PATH|PREFIX|HOME|LANG|LD_LIBRARY_PATH|SHELL|TMPDIR|TERMUX_[A-Z_]+)=" | sed "s/^/env:/"'
  ].join("\n");
  function toolsOf(cmds) {   /* the first word of each command, and what it says its version is */
    var seen = {}; (cmds || []).forEach(function (c) { var w = String(c).trim().split(/\s+/)[0]; if (/^[A-Za-z0-9_+.-]+$/.test(w) && !/^(cd|echo|export|set|true|false|test|\[)$/.test(w)) seen[w] = 1; });
    return Object.keys(seen);
  }
  function envOf(cmds) {
    var tl = toolsOf(cmds).map(function (t) { return 'echo "tool:' + t + '=$( (' + t + ' --version 2>&1 || ' + t + ' -V 2>&1) | head -n1)"'; }).join("\n");
    return termux("echo __ENV\n" + ENV_SH + "\n" + tl + "\necho __END").then(function (o) {
      var b = o == null ? null : between(o, "__ENV", "__END"), e = { at: Date.now(), tools: {}, env: {} };
      if (b == null) return null;
      b.split("\n").forEach(function (l) {
        var m = l.match(/^(tool|env):([^=]+)=(.*)$/); if (m) { (m[1] === "tool" ? e.tools : e.env)[m[2]] = m[3].trim().slice(0, 200); return; }
        var k = l.match(/^(\w+)=(.*)$/); if (k) e[k[1]] = k[2].trim();
      });
      e.hash = [e.android, e.kernel, e.termux, e.pkgs].join("|");
      return e;
    });
  }

  /* ---------------------------------------------------------------- files on disk, in parts of any size */
  /* a file path inside a package folder, quoted for the shell (the folder may start with $HOME, which must expand) */
  function fp(dir, path) { return "\"" + dir + "/" + String(path).replace(/(["\\$`])/g, "\\$1") + "\""; }
  function writeFiles(dir, files) {
    var jobs = [], cur = "mkdir -p \"" + dir + "\"\n";
    var flush = function () { if (cur) { jobs.push(cur); cur = ""; } };
    files.forEach(function (f) {
      var data = b64(f.text), dst = fp(dir, f.path), tmp = fp(dir, f.path + ".b64");
      cur += "mkdir -p \"$(dirname " + dst + ")\"; : > " + tmp + "\n";
      for (var at = 0; at < data.length; at += CHUNK) { cur += "printf %s " + sq(data.slice(at, at + CHUNK)) + " >> " + tmp + "\n"; if (cur.length > CHUNK) flush(); }
      cur += "base64 -d " + tmp + " > " + dst + " && rm " + tmp + "\n";
    });
    flush();
    return jobs.reduce(function (p, j) { return p.then(function (ok) { return ok ? termux(j + "\necho __OK").then(function (o) { return o != null && o.indexOf("__OK") >= 0; }) : false; }); }, Promise.resolve(true));
  }
  function readFiles(dir, paths) {
    return paths.reduce(function (p, path) {
      return p.then(function (acc) {
        var f = fp(dir, path);
        return termux("echo __S; wc -c < " + f + "; echo __E").then(function (o) {
          var size = Number(String(between(o || "", "__S", "__E") || "").trim()) || 0, parts = [];
          var next = function (off) {
            if (off >= size) { acc.push({ path: path, text: parts.join("") }); return acc; }
            return termux("echo __S; tail -c +" + (off + 1) + " " + f + " | head -c " + READ + " | base64 -w0; echo; echo __E").then(function (o2) { parts.push(unb64(between(o2 || "", "__S", "__E") || "")); return next(off + READ); });
          };
          return next(0);
        });
      });
    }, Promise.resolve([]));
  }

  /* ---------------------------------------------------------------- one run of a package */
  function runIn(dir, cmds, secs) {
    var t = Math.max(5, Number(secs) || 120), script = "cd \"" + dir + "\" || exit 99\n";
    cmds.forEach(function (c, i) { script += "printf '\\n__STEP " + i + "\\n'; timeout " + t + " sh -c " + sq(c) + " 2>&1; rc=$?; echo \"__RC=$rc\"; [ $rc -ne 0 ] && { echo __STOP; exit 0; }\n"; });
    var t0 = Date.now();
    return termux("echo __R\n( " + script + " ) 2>&1 | tail -c 12000\necho __Z").then(function (o) {
      var b = o == null ? null : between(o, "__R", "__Z"); if (b == null) return null;
      var rcs = b.match(/__RC=(-?\d+)/g) || [], code = rcs.length ? Number(rcs[rcs.length - 1].slice(5)) : 0;
      var out = b.replace(/\n?__STEP \d+\n/g, "\n").replace(/__RC=-?\d+\n?/g, "").replace(/__STOP\n?/g, "").trim();
      return { code: code, out: out, ms: Date.now() - t0, sig: signature(code, out) };
    });
  }
  function replayWith(b, files, cmds) {
    var dir = ROOT + "/" + b.id + "/work-" + Date.now().toString(36);
    return writeFiles(dir, files).then(function (ok) {
      if (!ok) return null;
      return runIn(dir, cmds || b.cmds, b.secs).then(function (r) { return termux("rm -rf \"" + dir + "\"").then(function () { return r; }); });
    });
  }

  /* ---------------------------------------------------------------- capture */
  function capture(o) {
    var files = (o.files || []).filter(function (f) { return okPath(f.path); }).map(function (f) { return { path: f.path, text: String(f.text || "") }; });
    var cmds = (o.cmds || []).map(String).filter(function (c) { return c.trim(); });
    if (!cmds.length) return Promise.resolve({ ok: false, why: "A problem needs at least one command that shows it." });
    var b = { id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: String(o.title || cmds[0]).slice(0, 120), source: o.source || "hand", at: Date.now(),
      cmds: cmds, secs: o.secs || 120, paths: files.map(function (f) { return f.path; }), lines: files.reduce(function (n, f) { return n + f.text.split("\n").length; }, 0), history: [] };
    var dir = ROOT + "/" + b.id;
    return Promise.all(files.map(function (f) { return sha256(f.text).then(function (h) { return h; }); })).then(function (hs) {
      b.sha = {}; files.forEach(function (f, i) { b.sha[f.path] = hs[i]; });
      return writeFiles(dir + "/files", files);
    }).then(function (ok) {
      if (!ok) return { ok: false, why: "Termux did not take the files." };
      return envOf(cmds).then(function (env) {
        b.env = env;
        return replayWith(b, files).then(function (r) {
          if (!r) return { ok: false, why: "Termux did not run the commands." };
          b.observed = { code: r.code, out: r.out.slice(-4000), ms: r.ms }; b.sig = r.sig; b.status = r.code === 0 && !o.expectSuccess ? "no-failure" : "failing";
          var man = JSON.stringify(meta(b), null, 1);
          return termux("printf %s " + sq(b64(man)) + " | base64 -d > \"" + dir + "/manifest.json\"; printf %s " + sq(b64(b.observed.out)) + " | base64 -d > \"" + dir + "/observed.txt\"; echo __OK").then(function () {
            put(b); toMind(b);
            return { ok: true, bundle: b };
          });
        });
      });
    });
  }
  function sha256(text) {
    try { if (W.crypto && crypto.subtle) return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); } catch (e) { }
    return Promise.resolve("");
  }
  function toMind(b) {
    try { if (W.MeridianMind && MeridianMind.available()) MeridianMind.put({ kind: "card", title: "Problem: " + b.title, body: "Failure " + b.sig + "\nCommands: " + b.cmds.join(" ; ") + (b.minimized ? "\nMinimal case (" + b.minimized.lines + " of " + b.lines + " lines):\n" + b.minimized.excerpt : "") + (b.fixedBy ? "\nFixed by recipe " + b.fixedBy : ""), trust: "SOURCE", tags: ["repro", b.id] }); } catch (e) { }
  }
  function files(b) { return readFiles(ROOT + "/" + b.id + "/" + (b.minimized ? "minimal" : "files"), b.minimized ? b.minimized.paths : b.paths); }
  function replay(idOrB) {
    var b = typeof idOrB === "string" ? get(idOrB) : idOrB; if (!b) return Promise.resolve(null);
    return files(b).then(function (fs) { return replayWith(b, fs); }).then(function (r) {
      if (!r) return null;
      var verdict = r.sig === b.sig ? "same" : r.code === 0 ? "gone" : "different";
      b.history = (b.history || []).concat([{ at: Date.now(), verdict: verdict, sig: r.sig, env: b.envNow || "" }]);
      if (verdict === "gone") b.status = "fixed"; else if (verdict === "same") b.status = "failing"; else b.status = "changed";
      put(b); return { verdict: verdict, run: r, bundle: b };
    });
  }

  /* ---------------------------------------------------------------- minimize: ddmin over the lines of the files */
  var stop = false;
  function minimize(idOrB, onProgress) {
    var b = typeof idOrB === "string" ? get(idOrB) : idOrB; if (!b) return Promise.resolve(null);
    stop = false;
    return readFiles(ROOT + "/" + b.id + "/files", b.paths).then(function (fs) {
      var units = []; fs.forEach(function (f, fi) { f.text.split("\n").forEach(function (l, li) { units.push({ f: fi, l: li, t: l }); }); });
      var tried = {}, runs = 0, best = units.slice();
      var build = function (set) { return fs.map(function (f, fi) { return { path: f.path, text: set.filter(function (u) { return u.f === fi; }).map(function (u) { return u.t; }).join("\n") }; }); };
      var key = function (set) { return set.map(function (u) { return u.f + ":" + u.l; }).join(","); };
      var fails = function (set) {
        var k = key(set); if (k in tried) return Promise.resolve(tried[k]);
        if (stop) return Promise.resolve(false);
        runs++;
        return replayWith(b, build(set)).then(function (r) {
          var same = !!r && r.sig === b.sig; tried[k] = same;
          if (same && set.length < best.length) best = set.slice();
          if (onProgress) try { onProgress({ runs: runs, best: best.length, of: units.length }); } catch (e) { }
          return same;
        });
      };
      /* Zeller's ddmin: split into n parts; keep a part that fails alone, or a complement that fails; else split finer */
      var dd = function (set, n) {
        if (stop || set.length < 2) return Promise.resolve(set);
        var size = Math.ceil(set.length / n), parts = [];
        for (var i = 0; i < set.length; i += size) parts.push(set.slice(i, i + size));
        var tryParts = function (i) {
          if (i >= parts.length) return tryComp(0);
          return fails(parts[i]).then(function (f) { return f ? dd(parts[i], 2) : tryParts(i + 1); });
        };
        var tryComp = function (i) {
          if (n === 2 || i >= parts.length) return n < set.length ? dd(set, Math.min(set.length, n * 2)) : Promise.resolve(set);
          var comp = [].concat.apply([], parts.filter(function (_, j) { return j !== i; }));
          return fails(comp).then(function (f) { return f ? dd(comp, Math.max(n - 1, 2)) : tryComp(i + 1); });
        };
        return tryParts(0);
      };
      return dd(units, 2).then(function (min) {
        var res = build(min).filter(function (f) { return f.text.length || min.some(function (u) { return fs[u.f].path === f.path; }); });
        return writeFiles(ROOT + "/" + b.id + "/minimal", res).then(function () {
          b.minimized = { lines: min.length, paths: res.map(function (f) { return f.path; }), runs: runs, stopped: stop, excerpt: res.map(function (f) { return "--- " + f.path + "\n" + f.text; }).join("\n").slice(0, 2000), at: Date.now() };
          put(b); toMind(b);
          return { lines: min.length, of: units.length, runs: runs, files: res, stopped: stop };
        });
      });
    });
  }

  /* ---------------------------------------------------------------- after an update: everything again */
  function envNow() { return envOf([]).then(function (e) { return e ? e.hash : ""; }); }
  function needsRecheck() {
    return envNow().then(function (h) { return { hash: h, list: index().filter(function (b) { return b.status !== "fixed" && b.env && b.env.hash && h && b.env.hash !== h && b.checkedAt !== h; }) }; });
  }
  function recheckAll(onEach) {
    return needsRecheck().then(function (n) {
      return n.list.reduce(function (p, m) {
        return p.then(function (acc) {
          var b = get(m.id); b.envNow = n.hash;
          return replay(b).then(function (r) {
            b.checkedAt = n.hash; put(b);
            if (r) { acc.push({ id: b.id, title: b.title, verdict: r.verdict });
              try { if (W.MeridianMind && MeridianMind.available()) MeridianMind.outcome({ learner: "parallel", action: "recheck:" + b.id, reward: r.verdict === "gone" ? 1 : 0, evidence: (r.verdict + " after update").slice(0, 200) }); } catch (e) { } }
            if (onEach) try { onEach(acc[acc.length - 1]); } catch (e) { }
            return acc;
          });
        });
      }, Promise.resolve([]));
    });
  }

  /* ---------------------------------------------------------------- export, and the model's reading */
  function exportOne(rid) {
    var name = "meridian-repro-" + rid + ".tar.gz";
    return termux("cd \"" + ROOT + "\" && if [ -d \"$HOME/storage/downloads\" ]; then o=\"$HOME/storage/downloads/" + name + "\"; else o=\"" + ROOT + "/" + name + "\"; fi; tar czf \"$o\" --exclude='work-*' " + sq(rid) + " && echo \"__AT=$o\"").then(function (o) {
      var m = String(o || "").match(/__AT=(.+)/); return m ? { ok: true, path: m[1].trim() } : { ok: false, why: "tar did not finish" };
    });
  }
  function explain(idOrB) {
    var b = typeof idOrB === "string" ? get(idOrB) : idOrB, C = W.MeridianCodegen;
    if (!b || !C || !C.ask) return Promise.resolve({ ok: false, why: "No model: the minimal case and the failure are shown as they are." });
    var kase = b.minimized ? b.minimized.excerpt : "(not minimized yet)";
    return C.ask([{ role: "system", content: "A failure on an Android phone in Termux, reduced to its smallest case. Say the most likely cause in two sentences, then one concrete fix. If unsure, say so." },
      { role: "user", content: "Commands: " + b.cmds.join(" ; ") + "\nExit " + (b.observed ? b.observed.code : "?") + "\nOutput tail:\n" + (b.observed ? b.observed.out.slice(-1500) : "") + "\nMinimal case:\n" + kase + "\nEnvironment: " + JSON.stringify(b.env && { android: b.env.android, termux: b.env.termux, tools: b.env.tools }) }], {}).then(function (a) {
      b.hypothesis = { text: String(a && a.text || "").slice(0, 1200), model: a && a.model || "", at: Date.now() }; put(b); return { ok: true, text: b.hypothesis.text };
    });
  }
  /* a recipe whose run made the failure stop: linked, and the problem is fixed */
  function linkFix(rid, recipeId) {
    var b = get(rid); if (!b) return Promise.resolve(null);
    return replay(b).then(function (r) { if (r && r.verdict === "gone") { b.fixedBy = recipeId; put(b); toMind(b); } return r; });
  }
  /* a Forge build that did not pass: its files and the command that runs them, per language */
  var RUNS = { python: function (m) { return "python3 " + m; }, javascript: function (m) { return "node " + m; }, bash: function (m) { return "bash " + m; }, lua: function (m) { return "lua " + m; }, ruby: function (m) { return "ruby " + m; },
    cpp: function () { return "clang++ -std=c++17 -O1 $(find . -name '*.cpp') -o app && ./app"; }, c: function () { return "clang $(find . -name '*.c') -o app -lm && ./app"; },
    rust: function (m, fs) { return fs.some(function (f) { return /Cargo\.toml$/.test(f.path); }) ? "cargo run -q" : "rustc -O " + m + " -o app && ./app"; }, go: function () { return "go run ."; } };
  var MAIN = { python: /(^|\/)main\.py$/, javascript: /(^|\/)(main|index)\.js$/, bash: /\.sh$/, lua: /(^|\/)main\.lua$/, ruby: /(^|\/)main\.rb$/, rust: /(^|\/)main\.rs$/ };
  function fromForge(rep) {
    var fs = rep && rep.product && rep.product.files || [], lang = rep && rep.lang;
    if (!fs.length || !RUNS[lang]) return Promise.resolve({ ok: false, why: "This build has no files or no known way to run them." });
    var main = (fs.filter(function (f) { return MAIN[lang] && MAIN[lang].test(f.path); })[0] || fs[0]).path;
    return capture({ title: "Forge: " + String(rep.prompt || "build").slice(0, 80), source: "forge", files: fs, cmds: [RUNS[lang](main, fs)], secs: 300 });
  }
  function get(rid) { return index().filter(function (b) { return b.id === rid; })[0] || null; }

  W.MeridianRepro = { use: function (run) { RUN = run; }, capture: capture, replay: replay, minimize: minimize, stop: function () { stop = true; },
    readHome: function (paths) { return readFiles("$HOME", (paths || []).filter(okPath)); }, fromForge: fromForge,
    needsRecheck: needsRecheck, recheckAll: recheckAll, export: exportOne, explain: explain, linkFix: linkFix, list: index, get: get, files: files,
    remove: function (rid) { keep(index().filter(function (b) { return b.id !== rid; })); return termux("rm -rf \"" + ROOT + "/" + rid + "\""); },
    signature: signature };
})(typeof window !== "undefined" ? window : globalThis);
