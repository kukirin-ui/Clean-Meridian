/* Meridian Sandbox: runs generated programs in Termux for the generator, Diagnose and Code on request.
   No native bridge of its own: every step is a quiet job through Parallel's existing job runner in index.html
   (jobOpen / jobPoll / jobCancel). With Meridian Core that runner gives one Core job per command (MeridianWork termux), so
   two sessions can run side by side; without Core it is Parallel's one Termux slot, so only one session runs at a time.

   A session:
     1. upload  files go to ~/meridian-sandbox/gen/run-<id>/in as base64, in jobs of at most CHUNK characters
                (Parallel's runner refuses a command over 100 000 characters, and a 5000-line file is bigger than that);
     2. run     one job installs ~/.meridian/sandbox/run.sh when it is missing or outdated, then runs it. run.sh (POSIX sh)
                unpacks the files into run-<id>/src, sets ulimits, builds and runs under timeout, prints one framed result
                (stdout capped, stderr head+tail) and wipes run-<id> whatever happens.
   Core keeps only the last 40 000 characters of a job's output, so the framed result is kept under ~36 000 characters:
   stdout is capped at OUT_CAP bytes. A program that prints more than that cannot be verified (verify says so).

   Isolation, plainly: ulimit (data memory, CPU time, file size, processes where the shell allows it), a timeout that
   kills the whole process group, a private folder that is wiped, stdin from /dev/null. There is NO network isolation and
   no filesystem jail: without root, Termux cannot cut a process off the network or hide the rest of $HOME from it.
   Generated programs are deterministic and make no network calls by contract; that contract is the only guard.

   API (window.MeridianSandbox), per docs in /home/claude/gen-contract.md:
     run({ lang, files: [{ path, text }], build, cmd, timeoutS, memMB, buildTimeoutS? })
       -> Promise<{ ok, exit, out, err, ms, timedOut, phase: "build"|"run", cut, error? }>
          error is set only when the Sandbox itself could not run (no Termux, runner busy too long, bad input).
     verify(caseObj, fixedFiles) -> Promise<{ pass, out, err, ms, diff, exit, timedOut, error? }>
     keep(caseObj, fixedFiles)   -> Promise<{ ok, path, error? }>   copies clean, broken, fixed and case.json to proven/<id>/
     sessions() -> { running, queued, limit }      installed() -> Promise<{ python: bool, ... }>
     tools() -> Promise<{ <tool>: "<version line>" }>   setLimit(n) (1 or 2; the premium switch uses it)
     timeouts(lang, lines) -> { build, run }        the size-scaled defaults run() uses
     job(cmd, maxMs) -> Promise<{ out, code }>      one job through Parallel's runner (no session slot; for short reads) */
