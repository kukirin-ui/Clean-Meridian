/* MERIDIAN_REPRO  meridian-repro.js: Parallel's Repro Lab (3.0.00; 3.0.13 adds what to expect, timeouts, file checks, full
   logs, a stop per problem, a recheck you can pause, proof for exports and replays in the Sandbox).

   Every problem as a package that can be run again, on this phone, at any time:
     capture    the files, the exact commands, what came out (exit code, output, time) and the environment (Android, Termux,
                the tools the commands use, the environment's names and values with secrets left out), each file's SHA-256.
                Kept in Termux at ~/meridian-repro/<id>/, any size; an index here. The files are checked first (refused
                paths, missing, folders, unreadable, too big), and each one is reported.
     expect     what the owner says should happen: "fail" (the default: a failure kept to be fixed) or "pass" (commands that
                should work, kept to see that they keep working). Never guessed from the exit code alone.
     signature  the failure's fingerprint: the exit code and the first error line with paths, numbers and addresses taken
                out, so "the same failure" survives a new temp path or line number
     replay     the package in a fresh folder: the same failure, gone, a different one; for "pass": passes or regressed.
                A failure that was fixed and comes back is "regressed". Every run's whole output goes to a log in the
                package (logs/, the newest 10 kept); the page keeps the end of it.
     sandbox    the same replay in Parallel's Sandbox (meridian-sandbox.js): a wiped folder, ulimits and a timeout, stdin
                closed; not a network jail. A problem that no longer fails there is proven; Core still writes its card.
     minimize   ddmin (Zeller's delta debugging), no model: the smallest set of lines that still gives the same failure,
                one real run per try, every try remembered so none runs twice; each problem can be stopped on its own,
                and the best found so far is kept
     recheck    after an update (Termux packages or tools changed: the environment's fingerprint moved), every kept problem is
                run again: what got fixed by itself, what still fails, what fails differently, what regressed. It can be
                paused and cancelled between problems; what was rechecked stays rechecked.
     export     one .tar.gz in Downloads (or in ~/meridian-repro when storage is not set up), tested with gzip -t, with its
                size, its SHA-256, its file count and its manifest checked
   Models are optional: the main model reads the minimized case (a few lines instead of hundreds) and proposes a cause; a fix
   recipe goes through the Recipe Compiler. A recipe that makes the replay stop failing is linked to the problem.
   Knowledge goes to Core only (MeridianMind.put, MeridianMind.outcome); what was found goes to the family's event log
   (MeridianBus evr.log). Output is masked for secrets with the training traces' masks (MeridianTrace.mask). */
