# Features of Parallel (generated; do not edit)

Written by system/os/inventory-to-manifests/src/features.py from the app's web code. A name found in a file is
a lead, not proof of use. Which system a file belongs to is set by hand in the script.

## Views (menu)

- home: Home
- diagnose: Fixer
- plan: Plan
- console: Console
- labs: Labs
- tools: Tools
- also opens: console, settings, setup, support

## Systems

- Fixer (Diagnose): meridian-diag-bridge.js, meridian-diag-code.js, meridian-diag-fix.js, meridian-diag-methods.js, meridian-diag.js, meridian-mbd-tree.js, meridian-mbd.js, meridian-playbooks.js, meridian-repair.js, meridian-struct.js
- Generator and AutoFeed: meridian-autofeed.js, meridian-gen.js, meridian-trace.js
- Debugger: meridian-debug.js
- Sandbox: meridian-sandbox.js, meridian-sandbox-run.js (shared)
- Code on request and Build: meridian-code-engine.js, meridian-codegen-save.js, meridian-codegen.js, meridian-forge.js
- Plan (Project): meridian-project.js
- Labs: meridian-labs-engine.js, meridian-labs-knowledge.js, meridian-labs-library.js, meridian-labs-runner.js, meridian-labs.js
- Repro Lab and Recipes: meridian-lab.js, meridian-recipes.js, meridian-repro-train.js, meridian-repro.js
- Android Lab: meridian-android-gen.js, meridian-android-map.js, meridian-android-eng.js (shared), meridian-android-lab.js (shared)
- Online model and cluster: cluster-switch.js, meridian-cloud.js
- Models and endpoints: meridian-adapters.js (shared)
- Knowledge and memory: meridian-cards.js (shared), meridian-knowledge.js (shared), meridian-learn.js (shared), meridian-library.js (shared), meridian-mem.js (shared), meridian-mind.js (shared), one-tree.js (shared), skill-cards.js (shared), skill-trees.js (shared)
- Assistant (Aurora) and voice: meridian-aurora.js (shared), meridian-router.js (shared), meridian-voice-studio.js (shared), meridian-voice.js (shared)
- Health, care and maintenance: core-telemetry.js (shared), meridian-doctor.js (shared), meridian-pulse.js (shared)
- Links to Core and jobs: core-link.js (shared), meridian-jobs.js (shared), meridian-links.js (shared), meridian-schema-runtime.js (shared)
- Security and identity: meridian-secrets.js (shared)
- App shell and look: meridian-deck.js (shared), meridian-icons.js (shared), meridian-theme.js (shared), mfx-sound.js (shared)
- The app's page (index.html): index.html

## Native side (Android)

### apps/parallel/android/AndroidManifest.xml

- activity: com.meridian.shell.MainActivity
- activity: com.meridian.shell.FamilyRunEntry
- receiver: com.meridian.shell.TermuxResult
- provider: com.meridian.shell.FamilyPrefs
- activity: com.meridian.port.PickActivity
- service: com.meridian.port.Lease
- permissions (11): ACCESS_NETWORK_STATE, ACCESS_WIFI_STATE, INTERNET, RECORD_AUDIO, REQUEST_INSTALL_PACKAGES, USE_BIOMETRIC, com.meridian.permission.CORE, com.meridian.permission.ELEVATION, com.meridian.permission.FAMILY_PREFS, com.meridian.permission.FAMILY_RUN, com.termux.permission.RUN_COMMAND

### Smali classes (50; the original app's code)

A, B, BiometricPrompt, C, CoreBridge, CoreConn, CoreRes, E, FamilyPrefs, FamilyRun, G, H, I, J, K, L, M, MainActivity, N, O, P, Q, S, TermuxResult, a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p, q, r, s, t, u, v, w, x, y, z

### apps/parallel/build-java/com/meridian/shell/NetEvidence.java (155 lines)

```text
NetEvidence: Parallel's own network evidence for Diagnose: window.MeridianPhone.netEvidence() (the smali method in MainActivity$Deck
calls poll()). It never blocks the caller: a measurement runs on its own background thread and poll() only reads the
last result.

  poll() -> {"state":"running"}                      while a measurement runs (the first call starts one)
         -> {"state":"done", "ts":..., "transport":{"wifi","cell","vpn"}, "privateDns":{"mode","host","active"},
             "dnsServers":[...], "resolve":{"host":"github.com","ok","ms","error"},
             "connect":{"ip":"1.1.1.1","port":443,"ok","ms","error"}}

A result is reused for FRESH_MS; after that the next poll() starts a new measurement. The name lookup and the TCP connect
run at the same time, each on its own daemon thread, and each is given up after LIMIT_MS (a lookup Android cannot cancel
is left to finish on its daemon thread and is reported as timed out). Nothing is sent: the connect opens a TCP socket to
1.1.1.1:443 and closes it at once. Needs INTERNET and ACCESS_NETWORK_STATE (both in Parallel's manifest).
```

- Methods (2): poll, run

## Fixer (Diagnose)

### apps/parallel/web/meridian-diag-bridge.js (205 lines)

```text
Meridian Diag bridge: the old error engine as EYES for the model-based engine (meridian-mbd.js is the BRAIN).
   The old engine (meridian-diag.js + meridian-diag-methods.js, 17 families) is good at reading a pasted error: which
   program, which kind of failure, which line, which library or header it names. It was bad at deciding the cause. Here
   its reading becomes OBSERVATIONS (the shared contract), never conclusions:
     {source: "old:<family>", component, kind, ok: false, severity, file, line, col, code, message, evidence, ts}
   - every observation is WEAK: the engine treats sources "old:..." as noisy reports (sd.weakSources). They lean the
     ranking and suggest which check to run; they are never a hard conflict and never confirm a repair.
   - component ids are from the shared vocabulary only (termux.*, pkg.<termux package>, project.*, net.dns, net.reach,
     android.net, net.port.N, proc.X, code.<lang>.*, resource.*, hw.cpu, engine.llama, app.<pkg>.crash). A reading that
     has no component (git, credentials, the Termux link) adds no observation.
   - a library the error names becomes pkg.<owner> only when the owner is KNOWN (the dependency tree read on the phone, or
     the engine's library map). An unknown owner is never guessed from the name.
   RECIPES: the old families' fix texts are kept. recipes(snap, cls) returns, per old cause, the component it is about and
   the old fixes for it; the page shows them, labelled REPAIR, only when the engine itself offers a repair for that same
   component. The mapping old cause -> component is data (CAUSES below).
   The code check (meridian-diag-code.js) is not touched; codeObservations() can add its findings as code.<lang>.* (weak).
   Plain ES2017. Browser: window.MeridianDiagBridge. Node: module.exports (pass MeridianDiag in opts.diag).
```

- Uses (1): MeridianDiag
- Functions (10): clean, codeObservations, diagOf, firstCap, hasPort, libComp, libsNamed, observations, recipes, sourcePos
- Settings (3): EXT_LANG = { c: "c", h: "c", cc: "cpp", cpp: "cpp", cxx: "cpp", hpp: "cpp", rs: "rust", go: "go", jav; SIGNS = [; CAUSES = {

### apps/parallel/web/meridian-diag-code.js (275 lines)

```text
Meridian Diagnostics: code check. Source code is not an error log, and it is not treated as one.
   When what the user pasted is source code, the engine:
     1. names the language (Python, JavaScript, C, C++, shell);
     2. writes the code to one temporary file in Termux (~/.meridian/check) and runs the real tools on it, each under a timeout:
        the interpreter's or compiler's own syntax check, compiler warnings, clang's static analyzer, a linter when one is installed;
     3. adds pattern findings: a short list of well-known mistakes that can be recognised in the text (a secret written into the
        code, SQL built from user input, forEach with an async callback, strcpy into a fixed buffer, a loop one past the end ...).
   Every finding says where it came from: TOOL (the tool's own message) or PATTERN (recognised in the text, not proven by a tool).
   Nothing here rewrites code and nothing claims the code is correct: tools and patterns find what they can find. Logic that
   only shows when the program runs is for the model step (it gets these findings as evidence) and for the user.
   Finding { line, sev ("error"|"warning"|"risk"), source ("tool:<name>"|"pattern"), title, detail, fix, code }
```

- Uses (1): MeridianDiag
- Home paths (3): $HOME/.meridian/check, $HOME/.meridian/check/, ~/.meridian/check
- Functions (13): add, as, clangFindings, detect, each, editDistance, forLang, lineOf, patterns, plan, report, tool, toolsFor
- Settings (5): LANGS = {; FENCE = /^\s*```[ \t]*([\w+#.-]*)[ \t]*\n([\s\S]*?)\n?\s*```\s*$/; FENCE_LANG = { py: "python", python: "python", js: "javascript", javascript: "javascript", node: "javas; C_LIBC_HEADERS = {; CARD = [[/^A secret is written/, "k03-secret-written-into-code"], [/^forEach does not wait/, "k01

### apps/parallel/web/meridian-diag-fix.js (1057 lines)

```text
Meridian Diag fix: Diagnose's code-fix step for whole programs (the generator's cases, Code on request).
   window.MeridianDiag.fixCase(caseObj, opts) -> Promise<{ files: [{ path, text }], note, slice, changed, model, cards, reply?, candidates? }>
   window.MeridianDiag.fixCandidates(caseObj, n, opts) -> Promise<[{ files, note, changed, temperature, ... }]>
     opts: candidates n (1-3)  fixCase samples n replies (temperatures 0.2, 0.6, 0.9) and returns the first changed one,
                               all of them in .candidates; the caller verifies each (Agentless: sample, then test).
           feedback { files, error, trace }  self-debug: one earlier attempt and the error it got (one more history entry).
           editable [paths]    only these files may change (Code on request locks its tests; or repairs only the tests).
           goal "<text>"       replaces the default task line (e.g. "the test file is broken, fix only it").
           sample k            use temperature k of 0.2, 0.6, 0.9 for a single reply.
           role "fixer"|"helper"|"judge"   the model line that answers (1, 2, 3; default 1), with that line's task.
   Built on the existing Diagnose engine, which it does not change:
     1. read   MeridianDiag.readError / snapshot / classify (meridian-diag.js) read the real error the Sandbox printed:
               its key line and failure family; every file:line the error names is taken from the text (per language).
     2. slice  for a program over SMALL_LINES, only the error, the lines around each named line, the whole function they
               sit in and the functions those lines call go to the model (about 50-300 lines, numbered with the real
               line numbers). A program of up to 5000 lines is sliced the same way; the Sandbox always runs all of it.
     3. ask    the model answers in the block form (2.6.31), with no JSON around the code:
                 CAUSE: <one sentence>
                 FILE main.py            (a short program: the whole corrected file)   or   REGION 2   (a numbered region)
                 ```python
                 <the code as it is written, nothing escaped>
                 ```
               Why: code inside a JSON string has to be escaped, and a small model loses count of the escapes (\" and
               \n). On the real qwen2.5-coder-1.5b that closed the string early or left the JSON closers in the code
               (`7}]}]}]}`, SyntaxError: unmatched '}'), and the old form, whose example held the current lines, was
               copied back unchanged by almost every sample. A short program comes back whole, so no line numbers are
               needed at all; in a long one Parallel numbers the regions, so the model never has to name lines. A local
               llama-server gets a GBNF grammar of the form, always (2.6.33): a line that thinks may think first, inside
               <think>...</think>, and the grammar then still asks for the CAUSE line and the block.
               Models, in order: a model set with setModel() (Code on request's runner), Chat's engines through Meridian
               Core (prm.engine, a Core "http" job, the way Chat itself asks them), then
               the online model (3.0.00: Chat's online seat, through Chat; Parallel holds no key).
               Local models need Meridian Core: its work service makes the request to llama-server. Core is woken and
               waited for (CORE_WAIT_MS) before a request counts as refused.
               Model lines by memory (2.6.31): line(role) loads a line, and stops the other lines first only when the
               phone's free memory cannot hold it next to them, so a phone that holds one model still runs the ladder. There is no model-size
               limit: each line's model is whatever is picked in Chat; only the phone's free memory decides.
     4. apply  regions go back into the whole file, bottom-up, only inside the lines the model was shown.
   The fix ladder, driven by meridian-autofeed.js:  x program, e error, V Sandbox verdict, D debugger view, T failed tries
     f_k = F(x, e, D(x), T)                 line 1, the fixer (8080): up to 12 small patches;  V(f_k) = 1 -> fixed
     h   = H(x, e, T, D(f*))                line 2, the helper (8081): the problem seen anew;   V(h) = 1 -> fixed
     j   = J(x, e, T, D(h))                 line 3, the judge (8082);                         V(j) = 1 -> fixed, else not fixed
   T holds every distinct attempt that failed, from every line, and Core's lessons for the error: a reply that repeats one
   is not run again. fixCase(c, { role: "helper", history, debug, lessons }) asks one line; roles() says which Chat publishes.
   The prompt also carries what the ICM router (meridian-router.js, kind "diagnose") picked for the error: proven fixes, the
   pinned skill card for the language (types, interfaces, errors) and a recipe, or nothing; cards = [{ id, version, src }].
   The case's faults list is never read here: it is the generator's answer key, and Diagnose must find the fault from the
   error alone. Nothing here says a fix works: only MeridianSandbox.verify can.
```

