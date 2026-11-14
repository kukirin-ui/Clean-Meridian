/* Meridian Diagnostics: code check. Source code is not an error log, and it is not treated as one.
   When what the user pasted is source code, the engine:
     1. names the language (Python, JavaScript, C, C++, shell);
     2. writes the code to one temporary file in Termux (~/.meridian/check) and runs the real tools on it, each under a timeout:
        the interpreter's or compiler's own syntax check, compiler warnings, clang's static analyzer, a linter when one is installed;
     3. adds pattern findings: a short list of well-known mistakes that can be recognised in the text (a secret written into the
        code, SQL built from user input, forEach with an async callback, strcpy into a fixed buffer, a loop one past the end ...).
   Every finding says where it came from: TOOL (the tool's own message) or PATTERN (recognised in the text, not proven by a tool).
   Nothing here rewrites code and nothing claims the code is correct: tools and patterns find what they can find. Logic that
   only shows when the program runs is for the model step (it gets these findings as evidence) and for the user.
   Finding { line, sev ("error"|"warning"|"risk"), source ("tool:<name>"|"pattern"), title, detail, fix, code } */
(function (W) {
  "use strict";
  var D = W.MeridianDiag; if (!D) return;
  var q = D.util.q;
  var LANGS = {
    python: { name: "Python", ext: "py" }, javascript: { name: "JavaScript", ext: "js" }, cpp: { name: "C++", ext: "cpp" }, c: { name: "C", ext: "c" }, shell: { name: "Shell script", ext: "sh" }
  };

  /* ---------- what was pasted: code, and in which language ---------- */
  function detect(text) {
    var t = String(text || "").replace(/\r/g, ""), lines = t.split("\n").filter(function (l) { return l.trim(); });
    if (lines.length < 2 && t.length < 60 && !/[{};]\s*$/.test(t)) return null;
    if (/^Traceback \(most recent call last\)|^\s*File "[^"]+", line \d+|\bexit \d+\s*$|: command not found|^E: |fatal error:|^make(\[\d+\])?: \*\*\*|^\S+:\d+:\d+: (error|warning):/m.test(t)) return null;   /* an error log, not code */
    var s = { python: 0, javascript: 0, cpp: 0, c: 0, shell: 0 };
    function add(k, re, w) { var m = t.match(re); if (m) s[k] += (w || 1) * Math.min(m.length, 4); }
    add("python", /^\s*def \w+\(.*\):\s*$/gm, 4); add("python", /^\s*(?:from \S+ )?import [\w., ]+$/gm, 3); add("python", /^\s*(?:if|for|while|elif|else|try|except|with|class)\b.*:\s*(?:#.*)?$/gm, 2); add("python", /\bself\.|\bprint\(|\blen\(|\bNone\b|\bTrue\b|\bFalse\b|^\s*#(?!include|!|define)/gm, 1);
    add("javascript", /\b(?:const|let|var)\s+[\w${}\[\], ]+\s*=/g, 3); add("javascript", /\bfunction\s*\w*\s*\(|=>\s*[{(]|\basync\s+(?:function|\()/g, 3); add("javascript", /\bawait\s|\bconsole\.\w+\(|\brequire\(|===|!==|`[^`]*\$\{/g, 2);
    add("cpp", /^\s*#include\s*<(?:iostream|string|vector|cstring|cstdio|cstdlib|map|memory|algorithm)>/gm, 5); add("cpp", /\bstd::|\bcout\b|\bnew\s+\w+\s*[\[(]|\bdelete\b|\btemplate\s*<|\bnamespace\b|::\w+\(/g, 3); add("cpp", /^\s*(?:void|int|char|bool|double|float|auto|const)\b[^=;]*\([^)]*\)\s*\{/gm, 2);
    add("c", /^\s*#include\s*<(?:stdio|stdlib|string|unistd|stdint|math)\.h>/gm, 5); add("c", /\bprintf\(|\bmalloc\(|\bfree\(|\bstruct\s+\w+\s*\{/g, 2); add("c", /^\s*(?:void|int|char|double|float|static|const)\b[^=;]*\([^)]*\)\s*\{/gm, 2);
    add("shell", /^#!.*\b(?:ba|z|da)?sh\b/gm, 6); add("shell", /^\s*(?:if \[|fi\b|done\b|esac\b|then\b|for \w+ in )|\$\{?\w+\}?|\becho\b/gm, 1);
    if (s.cpp > 0) s.c = Math.max(0, s.c - 3);
    var best = Object.keys(s).sort(function (a, b) { return s[b] - s[a]; })[0];
    if (s[best] < 5) return null;
    return { lang: best, name: LANGS[best].name, ext: LANGS[best].ext, score: s[best] };
  }

  /* ---------- the real tools ---------- */
  function locOut(file) { return function (o) { return String(o || "").split(file).join("code"); }; }
  function clangFindings(o) {
    var F = [], re = /^[^\s:]+:(\d+):(\d+): (warning|error): (.*?)(?: \[([^\]]+)\])?$/gm, m;
    while ((m = re.exec(o))) F.push({ line: Number(m[1]), sev: m[3] === "error" ? "error" : "warning", title: m[4].replace(/^\s+|\s+$/g, ""), detail: m[5] ? "reported by " + m[5] : "", fix: "" });
    return F;
  }
  function toolsFor(lang, file) {
    var f = q(file), T = [];
    function tool(id, label, name, cmd, timeout, parse) { T.push({ id: id, label: label, tool: name, cmd: cmd, timeout: timeout, parse: parse }); }
    if (lang === "python") {
      tool("cc.py.have", "Python is installed", "python", "command -v python", 5, null);
      tool("cc.py.syntax", "Python can read the code (syntax)", "python", "python -m py_compile " + f, 10, function (o, rc) { if (rc === 0) return []; var m = String(o).match(/line (\d+)[\s\S]*?\n(\w*Error: [^\n]+)/); return [{ line: m ? Number(m[1]) : 0, sev: "error", title: m ? m[2] : String(o).trim().split("\n").pop(), detail: "Python stops here before running anything.", fix: "" }]; });
      tool("cc.py.flakes", "pyflakes finds no undefined or unused names", "pyflakes", "python -m pyflakes " + f, 10, function (o, rc) { if (/No module named pyflakes/.test(o)) return null; var F = [], re = /^[^\s:]+:(\d+):(?:\d+:?)? (.+)$/gm, m; while ((m = re.exec(o))) F.push({ line: Number(m[1]), sev: /undefined name|syntax/i.test(m[2]) ? "error" : "warning", title: m[2], detail: "", fix: "" }); return F; });
    } else if (lang === "javascript") {
      tool("cc.js.have", "Node.js is installed", "node", "command -v node", 5, null);
      tool("cc.js.syntax", "Node can read the code (syntax)", "node", "node --check " + f, 10, function (o, rc) { if (rc === 0) return []; var m = String(o).match(/:(\d+)\n[\s\S]*?\n(\w*Error: [^\n]+)/); return [{ line: m ? Number(m[1]) : 0, sev: "error", title: m ? m[2] : String(o).trim().split("\n")[0], detail: "Node stops here before running anything.", fix: "" }]; });
    } else if (lang === "cpp" || lang === "c") {
      var cc = lang === "cpp" ? "clang++ -std=c++17" : "clang -std=c11";
      tool("cc.c.have", "The clang compiler is installed", "clang", "command -v clang", 5, null);
      tool("cc.c.warn", "It compiles without errors or warnings", "clang", cc + " -fsyntax-only -Wall -Wextra " + f, 25, function (o) { return clangFindings(o); });
      tool("cc.c.analyze", "clang's static analyzer finds no leak or bad memory use", "clang analyzer", cc + " --analyze -Xclang -analyzer-output=text -Xclang -analyzer-checker=security.insecureAPI.strcpy -o /dev/null " + f, 40, function (o) { return clangFindings(o); });
    } else if (lang === "shell") {
      tool("cc.sh.syntax", "bash can read the script (syntax)", "bash", "bash -n " + f, 5, function (o, rc) { if (rc === 0) return []; var m = String(o).match(/line (\d+): (.+)/); return [{ line: m ? Number(m[1]) : 0, sev: "error", title: m ? m[2] : String(o).trim(), detail: "", fix: "" }]; });
      tool("cc.sh.lint", "shellcheck finds no mistakes", "shellcheck", "command -v shellcheck >/dev/null || { echo NOSHELLCHECK; exit 0; }; shellcheck -f gcc " + f, 10, function (o) { if (/NOSHELLCHECK/.test(o)) return null; return clangFindings(String(o).replace(/: note: /g, ": warning: ")); });
    }
    return T;
  }

  /* ---------- pattern findings: recognised in the text, not proven ---------- */
  function lineOf(text, index) { return text.slice(0, index).split("\n").length; }
  function each(text, re, fn) { var m; re.lastIndex = 0; while ((m = re.exec(text))) { fn(m, lineOf(text, m.index)); if (!re.global) break; } }
  function patterns(lang, text) {
    var F = [];
    function add(line, sev, title, detail, fix) { F.push({ line: line, sev: sev, source: "pattern", title: title, detail: detail, fix: fix }); }
    /* any language: a secret written into the code */
    each(text, /\b([A-Za-z_]*(?:SECRET|TOKEN|API_?KEY|PASSWORD|PASSWD|PRIVATE_KEY)[A-Za-z_]*)\s*[:=]\s*["'`]([^"'`\s]{8,})["'`]/gi, function (m, ln) {
      if (/^(?:process\.env|os\.environ|getenv|<|\$\{|your|xxx|changeme)/i.test(m[2])) return;
      add(ln, "risk", "A secret is written into the code (" + m[1] + ")", "Anyone who can read this file, its git history or a screenshot of it has the key.", "Read it from the environment (process.env." + m[1] + ", os.environ[\"" + m[1] + "\"]) and revoke the one that was in the code."); });
    if (lang === "javascript") {
      each(text, /\.forEach\(\s*async\b/g, function (m, ln) { add(ln, "error", "forEach does not wait for an async callback", "The function goes on (and returns) before the awaits inside the callback have finished, so results collected in it are still empty.", "Use  for (const x of list) { await ... }  or  await Promise.all(list.map(async x => ...))."); });
      each(text, /`[^`]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^`]*\$\{[^}]+\}|(["'])\s*(?:SELECT|INSERT|UPDATE|DELETE)\b[^"'\n]*\1\s*\+\s*\w/gi, function (m, ln) { add(ln, "risk", "SQL is built from a value inside the string (SQL injection)", "If that value comes from a request, the sender can change the query: read other users' rows, or delete tables.", "Pass values as parameters:  db.execute(\"... WHERE user_id = ?\", [userId])."); });
      each(text, /\bres\.(?:json|send|render)\([^;]*\b\w*(?:SECRET|TOKEN|PASSWORD|API_?KEY)\w*/gi, function (m, ln) { add(ln, "risk", "A secret is sent back in the response", "Whoever calls this endpoint receives the key.", "Remove it from the response."); });
      each(text, /\b(?:const|let|var)\s+(\w+)\s*=\s*await\s+[\w.]+\.(?:find\w*|get\w*)\([^)]*\);\s*(?:if\s*\(\s*)?\1\.\w+/g, function (m, ln) { add(ln, "warning", "A looked-up value is used without checking that it exists", "If the lookup finds nothing, reading a property of it throws 'Cannot read properties of null'.", "Check it first:  if (!" + m[1] + ") continue;  or use optional chaining (" + m[1] + "?.x?.y)."); });
      each(text, /[^=!]==\s*(?:true|false|null)\b/g, function (m, ln) { add(ln, "warning", "Loose comparison (==)", "== converts types before comparing, which hides mistakes.", "Use === (or just the value itself for true/false)."); });
    }
    if (lang === "python") {
      each(text, /def \w+\([^)]*\b(\w+)\s*=\s*(?:\[\]|\{\}|set\(\)|list\(\)|dict\(\))/g, function (m, ln) { add(ln, "error", "A list or dict as a default argument ('" + m[1] + "')", "The default is created once and shared by every call, so data from one call shows up in the next.", "Use  " + m[1] + "=None  and inside:  if " + m[1] + " is None: " + m[1] + " = []."); });
      each(text, /range\(\s*len\((\w+)\)\s*\+\s*1\s*\)/g, function (m, ln) { add(ln, "error", "The loop goes one past the end of '" + m[1] + "'", "range(len(x) + 1) reaches index len(x), which does not exist: IndexError.", "Use  range(len(" + m[1] + "))  or loop over the items:  for item in " + m[1] + ":"); });
      each(text, /^[ \t]*(\w+)\s*=\s*open\(/gm, function (m, ln) { if (new RegExp("with\\s+open\\(|finally:[\\s\\S]*" + m[1] + "\\.close\\(").test(text)) return; add(ln, "warning", "A file is opened without 'with' ('" + m[1] + "')", "If an error happens before " + m[1] + ".close(), the file stays open (a resource leak).", "Use  with open(...) as " + m[1] + ":  so it always closes."); });
      each(text, /^[ \t]*except\s*:/gm, function (m, ln) { add(ln, "warning", "A bare 'except:' hides every error", "It also catches typos and Ctrl+C, so real bugs disappear silently.", "Catch the error you expect:  except ValueError:"); });
      each(text, /[=!]=\s*None\b/g, function (m, ln) { add(ln, "warning", "Comparison to None with ==", "", "Use  is None  /  is not None."); });
    }
    if (lang === "cpp" || lang === "c") {
      each(text, /\b(strcpy|strcat|sprintf|gets)\s*\(\s*(\w+)/g, function (m, ln) { var sz = (text.match(new RegExp("\\b" + m[2] + "\\s*\\[\\s*(\\d+)\\s*\\]")) || [])[1];
        add(ln, "risk", m[1] + " writes without a length limit" + (sz ? " into '" + m[2] + "' (" + sz + " bytes)" : ""), "Input longer than the buffer overwrites the memory after it (buffer overflow): a crash, or a way in for an attacker.", m[1] === "gets" ? "Use fgets(buf, sizeof buf, stdin)." : "Use snprintf(" + m[2] + ", sizeof " + m[2] + ", \"%s\", src), or std::string in C++."); });
      var sizes = {}; each(text, /\b(\w+)\s*(?:=\s*new\s+\w+\s*)?\[\s*(\d+)\s*\]\s*;/g, function (m) { sizes[m[1]] = Number(m[2]); });
      each(text, /for\s*\([^;]*;\s*(\w+)\s*<=\s*(\d+)\s*;[^)]*\)\s*\{?([^}]*)/g, function (m, ln) { var body = m[3], n = Number(m[2]); Object.keys(sizes).forEach(function (a) { if (sizes[a] === n && new RegExp("\\b" + a + "\\s*\\[\\s*" + m[1] + "\\s*\\]").test(body)) add(ln, "error", "The loop writes one past the end of '" + a + "'", "'" + a + "' has " + n + " elements (0 to " + (n - 1) + "), and the loop runs to " + n + ".", "Use  " + m[1] + " < " + n + "."); }); });
      each(text, /\b(\w+)\s*=\s*new\s+\w+\s*(\[)?/g, function (m, ln) { if (new RegExp("delete\\s*(?:\\[\\s*\\])?\\s*" + m[1] + "\\b|unique_ptr|shared_ptr|make_unique").test(text)) return; add(ln, "warning", "'" + m[1] + "' is allocated with new and never freed", "Every call leaks that memory.", m[2] ? "Use std::vector, or delete[] " + m[1] + " before returning." : "Use std::unique_ptr, or delete " + m[1] + "."); });
      each(text, /\b(\w+)\s*=\s*(?:\([^)]*\)\s*)?malloc\(/g, function (m, ln) { if (new RegExp("free\\(\\s*" + m[1] + "\\s*\\)").test(text)) return; add(ln, "warning", "'" + m[1] + "' is allocated with malloc and never freed", "Every call leaks that memory.", "Call free(" + m[1] + ") when it is no longer needed."); });
    }
    if (lang === "shell") {
      each(text, /\brm\s+-[a-z]*r[a-z]*f?[a-z]*\s+(?:"?\$\{?\w+\}?"?\/|\/\s|\*)/g, function (m, ln) { add(ln, "risk", "rm -r on a path built from a variable (or on /)", "If the variable is empty, this deletes from the root of the path.", "Guard it:  [ -n \"$dir\" ] && rm -r -- \"$dir\"/sub"); });
      each(text, /\bcd\s+[^\n;&|]+\n(?!\s*\|\|)/g, function (m, ln) { if (/\|\||&&|set -e/.test(m[0] + text.slice(0, 200))) return; add(ln, "warning", "cd without a check", "If the folder does not exist, the commands after it run in the wrong place.", "Write  cd dir || exit 1."); });
    }
    /* each known mistake has its recipe card in the library (knowledge/pack/meridian-cards) */
    var CARD = [[/^A secret is written/, "k03-secret-written-into-code"], [/^forEach does not wait/, "k01-js-foreach-async-does-not-wait"], [/^SQL is built/, "k02-sql-built-from-input"],
      [/^A secret is sent back/, "k04-secret-sent-in-the-response"], [/^A looked-up value/, "k11-js-lookup-used-without-check"], [/^A list or dict as a default/, "k05-python-mutable-default-argument"],
      [/^The loop goes one past the end of/, "k06-python-loop-one-past-the-end"], [/^A file is opened/, "k07-python-open-without-with"], [/writes without a length limit/, "k08-c-strcpy-buffer-overflow"],
      [/never freed|allocated wit/, "k10-cpp-new-without-delete"]];
    F.forEach(function (f) { for (var i = 0; i < CARD.length; i++) if (CARD[i][0].test(f.title)) { f.card = CARD[i][1]; break; } if (!f.card && (lang === "cpp" || lang === "c") && /<=|one (element|past)/.test(f.title + " " + f.detail)) f.card = "k09-c-loop-one-past-the-end"; });
    F.sort(function (a, b) { return a.line - b.line; });
    return F;
  }

  /* ---------- one code check: the script, then the report built from what came back ---------- */
  function plan(snapId, det, text) {
    var file = "$HOME/.meridian/check/" + snapId + "." + det.ext, real = file, tag = "MD_CODE_" + Math.random().toString(36).slice(2, 10).toUpperCase();
    var tools = toolsFor(det.lang, "__MD_FILE__");
    var prelude = ["mkdir -p \"$HOME/.meridian/check\"", "export __md_f=\"" + real + "\"", "cat > \"$__md_f\" <<'" + tag + "'", String(text).replace(/\r/g, ""), tag].join("\n");
    tools.forEach(function (t) { t.cmd = t.cmd.split("'__MD_FILE__'").join("\"$__md_f\""); });
    return { file: file, tools: tools, prelude: prelude, total: 90 };
  }
  function report(det, text, tools, probe) {
    var S = probe ? probe.sections : {}, lines = String(text).replace(/\r/g, "").split("\n"), trail = [], F = [], have = true, missingTool = "";
    tools.forEach(function (t) {
      var r = S[t.id], row = { id: t.id, label: t.label, cmd: t.cmd, out: "", rc: null, result: "unknown", note: "" };
      if (!r) { row.note = probe ? "not run" : "Termux did not answer"; trail.push(row); return; }
      if (r.state !== "done") { row.note = r.state === "timeout" ? "timed out after " + t.timeout + " s" : "skipped, time limit reached"; trail.push(row); return; }
      row.out = r.out.replace(/\S*\.meridian\/check\/[\w.-]+/g, "code"); row.rc = r.rc;
      if (!t.parse) { row.result = r.rc === 0 && r.out.trim() ? "pass" : "fail"; if (row.result === "fail") { have = false; missingTool = t.tool; row.note = "not installed"; } trail.push(row); return; }
      if (!have) { row.note = "needs " + missingTool; trail.push(row); return; }
      var fs = null; try { fs = t.parse(row.out, r.rc); } catch (e) { fs = null; }
      if (fs === null) { row.note = t.tool + " is not installed (optional)"; trail.push(row); return; }
      if (!fs.length && r.rc !== 0) { row.note = "the tool could not run: " + (row.out.trim().split("\n")[0] || "exit " + r.rc).slice(0, 80); trail.push(row); return; }   /* never a pass by silence */
      row.result = fs.length ? "fail" : "pass"; row.note = fs.length ? fs.length + (fs.length === 1 ? " finding" : " findings") : "";
      fs.forEach(function (x) { x.source = "tool:" + t.tool; F.push(x); });
      trail.push(row);
    });
    var P = patterns(det.lang, String(text));
    /* a tool's finding on a line makes the pattern finding for the same line a duplicate only when they say the same thing */
    P.forEach(function (p) { F.push(p); });
    F.forEach(function (x) { x.code = x.line > 0 && lines[x.line - 1] != null ? D.redact(lines[x.line - 1].trim().slice(0, 160)) : "";   /* a key in the code is not repeated in the report or kept in history */ });
    var rank = { error: 0, risk: 1, warning: 2 }; F.sort(function (a, b) { return (rank[a.sev] - rank[b.sev]) || (a.line - b.line); });
    var seen = {}; F = F.filter(function (x) { var k = x.line + "|" + x.title; if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 20);
    return { lang: det.lang, name: det.name, trail: trail, findings: F, toolMissing: have ? "" : missingTool, lines: lines.length };
  }
  D.code = { LANGS: LANGS, detect: detect, plan: plan, report: report, patterns: patterns, toolsFor: toolsFor };
})(typeof window !== "undefined" ? window : globalThis);
