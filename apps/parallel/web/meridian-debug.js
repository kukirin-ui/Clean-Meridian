/* Meridian Debug: the debugger engine for Parallel. No DOM, no bridges.
 *
 * It builds the exact shell scripts a debug session runs in Termux and parses what the real
 * tools print: pdb (Python), node inspect (JavaScript), lldb or gdb (C and C++).
 *
 * How a live session works (needs Meridian Core):
 *   - startScript() is one long job. It makes a private folder under Termux's home
 *     ($HOME/.meridian-debug/<id>), creates a named pipe in it and starts the debugger reading
 *     from that pipe. The job's normal output stream carries everything the debugger prints.
 *   - Every action the user approves (step, continue, breakpoint, evaluate) is a short job made by
 *     sendScript(): it writes a few lines into the pipe.
 *   - Each action is wrapped in markers (__MD:<n>:<part>__) that the debugger itself echoes, so
 *     feed() can tell the answer to action n apart from the program's own output.
 *   - stopScript() ends the debugger and removes the folder. startScript() also removes it when it
 *     ends for any reason, and stops the debugger after idleSecs without an action.
 *
 * Without Core there is one job slot, so there is no live stepping: snapshotScript() runs the
 * program once to a breakpoint, prints the stack and the local variables, and quits.
 *
 * Nothing here runs anything. The page shows each script to the user before it becomes a job.
 */