- Uses (10): MeridianAdapters, MeridianCodegen, MeridianData, MeridianDiag, MeridianRepair, MeridianRouter, MeridianSandbox, MeridianTrace, MeridianWatch, MeridianWork
- Typed ports (1): prm.engine
- Home paths (5): $HOME/.meridian/audit, $HOME/.meridian/audit/md-audit-v2.jsonl, $HOME/.meridian/engine/, ~/.meridian/audit/md-audit-v2.jsonl, ~/.meridian/engine/
- Links (1): http://127.0.0.1
- Functions (103): addSeg, applyEdits, ask, askCore, askLine, askOnline, attemptPart, audit, auditArchive, auditBase, auditDigest, auditRead, auditSave, blank, blockFrom, byPath, calibration, calibrationRow, calls, changedLines, clampN, coreGetFx, coreInstalled, corePing, coreStart, coreWait, count, defRe, defsOf, dropErr, dropped, enclosing, engine, errorPart, fileOf, fitModelContext, fixCandidates, fixCase, gbnf, grammarFor, headName, hitsOf, holdsHit, indentOf, isGarbage, keyOf, kind, knowledgeFor, line, lineDone, linePorts, lineScript, locations, mainLine, makeSlice, matchFile, merge, metricRead, metricWrite, modelKey, modelName, modelProfile, namedLines, numbered, ok, oneLine, onlineReady, outputLines, parseReply, portOf, prepare, presetOn, prompt, put, readingOf, recommendModels, recordModelOutcome, regionsFor, replyPart, roleEngine, roles, sample, seatsWhy, setModel, shown, sliceInfo, step, stripThink, tag, tagOf, tagOk, targets, taskComplexity, textsOf, tidy, triedPart, unchanged, unnumber, until, unusable, verifyAudit, watchSay, wholeEnd
- Settings (21): SMALL_LINES = 300; MAX_LINES = 300, MIN_LINES = 50, AROUND = 20, CALLEE_LINES = 60, BLOCK_MAX = 150, MAX_PROGRAM = 5000; ERR_CHARS = 4000, ASK_MS = 300000; LABEL = { python: "Python", c: "C", cpp: "C++", javascript: "JavaScript", typescript: "TypeScript"; KEYWORDS = /^(if|for|while|switch|return|sizeof|catch|function|elif|print|printf|puts|len|range|int|s; LOC = [; HEAD = {; MAX_REGIONS = 3, REGION_AROUND = 8, REGION_MAX = 120; GOALS = {; SYSTEMS = {; TAGS = { python: "python|py|python3", c: "c|h", cpp: "cpp|c\\+\\+|cc|cxx|hpp", javascript: "javas; MODEL_METRICS_KEY = "md-model-calibration-v1"; AUDIT_KEY = "md-audit-v2"; AUDIT_BASE = AUDIT_KEY + "-base", AUDIT_KEEP = 400; CORE_WAIT_MS = 15000, CORE_NEED = "Meridian Core is needed for the local models: Core's work service send; LINE_JOB = { fixer: "fix", helper: "helper", judge: "judge" }; LINE_MS = 240000, LINE_PAUSE_MS = 120000, lineBusy = {}, lineFail = {}, lineMoved = false; ROLE_N = { fixer: 1, helper: 2, judge: 3 }; ROUTE_MS = 2500; TEMPS = [0.2, 0.6, 0.9]; WHOLE_LINES = 150

### apps/parallel/web/meridian-diag-methods.js (766 lines)

```text
Meridian Diagnostics: the diagnostic methods. One entry per family of failure, each registered with the engine:
     signs   - how the family is recognised (several may match; the engine keeps them all)
     checks  - ordered read-only checks; each says what a pass and a fail mean
     causes  - ranked causes built from the checks: "high" only when a check confirmed it
     fixes   - the rungs this family adds to the fix ladder
   layer "surface" = the kind of failure the user saw (build, crash, config, git, model);
   layer "root"    = what lies under it (something missing, permission, space, memory, network, version, architecture ...).
   A new method is a new MeridianDiag.register({...}) here or in its own file; nothing else changes.
```

- Uses (1): MeridianDiag
- Termux packages (15): ca-certificates, ca-certificates openssl, clang make cmake ninja pkg-config binutils, clang make cmake ninja rust binutils pkg-config, file, gh, llama-cpp, lldb, openssh, openssl, proot-distro, python-pip, termux-exec, vulkan-loader-android vulkan-tools, vulkan-tools
- Home paths (22): ~/.bashrc, ~/.cache, ~/.cache/ccache, ~/.cache/pip, ~/.gitconfig, ~/.md-w, ~/.profile, ~/.ssh, ~/.ssh/id_, ~/.ssh/id_ed25519, ~/.ssh/id_ed25519.pub, ~/.ssh/known_hosts, ~/.ssh/known_hosts.old, ~/.termux, ~/.termux/termux.properties, ~/.venv, ~/.venv/bin/activate, ~/models, ~/storage, ~/storage/downloads, ~/storage/shared, ~/tmp
- Functions (9): again, base, chk, ck, extend, fact, has, line, nodeStackDir
- Settings (4): STORAGE = fact("f.storage", "Free storage is sufficient", function (s) { var k = s.facts.storageHome; MEMORY = fact("f.memory", "Free memory is sufficient", function (s) { var k = s.facts.memAvailKb; HDR = { "openssl/ssl.h": "openssl", "openssl/evp.h": "openssl", "zlib.h": "zlib", "curl/curl.h":; CMD_PKG = { gcc: "clang", "g++": "clang", cc: "clang", "c++": "clang", python3: "python", pip: "pyth

### apps/parallel/web/meridian-diag.js (345 lines)

```text
Meridian Diagnostics: the diagnostic engine of Parallel.
   It does not guess a fix from one matching line. It works like a technician:
     1. snapshot  - a structured record of the failure and of the phone (what could not be collected is listed, never invented)
     2. classify  - what kind of failure this is (primary family) and what contributed to it (contributing families)
     3. method    - each family brings ordered read-only checks; each check returns pass / fail / unknown with its raw output
     4. finding   - ranked causes; "high" only when a check confirmed it (or the program's own message states the cause
                    outright), "medium" when the error points to it but no check could confirm it, "low" for a plausible alternative. A plausible explanation is never called a confirmed cause.
     5. ladder    - fixes from the smallest (inspect) to the strongest (advanced recovery), each with what it changes, why, risk,
                    permissions, a verification and an undo where one exists.
   The engine has no DOM and runs nothing itself: the page runs the probe script it builds (read-only, every check under a
   timeout) and hands the output back. Families register themselves (MeridianDiag.register), so a new diagnostic method is a
   new entry, not a change to the engine. The same records (Snapshot, Check, Finding, Fix, Case) are what the unknown-error
   investigation and the learning layer read and write.
   Record shapes:
     Snapshot { v, id, at, cmd, cwd, out, exit (number|null), signal (string|null), keyLine, firstLine, cascade,
                facts { arch, os, sdk, kernel, termux, storageHomeKb, storagePrefixKb, memAvailKb, memTotalKb, swapFreeKb,
                        tool, toolPath, toolVersion, env {NAME: value}, secretNames [..], perms [..] },
                missing [ "what could not be collected and why" ] }
     Check    { id, family, label, cmd, timeout, result ("pass"|"fail"|"unknown"), out, rc, note }
     Finding  { primary, contributing [..], causes [ { id, family, text, confidence, confirmed, stated, evidence [..] } ] }
                (confirmed = a check proved it; stated = the program's own message names the cause outright)
     Fix      { id, level ("inspect"|"repair"|"reconfigure"|"advanced"), title, changes, why, risk, perms, cmd, verify, undo, undoCmd, manual }
     Case     { id (snapshot id), at, fixId, cmd, verified (true|false|null), device { arch, os, sdk, termux }, level "local" }
```

- Exports (1): MeridianDiag
- Home paths (1): $HOME/.test
- Functions (32): add, analyse, applyEvidence, bodyOf, caseOf, classify, commandLines, ctxFor, exitOf, first, get, histLoad, histSave, judgeChecks, looksLikeCommand, mb, newId, num, parseProbe, planChecks, probeScript, q, readError, readOnlyCommand, redact, register, safePath, segments, signalOf, snapshot, subset, toolOk
- Settings (10): LEVELS = ["inspect", "repair", "reconfigure", "advanced"]; FAMILIES = [], BY_ID = {}; SECRET_NAME = /KEY|TOKEN|SECRET|PASS|CREDENTIAL|AUTH|COOKIE|SESSION/i; SECRET_PAT = [; ERR_LINE = /\b(?:error|fatal|failed|failure|cannot|can't|couldn't|denied|not found|no such|undefined; SIGNALS = { 2: "SIGINT", 4: "SIGILL", 6: "SIGABRT", 7: "SIGBUS", 9: "SIGKILL", 11: "SIGSEGV", 13: "S; EVIDENCE = [; CONF = { high: 0, medium: 1, low: 2 }; UNDO_CMD = /^(?:pkg uninstall -y |python -m pip uninstall -y |npm uninstall |chmod [-+]x |rm ~\/bin\/; HKEY = "md-diag-v1", HMAX = 30

### apps/parallel/web/meridian-mbd-tree.js (241 lines)

```text
Meridian MBD tree: the REAL dependency tree of a failing program, read on the phone with read-only commands.
   The model-based engine (meridian-mbd.js) needs to know what a program is built from: which package owns the command,
   which shared libraries the binary links, which package owns each library, and what those packages depend on. The
   hand-written maps in the engine know a few dozen programs; this file asks the phone itself, so a package that is not in
   those maps no longer ends the tree at the program (the library-chain gap).
   Commands used (all read-only; the page shows the whole script in a bubble and runs it only on a tap):
     command -v <cmd>                       where the program is
     dpkg -S <path>                         which package owns the program, and each library
     readelf -d <binary> | grep NEEDED      which libraries the binary really links (objdump -p when readelf is absent)
     dpkg -s <pkg>                          Status and Depends: of a package, recursively (breadth-first, depth limit)
     dpkg -V <pkg>                          whether the package's files are intact
   Output is one marker per line ("@@T-<KIND> ..."), so a cut-off answer still parses up to the cut.
   The result (a "tree") is plain data:
     { read: true, cmds: {name: {path, pkg, linker: "readelf"|"objdump"|"", libs: [soname]}},
       libs: {soname: {path, pkg, missing, system}}, pkgs: {name: {installed, version, depends: [name]}},
       verify: {pkg: {intact, broken: [path]}}, depth, notes: [text] }
   MeridianMBD.session({tree}) adds it to the model; MeridianTree.observations(tree) gives the read-only results that are
   check evidence (a package whose files are not intact, a linked library that is not on disk).
   Plain ES2017, no dependencies. Browser: window.MeridianTree. Node: module.exports.
```

- Functions (10): depList, dependsOf, observations, ownLine, parse, pkgNames, script, soBase, summary, verifyBreaks
- Settings (3): NAME_OK = /^[A-Za-z0-9._+-]{1,80}$/; LIB_OK = /^lib[A-Za-z0-9._+-]*\.so(\.[0-9.]+)?$/, PATH_OK = /^\/[A-Za-z0-9._+\/-]{1,200}\/lib[A-Za-; DEPTH = 4, MAX_PKGS = 60, MAX_LIBS = 80

### apps/parallel/web/meridian-mbd.js (1082 lines)

```text
Meridian MBD: model-based, consistency-based diagnosis for the Meridian family (Termux on an Android phone).
   It does not match error text. It reasons from a MODEL of the system and from EVIDENCE (observations).
     - Reiter 1987, "A Theory of Diagnosis from First Principles": a diagnosis is a minimal set of components whose
       abnormality is consistent with the observations = a minimal hitting set of the conflict sets (HS-tree).
     - de Kleer & Williams 1987 (GDE): the next measurement is the one that minimises the expected entropy of the
       candidate diagnoses.
   Behaviour model (deliberately simple, stated once):
     - an observation ok:false on component X is explained iff X or one of X's ancestors (dependencies, transitively) is
       abnormal -> conflict set = {X} + ancestors(X);
     - an observation ok:true on X is evidence that X and the ancestors it EXERCISES (dependency edges not marked
       exercised:false) are normal.
   Observation contract (shared):
     {source, component, kind: "diagnostic"|"crash"|"resource"|"process"|"log"|"probe"|"killed", ok, severity, file, line,
      col, code, message, evidence, ts}
     - ok:false with severity "info" or "hint" is kept for the record but is not fault evidence.
     - evidence.requires (optional array of component ids) adds extra possible explainers to that one observation.
     - message text is never used for reasoning (it only appears in explain()).
     - a later observation from the same source on the same component (and same file, if given) supersedes earlier ones
       (insertion order, not ts, decides "later" so the result is deterministic).
     - structure, not text, decides (all as data in the system description):
         an external kill (kind "killed", or code "signal:9" / "exit:137" ...) is explained only by sd.externalKill.explainers
         (resource.memory, termux.app = Android's phantom process killer);
         a "crash" or "resource" failure of a process that runs user code also implicates code.<lang>.memory, weighted
         up (locationWeight) when the observation's file is a project file;
         a server that cannot bind its port is net.port.<n> (code "in-use"); a server that is not running (clients get
         "connection refused") is proc.<server>; checks of the port and of the process split the two;
         source "android:net" (see observationsFromAndroidNet) is probe evidence: it confirms for the repair gate.
   The engine never runs commands. Probes (label CHECK) are read-only shell commands the UI shows; the user runs one and
   reports pass/fail with recordProbe(). Repairs (label REPAIR) are only offered for a component in the top diagnosis
   when that diagnosis has posterior >= repairThreshold (default 0.8).
   API:
     const s = MeridianMBD.session({sd, probes, repairs, probeTemplates, repairThreshold, maxCard, nodeBudget, locationWeight});
     s.observe(obsOrArray); s.diagnoses() -> [{abnormal:[ids], p}]; s.nextProbe() -> {probe, gain, why} | null;
     s.recordProbe(id, passed); s.repair() -> {component, steps, confidence, ...} | null; s.explain() -> text.
     MeridianMBD.hittingSets(conflicts, {maxCard, nodeBudget}) -> {sets, complete, nodes, ...}
     MeridianMBD.observationsFromAndroidNet(json) -> observations of source "android:net"
   Plain ES2017, no dependencies. Browser: window.MeridianMBD. Node: module.exports.
```

- TCP ports (1): 8080
- Termux packages (7): clang, git, llama-cpp, nodejs, python, termux-api, termux-tools
- Home paths (2): $HOME/storage, $HOME/storage/shared
- Links (1): http://127.0.0.1:8080/health
- Functions (46): Model, add, addProbe, applyTree, clone, cmpStr, compute, confirmedBy, diagnoses, entropy, explain, fill, findRepair, fmtP, hittingSets, installed, instantiateProbes, intersects, isWeak, launcherFile, libLookup, log2, mapLookup, marginals, minimiseConflicts, nextProbe, normalise, observationsFromAndroidNet, observe, patternRegex, probeFailList, probeFailScope, probePassScope, projectFile, push, recordProbe, repair, scoreProbes, session, setKey, subset, suspects, toSet, uniqSorted, userCodeLang, userDataFile
- Settings (5): DEFAULT_SD = {; DEFAULT_PROBES = [; DEFAULT_PROBE_TEMPLATES = [; DEFAULT_REPAIRS = [; NAME = /^[A-Za-z0-9._+-]{1,80}$/

### apps/parallel/web/meridian-playbooks.js (353 lines)

```text
meridian-playbooks.js (3.0.15): thirteen engineering playbooks as a knowledge pack in Core, and the owner's one check.

   The texts are the built-in playbooks of the Meridian Unlimited Diagnostics Coder draft (diagnostics_coder/methods.py),
   word for word. Nothing new is stored anywhere: no database, engine, trust system or server of their own.
     seed()   puts each one into Core's Mind with MeridianMind.put under a stable id (pb-<name>), kind "skill", trust SOURCE
              (Mind.put caps an app at SOURCE anyway). Again only when the pack version changes; an update keeps the
              trust Core already gave the card.
     check()  the owner's tap (Core's first card sends {kind: "playbook-check"} to cmd.parallel with wake). A playbook is
              prose: there is no command in it to run. So the check runs what can honestly run: four of them carry a small
              worked drill (Python) that performs the method once (reproduce, red then green, first causal error, the fix
              with its neighbours). Each drill runs in Parallel's Sandbox through MeridianSandbox.verify: exit 0 and stdout
              byte for byte as expected. A pass goes to Core as an outcome on the card with the run as evidence and scope
              "sandbox", the route every Sandbox proof takes: Core raises the card to OBSERVED (CardRules: a Sandbox pass is
              never phone-VERIFIED). A failure is recorded as an outcome without the card, so the card stays at SOURCE.
              The nine review methods have no drill and stay at SOURCE, and say so.
   A drill shows that the method's procedure ran on this phone, not that the method is right for every problem.
   window.MeridianPlaybooks = { PACK, VERSION, seed(), check(opts?) -> Promise<[{id, title, result, trust?, why, out?, err?, exit?, phase?, ms?}]>,
     stop(), last(), lab(runNow?) }   (3.0.16: lab() is the Playbook Lab, a run you can watch)
```

- Exports (1): MeridianPlaybooks
- Uses (2): MeridianMind, MeridianSandbox
- Termux packages (1): python
- Home paths (1): ~/meridian-sandbox
- Buttons (4): Close, Run all, Run this one, Stop
- Functions (19): bodyOf, caseOf, check, env, esc, hhmmss, last, log, mind, open, paintRows, phase, push, rowHtml, seed, start, step, stop, trustOf
- Settings (3): VERSION = "3.0.15-1", KEY = "meridian-playbooks-seeded"; PACK = [; CSS = "#pblab{position:fixed

### apps/parallel/web/meridian-repair.js (1186 lines)

```text
Meridian Repair: template-based program repair (the TBar idea), no model needed.
   Fix patterns are tried systematically at the places the error points to, and every candidate is proven or rejected by
   running the whole program in the Sandbox (MeridianSandbox.verify: build ok, exit 0, stdout === expect). It works the
   same with a strong model, a weak one or none, so Auto feed runs it before it asks the model.

   API (window.MeridianRepair):
     candidates(caseLike, error) -> [{ file, line, desc, pattern, files }]   ordered, cheapest and most likely first
       caseLike = { lang, files: [{ path, text | broken }], expect? }; error = { tool, exit, text, out? }
     repair(caseObj, { budget, onTry, stop, cards, lessons }) -> Promise<{ ok, files, tries, pattern, desc, ms, depth, best?, error? }>
       cards: Core's proven fixes (replayed first, seed the ranking); lessons: Core's lessons (changes that failed before,
       never run again); best: the furthest real progress when nothing passed (see progress below), else null
       onTry({ n, of, depth, pattern, desc, file, line, pass, progress, diff, ms }) after every Sandbox run of a candidate;
       stop() -> true ends the search after the runs in flight (Auto feed's Stop)
     localize(caseLike, error) -> [{ file, line, w }]   the ranked fault locations the patterns use
     change(before, after) -> { file, line, lines, wrong, fixed } | null   the changed region of the first file that changed
     changeKey(wrong, fixed) -> text   one change, spacing inside a line aside: the same key for a template, a model and a
                                       lesson; "" when nothing that counts changed. Indentation and numbers count (n - 1 ->
                                       n - 2 that failed says nothing about n - 1 -> n).
     counted(cardId)   a proven card this phone already learned from (its runs counted): seeding skips it

   Where it looks, from the error alone (caseObj.faults is the generator's answer key and is never read here):
     file:line in tracebacks and compiler messages of the 10 languages, the identifier an error names, and for a wrong
     output the print line that produced the first differing line, then a backward slice from the values that differ
     (assignments in the same function, return values of the functions they call). A program without functions (a one-line
     script) is one top-level scope: nothing below assumes a function or block exists.
   Patterns, cheapest first: unknown name -> nearest identifier; missing module/header -> nearest existing name; syntax
   (missing : ; ) ] } end fi done then do, found by line shape and indentation); null/None/nil defaults; missing close
   before read-back; then on ranked lines: same code from a sibling function, operator swaps, inverted condition,
   off-by-one, wrong return / wrong variable, swapped call arguments, type conversions, integer widening.
   Search: beam of width 2, depth 3. A candidate that makes real progress (multi-fault case) is kept and repaired further.
   Progress (2.6.31) means the run got further and nothing else: more of the expected output printed in order, a build
   error gone, or the same kind of failure at a later line. A crash or a hang that turns into a wrong output with no more
   correct output is not progress: an early return or an inverted base case "stops the crash" and fixes nothing (the
   gcd case: invert + return looked closer, 21 instead of 35 for 7, and taught the ranking a false win). A number that is
   only nearer the expected one orders equal progress, it never makes progress. Budget: 40 Sandbox runs, fewer for slow
   compiles.
```

- Exports (1): MeridianRepair
- Uses (2): MeridianSandbox, MeridianStruct
- Functions (94): acceptMined, addW, applyEdit, applyOchiai, argsPatterns, assignRe, better, blank, budgetFor, callArgs, callees, callsIn, cand, candidates, change, changeKey, changedIds, closePatterns, closers, count, counted, diffHunks, differing, dist, donorPatterns, endOf, errClass, errorFrom, esc, explore, fileOf, findFn, firstLoc, fmtOf, functions, guardExits, idsIn, importPatterns, indentOf, invertPatterns, isDiff, isGlobal, isSyntax, learn, learned, learnedWeight, lessonKeys, level, lineSim, localize, locations, lonePatterns, mask, missingModule, namePatterns, namesIn, nearest, nullPatterns, offByOnePatterns, operatorPatterns, outputSlice, patBase, priors, progOf, progress, proposeMined, push, put, rank, reach, regressionOk, repair, replaceLine, replayPatterns, returnPatterns, savePriors, scopeOf, seatContext, seedFromCards, shapeLine, short, skillsFor, slice, splitArgs, splitBy, suggestions, syntaxPatterns, textNumberPatterns, toSet, toks, top3ForSeat, typePatterns, unwrapPatterns, widenPatterns
- Settings (18): BUDGET = 40, BEAM = 2, DEPTH = 3, MAX_CANDS = 400; FAM = { python: "py", ruby: "rb", lua: "lua", bash: "sh", c: "brace", cpp: "brace", javascript:; KEYWORDS = toSet("if else elif elsif elseif for while do done fi then end return break continue def c; FN_HEAD = {; LOC = [; NAME_RX = [; BUILTINS = {; MOD_RX = [; STD = {; PRINT = /\b(print|printf|println|puts|echo|console\.log|io\.write|fmt\.Print\w*|cout|write|format|; BLOCK = {; OPENW = {; SWAP = {; PRI_KEY = "meridian-repair-priors", pri = null; SK_LANG = { python: "L-11", c: "L-12", cpp: "L-12", javascript: "L-13", typescript: "L-13", rust: "L; SK_CLS = { diff: "L-16", crash: "L-17", import: "L-07", type: "L-22", timeout: "L-20" }; SK_PAT = { "off-by-one": "L-08", operator: "L-08", invert: "L-08", "return": "L-08", args: "L-08",; API = { candidates: candidates, repair: repair, localize: localize, budgetFor: budgetFor, learne

### apps/parallel/web/meridian-struct.js (72 lines)

```text
Meridian structural retrieval — corpus-aware TF-IDF + BM25, deterministic and model-free.
   Similarity is ranked against the supplied card corpus; no fixed corpus statistics are assumed.
```

- Exports (1): MeridianStruct
- Functions (15): abstract, bm25Tokens, corpusStats, cosine, counts, idf, mineTemplates, normText, ochiai, rankCards, scorePair, similarity, toks, topSimilar, vector
- Settings (1): API = { abstract: abstract, similarity: similarity, mineTemplates: mineTemplates, ochiai: ochiai

## Generator and AutoFeed

### apps/parallel/web/meridian-autofeed.js (840 lines)

```text
Meridian AutoFeed: the generator feeds Diagnose on its own, and every fix the Sandbox proves becomes a card.
   One cycle:  MeridianGen.make -> the fix ladder (below), every step's fix checked by MeridianSandbox.verify
               pass -> MeridianSandbox.keep (proven/<id>/) + MeridianLibrary.put(card, source "generator"), no questions
               fail -> recorded (counters, the recent-failures list, and Core's lessons: what the models tried)
               then wait intervalS and start the next case.
   The fix ladder (2.6.31), cheapest first, each step only when the one before did not pass:
     1. the fix templates and math (MeridianRepair.repair): Core's proven cards replayed, then patterns ranked by what this
        phone learned; each candidate is a real Sandbox run. A run that got really further is handed on (see repair).
     2. the debugger (meridian-debug.js) runs the failing program once and reads the real values where it fails; a program
        that does not build skips it and the compiler's message goes on instead (there is nothing to run).
     2b. 3.0.00: Core's Reasoner (no model) names the three likeliest causes and the check that tells them apart; the models
        get it with the debugger's view, and a case nobody fixes ends with it. The Sandbox's verdict teaches it.
     3. model line 1 (the fixer, 8080): up to WIDE small patches, each verified as it arrives.
        3.0.00: per failure family the ladder learns which lines pay; one that keeps failing there is mostly skipped.
        With Parallel's helper off (Core > Helpers): no templates, debugger, Reasoner or ladder learning; the models still run.
     4. model line 2 (the helper, 8081) with the debugger's view of the best failed attempt.
     5. model line 3 (the judge, 8082).
     Steps 1 and 2 are tools that need no model and always run. The model seats are optional, in this order; an empty
     seat is skipped and nothing stands in for it. With no model at all the debugger's findings are shown with the verdict.
     Every failed attempt goes to the next line (what it changed, what the run printed), and a reply that repeats one is
     not run again. One model line is in memory at a time (MeridianDiag.fix.line): a phone that cannot hold three models
     still runs all of them, one after the other; line 1 is put back when the queue of cases is empty. When every step
     fails the case is "Not fixed": nothing is ever called fixed that the Sandbox did not pass.
   Knowledge goes through Meridian Core: proven fixes (kind "fix") and lessons (kind "lesson", what a model tried that the
   Sandbox failed) are read from the library before the ladder and written to it after; Core decides what it keeps (a fix
   for the same change retires its lessons). The template ranking stays on the phone (meridian-repair.js says why).
   The card says which step made it: tools.repair = "template:<pattern>" or "model:<model>".
   Up to two cycles run side by side (the Sandbox's own limit of 2 sessions; 1 without Meridian Core, the Sandbox queues the
   rest); the models take one case at a time. A card is written only for a fix verify() passed: stdout byte-for-byte the
   clean program's, exit 0.
   API (window.MeridianAutoFeed): start({ langs, size, files, faults, intervalS, cycles }), stop(), status(), on(event, fn)
   2.6.30: runOwn({ lang, code, expect }, onStep) and stopOwn(): your own code through the same path (see "your own code" below).
   Events: "case" (a new case), "try" (a step's progress, with a note), "fix" (the fix to verify: by template or Diagnose),
   "trace" (the debugger's view), "verdict" (pass or fail, with by: "template"|"fixer"|"helper"|"judge" and steps), "error"
   (a step could not run), "idle" (the loop ended). Each listener gets one object; the same objects go out as the DOM event
   "meridian-autofeed".
   Counters (cases, fixed, byTemplate, byModel = byFixer + byHelper + byJudge, failed, errors, by language, and per language
   and fault kind for the generator's steering) and the last failures are kept in localStorage.
```

- Exports (1): MeridianAutoFeed
- Uses (10): MeridianAdapters, MeridianDebug, MeridianDiag, MeridianGen, MeridianLibrary, MeridianMind, MeridianRepair, MeridianRouter, MeridianSandbox, MeridianTrace
- Typed ports (1): tlm.care
- Home paths (1): ~/meridian-sandbox/dbg/
- Functions (60): addXp, afterTemplates, b64, bump, careBusy, careWait, cycle, debugView, done, emit, familyOf, fixCase, hash, helperOn, inputHash, knowledge, ladderArms, ladderLearn, ladderSkip, lesson, lineFor, load, mainOf, makeCard, makeFresh, missing, modelFix, noBuild, on, outcomeOf, ownError, pickSize, pickWeighted, reasonFor, reasonText, remember, runOwn, save, seats, seenSet, shapeOf, signature, skillName, skillXp, sleep, start, status, steer, stop, stopOwn, tally, templates, textsFor, toolFor, toolsFor, viewText, weightOf, withCards, withModels, worker
- Settings (11): STORE = "md-autofeed-v1", FAIL_MAX = 30, WORKERS = 3, WIDE = 12; SIZES = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000]; KIND_MAX = 200; FLOOR = 0.15; XP_KEY = "meridian-skill-xp"; SEEN_KEY = "meridian-gen-seen", SEEN_MAX = 3000, seen = null; HOME = "/data/data/com.termux/files/home", dbgTools = {}; MDTOOL = { pdb: "pdb", node: "node inspect", lldb: "lldb", gdb: "gdb" }; LADDER = "autofeed.ladder.v1", LADDER_MIN = 6; LINE = { fixer: 1, helper: 2, judge: 3 }, REFINE = 3, REFINE_RUNS = 8, CASE_MS = 240000, SEAT_MIN; OWN = {   /* the generator's own commands for one file (gen/<lang>.json), with the file named */

### apps/parallel/web/meridian-gen.js (415 lines)

```text
Meridian error generator (window.MeridianGen). Builds a real, deterministic program for one language out of the code
   blocks in gen/<lang>.json, runs it in the Sandbox (its stdout becomes the expected output), then breaks a copy with
   1 to 3 faults from the language's catalogue and keeps the real error the broken copy produces.
   The engine only assembles and mutates; every program, fault and command lives in the data files.

   Data file (gen/<lang>.json), in short:
     names   { main, mod, hdr? }             file names; {x} = b, c for the 2nd and 3rd file
     head    { main:[], mod:[] }             first lines of each file; import: line(s) main adds per module file
     ns/pub  { main, mod }                   how main calls a block's test (prefix) and what a module's test needs (pub/export)
     call, main, tail                        the runner: one call line per block instance, %CALLS% %N% %EXPORTS% markers
     run     { build, cmd } or variants      %SRC% = source files, %MAIN% = main file
     rx      [{ kind, re, to, zone, balanced?, desc? }]   line faults found by pattern (syntax, wrong import)
     blocks  [{ id, p:{A:[lo,hi]}, code:[] }]
     snippets [{ id, size, p:{A:[lo,hi], W:["word", ...]}, code:[] }]   whole programs for the sizes below 100 lines
     minProgram, snippetNote                 languages that need boilerplate (C, C++, Go): the smallest valid program's lines
   In block code: @N@ name suffix of the instance, @T@ its test function, @P@ pub/export prefix, @M@ the file's table
   (Lua), @A@..@D@ constants. A fault site is written inline as §kind§clean text§broken text§ (one line, no § inside).
   Each test prints one line and returns its number of failed checks; main exits 1 when any check failed.

   Sizes below 100 lines (1, 5, 10, 25, 50) use the snippet tier instead: one tiny real program of that tier, no
   self-test harness (it would not fit), always one file. Real bugs are often 1 to 3 lines, and small cases let the
   knowledge cards grow from simple to complex. A snippet prints a computed result, so the clean stdout is the expected
   output. Its line count is at most the size; where a language needs boilerplate (C needs #include and main, Go needs
   package, import and func main) "1 line" means the smallest valid program, given as minProgram in its data file.
```

- Exports (1): MeridianGen
- Uses (1): MeridianSandbox
- Functions (22): assemble, balanced, build, candidates, checkTools, describe, errorOf, fails, fill, instance, load, make, modName, pickFaults, probeTs, rngOf, runSpec, sandbox, snippet, srcName, texts, typo
- Settings (5): LANGS = ["python", "c", "cpp", "javascript", "typescript", "bash", "go", "rust", "lua", "ruby"]; SIZES = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000], MAX_LINES = 5000; MULTI_MIN = 100; LABEL = {; SITE = /§(\w+)§([^§]*)§([^§]*)§/g

### apps/parallel/web/meridian-trace.js (176 lines)

```text
MERIDIAN_TRACE  meridian-trace.js (3.0.00, Parallel's own file): training traces for the owner's own models.
   Off by default. When the owner switches it on (Diagnose > Generator > Training traces), every model attempt of the fix
   ladder is kept with what the Sandbox measured for it:
     the exact system and user prompt the seat got, the raw reply (thinking included), the role (fixer, helper, judge),
     the model, the temperature, the reply form (whole / region), the cards the ICM router added, and the verdict
     (pass, build failure, crash, wrong output, too slow, no candidate, repeat, Sandbox error) with its reason.
   Why: the calibration (meridian-diag-fix.js) keeps only counts. A count cannot train a model; a prompt, a reply and a
   real Sandbox verdict can (supervised examples from passes, preference pairs pass vs fail on the same case).
   Rules:
     - Nothing leaves the phone. Records go to Termux, ~/meridian-train/traces-YYYYMMDD.jsonl, one JSON object a line.
     - Secrets are masked before a record is stored (keys, tokens, private keys, password= lines).
     - The verdict is only ever the Sandbox's (C8): a model's own claim is kept as text, never as a result.
     - Records wait in a small local queue until Termux takes them; a record that cannot be kept is counted as lost and
       shown as lost, never dropped silently.
     - Not Core knowledge, not a card, not a lesson: traces never change what the suite knows or trusts (C2).
   API: window.MeridianTrace.on() / set(bool) / capture(p, raw, info) / record(caseObj, fx, verdict, by, why) / flush() /
        stats() / html()
```

- Exports (1): MeridianTrace
- Uses (2): MeridianSandbox, MeridianSecrets
- Home paths (5): $HOME/meridian-train, $HOME/meridian-train/traces-, ~/meridian-train/, ~/meridian-train/traces-, ~/meridian-train/traces-YYYYMMDD.jsonl
- Functions (19): b64, cap, capture, day, esc, flush, html, ls, m, mask, next, on, outcome, readJ, record, saveStats, set, stats, writeJ
- Settings (7): KEY = "md-trace", QUEUE = "md-trace-queue", STATS = "md-trace-stats"; FIELD_MAX = 64000; CHUNK = 32000; QUEUE_MAX_BYTES = 1500000; FLUSH_AT = 5; SECRETS = [; ASSIGN = /((?:api[_-]?key|access[_-]?token|auth[_-]?token|secret|password|passwd|bearer)["']?\s*[:=

## Debugger

### apps/parallel/web/meridian-debug.js (1012 lines)

```text
Meridian Debug: the debugger engine of Parallel. No DOM, no bridges, and it runs nothing itself.
   It builds the exact shell scripts a debug session runs in Termux and reads what the real tools print:
   pdb (Python), node inspect (JavaScript), lldb or gdb (C and C++). The page shows every script before it becomes a job.

   A live session (needs Meridian Core, because it takes more than one job at a time):
     session   one long job (sessionScript). It checks the tools, makes a private folder under Termux's home
               ($HOME/.meridian-debug/<id>, mode 700), creates a named pipe "in" and a log "out" there, and starts the
               debugger in its own process group, reading the pipe and writing the log. Its own output is only a few
               control lines (tool found, ready, why it ended). It ends the debugger and removes the folder when it ends
               for any reason: Stop, cancel, an idle timeout, too much output, or the debugger exiting.
     action    one short job per thing the user does (actionScript). It writes debugger commands into the pipe, waits for
               the debugger's answer in the log, and prints only that answer, cut to under 30 000 bytes with its end
               kept. Core keeps only the last 40 000 characters of a job's output, so the answer is never read from the
               session job, and what must not be lost (where to resume, the stack, the variables) is at the two ends.
     markers   each answer is cut into parts by lines the debugger itself echoes (__MD<key>:<n>:<part>__). The key is
               random per session, so text printed by the user's program cannot pass for a marker.
     pause     pauseScript interrupts a running program (a signal, or node's own pause command).
     stop      stopScript, or cancelling the session job: both end the whole process group and remove the folder.

   Without Core there is one job slot, so there is no stepping: snapshotScript runs the program once to a line, prints
   the call stack and the local variables there, and quits. Same folder, same cleanup.

   Record shapes:
     Session { id, key, lang, tool (null for C until the session says which one it found), file, cwd, base, source,
               breakpoints [ { file, line | func, id, state ("set"|"moved"|"refused"), note } ], seq, pending {n: Action},
               launched, ended, view }
     View    { status ("starting"|"paused"|"fault"|"running"|"finished"|"stopped"|"killed"|"failed"), note,
               file, line, func, stack [ { file, line, func, lib } ], locals [ { name, value, type } ], localsOf,
               evals [ { expr, value } ], output, cut }
     Action  { n, kind, script, shown [debugger commands, for the bubble], purpose }
```

- Exports (1): MeridianDebug
- Termux packages (5): clang, gdb, lldb, nodejs, python
- Home paths (1): $HOME/.meridian-debug/
- Functions (84): action, actionScript, add, addOutput, alias, baseOf, body, breakRefusal, breakWords, clean, clearWords, collectScript, createSession, ctl, declared, dirOf, evalValue, evalWords, findLine, forget, head, isLib, isNoise, jobLost, jsNames, langOf, launchLines, listScript, mark, marker, missing, moveWords, nodeItems, nodeLocals, nodeName, nodeStack, noteTool, okBin, okFile, okId, okLine, okName, onOpen, oneLine, open, ownFile, parseBreak, parseList, parseLocals, parseOut, parseProbe, parseStack, pauseRefusal, pauseScript, plan, preamble, preview, probeScript, prog, purpose, q, quitWords, randomKey, readAnswer, readSession, readSource, readsInput, report, sameBreak, say, sdir, sessionScript, setPlace, setSource, snapshotScript, sourceScript, stopAllScript, stopLines, stopScript, tag, toolsFor, unprompt, useTool, userStopped
- Settings (19): LIMIT = 2; HOME_DIR = ".meridian-debug"; IDLE_SECS = 900; WAIT_SECS = 20; SNAPSHOT_SECS = 60; FLOOD_BYTES = 67108864; LINE_BYTES = 2000, HEAD_LINES = 40, TAIL_LINES = 220; ANSWER_BYTES = 30000, ANSWER_HEAD = 5000, ANSWER_TAIL = 22000; MAX_BREAKPOINTS = 40, MAX_OUTPUT = 60000; STOPPED_BY_ANDROID = "Android stopped the session"; ANDROID_HINT = "Android's background-process limit ended the debugger. This is the system ending backgrou; LANGS = {; TOOLS = {; SEES = {; PDB_LOCALS = '!print("\\n".join("%s = %s" % (k, __import__("reprlib").repr(v)) for k, v in list(locals(; KIDS = 'kids() { local c; ENDALL = 'all="$(kids "$p") $(tagged)"; SRC_LINES = 200, SRC_BYTES = 160; PROMPT = { pdb: /^(\(Pdb\) )+/, node: /^(debug> )+/, lldb: /^(\(lldb\) )+/, gdb: /^(\(gdb\) )+/ }

## Sandbox

### apps/parallel/web/meridian-sandbox.js (351 lines)

```text
Meridian Sandbox: runs generated programs in Termux for the generator, Diagnose and Code on request.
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
     job(cmd, maxMs) -> Promise<{ out, code }>      one job through Parallel's runner (no session slot; for short reads)
```

- Exports (1): MeridianSandbox
- Uses (5): MeridianDiag, MeridianMind, MeridianRouter, MeridianSandboxRun, MeridianWork
- Termux packages (1): in between is seen after that
- Home paths (5): $HOME/.meridian/sandbox/run.sh, $HOME/meridian-sandbox/gen/run-, ~/.meridian/sandbox/run.sh, ~/meridian-sandbox/gen/proven/, ~/meridian-sandbox/gen/run-
- Functions (38): auditEvent, b64, caseFiles, clampInt, coreOn, cut, episode, fail, fenced, flush, frame, host, inDir, installed, keep, limit, lineCount, newId, normFiles, okCaseId, okPath, parseRun, pump, randomKey, readTools, repairEpisode, run, runJob, session, sha256Hex, shortDiff, tail, timeouts, tools, unb64, upload, verify, wipe
- Settings (13): LIMIT = 4; CHUNK = 60000; OUT_CAP = 22000; ERR_CAP = 2400; BUSY_WAIT_MS = 180000; LANGS = ["python", "c", "cpp", "javascript", "typescript", "bash", "go", "rust", "lua", "ruby", "j; BUILD_T = { c: [30, 12], cpp: [60, 30], rust: [90, 45], go: [45, 15], typescript: [45, 15], java: [6; BUILD_MEM = { cpp: 1536, rust: 1536, go: 1024, typescript: 1024, c: 768, java: 1024, kotlin: 2048 }; RUN_SH = SR.text; REASONS = { busy: "Termux is busy with another command.", full: "Too many commands are running.", mi; INSTALL_CHECK = SR.install; SLOT = { python: "code-py", c: "code-c", cpp: "code-c", bash: "code-sh", javascript: "code-web",; LANG_NAME = { python: "Python", c: "C", cpp: "C++", bash: "Bash", javascript: "JavaScript", typescript

### shared/web/meridian-sandbox-run.js, shared (133 lines)

```text
Meridian Sandbox runner (3.0.32): run.sh, the one script that runs a program in Termux under the Sandbox's limits (a private
   folder that is wiped, ulimit, a timeout over the whole process group, stdin from /dev/null, a framed result). It was
   Parallel's alone; now every app that runs programs installs the same script when it is missing or older, so no app
   depends on another having been opened first. Parallel's meridian-sandbox.js and Chat's Model Lab both use it.
   window.MeridianSandboxRun = { VERSION, text, install }   install: shell lines that put run.sh in place (prints SANDBOX_INSTALLED
   when it wrote it) and leave its path in $S.
```

- Exports (1): MeridianSandboxRun
- Termux packages (1): coreutils
- Home paths (3): $HOME/.meridian/sandbox, $HOME/.meridian/sandbox/run.sh, $HOME/meridian-sandbox/gen
- Functions (1): b64
- Settings (3): VERSION = 3; TEXT = [; INSTALL = "S=\"$HOME/.meridian/sandbox/run.sh\"\n" +

## Code on request and Build

### apps/parallel/web/meridian-code-engine.js (556 lines)

```text
Meridian Code Engine (3.0.18): the checks behind Code on request (window.MeridianCodeEngine). meridian-codegen.js runs
   the stages; this file holds, per language, what each stage runs in the Sandbox and how its output is read.

   Stages (the order meridian-codegen.js runs them in):
     spec     the request becomes a specification: interface, inputs, outputs, errors, edge cases, worked examples
     tests    the tests are written from the spec BEFORE the program, against a stub: they count only when they run and
              fail on the stub (proof that they check something); then they are locked
     write    up to 3 drafts against the locked tests; the first that passes is kept, else the best goes to the Fixer
     strict   the compiler's and linter's strictest useful settings on the program (never on the locked tests), then the
              tests again: C/C++ -Wall -Wextra -Werror with UndefinedBehaviorSanitizer (and AddressSanitizer where it runs),
              Python py_compile + ruff/pyflakes + warnings as errors, TypeScript tsc --strict and more, Go vet, Rust clippy
              or warnings as errors, Ruby -w, shell bash -n + shellcheck, JavaScript node --check + --throw-deprecation
     edge     extra tests for edge cases and error paths, written from the spec; the locked tests stay as anchors
     coverage line coverage of the program by all tests, at least COVER_MIN %; under it, tests for the missed lines are
              added and it is measured again. main() / the command-line wiring and a web page's DOM wiring do not count
     fuzz     C and C++: a libFuzzer harness, FUZZ_S seconds with the sanitizers; a crash goes to the Fixer
   Every command runs under sh (POSIX) in the Sandbox's folder and runs the locked tests too, so no repair can break them.
   A tool that is missing makes its stage BLOCKED with the reason, never PASS.

   Lines printed for the engine (stdout):
     MERIDIAN-TOOLS: <what ran>                       the strict stage's tools
     MERIDIAN-COV <file> <covered> <total> <missed>  one per program file (missed: comma list of line numbers or -)
     MERIDIAN-COV-BLOCKED <reason>                    no coverage tool for this language here
     MERIDIAN-FUZZ-BLOCKED <reason> / MERIDIAN-FUZZ-READY / MERIDIAN-FUZZ-OK
```

- Exports (1): MeridianCodeEngine
- Termux packages (21): bash, clang, crystal, dart, elixir, erlang, ghc, golang, groovy, lua54, nim, nodejs, openjdk-21, perl, php, python, ruby, rust, scala, swift, zig
- Functions (21): W_set, blockEnd, braceBlock, cFamily, checks, codeLine, coverage, fuzzState, goCov, inQuotes, jsCov, lineAt, missedText, mutate, mutationScore, progOf, repoMap, sanProbe, stripCode, tools, unreachable
- Settings (13): COVER_MIN = 80, FUZZ_S = 60, DRAFTS = 3; C_TESTS = ["test.c", "test_edge.c", "fuzz.c", "mfz_probe.c", "asan_probe.c"]; CPP_TESTS = ["test.cpp", "test_edge.cpp", "fuzz.cpp", "mfz_probe.cpp", "asan_probe.cpp"]; JS_HELPERS = ["test.js", "test_edge.js", "check_page.js", "meridian_cov.js"]; LANG = {; PY_COV = [; JS_COV = [; HELPERS = { "meridian_cov.py": PY_COV, "meridian_cov.js": JS_COV }; MUT_MAX = 30, MUT_S = 15, MUT_MIN = 80, MUT_FLOOR = 60, MUT_VALID = 5; MUT_OPS = [; DEF = {; DEF_OF = { typescript: "javascript", web: "javascript", cpp: "c", kotlin: "jvm", java: "jvm" }; CONTRACT = {

### apps/parallel/web/meridian-codegen-save.js (53 lines)

```text
Safe, explicit materialization of CodeGen output into a Termux project folder.
```

- Exports (1): MeridianCodegenSave
- Functions (4): call, cleanFiles, cleanFolder, save
- Settings (1): MAX_FILE = 60000, MAX_TOTAL = 2097152, MAX_FILES = 64

### apps/parallel/web/meridian-codegen.js (1130 lines)

```text
Meridian Codegen: Code on request for Parallel (window.MeridianCodegen, see /home gen-contract "Code on request").
   The model writes a program and its tests; MeridianSandbox runs the tests; a failure goes to Diagnose
   (MeridianDiag.fixCase) and the fix is run again, at most 5 rounds. Code is called working only when the Sandbox ran
   its tests with exit 0; otherwise the last attempt comes back with its failures listed.

   The model is Chat's, reached through Meridian Core like Chat and NullCloud do it: the engine's address from the
   prm.engine port (Chat owns it), the request sent by Core's work service (MeridianWork "http"), the answer read from
   the tlm.work.parallel port. Online (3.0.00): Chat's online seat, asked through Chat (meridian-cloud.js); Parallel holds no key.

   Size: up to 1000 lines in one go. Above that (or when the local model's context is too small for one go) the model
   first lists the parts (one module/file each), then writes one part at a time; each part is tested in the Sandbox
   (with the parts before it) before the next is written. 3.0.00 (Constitution C7): no total cap; a program is as large
   as its parts add up to. ONE_GO is the size of one part, a shape, not a limit. Premium off keeps its own product tier.
   3.0.00 hooks for the Forge (meridian-forge.js): o.knowledge (text added to every write prompt: Core's knowledge with
   trust labels), o.reviewPlan(plan) -> Promise<plan> (the plan is reviewed before any part is written).
   Tests are the specification once they are proven to run: LLM-written tests are often broken themselves (a call to a
   test function that was never defined, a bad import), and broken tests locked in round 1 could never pass. So the
   tests are locked only after a Sandbox run shows they run (pass, or fail on the program); a failure that starts in a
   test file before any check ran sends the tests (only them) back to Diagnose, up to 2 times. After locking, a fix may
   change program files only. report.tests says in which round each part's tests were locked.
   Fixes: Diagnose rewrites whole regions as JSON (meridian-diag-fix.js; Chat's llama-server gets the JSON schema), up
   to 2 candidates per round, each run in the Sandbox; the second one is told how the first failed (self-debug). A slow
   model (a fix ask over 3 min) drops to 1 candidate for the rest of the run.
   Sizes go down to 1 line; under TINY lines the request is one short prompt.
   Reader model (2.6.7, when Chat runs one): Diagnose asks it where the bug is in every repair round (attempt.reader), and
   the test-or-program question asks it first (attempt.testReader); testFault stays the rule that decides.
   Each part (one go: the whole program) gets one focused skill card from the ICM router (meridian-router.js, kind "code")
   as a strict contract; report.contracts and the library cards' tools ("card:<id>": version) record which version.
```

- Exports (1): MeridianCodegen
- Uses (11): MeridianAdapters, MeridianAutoFeed, MeridianCodeEngine, MeridianDiag, MeridianJobs, MeridianLibrary, MeridianMind, MeridianPremium, MeridianRouter, MeridianSandbox, MeridianWork
- Typed ports (1): prm.engine
- TCP ports (1): 8080
- Links (1): http://127.0.0.1:8080
- Functions (95): S, addNote, ask, askJob, begin, build, cancel, capLines, cardsOf, caseOf, codeSlotOf, contract, core, cover, coverPrompt, done, draftPrompt, drafts, edge, edgePrompt, end, engine, engineRun, errText, estimate, examplesToTests, fence, filesOf, fin, finish, fix, fixer, fuzz, fuzzPrompt, harden, hash, heldNow, isTestOf, jobCall, jobGet, judge, keepPart, lineCount, live1, locate, lockInfo, measure, merge, mutation, one, out, parse, partPrompt, parts, planExtensionOK, planOf, planPrompt, platform, premium, preview, programView, prove, provenEpisode, putCards, quit, remember, repair, reuseCandidates, runOnce, safePath, sandboxRun, signature, sigsOf, sources, specOf, specPrompt, speed, sseJoin, step, strict, stubNote, sysPrompt, tail, testFault, testLines, testName, testsPrompt, timeoutFor, took, unplug, validateFiles, withLora, write, writePrompt, writeRun
- Settings (10): MAX_ROUNDS = 5, ONE_GO = 1000, MAX_LINES = Infinity, TOK_PER_LINE = 10, TINY = 50; CANDIDATES = 2, SLOW_FIX_MS = 180000, TEST_REPAIRS = 2; SPEED_KEY = "pm-codegen-tps"; EXTRA_FILES = {   /* files the layout needs that the model does not write */; CHECK_FAILED = /AssertionError|assertion|assert_eq|\bassert\w* failed|Expected:|expected .*(but|got|to be; BUILD_ERR = /\[build failed\]|could not compile|error\[E\d+\]|error TS\d+|:\d+:\d+: error:/; ROUTE_MS = 2500; STAGES = [["spec", "Specification"], ["tests", "Tests first"], ["write", "Write"], ["strict", "Stri; VIEW_LINES = 600; LIT = /^(-?\d+(\.\d+)?|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|true|false|True|False|None|null|\[.*\

### apps/parallel/web/meridian-forge.js (597 lines)

```text
Meridian Forge (3.0.00): Parallel's production line. From one sentence to a tested, cleaned, security-reviewed, packaged
   product, with the whole suite taking part. window.MeridianForge.

   Stages, each with its status, time and evidence (nothing is called done that was not checked):
     spec          what is asked: product kind, language (chosen from what is installed and what worked before), size,
                   requirements and acceptance criteria. A model drafts the spec when one is free; without one the kind's
                   own template is used. Offensive tools are refused here: the Forge builds defensive security only.
     knowledge     what the suite knows: Core's Mind (proven fixes, lessons of what failed, learned cards, sources), each
                   with its trust label, scoped to this phone; lessons are passed on as "avoid".
     system        what this phone can do now: the language's toolchain in Termux (versions), Core's Survival Mode, free
                   memory, which model slots are up (Chat's main 8080, helper 8081, judge 8082). A missing toolchain stops
                   the line with the exact install command: installing is the owner's step.
     architecture  the plan of parts (Code on request plans it); reviewed before any part is written: model-free checks
                   (every requirement covered by a part, part sizes) and, when the judge slot is up, the judge's review,
                   which may reorder the parts.
     build         Code on request writes each part with its tests, the Sandbox runs them, Diagnose repairs, every part
                   proven before the next. No size cap (Constitution C7).
     diagnosis     only when the build did not pass: the panel. Every free model slot diagnoses the failure on its own,
                   model-free localization ranks the lines, and the hypotheses that independent slots agree on are tried
                   in one more full build. Disagreement is reported, not hidden.
     clean         the language's own checkers in the Sandbox (compile checks, linters that are installed); warnings counted.
     security      a static review of every file: secrets, command and code injection, unsafe C functions, disabled TLS
                   checks, dangerous deletes, plaintext transport. Each finding: file, line, rule, severity, what to do.
     product       the product: the program and its tests, README.md (spec, architecture, how to build, run and test,
                   security, trust), FORGE.json (every stage with its evidence) and MANIFEST.sha256 (every file's hash).
     learn         the suite learns: an outcome per stage for the Learning Kernel, a recipe card for this kind of product
                   (trust SOURCE until reused and verified), the report as a document in Core's Mind.
   Saving the product into Termux is a consequential action (Constitution C4): it goes through Core's Proof Engine with all
   eight parts, writes into a new folder only (any size, in chunks), and is verified by sha256sum -c afterwards.
```

- Exports (1): MeridianForge
- Uses (4): MeridianCodegen, MeridianMind, MeridianRepair, MeridianSandbox
- Typed ports (1): tlm.phone
- Termux packages (8): bash, clang, golang, lua54, nodejs, python, ruby, rust
- Home paths (1): ~/forge/
- Functions (35): add, armMean, b64, buildLine, chooseLang, clean, clip, coverage, done, engine, excerpt, finishLine, flush, jsonOf, kindOf, knowledge, learn, next, now, outcome, overlap, panel, product, q, readme, reviewPlan, run, save, seats, security, sha256, slug, specPrompt, templateSpec, toks
- Settings (8): STAGES = [; NAME = { python: "Python", c: "C", cpp: "C++", javascript: "JavaScript", typescript: "TypeScript"; PKG = { python: "pkg install -y python", c: "pkg install -y clang", cpp: "pkg install -y clang",; KINDS = [; PROGRAM = { id: "program", label: "program", size: 500, langs: ["python", "javascript", "go", "rust"; OFFENSIVE = /\b(ransomware|keylogger|key ?logger|botnet|ddos|credential (stealer|harvest\w*)|steal\w*; LINT = {; RULES = [

## Plan (Project)

### apps/parallel/web/meridian-project.js (299 lines)

```text
Meridian Project (3.0.32): several programs that work together, written one by one in Parallel's Code on request.
   1. Plan    the model reads the request (and the owner's own files) and lists the programs: name, language, its job, its
              interface (what it reads, writes, prints, serves) and which programs it needs. Nothing is written yet.
   2. Confirm the owner sees the plan, can drop a program, change a language or a size, and starts it (or plans again).
   3. Write   program by program, in the order the needs give, each through MeridianCodegen.write (its own tests in the
              Sandbox, its fix rounds), each told the interfaces and the public code of the programs it needs.
   4. Together run_all.sh, written by the model for the project folder, runs the programs together in the Sandbox and must
              print PROJECT OK; one fix round on the script when it does not. Said plainly when it still does not.
   5. Save    everything in ~/meridian-builds/project-<name>/ (one folder per program, the owner's files, run_all.sh).
   window.MeridianProject: pane() -> html, wire(root), state(), parsePlan(text), order(plan), promptFor(plan, p, done),
   plan(), start(), stop(). The owner's own files go in as they are (path and text), never changed by the model.
```

- Exports (1): MeridianProject
- Uses (5): MeridianCodeEngine, MeridianCodegen, MeridianCodegenSave, MeridianSandbox, MeridianWatch
- Home paths (1): ~/meridian-builds/project-
- Headings (1): Together
- Buttons (7): Add the file, Local · ' + E(s.local ? s.local.name : "none") + ', New project, Online · ' + E(s.online ? s.online.name : "none") + ', Plan again, Remove, Stop
- Functions (28): CG, E, allFiles, cycles, fence, fresh, install, installCmd, liveHtml, livePaint, order, paint, pane, parsePlan, plan, planMessages, problems, progRow, promptFor, runAll, save, say, scriptAsk, start, stop, together, via, walk
- Settings (2): RULES = ["At most " + MAXP + " programs; PKG = { python: "python", c: "clang", cpp: "clang", javascript: "nodejs", typescript: "nodejs",

## Labs

### apps/parallel/web/meridian-labs-engine.js (656 lines)

```text
meridian-labs-engine.js: Labs' test engine and the Android Auto feed.
   Discover -> Plan -> Execute -> Evidence -> Diagnose (follow-up tests) -> Verify (again next cycle) -> Report.

   It builds nothing it can borrow:
     the phone, privileged      MeridianExec (meridian-priv.js): Core's helper as the shell user (uid 2000, like adb), or
                                through su when Core proved root. The access level is MeridianCap's (Core's own record);
                                Labs never asks the owner and never runs su to find out.
     the phone, as an app       Termux (MeridianRepro.sh) for what any app may read (getprop, uname, the lib folders)
     readings                   MeridianTelemetry (core-telemetry.js): CPU, GPU and battery temperature, RAM. Core is the
                                one reader; Labs asks for it only while the Test tab is open.
     Android file checks        MeridianAndroidEng.check (Android Lab's parsers: init .rc, SELinux .te and contexts, VINTF,
                                Android.bp/.mk, device tree, Kconfig, manifests) on files from the sandbox
     repairs                    the Fixer (MeridianLabs.fixer -> pmDiagnose): the screen moves to the Fixer page
   Every result has a status and the kind of evidence behind it:
     status    PASS (ran and passed) · FAIL (ran and failed) · BLOCKED (a tool, an access level or a runner is missing; the
               reason names it) · NOT TESTED (nothing was run) · UNKNOWN (ran, the evidence does not decide)
     evidence  DEVICE (read on this phone) · EMULATOR · HOST (Termux on this phone) · SOURCE (files) · SIMULATED · INFERRED
               · NONE. Nothing becomes PASS without the output it came from, kept with the result.
   The Android Auto feed runs the plan again and again: each cycle discovers again (new material, a fetched source, a new
   access level), runs the follow-up tests a failure asked for, and compares with the last run of the same target, so a
   PASS that turns FAIL is marked as a regression and a FAIL that turns PASS as fixed.
   3.0.20 Core owns the results: every run goes to Core as an episode (slot "android", the results as evidence) and every
   PASS or FAIL as an outcome of the "labs" learner, so all apps and Aurora read them from Core. The screen keeps a cache of
   the last 30 (logs cut to 4 KB) only to draw itself; it is never the store. Runs are also written in full to the sandbox:
   ~/.meridian/labs/<session>/runs/<run id>/report.json and report.md. Nothing here writes outside the sandbox, flashes,
   remounts or changes a setting; device commands only read.
```

- Exports (1): MeridianLabsEngine
- Uses (7): MeridianAndroidEng, MeridianLabs, MeridianLabsLibrary, MeridianLabsRunner, MeridianMind, MeridianRepro, MeridianTelemetry
- Termux packages (1): binutils
- Home paths (5): $HOME/.meridian/labs, $HOME/.meridian/labs/, ~/.meridian/labs, ~/.meridian/labs/, ~/.meridian/labs/lab
- Links (1): https://source.android.com/static/docs/core/architecture/kernel/gki-
- Buttons (5): Discover tests, Open in the Fixer, Remove this session, Run all (' + S.plan.length + '), Stop
- Functions (57): $, E, after, b64, blocked, chip, clean, counts, cut, cycle, def, denied, dev, discover, feedOn, finish, html, itemPath, kb, labs, last, lazyTest, level, loadRuns, md, metersHtml, need, now, paint, paintMeters, paintRow, paintSum, parseManifest, props, q, res, rowHtml, runAll, sandbox, saveRuns, say, sbq, secs, sizeRead, step, storageHtml, sumHtml, target, targets, termux, toCore, tools, unpackPath, via, withTimeout, workDirSh, writeReport
- Settings (7): PROPS = ["ro.product.manufacturer", "ro.product.model", "ro.product.device", "ro.build.fingerprint; TOOLS = ["git", "clang", "make", "llvm-readelf", "readelf", "gpg", "qemu-system-aarch64", "dtc", "; AREAS = ["Environment", "Phone and build", "Kernel and drivers", "Vendor, HALs and services", "SEL; ANDROID_FILES = "\\( -name '*.rc' -o -name '*.te' -o -name '*_contexts' -o -name 'manifest*.xml' -o -name; LIC = { "GPL-2.0": /GNU GENERAL PUBLIC LICENSE\s+Version 2/i, "GPL-3.0": /GNU GENERAL PUBLIC LIC; RUNS = loadRuns(); CSS = ".lte{display:flex

### apps/parallel/web/meridian-labs-knowledge.js (137 lines)

```text
meridian-labs-knowledge.js: the knowledge tree, read by Labs (window.MeridianLabsKnowledge).
   The tree (Core's knowledge pack, MeridianCards / MERIDIAN_KNOWLEDGE_DATA) holds the phone problems the owner solved for
   people: each card has a problem, its symptoms, the method and a status. Labs turns that into four things:
     where        each card is placed on the parts of the Android map it is about (kernel, a HAL, SELinux, the bootloader...)
     what         per part: fixed (proven: proven on a device; verified: a checked answer), open (inbox: not reviewed or not
                  solved yet), how-to (method cards)
     test         a card's symptoms (an error line, a log message, a property) become one phone test, kt.symptoms: the logs
                  and properties of this phone are searched for every symptom; a hit is FAIL and names the card and its fix
     how          the commands in a card are split: read-only ones (getprop, logcat, dmesg, cat, ls, dumpsys, service list,
                  lshal, uname, getenforce...) Labs may run on its own; anything that writes, flashes, mounts, changes
                  SELinux or reboots is shown as a manual step and never run by Labs
   What Labs finds goes back next to the card on this phone ("seen here" with the date), kept apart from the card's own
   status: a symptom seen on this phone is not a proof of the card's fix.
```

- Exports (1): MeridianLabsKnowledge
- Uses (4): MeridianAndroidGen, MeridianCards, MeridianLabsEngine, MeridianMind
- Buttons (1): Run
- Functions (17): E, aboutPhone, addTest, answer, boot, bucket, cards, commands, index, mark, partHtml, partsOf, repaint, seen, signatures, summary, text
- Settings (6): READONLY = /^(getprop|logcat\s+-d|logcat\s+-b|dmesg|cat|ls|grep|head|tail|wc|dumpsys|service\s+(list|; CHANGES = /(^|\s)(rm|dd|mv|cp|chmod|chown|setprop|setenforce|mount|umount|reboot|fastboot|odin|flash; PHONE = /android|phone|galaxy|samsung|pixel|xiaomi|oneplus|lineage|\brom\b|\bgsi\b|twrp|magisk|ker; GENERIC = /^(command not found|permission denied|no such file or directory|not found|operation not p; IDX = null, AT = 0; OUT = {}

### apps/parallel/web/meridian-labs-library.js (143 lines)

```text
meridian-labs-library.js 3.0.17: the Labs Library, sources with their provenance.
   Each entry says where it comes from (URL, maintainer, project, branch), its license as the project states it, how it
   fits this phone, the day the license was looked at, and, once fetched into the sandbox, the exact commit (integrity).
   A source whose license is unclear or decided package by package is kept in its own list: no license is not
   permission. Fetching clones into the Labs sandbox only ($HOME/.meridian/labs/<session>/library).
```

- Exports (1): MeridianLabsLibrary
- Uses (3): MeridianLabs, MeridianLabsEngine, MeridianRepro
- Termux packages (1): git
- Home paths (1): $HOME/.meridian/labs/
- Links (13): https://api.github.com/search/repositories?q=, https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git, https://github.com/TheMuppets/manifests, https://github.com/aosp-mirror, https://github.com/aosp-mirror/kernel_common, https://github.com/aosp-mirror/platform_hardware_interfaces, https://github.com/aosp-mirror/platform_system_sepolicy, https://github.com/ggml-org/llama.cpp, https://github.com/termux/proot-distro, https://github.com/termux/termux-packages, https://github.com/torvalds/linux, https://opensource.samsung.com, https://source.android.com/docs/core/architecture/kernel/gki-android16-6_12-release-builds
- Buttons (7): Add, Add to the Library, Fetch into the sandbox, Open, Open the page, Remove, Test this source
- Functions (18): E, ackOf, addFound, env, fetch, fill, find, ghHtml, html, load, ltsOf, paint, presets, q, row, save, search, sources
- Settings (3): BASE = [; KINDS = { device: "Device tree", kernel: "Kernel", vendor: "Vendor files", hal: "HAL", driver: "Dr; LICOK = /^(Apache-2\.0|MIT|BSD-[23]-Clause|GPL-2\.0|GPL-3\.0|LGPL-2\.1|LGPL-3\.0|MPL-2\.0|ISC|0BSD

### apps/parallel/web/meridian-labs-runner.js (86 lines)

```text
meridian-labs-runner.js: Labs' runner, our own workflow on GitHub (window.MeridianLabsRunner).
   The phone starts it from Termux with gh (gh workflow run labs-runner.yml), follows it (gh run list) and brings the
   results back (gh run download labs-<id>, results.json) into ~/.meridian/labs/<session>/runner/<id>/. The jobs are
   tools/labs-runner/ in the repository: "emulator" boots a virtual Android phone on GitHub's KVM runner and tests it
   (EMULATOR evidence), "kernel" builds the Android Common Kernel (HOST evidence). The Test tab's runner tests read the
   newest finished result of their job: a pending run is UNKNOWN (running), no run is BLOCKED with how to start one.
   The repository is a setting (default kukirin-ui/Clean-Meridian): its Actions minutes pay for the runs.
```

- Exports (1): MeridianLabsRunner
- Uses (2): MeridianLabs, MeridianRepro
- Termux packages (1): gh
- Home paths (1): ~/.meridian/labs/
- Buttons (1): Start ' + E(JOBS[k].name.toLowerCase()) + '
- Functions (15): E, ack, fetchRun, html, load, paint, poll, q, read, sandbox, save, say, start, termux, verdict
- Settings (1): JOBS = { emulator: { name: "Virtual phone", what: "Boots Android on GitHub's KVM runner and tests

### apps/parallel/web/meridian-labs.js (287 lines)

```text
meridian-labs.js 3.0.17: Labs, one place for testing on this phone.
   One shell around the engines that were spread over Tools: Repro Lab (meridian-lab.js / meridian-repro.js), the Android
   Engineering Engine (modules/android-lab), test material you import, and the Library of sources. The code Generator and
   the Forge are the Fixer's practice options and live on the Fixer page; when a Lab needs a repair it opens the Fixer
   (fixer(cmd, out)) and the screen moves there. Every tab shows the same target bar: which phone, which Android, which kernel and
   vendor build, which sandbox session, which imported component. Everything a Lab copies, unpacks or removes happens
   inside the session folder ($HOME/.meridian/labs/<session>); the original files are only read, never changed.
   Page state: view "labs", more = the tab (test, repro, engine, material, library).
```

- Exports (1): MeridianLabs
- Uses (4): MeridianAndroidGen, MeridianLabsEngine, MeridianLabsLibrary, MeridianRepro
- Home paths (5): $HOME/.meridian/labs/, ~/.meridian/labs/, ~/storage, ~/storage/downloads/, ~/storage/downloads/kernel.tar.gz
- Headings (1): Labs
- Buttons (6): Check it, Inspect, New session, Open in the Fixer, Remove, Replace
- Functions (35): $, E, active, after, ago, barHtml, body, check, copy, copyCmd, cur, dest, fixer, html, inspect, load, materialHtml, miss, okSrc, paintMat, q, qp, readEnv, remove, repaintBar, root, run, save, say, set, settingsHtml, sid, size, stages, tmo
- Settings (5): SET = [; ENV_SH = [; TABS = [; KIND = { kernel: "Kernel source or config", vendor: "Vendor files", system: "System image", repo:; CSS = ".lbx{gap:12px}.lbx-head h2{margin:0 0 4px

## Repro Lab and Recipes

### apps/parallel/web/meridian-lab.js (552 lines)

```text
MERIDIAN_LAB  meridian-lab.js: the pages of Parallel's Recipe Compiler and Repro Lab (3.0.00).
   Tools > Recipes: make a recipe from Console commands, from your words (with a model) or step by step; see every step sorted,
   with its rollback and any issue; check the syntax, find an undo, get a review; save and run.
   Tools > Repro Lab: keep a problem as a package (from the Console, from files picked in the home folder, or from a Forge build
   that failed), with what should happen and a time limit; replay it in Termux or in the Sandbox, shrink it to its smallest
   case (each problem stops on its own), read its whole log, ask a model for the cause, open it in the Debugger, make a fix
   recipe, export it with its size and SHA-256; after an update, recheck them all (pause, cancel, time left).
```

- Uses (4): MeridianDebug, MeridianRecipes, MeridianRepro, MeridianSandbox
- Home paths (2): ~/bin/jqpretty, ~/meridian-repro/
- Headings (1): Repro Lab
- Buttons (26): Browse your files, Cancel, Check syntax, Close, Copy, Delete, Done, Export, Find an undo (helper model), Fix recipe, Likely cause, New problem, Open, Prove the fix, Recheck them, Replay, Replay in the Sandbox, Review (judge model), Run, Save, Save changes, Show all, Show what they hold, Smallest case, Stop shrinking, Up
- Functions (49): $, E, EM, VW, actRecipe, actRepro, bind, browseHtml, capture, captureHtml, chip, detailHtml, draftHtml, dur, form, hist, known, lastRun, libraryHtml, minText, openProblem, order, plan, previewHtml, progress, proofText, railHtml, recheck, recheckHtml, recheckText, recipesHtml, recompile, repaint, replan, reproHtml, rsay, runMs, runner, saveView, say, sec, sigText, size, stepRows, tabsOf, title, viaLabel, view, work
- Settings (8): KIND = { read: "reads", change: "changes", transient: "stops", unknown: "unknown", refused: "refu; STATUS = { failing: "fails", fixed: "fixed", changed: "fails differently", "no-failure": "not repro; VERDICT = { same: "the same failure", gone: "it no longer fails", different: "it fails differently n; FILTERS = [["all", "All"], ["failing", "Failing"], ["changed", "Changed"], ["fixed", "Fixed"], ["no-; SORTS = [["recent", "Recent"], ["title", "Title"], ["status", "Status"], ["time", "Run time"]]; RANK = { failing: 0, changed: 1, unresolved: 2, "no-failure": 3, passing: 4, fixed: 5 }; VIEW = "m-repro-view"; FIELDS = { rptitle: "title", rpcmds: "cmds", rpfiles: "files", rpsecs: "secs" }

### apps/parallel/web/meridian-recipes.js (275 lines)

```text
MERIDIAN_RECIPES  meridian-recipes.js: Parallel's Recipe Compiler (3.0.00).

   From "it worked once" to a recipe that is safe to run again: preconditions, steps, a rollback for every step that changes
   something, and a post-test that measures the result. The compiler needs no model:
     - every command is sorted: read (changes nothing), transient (stops something, stores nothing), change, or unknown
     - a change gets its rollback from the command itself: what it touches is saved first (a setting's value, a file's bytes,
       whether a package was there), and the undo puts exactly that back
     - a step with no rollback (an unknown command, or one that cannot be undone) is marked irreversible and needs its own yes
     - commands that would wreck the phone or run code from the internet unseen are refused or flagged, with the reason
     - the script is syntax-checked (bash -n) in Termux before the first run
     - a post-test is required: one is derived from the steps when it can be (the package is installed, the setting reads
       back, the file exists); otherwise the recipe stays a draft until you add one
   Running: preconditions must all pass; a failing step rolls back what ran before it, in reverse; a failing post-test rolls
   back everything. Three clean runs and no failure make a recipe proven; Core's Mind keeps it and its outcomes.
   Models are optional and only propose: the main model drafts steps from your words, the helper proposes an undo for a
   command the compiler does not know, the judge reviews the finished recipe. Nothing a model writes runs without the
   compiler's checks and your Run.
```

- Exports (1): MeridianRecipes
- Uses (2): MeridianCodegen, MeridianMind
- Home paths (1): $HOME/.meridian/recipes
- Functions (26): body, classify, compile, describe, draftFrom, execute, exitOf, finish, id, jsonIn, lint, load, one, post, qp, review, rollback, save, screen, sq, stateDir, step, store, undoFor, words, wrap
- Settings (5): KEY = "m-recipes", ST = "$HOME/.meridian/recipes", STC = "/data/local/tmp/.meridian/recipes"; REFUSE = [; FLAG = [; READ = /^(ls|cat|head|tail|grep|egrep|rg|find|stat|wc|du|df|echo|printf|pwd|which|command|type|dp; TRANSIENT = /^(kill|pkill|killall|am\s+(force-stop|kill)|termux-wake-(lock|unlock)|sleep|clear|sync)\b

### apps/parallel/web/meridian-repro-train.js (435 lines)

```text
MERIDIAN_REPRO_TRAIN  meridian-repro-train.js: Repro Lab's training adapter (3.0.1.4). Dataset preparation only.

   What it does: turns the problems Repro Lab has proven (a recorded failure, a repair, then 3 Sandbox passes and 1 Termux
   pass, protocol repro-proof/1) into JSONL, one record per line, schema "meridian.repro.training.v1"
   (docs/schemas/meridian.repro.training.v1.schema.json; SCHEMA below is the same document, labtest checks they match).

   What it does not do: train anything, start a training run, keep knowledge or trust of its own. The evidence is Repro's
   (MeridianRepro.evidenceOf), the trust is Core's (the trust Core answered to the proof outcome, kept on the problem as
   proven.core.trust; a Sandbox proof is OBSERVED in Core and this file never raises it), the secrets rules are the family's
   one sanitizer (MeridianSecrets). The file is written by MeridianRepro.writeTraining, which runs the same mask in Termux and
   refuses a file the mask would still change.

   A record is exported only when it is eligible and complete:
     eligible    expected to fail; proven with repro-proof/1 (exactly 3 Sandbox and 1 Termux runs, all resolved passes,
                 exit 0); not failing again since (a regression drops the proof in Repro); Core answered the proof with a
                 trust (OBSERVED, or VERIFIED only when Core itself says so)
     complete    the failure (signature, a non-zero exit code, its output and error line, the environment it failed in);
                 the commands and the files (each file's SHA-256 must still be the captured one unless the case was
                 minimized); a repair (a linked recipe that still exists, or an environment that changed, with both sides
                 recorded) with a description and a unified diff; the times
   Anything else is rejected with its reason, never filled in. Every string is masked before validation and serialization,
   the serialized line is scanned again, and a record that still holds a secret is rejected.
   Dedup: record_id is the SHA-256 of the card id, the failure signature and the repair (kind, reference, diff), so the
   same proven repair exports once, however often it was re-proven; one export writes each record_id once.
```

- Exports (1): MeridianReproTrain
- Uses (2): MeridianRepro, MeridianSecrets
- Links (2): https://json-schema.org/draft/2020-12/schema, https://kukirin-ui.github.io/meridian/schemas/meridian.repro.training.v1.schema.json
- Functions (19): S, build, check, collect, countDeep, countOf, envLines, envOut, exportAll, incomplete, ineligible, iso, langOf, parse, same, sha256, typeOk, unified, validate
- Settings (5): SCHEMA_ID = "meridian.repro.training.v1", EXPORTER = "meridian-repro-train/1"; FILE_TEXT_MAX = 12000, FILES_MAX = 50; LANGS = { py: "python", js: "javascript", mjs: "javascript", sh: "bash", c: "c", cc: "cpp", cpp: "; SCHEMA = {; KNOWN = { "$schema": 1, "$id": 1, title: 1, description: 1, "$defs": 1, type: 1, "const": 1, "enum

### apps/parallel/web/meridian-repro.js (849 lines)

```text
MERIDIAN_REPRO  meridian-repro.js: Parallel's Repro Lab (3.0.00; 3.0.13 adds what to expect, timeouts, file checks, full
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
   (MeridianBus evr.log). Output is masked for secrets with the training traces' masks (MeridianTrace.mask).

   3.0.1.4 (the evidence protocol):
     secrets    one sanitizer for the family (shared/web/meridian-secrets.js): the same rules run in Termux as a sed script
                between the commands and the disk log, the tee and the runner's answer, so a raw secret never lands in a log;
                the page masks again before a signature, a card, the family log, the manifest, an export or the screen.
                Without a working sed no log is kept (fail closed). An export names the package files that hold a secret.
     result     three states: pass, fail, unresolved. A timeout, a runner that did not answer, a step that did not finish or
                a Sandbox error is unresolved, never a pass and never a new failure; nothing is stamped checked on it.
     card       one card a problem, id "repro-<problem id>", changed in place in Core (Mind.put with an id the app owns);
                a deleted problem's card is retired in Core (restorable for 90 days), never silently removed.
     proven     an evidence protocol, not one Sandbox pass (ClusterFuzz's fixed-testcase check, made stricter): the
                failure was recorded by a resolved run; something changed since (a linked recipe or a new environment);
                then PROOF_RUNS resolved Sandbox runs and one Termux run all pass. Core gets an outcome with scope
                "sandbox", so the card is OBSERVED at most, never phone-VERIFIED (LibCards' rule for Sandbox passes).
     minimize   only a problem whose failure reproduces now (one baseline run gives the same signature); an unresolved try
                is "?" in Zeller's ddmin: not a failure, not remembered, and the run stops when the runner keeps failing.
     models     the likely cause asks Chat's model through MeridianCodegen.ask on the Fixer's adapter slot (the language's
                code slot or fixer-shell), with Core's proven fixes, verified examples and the Reasoner as context; an
                empty or failed answer is an error, never an empty "cause". The answer is a hypothesis, never knowledge.
     survival   Core's Survival Mode (tlm.health): STORAGE_CRITICAL stops what writes much (capture, minimize, proof,
                export); a Core write Core does not take waits in a small queue and goes again later.
   3.0.1.4 (training data and Android Lab):
     evidence   evidenceOf(id): one proven problem's evidence as Repro keeps it (the failing run's exit code, output and error
                line, now kept in failedAt; the commands, the files, the recipe, the environment before and at the proof, the
                proof's runs and the trust Core answered to it). meridian-repro-train.js turns it into the training JSONL
                (meridian.repro.training.v1); writeTraining writes that file through the same Termux mask (fail closed).
     workflow   workflow(id), recheck(id), stateOf(verdict): Card, Replay, Recheck, Minimize, Prove, Evidence, Export with
                Repro's own prerequisites, and one PASS / FAIL / UNRESOLVED word a verdict, for Android Lab's Repro pane.
```

- Exports (1): MeridianRepro
- Uses (9): MeridianAdapters, MeridianCodegen, MeridianDebug, MeridianLibrary, MeridianMind, MeridianRecipes, MeridianSandbox, MeridianSecrets, MeridianTrace
- Typed ports (3): evr.log, tlm.care, tlm.health
- Home paths (7): $HOME/meridian-repro, $HOME/storage/downloads, $HOME/storage/downloads/, $HOME/storage/downloads/meridian-train, ~/meridian-repro, ~/meridian-repro/, ~/meridian-repro/train
- Functions (87): b64, between, browse, capture, cardId, careBusy, checkPaths, classify, clean, cleanDeep, context, coreSaid, debugTarget, envNow, envOf, errorLine, evidence, evidenceOf, expectOf, explain, exportOne, familyOf, files, flushq, fp, fromForge, get, heavyRefused, index, kb, keep, keepq, langOf, linkFix, logName, logsOf, manifest, maskSh, meta, mindOn, mindq, minimize, needsRecheck, norm, normPath, okPath, one, outcome, proofMissing, prove, put, readFiles, readLog, readOne, recheck, recheckAll, recheckWith, refusal, remove, replay, replayWith, runIn, sandbox, sandboxOnce, sandboxRun, secsOf, send, settle, sha256, signature, slotOf, sq, stateOf, statusLine, stop, survival, tell, termux, tidy, toMind, toolsOf, update, utf8, verdictOf, workflow, writeFiles, writeTraining
- Settings (11): KEY = "m-repro", ROOT = "$HOME/meridian-repro", CHUNK = 60000, READ = 16000; FILE_MAX = 1048576, ALL_MAX = 4194304, TAIL = 12000, LOGS = 10, LOG_VIEW = 262144; PROOF_RUNS = 3, MINDQ = "m-repro-mindq", MINDQ_MAX = 60, UNRESOLVED_MAX = 3; RUN = null; ERR = /(error|fatal|panic|traceback|exception|undefined reference|not found|segmentation|failed|; ENV_SH = [; AFTER = { same: "failing", regressed: "failing", reproduced: "failing", gone: "fixed", passes: "pa; STATE = { passes: "PASS", gone: "PASS", "not-reproduced": "PASS", same: "FAIL", regressed: "FAIL",; LANG_OF = { py: "python", js: "javascript", mjs: "javascript", sh: "bash", c: "c", cc: "cpp", cpp: "; RUNS = { python: function (m) { return "python3 " + m; MAIN = { python: /(^|\/)main\.py$/, javascript: /(^|\/)(main|index)\.js$/, bash: /\.sh$/, lua: /(

## Android Lab

### apps/parallel/web/meridian-android-gen.js (590 lines)

```text
meridian-android-gen.js: Labs' Android generator, repairer and builder (window.MeridianAndroidGen).
   The Fixer's way, for Android: practice cases with 1, 2 or 3 faults at four levels; components you describe; your own
   Android files pasted or picked from the sandbox; several at once; a pause and a number of cycles (the Android Auto feed
   for cases). What it writes is how real phones are built:
     a HAL stack     AIDL HAL in AOSP's shape: Android.bp (cc_binary, vendor, relative_install_path hw, init_rc,
                     vintf_fragments), its init .rc service (class hal, its user and groups, lazy when asked), its VINTF
                     fragment (<hal format="aidl">, $package.$type/$instance), its SELinux domain (hal_<x>_default with
                     hal_server_domain and init_daemon_domain), its file_contexts label, and main.cpp registering the
                     service with AServiceManager_addService
     a driver stack  a Linux driver (I2C IIO sensor, platform GPIO/regulator, input force-feedback haptics, LED class) with
                     its of_device_id table, MODULE_DEVICE_TABLE and MODULE_LICENSE, its Kbuild line, Kconfig entry and
                     defconfig fragment, and the device tree node that binds it (same compatible, its regulator, interrupt)
   Checks: Android Lab's parsers and cross-file checks (MeridianAndroidEng.check), two of Labs' own (a kernel driver's
   required parts; a device tree node's compatible against the drivers in the case) and the real dtc when Termux has it.
   Repair, cheapest first: (1) the repair ladder, rules that read each finding and change only that place, ranked by what
   passed before on this phone; (2) the Fixer (MeridianAndroidEng's loop with MeridianDiag.fixCase), when model seats are
   up. A practice case's answer key never reaches the repair; it only decides the verdict: no errors left, the facts of
   every file equal to the clean case's (the same services, HALs, types, labels, nodes, symbols; the same tokens for C),
   and dtc compiles the device tree when it is installed. Only then is it "fixed", stored as a card in Core's library
   (MeridianLibrary.put, kind fix) so the knowledge is shared, and counted for the ladder's ranking.
```

- Exports (1): MeridianAndroidGen
- Uses (9): MeridianAndroidEng, MeridianAndroidMap, MeridianDiag, MeridianLabs, MeridianLabsEngine, MeridianLabsKnowledge, MeridianLabsLibrary, MeridianLibrary, MeridianRepro
- Termux packages (13): android.hardware.audio.core, android.hardware.bluetooth, android.hardware.camera.provider, android.hardware.gnss, android.hardware.health, android.hardware.light, android.hardware.nfc, android.hardware.power, android.hardware.sensors, android.hardware.thermal, android.hardware.usb, android.hardware.vibrator, dtc
- Buttons (15): Add a file, Build the module (.ko), Check and repair, Find on GitHub, Make it, Open in the Fixer, Practise / make, Prepare the common kernel for module builds, Remove this file, Run one case, Search, Test it, Use the last Test run, Use the repaired files, Write the rules
- Functions (63): $, E, b64, bin, card, caseHtml, checkAll, compatCheck, countHtml, denialRules, diffAll, drvFiles, dtc, dtsFile, feed, filesFor, halFiles, halOfPath, html, inject, kbuild, kindsHtml, kmodCheck, ladder, lev, lineOf, lines, load, loadStats, loadTe, make, makeHtml, mapHtml, meaning, mutate, nearest, next, now, oneCase, own, ownHtml, paint, paintCase, pick, policySearch, practiceHtml, prepareKernel, q, ranked, readMk, readOwn, rng, sandbox, save, saveStats, say, seHtml, setLine, stagesHtml, step, termux, verify, writeFiles
- Settings (9): HALS = {; DRIVERS = {; COMPONENTS = [; FAULTS = {; RC_OPTS = "capabilities class console critical disabled enter_namespace file gentle_kill group inter; KCONF = "config menuconfig choice endchoice comment menu endmenu if endif source mainmenu bool tri; RULES = [; STATS = loadStats(); LEVELS = { easy: { name: "Easy", files: 1, faults: 1, what: "one file, one fault: a quick win" }, n

### apps/parallel/web/meridian-android-map.js (118 lines)

```text
meridian-android-map.js: the whole phone, layer by layer, and what Labs can do with each part.
   Every component says what it is, which files make it, and for each of the four verbs what Labs has for it today:
     test    the test engine's ids (meridian-labs-engine.js) that read it on this phone or in your files
     make    the generator's templates (meridian-android-gen.js) that write it, with faults for practice
     build   the real tool that turns it into what runs (dtc, the kernel's make), or the runner it needs
     find    GitHub searches that find real sources for it ({vendor}, {codename}, {soc} come from this phone)
   An empty verb is said as such on the page ("not yet"): the map is the coverage list, not a promise.
   The layers follow how a phone starts and runs: the boot chain, the kernel, the drivers under it, the HALs above it, the
   native services, security, Treble, the framework, apps, the build, and the firmware the chips run themselves.
```

- Exports (1): MeridianAndroidMap
- Termux packages (1): dtc
- Functions (2): coverage, fill
- Settings (1): BUILD = {

### shared/web/modules/android-lab/meridian-android-eng.js, shared (1586 lines)

```text
MERIDIAN_ANDROID_ENG  meridian-android-eng.js (Android Lab, 3.0.15): the Android engineering layer of Android Lab.
   (The owner's brief calls it "Retro Lab"; there is no module of that name in the tree. Android Lab, window title
   "Android Engineering Engine", is the one Lab, so this layer is part of it and keeps its name and navigation.)

   What it adds, and what it reuses instead of building again:
     classify   what an Android file is (DTS/DTSI/overlay, Kconfig and config fragments, Android.bp, Android.mk and product
                makefiles, init .rc, SELinux .te and *_contexts, VINTF manifests and matrices, AndroidManifest, AIDL, HIDL,
                C, C++, Java, Kotlin, Gradle, shell, Python, JSON, XML, patches) and which area it belongs to
     helpers    twelve Android domain helpers (framework, kernel, vendor, device tree, build, HAL/native, ROM/product,
                diagnostics, compatibility, security/policy, integration, testing). A helper is a routing profile with a
                contract (the kinds it takes, the checks it runs, the knowledge it asks Core for, what it needs before it
                may say more), not a model and not a runner. They follow Parallel's helper switch (prm.suite); off means
                they step aside and say so
     leases     one task edits a path at a time (a lease with an end), so two tasks never write the same file
     check      static checks written for this layer, one per format, with the line they point to; they are the Lab's
                own lint, never presented as dtc, Soong, checkpolicy or a compiler: the real tool runs through Repro
     integrate  checks across files: DTS labels across includes, defconfig symbols against Kconfig, init services against
                their binaries, SELinux domains, file_contexts labels and VINTF entries, Android.bp init_rc and
                vintf_fragments files
     plan       the real commands for each file (dtc, cpp, clang, javac, xmllint, sh -n, python3 -m py_compile, the
                kernel's own make for a kernel tree) and, honestly, the ones that cannot run here (Soong, checkpolicy on a
                full policy, host_init_verifier, assemble_vintf need an AOSP tree)
     classifyRun one answer per run: PASS, FAIL, UNRESOLVED, CANCELLED, INFRASTRUCTURE_ERROR, with the errors parsed
                (dtc, clang/gcc, ld, javac, kotlinc, Gradle, Blueprint/Soong, ninja, make/kbuild, xmllint, checkpolicy)
     diff       line diff (Myers), unified patches, apply with context checks, reverse; scope checks before anything
     tasks      an engineering task: files, scope, diffs, runs, evidence; rollback of the Lab's own change only when the
                file is still what the Lab left (an owner's edit is never undone)
     ladder     GENERATED, REVIEWED, STATIC_CHECKED, HOST_TESTED, BUILD_VERIFIED, DEVICE_TESTED, REGRESSION_VERIFIED,
                each with its own evidence; none of them is Core trust and none is set by a model
     fix        Parallel's Fixer (MeridianDiag.fixCase), with the Android context, the editable files locked to the scope;
                its answer becomes a reviewable diff, never a written file
     runs       builds and tests through Repro Lab (MeridianRepro.capture, replay, recheck): one problem and one Core card
                (repro-<id>) a run, Repro's PASS, FAIL and UNRESOLVED
     loop       the bounded repair loop: classify, ask Core's knowledge, route helpers, Fixer, review, apply, rebuild,
                stop on a pass, on no progress, on an environment failure, on the owner's stop, or at the attempt limit
     evidence   one sanitized record a task (MeridianSecrets; without it nothing is exported: fail closed)
   No second runner, coding engine, knowledge store, trust authority or learner: runs are Repro's, code is the Fixer's,
   knowledge and trust are Core's (MeridianMind), secrets are meridian-secrets.js's.
   Nothing here flashes, wipes, unlocks or writes a partition: such a command is refused before Repro sees it.
```

- Exports (2): MeridianAndroidEng, MeridianModules
- Uses (5): MeridianAndroidLab, MeridianDiag, MeridianMind, MeridianRepro, MeridianSecrets
- Typed ports (1): prm.suite
- Links (1): http://schemas.android.com/apk/res/android
- Headings (1): Engineering
- Functions (121): act, add, adv, applyDiff, applyFile, approve, at, backtrack, base, blockedCmd, bpLex, btn, build, card, check, checkManifest, checkOne, checkPatch, checkTask, checkTrigger, checkVintf, claim, classify, classifyRun, clone, create, dEmit, dLines, dText, db, deep, diffLines, dir, done, dtsTokens, edit, err, esc, event, evidence, expect, fail, filesOk, finding, fix, flatProps, getTask, helperSwitch, html, importDevice, ind, integrate, integrateFrom, join, kid, knowledge, ladderOf, leases, lexical, lines, list, listFiles, loop, ls, mark, mask, norm, note, now, parseBp, parseContexts, parseDts, parseFragment, parseKbuild, parseKconfig, parseMk, parsePatch, parseRc, parseTe, parseXml, pathOk, pick, plan, propose, props, put, q, r, readJson, refsIn, regression, reject, release, remove, reproOf, revOf, reversePatch, rid, rollback, route, save, scopeOf, sha256, show, signature, skip, step, stop, str, stripC, teSet, teStatements, toWorkspace, tool, txt, unified, val, value, verifyBuild, view, writeJson
- Settings (23): VERSION = "1.0.0", SCHEMA = "meridian.android-eng.evidence.v1", STORE = "meridian.android-eng.v1", L; MAX_FILES = 40, MAX_TASK_BYTES = 400000, MAX_TASKS = 30, LEASE_MS = 30 * 60 * 1000, LOOP_MAX = 5, LOOP; KINDS = {; KERNEL_DIRS = /^(?:kernel\/[^/]+\/)?(?:arch|drivers|include\/(?:linux|uapi|dt-bindings)|fs|net|sound|mm|; HELPERS = [; PREPROC = /^\s*#\s*(include|define|undef|if|ifdef|ifndef|elif|else|endif|error|warning|pragma)\b/; NODE_NAME = /^[A-Za-z0-9,._+\-]+(@[A-Za-z0-9,._+\-]+)?$/, PROP_NAME = /^#?[A-Za-z0-9,._+?#\-]+$/; KC_TOP = /^(config|menuconfig|choice|endchoice|menu|endmenu|if|endif|source|rsource|osource|orsourc; KC_ATTR = /^(bool|tristate|string|hex|int|prompt|default|def_bool|def_tristate|def_string|def_int|de; BP_NONAME = { package: 1, soong_namespace: 1, soong_config_module_type_import: 1, build: 1 }; RC_OPTS = "capabilities class console critical disabled enter_namespace file gentle_kill group inter; RC_CMDS = "bootchart chmod chown class_start class_stop class_reset class_restart class_start_post_d; RC_ARGS = { chmod: 2, chown: 2, copy: 2, copy_per_line: 2, domainname: 1, export: 2, hostname: 1, if; TE_RULES = /^(allow|auditallow|dontaudit|neverallow|allowxperm|auditallowxperm|dontauditxperm|neveral; CHECKER = {; DEVICE = /\b(fastboot|flash(all)?|heimdall|odin|dd\s+if=|mkfs|wipe|format\s+\/|blkdiscard|sgdisk|pa; ERR_PATTERNS = [; ENV_FAIL = /(command not found|: not found$|No such file or directory.*\b(dtc|clang|javac|xmllint|kot; NOEOL = "\u0000noeol"; SENSITIVE = /(^|\/)(fstab[\w.-]*|BoardConfig[\w.-]*\.mk|.*\.img|partition[\w.-]*|.*neverallow.*|uevent; STAGES = ["GENERATED", "REVIEWED", "STATIC_CHECKED", "HOST_TESTED", "BUILD_VERIFIED", "DEVICE_TESTE; FENCE = { c: "c", cpp: "cpp", header: "cpp", java: "java", kotlin: "kotlin", python: "python", she; REPRO_STATE = { passing: "PASS", failing: "FAIL", "no-failure": "PASS", unresolved: "UNRESOLVED" }

### shared/web/modules/android-lab/meridian-android-lab.js, shared (5329 lines)

```text
MERIDIAN_ANDROID_LAB  shared/web/modules/android-lab/meridian-android-lab.js
   Parallel module android-lab. Workspace for device profiles, modeled scenarios,
   host jobs through MeridianWork (Termux only), and imported device evidence.
   Sandbox extension: Lab-owned session workspace and run history. Execution is
   the existing Core Termux job (the same start Fixer uses). Not a second runner.
   Engineering Engine: investigation sessions, plans, and evidence on this same
   module. It brokers that runner. Parallel opens it from Home and Tools.
   Loading this file only registers window.MeridianAndroidLab.
   Nothing is read, written, or subscribed until the host calls init, or a method.
```

- Exports (15): MeridianAndroidLab, MeridianAurora, MeridianDebug, MeridianDiag, MeridianDoctor, MeridianForge, MeridianKnowledge, MeridianLearn, MeridianLibrary, MeridianMind, MeridianModules, MeridianRepair, MeridianRepro, MeridianSandbox, MeridianWork
- Uses (7): MeridianAndroidEng, MeridianCards, MeridianData, MeridianDeck, MeridianReproTrain, MeridianRouter, MeridianSecrets
- Links (6): https://droid-vm.github.io/en/guide/introduction, https://github.com/Droid-VM/droidvm, https://source.android.com/docs/core/virtualization, https://source.android.com/docs/devices/cuttlefish, https://source.android.com/docs/devices/cuttlefish/create-chd, https://source.android.com/docs/devices/cuttlefish/get-started
- Headings (21): Catalog, Cleanup preview, Controls, Device evidence, Engineering, Engineering session, Evidence ladder, Host job, Knowledge, Lab sandbox, Model scenario, New profile, Ownership, References, Repro, Results, Revisions, Session, Sessions, Simulation gap, This workspace
- Buttons (56): Add hypothesis, Analyze stored cases, Apply, Approve, Approve " + esc(report.op.tool) + ", Archive, Archive current, Build plan, Cancel, Check environment, Compare, Compare runs, Create workspace, Diagnose pack, Drop discovery cache, Export case, Export current, Failed, Fixer pack, Forge pack, Fork, Import text, Inconclusive, Interpret latest, Link context, Mark plan ready, Next check, Open DEVICE session, Open HOST session, Open MODEL session, Open case, Package (.tar.gz), Pick file, Prepare discovery, Prepare repair, Preview reset, Propose card, Record goal, Refresh, Refresh " + esc(j.id) + ", Repro pack, Rerun, Reset folder, Retrieve, Run, Run approved " + esc(report.op.tool) + ", Run check, Run fixture, Save profile, Score holdout, Store candidate, Take file-level snapshot, To review, Use, Use case, Verified
- Functions (310): acceptToolResult, adapterFor, addDecision, addHypothesis, addObservation, addPattern, addRule, afterBase, afterRepair, agentStep, antiUnify, appName, applyCandidate, applyEvent, applyRefresh, approveCandidate, approveCheck, approveOp, apriori, archiveSession, askKnowledge, attachRun, audit, badge, blank, blocked, bm25, bridgeReport, broker, build, buildApplyScript, buildTaskScript, cachedEnv, cancelHost, cancelJob, cancelOp, cancelRun, canon, capabilities, caseBasket, caseBundle, caseEvent, caseOptions, caseTokens, catalog, challengeOne, checkItem, checkPriority, chooseCheck, claimBuild, classRepair, classifyIntake, classifyLog, classifySymptom, clearProbe, clone, commit, compareRuns, compareSessions, componentsOf, contractEnvelope, controlGate, copyCase, coreGet, corePut, council, createProfile, createSession, createWorkspace, currentCase, currentRuns, currentSession, currentWorkspace, dataBridge, ddmin, decorateTool, destroy, diffPaths, dispatchTermux, domainCatalog, eng, engineRegistry, enqueueCase, ensureStyle, entropy, envProbe, eq, esc, eventLedger, evidenceBus, evidenceGraph, exportSession, extOf, fails, field, findEngine, fingerprint, finish, finishCheck, finishOp, finishOutcome, fixRetrievalTrust, flash, followHost, forkSession, fpGrowth, gaps, gatePattern, genRemember, generatorCancel, generatorHoldout, generatorReplay, generatorRun, generatorTargets, getCase, getProfile, getScenario, handoff, has, idOf, idf, importEvidence, informationGain, init, inspectDiag, intake, intakeContract, intakeFlags, intakePass, interpretRun, investigate, isStale, jaccard, judgeCase, judgeWork, languageProfiles, latestProfile, layerMap, layerRun, linkContext, linkNode, listCases, listProfiles, listRuns, listSessions, listWorkspaces, listed, load, localGet, makeFixture, mapSources, maybeArchive, mergeDoc, metaReview, mine, mineSupport, minhash, mulberry32, netState, newJobId, newWsId, nextCheck, nextState, normalizeEvidence, normalizeGen, normalizeStatus, noteApplied, notice, now, observationPack, ochiai, offerCase, onChange, onClick, opOf, openCase, openRef, ownership, paneButton, parseMission, parseProbe, parserReport, pickEvidence, planCase, planTask, policyGate, preconditions, preflight, prepareOp, prepareRepair, previewCleanup, profileKey, profileOptions, proposeCandidate, proposeCore, pushResult, qualifyEvidence, quoteSh, rankHypotheses, readJson, readWork, reasonCase, recordRecheck, redact, redactString, refreshJob, refreshRun, registry, rejectOp, relPathOk, relateEvidence, rememberRun, render, renderBuilds, renderControls, renderDevices, renderEngine, renderIntegration, renderKnowledge, renderOverview, renderRepro, renderSandbox, renderSessions, renderSimulation, renderSlice, renderTests, repairPayload, repairScore, repairStage, replayCase, replayScenario, reproApi, reproBadge, reproCall, reproCancel, reproOut, reproPaint, reproRun, reproWait, rerun, resetScript, resetWorkspace, resolveContext, resourceGovernor, resourcePolicy, resultRows, retrieve, reviseProfile, rollup, rr, run, runHost, runModel, runOp, runProbe, runRepair, runSession, runnerMap, runsFor, sandboxLimits, sandboxNote, sandboxSubs, saveScenario, sc, scanImports, scenarioKey, scenarioOptions, scopeOk, selectTool, selfCheck, sessionOptions, setControl, sha256Hex, shortestPath, shrinkFixture, sig, sigs, slot, splitKey, startRun, stopJobs, strong, stronglyConnected, supportOf, syncMonitor, systemMap, take, takeSnapshot, taskBody, taskGraph, terminalVerdict, tokenHash, tokenize, toolCategory, toolGlance, trainOne, transitionCase, trim, uniq, uniqTokens, useProfileKey, utf8Bytes, validateProfile, validateScenario, validateTask, workCase, workUp, workspaceBusy, wrapWorkspace, wsIdOk
- Settings (33): SCHEMA = 1; LADDER = ["DECLARED", "SOURCE_PRESENT", "CONFIGURED", "BUILT", "INTEGRATION_CHECKED", "DEVICE_TESTE; VERDICTS = { PASS: 1, FAIL: 1, WARN: 1, UNKNOWN: 1, SKIPPED: 1, INCONCLUSIVE: 1 }; PROV = { SIMULATED: 1, HOST_TESTED: 1, VIRTUAL_ANDROID_TESTED: 1, DEVICE_OBSERVED: 1, DEVICE_VERI; CTRL = ["lab", "ai", "jobs", "notifications", "monitor", "retry", "compare", "archive", "cleanup"; API = { "10": [29], "11": [30], "12": [31, 32], "12.1": [32], "13": [33], "14": [34], "15": [35]; ARCH = { arm64: 1, aarch64: 1, arm: 1, x86_64: 1, x86: 1, riscv64: 1 }; CONF = { known: 1, imported: 1, inferred: 1, unknown: 1, stale: 1 }; STALE_MS = 180 * 24 * 60 * 60 * 1000; REFS = [; BLOCK = [/\bfastboot\b/i, /\bflash(?:ing)?\b/i, /\bunlock\b/i, /\bdisable-verity\b/i, /\bavbctl\b/; LAB_REL = ".meridian/android-lab"; RUNNER_CAP = 40000; OUT_KEEP = 4000; TASK_TYPES = { inspect: 1, list: 1, read: 1, rerun: 1, command: 1, apply: 1 }; READONLY_TASKS = { inspect: 1, list: 1, read: 1 }; SECRET_KEY = /token|password|passwd|secret|authorization|api[_-]?key|bearer|credential/i; PANES = [["engine", "Engine"], ["engineering", "Engineering"], ["overview", "Overview"], ["devices; K256 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1; E_NEXT = {; REPAIR_LANGS = { python: 1, ruby: 1, lua: 1, bash: 1, c: 1, cpp: 1, javascript: 1, typescript: 1, go: 1,; SANDBOX_LANGS = { python: 1, c: 1, cpp: 1, javascript: 1, typescript: 1, bash: 1, go: 1, rust: 1, lua: 1,; PROBE_NAMES = ["python3", "python", "node", "npm", "bash", "clang", "gcc", "g++", "go", "rustc", "ruby",; PROBE_CAP = 400; PROBE_SCRIPT = [; TOOL_LANG = { python3: "python", python: "python", node: "javascript", bash: "bash", clang: "c", gcc:; KERNEL_VERSION = "1.0.0"; GEN_HARD = { cases: 8, variants: 3, faults: 2, attempts: 2 }; GEN_TEMPLATES = [; GEN_FAULTS = [; CSS = ""; REPRO_STEPS = [["card", "Failure and card"], ["replay", "Replay"], ["recheck", "Recheck"], ["minimize",; REPRO_TONE = { PASS: "ok", FAIL: "bad", UNRESOLVED: "warn", ERROR: "bad", REFUSED: "warn", CANCELLED: "

## Online model and cluster

### apps/parallel/web/cluster-switch.js (583 lines)

```text
Meridian cluster switch. One small pill on the screen; tap it to see the cluster, edit its phones and turn it on or off.
   Used by Meridian Chat (Parallel keeps a copy of this file but does not load it). Needs the Termux link the app already has
   (MeridianPhone.writeFile / readFile). Nothing runs in the background: state is read when the sheet opens and after a press.

   Any phones: the person lists them (name, IPv4 host, port, free role, which suite apps that phone runs) and picks the master,
   the phone whose Termux runs the fabric daemon. No phone model is special: the name is only a label the person types.
     ~/.meridian/nodes.json  {"version":1,"master":"id","nodes":[{"id","name","host","port","role","apps":[...]}]}  (this sheet)
     ~/.meridian/nodes.txt   "id host port" lines, the format meridian_fabric already reads (written from nodes.json)
   If nodes.json is missing and nodes.txt exists, nodes.txt is imported (the master then has to be picked).
   ON/OFF writes the word to ~/.meridian/power.req; the daemon applies it and writes ~/.meridian/fabric.state (read back here,
   with its heartbeat checked so an old file from a stopped daemon does not count as an answer).
   Fail-safe: ON is refused (nothing written) with an empty or invalid list, no master, or no live fabric. A phone that is down
   shows as down (DEGRADED). Nothing here touches Chat's chats, models or settings: the local suite works the same, on or off.
   route(job) says which listed phone would take a job by its role and declared apps, or that this phone does it itself.
   It does not send the job: the cross-phone transport is not wired in the apps yet.
```

- Exports (1): MeridianClusterSwitch
- Uses (1): MeridianRoster
- TCP ports (1): 9001
- Home paths (7): $HOME/.meridian, ~/.meridian/cloud.json, ~/.meridian/fabric.state, ~/.meridian/keys.env, ~/.meridian/nodes.json, ~/.meridian/nodes.txt, ~/.meridian/power.req
- Functions (54): checkNode, cleanLine, close, css, doClearBackup, doMaster, doRemoveNode, doSaveModels, doSaveNode, dotClass, ensurePill, esc, fmt, fold, formView, listProblem, live, loadNodes, modelState, modelsView, nameOf, nodeUp, normNode, open, paintPill, parseEnv, phone, phonesView, planLines, planText, problem, rawRead, rawWrite, readState, readStateSafe, readText, refresh, route, saveModels, saveNodes, sel, setPower, slug, start, stripExit, tag, tr, txtFor, validIp, validKey, view, watchPill, writeReq, writeText
- Settings (3): DIR = "$HOME/.meridian", REQ = DIR + "/power.req", STATE = DIR + "/fabric.state",; STALE_MS = 15000, MAX_NODES = 64; APP_IDS = ["core", "chat", "gaming", "parallel", "nullcloud"],

### apps/parallel/web/meridian-cloud.js (108 lines)

```text
Meridian 3.0.00: Parallel's online model, through Chat. Chat is the family's one home for API platforms (keys in Chat's
   Android Keystore, provider and model in Chat's online seat); Parallel sends messages through window.MeridianCloud
   (shared/java/port/Cloud.java -> Chat's CloudGate) and gets text back, never a key.
     FamilyCloud.seat()                 { ok, provider, name, model, key, why }
     FamilyCloud.chat(messages, opts)   Promise { ok, text, err, code, ms, model, provider, usage }; opts: max_tokens,
                                        temperature, response_format, timeoutMs, id (to cancel)
     FamilyCloud.cancel(id)
     FamilyCloud.ask(task)              Promise of the JSON text the old native askNet gave: {"answer","steps"} or {"error"}.
                                        The same two prompts and the same reading of the reply (a question gets ANSWER:,
                                        a job gets Termux commands, one per line).
     FamilyCloud.move()                 once: the API platforms Parallel saved before 3.0.00 move into Chat, then Parallel's
                                        file is emptied. Chat's own key for a provider wins. { moved, kept, failed, none }
```

- Links (1): https://wttr.in/PLACE?format=3
- Functions (9): ask, bridge, cancel, chat, isQuestion, move, provider, seat, split
- Settings (4): ANSWER = "Answer the user's question in plain sentences. Start with ANSWER: and then the answer its; TERMUX = "The user is on an Android phone, in Termux. If they want something installed or built, re; CMD = /^(?:(?:pkg|apt|apt-get|dpkg|curl|wget|getprop|termux-[a-z0-9-]+|python3?|pip3?|npm|npx|no; HOSTS = [[/api\.groq\.com/, "groq", "Groq"], [/openrouter\.ai/, "openrouter", "OpenRouter"],

## Models and endpoints

### shared/web/meridian-adapters.js, shared (103 lines)

```text
MERIDIAN_ADAPTERS  meridian-adapters.js (3.0.00, shared): LoRA adapters on Chat's model server, for the other apps.
   Chat loads a base model with every adapter of that base (files <base>.<slot>.lora.gguf, --lora-init-without-apply, all
   at scale 0). Any app that sends a request to that server can name the adapter for its job:
     MeridianAdapters.lora(baseUrl, slot, get) -> Promise<[{id, scale}] | null>   null = the plain base (no adapter)
       baseUrl  the server's OpenAI base, e.g. http://127.0.0.1:8080/v1
       slot     one of MeridianAdapters.SLOTS
       get(url) -> Promise<{ ok, text }>   the app's own GET through Core (an empty body is a GET in Core's http job)
   The server's own list (GET /lora-adapters) gives the ids, so they are right whatever Chat loaded; it is asked once a
   minute per server. A failed read uses the last list that server gave (kept across page loads); null only when the
   server never listed any adapter.
```

- Exports (1): MeridianAdapters
- Typed ports (1): evr.adapter
- TCP ports (1): 8080
- Links (1): http://127.0.0.1:8080/v1
- Functions (13): codeSlot, forBase, keep, last, list, lora, note, origin, outcome, portFor, slotOf, table, topicSlot
- Settings (5): SLOTS = {; BASE = "Qwen3.5-4B"; CODE = { py: "code-py", python: "code-py", sh: "code-sh", bash: "code-sh", shell: "code-sh", zsh:; LAST = "meridian-adapters-last"; ROLES = (function () {

## Knowledge and memory

### shared/web/meridian-cards.js, shared (299 lines)

```text
MERIDIAN_CARDS  meridian-cards.js 3.0.00: the owner's edits of the knowledge pack, live in every app that has the pack.

   The built-in pack (meridian-knowledge.js) is read-only. The owner changes a card from the Deck's tree, and the change counts
   at once, in this app and in every other one, with no new pack build:
     correct(id, text, link)       what is wrong / what is right, with an optional source link
     addQA(id, q, a, link)         one more question and answer for the card (the tree's "3 questions, 3 answers")
     move(id, branch)              the card belongs on another branch of the One Knowledge Tree
     hide(id) / unhide(id)         the card stops being offered; undone at any time
     tested(id)                    "I tested it, it works": the card is PROVEN (the owner's own test)
     add(branch, title, answer, link)  a new card on a branch
   Each edit is an ICM card in the shared learned library (MeridianLearn: Intent = the card's question, Context = the card and
   its branch, Method = the owner's words, Sources = the link) with a fingerprint per card and edit, so the same edit twice is
   one card, and Core syncs it to every app (namespace learned.c). Nothing is deleted: a correction keeps the old answer as
   "Was", and hide is undone by unhide.
   apply() rewrites the loaded cards in memory from those edits (from the original each time, so it can be run again) and
   tells the knowledge engine to build its index again: the next search, the next answer and the Deck see the change.

   Trust, by itself, from what really happened on this phone; a link alone never makes a card PROVEN:
     PROVEN    the owner's tested(), or a Sandbox-proven fix that used the card (MeridianLibrary.put sends Core one outcome per
               card it used under the app's own name; the Mind's arms "<app>:card-proven:<id>" carry them)
     VERIFIED  checkSource(id): the correction's link is opened (MeridianPhone.webGet, through the internet switch) and a passage
               that says what the owner wrote is found there; the passage is kept as the quote
     SOURCE    a correction with a link not checked yet (or the page did not say it: the reason is kept)
     OWNER     a correction with no link

   window.MeridianCards: find(q, n), card(id), cards(), branches(), edits(id), correct, addQA, move, hide, unhide, tested, add,
   apply(), trustOf(id), on(fn)
```

- Exports (1): MeridianCards
- Uses (7): MeridianJobs, MeridianKnowledge, MeridianLearn, MeridianLibrary, MeridianMind, MeridianOffline, MeridianRouter
- Functions (39): K, L, add, addQA, all, apply, branchOf, branches, card, check, checkSource, clean, correct, cwords, edits, field, find, hash, hide, judge, keep, line, move, now, okLink, on, pageText, passage, provenRuns, question, quoteOf, refuse, restore, save, setField, start, tested, trustOf, unhide
- Settings (3): ORIG = {}, HIDDEN = {}, subs = [], lastSig = ""; MAX_TEXT = 4000, MAX_LINE = 600; STOPW = /^(the|and|for|with|that|this|from|what|when|then|than|into|your|have|will|must|should|unt

### shared/web/meridian-knowledge.js, shared (644 lines)

```text
Meridian Family knowledge engine 2026-11-18: the search and the model context over the knowledge pack (3559 cards: 99 proven, 2927 verified, 394 inbox, 139 method). The pack itself is in Meridian Core only (knowledge-pack.json); this engine reads it from Core's mirror. Built by knowledge/pack/build_knowledge.py. Do not edit.
```

- Exports (2): MERIDIAN_KNOWLEDGE_DATA, MeridianKnowledge
- Uses (2): MeridianData, MeridianLearn
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Functions (51): add, agent, boost, browse, card, chip, close, commands, compact, decodeVectors, encodeVectors, endList, ensure, esc, famOf, fill, fold, forModel, forModelAsync, fromCore, groups, helperOf, icmText, idRef, inl, isTask, label, learnedCards, list, look, mdHtml, openCard, paintChips, paintHome, paintList, prefixFor, qaFor, reindex, route, scriptApp, search, setRemoteVectorSearch, setVectors, sizeFor, splitQuery, stats, stem, toks, turn, vectorSearch, words
- Settings (12): STOP = {}; PHRASES = [; HAS_EN = {}; TRUST = { proven: 1.25, verified: 1.15, inbox: 1.0, method: 0.8 }; APPS = {; HELPERS = [; APP = scriptApp(); CARD_CHARS = 3600; FAMILY = [; VECTOR_INDEX = null, VECTOR_REMOTE = null; CSS = "#mkb{position:fixed; CMD0 = /^(pkg|apt|apt-get|dpkg|pip|pip3|python3?|npm|node|git|curl|wget|ls|cat|head|grep|echo|mkd

### shared/web/meridian-learn.js, shared (552 lines)

```text
Meridian Family: what the models learned by themselves, kept in ICM layout (Jake Van Clief's Interpretable Context Methodology).
   Each card: Intent, Context, Method, sources, date, evidence grade. Tier "learned" sits between proven and method.
   Kept in the app (m-learned; Chat, Gaming, Parallel and NullCloud share it through Meridian Core) and, when Termux is linked, written as
   ~/meridian-library/learned/<category>/<slug>.md with one line per card in ~/meridian-library/learned/INDEX.md.
   Before saving, a close card is searched first: if one exists it is improved instead of adding a duplicate.
   2026-11-12: fromReply() reads a model's answer in any of the four model apps: a LEARN_CARD block becomes a learned card (ICM
   policy, fail closed: never proven, no secrets / personal data / prices, no copy of a card it was given, a source counts only
   when it was really in the conversation), and OPEN_APP: <app> (or "open Parallel" / "otvori Gaming") becomes a one-tap Open
   button for that Meridian app. Nothing opens without a tap.
   2026-11-12 (honesty pass): a block needs Title, Intent and Method and must be finished (END_CARD or Category); the template
   placeholders are refused; a source is evidence only for the exact URL the app used; "don't open X" gives no button; learned
   cards go to a model marked unreviewed with their evidence grade. The model can still ignore LEARN_CARD or OPEN_APP: then
   nothing is saved and no button appears (a save or a button only comes from a block or line really in the reply).
```

- Exports (1): MeridianLearn
- Uses (3): MeridianData, MeridianKnowledge, MeridianSecrets
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Home paths (3): $HOME/meridian-library/learned, ~/meridian-library/learned/, ~/meridian-library/learned/INDEX.md
- Functions (69): D, absorb, accepts, all, all_, app, bag, body, bury, byFp, canon, category, check, chipsHtml, clean, cnt, commit, coreMode, cover, duplicates, esc, fail, fam, fileOf, forModel, fpOf, fromReply, hash, index, indexMd, joinCounts, joinSameFp, keepBoth, keySentences, legacyCards, local, merge, newer, note, now, openApp, parse, personal, pick, q, qWords, qaCard, question, remove, restore, same, save, saveSyncState, scrub, search, slug, sourcesOf, strip, sync, syncState, textFp, toMd, touch, union, words, words4, working, writeLocal, writeOut
- Settings (14): KEY = "m-learned", MAX = 3000, SYNC_KEY = "m-learned-sync", NS = "learned.c", TOMB_DAYS = 120; STOP = /^(the|and|for|with|that|this|from|what|how|why|when|where|which|your|you|are|was|can|does; APPS = { gaming: function (c) { return c.category === "gaming" || c.from === "gaming" || c.from =; QSTOP = /^(the|a|an|and|or|but|of|to|in|on|at|for|with|by|from|as|is|are|was|were|be|been|it|its|t; FAMILY = [; KEY_RX = /^\s*[-*>]*\s*[*_]*(title|naslov|intent|namjera|context|kontekst|method|metoda|steps|korac; KEYS = { title: "title", naslov: "title", intent: "intent", namjera: "intent", context: "context"; START = /^[ \t>*_`#-]*LEARN_CARD\b[*_`: \t]*$/i, END = /^[ \t>*_`#-]*END_CARD\b[*_` \t]*$/i, FENCE; OPEN_RX = /^[ \t>*_`-]*OPEN_APP[*_`]*\s*:\s*[*_`]*\s*(?:meridian\s+)?([a-z.]+)[*_`]*\s*$/i; SAY_RX = /\b(?:open|otvori|go to|switch to|continue in|nastavi u|idi u|prebaci se u)\s+(?:the\s+)?(; NEG_RX = /(?:\b(?:don'?t|do not|never|no need to|not|nemoj|ne|nemojte)\s+(?:\w+\s+)?)$/i; SECRET_RX = [; CATS = { termux: 1, "local-ai": 1, android: 1, meridian: 1, gaming: 1, reading: 1, windows: 1, ge; TEMPLATE_RX = /^(short title|what it is for|the steps, one per line|phone, app, versions, when it applie

### shared/web/meridian-library.js, shared (175 lines)

```text
meridian-library.js: window.MeridianLibrary, the family's fix library (Chat, Parallel, NullCloud).
   The cards live in Meridian Core (FamilyDataProvider "lib.*" -> LibStore, SQLite with full-text search). This file is the
   app's side only: it reaches Core through the same native bridge every app already has (window.MeridianData, one method
   lib(op, json)), and Core decides everything else: what a valid card is, duplicates (same lang + error signature + fixed text
   -> merged, count + 1), size limits.
     put(card)                 -> Promise<{ ok, id, merged, retired? }>   (+ queued: true when Core was not reachable)
     search(q, { lang, limit, kind }) -> Promise<card[]>   kind: "fix" (the default) or "lesson".
     get(id)                   -> Promise<card | null>
     stats()                   -> Promise<{ total, byLang, bySource }>
     queued(), flush()         the offline queue (cards waiting for Core)
   card = { id, kind: "fix", tier: "proven", lang, error: { signature, text }, wrong, fixed, file, line, lines,
            test: { cmd, hash }, tools: { name: version }, source: "generator"|"diagnose"|"code"|"user", app, at }
   2.6.31, lesson = { kind: "lesson", tier: "failed", lang, error, wrong, tried, file, line, outcome, by, view, source }: a change
   a model tried that the Sandbox refused. Core accepts or refuses it (a lesson never stands against a proven fix) and
   serves it back with search(q, { kind: "lesson" }), so no step tries the same change again.
   Standalone: without Core (not installed, not running, or older than the library) a card waits in localStorage and is sent
   the next time Core answers; search and stats then look at the waiting cards, so the app still finds what it just learned.
   One-time move: Parallel's Diagnose kept its verified repairs as learned cards (meridian-learn.js, tier "verified"); the first
   time Core answers, those go into the library too (once per phone, the mark is kept in Core). The learned cards stay where they
   are: memory, Merge review and Diagnose's own hints still use them.
```

- Exports (1): MeridianLibrary
- Uses (5): MeridianCards, MeridianData, MeridianLearn, MeridianMind, MeridianRouter
- Functions (16): bridge, core, credit, flush, fromLearned, get, migrate, put, queue, saveQueue, search, searchQueue, shape, soon, stats, words
- Settings (1): MIG_NS = "library", MIG_KEY = "migrated-learned"

### shared/web/meridian-mem.js, shared (103 lines)

```text
meridian-mem.js (3.0.16): what a page does when the phone runs short of memory, before Android has to end it.

   From the owner's Meridian Core Runtime v3.2.2 (meridian-mem.js). The state comes from Core's Memory Governor
   (MemoryGovernor.kt): in Core's own page as window.MeridianMem(state, meta) from Core, in the family apps from the
   tlm.mem port (MeridianBus). NORMAL, LOW or CRITICAL; meta = { availPct, availMB, totalMB, pssMB, valid, source, reason }.

   LOW:      registered caches are cleared (registerCache), pictures with data-src that are off screen let go of their
             pixels (they come back when scrolled to).
   CRITICAL: also everything marked data-meridian-discardable="true" is emptied, canvases marked the same way are cleared
             (and redrawn on recovery through registerCanvasRecovery), and the living background (MfxGL) holds its last
             still frame instead of drawing.
   back to LOW or NORMAL: pictures in view come back, canvas recovery runs, the background draws again.

   Changed from v3.2.2: canvases are cleared only when they are marked discardable (v3.2.2 cleared every canvas without a
   keep-alive mark, which would blank the apps' charts and tools that never registered a redraw); the state also comes from
   the tlm.mem port, so the four apps need no receiver of their own. Nothing here lowers quality while memory is NORMAL.

   window.MeridianMemory = { currentState, lastMeta, onStateChange(fn) -> off, registerCache(name, fn),
                             registerCanvasRecovery(name, fn) -> off, handleState(state, meta) }
```

- Exports (2): MeridianMem, MeridianMemory
- Typed ports (1): tlm.mem
- Functions (1): subscribe

### shared/web/meridian-mind.js, shared (233 lines)

```text
MERIDIAN_MIND  meridian-mind.js: Core's Mind for every family app (3.0.00, pinned per app).

   The hall of mirrors: the suite has one library, in Core. Its hot knowledge (cards, skills and context, proven fixes, lessons,
   learned cards, sources, the learners' arms, the Trust Ledger head, the Caretaker's plan) sits in one read-only shared memory
   region, in sections. MeridianData.mirrorIndex() gives each section's version; this file reads again only the sections that
   moved, and keeps one small index for in-app search. Core announces each new version on the tlm.mind port, so every app sees the same
   knowledge at the same moment and nothing drifts: there is no copy to go stale.

   Cold knowledge (every stored document and passage) stays in Core's FTS5 database: query() asks Core.
   Writes go to Core only: put() for knowledge, outcome() for what a learner tried and what the check measured.
   With no Core (standalone), everything answers empty and the app keeps working on its own.

   MeridianMind.available()            Core's Mind answers
   MeridianMind.mirror()               the current mirror {version, cards, fixes, lessons, learned, docs, arms, trust, care} or null
   MeridianMind.search(q, n)           in-process BM25 over every knowledge section (no IPC): [{card, score}]
   MeridianMind.query(q, opts)         Core's full-text search over everything {ok, hits}
   MeridianMind.put(rec)               store knowledge {kind, title, body|text, url?, trust?}
   MeridianMind.outcome(o)             a learner result {learner, action, ctx?, reward 0..1, evidence?, card?}
   MeridianMind.episode(e)             one piece of work {slot, prompt, reply, model?, teacher?, reward?, evidence?} -> {ok, id, trust}
                                       or its result later {id, reward, evidence}; reward 1 with evidence = VERIFIED in Core
   MeridianMind.episodes(o)            {q, slot?} the most similar work (verified first), or {since, slot?, minReward?} for the
                                       training export -> {ok, rows, next, more}. Every app's work, one store: Core's.
   MeridianMind.trust() / stats()      the ledger (recent + verify), counts
   MeridianMind.onChange(fn)           fn(mirror) on every new version

   3.0.00 the family's settings and the Core Reasoner:
   MeridianMind.suite()                the owner's settings {helpers:{core,chat,parallel,gaming,nullcloud}, heat, safe, at} (prm.suite; no IPC)
   MeridianMind.helperOn(app)          is that app's model-free helper on (true without Core: a standalone app keeps its helper)
   MeridianMind.setSuite(change)       {helpers?:{gaming:false}, heat?:{on?, cpu?...}, safe?:{...}} through Core -> the settings or {ok:false, why}
   MeridianMind.onSuite(fn)            fn(settings) whenever the owner changes them in any app
   MeridianMind.reason(c)              Core's Reasoner {family, text?, conflicts?, checks?, attempts?, visited?, hops?}
                                       -> {status, top:[{kind, what, p, check, why, strategy, key}], next?, visited, hops}; {off:true} when switched off
   MeridianMind.reasonLearn(o)         the verdict {family, strategy, ok, fault?, normal?, evidence?}

   3.0.15 the app's Basic Maintainer (its link to Core's registry; Core judges, the app only reports):
   MeridianMind.checkIn(force)         tlm.app.<app>: {app, at, miss (3.0.30: scripts that failed to start), topo (the port topology this copy was built with), helper (the
                                       switch it applies, only once it has seen prm.suite), active (in front)}. Sent 1.5 s after
                                       the page opens, when it comes to the front or goes to the back, and when the owner's
                                       settings change; otherwise at most once a minute. Never from Core's own page.
   MeridianMind.roster()               Core's verdict on every app (tlm.roster): {at, topo, core, apps:{chat:{status, synced,
                                       why, seen, version}}}; status MISSING, REGISTERED, STALE, DEGRADED, ACTIVE or IDLE.
                                       null without Core. The app's own link being down is "DISCONNECTED" (Core cannot see it).
```

- Exports (1): MeridianMind
- Uses (2): MeridianData, MeridianModules
- Typed ports (4): prm.suite, tlm.health, tlm.mind, tlm.roster
- Functions (12): D, announced, ask, build, changed, checkIn, mirror, mods_, roster, search, suite, toks
- Settings (1): SECS = ["cards", "fixes", "lessons", "learned", "docs", "arms", "trust", "care"], secV = {}, secs

### shared/web/one-tree.js, shared (5 lines)

```text
One Knowledge Tree v6 (APEX-ENGINEER, edition 6.0, 1 November 2026). Generated by make_onetree.py.
```


### shared/web/skill-cards.js, shared (4 lines)

```text
Generated from skills-workspace/ for Meridian Chat v19.
```

- TCP ports (1): 8080
- Links (1): http://127.0.0.1:8080/v1

### shared/web/skill-trees.js, shared (3 lines)

```text
Card bodies load one file at a time from skills-workspace/.
```


## Assistant (Aurora) and voice

### shared/web/meridian-aurora.js, shared (830 lines)

```text
MERIDIAN_AURORA  meridian-aurora.js 3.0.10: Aurora, the assistant, in all five apps (the Deck loads this file).

   She is not a script that reads out steps. She works from what is true on this phone, now:
     memory      Core data "aurora/state": met, your name (auralis/name, shared with her voice), what she has shown and
                 what was done, what she already told you (so nothing is said twice). Kept in Core, so all five apps share it.
     the screen  which app and page you are on, the page's own title and words, the controls on it (the Deck's discover)
     the state   setup, Health, look-alike cards, running work, the phone: read from Core each time, never assumed
   What she does:
     first meeting   she introduces herself, asks your name, offers to show you around or to let you explore alone
     the tour        goals with a real check each: what is done is said and skipped; a goal shows its control on the
                     screen (a ring that follows it) and is done when you did it, not when she finished talking
     conversation    what she understands by herself (guide me, next, repeat, what is this, where am I, what now, I will
                     go on alone, small talk, the Deck's commands, cards that answer a question); anything else goes to
                     Chat's model when it runs on this phone, with the screen and the cards as its context. No model
                     running: she says so plainly and says what she can do.
     she speaks up   rarely, once per thing: look-alike cards to merge, something in Health that needs you, work you
                     are benchmarking; never while you type, never twice in three minutes
   Her words are shown on a short card beside the orb (her button above it); she also speaks them when her voice is on the phone.
   3.0.12: she runs only when you tap her button or say "Aurora" (and once at start: the first meeting, a tour going on);
   a conversation that ended closes 3 s after her last word. The first meeting can be turned off in the Voice studio.
   You move her card by holding it anywhere (its buttons, words and field too) and moving past a few px; a tap stays a tap.
   Where you put it is yours: kept for all five apps, never moved for you; a double tap on her header puts her back. Her own
   place (nothing put) is left of the orb, off the deck; while her card shows she lifts the orb above it.
   MeridianAurora: open, close, hear(text) -> handled, say(text, chips), tour(), state()
```

- Exports (1): MeridianAurora
- Uses (7): MeridianData, MeridianDeck, MeridianKnowledge, MeridianLearn, MeridianPulse, MeridianVoice, MeridianWork
- Functions (74): C, J, afterPaint, ago, alone, answer, appTour, aside, benching, button, cardsFor, close, control, core, covers, data, docked, dodge, esc, explain, facts, finish, firstWords, fold, health, hear, idle, inside, intro, isManual, jobs, keep, layout, leaveDeck, load, manualFor, mark, meet, meridianDocs, meridianHits, mine, missingSetup, model, move, name, notice, openApp, openSettings, panel, partFor, pause, place, placed, put, raise, save, say, screen, setName, setup, show, showHealth, shown, speak, spot, start, step, still, style, suggest, typing, waitingCards, watchHeat, you
- Settings (10): NAMES = { core: "Core", chat: "Chat", gaming: "Gaming", parallel: "Parallel", nullcloud: "NullClou; PKG = { core: "com.meridian.core", chat: "com.meridian.chat", gaming: "com.meridian.shell.gaming; ABOUT = {; KEY = "meridian-aurora"; CSS = "html.mau-open *:not(#mau):not(#mau *){-webkit-backdrop-filter:none!important; LOTUS = "<svg viewBox=\"0 0 40 40\"><defs><linearGradient id=\"maulg\" x1=\"0\" y1=\"0\" x2=\"0\"; CHIPICON = { "What should I do?": '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>', "W; POS = "meridian-aurora-pos"; GOALS = [; COMMON = { phone: 1, page: 1, data: 1, work: 1, search: 1, library: 1, client: 1, shell: 1, learn:

### shared/web/meridian-router.js, shared (528 lines)

```text
meridian-router.js: window.MeridianRouter, the lightweight ICM router (Chat, Parallel, NullCloud).
   Why it exists: the family's knowledge is large (124 skill cards + the master cards, the 493-card recipe pack, learned
   cards, Core's proven fix library). A small model that gets loosely related cards makes up an answer from them, so the
   top-level ICM policy (skills-workspace POLICY.md / agent.md) is used strictly as a router: it points at the exact card(s)
   the current task needs, or at nothing.

     route(task, { kind: "diagnose"|"code"|"plan"|"chat", lang, error, slice, part, budgetTokens, pool, filter })
       -> Promise<{ policy, skills, proven, learned, recipes, tokens, why, empty, text, used }>
          every card entry is { id, title, version, text, src, rel } (+ card: the library card for proven fixes);
          text = policy + the cards, ready to put into a prompt; used = [{ id, version, src }] to record.
     versions(ids?) -> Promise<{ id: version }>     version = 8 hex digits, FNV-1a of the card's whole body
     changed()      -> Promise<[{ id, src, was, now }]>  cards whose body differs from the version last seen (localStorage)
     accept(ids)    -> Promise                       record the current versions as seen
     recheck(ids, { max }) -> Promise<report>        re-runs proven programs that used a changed card (MeridianSandbox)
     toolsOf(used)  -> { "card:<id>": version }      the form a MeridianLibrary card's tools field carries
     on("recheck", fn), lastCheck(), policy(kind)

   Scoring (one rule for skill cards and passed-in pools): only ids, titles, tags and languages are indexed (bodies load
   only for the card that is picked). rel = the share of the query's information (idf-weighted words) the card's indexed
   words hold; a title word counts 1, a tag 0.8, a word of the card's "Why" line 0.5; words no card has still count a
   little, so a question mostly about something else pulls nothing. A card is attached only with rel >= THRESH, at least
   two matching words (one when the query has one word), and within REL_TOP of the best card. Proven fixes are matched on
   their error signature, learned cards and recipes by their own engines' fail-closed thresholds. Nothing above the bar:
   empty: true, no policy, no text.
```

- Exports (1): MeridianRouter
- Uses (5): MeridianKnowledge, MeridianLearn, MeridianLibrary, MeridianSandbox, MeridianStruct
- Home paths (1): $HOME/meridian-sandbox/gen/proven
- Functions (56): accept, autoCheck, bin2text, buildIdx, changed, chatty, contractOf, cut, emit, finish, fnv, fold, idsIn, injectCards, job, key, keyLines, lastCheck, learnedById, learnedFor, learnedText, listCases, loadBody, masters, memBody, memCards, note, okId, okRel, on, pick, piece, policyFor, poolFor, provenFor, put, rate, readAsset, readProven, recheck, recheckOne, recipesFor, route, saveSeen, seen, skillEntry, skills, stem, terms, toks, toolsOf, trees, versionNow, versions, whyOf, withTimeout
- Settings (14): DEFAULT_BUDGET = 800, MIN_BUDGET = 200, MAX_BUDGET = 6000, CHARS_PER_TOKEN = 4, MIN_ROOM = 80; THRESH = 0.5, REL_TOP = 0.75, UNKNOWN_W = 0.6, PROVEN_MIN = 0.6, LEARN_MIN = 0.6; SEEN_KEY = "m-router-seen", CHECK_KEY = "m-router-recheck", RECHECK_MAX = 3, READ_CHUNK = 24000, READ; KINDS = { diagnose: 1, code: 1, plan: 1, chat: 1 }; LANG_CARD = { python: "L-11", c: "L-12", cpp: "L-12", javascript: "L-13", typescript: "L-13", rust: "L; LANG_NAME = { python: "Python", c: "C", cpp: "C++", javascript: "JavaScript", typescript: "TypeScript"; CODE_TAGS = {; CODE_LANGS = { "L-11": ["python"], "L-12": ["c", "cpp"], "L-13": ["javascript", "typescript"], "L-14":; POLICY = {; STOP = {}; SYN = { cpp: "c++", cxx: "c++", js: "javascript", ts: "typescript", golang: "go", py: "python",; ERR_LINE = /error|exception|panic|traceback|undefined|undeclared|cannot|can't|expected|mismatch|not f; CHATTY = /^(hi|hello|hey|hiya|yo|thanks|thank you|thx|ok|okay|cool|nice|great|bok|hej|hvala|pozdrav; PROVEN_DIR = "\"$HOME/meridian-sandbox/gen/proven\""

### shared/web/meridian-voice-studio.js, shared (384 lines)

```text
Aurora's Voice studio (3.0.00): her voice, made the way the Theme Studio makes the look. Opens from Core's Settings and
   from the Command deck in every app (MeridianVoiceStudio.open()). One engine does it all: Aurora's, inside Meridian Core
   (Auralis: Kokoro through sherpa-onnx); nothing leaves the phone, nothing runs in Termux.
     Voice   her voice from shares of Kokoro's voices (Aurora is Aoede 60 % with Isabella 40 %) and her speed; a test
             sentence; Save makes it hers in every app
     Better  A or B: two versions of her, you pick the one you like; the next pair starts from your choice and the steps
             get smaller, so she settles where you like her. The model does not change: her sound does, by your choices
     Words   how she says words: say the word and she finds how you say it (her closest versions, played; you pick, and move
             the stress by ear), or write how it sounds; play, keep, remove
```

- Exports (1): MeridianVoiceStudio
- Uses (1): MeridianData
- Buttons (22): A is better, Another B, Aurora as she was made, B is better, Close, Download, Download her voice, Hear her, Hold to talk, Keep, Keep: ' + esc(L.ipa || L.options[L.pick].ipa) + ', Revision ' + r + ', Save, Save as Aurora, Start listening, Stop, Stop listening, This one, Undo, ▶ Play, ▶ Play A, ▶ Play B
- Functions (38): afterMic, body, changes, changesHtml, click, clone, close, core, coreSync, ears, earsBody, earsDo, earsRead, earsTick, get, hello, input, introOn, json, keepWord, line, load, logChange, mixer, myName, newPair, norm, open, paint, play, save, setWord, slider, stresses, style, toast, undo, voiceReady
- Settings (8): AURORA = { blend: { af_aoede: 0.6, bf_isabella: 0.4 }, speed: 1 }; FEMALE = ["af_aoede", "af_bella", "af_heart", "af_kore", "af_sarah", "af_nicole", "af_nova", "af_sk; MORE = ["am_adam", "am_michael", "am_eric", "am_liam", "am_onyx", "bm_george", "bm_lewis", "bm_da; NAME = function (k) { var p = k.split("_"); PRESETS = [["Aurora", AURORA.blend], ["Bella", { af_bella: 1 }], ["Aoede", { af_aoede: 1 }], ["Kore"; REASON = { TOO_SHORT: "too short", LOW_SNR: "too quiet for the room", CLIPPED: "too loud (distorted; FEAT = { PITCH_ST: ["Pitch", " st"], PITCH_RANGE_ST: ["Pitch range", " st"], LEVEL_DB: ["Loudness; VOW = "ɑæaʌɛeəɪiɔoʊuɜɚᵻɐ"

### shared/web/meridian-voice.js, shared (119 lines)

```text
Meridian's voice and ears in every app (3.0.00).
   One voice, one engine: Aurora lives in Meridian Core (Auralis: Kokoro, speech recognition and the wake word through
   sherpa-onnx, on the phone). Every app asks Core; nothing runs in Termux, nothing leaves the phone, no port is used.
   The one setting, "speak answers", is kept in Core (voice/prefs), so it is the same in all five apps.
     MeridianVoice.ready()          true when she can speak (her voice is on the phone, in Core)
     MeridianVoice.say(text)        speak (always, when asked directly); stop()
     MeridianVoice.listen(cb)       first call: she listens (as while holding to talk) until you pause or call again; cb(text, err)
     MeridianVoice.resume()         3.0.15: her ears back on in an app when you had them on (Core's PendingIntent)
     MeridianVoice.why()            3.0.15: why her ears are off, in Core's words ("" when nothing is missing)
     MeridianVoice.speaks() / setSpeaks(on)   speak answers by themselves (Chat's answers, the morning brief)
```

- Exports (1): MeridianVoice
- Uses (1): MeridianData
- Functions (19): core, emit, finish, heard, listen, plain, poll, prefs, ready, release, resume, say, setSpeaks, soon, speaks, startEars, state, stop, why

## Health, care and maintenance

### shared/web/core-telemetry.js, shared (33 lines)

```text
MERIDIAN_TELEMETRY  core-telemetry.js: the phone's live readings from Meridian Core (port tlm.phone, docs/ports.json).
   Core is the one reader for the suite: an app that shows readings asks Core (WorkService kind "phone", a 30 s lease renewed
   every 10 s while the page is visible) and reads what Core publishes. No app reads the sensors itself while this works.
     MeridianTelemetry.want(true|false, who)  ask Core to read while a page with readings is open; who (default "page") lets
                                          the Deck and a page ask apart: Core keeps reading while anyone still wants it
     MeridianTelemetry.latest()           { at, zones:[{n,t,type}], cpu, gpu, battery, memTotal, memAvail } or null
     MeridianTelemetry.fresh()            latest() when it is under 10 s old, else null (old Core, helper off)
     MeridianTelemetry.on(fn)             fn(data) on every new reading
```

- Exports (1): MeridianTelemetry
- Uses (1): MeridianWork
- Typed ports (1): tlm.phone
- Functions (3): ask, hook, latest

### shared/web/meridian-doctor.js, shared (555 lines)

```text
Meridian Doctor: the family's diagnostic library and its diagnose-and-fix loop.
   One file, the same copy in Parallel, Chat and NullCloud (kit/doctor/meridian-doctor.js; tests/doctortest.js keeps them equal).

   ICM on every recipe:
     Intent   what the recipe is for, in one line
     Context  read-only checks first (they print KEY=value facts); nothing changes the phone
     Method   one fix at a time, the least disruptive first; the exact commands are shown and run only after Approve;
              then the same checks run again, so every fix is verified, and the next fix comes only if it is still broken
   A fix that failed is not offered again in the same session. Every outcome is logged as a learned card (problem, fix, result);
   a fix that worked three times and never failed for the same problem becomes proven and is offered first.

   Runs only through the app's own runners:
     core    Meridian Core's helper (ADB shell rights, no root): svc, cmd, settings, dumpsys, device_config, pm
     termux  Termux (the user's own shell)
   Nothing here needs root.

   Chat and NullCloud: skill() is the model's instruction. The model answers with a JSON array of recipe ids; parsePlan() keeps
   only ids from this library. The plan goes to Parallel through Meridian Core (the cmd.parallel port); Parallel runs it
   here and sends the result back to the app and chat thread it came from.
```

- Exports (1): MeridianDoctor
- Uses (1): MeridianLearn
- Typed ports (1): prm.doctor
- TCP ports (1): 8080
- Termux packages (3): com.meridian.core, curl, llama-cpp
- Home paths (9): $HOME/.cache, $HOME/.cache/pip, $HOME/.npm/_cacache, $HOME/.termux, $HOME/.termux/termux.properties, $HOME/storage/shared, ~/.termux/termux.properties, ~/models, ~/storage
- Links (4): http://127.0.0.1:8080/health, http://connectivitycheck.gstatic.com/generate_204, http://neverssl.com, https://speed.cloudflare.com/__down?bytes=10000000
- Buttons (3): Check again, Show readings, Skip
- Functions (34): E, areaFor, body, check, diagnose, exitCode, facts, finish, go, inbox, isProblem, logGet, logPut, maybeFinish, mount, num, on, order, paint, parsePlan, pending, problemKey, record, runRecipe, runStep, saveOrig, sendPlan, sendResult, sfx, skill, stepHtml, style, summary, toast
- Settings (9): VERSION = "2026-11-09"; FAMILY_PKGS = "com.meridian.core com.meridian.chat com.meridian.parallel com.meridian.nullcloud com.meri; AREAS = [; CHECKS = {; RULES = {; LOG_KEY = "m-doctor-learned", failedNow = {}; PROBLEM = /\b(wi-?fi|wlan|internet|network|dns|offline|no connection|mobile data|hotspot|vpn|proxy|s; RISK = { read: "Read-only: changes nothing", low: "Low risk: easy to undo", medium: "Medium risk:; VIA = { core: "through Meridian Core (no root)", termux: "in Termux", open: "opens an app" }

### shared/web/meridian-pulse.js, shared (236 lines)

```text
MERIDIAN_PULSE  meridian-pulse.js 3.0.00: the suite watching itself and the world, in every app (pinned per app).

   One record, in Meridian Core (shared data, the same for every app; nothing is copied into an app):
     pulse.know    one snapshot of the knowledge per day: cards by status, questions answered, learned cards, the owner's
                   corrections, sources checked, cards proven by work on this phone
     pulse.adapt   each adapter's day (uses, passed, failed), folded from Core's evr.adapter, which keeps only its newest 100:
                   the history stays after the events are gone (pulse.adseen marks how far it was folded)
     radar.item    the Morning Radar's items (NullCloud collects them, NcRadar); ranked here against the One Knowledge Tree
   Read where they already are, never a second reader: the models' scores from the Mind's arms (Model Lab writes
   chat:model:<test>|<model>), the phone from Core's telemetry (tlm.phone), the trust from MeridianCards.

   MeridianPulse.knowledge()    the knowledge right now          snapshot()  today's snapshot into Core (once in 6 h)
   MeridianPulse.history(n)     the snapshots, oldest first      growth()    what changed in 1 and 7 days
   MeridianPulse.models()       {test: [{name, score, n}]}, best first, from the arms
   MeridianPulse.fold() / adapters()   the adapters' days; per slot: 7-day uses and pass rate, a 14-day series
   MeridianPulse.radar(n)       the Radar's items, ranked: closeness to the tree, newness, the phone's own stack
   MeridianPulse.phone()        {hot, temp, ram, battery, at} from Core's telemetry, or null
   MeridianPulse.advice()       the upgrade advisor: what to do next, each with the evidence it rests on
   MeridianPulse.morning()      one screen's worth: growth, the Radar's top, the advice, the phone
   Without Core everything answers empty: the apps keep working on their own. No model anywhere here.
```

- Exports (1): MeridianPulse
- Uses (6): MeridianCards, MeridianData, MeridianKnowledge, MeridianLearn, MeridianMind, MeridianTelemetry
- Typed ports (2): evr.adapter, tlm.phone
- Functions (26): adapters, advice, arms, before, brief, briefSeen, core, d, day, delta, fold, get, growth, history, knowledge, list, models, morning, phone, put, radar, radarSeen, radarState, s, snapshot, start
- Settings (3): DAY = 864e5, SNAP_EVERY = 6 * 3600e3; TEST = { speed: "Speed", tools: "Tool calling", code: "Code", json: "Structured output", reason:; STACK = /\b(llama\.?cpp|gguf|ggml|termux|android|qwen|gemma|llama|mistral|phi|lora|quantiz|vulkan|

## Links to Core and jobs

### shared/web/core-link.js, shared (92 lines)

```text
Meridian Core onboarding card. Usage: MeridianCoreCard.html(opts) returns markup ("" when not
   needed or dismissed); call MeridianCoreCard.wire(root, onChange) after the markup is in the page.
   opts: { need: "installed" | "running", lang: "en" | "hr", why: {en, hr} }
```

- Exports (1): MeridianCoreCard
- Functions (5): css, esc, sheet, state, tr
- Settings (1): KEY = "m-core-card-dismissed"

### shared/web/meridian-jobs.js, shared (82 lines)

```text
MERIDIAN_JOBS  meridian-jobs.js (3.0.30): the one way a family app sends a request through Meridian Core's WorkService.

   Before this file, Chat, Parallel, NullCloud and Aurora each kept their own copy of "start an http job, then poll
   tlm.work.<app> until it ends". They now all use this one.

   window.MeridianJobs
     available()                      true when Core is installed, has the family key and its WorkService answers
     app()                            this app's name as Core sees it
     http(spec, o) -> Promise         spec: { url } for a fixed address (https, or a page on this phone),
                                            or { job, path } for a model request: Core's ModelGate picks the model server
                                            for the job (docs/ports.json "jobs"); the app never names a model port;
                                      plus body (object, string or null = GET), headers (object), stream (bool)
                                      o: { timeoutMs (default 15 min), onProgress(record), onStart(id), onEnd(id),
                                           prefix (job id prefix) }
                                      resolves { ok, text, code, err, ms, route } and never rejects; route is Core's
                                      routing record for a model job ({ job, port, tried, why }) or null
     model(job, path, body, o)        http({ job, path, body }, o)
     cancel(id)

   A job that Core refuses ("unknown job", "the online models are switched off", "no model for this job") resolves with
   ok false and Core's reason in err, so every caller can say exactly why.
```

- Exports (1): MeridianJobs
- Uses (1): MeridianWork
- Functions (7): app, available, cancel, http, model, record, work

### shared/web/meridian-links.js, shared (58 lines)

```text
MERIDIAN_LINKS  meridian-links.js (3.0.00, shared): the places people go for models, code and help, opened over the app.
   MeridianLinks.open(url)        https page as a Custom Tab over the app (window.MeridianWeb, Back returns to the app);
                                  an older build opens it in the browser (MeridianPhone.open / NC.openUrl / Phone.openUrl)
   MeridianLinks.row(group)       HTML: a row of link chips for "models", "code" or "help" (or "all")
   Any element with data-mlink="<url>" opens that url when tapped (one listener for the whole page).
```

- Exports (1): MeridianLinks
- Links (18): https://f-droid.org/packages/com.termux/, https://github.com, https://github.com/ggml-org/llama.cpp, https://github.com/ggml-org/llama.cpp/releases, https://github.com/kukirin-ui?tab=repositories, https://github.com/termux/termux-packages, https://huggingface.co/bartowski, https://huggingface.co/ggml-org, https://huggingface.co/models?library=gguf&sort=trending, https://huggingface.co/settings/tokens, https://huggingface.co/unsloth, https://ollama.com/library, https://stackoverflow.com/, https://wiki.termux.com/, https://www.modelscope.cn/models, https://www.reddit.com/r/LocalLLaMA/, https://www.reddit.com/r/termux/, https://xdaforums.com/
- Functions (3): esc, open, row
- Settings (1): NETS = {

### shared/web/meridian-schema-runtime.js, shared (44 lines)

```text
Shared, fail-closed JSON Schema subset for Meridian capability boundaries.
```

- Exports (1): MeridianSchemaRuntime
- Functions (6): contractCheck, equal, kind, register, validate, walk

## Security and identity

### shared/web/meridian-secrets.js, shared (99 lines)

```text
MERIDIAN_SECRETS  meridian-secrets.js (3.0.1.4, shared, pinned per app): the family's one secret sanitizer.

   Why one: Repro Lab, the training traces and Android Lab each had their own list, and the lists disagreed (one missed
   "sk-" keys, one missed "hf_" tokens, none masked a password inside a URL). A secret that one path masks and another
   keeps is a leak. Every path that keeps, shows, logs or sends text asks this file, in the browser and in Termux:
     mask(text)        the text with every secret replaced by <SECRET> (a private key block by <SECRET private key>)
     count(text)       { text, masked }: the same, with how many were replaced
     scan(text)        [{ rule, n }]: which kinds of secret a text holds and how many, never the values (for a warning)
     deep(value)       a copy of a JSON value: strings masked, and a key that names a secret (password, token...) masked whole
     secretName(name)  does an environment variable's or field's name say it holds a secret
     sed()             the same rules as a GNU sed -E script (one rule a line), so Termux masks output before it reaches a
                       disk log, a tee or the runner's answer: the raw text never lands anywhere
   The rules are prefix and shape rules adapted from gitleaks' default config (github.com/gitleaks/gitleaks,
   config/gitleaks.toml, MIT licence): GitHub, OpenAI/Anthropic style sk-, Hugging Face, AWS, Google, Slack, Groq,
   GitLab, npm, Stripe, Telegram, JWT, private keys, Bearer/Basic headers, cookies, user:password@ in URLs, and
   name = value assignments whose name says secret. Like gitleaks without entropy, it prefers masking too much to too
   little. Every rule's source is written in the part of regex syntax JavaScript and POSIX ERE share (\s is turned into
   [[:space:]] for sed), so the browser and Termux run the same rules.
```

- Exports (1): MeridianSecrets
- Functions (7): count, deep, ere, mask, scan, secretName, sed
- Settings (5): RULES = [; KEY_BEGIN = "-----BEGIN [A-Z ]*PRIVATE KEY-----", KEY_END = "-----END [A-Z ]*PRIVATE KEY-----"; KEY_RE = new RegExp(KEY_BEGIN + "[\\s\\S]*?(" + KEY_END + "|$)", "g"); COMPILED = RULES.map(function (r) { return { id: r[0], re: new RegExp(r[1], "g" + r[2]), rep: r[3] }; NAME = /(KEY|TOKEN|SECRET|PASS|AUTH|COOKIE|CRED|SESSION|PRIVATE)/i

## App shell and look

### shared/web/meridian-deck.js, shared (1801 lines)

```text
MERIDIAN_DECK  meridian-deck.js 3.0.00: one orb, the same in all five apps (pinned per app), holding what that app has.

   The orb (bottom right, drag it up or down; while Aurora's card shows she lifts it above the card, lift(px)):
     tap         the Command deck: search this screen's actions, your pinned shortcuts, the other apps; tiles for what this
                 app offers (below); "Waiting for you" when something waits for the owner
     long press  Running tasks: every job Core runs for any app (model calls, Termux, shell), live, tap to go there
     Ctrl+K      the Command deck from a keyboard; Esc and Android Back close the top layer first
   The orb's ring turns while work runs anywhere in the family, and its badge counts it (gold: something waits for you).

   Tiles, by what the app really has (checked when the deck opens, not assumed):
     an app with the knowledge (Core, Chat, Parallel, NullCloud: meridian-cards.js and the pack from Core's mirror)
       Find a card       describe it in your own words, tap it to read and change it
       Knowledge tree    the One Knowledge Tree in 3D with its own search: a branch for its cards, a card for what it says,
                         its trust and Correct, + Q&A, I tested it, Move, Evidence, Hide; + a new card on a branch
       Apps and pages · Running tasks · Flight recorder
     an app without it (Gaming)
       Apps and pages · Running tasks
     every app: Flight recorder, what the family did, in order (Core's event log, its jobs, the results of work)
   Every change to a card goes through MeridianCards and counts at once in every app with the knowledge. The daily merge
   (once a day, nothing new means nothing) runs where the learned library is. Motion off keeps everything still.

   MeridianDeck: open, tray, close, back, card, branch, tree, find, pages, evidence, daily, waiting, review, merged, graph, view
```

- Exports (1): MeridianDeck
- Uses (11): MeridianAurora, MeridianAutoFeed, MeridianCards, MeridianData, MeridianLearn, MeridianMind, MeridianPulse, MeridianTelemetry, MeridianVoice, MeridianVoiceStudio, MeridianWork
- Typed ports (3): evr.log, tlm.mem, tlm.phone
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Headings (5): Radar this morning, Status, This week, What to do next, Where questions are missing
- Buttons (20): Check the source now, Close, Every detail in Chat · Adapters ›, Keep both, Merge, Open Chat · Model Lab ›, Open Core, Save, What happened, Why did it fail?, ↺ Undo, ⇄ Move, ▶ Read it to me, ◎ Evidence, ✎ Correct, ✎ Correct a card, ✓ I tested it, ✦ Make a card, ＋ New card on this branch, ＋ Q&amp;A
- Functions (143): actions, adopt, adviceCard, afterPaint, ago, ago2, askChat, back, best, branchList, branchOf, branchSheet, briefDue, byApp, byIdL, caption, cardFromText, cardSheet, cards, checkNow, close, closePulse, command, coreData, correctFromText, covered, crashSeen, crashSeenNow, crashSheet, crashText, crashes, daily, data, dayOf, discover, dockOpen, draw, dsave, dstate, el, endedSheet, esc, evidence, fields, findCard, firstWhy, form, fromDeck, goAttr, goPage, goTo, graph, guardWhy, hasKnowledge, heardWatch, hookBack, hue, jobRow, jobs, k2, k3, keys, kick, knowledgeMap, label, learnSig, leaseWatch, lift, makeDock, makeOrb, makeSky, match, mergedSheet, micLive, mixes, motion, num, onRadar, open, openApp, ownerName, pagesSheet, paint, paintFound, paintTab, pairs, phoneChips, phoneNow, phonePaint, phoneWatch, press, proj, pulse, pulseView, radarRow, reasonAsk, recorder, reply, request, resized, review, ring, row, running, save, score, select, selectionWatch, set, setField, sheet, show, shown, shut, signed, size, smallTalk, space, spark, spokenNum, sprite, srcLine, st, start, step, still, style, systemEnded, takeGo, tick, toast, topList, tray, up, vibe, view, voiceOk, waiting, when, whyFailed, withCore, word, words
- Settings (14): APPS = [; RISKY = /\b(delete|remove|wipe|erase|reset|uninstall|revoke|flash|format|clear all|forget|send|run; CSS = ''; MIC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-; GONE = /^(family map|knowledge graph|knowledge tree|flight recorder|running tasks|port map.*)$/i; TILES = [["Pulse", "◉", function () { pulseView(); SPR = {}, sky = null, skyW = 0, skyH = 0, q = 1, ft = 16, tLast = 0, pickAt = 0; TOPNAME = { 1: "Foundations of Knowledge", 2: "Natural and Formal Sciences", 3: "Life and Health Sci; WORD = { proven: "Tested, works", verified: "Checked against a source", inbox: "Not reviewed yet"; NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9; KIND = { job: "work", event: "event", episode: "result", crash: "stopped" }, filt = "all"; DAILY = "meridian-daily", DAY = 24 * 3600 * 1000, AUTO = 0.92, LOOK = 0.75, waitCache = null, wait; PTABS = [["morning", "Morning"], ["knowledge", "Knowledge"], ["models", "Models"], ["adapters", "A; PAGES = {

### shared/web/meridian-icons.js, shared (3 lines)

```text
Built by tools/themepresets.py from each project's own files (see each preset's credit). Do not edit.
```

- Exports (1): MERIDIAN_ICONS
- Links (3): https://github.com/lucide-icons/lucide, https://github.com/phosphor-icons/core, https://github.com/tabler/tabler-icons

### shared/web/meridian-theme.js, shared (451 lines)

```text
MERIDIAN_THEME  meridian-theme.js: the suite's theme, live in all five apps (3.0.00, pinned per app).

   One theme, made in Core's Theme Studio and published on Core's prm.theme port. Every app applies it at once and again on
   every change; the last one is kept here too (localStorage), so an app opens already in it, also when Core is away.
   No theme = the Meridian default: each app's own living scene with the gyroscope, untouched. That is Meridian's own look and
   it stays the default; everything else is a choice.

   A theme, part by part (any part may be left out: it then stays as Meridian draws it):
     colors   bg, surface, text, muted, accent, accent2, ok, warn, bad          (hex)
     shape    radius 0..32 px, buttons "pill" | "rounded" | "sharp" | "cut", cards "glass" | "solid" | "outline", border 0..3 px,
              rim true|false (the light that travels round windows)
     type     family "system" | "condensed" | "serif" | "mono", weight 400..800 (headings)
     space    "compact" | "regular" | "roomy"
     glass    blur 0..40 px, alpha 0..1
     icons    pack "meridian" | "lucide" | "tabler" | "phosphor" (navigation icons), stroke 1..3, duo true|false
     bg       kind "meridian" | "aurora" | "nebula" | "mesh" | "waves" | "grid" | "stars" | "gradient" | "solid",
              c1 c2 c3 (hex, default bg/accent/accent2), intensity 0..1, speed 0..2, gyro 0..1, grain true|false
     fx       glass 0..1 (a lens at the card's edges that bends whatever lies behind, Meridian's own scene too),
              tilt 0..1 (cards lean with the gyroscope and toward the finger), depth 0..1 (cards and the tab bar float above
              the page and move against it), shadow 0..1 (shadows fall away from one light, so they move as the phone tilts)
     seed     the one colour a theme was made from (MeridianTheme.fromSeed): kept so the Studio can show it again
     apps     { chat|gaming|parallel|nullcloud|core: a partial theme for that app only }
   Every background is driven by the same motion engine as the Meridian scenes (MfxMotion: tilt and twist), runs only while
   the app is on screen, at 30 frames a second (60 on Motion level High), and is one still frame with Motion off.

   MeridianTheme.current()  the theme in force (null = Meridian)
   MeridianTheme.apply(t)   show t in this app now (Core's Studio previews with it)
   MeridianTheme.publish(t) Core's page only: the theme for the whole suite (null = back to Meridian)
   MeridianTheme.contrast(a, b), MeridianTheme.readable(t)  WCAG contrast; the fixes a theme needs to stay readable
```

- Exports (1): MeridianTheme
- Uses (1): MeridianData
- Typed ports (1): prm.theme
- Links (1): http://www.w3.org/2000/svg
- Functions (46): apply, background, bgFrame, bgInit, bgLoop, bgSchedule, bgSize, cached, clean, contrast, css, effects, frame, fromCore, fromSeed, fxCss, fxPrefs, fxPress, fxTick, gam, gyroOn, hex, hexA, icons, ink, lensMap, lensSvg, lightMode, lin, lum, merged, mix, motionOn, num, oklch, one, prefs, preview, readable, rgb, start, style, sync, toOklch, v3, watchIcons
- Settings (9): NAME = W.MERIDIAN_APP || (/www_gaming/.test(path) ? "gaming" : /www_parallel/.test(path) ? "paral; ENUM = { buttons: ["pill", "rounded", "sharp", "cut"], cards: ["glass", "solid", "outline"], fami; CARDS = ".win,.plate,.hero,.card,.g4card,.ghcard,.ico,.tile,.nmtile,.pmst,.nmst,.accordion,details; BTNS = "button:not(nav button):not(.ghcore),.btn,.ghost,.chip,.pill,.ghbtn,.ghgo,.ghpill,.x-btn,.; FONTS = { system: 'system-ui,-apple-system,"Roboto","Segoe UI",sans-serif', condensed: '"sans-seri; LIFT = ".plate,.hero,.card,.g4card,.ghcard,.ico,.tile,.nmtile,.pmst,.nmst,.studio-card,.sugitem,.; LENS_URL = ""; VIEW_ICON = { home: "home", hardware: "hardware", system: "system", battery: "battery", security: "sec; KINDS = { aurora: 0, nebula: 1, mesh: 2, waves: 3, grid: 4, stars: 5, gradient: 6 }

### shared/web/mfx-sound.js, shared (192 lines)

```text
Meridian sound (2.5.1): one sound engine for all five apps, made live with Web Audio (no sound files).
   The same copy is in Chat, Gaming, Parallel, NullCloud (www, www_gaming, www_parallel, www_nullcloud: mfx-sound.js) and Core's menu (hub/mfx-sound.js);
   tests/soundtest.js keeps them equal to kit/fx/mfx-sound.js.
   Each app has its own world chord: Core warm and low (G), Chat airy (A), Gaming deep (E), Parallel rhythmic (B),
   NullCloud high and glassy (C).
   Three layers:
     Ambient  a very quiet bed that lives with the living background (Sound Full only; none when Motion is Off or Level is
              Low; it fades out while the app is hidden). Chat's brightens while the model answers; Gaming's hum follows
              the CPU load, so it drops when the clocks are held low.
     Taps     an optional short soft click on a tap (a separate switch, off by default).
     Events   Chat: a rising tone when the model starts, a resolve when it ends.
              Gaming: a shockwave on a tap on the scene. Parallel: an Approve tick, a chime when Doctor says Fixed, a low
              tone when a fix or a command fails. NullCloud: a glassy rise when the result is ready.
   Settings (the family store m-prefs, so one change sets all five apps): sound = off | events | full (default events;
   events = the app's moments only, full = events and the ambient bed), taps = off | on (default off),
   vol = low | mid | high (default mid). Android plays it at the media volume. Nothing starts before the first tap
   (Android's rule), nothing plays while the app is hidden, no sound but the ambient bed lasts longer than about a second.
```

- Functions (21): ambientBuild, ambientWanted, arm, bell, bus, busyNow, env, graph, levelLow, load, mode, motionOff, noise, play, prefs, seg, setPref, taps, tick, tone, vol
- Settings (3): NAME = window.MERIDIAN_APP || (/www_gaming/.test(path) ? 'gaming' : /www_parallel/.test(path) ? '; ROOT = { core: 98, chat: 110, gaming: 82.41, parallel: 123.47, nullcloud: 130.81 }[NAME]; VOL = { low: .35, mid: .65, high: 1 }

## The app's page (index.html)

### apps/parallel/web/index.html (10031 lines)

- Exports (2): MERIDIAN_APP, MeridianPremium
- Uses (24): MeridianAndroidLab, MeridianAutoFeed, MeridianCodegen, MeridianCodegenSave, MeridianCoreCard, MeridianData, MeridianDebug, MeridianDiag, MeridianDoctor, MeridianForge, MeridianGen, MeridianKnowledge, MeridianLabs, MeridianLearn, MeridianLibrary, MeridianLinks, MeridianPlaybooks, MeridianProject, MeridianRepair, MeridianRepro, MeridianRouter, MeridianSandbox, MeridianTrace, MeridianWork
- Typed ports (1): prm.premium
- TCP ports (11): 1313, 3000, 5000, 5901, 8000, 8001, 8080, 8081, 8082, 8088, 8384
- Termux packages (120): aapt apksigner openjdk-21, android-tools, aria2, bash, btop, ca-certificates openssl, clang, clang binutils, clang cmake make, clang cmake make pkg-config binutils, clang cmake make pkg-config binutils git, clang cmake ninja, clang make cmake ninja rust binutils pkg-config libffi openssl libxml2 libxslt li, cloudflared, cmake ninja, code-server, cronie termux-services, curl, curl llama-cpp, curl wget, dnsutils, docker, docker-cli, fastfetch, fastfetch btop, fdupes, ffmpeg, file, gh, git, git cmake clang ninja, git cmake clang ninja ffmpeg, git cmake clang ninja vulkan-headers vulkan-loader-android shaderc, git curl, git git-lfs, git openssh gh, git-lfs, gnupg, golang, htop, hugo git, imagemagick, iproute2, iproute2 net-tools, jq, libc++ vulkan-tools vulkan-loader-android, llama-cpp, lsof, lua, lua54, make pkg-config, mariadb, matplotlib, micro, miniserve, ncdu, neovim, neovim git ripgrep fd nodejs, nginx, ninja make, nmap, nodejs, ollama, openjdk-21, openjdk-21 kotlin, openssh, p7zip, pandoc, pass gnupg, perl, php, postgresql, proot-distro, python, python clang make libzmq rust binutils, python libxml2 libxslt, python make clang binutils pkg-config, python python-pip, python python-pip 2, python python-pip ffmpeg, python python-pip python-numpy, python python-pip python-psutil, python rust binutils, python-pandas, python-scipy, qpdf poppler, rclone, redis, ripgrep, rsync, ruby, rust, rust clang binutils, shellcheck, speedtest-go, sqlite, starship, syncthing, termux-api, termux-api jq, termux-tools, termux-x11-nightly xfce4 dbus, tesseract, tigervnc xfce4, tmux, tree, tur-repo, vim, vulkan-loader-android vulkan-tools, vulkan-tools, vulkan-tools libc++ vulkan-loader-android, vulkan-tools vulkan-loader-android, vulkan-tools vulkan-loader-android opencl-vendor-driver ocl-icd, vulkan-tools vulkan-loader-android opencl-vendor-driver ocl-icd clinfo, wget, x11-repo, zip, zip unzip, zsh, zsh git curl
- Home paths (152): $HOME/.bash_history, $HOME/.bashrc, $HOME/.meridian, $HOME/.meridian/diag, $HOME/.meridian/jobs, $HOME/.meridian/jobs/, $HOME/.meridian/sessions, $HOME/.meridian/sessions/, $HOME/.meridian/tuning-orig, $HOME/.meridian/v.err, $HOME/.meridian/v.out, $HOME/.npm-global/bin, $HOME/.parallel, $HOME/.parallel/assistant.tsv, $HOME/.parallel/history.tsv, $HOME/.parallel/hook.sh, $HOME/.termux/termux.properties, $HOME/a/b, $HOME/bin, $HOME/logs, $HOME/meridian-library, $HOME/meridian-library/CONTEXT.md, $HOME/meridian-logs, $HOME/meridian-logs/battery.log, $HOME/meridian-logs/storage.log, $HOME/meridian-mesh-v2, $HOME/meridian-sandbox/mesh/www/skills-workspace, $HOME/meridian-sandbox/skills-workspace, $HOME/meridian-sandbox/www-overlay/skills-workspace, $HOME/models, $HOME/models2, $HOME/notes, $HOME/projects, $HOME/rish, $HOME/storage/dcim, $HOME/storage/downloads, $HOME/storage/shared, $HOME/workspace/skills-workspace, ~/, ~/.bashrc, ~/.cache, ~/.config/code-server/config.yaml, ~/.config/nvim, ~/.config/nvim/init.lua, ~/.meridian/diag, ~/.npm-global, ~/.parallel, ~/.parallel/assistant.tsv, ~/.parallel/history.tsv, ~/.parallel/hook.sh, ~/.password-store, ~/.shortcuts, ~/.shortcuts/, ~/.shortcuts/phone-status.sh, ~/.shortcuts/wake-lock.sh, ~/.ssh/id_ed25519, ~/.ssh/id_ed25519.pub, ~/.termux, ~/.termux/boot, ~/.termux/boot/start.sh, ~/.termux/termux.properties, ~/.test, ~/.venv, ~/.venv/bin/activate, ~/.w, ~/a/b, ~/bin, ~/bin/, ~/bin/myscript, ~/llama.cpp, ~/llama.cpp/build-cpu/bin/, ~/llama.cpp/build/bin/, ~/logs, ~/logs/postgres.log, ~/media, ~/media/, ~/media/photo-, ~/meridian-builds/, ~/meridian-library, ~/meridian-library/learned, ~/meridian-logs/battery.log, ~/meridian-logs/storage.log, ~/meridian-mesh-v2, ~/mirror, ~/models, ~/models/, ~/models/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf, ~/models/Qwen2.5-3B-Instruct-Q4_K_M.gguf, ~/models/my.gguf, ~/notes, ~/notes/sample.html, ~/notes/sample.md, ~/project/app.py, ~/projects, ~/projects/c, ~/projects/cpp, ~/projects/dcbot, ~/projects/django, ~/projects/express, ~/projects/fastapi, ~/projects/flask, ~/projects/hello-go, ~/projects/hello-rust, ~/projects/job, ~/projects/notebooks, ~/projects/php, ~/projects/php/index.php, ~/projects/react-app, ~/projects/scraper, ~/projects/site, ~/projects/site/index.html, ~/projects/tgbot, ~/projects/ts, ~/projects/web, ~/rish, ~/sites/blog, ~/sites/blog-server.log, ~/sites/blog.pid, ~/sites/blog/content, ~/sites/docs, ~/sites/docs-server.log, ~/sites/docs.pid, ~/sites/docs/docs, ~/sites/docs/mkdocs.yml, ~/sites/landing, ~/sites/landing-server.log, ~/sites/landing.pid, ~/sites/landing/index.html, ~/sites/landing/script.js, ~/sites/landing/style.css, ~/sites/portfolio, ~/sites/portfolio-server.log, ~/sites/portfolio.pid, ~/sites/portfolio/index.html, ~/sites/portfolio/script.js, ~/sites/portfolio/style.css, ~/sites/website, ~/sites/website-server.log, ~/sites/website.pid, ~/sites/website/index.html, ~/sites/website/script.js, ~/sites/website/style.css, ~/storage, ~/storage/downloads, ~/storage/pictures, ~/storage/shared, ~/storage/shared/termux-backup-, ~/storage/shared/termux-backup-DATE.tar.gz, ~/whisper.cpp, ~/whisper.cpp/build/bin/whisper-cli, ~/whisper.cpp/models/ggml-base.en.bin, ~/work
- Links (140): http://127.0.0.1:1313/, http://127.0.0.1:3000, http://127.0.0.1:5000, http://127.0.0.1:8000, http://127.0.0.1:8001/, http://127.0.0.1:8080, http://127.0.0.1:8080/, http://127.0.0.1:8081/, http://127.0.0.1:8082/, http://127.0.0.1:8384, https://[, https://accrescent.app, https://alpinelinux.org, https://api.ipify.org, https://appgallery.huawei.com, https://archive.org, https://archlinux.org, https://arxiv.org, https://brave.com, https://cheat.sh/tar, https://cmake.org, https://codeberg.org, https://crates.io, https://cs.android.com, https://cs50.harvard.edu, https://developer.android.com, https://developer.mozilla.org, https://discord.com, https://docs.kernel.org, https://docs.kernel.org/admin-guide/blockdev/zram.html, https://docs.python.org, https://duckduckgo.com, https://en.aptoide.com, https://en.uptodown.com, https://example.com, https://example.com/, https://explainshell.com, https://f-droid.org/, https://f-droid.org/packages/com.termux.api/, https://f-droid.org/packages/com.termux/, https://fedoraproject.org, https://ffmpeg.org, https://galaxystore.samsung.com, https://git-scm.com, https://github.com, https://github.com/ggml-org/llama.cpp, https://github.com/ggml-org/whisper.cpp, https://github.com/termux/termux-app, https://github.com/termux/termux-packages, https://github.com/theNewDynamic/gohugo-theme-ananke.git, https://github.com/yt-dlp/yt-dlp, https://gitlab.com, https://go.dev, https://grapheneos.org, https://home.unicode.org, https://httpbin.org/get, https://huggingface.co, https://huggingface.co/bartowski/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf, https://huggingface.co/bartowski/Qwen2.5-3B-Instruct-GGUF/resolve/main/Qwen2.5-3B-Instruct-Q4_K_M.gguf, https://huggingface.co/docs/hub/gguf, https://joinmastodon.org, https://kotlinlang.org, https://lineageos.org, https://llvm.org, https://lobste.rs, https://mail.google.com, https://man7.org/linux/man-pages/, https://news.ycombinator.com, https://nodejs.org, https://ocw.mit.edu, https://ollama.com, https://online.stanford.edu, https://opensource.org, https://packages-cf.termux.dev/apt/termux-main, https://packages.termux.dev, https://packages.termux.dev/apt/termux-#g, https://play.google.com/store, https://proton.me/mail, https://pypi.org, https://pytorch.org, https://qwen.ai, https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh, https://redis.io, https://riscv.org, https://scholar.google.com, https://shizuku.rikka.app, https://signal.org, https://source.android.com, https://sqlite.org, https://stackoverflow.com, https://telegram.org, https://termux.dev, https://tldr.sh, https://ubuntu.com, https://wiki.archlinux.org, https://wiki.debian.org, https://wiki.termux.dev, https://wttr.in/Zagreb?0, https://www.acm.org, https://www.chromium.org, https://www.coursera.org, https://www.debian.org, https://www.edx.org, https://www.freecodecamp.org, https://www.fsf.org, https://www.gimp.org, https://www.gnu.org, https://www.gnu.org/software/bash/manual/, https://www.google.com, https://www.google.com/docs/about/, https://www.google.com/sheets/about/, https://www.gutenberg.org, https://www.ieee.org, https://www.ietf.org, https://www.iso.org, https://www.kernel.org, https://www.khanacademy.org, https://www.libreoffice.org, https://www.linuxfoundation.org, https://www.microsoft.com/sql-server, https://www.mongodb.com, https://www.mozilla.org/firefox/, https://www.mysql.com, https://www.npmjs.com, https://www.onlyoffice.com, https://www.open.edu/openlearn, https://www.openstreetmap.org, https://www.oracle.com/database/, https://www.postgresql.org, https://www.python.org, https://www.reddit.com, https://www.rust-lang.org, https://www.semanticscholar.org, https://www.torproject.org, https://www.videolan.org, https://www.w3.org, https://www.wikipedia.org, https://www.wiktionary.org, https://www.xda-developers.com, https://x.com
- Headings (16): Call stack, Checks, Deep Termux integration, Evaluate, Hello, Help, Links, Output, Privacy, Program output, Session, Sessions, Shortcuts, Terms, Troubleshooting, Your data is your own
- Buttons (76): A+, About, App preferences, Ask my offline model, Ask online model, Auto, A−, Back, Battery, Cancel, Check first, Check this code, Clear, Close, Connect, Console, Contact Support, Continue, Copy, Copy error, Copy report, Delete, Delete' + (n ? " (" + n + ")" : "") + ', Developer options, Device settings, Diagnose, Documentation, Evaluate, Fixer, Get support, Harden and rebuild, Help, Home, ICM heal, Import from Meridian Family, Keep as a problem (Repro Lab), Labs, Link Termux, Move, New file, New folder, New project, New' + "" + ', Not now, Open Chat, Open Setup, Open Termux, Open file, Open it in Repro Lab, Open link, Plan, Privacy, Read the file again, Refresh, Reload, Rename, Repair Vulkan, Reset settings, Review command, Run, Run from here, Save, Step into, Step out, Step over, Stop, Storage, Support, System check, Termux battery, Tools, Troubleshooting, Up, Wait 3…, Zip' + "" + ', ☰ ' + E(name) + ' ▾
- Functions (588): $, $$, E, FG, I, K, aboutOwnPage, aboutPage, act, add, after, again, agentText, allowed, announce, answer, answerLine, appVersion, apply, applyDensity, applyPref, applySkin, applyZoom, approve, arm, armKeyboard, ask, askHint, askOffline, askRun, askSource, assist, b64, backPill, badge, bands, benchDefaults, benchFlags, benchOpts, benchScript, bind, bindCard, bindClients, bindDoctor, bindFileExtras, bindPhone, bindScheduler, bindTermuxFix, bodyOf, btn, buildCommandPage, bumpFont, busyNow, byName, captureNav, card, cardCmds, cardHtml, cardLine, cardsFor, carrierLabel, catIcon, catalog, cell, cgLiveHtml, cgLivePaint, charW, checkTermuxLink, checkTools, chosen, cleanArg, cleanCmd, cleanOut, click, clientOf, clientView, clientsPage, clipOut, close, closeDoc, closeFirstConnect, closeSetMenu, closeSheet, cloudLine, cmdField, cmdRows, codeCard, codeGo, codeHtml, codeLangs, codeOut, codeOutHtml, codePaint, codePaintLangs, codeRun, codeSize, codeSizeText, commandItems, commandScreen, commandsPage, confirmDanger, consoleToEnd, consoleView, copyText, core, coreAsync, crumbs, ctlHtml, ctlPaint, cycText, dangerInfo, dangerKind, dbgRun, deskPage, dgBack, dgBusy, dgChip, dgCodeHtml, dgCodeStart, dgHistHtml, dgKv, dgLadderHtml, dgLastFailed, dgLegacy, dgLocalTime, dgLooksLikeCode, dgLooksLikeCommand, dgMark, dgPaint, dgParse, dgReportHtml, dgRunFix, dgScroller, dgSec, dgStart, dgTail, dgUndo, diagnosePage, dialog, dist, doc, docHtml, docsPage, doctorInbox, doctorPage, doctorRun, done, drawer, dur, el, end, endLeftovers, enginePage, errLine, errLines, esc, evaluate, exec, extensionsPage, fail, failed, famDone, famName, famNext, famProgress, famSend, famTake, familyPlate, familySharedSnapshot, feedOn, feedToggle, fetchSource, field, fileResult, filesNow, filesPage, filesText, findFiles, finish, finishExec, firstCmd, firstConnectHtml, firstConnectLinked, firstConnectPoll, firstConnectState, fitBadge, fitCtxNeed, fitInfo, fitNeed, fitPlan, fixFor, fixKind, fixQuery, fixRaw, fixRisk, fixTermux, fixesPage, fmtDur, fold, follow, forgeHtml, fsCall, fullPath, gatePaint, gb, genHtml, go, goNav, goodName, guard, guide, has, heatLimit, heavyCmd, hgCmd, hgCollect, hgFormHtml, homeFolder, homeTile, hook, host, hydrateSharedPrefs, icons, ideaCat, ideaIndex, inject, inkFor, installFor, installJobApi, installJobApiRun, installed, interactiveCmd, isInstalled, isLegacyPastedFailure, isOpen, isText, itemCmd, itemPlan, jobAmount, jobCancel, jobCancelAll, jobDrop, jobElapsed, jobOf, jobOpen, jobOpenDebug, jobPaused, jobPdf, jobPoll, jobPrep, jobView, join, jump, kbFallback, kbSync, keep, keepFocus, keyboardInset, keyboardOpen, kindNow, kindsHtml, kv, labsPage, lang, langChips, languagePage, lastBlock, lastOut, learn, learnedFor, leaveEngine, lev, levelHtml, levelNow, lg, lift, lineHtml, linkBad, linkFmt, linkRow, linkSetupLine, linksPage, live, liveCount, liveHtml, livePaint, load, loadClients, loadFiles, loadInstalled, loadModelFiles, loadOpts, loadTestCmd, loadTestPretty, localPlan, lockScript, logParallel, looksSecret, looksShell, mark, matchOne, maybeHeal, mbBubble, mbCheckScript, mbEyes, mbFailComps, mbFromPaste, mbHtml, mbHydrate, mbId, mbKeyLine, mbLabel, mbLearnOutcome, mbLearnedObs, mbLibOwner, mbMarker, mbNet, mbNetHtml, mbNetObs, mbObserve, mbOldRecipes, mbOldSnap, mbPath, mbPct, mbProcName, mbProject, mbRecord, mbRepairScript, mbRun, mbSave, mbSession, mbSettle, mbSetupScript, mbStart, mbTail, mbToolLine, mbToolScript, mbTreeScript, mbTreeTargets, mbVer, mbYes, md, mergeSteps, meridianMark, mid, mod, modelFitCard, modelFitInner, modelFitPage, modelPrompt, modelRow, money, mountEngine, moveInto, ms, nameOf, navBack, nearest, needApi, newDoc, newId, norm, offlineScript, onDiag, onKeys, onlyMissing, openCard, openDoctor, openFile, openFirstConnect, openHtml, openSheet, orientKey, overloadReason, ownGo, ownHtml, ownLangs, ownOut, ownOutHtml, ownPaint, ownRunText, packCard, pageHtml, paint, paintAll, paintChrome, paintFirstConnect, paintGear, paintLive, paintMarks, paintScheduler, paintSignal, paintTermuxLink, parse, parseJobs, pathArg, pause, pauseText, pcPage, phApply, phCard, phGpuStep, phKv, phMonHtml, phMonTick, phRead, phSetting, phone, phoneControls, phoneCoreUp, phoneFold, phonePage, phoneRun, pickModel, pjCore, pjOut, pjPend, pjRec, pjSweep, pkgName, pkgState, pkgsOf, place, planAutoFix, planCheckHtml, planCheckPaint, planLibPaint, planMatchHtml, planNeeds, planOnline, planPreflight, planScore, planToks, playbookCheck, pressable, privacyPage, probeJob, prodHtml, profCmd, profOpts, profPretty, pushBlock, putScroll, pwBenchSet, pwKeepSet, pwPower, pwPowerCells, pwThrHtml, pxSentence, q, quietJob, quietNow, quietRetry, rawOut, readPrefs, recipeBody, redact, refreshJobs, refuseCmd, remember, rememberCmd, render, resetShell, resolvedMotion, resolvedTheme, restoreNav, restoreSessions, retire, reveal, revealField, rgbaHex, rid, row, runCard, runOnce, runStep, safe, safeName, sameNav, sandboxLimit, save, saveClients, saveDraft, saveGoal, saveLearned, savePref, saveSessions, saveSt, say, schedJobsHtml, schedNeedHtml, schedNote, schedPick, schedRecipeById, scheduleNow, scheduleRun, schedulerCard, schedulerCommand, schedulerDanger, seg, selectedList, sesHtml, sessionEnded, sessionLabel, sessionOut, set, setFont, setLevel, settingsPage, settle, setupPage, shQuote, sheet, sheetEl, short, shortPath, shortScript, shorten, showCheat, showPath, showPlanNote, showSteps, showSuggestion, sid, signalMark, sizeNow, sizeText, slider, sourceHtml, srcOf, stageHtml, stagesHtml, startAgent, startSession, starterCode, starterScript, starters, statusLine, stepState, stepsHtml, stepsOf, stop, stopAllJobs, stopAllJobsCmd, stopScheduled, suggestBuilds, supportPage, swap, sync, t, tailOf, tap, termActs, termEl, termTranscript, termuxLinkCard, termuxLinkedNow, termuxState, textField, tick, tickClock, tickSignal, tile, toast, toastMsg, toggleBreak, toolsPage, tt, typing, typingInField, useReadyPlan, viaNow, wantsIntercept, wasDone, watch, when, whyFor, windowTitle, withPkgs, wrapFamily, wrapText, zoneHeat, zoomGet, zoomIsMain, zoomIsSettings, zoomKey, zoomRead, zoomSet
- Settings (68): ZOOM_MAIN = 0.96; APP = window.__FAM_APP || "app"; ZMIN = 0.65, ZMAX = 2.0, ZSTART = 0.8, KEY = "m-fs-zoom-" + APP; SHORT = { "API Platforms": "APIs", "Dashboard": "Dash", "Preferences": "Prefs" }; LS_TS = "parallel-link-ts", LS_PK = "parallel-link-pkgs"; ALIAS = { "python": "python", "git": "git", "node": "nodejs", "compiler": "clang", "debian": "proo; HOOK_BODY = [; LINK_CMD = "mkdir -p \"$HOME/.parallel\"\n"; SYNC_CMD = "H=\"$HOME/.parallel\"\n"; KNOWN = ["pkg", "apt", "git", "python", "python3", "pip", "node", "npm", "npx", "ls", "cd", "cat",; DONE = {}; CMD_PKG = { npm: "nodejs", npx: "nodejs", node: "nodejs", python3: "python", pip: "python", pip3: "p; PY_PKG = { cv2: "opencv-python", yaml: "pyyaml", PIL: "pillow", bs4: "beautifulsoup4", sklearn: "sc; PY_TERMUX = { numpy: "python-numpy", scipy: "python-scipy", cryptography: "python-cryptography", pillo; HDR_PKG = { "zlib.h": "zlib", "ffi.h": "libffi", "png.h": "libpng", "jpeglib.h": "libjpeg-turbo", "c; FIX_RULES = [; STORE_CMD = "termux-setup-storage\nsleep 1\nls -la ~/storage 2>&1\ndf -h ~ ~/storage/shared 2>&1"; STORE_WHY = "Links the phone's shared folders into Termux (Android asks once), then lists them and sho; TARGET_COLS = 64, FONT_KEY = "m-v16-font"; STARTERS = [; PLACES = [["Home", "$HOME"], ["Downloads", "$HOME/storage/downloads"], ["Shared", "$HOME/storage/sh; KEY = "v16-drawers"; SNIP = {"versions": "for t in python pip node npm git clang make cmake gcc go rustc ruby php java; PKG_ALIAS = { "python": "python", "python3": "python", "pip": "python-pip", "node": "nodejs", "nodejs"; DANGER = [; ARG = /^[A-Za-z0-9_.+@\/~-][A-Za-z0-9_.+@\/~ -]{0,80}$/; INTENTS = []; COMMANDS = ("ls cd cat echo pwd date uptime whoami id env top htop btop ps kill pkill killall free df; CUES = /\b(the|my|me|a|an|all|is|are|this|that|phone|device|file|files|folder|package|packages|in; BENCH_FIELDS = [; SKEY = "pm-sess"; STATEFUL = { Console: 1, Plan: 1, Fix: 1 }; SKIP = "__m_*|BASH|BASH_*|BASHPID|BASHOPTS|SHELLOPTS|PWD|OLDPWD|SHLVL|_|PPID|UID|EUID|GROUPS|PIPE; SELF = "com.meridian.parallel"; STARTER_CAT = {; CAT_ICON = {; CMD0 = /^(pkg|apt|apt-get|dpkg|pip|pip3|python3?|npm|node|git|curl|wget|ls|cat|grep|echo|mkdir|cd; LEVEL_NAME = { inspect: ["Inspect", "Pregled"], repair: ["Repair", "Popravak"], reconfigure: ["Reconfig; CONF_NAME = { high: ["HIGH", "VISOKA"], medium: ["MEDIUM", "SREDNJA"], low: ["LOW", "NISKA"] }; SEV_NAME = { error: ["BUG", "GREŠKA"], risk: ["RISK", "RIZIK"], warning: ["WARNING", "UPOZORENJE"] }; MBD = window.MeridianMBD || null; MB_TOOLS = window.MERIDIAN_DIAG_TOOLS || null; MTREE = window.MeridianTree || null, MBRIDGE = window.MeridianDiagBridge || null; MB_PACK_VER = "p1"; MB_PACK = [; MB_LIMIT = { monitor: 180000, analyze: 900000, setup: 180000, check: 60000, recheck: 60000, repair: 1; MLEARN = window.MeridianLearn; MLEARN = window.MeridianLearn; ICON = {; CATS = [; MDB = window.MeridianDebug; TERMUX_HOME = "/data/data/com.termux/files/home", LIVE_KEY = "md-debug-live", MAX_DOCS = 4, WINDOW = 200; LANG = { python: "Python", javascript: "JavaScript", c: "C", cpp: "C++" }; LANGS = ["python", "c", "cpp", "javascript", "typescript", "bash", "go", "rust", "lua", "ruby"]; NAME = { python: "Python", c: "C", cpp: "C++", javascript: "JavaScript", typescript: "TypeScript"; PKG = { python: "pkg install -y python", c: "pkg install -y clang", cpp: "pkg install -y clang",; SIZES = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000], MULTI_MIN = 100; PAUSE = [0, 5, 10, 30, 60, 120, 300]; CYCLES = [0, 1, 5, 10, 25, 50, 100, 250]; KEY = "pm-gen-v1"; LEVELS = [["easy", "Easy", 25, 1, 1, "one short file, one fault: quick wins, many cases an hour"],; ST_MARK = { PASS: ["ok", "✓"], FAIL: ["er", "✗"], BLOCKED: ["bl", "!"], RUNNING: ["now", "…"], "NOT; KINDS = [["feed", "Practice cases", "Programs with known faults, written for the Fixer to repair.; CG_STEP = { write: "Writing", plan: "Planning the parts", sandbox: "Testing in the Sandbox", fix: "F; STEP = { write: "The model is writing", plan: "The model is splitting the program into parts", sa; NAME = { python: "Python", c: "C", cpp: "C++", javascript: "JavaScript", typescript: "TypeScript"; SIZES = [0, 100, 300, 1000, 3000, 10000, 30000, 100000]; KEY = "pm-forge-v1", F = { prompt: "", lang: "", size: 0, rep: null, saved: null, saving: false