(function (W) {
  "use strict";
  if (W.MeridianRepro) return;
  /* CHUNK: characters per upload job. READ: bytes per read; its base64 (4/3 larger) must fit the quiet runner's 24 000-character
     answer, which keeps only the end of longer output. FILE_MAX / ALL_MAX: what one capture reads from the home folder (each
     READ bytes are one Termux job). TAIL: the end of a run's output the runner brings back; LOGS: logs kept per problem;
     LOG_VIEW: the end of a log the page reads */
  var KEY = "m-repro", ROOT = "$HOME/meridian-repro", CHUNK = 60000, READ = 16000;
  var FILE_MAX = 1048576, ALL_MAX = 4194304, TAIL = 12000, LOGS = 10, LOG_VIEW = 262144;

  function index() { try { return JSON.parse(W.localStorage.getItem(KEY) || "[]") || []; } catch (e) { return []; } }
  function keep(list) { try { W.localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { } }
  function put(b) { var l = index().filter(function (x) { return x.id !== b.id; }); l.unshift(meta(b)); keep(l); return b; }
  function meta(b) { var m = {}; Object.keys(b).forEach(function (k) { if (k !== "files" && k !== "work") m[k] = b[k]; }); return m; }
  function get(rid) { return index().filter(function (b) { return b.id === rid; })[0] || null; }
  function one(idOrB) { return typeof idOrB === "string" ? get(idOrB) : idOrB || null; }
  function sq(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
  function b64(s) { return btoa(unescape(encodeURIComponent(String(s)))); }
  /* bytes (one character each) to text: a read that starts or ends inside a character keeps the rest of the text */
  function utf8(bin) {
    try { if (typeof TextDecoder === "function") { var u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder("utf-8").decode(u); } } catch (e) { }
    try { return decodeURIComponent(escape(bin)); } catch (e2) { return bin; }
  }
  function okPath(p) { p = String(p || ""); return p.length > 0 && p.length < 240 && p.charAt(0) !== "/" && p.indexOf("..") < 0 && /^[A-Za-z0-9._\/ -]+$/.test(p); }
  function secsOf(s) { var n = Math.round(Number(s)); return isFinite(n) && n > 0 ? Math.min(3600, Math.max(5, n)) : 120; }
  function expectOf(e) { return e === "pass" ? "pass" : "fail"; }
  function kb(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? Math.round(n / 1024) + " KB" : n + " bytes"; }
  /* secrets out of what is kept, shown or sent to a model: the training traces' masks */
  function clean(t) { var s = String(t == null ? "" : t), T = W.MeridianTrace; try { return T && typeof T.mask === "function" ? T.mask(s) : s; } catch (e) { return s; } }
  /* the family's event log (evr.log, kept by Core): Chat, Core and NullCloud see what Repro Lab found */
  function tell(what, level) { try { if (W.MeridianBus && typeof MeridianBus.log === "function") MeridianBus.log("Repro Lab: " + what, level || "info"); } catch (e) { } }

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
  /* one file (f is a quoted shell path), from byte "from" (below 0: that many bytes before its end); the parts are joined as
     bytes and read as UTF-8 once, so a character split between two parts stays whole */
  function readOne(f, from) {
    return termux("echo __S; wc -c < " + f + "; echo __E").then(function (o) {
      var size = Number(String(between(o || "", "__S", "__E") || "").trim()) || 0, parts = [];
      var start = from < 0 ? Math.max(0, size + from) : Math.min(size, from || 0);
      var next = function (off) {
        if (off >= size) return { text: utf8(parts.join("")), size: size, from: start };
        return termux("echo __S; tail -c +" + (off + 1) + " " + f + " | head -c " + READ + " | base64 -w0; echo; echo __E").then(function (o2) {
          var s = String(between(o2 || "", "__S", "__E") || "").replace(/\s+/g, "");
          try { parts.push(atob(s)); } catch (e) { parts.push(""); }
          return next(off + READ);
        });
      };
      return next(start);
    });
  }
  function readFiles(dir, paths) {
    return paths.reduce(function (p, path) {
      return p.then(function (acc) { return readOne(fp(dir, path), 0).then(function (r) { acc.push({ path: path, text: r.text }); return acc; }); });
    }, Promise.resolve([]));
  }

  /* ---------------------------------------------------------------- the files a capture reads: checked, and a folder to pick from */
  function normPath(p) { return String(p || "").trim().replace(/^~\//, "").replace(/^(\.\/)+/, "").replace(/\/{2,}/g, "/"); }
  function refusal(p) {
    if (p.charAt(0) === "/") return "an absolute path: give it from your home folder";
    if (p.indexOf("..") >= 0) return "“..” is not allowed";
    if (p.length >= 240) return "the path is too long";
    return "only letters, digits, spaces and . _ - / can be in a path";
  }
  /* { ok, rows: [{ path, ok, why, size }], total }: every path before anything is read, so each problem shows on its own row */
  function checkPaths(paths) {
    var seen = {}, rows = [], ask = [];
    (paths || []).forEach(function (raw) {
      var p = normPath(raw); if (!p || seen[p]) return; seen[p] = 1;
      var row = { path: p, ok: false, why: "", size: 0 }; rows.push(row);
      if (!okPath(p)) row.why = refusal(p); else ask.push(row);
    });
    var done = function (total) {
      var ok = rows.length > 0 && rows.every(function (r) { return r.ok; });
      return { ok: ok && total <= ALL_MAX, rows: rows, total: total, why: total > ALL_MAX ? "Together the files are " + kb(total) + "; a problem keeps at most " + kb(ALL_MAX) + "." : "" };
    };
    if (!ask.length) return Promise.resolve(done(0));
    var sh = ask.map(function (r, i) {
      return "f=" + fp("$HOME", r.path) + "; if [ ! -e \"$f\" ]; then echo __C" + i + "=missing; elif [ -d \"$f\" ]; then echo __C" + i + "=dir; elif [ ! -r \"$f\" ]; then echo __C" + i + "=denied; else echo \"__C" + i + "=ok $(wc -c < \"$f\" | tr -d ' ')\"; fi";
    }).join("\n");
    return termux("echo __S\n" + sh + "\necho __E").then(function (o) {
      var b = o == null ? null : between(o, "__S", "__E"), total = 0;
      ask.forEach(function (r, i) {
        var m = b == null ? null : b.match(new RegExp("__C" + i + "=(\\w+)(?: (\\d+))?"));
        if (!m) r.why = "Termux did not answer";
        else if (m[1] === "missing") r.why = "not found in your home folder";
        else if (m[1] === "dir") r.why = "a folder: list the files in it";
        else if (m[1] === "denied") r.why = "not readable";
        else { r.size = Number(m[2]) || 0; if (r.size > FILE_MAX) r.why = kb(r.size) + ", more than the " + kb(FILE_MAX) + " a file may have"; else { r.ok = true; total += r.size; } }
      });
      return done(total);
    });
  }
  /* one folder of the home folder: { ok, dir, items: [{ name, path, dir, size, ok }], more } (folders first, then by name) */
  function browse(dir) {
    var d = normPath(dir).replace(/\/+$/, "");
    if (d && !okPath(d)) return Promise.resolve({ ok: false, dir: d, items: [], why: "That folder's name has characters a path here cannot have." });
    var at = d ? fp("$HOME", d) : "\"$HOME\"";
    return termux("cd " + at + " 2>/dev/null || { echo __NODIR; exit 0; }\necho __S\nfor f in * .[!.]*; do [ -e \"$f\" ] || continue; if [ -d \"$f\" ]; then printf 'd\\t\\t%s\\n' \"$f\"; else printf 'f\\t%s\\t%s\\n' \"$(wc -c < \"$f\" 2>/dev/null | tr -d ' ')\" \"$f\"; fi; done | head -n 401\necho __E").then(function (o) {
      if (o == null) return { ok: false, dir: d, items: [], why: "Termux did not answer." };
      if (o.indexOf("__NODIR") >= 0) return { ok: false, dir: d, items: [], why: "There is no such folder." };
      var items = String(between(o, "__S", "__E") || "").split("\n").filter(Boolean).map(function (l) {
        var c = l.split("\t"), name = c.slice(2).join("\t"), path = (d ? d + "/" : "") + name;
        return { name: name, path: path, dir: c[0] === "d", size: Number(c[1]) || 0, ok: okPath(path) };
      });
      items.sort(function (a, b) { return a.dir !== b.dir ? (a.dir ? -1 : 1) : a.name.localeCompare(b.name); });
      return { ok: true, dir: d, items: items.slice(0, 400), more: items.length > 400 };
    });
  }

  /* ---------------------------------------------------------------- one run of a package */
  /* the runner's markers out of what a person reads */
  function tidy(b) { return String(b).replace(/\n?__STEP \d+\n/g, "\n").replace(/__RC=-?\d+\n?/g, "").replace(/__STOP\n?/g, "").trim(); }
  function logName(kind) { return new Date().toISOString().replace(/[-:]/g, "").replace("Z", "") + "-" + Math.random().toString(36).slice(2, 5) + "-" + kind + ".log"; }
  /* log: { dir, name } to keep the whole output there (the newest LOGS kept), or null (the minimizer's many tries) */
  function runIn(dir, cmds, secs, log) {
    var t = secsOf(secs), script = "cd \"" + dir + "\" || exit 99\n";
    cmds.forEach(function (c, i) { script += "printf '\\n__STEP " + i + "\\n'; timeout " + t + " sh -c " + sq(c) + " 2>&1; rc=$?; echo \"__RC=$rc\"; [ $rc -ne 0 ] && { echo __STOP; exit 0; }\n"; });
    var lf = log ? fp(log.dir, log.name) : "", t0 = Date.now();
    var job = "echo __R\n" + (log ? "mkdir -p \"" + log.dir + "\"\n( " + script + " ) 2>&1 | tee " + lf + " | tail -c " + TAIL : "( " + script + " ) 2>&1 | tail -c " + TAIL) + "\necho __Z";
    if (log) job += "\necho \"__LOG=$(wc -c < " + lf + " | tr -d ' ')\"\nls -1t \"" + log.dir + "\"/*.log 2>/dev/null | tail -n +" + (LOGS + 1) + " | while IFS= read -r f; do rm -f \"$f\"; done";
    return termux(job).then(function (o) {
      var b = o == null ? null : between(o, "__R", "__Z"); if (b == null) return null;
      var rcs = b.match(/__RC=(-?\d+)/g) || [], code = rcs.length ? Number(rcs[rcs.length - 1].slice(5)) : 0;
      var out = tidy(b), bytes = log ? Number((o.match(/__LOG=(\d+)/) || [])[1]) || 0 : 0;
      return { code: code, out: out, ms: Date.now() - t0, sig: signature(code, out), cut: log ? bytes > TAIL : b.length >= TAIL, log: log ? { name: log.name, bytes: bytes } : null };
    });
  }
  function replayWith(b, files, cmds, log) {
    var dir = ROOT + "/" + b.id + "/work-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    return writeFiles(dir, files).then(function (ok) {
      if (!ok) return null;
      return runIn(dir, cmds || b.cmds, b.secs, log).then(function (r) { return termux("rm -rf \"" + dir + "\"").then(function () { return r; }); });
    });
  }
  function logsOf(b, kind) { return { dir: ROOT + "/" + b.id + "/logs", name: logName(kind) }; }

  /* ---------------------------------------------------------------- what a run means, by what the owner said to expect */
  function classify(expect, code) { return expectOf(expect) === "pass" ? (code === 0 ? "passing" : "failing") : (code === 0 ? "no-failure" : "failing"); }
  function verdictOf(b, r) {
    if (expectOf(b.expect) === "pass") return r.code === 0 ? "passes" : "regressed";
    if (b.status === "no-failure") return r.code === 0 ? "not-reproduced" : "reproduced";
    if (r.sig === b.sig) return b.status === "fixed" ? "regressed" : "same";
    return r.code === 0 ? "gone" : "different";
  }
  var AFTER = { same: "failing", regressed: "failing", reproduced: "failing", gone: "fixed", passes: "passing", different: "changed", "not-reproduced": "no-failure" };
  function evidence(r, via) { return { code: r.code, out: clean(r.out).slice(-4000), ms: r.ms, cut: !!r.cut, log: r.log || null, via: via }; }
  function settle(b, r, via) {
    var verdict = verdictOf(b, r), was = b.status;
    if (verdict === "reproduced") b.sig = r.sig;   /* the failure it shows now is the one kept */
    if (r.code !== 0) b.failSig = r.sig;
    b.status = AFTER[verdict]; b.last = evidence(r, via);
    b.history = (b.history || []).concat([{ at: Date.now(), verdict: verdict, sig: r.sig, code: r.code, ms: r.ms, via: via, env: b.envNow || "", log: r.log ? r.log.name : "" }]).slice(-40);
    if (via === "sandbox" && (verdict === "gone" || verdict === "passes")) b.proven = { at: Date.now(), recipe: b.fixedBy || "", ms: r.ms };
    if (verdict === "regressed") b.proven = null;
    put(b);
    if (b.status !== was) {
      if (verdict === "regressed") tell("“" + b.title + "” fails again (" + b.sig + ")", "warn");
      else if (b.status === "fixed" || b.status === "passing") tell("“" + b.title + "” no longer fails" + (via === "sandbox" ? " in the Sandbox" : ""));
      toMind(b);
    } else if (b.proven && via === "sandbox") toMind(b);
    return { verdict: verdict, run: r, bundle: b, via: via };
  }

  /* ---------------------------------------------------------------- capture */
  function capture(o) {
    var files = (o.files || []).filter(function (f) { return okPath(f.path); }).map(function (f) { return { path: f.path, text: String(f.text || "") }; });
    var cmds = (o.cmds || []).map(String).filter(function (c) { return c.trim(); });
    if (!cmds.length) return Promise.resolve({ ok: false, why: "A problem needs at least one command that shows it." });
    var b = { id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: String(o.title || cmds[0]).trim().slice(0, 120) || cmds[0].slice(0, 120), source: o.source || "hand", at: Date.now(),
      cmds: cmds, secs: secsOf(o.secs), expect: expectOf(o.expect), paths: files.map(function (f) { return f.path; }), lines: files.reduce(function (n, f) { return n + f.text.split("\n").length; }, 0), history: [] };
    var dir = ROOT + "/" + b.id;
    return Promise.all(files.map(function (f) { return sha256(f.text); })).then(function (hs) {
      b.sha = {}; files.forEach(function (f, i) { b.sha[f.path] = hs[i]; });
      return writeFiles(dir + "/files", files);
    }).then(function (ok) {
      if (!ok) return { ok: false, why: "Termux did not take the files." };
      return envOf(cmds).then(function (env) {
        b.env = env;
        return replayWith(b, files, null, logsOf(b, "capture")).then(function (r) {
          if (!r) return { ok: false, why: "Termux did not run the commands." };
          b.observed = evidence(r, "termux"); b.sig = r.sig; b.status = classify(b.expect, r.code);
          if (r.code !== 0) b.failSig = r.sig;
          return manifest(b).then(function () {
            put(b); toMind(b);
            tell("kept “" + b.title + "” (" + (b.status === "failing" ? "fails: " + b.sig : b.status) + ")", b.status === "failing" ? "warn" : "info");
            return { ok: true, bundle: b };
          });
        });
      });
    });
  }
  function manifest(b) {
    return termux("printf %s " + sq(b64(JSON.stringify(meta(b), null, 1))) + " | base64 -d > \"" + ROOT + "/" + b.id + "/manifest.json\"; printf %s " + sq(b64((b.observed || {}).out || "")) + " | base64 -d > \"" + ROOT + "/" + b.id + "/observed.txt\"; echo __OK");
  }
  function sha256(text) {
    try { if (W.crypto && crypto.subtle) return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); } catch (e) { }
    return Promise.resolve("");
  }
  /* the problem as knowledge, through Core (the only writer of cards) */
  function toMind(b) {
    try {
      if (W.MeridianMind && MeridianMind.available()) MeridianMind.put({ kind: "card", title: "Problem: " + b.title,
        body: (expectOf(b.expect) === "pass" ? "Expected to pass; now " : "Failure " + b.sig + "; now ") + b.status + "\nCommands: " + b.cmds.join(" ; ")
          + (b.minimized ? "\nMinimal case (" + b.minimized.lines + " of " + b.lines + " lines):\n" + b.minimized.excerpt : "")
          + (b.fixedBy ? "\nFixed by recipe " + b.fixedBy : "") + (b.proven ? "\nProven: it no longer fails in the Sandbox (" + new Date(b.proven.at).toISOString() + ")" : ""),
        trust: "SOURCE", tags: ["repro", b.id] });
    } catch (e) { }
  }
  /* what the owner may change after a capture: the title, the timeout, what to expect. The files, the commands and the
     evidence stay as captured (a change there is a new problem) */
  function update(rid, patch) {
    var b = get(rid); if (!b) return Promise.resolve(null); patch = patch || {};
    if (patch.title != null) { var t = String(patch.title).trim().slice(0, 120); if (t) b.title = t; }
    if (patch.secs != null) b.secs = secsOf(patch.secs);
    if (patch.expect != null && expectOf(patch.expect) !== expectOf(b.expect)) { b.expect = expectOf(patch.expect); b.status = classify(b.expect, (b.last || b.observed || {}).code); }
    put(b);
    return manifest(b).then(function () { return b; });
  }
  function files(b) { return readFiles(ROOT + "/" + b.id + "/" + (b.minimized ? "minimal" : "files"), b.minimized ? b.minimized.paths : b.paths); }
  function replay(idOrB) {
    var b = one(idOrB); if (!b) return Promise.resolve(null);
    return files(b).then(function (fs) { return replayWith(b, fs, null, logsOf(b, "replay")); }).then(function (r) { return r ? settle(b, r, "termux") : null; });
  }
  /* the end of one of the problem's logs (the newest when no name is given), masked */
  function readLog(idOrB, name) {
    var b = one(idOrB); if (!b) return Promise.resolve(null);
    name = name || ((b.last || b.observed || {}).log || {}).name;
    if (!/^[\w.-]+\.log$/.test(String(name || ""))) return Promise.resolve({ ok: false, why: "This run kept no log." });
    return readOne(fp(ROOT + "/" + b.id + "/logs", name), -LOG_VIEW).then(function (r) {
      if (!r.size) return { ok: false, why: "The log is gone (only the newest " + LOGS + " are kept)." };
      return { ok: true, name: name, text: clean(tidy(r.text)), bytes: r.size, from: r.from };
    });
  }

  /* ---------------------------------------------------------------- the Sandbox: the same replay, isolated as far as Termux allows */
  function sandbox(idOrB) {
    var b = one(idOrB), SB = W.MeridianSandbox;
    if (!b) return Promise.resolve(null);
    if (!SB || typeof SB.run !== "function") return Promise.resolve({ ok: false, why: "Parallel's Sandbox is not loaded." });
    if (!(b.minimized ? b.minimized.paths : b.paths).length) return Promise.resolve({ ok: false, why: "The Sandbox runs a problem's files, and this one has none." });
    return files(b).then(function (fs) {
      return SB.run({ lang: "bash", files: fs, cmd: b.cmds.map(function (c) { return "sh -c " + sq(c); }).join(" && "), timeoutS: Math.min(600, secsOf(b.secs) * b.cmds.length) });
    }).then(function (s) {
      if (!s || s.error) return { ok: false, why: "The Sandbox could not run it: " + (s ? s.error : "no answer") };
      var code = s.timedOut ? 124 : Number(s.exit), out = (String(s.out || "") + (s.err ? "\n" + s.err : "")).trim();
      var r = settle(b, { code: code, out: out, ms: s.ms, sig: signature(code, out), cut: !!s.cut, log: null }, "sandbox");
      r.ok = true; return r;
    });
  }

  /* ---------------------------------------------------------------- minimize: ddmin over the lines of the files */
  var stops = {}, running = {};
  function minimize(idOrB, onProgress) {
    var b = one(idOrB); if (!b) return Promise.resolve(null);
    if (running[b.id]) return Promise.resolve(null);
    var target = expectOf(b.expect) === "pass" ? b.failSig : b.sig;
    stops[b.id] = false; running[b.id] = true;
    var halted = function () { return !!stops[b.id]; }, t0 = Date.now();
    return readFiles(ROOT + "/" + b.id + "/files", b.paths).then(function (fs) {
      var units = []; fs.forEach(function (f, fi) { f.text.split("\n").forEach(function (l, li) { units.push({ f: fi, l: li, t: l }); }); });
      var tried = {}, runs = 0, best = units.slice();
      var build = function (set) { return fs.map(function (f, fi) { return { path: f.path, text: set.filter(function (u) { return u.f === fi; }).map(function (u) { return u.t; }).join("\n") }; }); };
      var key = function (set) { return set.map(function (u) { return u.f + ":" + u.l; }).join(","); };
      var fails = function (set) {
        var k = key(set); if (k in tried) return Promise.resolve(tried[k]);
        if (halted()) return Promise.resolve(false);
        runs++;
        return replayWith(b, build(set)).then(function (r) {
          var same = !!r && r.sig === target; tried[k] = same;
          if (same && set.length < best.length) best = set.slice();
          if (onProgress) try { onProgress({ runs: runs, best: best.length, of: units.length, ms: Date.now() - t0 }); } catch (e) { }
          return same;
        });
      };
      /* Zeller's ddmin: split into n parts; keep a part that fails alone, or a complement that fails; else split finer */
      var dd = function (set, n) {
        if (halted() || set.length < 2) return Promise.resolve(set);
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
      return dd(units, 2).then(function () {
        var min = best, stopped = halted();   /* stopped or not, the smallest set that still failed */
        var res = build(min).filter(function (f) { return f.text.length || min.some(function (u) { return fs[u.f].path === f.path; }); });
        return writeFiles(ROOT + "/" + b.id + "/minimal", res).then(function () {
          var cur = get(b.id) || b;
          cur.minimized = { lines: min.length, paths: res.map(function (f) { return f.path; }), runs: runs, stopped: stopped, ms: Date.now() - t0, excerpt: res.map(function (f) { return "--- " + f.path + "\n" + f.text; }).join("\n").slice(0, 2000), at: Date.now() };
          put(cur); toMind(cur);
          return { lines: min.length, of: units.length, runs: runs, files: res, stopped: stopped, ms: Date.now() - t0 };
        });
      });
    }).then(function (x) { delete running[b.id]; delete stops[b.id]; return x; }, function (e) { delete running[b.id]; delete stops[b.id]; throw e; });
  }
  /* stop one problem's minimizer (or every one, with no id); it keeps the best it found */
  function stop(rid) { Object.keys(running).forEach(function (k) { if (!rid || k === rid) stops[k] = true; }); }

  /* ---------------------------------------------------------------- after an update: everything again */
  function envNow() { return envOf([]).then(function (e) { return e ? e.hash : ""; }); }
  function needsRecheck() {
    return envNow().then(function (h) { return { hash: h, list: index().filter(function (b) { return b.env && b.env.hash && h && b.env.hash !== h && b.checkedAt !== h; }) }; });
  }
  /* ctl (optional, set by the page): { paused, cancelled }, read between two problems. onEach({ item, done, of, ms }) after each.
     The result keeps every problem rechecked so far; .cancelled says the rest was left */
  function recheckAll(onEach, ctl) {
    ctl = ctl || {};
    return needsRecheck().then(function (n) {
      var acc = [], t0 = Date.now(), done = 0;
      var hold = function () { return ctl.paused && !ctl.cancelled ? new Promise(function (res) { setTimeout(res, 250); }).then(hold) : Promise.resolve(); };
      return n.list.reduce(function (p, m) {
        return p.then(hold).then(function () {
          if (ctl.cancelled) return;
          var b = get(m.id); if (!b) return;
          b.envNow = n.hash; var s0 = Date.now();
          return replay(b).then(function (r) {
            b.checkedAt = n.hash; put(b); done++;
            var x = r ? { id: b.id, title: b.title, verdict: r.verdict, ms: Date.now() - s0 } : null;
            if (x) { acc.push(x);
              try { if (W.MeridianMind && MeridianMind.available()) MeridianMind.outcome({ learner: "parallel", action: "recheck:" + b.id, reward: r.verdict === "gone" || r.verdict === "passes" ? 1 : 0, evidence: (r.verdict + " after update").slice(0, 200) }); } catch (e) { } }
            if (onEach) try { onEach({ item: x, done: done, of: n.list.length, ms: Date.now() - t0 }); } catch (e) { }
          });
        });
      }, Promise.resolve()).then(function () {
        acc.cancelled = !!ctl.cancelled;
        if (acc.length) tell("rechecked " + acc.length + " problem" + (acc.length > 1 ? "s" : "") + " after an update" + (acc.cancelled ? " (cancelled before the rest)" : ""));
        return acc;
      });
    });
  }

  /* ---------------------------------------------------------------- export, and the model's reading */
  function exportOne(rid) {
    var b = get(rid), name = "meridian-repro-" + rid + ".tar.gz";
    if (!b || !/^[a-z0-9]+$/.test(rid)) return Promise.resolve({ ok: false, why: "No such problem." });
    return termux("cd \"" + ROOT + "\" || exit 0\nif [ -d \"$HOME/storage/downloads\" ]; then o=\"$HOME/storage/downloads/" + name + "\"; else o=\"" + ROOT + "/" + name + "\"; fi\n"
      + "tar czf \"$o\" --exclude='work-*' " + sq(rid) + " && gzip -t \"$o\" && echo \"__AT=$o\" && echo \"__B=$(wc -c < \"$o\" | tr -d ' ')\" && echo \"__H=$(sha256sum \"$o\" | cut -c1-64)\""
      + " && echo \"__N=$(tar tzf \"$o\" | grep -v '/$' | wc -l | tr -d ' ')\" && { tar tzf \"$o\" | grep -qx " + sq(rid + "/manifest.json") + " && echo __MAN=1 || echo __MAN=0; }").then(function (o) {
      o = String(o || ""); var m = o.match(/__AT=(.+)/), g = function (k) { var x = o.match(new RegExp("__" + k + "=(\\w+)")); return x ? x[1] : ""; };
      if (!m) return { ok: false, why: "tar did not finish" };
      var r = { ok: true, path: m[1].trim(), bytes: Number(g("B")) || 0, sha256: g("H"), files: Number(g("N")) || 0, manifest: g("MAN") === "1", at: Date.now() };
      if (!r.manifest) { r.ok = false; r.why = "The archive has no manifest.json"; }
      var cur = get(rid); if (cur && r.ok) { cur.exported = { path: r.path, bytes: r.bytes, sha256: r.sha256, files: r.files, at: r.at }; put(cur); }
      return r;
    });
  }
  function explain(idOrB) {
    var b = one(idOrB), C = W.MeridianCodegen;
    if (!b || !C || !C.ask) return Promise.resolve({ ok: false, why: "No model: the minimal case and the failure are shown as they are." });
    var kase = b.minimized ? b.minimized.excerpt : "(not minimized yet)", ev = b.last && b.last.code !== 0 ? b.last : b.observed;
    return C.ask([{ role: "system", content: "A failure on an Android phone in Termux, reduced to its smallest case. Say the most likely cause in two sentences, then one concrete fix. If unsure, say so." },
      { role: "user", content: clean("Commands: " + b.cmds.join(" ; ") + "\nExit " + (ev ? ev.code : "?") + "\nOutput tail:\n" + (ev ? ev.out.slice(-1500) : "") + "\nMinimal case:\n" + kase + "\nEnvironment: " + JSON.stringify(b.env && { android: b.env.android, termux: b.env.termux, tools: b.env.tools })) }], {}).then(function (a) {
      var cur = get(b.id) || b;
      cur.hypothesis = { text: String(a && a.text || "").slice(0, 1200), model: a && a.model || "", at: Date.now(), from: cur.minimized ? "smallest case" : "the whole output" }; put(cur); return { ok: true, text: cur.hypothesis.text };
    });
  }
  /* a recipe whose run made the failure stop: linked, and the problem is fixed */
  function linkFix(rid, recipeId) {
    var b = get(rid); if (!b) return Promise.resolve(null);
    return replay(b).then(function (r) { if (r && (r.verdict === "gone" || r.verdict === "passes")) { b.fixedBy = recipeId; put(b); toMind(b); } return r; });
  }
  /* where the debugger opens a problem: its first file the debugger handles (Python, JavaScript, C, C++), at the line the
     output names for one of them; the package's own copy, so the owner's files are not touched */
  function debugTarget(idOrB) {
    var b = one(idOrB), D = W.MeridianDebug; if (!b || !D || typeof D.langOf !== "function") return null;
    var ok = (b.paths || []).filter(function (p) { return !!D.langOf(p); }); if (!ok.length) return null;
    var out = String(((b.last && b.last.code !== 0 ? b.last : b.observed) || {}).out || ""), file = ok[0], line = 0;
    /* a Python traceback ends with the line that raised (its last mention); a compiler or Node names it first (file:line) */
    ok.some(function (p) {
      var q = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), py = out.match(new RegExp(q + "\", line (\\d+)", "g")), m = py ? /(\d+)$/.exec(py[py.length - 1]) : out.match(new RegExp(q + ":(\\d+)"));
      if (m) { file = p; line = Number(m[1]); } return !!m;
    });
    return { file: "~/meridian-repro/" + b.id + "/files/" + file, line: line || null, path: file };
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
    return capture({ title: "Forge: " + String(rep.prompt || "build").slice(0, 80), source: "forge", files: fs, cmds: [RUNS[lang](main, fs)], secs: 300, expect: "fail" });
  }
  function remove(rid) {
    var b = get(rid); keep(index().filter(function (x) { return x.id !== rid; }));
    if (b) tell("deleted “" + b.title + "”");
    return /^[a-z0-9]+$/.test(String(rid)) ? termux("rm -rf \"" + ROOT + "/" + rid + "\"") : Promise.resolve(null);
  }

  W.MeridianRepro = { use: function (run) { RUN = run; }, capture: capture, replay: replay, sandbox: sandbox, minimize: minimize, stop: stop,
    minimizing: function (rid) { return !!running[rid]; }, readHome: function (paths) { return readFiles("$HOME", (paths || []).map(normPath).filter(okPath)); },
    checkPaths: checkPaths, browse: browse, fromForge: fromForge, update: update, readLog: readLog, debugTarget: debugTarget,
    needsRecheck: needsRecheck, recheckAll: recheckAll, export: exportOne, explain: explain, linkFix: linkFix, list: index, get: get, files: files,
    remove: remove, signature: signature, limits: { fileMax: FILE_MAX, allMax: ALL_MAX, logs: LOGS, tail: TAIL } };
})(typeof window !== "undefined" ? window : globalThis);