(function (root) {
  "use strict";

  var LIMIT = 2;                      // debug sessions at once; separate from the Console's limit
  var HOME_DIR = ".meridian-debug";   // under Termux's $HOME
  var IDLE_SECS = 900;                // a session with no action for this long stops itself
  var SNAPSHOT_SECS = 60;             // the longest a one-pass run may take
  var NODE_PORT = 9311;               // node inspect port for slot 0; slot 1 uses the next one
  var STOPPED_BY_ANDROID = "Android stopped the session";

  var LANGS = {
    python:     { exts: ["py"], label: "Python" },
    javascript: { exts: ["js", "mjs", "cjs"], label: "JavaScript" },
    c:          { exts: ["c"], label: "C" },
    cpp:        { exts: ["cc", "cpp", "cxx", "c++"], label: "C++" }
  };

  /* Which programs each language needs, in order of preference, and the Termux package of each. */
  var TOOLS = {
    pdb:   { bins: ["python3", "python"], pkg: "python", name: "pdb" },
    node:  { bins: ["node"], pkg: "nodejs", name: "node inspect" },
    lldb:  { bins: ["lldb"], pkg: "lldb", name: "lldb" },
    gdb:   { bins: ["gdb"], pkg: "gdb", name: "gdb" },
    clang: { bins: ["clang"], pkg: "clang", name: "clang" }
  };

  function langOf(file) {
    var m = /\.([A-Za-z0-9+]+)$/.exec(String(file || ""));
    if (!m) return null;
    var ext = m[1].toLowerCase();
    for (var k in LANGS) if (LANGS[k].exts.indexOf(ext) >= 0) return k;
    return null;
  }

  /* The debuggers a language can use, best first. C and C++ also need a compiler. */
  function toolsFor(lang) {
    if (lang === "python") return { debuggers: ["pdb"], needs: [] };
    if (lang === "javascript") return { debuggers: ["node"], needs: [] };
    if (lang === "c" || lang === "cpp") return { debuggers: ["lldb", "gdb"], needs: ["clang"] };
    return null;
  }

  // ---------------------------------------------------------------- shell helpers

  function q(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }

  function okId(id) { return /^[a-z0-9]{1,24}$/.test(String(id || "")); }

  /* A path the engine is willing to hand to a debugger. Debugger command lines are not shell, so
     quoting cannot protect them: refuse the characters that would split or end a command. */
  function okPath(p) {
    p = String(p || "");
    return p.length > 0 && p.length < 512 && !/[\u0000-\u001f\u007f"'`\\$;|&<>*?]/.test(p);
  }

  function okLine(n) { n = Number(n); return n === Math.floor(n) && n >= 1 && n <= 10000000; }

  function dirOf(p) { var i = String(p).lastIndexOf("/"); return i < 0 ? "." : (i === 0 ? "/" : p.slice(0, i)); }
  function baseOf(p) { var i = String(p).lastIndexOf("/"); return i < 0 ? String(p) : p.slice(i + 1); }

  function sdir(id) { return '"$HOME/' + HOME_DIR + "/" + id + '"'; }

  // ---------------------------------------------------------------- tool probe

  /* Read-only: which of the needed programs exist. Prints one line per tool:
     __MD_TOOL__:<tool>:<path or empty> */
  function probeScript(lang) {
    var t = toolsFor(lang);
    if (!t) return null;
    var names = t.debuggers.concat(t.needs), out = [];
    names.forEach(function (name) {
      var bins = TOOLS[name].bins;
      var find = bins.map(function (b) { return "command -v " + b; }).join(" || ");
      out.push('echo "__MD_TOOL__:' + name + ':$(' + find + ' 2>/dev/null | head -n 1)"');
    });
    return out.join("\n");
  }

  /* Reads probeScript() output. Returns the debugger to use, or what to install. */
  function parseProbe(lang, text) {
    var t = toolsFor(lang);
    if (!t) return { ok: false, reason: "This file type is not supported by the debugger." };
    var found = {};
    String(text || "").split(/\r?\n/).forEach(function (l) {
      var m = /^__MD_TOOL__:([a-z]+):(.*)$/.exec(l.trim());
      if (m) found[m[1]] = m[2].trim();
    });
    var probed = t.debuggers.concat(t.needs).every(function (n) { return n in found; });
    if (!probed) return { ok: false, reason: "The tool check did not finish.", unknown: true };
    var missing = [], tool = null;
    for (var i = 0; i < t.debuggers.length; i++) if (found[t.debuggers[i]]) { tool = t.debuggers[i]; break; }
    if (!tool) missing.push(t.debuggers[0]);
    t.needs.forEach(function (n) { if (!found[n]) missing.push(n); });
    if (missing.length) {
      var pkgs = missing.map(function (n) { return TOOLS[n].pkg; });
      return {
        ok: false, missing: missing, packages: pkgs,
        install: "pkg install -y " + pkgs.join(" "),
        reason: missing.map(function (n) { return TOOLS[n].name; }).join(" and ") +
          (missing.length > 1 ? " are" : " is") + " not installed in Termux."
      };
    }
    return { ok: true, tool: tool, bin: found[tool], compiler: found.clang || null };
  }

  // ---------------------------------------------------------------- debugger command lines

  function marker(tool, n, part) {
    var tag = "__MD:" + n + ":" + part + "__";
    if (tool === "pdb") return 'p "' + tag + '"';
    if (tool === "node") return 'exec "' + tag + '"';
    if (tool === "lldb") return "# " + tag;
    return "echo " + tag + "\\n";
  }

  var PDB_LOCALS = '!print("\\n".join("%s = %.200r" % (k, v) for k, v in sorted(locals().items()) ' +
    'if not k.startswith("__")))';

  /* node inspect has no command that lists local variables. The engine reads candidate names from
     the source and asks the paused frame for each one; names that are not in scope are skipped. */
  function nodeLocals(names) {
    var parts = (names || []).filter(function (n) { return /^[A-Za-z_$][\w$]{0,40}$/.test(n); }).slice(0, 25)
      .map(function (n) { return 'try{o.push("' + n + ' = "+f(' + n + '))}catch(e){}'; });
    return 'exec (()=>{const f=v=>{let s;try{s=typeof v==="function"?"[Function]":' +
      '(typeof v==="object"&&v!==null)||typeof v==="string"?JSON.stringify(v):String(v)}catch(e){s=String(v)}' +
      'return String(s).slice(0,100)};const o=[];' + parts.join("") +
      'return "__MDL__"+encodeURIComponent(o.join("\\n")).replace(/\'/g,"%27")})()';
  }

  /* Names declared in JavaScript source at or above a line: parameters, const/let/var, catch. */
  function jsNames(source, line) {
    var lines = String(source || "").split(/\r?\n/), seen = {}, out = [];
    var end = Math.min(lines.length, line || lines.length), start = Math.max(0, end - 400);
    function add(n) { n = n.trim().replace(/^\.\.\./, "").replace(/\s*=.*$/, ""); if (/^[A-Za-z_$][\w$]*$/.test(n) && !seen[n]) { seen[n] = 1; out.push(n); } }
    for (var i = end - 1; i >= start; i--) {
      var l = lines[i], m, re;
      re = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g; while ((m = re.exec(l))) add(m[1]);
      re = /\bfunction\b\s*[A-Za-z_$]?[\w$]*\s*\(([^)]*)\)/g; while ((m = re.exec(l))) m[1].split(",").forEach(add);
      re = /\(([^()]*)\)\s*=>/g; while ((m = re.exec(l))) m[1].split(",").forEach(add);
      re = /\b([A-Za-z_$][\w$]*)\s*=>/g; while ((m = re.exec(l))) add(m[1]);
      re = /\bcatch\s*\(\s*([A-Za-z_$][\w$]*)/g; while ((m = re.exec(l))) add(m[1]);
      re = /^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/; m = re.exec(l);
      if (m && ["if", "for", "while", "switch", "catch", "function"].indexOf(m[1]) < 0) m[2].split(",").forEach(add);
    }
    return out;
  }

  function oneLine(s) { return String(s == null ? "" : s).replace(/[\r\n]+/g, " ").trim(); }

  /* The debugger's own words for each thing the user can do. `s` is the session. */
  function words(s, kind, arg) {
    var t = s.tool, f, n;
    if (kind === "break" || kind === "clear") {
      f = arg.file; n = arg.line;
      if (!okPath(f) || !okLine(n)) return null;
      var b = baseOf(f);
      if (t === "pdb") return [(kind === "break" ? "b " : "cl ") + f + ":" + n];
      if (t === "node") return [(kind === "break" ? "sb" : "cb") + "('" + b + "', " + n + ")"];
      if (t === "lldb") return ["breakpoint " + (kind === "break" ? "set" : "clear") + " --file " + b + " --line " + n];
      return [(kind === "break" ? "break " : "clear ") + b + ":" + n];
    }
    if (kind === "continue") {
      if (!s.launched && t === "lldb") return ["process launch -i /dev/null"];
      if (!s.launched && t === "gdb") return ["run < /dev/null"];
      return [t === "pdb" || t === "node" ? "c" : "continue"];
    }
    if (kind === "over") return [t === "pdb" || t === "node" ? "n" : "next"];
    if (kind === "into") return [t === "pdb" || t === "node" ? "s" : "step"];
    if (kind === "out") return [t === "pdb" ? "r" : t === "node" ? "o" : "finish"];
    if (kind === "eval") {
      var e = oneLine(arg);
      if (!e) return null;
      if (t === "pdb") return ["p " + e];
      if (t === "node") return ["exec " + e];
      if (t === "lldb") return ["expression -- " + e];
      return ["print " + e];
    }
    if (kind === "quit") return t === "pdb" ? ["q"] : t === "node" ? [".exit"] : ["quit"];
    return null;
  }

  /* node inspect answers its own `bt` at once but answers `exec` in order, so the stack is asked
     for through exec too: otherwise it would arrive before the marker that announces it. */
  var NODE_STACK = 'exec "__MDS__"+encodeURIComponent(new Error().stack).replace(/\'/g,"%27")';

  function stackWords(s) { return [s.tool === "pdb" ? "w" : s.tool === "node" ? NODE_STACK : "bt"]; }

  function localsWords(s) {
    if (s.tool === "pdb") return [PDB_LOCALS];
    if (s.tool === "node") return [nodeLocals(jsNames(s.source))];
    if (s.tool === "lldb") return ["frame variable"];
    return ["info args", "info locals"];
  }

  // ---------------------------------------------------------------- sessions

  function createSession(o) {
    o = o || {};
    var lang = o.lang || langOf(o.file);
    if (!okId(o.id)) return { error: "Bad session id." };
    if (!LANGS[lang]) return { error: "This file type is not supported by the debugger." };
    if (!okPath(o.file) || o.file.charAt(0) !== "/")
      return { error: "The debugger needs the full path of the file, without quotes or special characters." };
    var tools = toolsFor(lang);
    var tool = o.tool || tools.debuggers[0];
    if (tools.debuggers.indexOf(tool) < 0) return { error: "That debugger does not handle " + LANGS[lang].label + "." };
    return {
      id: String(o.id), lang: lang, tool: tool, file: o.file, cwd: dirOf(o.file),
      bin: o.bin && okPath(o.bin) ? o.bin : TOOLS[tool].bins[0],
      slot: o.slot === 1 ? 1 : 0, source: o.source || "",
      breakpoints: [], launched: tool === "pdb" || tool === "node", seq: 0, pending: {}, buf: "",
      view: {
        status: "starting",        // starting, paused, running, finished, exception, stopped, killed, failed
        note: "", file: null, line: null, func: null,
        stack: [], locals: [], evals: [], output: ""
      }
    };
  }

  /* The command that starts the debugger itself, as it appears inside startScript(). */
  function launchLine(s) {
    var b = q(baseOf(s.file));
    if (s.tool === "pdb") return q(s.bin) + " -u -m pdb " + b;
    if (s.tool === "node") return "env NODE_INSPECT_RESUME_ON_START=0 " + q(s.bin) + " inspect --port=" + (NODE_PORT + s.slot) + " " + b;
    if (s.tool === "lldb") return q(s.bin) + ' --no-use-colors -o "settings set auto-confirm true" -- "$D/prog"';
    return q(s.bin) + ' -q -nx -ex "set confirm off" -ex "set pagination off" "$D/prog"';
  }

  function compileLine(s) {
    if (s.lang !== "c" && s.lang !== "cpp") return null;
    return (s.lang === "cpp" ? "clang++" : "clang") + " -g -O0 -o \"$D/prog\" " + q(baseOf(s.file));
  }

  function purpose(s) {
    var what = "Starts " + TOOLS[s.tool].name + " on " + baseOf(s.file) + " and keeps it waiting for your steps.";
    if (compileLine(s)) what = "Builds " + baseOf(s.file) + " with debug information, then s" + what.slice(1);
    return what + " Its private folder is removed when the session ends.";
  }

  /* The long job of a live session. */
  function startScript(s, opt) {
    var idle = (opt && opt.idleSecs) || IDLE_SECS, c = compileLine(s), L = [];
    L.push("D=" + sdir(s.id));
    L.push("umask 077");
    L.push('mkdir -p "$D" || { echo "__MD_FAIL__:folder"; exit 1; }');
    L.push('rm -f "$D/in"; mkfifo "$D/in" || { echo "__MD_FAIL__:pipe"; exit 1; }');
    L.push('fin() { p=$(cat "$D/pid" 2>/dev/null); if [ -n "$p" ]; then pkill -P "$p" 2>/dev/null; kill "$p" 2>/dev/null; fi; rm -rf "$D"; }');
    L.push("trap fin EXIT");
    L.push("trap 'exit 143' INT TERM HUP");
    L.push("cd " + q(s.cwd) + ' || { echo "__MD_FAIL__:cd"; exit 1; }');
    if (c) L.push(c + ' || { echo "__MD_FAIL__:build"; exit 1; }');
    L.push('exec 3<>"$D/in"');
    L.push('date +%s > "$D/last"');
    L.push(launchLine(s) + " <&3 2>&1 &");
    L.push('P=$!; echo "$P" > "$D/pid"');
    L.push('echo "__MD_READY__"');
    L.push('while kill -0 "$P" 2>/dev/null; do');
    L.push("  sleep 1");
    L.push('  now=$(date +%s); last=$(cat "$D/last" 2>/dev/null || echo "$now")');
    L.push('  if [ $((now - last)) -gt ' + idle + ' ]; then echo "__MD_IDLE__"; pkill -P "$P" 2>/dev/null; kill "$P" 2>/dev/null; break; fi');
    L.push("done");
    L.push('wait "$P"; code=$?');
    L.push('if [ -f "$D/stop" ]; then echo "__MD_STOPPED__"; else echo "__MD_EXIT__:$code"; fi');
    return L.join("\n");
  }

  /* A short job: write lines into a running session's pipe. */
  function sendScript(id, lines) {
    if (!okId(id) || !lines || !lines.length) return null;
    var L = [];
    L.push("D=" + sdir(id));
    L.push('p=$(cat "$D/pid" 2>/dev/null)');
    L.push('if [ ! -p "$D/in" ] || [ -z "$p" ] || ! kill -0 "$p" 2>/dev/null; then echo "__MD_GONE__"; exit 3; fi');
    L.push('date +%s > "$D/last"');
    L.push("printf '%s\\n' " + lines.map(q).join(" ") + ' > "$D/in"');
    L.push('echo "__MD_SENT__"');
    return L.join("\n");
  }

  function stopBody(quit) {
    return [
      'p=$(cat "$D/pid" 2>/dev/null)',
      ': > "$D/stop" 2>/dev/null',
      'if [ -n "$p" ] && kill -0 "$p" 2>/dev/null; then',
      "  ( printf '%s\\n' " + q(quit) + ' > "$D/in" ) 2>/dev/null &',
      "  w=$!; i=0",
      '  while kill -0 "$p" 2>/dev/null && [ $i -lt 15 ]; do sleep 0.1; i=$((i + 1)); done',
      '  kill "$w" 2>/dev/null',
      '  pkill -P "$p" 2>/dev/null; kill "$p" 2>/dev/null',
      '  i=0; while kill -0 "$p" 2>/dev/null && [ $i -lt 10 ]; do sleep 0.1; i=$((i + 1)); done',
      '  kill -9 "$p" 2>/dev/null',
      "fi",
      'i=0; while [ -d "$D" ] && [ $i -lt 20 ]; do sleep 0.1; i=$((i + 1)); done',
      'rm -rf "$D"'
    ];
  }

  /* Ends one session and removes its folder. Safe to run when the session is already gone. */
  function stopScript(s) {
    if (!s || !okId(s.id)) return null;
    return ["D=" + sdir(s.id)].concat(stopBody(words(s, "quit")[0]), ['echo "__MD_STOPPED__"']).join("\n");
  }

  /* Ends every session and removes every folder: for leaving the page. With onlyDead it removes
     only folders whose debugger is no longer running: for opening the page. */
  function sweepScript(onlyDead) {
    var L = ['B="$HOME/' + HOME_DIR + '"', '[ -d "$B" ] || { echo "__MD_SWEPT__:0"; exit 0; }', "n=0",
      'for D in "$B"/*; do', '  [ -d "$D" ] || continue'];
    if (onlyDead) {
      L.push('  p=$(cat "$D/pid" 2>/dev/null)');
      L.push('  if [ -n "$p" ] && kill -0 "$p" 2>/dev/null; then continue; fi');
      L.push('  rm -rf "$D"');
    } else {
      stopBody("q").forEach(function (l) { L.push("  " + l); });
    }
    L.push("  n=$((n + 1))", "done", 'rmdir "$B" 2>/dev/null', 'echo "__MD_SWEPT__:$n"');
    return L.join("\n");
  }

  // ---------------------------------------------------------------- actions

  function report(s, n) {
    return [marker(s.tool, n, "stack")].concat(stackWords(s), [marker(s.tool, n, "locals")], localsWords(s),
      [marker(s.tool, n, "end")]);
  }

  /* What to write into the pipe for one user action. Returns {n, lines, shown} or {error}.
     `shown` is the debugger command itself, for the bubble; the rest only asks for the state. */
  function action(s, kind, arg) {
    var n = ++s.seq, lines = [marker(s.tool, n, "out")], shown = [], w;
    if (kind === "start") {
      if (s.tool === "lldb") shown.push("breakpoint set --name main");
      if (s.tool === "gdb") shown.push("break main");
      (arg && arg.breakpoints || []).forEach(function (b) {
        w = words(s, "break", { file: b.file || s.file, line: b.line });
        if (w) { shown = shown.concat(w); addBreak(s, b.file || s.file, b.line); }
      });
      var moves = !s.launched;
      if (moves) shown = shown.concat(words(s, "continue"));
      if (moves && WAITS[s.tool]) { lines = lines.concat(shown); var after = report(s, n); }
      else lines = lines.concat(shown, report(s, n));
      s.launched = true;
    } else if (kind === "break" || kind === "clear") {
      var b = { file: (arg && arg.file) || s.file, line: arg && arg.line };
      w = words(s, kind, b);
      if (!w) return { error: "That breakpoint is not a valid file and line." };
      shown = w; lines = lines.concat(w, [marker(s.tool, n, "end")]);
      if (kind === "break") addBreak(s, b.file, b.line); else dropBreak(s, b.file, b.line);
    } else if (kind === "continue" || kind === "over" || kind === "into" || kind === "out") {
      shown = words(s, kind);
      if (WAITS[s.tool]) { lines = lines.concat(shown); after = report(s, n); }
      else lines = lines.concat(shown, report(s, n));
      s.launched = true; s.view.status = "running";
    } else if (kind === "eval") {
      w = words(s, "eval", arg);
      if (!w) return { error: "Type an expression first." };
      shown = w; lines = lines.concat([marker(s.tool, n, "eval")], w, [marker(s.tool, n, "end")]);
    } else if (kind === "refresh") {
      lines = lines.concat(report(s, n));
    } else return { error: "Unknown debugger action." };
    s.pending[n] = { kind: kind, arg: kind === "eval" ? oneLine(arg) : null, after: after || null };
    return { n: n, lines: lines, shown: shown };
  }

  /* node inspect runs its commands without waiting for the program to stop, so after a step the
     questions about the new state can only be written once the stop has been seen. feed() notes
     that moment; the page calls due() after feed() and writes what it returns, if anything. */
  function due(s) {
    var d = s.dueLines || null;
    s.dueLines = null;
    return d;
  }

  /* These two debuggers do not wait for the program to stop before reading their next command. */
  var WAITS = {
    node: { ready: "Break on start in ", stop: /^(break in|step in|exception in|Break on start in) /, end: /Waiting for the debugger to disconnect/,
      grep: "(break in |exception in |Waiting for the debugger)" },
    lldb: { ready: "Current executable set", stop: /^Process \d+ stopped/, end: /^Process \d+ exited/, grep: "Process [0-9]+ (stopped|exited)" }
  };

  function addBreak(s, file, line) {
    if (!s.breakpoints.some(function (b) { return b.file === file && b.line === line; }))
      s.breakpoints.push({ file: file, line: Number(line) });
  }
  function dropBreak(s, file, line) {
    s.breakpoints = s.breakpoints.filter(function (b) { return !(b.file === file && b.line === Number(line)); });
  }

  // ---------------------------------------------------------------- one pass without Core

  /* Runs the program once to a breakpoint, prints the stack and local variables, and quits.
     No pipe, no folder for Python and JavaScript; C and C++ build into a folder that is removed. */
  function snapshotScript(s, line, opt) {
    if (!okLine(line)) return null;
    var secs = (opt && opt.secs) || SNAPSHOT_SECS, n = 1, cmds = [marker(s.tool, n, "out")], c = compileLine(s), L = [];
    var was = s.launched;
    s.view.line = Number(line);
    if (s.tool === "lldb" || s.tool === "gdb") s.launched = false;
    cmds = cmds.concat(words(s, "break", { file: s.file, line: line }), words(s, "continue"), report(s, n), words(s, "quit"));
    s.launched = was; s.seq = Math.max(s.seq, n); s.pending[n] = { kind: "continue", arg: null }; s.snapshot = true;
    if (c) {
      L.push("D=" + sdir(s.id), "umask 077", 'mkdir -p "$D" || { echo "__MD_FAIL__:folder"; exit 1; }',
        "trap 'rm -rf \"$D\"' EXIT", "trap 'exit 143' INT TERM HUP");
    }
    L.push("cd " + q(s.cwd) + ' || { echo "__MD_FAIL__:cd"; exit 1; }');
    if (c) L.push(c + ' || { echo "__MD_FAIL__:build"; exit 1; }');
    L.push('echo "__MD_READY__"');
    if (WAITS[s.tool]) {
      /* node inspect drops what it is sent before it is ready, and neither it nor lldb waits for
         the program, so the lines are fed in three parts, each after the output shows the one before. */
      var say = function (a) { return "  printf '%s\\n' " + a.map(q).join(" "); };
      var go = cmds.slice(0, 3), ask = cmds.slice(3, cmds.length - 1), bye = cmds.slice(cmds.length - 1);
      if (!c) L.splice(0, 0, "D=" + sdir(s.id), "umask 077", 'mkdir -p "$D" || { echo "__MD_FAIL__:folder"; exit 1; }',
        "trap 'rm -rf \"$D\"' EXIT", "trap 'exit 143' INT TERM HUP");
      L.push('w() { i=0; while ! grep -q -E "$1" "$D/log" 2>/dev/null && [ $i -lt $2 ]; do sleep 0.1; i=$((i + 1)); done; }');
      L.push("( w " + q(WAITS[s.tool].ready) + " 100", say(go), "  w " + q(WAITS[s.tool].grep) + " " + secs * 10,
        say(ask), "  w '__MD:1:end__' 50", say(bye), ") | timeout " + secs + " " + launchLine(s) + ' 2>&1 | tee "$D/log"');
      L.push('echo "__MD_EXIT__:0"');
    } else {
      L.push("printf '%s\\n' " + cmds.map(q).join(" ") + " | timeout " + secs + " " + launchLine(s) + " 2>&1");
      L.push('echo "__MD_EXIT__:$?"');
    }
    return L.join("\n");
  }

  // ---------------------------------------------------------------- reading the output

  function clean(text) {
    return String(text).replace(/\u001b\[[0-9;?]*[A-Za-z]/g, "").replace(/[\r\b]/g, "");
  }

  var PROMPT = { pdb: /^(\(Pdb\) )+/, node: /^(debug> )+/, lldb: /^(\(lldb\) )+/, gdb: /^(\(gdb\) )+/ };

  function unprompt(tool, l) { return l.replace(PROMPT[tool], ""); }

  function parseStack(tool, lines) {
    var out = [], m;
    if (tool === "node") {
      m = /__MDS__([A-Za-z0-9%\-_.!~*()]*)/.exec(lines.join("\n"));
      if (!m) return out;
      try { lines = decodeURIComponent(m[1]).split("\n"); } catch (e) { return out; }
    }
    lines.forEach(function (l) {
      if (tool === "pdb") {
        m = /^[> ] (.+)\((\d+)\)([^()\s]+)\(\)(?:->.*)?$/.exec(l);
        if (m && !/[\\/]bdb\.py$/.test(m[1]) && m[1] !== "<string>") out.unshift({ file: m[1], line: +m[2], func: m[3] });
      } else if (tool === "node") {
        m = /^\s*at (?:(.+?) \()?((?:file:\/\/)?\/[^()]*?):(\d+):\d+\)?$/.exec(l);
        if (m && !/^eval\b/.test(m[1] || "")) {
          var fn = (m[1] || "").replace(/^(?:Object|Module)\./, "").replace(/^async /, "");
          out.push({ file: m[2].replace(/^file:\/\//, ""), line: +m[3], func: !fn || fn === "<anonymous>" ? "(top level)" : fn });
        }
      } else if (tool === "lldb") {
        m = /^\s*\*?\s*frame #\d+: \S+ (?:\S+`)?(.+?)(?: at ([^:\s]+):(\d+)(?::\d+)?)?$/.exec(l);
        if (m && m[2]) out.push({ file: m[2], line: +m[3], func: m[1].replace(/\(.*$/, "") });
      } else {
        m = /^#\d+\s+(?:0x[0-9a-f]+ in )?(\S+) \(.*\) at ([^:\s]+):(\d+)$/.exec(l);
        if (m) out.push({ file: m[2], line: +m[3], func: m[1] });
      }
    });
    return out;
  }

  function parseLocals(tool, lines) {
    var out = [], m;
    if (tool === "node") {
      m = /__MDL__([A-Za-z0-9%\-_.!~*()]*)/.exec(lines.join("\n"));
      if (!m || !m[1]) return out;
      var text; try { text = decodeURIComponent(m[1]); } catch (e) { return out; }
      lines = text.split("\n");
    }
    lines.forEach(function (l) {
      if (tool === "lldb") m = /^\((.+?)\) ([A-Za-z_]\w*) = (.*)$/.exec(l);
      else m = /^([A-Za-z_$][\w$]*) = (.*)$/.exec(l);
      if (!m) return;
      if (tool === "lldb") out.push({ name: m[2], value: m[3], type: m[1] });
      else out.push({ name: m[1], value: m[2] });
    });
    return out;
  }

  /* What the lines after a step say about the program, apart from where it is. */
  function parseOut(s, lines) {
    var text = lines.join("\n"), t = s.tool, m;
    if (/signal 9\b|SIGKILL|\bKilled\b/.test(text)) return { status: "killed", note: STOPPED_BY_ANDROID };
    if (t === "pdb") {
      if (/^--Return--$/m.test(text)) return { hint: "The function is about to return. Step once more to reach the caller." };
      if (/The program finished and will be restarted/.test(text)) return { status: "finished", note: "The program finished." };
      if ((m = /The program exited via sys\.exit\(\)\. Exit status: (\S+)/.exec(text))) return { status: "finished", note: "The program exited with status " + m[1] + "." };
      if (/Uncaught exception\. Entering post mortem debugging/.test(text)) {
        var e = /^([A-Za-z_][\w.]*(?:Error|Exception|Exit|Interrupt|Warning)[^\n]*)$/m.exec(text);
        return { status: "exception", note: e ? e[1] : "The program raised an exception." };
      }
    } else if (t === "node") {
      if (/Waiting for the debugger to disconnect/.test(text)) return { status: "finished", note: "The program finished." };
      if (/address already in use|EADDRINUSE/.test(text)) return { status: "failed", note: "The port node inspect needs is already in use." };
      if ((m = /(?:^|\n)(?:exception|Uncaught) in /.test(text))) return { status: "exception", note: "The program threw an exception." };
    } else if (t === "lldb") {
      if ((m = /Process \d+ exited with status = (-?\d+)/.exec(text))) return { status: "finished", note: "The program exited with status " + m[1] + "." };
      if ((m = /stop reason = signal (SIG[A-Z0-9]+)/.exec(text))) return { status: "exception", note: "The program received " + m[1] + "." };
      if ((m = /stop reason = (EXC_[A-Z_]+[^\n]*)/.exec(text))) return { status: "exception", note: "The program stopped: " + m[1] + "." };
      if ((m = /error: (?!Command requires|invalid (?:process|thread|frame)|no modules)([^\n]+)/.exec(text))) return { warn: m[1] };
    } else {
      if (/exited normally\]/.test(text)) return { status: "finished", note: "The program exited with status 0." };
      if ((m = /exited with code (\d+)\]/.exec(text))) return { status: "finished", note: "The program exited with status " + Number(m[1]) + "." };
      if ((m = /Program received signal (SIG[A-Z0-9]+)/.exec(text))) return { status: "exception", note: "The program received " + m[1] + "." };
      if ((m = /Program terminated with signal (SIG[A-Z0-9]+)/.exec(text))) return { status: "finished", note: "The program was ended by " + m[1] + "." };
    }
    return {};
  }

  function evalValue(tool, lines) {
    var keep = lines.filter(function (l) { return l.trim() !== ""; });
    if (tool === "lldb") keep = keep.filter(function (l) { return !/^expression -- /.test(l); });
    var v = keep.join("\n").trim();
    if (tool === "gdb") v = v.replace(/^\$\d+ = /, "");
    if (tool === "lldb") v = v.replace(/^\((.+?)\) \$\d+ = /, "");
    return v;
  }

  var MARK = /__MD:(\d+):([a-z]+)__/;

  /* Takes a new piece of the session's output. Returns true when the view changed. */
  function feed(s, chunk) {
    if (!chunk) return false;
    s.buf += clean(chunk);
    var was = !!s.ready;
    if (!s.ready) {
      if (s.tool === "pdb") s.ready = /\(Pdb\) $/.test(s.buf);
      else if (s.tool === "node") { if (/Break on start in /.test(s.buf)) s.sawStart = true; s.ready = !!s.sawStart && /debug> $/.test(s.buf); }
      else if (s.tool === "lldb") s.ready = /Current executable set to[^\n]*\n/.test(s.buf);
      else s.ready = /\(gdb\) $/.test(s.buf);
    }
    var cut = s.buf.lastIndexOf("\n");
    if (cut < 0) return s.ready !== was;
    var lines = s.buf.slice(0, cut).split("\n");
    s.buf = s.buf.slice(cut + 1);
    var v = s.view, changed = s.ready !== was;
    if (!s.cur) s.cur = { n: 0, part: "boot", lines: [] };

    function close() {
      var c = s.cur, p = s.pending[c.n];
      if (c.part === "out") {
        var o = parseOut(s, c.lines), prog = c.lines.filter(function (l) { return !isNoise(s.tool, l); });
        if (prog.length) v.output += prog.join("\n") + "\n";
        s.hint = "";
        if (o.status) { v.status = o.status; v.note = o.note; s.ended = true; }
        else if (o.warn) v.note = o.warn;
        else if (o.hint) s.hint = o.hint;
      } else if (c.part === "stack") {
        if (!s.ended) {
          var st = parseStack(s.tool, c.lines);
          v.stack = st;
          if (st.length) { v.file = st[0].file; v.line = st[0].line; v.func = st[0].func; v.status = "paused"; if (!p || p.kind !== "refresh") v.note = s.hint || ""; }
          else if (v.status === "running" || v.status === "starting") { v.status = "failed"; v.note = "The debugger did not report where the program is."; }
        } else v.stack = s.tool === "pdb" && v.status === "exception" ? parseStack(s.tool, c.lines) : [];
      } else if (c.part === "locals") {
        v.locals = s.ended && v.status !== "exception" ? [] : parseLocals(s.tool, c.lines);
      } else if (c.part === "eval") {
        v.evals.push({ expr: p ? p.arg : "", value: evalValue(s.tool, c.lines) });
        if (v.evals.length > 50) v.evals.shift();
      }
      changed = true;
    }

    lines.forEach(function (raw) {
      var m;
      if ((m = /^__MD_([A-Z]+)__(?::(.*))?$/.exec(unprompt(s.tool, raw).trim()))) {
        close(); s.cur = { n: 0, part: "idle", lines: [] };
        control(s, m[1], m[2]); changed = true; return;
      }
      var l = unprompt(s.tool, raw);
      if ((m = MARK.exec(l)) && isMarkerLine(s.tool, l)) {
        close();
        var n = +m[1], part = m[2];
        if (part === "end") { delete s.pending[n]; s.cur = { n: n, part: "idle", lines: [] }; }
        else s.cur = { n: n, part: part, lines: [] };
        return;
      }
      var w = WAITS[s.tool], pn = null, pk;
      if (w) for (pk in s.pending) if (s.pending[pk].after) pn = s.pending[pk];
      if (s.tool === "node" && /^< /.test(l)) {
        /* node inspect marks what the program printed with "< ". Its answer to a marker can arrive
           after that output, so program output is taken wherever it appears. */
        l = l.slice(2);
        if (w.end.test(l)) {
          v.status = "finished"; v.note = "The program finished."; s.ended = true; changed = true;
          v.stack = []; v.locals = [];
          if (pn) delete s.pending[pk];
        } else if (!isNoise("node", l)) { v.output += l + "\n"; changed = true; }
        return;
      }
      s.cur.lines.push(l);
      if (pn) {
        if (w.stop.test(l)) { s.dueLines = pn.after; pn.after = null; }
        else if (w.end.test(l)) { var done = s.cur.n; close(); delete s.pending[pk]; s.cur = { n: done, part: "idle", lines: [] }; }
      }
    });
    return changed;
  }

  function isMarkerLine(tool, l) {
    l = l.trim();
    if (tool === "pdb" || tool === "node") return /^'__MD:\d+:[a-z]+__'$/.test(l);
    if (tool === "lldb") return /^# __MD:\d+:[a-z]+__$/.test(l);
    return /^__MD:\d+:[a-z]+__$/.test(l);
  }

  /* Lines the debugger prints about itself, as opposed to what the program printed. */
  function isNoise(tool, l) {
    if (l.trim() === "") return true;
    if (tool === "pdb") return /^(> .+\(\d+\).*\(\)|-> |--Return--|--Call--|Breakpoint \d+ at |Deleted breakpoint|The program finished|Uncaught exception|Running 'cont'|Post mortem debugger)/.test(l);
    if (tool === "node") return /^(break in |step in |Break on start in |exception in |[ >*]\s*\d+ |Debugger (listening|attached|ending)|For help, see|connecting to |Waiting for the debugger|ok$)/.test(l);
    if (tool === "lldb") return /^(Process \d+ |\* thread #|\s+frame #|\s*-?>?\s*\d+\s|\s+\^|Breakpoint \d+:|\d+ breakpoints? cleared|\d+: file = |target create|Current executable set|settings set|breakpoint |process launch|next$|step$|finish$|continue$|Return value:)/.test(l);
    return /^(Breakpoint \d+|Starting program|Reading symbols|\[Thread debugging|Using host libthread|\[Inferior \d+|Run till exit|Deleted breakpoint|Continuing\.|\d+\t|0x[0-9a-f]+ in |Value returned|[A-Za-z_]\w* \(.*\) at \S+:\d+$)/.test(l);
  }

  function control(s, word, rest) {
    var v = s.view;
    if (word === "READY") { if (v.status === "starting") v.note = ""; }
    else if (word === "FAIL") {
      v.status = "failed";
      v.note = rest === "build" ? "The build failed. The compiler's messages are in the output." :
        rest === "cd" ? "The file's folder could not be opened." : "The session's private folder could not be prepared.";
    } else if (word === "IDLE") { v.status = "stopped"; v.note = "The session was idle too long and was stopped."; s.ended = true; }
    else if (word === "STOPPED") { if (!s.ended) { v.status = "stopped"; v.note = "Stopped."; } s.ended = true; }
    else if (word === "EXIT") {
      var code = parseInt(rest, 10);
      if (code === 137) { v.status = "killed"; v.note = STOPPED_BY_ANDROID; }
      else if (s.snapshot && code === 124) { v.status = "stopped"; v.note = "The run took too long and was stopped."; }
      else if (v.status === "paused" && s.snapshot) { /* a one-pass run ends by design: keep what it showed */ }
      else if (v.status === "running" || v.status === "starting" || v.status === "paused") {
        v.status = v.status === "paused" ? "stopped" : "failed";
        v.note = v.status === "stopped" ? "The debugger ended." : "The debugger ended before it reached a stop (exit status " + code + ").";
      }
      s.ended = true;
    }
  }

  /* The session's job ended and nothing said why: the whole job was taken away. On Android that
     is the system ending background work, not the user's program crashing. */
  function jobLost(s) {
    if (s.ended) return false;
    s.ended = true; s.view.status = "killed"; s.view.note = STOPPED_BY_ANDROID;
    return true;
  }

  // ---------------------------------------------------------------- entry point

  var opener = null;

  /* Diagnose and the code check call this: MeridianDebug.open({file, line, lang}).
     Returns true when the debugger page took it. The page registers itself with onOpen(). */
  function open(req) {
    req = req || {};
    var out = { file: String(req.file || ""), line: okLine(req.line) ? Number(req.line) : null, lang: req.lang || langOf(req.file) };
    if (!opener) return false;
    opener(out);
    return true;
  }
  function onOpen(fn) { opener = typeof fn === "function" ? fn : null; }

  root.MeridianDebug = {
    LIMIT: LIMIT, HOME_DIR: HOME_DIR, IDLE_SECS: IDLE_SECS, STOPPED_BY_ANDROID: STOPPED_BY_ANDROID,
    LANGS: LANGS, TOOLS: TOOLS,
    langOf: langOf, toolsFor: toolsFor, probeScript: probeScript, parseProbe: parseProbe,
    createSession: createSession, purpose: purpose, startScript: startScript, sendScript: sendScript,
    stopScript: stopScript, sweepScript: sweepScript, snapshotScript: snapshotScript,
    action: action, due: due, feed: feed, jobLost: jobLost, jsNames: jsNames,
    open: open, onOpen: onOpen
  };
})(typeof window !== "undefined" ? window : globalThis);