(function (W) {
  "use strict";

  var VERSION = 3;   /* 3.0.20: run.sh probes Java, Kotlin, Perl and PHP too */
  var LIMIT = 4;                 /* sessions at once (2.6.13: 4, so templates, the debugger and model wakes do not queue); without Core the runner itself allows only 1 */
  var CHUNK = 60000;             /* characters of base64 per upload job, well under the runner's 100 000 */
  var OUT_CAP = 22000;           /* stdout bytes kept: base64 of it plus stderr must stay under Core's 40 000 */
  var ERR_CAP = 2400;            /* stderr bytes kept (head and tail) */
  var BUSY_WAIT_MS = 180000;     /* how long to wait for Parallel's one runner when another job holds it */
  var LANGS = ["python", "c", "cpp", "javascript", "typescript", "bash", "go", "rust", "lua", "ruby", "java", "kotlin", "perl", "php"];

  /* Build time grows with size; a 5000-line C++ or Rust file takes minutes on a phone. [base seconds, per 1000 lines] */
  var BUILD_T = { c: [30, 12], cpp: [60, 30], rust: [90, 45], go: [45, 15], typescript: [45, 15], java: [60, 20], kotlin: [180, 60] };
  var BUILD_MEM = { cpp: 1536, rust: 1536, go: 1024, typescript: 1024, c: 768, java: 1024, kotlin: 2048 };

  /* ---------- run.sh: installed into ~/.meridian/sandbox/run.sh. Line 2 carries the version the JS checks. ---------- */
  var RUN_SH = [
    "#!/bin/sh",
    "# meridian-sandbox " + VERSION,
    "# Runs one Meridian Sandbox session. Written by Parallel (meridian-sandbox.js); a newer Parallel replaces it.",
    "# NO network isolation: without root Termux cannot take a process off the network. Limits are ulimit + timeout only.",
    "#   sh run.sh run  <id> <key> <buildS> <runS> <memMB> <buildMemMB> <outCap> <errCap>",
    "#   sh run.sh keep <id> <key> <caseId>      move the uploaded files to proven/<caseId>",
    "#   sh run.sh tools <key>                   which language tools exist, with their version line",
    "#   sh run.sh wipe <id>",
    "BASE=\"$HOME/meridian-sandbox/gen\"",
    "mode=$1",
    "okword() { case \"$1\" in ''|*[!A-Za-z0-9_-]*) return 1;; esac; return 0; }",
    "num() { case \"$1\" in ''|*[!0-9]*) echo \"$2\";; *) echo \"$1\";; esac; }",
    "now() { t=$(date +%s%N 2>/dev/null); case \"$t\" in ''|*[!0-9]*) echo $(( $(date +%s) * 1000 ));; *) echo $(( t / 1000000 ));; esac; }",
    "have() { command -v \"$1\" >/dev/null 2>&1; }",
    "",
    "if [ \"$mode\" = tools ]; then",
    "  KEY=$2; okword \"$KEY\" || exit 2",
    "  ver() { \"$@\" 2>&1 | head -n 1 | tr -d '\\r' | cut -c1-90; }",
    "  pick() { for b in \"$@\"; do have \"$b\" && { echo \"$b\"; return; }; done; }",
    "  line() { if [ -n \"$2\" ]; then echo \"T $1 $2 $(ver \"$2\" $3)\"; else echo \"T $1 -\"; fi; }",
    "  echo \"__MSB${KEY}_BEGIN__\"",
    "  line python \"$(pick python3 python)\" --version",
    "  line c \"$(pick clang gcc cc)\" --version",
    "  line cpp \"$(pick clang++ g++ c++)\" --version",
    "  line javascript \"$(pick node)\" --version",
    "  ts=$(pick tsc tsx)",
    "  if [ -n \"$ts\" ]; then line typescript \"$ts\" --version",
    "  elif have node && node --experimental-strip-types -e 0 >/dev/null 2>&1; then echo \"T typescript node $(ver node --version) (strip types)\"",
    "  else echo \"T typescript -\"; fi",
    "  line bash \"$(pick bash)\" --version",
    "  g=$(pick go); if [ -n \"$g\" ]; then line go go version; else echo \"T go -\"; fi",
    "  line rust \"$(pick rustc)\" --version",
    "  line lua \"$(pick lua5.4 lua lua5.3 luajit)\" -v",
    "  line ruby \"$(pick ruby)\" --version",
    "  line java \"$(pick javac)\" -version",
    "  line kotlin \"$(pick kotlinc)\" -version",
    "  if have perl; then echo \"T perl perl $(perl -e 'print $^V')\"; else echo 'T perl -'; fi",
    "  line php \"$(pick php)\" -v",
    "  have timeout && echo 'T timeout timeout' || echo 'T timeout -'",
    "  echo \"__MSB${KEY}_END__\"",
    "  exit 0",
    "fi",
    "",
    "ID=$2; okword \"$ID\" || { echo 'bad session id'; exit 2; }",
    "D=\"$BASE/run-$ID\"",
    "if [ \"$mode\" = wipe ]; then rm -rf \"$D\"; exit 0; fi",
    "KEY=$3; okword \"$KEY\" || { echo 'bad key'; exit 2; }",
    "trap 'rm -rf \"$D\"' EXIT",
    "trap 'exit 130' INT TERM HUP",
    "mkdir -p \"$BASE\"",
    "# Folders left by a session Android killed are removed once they are 3 hours old (no session lasts that long).",
    "find \"$BASE\" -maxdepth 1 -type d -name 'run-*' -mmin +180 -exec rm -rf {} + 2>/dev/null",
    "[ -d \"$D/in\" ] || { echo 'nothing was uploaded'; exit 3; }",
    "rm -rf \"$D/src\" \"$D/tmp\"; mkdir -p \"$D/src\" \"$D/tmp\" || exit 3",
    "# Unpack: each file is <n>.path (base64 of a relative path) and <n>.data (base64 of its text).",
    "for p in \"$D\"/in/*.path; do",
    "  [ -f \"$p\" ] || continue",
    "  rel=$(base64 -d < \"$p\") || { echo 'bad path'; exit 3; }",
    "  case \"$rel\" in ''|/*|*..*|*[!A-Za-z0-9._/-]*) echo \"refused path: $rel\"; exit 3;; esac",
    "  mkdir -p \"$(dirname \"$D/src/$rel\")\" && base64 -d < \"${p%.path}.data\" > \"$D/src/$rel\" || { echo \"could not write $rel\"; exit 3; }",
    "done",
    "",
    "if [ \"$mode\" = keep ]; then",
    "  CID=$4; okword \"$CID\" || { echo 'bad case id'; exit 2; }",
    "  P=\"$BASE/proven/$CID\"",
    "  mkdir -p \"$BASE/proven\" && rm -rf \"$P\" && mv \"$D/src\" \"$P\" || { echo 'could not keep'; exit 4; }",
    "  echo \"__MSB${KEY}_KEPT__\"",
    "  exit 0",
    "fi",
    "[ \"$mode\" = run ] || { echo \"unknown mode $mode\"; exit 2; }",
    "",
    "BT=$(num \"$4\" 60); RT=$(num \"$5\" 10); MEM=$(num \"$6\" 512); BMEM=$(num \"$7\" 1024); OCAP=$(num \"$8\" 22000); ECAP=$(num \"$9\" 2400)",
    "BUILD=$(base64 -d < \"$D/in/build\" 2>/dev/null)",
    "CMD=$(base64 -d < \"$D/in/cmd\" 2>/dev/null)",
    "[ -n \"$CMD\" ] || { echo 'no run command'; exit 3; }",
    "have timeout || { echo 'timeout is missing: pkg install coreutils'; exit 3; }",
    "export TMPDIR=\"$D/tmp\"",
    "cd \"$D/src\" || exit 3",
    "# One phase in a subshell, so its limits do not touch this script. -d is the data limit (KB): unlike -v it does not",
    "# break Node or Go, which reserve big address ranges they never use. -f is in 512-byte blocks under dash (64 MB).",
    "# -u (bash) or -p (dash) caps processes and threads; Termux counts all of its own processes against it.",
    "phase() {",
    "  ( ulimit -c 0 2>/dev/null; ulimit -d $(( $3 * 1024 )) 2>/dev/null; ulimit -t $4 2>/dev/null; ulimit -f 131072 2>/dev/null",
    "    ulimit -u $5 2>/dev/null || ulimit -p $5 2>/dev/null",
    "    exec timeout -k 3 \"$2\" sh -c \"$1\" </dev/null )",
    "}",
    "emit() {",
    "  ob=$(wc -c < \"$3\" | tr -d ' '); eb=$(wc -c < \"$4\" | tr -d ' ')",
    "  echo \"__MSB${KEY}_BEGIN__\"",
    "  echo \"phase=$1\"; echo \"exit=$2\"; echo \"timedout=$5\"; echo \"ms=$6\"; echo \"outbytes=$ob\"; echo \"errbytes=$eb\"",
    "  echo \"__MSB${KEY}_OUT__\"",
    "  head -c \"$OCAP\" \"$3\" | base64",
    "  echo \"__MSB${KEY}_ERR__\"",
    "  if [ \"$eb\" -le \"$ECAP\" ]; then base64 < \"$4\"",
    "  else { head -c $(( ECAP / 3 )) \"$4\"; printf '\\n[... stderr cut ...]\\n'; tail -c $(( ECAP * 2 / 3 )) \"$4\"; } | base64; fi",
    "  echo \"__MSB${KEY}_END__\"",
    "}",
    "if [ -n \"$BUILD\" ]; then",
    "  t0=$(now)",
    "  phase \"$BUILD\" \"$BT\" \"$BMEM\" $(( BT * 4 )) 512 > \"$D/bo\" 2> \"$D/be\"; rc=$?",
    "  t1=$(now)",
    "  if [ $rc -ne 0 ]; then",
    "    to=0; [ $rc -eq 124 ] || [ $rc -eq 137 ] && to=1",
    "    cat \"$D/bo\" >> \"$D/be\"; : > \"$D/bo\"",
    "    emit build $rc \"$D/bo\" \"$D/be\" $to $(( t1 - t0 ))",
    "    exit 0",
    "  fi",
    "fi",
    "t0=$(now)",
    "phase \"$CMD\" \"$RT\" \"$MEM\" $(( RT + 2 )) 256 > \"$D/ro\" 2> \"$D/re\"; rc=$?",
    "t1=$(now)",
    "to=0; [ $rc -eq 124 ] && to=1; [ $rc -eq 137 ] && [ $(( t1 - t0 )) -ge $(( RT * 1000 )) ] && to=1",
    "emit run $rc \"$D/ro\" \"$D/re\" $to $(( t1 - t0 ))",
    "exit 0",
    ""
  ].join("\n");

  /* ---------- small helpers ---------- */
  function b64(s) {   /* UTF-8 text -> base64 */
    var bytes = (typeof TextEncoder !== "undefined") ? new TextEncoder().encode(String(s)) : null, bin = "";
    if (bytes) { for (var i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)); }
    else bin = unescape(encodeURIComponent(String(s)));
    return btoa(bin);
  }
  function unb64(s) {   /* base64 -> UTF-8 text (bad bytes become U+FFFD instead of throwing) */
    var bin = ""; try { bin = atob(String(s || "").replace(/[^A-Za-z0-9+\/=]/g, "")); } catch (e) { return ""; }
    if (typeof TextDecoder !== "undefined") { var a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new TextDecoder("utf-8").decode(a); }
    try { return decodeURIComponent(escape(bin)); } catch (e) { return bin; }
  }
  function randomKey() {
    var s = ""; try { var a = new Uint8Array(5); (W.crypto || crypto).getRandomValues(a); for (var i = 0; i < a.length; i++) s += ("0" + a[i].toString(16)).slice(-2); }
    catch (e) { s = Math.floor(Math.random() * 0xffffffffff).toString(16); }
    return s;
  }
  var seq = 0;
  function newId() { return Date.now().toString(36) + (++seq).toString(36) + randomKey().slice(0, 4); }
  function okPath(p) { p = String(p || ""); return p.length > 0 && p.length < 200 && p.charAt(0) !== "/" && p.indexOf("..") < 0 && /^[A-Za-z0-9._\/-]+$/.test(p); }
  function okCaseId(id) { return /^[A-Za-z0-9_-]{1,64}$/.test(String(id || "")); }
  function lineCount(files) { var n = 0; (files || []).forEach(function (f) { n += String(f.text || "").split("\n").length; }); return n; }
  function clampInt(v, lo, hi, dflt) { v = Math.round(Number(v)); return isFinite(v) && v > 0 ? Math.max(lo, Math.min(hi, v)) : dflt; }

  function timeouts(lang, lines) {
    var k = Math.max(1, Number(lines) || 1) / 1000, b = BUILD_T[lang] || [30, 10];
    return { build: Math.round(b[0] + b[1] * k), run: Math.round(10 + 4 * k) };
  }

  /* ---------- Parallel's job runner (index.html). Looked up on each call: the page defines it after this file loads. ---------- */
  function host() {
    if (typeof W.jobOpen !== "function" || typeof W.jobPoll !== "function") return null;
    return { open: W.jobOpen, poll: W.jobPoll, cancel: W.jobCancel, core: typeof W.pjCore === "function" ? W.pjCore : function () { return false; } };
  }
  function coreOn() { var h = host(); try { return !!(h && h.core()); } catch (e) { return false; } }
  var REASONS = { busy: "Termux is busy with another command.", full: "Too many commands are running.", missing: "Termux is not installed.",
                  setup: "Termux is not connected to Parallel yet (Setup).", permission: "Android has not allowed Parallel to run Termux commands." };

  /* One job: resolves { out, code } when it ends; rejects when it cannot start or runs past maxMs (then it is cancelled). */
  function runJob(cmd, maxMs) {
    return new Promise(function (resolve, reject) {
      var h = host(); if (!h) { reject(new Error("Parallel's Termux runner is not on this page.")); return; }
      var t0 = Date.now(), handle = null, timer = 0, started = 0;
      (function open() {
        var r; try { r = h.open(cmd, null, {}); } catch (e) { r = String(e && e.message || e); }
        if (r && typeof r === "object") { handle = r; handle.kind = "sandbox"; started = Date.now(); timer = setInterval(poll, 400); return; }
        if (r === "busy" && Date.now() - t0 < BUSY_WAIT_MS) { setTimeout(open, 900); return; }
        reject(new Error(REASONS[r] || String(r || "Termux did not take the job.")));
      })();
      function poll() {
        var st = null; try { st = JSON.parse(h.poll(handle)); } catch (e) { st = null; }
        if (st && st.done) { clearInterval(timer); resolve({ out: String(st.out || "").replace(/\r/g, ""), code: Number(st.code) }); return; }
        if (Date.now() - started > maxMs) { clearInterval(timer); try { h.cancel(handle); } catch (e) { } reject(new Error("The Sandbox job ran past its time limit and was stopped.")); }
      }
    });
  }

  /* ---------- sessions: at most LIMIT at once (1 without Core), the rest wait in order ---------- */
  var running = 0, queue = [], cap = LIMIT;
  function limit() { return Math.min(cap, coreOn() ? LIMIT : 1); }
  function pump() {
    while (queue.length && running < limit()) {
      var t = queue.shift(); running++;
      Promise.resolve().then(t.fn).then(t.resolve, t.reject).then(function () { running--; pump(); }, function () { running--; pump(); });
    }
  }
  function session(fn) { return new Promise(function (resolve, reject) { queue.push({ fn: fn, resolve: resolve, reject: reject }); pump(); }); }

  /* ---------- the jobs of one session ---------- */
  var INSTALL_CHECK = "S=\"$HOME/.meridian/sandbox/run.sh\"\n" +
    "if [ \"$(sed -n 2p \"$S\" 2>/dev/null)\" != '# meridian-sandbox " + VERSION + "' ]; then mkdir -p \"$HOME/.meridian/sandbox\" && printf %s '" + b64(RUN_SH) + "' | base64 -d > \"$S.$$\" && mv \"$S.$$\" \"$S\" || { echo 'could not install run.sh'; exit 5; }; fi\n";
  function inDir(id) { return "\"$HOME/meridian-sandbox/gen/run-" + id + "/in\""; }

  /* Upload: pieces of every file's base64, packed into jobs of at most CHUNK characters. */
  function upload(id, key, files, maxMs) {
    var jobs = [], cur = [], size = 0;
    function flush() { if (cur.length) jobs.push(cur); cur = []; size = 0; }
    files.forEach(function (f, n) {
      var data = b64(f.text), first = true;
      if (!data.length) { cur.push("printf %s '" + b64(f.path) + "' > \"$d/" + n + ".path\" && : > \"$d/" + n + ".data\""); return; }
      for (var i = 0; i < data.length; i += CHUNK) {
        var piece = data.slice(i, i + CHUNK);
        if (size + piece.length > CHUNK) flush();
        cur.push((first ? "printf %s '" + b64(f.path) + "' > \"$d/" + n + ".path\" && : > \"$d/" + n + ".data\" && " : "") + "printf %s '" + piece + "' >> \"$d/" + n + ".data\"");
        size += piece.length; first = false;
      }
    });
    flush();
    var p = Promise.resolve();
    jobs.forEach(function (lines, j) {
      var mark = "__MSB" + key + "_UP" + j + "__";
      var cmd = "d=" + inDir(id) + "\nmkdir -p \"$d\" || exit 3\n" + lines.join(" || exit 3\n") + " || exit 3\necho " + mark + "\n";
      p = p.then(function () { return runJob(cmd, maxMs); }).then(function (r) { if (r.out.indexOf(mark) < 0) throw new Error("The files did not reach Termux: " + tail(r.out, 200)); });
    });
    return p;
  }
  function tail(s, n) { s = String(s || "").trim(); return s.length > n ? "..." + s.slice(-n) : s; }
  function wipe(id) { return runJob("sh \"$HOME/.meridian/sandbox/run.sh\" wipe " + id + " 2>/dev/null; rm -rf \"$HOME/meridian-sandbox/gen/run-" + id + "\"", 30000).catch(function () { }); }

  /* the framed block run.sh printed, or null */
  function frame(out, key) {
    var b = "__MSB" + key + "_", i = out.lastIndexOf(b + "BEGIN__"), j = out.lastIndexOf(b + "END__");
    if (i < 0 || j < i) return null;
    return out.slice(i + b.length + 7, j);
  }
  function parseRun(out, key) {
    var f = frame(out, key); if (f == null) return null;
    var b = "__MSB" + key + "_", io = f.indexOf(b + "OUT__"), ie = f.indexOf(b + "ERR__");
    if (io < 0 || ie < io) return null;
    var head = {}; f.slice(0, io).split("\n").forEach(function (l) { var m = /^(\w+)=(.*)$/.exec(l.trim()); if (m) head[m[1]] = m[2]; });
    var out1 = unb64(f.slice(io + b.length + 5, ie)), err1 = unb64(f.slice(ie + b.length + 5));
    var ob = Number(head.outbytes) || 0;
    return { phase: head.phase === "build" ? "build" : "run", exit: Number(head.exit), timedOut: head.timedout === "1", ms: Number(head.ms) || 0,
             out: out1, err: err1, cut: ob > OUT_CAP, outBytes: ob };
  }
  function fail(msg, ms) { return { ok: false, exit: null, out: "", err: String(msg), ms: ms || 0, timedOut: false, phase: "build", cut: false, error: String(msg) }; }
  function auditEvent(event) {
    try {
      var fn = W.MeridianDiag && W.MeridianDiag.fix && W.MeridianDiag.fix.recordAudit;
      if (typeof fn !== "function") return Promise.resolve({ ok: false, error: "The repair audit service is unavailable." });
      return Promise.resolve(fn(event)).then(function (r) {
        return r && r.ok === true ? r : { ok: false, error: r && r.error || "The audit event was not persisted." };
      }, function (e) { return { ok: false, error: String(e && e.message || e) }; });
    } catch (e) { return Promise.resolve({ ok: false, error: String(e && e.message || e) }); }
  }
  function sha256Hex(value) {
    if (!W.crypto || !W.crypto.subtle || typeof W.TextEncoder !== "function") return Promise.reject(new Error("WebCrypto SHA-256 is unavailable."));
    return W.crypto.subtle.digest("SHA-256", new W.TextEncoder().encode(String(value == null ? "" : value))).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    });
  }

  function normFiles(files) {
    var out = [], seen = {};
    for (var i = 0; i < (files || []).length; i++) {
      var f = files[i] || {}, p = String(f.path || "").replace(/^\.\//, "");
      if (!okPath(p)) return { error: "Refused file path: " + JSON.stringify(f.path) + " (relative paths of letters, digits, . _ - / only)." };
      if (seen[p]) return { error: "The same file is listed twice: " + p };
      seen[p] = 1; out.push({ path: p, text: String(f.text == null ? "" : f.text) });
    }
    return out.length ? { files: out } : { error: "No files to run." };
  }

  /* ---------- public API ---------- */
  function run(o) {
    o = o || {};
    var t0 = Date.now();
    if (LANGS.indexOf(o.lang) < 0) return Promise.resolve(fail("Unknown language: " + o.lang));
    var nf = normFiles(o.files); if (nf.error) return Promise.resolve(fail(nf.error));
    var cmd = String(o.cmd || "").trim(); if (!cmd) return Promise.resolve(fail("No run command."));
    var build = String(o.build || "").trim(), lines = lineCount(nf.files), dt = timeouts(o.lang, lines);
    var rt = clampInt(o.timeoutS, 1, 600, dt.run), bt = clampInt(o.buildTimeoutS, 5, 1200, dt.build);
    var mem = clampInt(o.memMB, 32, 4096, 512), bmem = Math.max(mem, BUILD_MEM[o.lang] || 768);
    var auditId = "sandbox-" + Date.now().toString(36) + "-" + randomKey().slice(0, 8);
    return Promise.all([sha256Hex(cmd), build ? sha256Hex(build) : Promise.resolve("")]).then(function (hashes) {
      return auditEvent({ kind: "sandbox-start", runId: auditId, language: o.lang, fileCount: nf.files.length, lines: lines,
        hasBuild: !!build, commandHash: hashes[0], buildHash: hashes[1], timeoutS: rt, buildTimeoutS: bt, memMB: mem });
    }).then(function (saved) {
      if (!saved.ok) return fail("Sandbox was not started because its audit event could not be persisted: " + (saved.error || "unknown audit error"), Date.now() - t0);
      return session(function () {
        var id = newId(), key = randomKey(), jobMax = (bt + rt + 90) * 1000;
        var runCmd = INSTALL_CHECK + "d=" + inDir(id) + "\nmkdir -p \"$d\" && printf %s '" + b64(build) + "' > \"$d/build\" && printf %s '" + b64(cmd) + "' > \"$d/cmd\" || exit 3\n" +
          "sh \"$S\" run " + id + " " + key + " " + (build ? bt : 0) + " " + rt + " " + mem + " " + bmem + " " + OUT_CAP + " " + ERR_CAP + "\n";
        return upload(id, key, nf.files, 120000)
          .then(function () { return runJob(runCmd, jobMax); })
          .then(function (r) {
            var p = parseRun(r.out, key);
            if (!p) { wipe(id); return fail("The Sandbox printed no result: " + tail(r.out, 300), Date.now() - t0); }
            p.ok = p.phase === "run" && p.exit === 0 && !p.timedOut;
            return p;
          }, function (e) { wipe(id); return fail(e && e.message || e, Date.now() - t0); });
      }).then(function (result) { return result; }, function (e) { return fail(e && e.message || e, Date.now() - t0); })
        .then(function (result) {
          return sha256Hex(result.error || result.err || "").catch(function () { return ""; }).then(function (errorHash) {
            return auditEvent({ kind: "sandbox-finish", runId: auditId, language: o.lang, ok: !!result.ok, phase: result.phase || "unknown",
              exit: result.exit == null ? null : result.exit, timedOut: !!result.timedOut, durationMs: result.ms || (Date.now() - t0), errorHash: errorHash })
              .then(function (savedEnd) {
                if (!savedEnd.ok) result.auditWarning = "Sandbox finished, but its completion event could not be persisted.";
                return result;
              });
          });
        });
    }, function (e) { return fail("Sandbox was not started because command hashing failed: " + String(e && e.message || e), Date.now() - t0); });
  }

  /* fixed files for every file of the case: what the fix returned, else the broken text (a fix may skip unchanged files) */
  function caseFiles(caseObj, fixedFiles) {
    var byPath = {}; (fixedFiles || []).forEach(function (f) { if (f && f.path != null) byPath[String(f.path)] = String(f.text == null ? "" : f.text); });
    return (caseObj.files || []).map(function (f) { return { path: f.path, text: byPath.hasOwnProperty(f.path) ? byPath[f.path] : String(f.broken == null ? "" : f.broken) }; });
  }
  function shortDiff(want, got) {
    var a = String(want).split("\n"), b = String(got).split("\n"), n = Math.max(a.length, b.length);
    function cut(s) { s = s == null ? "(no line)" : JSON.stringify(s); return s.length > 120 ? s.slice(0, 117) + "..." : s; }
    for (var i = 0; i < n; i++) if (a[i] !== b[i]) return "line " + (i + 1) + ": expected " + cut(a[i]) + ", got " + cut(b[i]) + " (expected " + a.length + " lines, got " + b.length + ")";
    return "";
  }
  /* Pass only when the build worked, the program ended by itself with exit 0 (the clean program's exit, by the generator's
     "clean must run ok") and stdout is byte-for-byte the case's expect. */
  function verify(caseObj, fixedFiles) {
    caseObj = caseObj || {};
    var rn = caseObj.run || {}, want = String(caseObj.expect == null ? "" : caseObj.expect);
    return run({ lang: caseObj.lang, files: caseFiles(caseObj, fixedFiles), build: rn.build, cmd: rn.cmd, timeoutS: rn.timeoutS, buildTimeoutS: rn.buildTimeoutS, memMB: rn.memMB })
      .then(function (r) {
        var res = { pass: false, out: r.out, err: r.err, ms: r.ms, exit: r.exit, timedOut: r.timedOut, phase: r.phase, diff: "" };
        if (r.error) { res.error = r.error; res.diff = "The Sandbox could not run: " + r.error; return res; }
        if (r.phase === "build") { res.diff = "Build failed (exit " + r.exit + (r.timedOut ? ", timed out" : "") + "): " + tail(r.err, 300); return res; }
        if (r.timedOut) { res.diff = "Timed out after " + Math.round(r.ms / 1000) + " s."; return res; }
        /* 3.0.20 a case proven by its tests (Code on request, Labs, Build): exit 0 is the pass, stdout is not compared */
        if (caseObj.pass === "exit") { if (r.exit !== 0) { res.diff = "The tests fail (exit " + r.exit + "): " + tail(String(r.err || "") + "\n" + String(r.out || ""), 400); return res; } res.pass = true; return res; }
        if (r.cut) { res.diff = "Stdout is " + r.outBytes + " bytes, more than the Sandbox keeps (" + OUT_CAP + "); it cannot be compared."; return res; }
        if (r.out !== want) { res.diff = shortDiff(want, r.out) || "stdout differs."; return res; }
        if (r.exit !== 0) { res.diff = "stdout matches but the program exited with " + r.exit + ": " + tail(r.err, 200); return res; }
        res.pass = true; return res;
      });
  }
  /* 3.0.00 the proof is Core's: work the Sandbox proved is an episode in Core's Mind (MeridianMind.episode, reward 1 with
     the run as evidence = VERIFIED, on the Trust Ledger), where every app and every model reads it and the adapters' training
     export takes it. The Sandbox is where it ran; proven/<id>/ stays only as the files MeridianRouter.recheck runs again.
     The prompt and the answer have the form tools/proven_to_train.py used, so old and new rows train the same way. */
  var SLOT = { python: "code-py", c: "code-c", cpp: "code-c", bash: "code-sh", javascript: "code-web", typescript: "code-web", go: "code-rust-go", rust: "code-rust-go", java: "code-jvm", kotlin: "code-jvm" };
  var LANG_NAME = { python: "Python", c: "C", cpp: "C++", bash: "Bash", javascript: "JavaScript", typescript: "TypeScript", go: "Go", rust: "Rust", java: "Java", kotlin: "Kotlin" };
  function fenced(files, lang) { return files.map(function (f) { return f.path + "\n```" + (lang || "") + "\n" + String(f.text == null ? "" : f.text).replace(/\n+$/, "") + "\n```"; }).join("\n\n"); }
  function episode(lang, prompt, reply, evidence, model) {
    var M = W.MeridianMind, slot = SLOT[lang];
    if (!slot || !M || typeof M.episode !== "function") return { ok: false, why: !slot ? "no adapter slot for " + lang : "Meridian Core is not reachable" };
    var r = M.episode({ slot: slot, prompt: String(prompt), reply: String(reply), model: String(model || "sandbox").slice(0, 64), reward: 1, evidence: String(evidence).slice(0, 200) });
    return r || { ok: false, why: "Core did not answer" };
  }
  /* a repair the Sandbox proved: the failing program with its error -> the changed files in full */
  function repairEpisode(caseObj, fixed, model) {
    var changed = [], broken = [];
    (caseObj.files || []).forEach(function (f, i) { broken.push({ path: f.path, text: f.broken || "" }); if (fixed[i] && fixed[i].text !== (f.broken || "")) changed.push(fixed[i]); });
    if (!changed.length) return { ok: false, why: "nothing was repaired" };
    var e = caseObj.error, err = String((e && typeof e === "object" ? e.text : e) || "").trim().slice(-1500), exp = String(caseObj.expect || "").trim();
    var prompt = "This " + (LANG_NAME[caseObj.lang] || caseObj.lang) + " program fails." + (err ? "\n\nError:\n" + err : "") + (exp ? "\n\nExpected output:\n" + exp.slice(0, 600) : "")
      + "\n\n" + fenced(broken, caseObj.lang) + "\n\nFix it. Reply with every file you change, in full.";
    return episode(caseObj.lang, prompt, fenced(changed, caseObj.lang), "sandbox " + caseObj.id + ": passed", model);
  }

  function keep(caseObj, fixedFiles, model) {
    caseObj = caseObj || {};
    if (!okCaseId(caseObj.id)) return Promise.resolve({ ok: false, error: "Bad case id." });
    var fixed = caseFiles(caseObj, fixedFiles), files = [];
    var core = repairEpisode(caseObj, fixed, model);   /* first, and whatever happens to the files on disk */
    (caseObj.files || []).forEach(function (f, i) {
      files.push({ path: "clean/" + f.path, text: f.clean || "" }, { path: "broken/" + f.path, text: f.broken || "" }, { path: "fixed/" + f.path, text: fixed[i].text });
    });
    var meta = {}; Object.keys(caseObj).forEach(function (k) { if (k !== "files") meta[k] = caseObj[k]; });
    meta.files = (caseObj.files || []).map(function (f) { return f.path; }); meta.provenAt = new Date().toISOString();
    files.push({ path: "case.json", text: JSON.stringify(meta, null, 1) });
    var nf = normFiles(files); if (nf.error) return Promise.resolve({ ok: false, error: nf.error });
    return session(function () {
      var id = newId(), key = randomKey();
      return upload(id, key, nf.files, 120000)
        .then(function () { return runJob(INSTALL_CHECK + "sh \"$S\" keep " + id + " " + key + " " + caseObj.id + "\n", 60000); })
        .then(function (r) {
          if (r.out.indexOf("__MSB" + key + "_KEPT__") >= 0) return { ok: true, path: "~/meridian-sandbox/gen/proven/" + caseObj.id + "/", episode: core.ok ? core.id : "", core: core.ok ? core.trust : core.why };
          wipe(id); return { ok: false, error: "Not kept: " + tail(r.out, 200), episode: core.ok ? core.id : "", core: core.ok ? core.trust : core.why };
        }, function (e) { wipe(id); return { ok: false, error: String(e && e.message || e), episode: core.ok ? core.id : "", core: core.ok ? core.trust : core.why }; });
    });
  }

  /* tools: one job, cached for 10 minutes (a pkg install in between is seen after that, or with installed(true)) */
  var toolCache = null, toolAt = 0, toolWait = null;
  function readTools(force) {
    if (!force && toolCache && Date.now() - toolAt < 600000) return Promise.resolve(toolCache);
    if (toolWait) return toolWait;
    toolWait = session(function () {
      var key = randomKey();
      return runJob(INSTALL_CHECK + "sh \"$S\" tools " + key + "\n", 60000).then(function (r) {
        var f = frame(r.out, key); if (f == null) throw new Error("The tool check printed no result: " + tail(r.out, 200));
        var langs = {}, vers = {};
        f.split("\n").forEach(function (l) {
          var m = /^T (\S+) (\S+)(?: (.*))?$/.exec(l.trim()); if (!m) return;
          if (m[1] === "timeout") { langs.__timeout = m[2] !== "-"; return; }
          langs[m[1]] = m[2] !== "-";
          if (m[2] !== "-") vers[m[2]] = String(m[3] || "").trim();
        });
        var ok = !!langs.__timeout; delete langs.__timeout;
        LANGS.forEach(function (k) { langs[k] = ok && !!langs[k]; });   /* without timeout nothing can run safely */
        toolCache = { langs: langs, versions: vers }; toolAt = Date.now();
        return toolCache;
      });
    });
    toolWait.then(function () { toolWait = null; }, function () { toolWait = null; });
    return toolWait;
  }
  function installed(force) {
    return readTools(force).then(function (t) { var o = {}; LANGS.forEach(function (k) { o[k] = !!t.langs[k]; }); return o; },
      function () { var o = {}; LANGS.forEach(function (k) { o[k] = false; }); return o; });
  }
  function tools(force) { return readTools(force).then(function (t) { return Object.assign({}, t.versions); }, function () { return {}; }); }

  W.MeridianSandbox = {
    version: VERSION, LIMIT: LIMIT, OUT_CAP: OUT_CAP, LANGS: LANGS.slice(),
    run: run, verify: verify, keep: keep, installed: installed, tools: tools, timeouts: timeouts,
    /* 3.0.00: proven work to Core (episode(lang, prompt, reply, evidence, model) -> Core's {ok, id, trust} or {ok:false, why}); fenced(files, lang) */
    episode: episode, fenced: fenced,
    sessions: function () { return { running: running, queued: queue.length, limit: limit() }; },
    setLimit: function (n) { cap = n === 1 ? 1 : LIMIT; pump(); return cap; },
    job: runJob,   /* one quiet job through the same runner, for modules that read proven/ back (meridian-router.js recheck) */
    _runSh: RUN_SH, _shortDiff: shortDiff   /* for the integrator's smoke test */
  };
})(typeof window !== "undefined" ? window : globalThis);
