/* MERIDIAN_LAB  meridian-lab.js: the pages of Parallel's Recipe Compiler and Repro Lab (3.0.00).
   Tools > Recipes: make a recipe from Console commands, from your words (with a model) or step by step; see every step sorted,
   with its rollback and any issue; check the syntax, find an undo, get a review; save and run.
   Tools > Repro Lab: keep a problem as a package (from the Console, from files, or from a Forge build that failed), replay it,
   shrink it to its smallest case, ask a model for the cause, make a fix recipe, export it; after an update, recheck them all. */
(function (W) {
  "use strict";
  if (W.ParallelLab) return;
  var D = document, Rc = function () { return W.MeridianRecipes; }, Rp = function () { return W.MeridianRepro; };
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return D.getElementById(id); }
  function hist() { try { return (W.cmdHistory || JSON.parse(W.localStorage.getItem("m-history") || "[]")).slice().reverse(); } catch (e) { return []; } }
  var L = { tab: "console", draft: null, log: [], busy: "", review: null, rp: { busy: "", log: [], picked: {}, recheck: null, progress: null } };
  function repaint() { var el = $("plab"); if (el) { el.outerHTML = L.page === "repro" ? reproHtml() : recipesHtml(); bind(); } }
  function say(t) { L.log.push(t); var el = $("lablog"); if (el) { el.textContent = L.log.join("\n"); el.scrollTop = el.scrollHeight; } }
  var KIND = { read: "reads", change: "changes", transient: "stops", unknown: "unknown", refused: "refused" };

  /* ---------------------------------------------------------------- Recipes */
  function stepRows(r) {
    return r.steps.map(function (s) {
      return '<div class="lbstep k-' + E(s.kind) + (s.irreversible ? " irr" : "") + '"><span class="lbn">' + s.n + '</span><div><code>' + E(s.cmd) + '</code>'
        + '<small>' + E(KIND[s.kind] || s.kind) + (s.via === "core" ? " · through Core" : "") + (s.what ? " · " + E(s.what) : "") + '</small>'
        + (s.undo ? '<small class="lbundo">undo: <code>' + E(s.undo) + '</code>' + (s.undoFrom ? " (" + E(s.undoFrom) + ")" : "") + '</small>' : s.kind === "change" || s.kind === "unknown" ? '<small class="lbirr">no rollback</small>' : "")
        + (s.why ? '<small>' + E(s.why) + '</small>' : "") + '</div></div>';
    }).join("");
  }
  function draftHtml(r) {
    var irr = r.steps.some(function (s) { return s.irreversible; }), unknown = r.steps.some(function (s) { return s.kind === "unknown"; });
    var h = '<article class="plate lbcard"><div class="lbhead"><input id="lbtitle" value="' + E(r.title) + '"><em class="lbst ' + E(r.status) + '">' + E(r.status) + (r.proofs.ok + r.proofs.fail ? " · " + r.proofs.ok + "✓ " + r.proofs.fail + "✗" : "") + '</em></div>';
    if (r.intent) h += '<p class="pmfine">' + E(r.intent) + '</p>';
    h += '<p class="lbsub">Preconditions</p>' + (r.pre.length ? r.pre.map(function (p) { return '<code class="lbline">' + E(p.script) + '</code>'; }).join("") : '<p class="pmfine">None.</p>');
    h += '<p class="lbsub">Steps</p>' + stepRows(r);
    h += '<p class="lbsub">Post-test</p>' + (r.post.length ? r.post.map(function (p) { return '<code class="lbline">' + E(p.script) + '</code>'; }).join("") : "") + '<textarea id="lbpost" rows="2" placeholder="Add a test that exits 0 when it worked (one per line)"></textarea>';
    if (r.issues.length) h += '<div class="lbissues">' + r.issues.map(function (x) { return '<p class="lb-' + E(x.level) + '">' + E(x.text) + '</p>'; }).join("") + '</div>';
    if (L.review) h += '<div class="lbissues"><p class="lbsub">Judge model</p>' + (L.review.notes.length ? L.review.notes.map(function (n) { return '<p class="lb-warn">' + E(n) + '</p>'; }).join("") : '<p class="pmfine">No issues found.</p>') + '</div>';
    if (irr) h += '<label class="lbchk"><input type="checkbox" id="lbirr"> I accept the steps that cannot be rolled back</label>';
    h += '<div class="tools lbbtns">' + (unknown ? '<button class="ghost" type="button" data-lab="undo">Find an undo (helper model)</button>' : "")
      + '<button class="ghost" type="button" data-lab="review">Review (judge model)</button><button class="ghost" type="button" data-lab="lint">Check syntax</button>'
      + '<button class="ghost" type="button" data-lab="save">Save</button><button class="btn" type="button" data-lab="run"' + (r.ready ? "" : " disabled") + '>Run</button></div>';
    return h + '<pre class="lblog" id="lablog">' + E(L.log.join("\n")) + '</pre></article>';
  }
  function recipesHtml() {
    L.page = "recipes";
    var h = '<div class="stack plab" id="plab"><article class="plate"><b>Recipe Compiler</b><p class="pmfine">From "it worked once" to a recipe that is safe to run again: every change gets a rollback, a post-test proves the result, and a failure puts everything back. Models only propose; the compiler decides.</p>'
      + '<div class="lbtabs">' + [["console", "From the Console"], ["words", "From your words"], ["steps", "Step by step"]].map(function (t) { return '<button type="button" data-labtab="' + t[0] + '" class="' + (L.tab === t[0] ? "on" : "") + '">' + t[1] + '</button>'; }).join("") + '</div>';
    if (L.tab === "console") {
      var hs = hist();
      h += hs.length ? '<div class="lbhist">' + hs.map(function (c, i) { return '<label class="lbchk"><input type="checkbox" data-labh="' + i + '"> <code>' + E(c) + '</code></label>'; }).join("") + '</div><p class="pmfine">Tick them in the order they should run (newest is first here; they run oldest first).</p>' : '<p class="pmfine">No Console commands yet.</p>';
    } else if (L.tab === "words") h += '<textarea id="lbwords" rows="3" placeholder="e.g. install jq and make ~/bin/jqpretty that pretty-prints JSON"></textarea><p class="pmfine">The main model drafts the steps; the compiler checks them.</p>';
    else h += '<textarea id="lbpre" rows="2" placeholder="Preconditions (one check per line, optional)"></textarea><textarea id="lbsteps" rows="5" placeholder="Steps (one command per line)"></textarea>';
    h += '<div class="tools"><button class="btn" type="button" data-lab="compile"' + (L.busy ? " disabled" : "") + '>' + E(L.busy || "Compile") + '</button></div></article>';
    if (L.draft) h += draftHtml(L.draft);
    var saved = Rc() ? Rc().list() : [];
    if (saved.length) h += '<article class="plate"><b>Recipes</b>' + saved.map(function (r) { return '<div class="lbrow"><span><b>' + E(r.title) + '</b><small>' + E(r.status) + ' · ' + r.steps.length + ' steps · ' + r.proofs.ok + '✓ ' + r.proofs.fail + '✗</small></span><span><button class="ghost" type="button" data-labopen="' + E(r.id) + '">Open</button><button class="ghost" type="button" data-labdel="' + E(r.id) + '">Delete</button></span></div>'; }).join("") + '</article>';
    return h + '</div>';
  }
  function runner() { return typeof W.doctorRun === "function" ? W.doctorRun() : null; }
  function recompile(extraPost) {
    var r = L.draft, t = $("lbtitle"); if (!r) return;
    var post = r.post.map(function (p) { return p; }).concat(String(extraPost || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean));
    var steps = r.steps.map(function (s) { return s.undoFrom ? { cmd: s.cmd, undo: s.undo, undoFrom: s.undoFrom, via: s.via } : { cmd: s.cmd, via: s.via }; });
    var keepId = r.id, proofs = r.proofs, status = r.status;
    L.draft = Rc().compile({ id: keepId, title: t ? t.value : r.title, intent: r.intent, pre: r.pre, steps: steps, post: post, source: r.source });
    L.draft.proofs = proofs; if (status !== "draft") L.draft.status = status;
  }
  function actRecipe(a, b) {
    var R = Rc(); if (!R) return;
    if (a === "compile") {
      L.review = null; L.log = [];
      if (L.tab === "console") {
        var hs = hist(), pick = []; D.querySelectorAll("[data-labh]").forEach(function (c) { if (c.checked) pick.push(hs[+c.getAttribute("data-labh")]); });
        if (!pick.length) { say("Tick at least one command."); return; }
        L.draft = R.compile({ title: "From the Console", steps: pick.reverse(), source: "console" }); repaint(); return;
      }
      if (L.tab === "steps") { var st = ($("lbsteps") || {}).value || "", pr = ($("lbpre") || {}).value || "";
        L.draft = R.compile({ title: "My recipe", steps: st.split("\n").map(function (x) { return x.trim(); }).filter(Boolean), pre: pr.split("\n").map(function (x) { return x.trim(); }).filter(Boolean), source: "hand" }); repaint(); return; }
      var w = (($("lbwords") || {}).value || "").trim(); if (!w) return;
      L.busy = "Drafting…"; repaint();
      R.draftFrom(w).then(function (res) { L.busy = ""; if (res.ok) L.draft = res.recipe; else say(res.why); repaint(); });
      return;
    }
    if (!L.draft) return;
    var extra = ($("lbpost") || {}).value || "";
    if (extra.trim() || a === "save" || a === "run") recompile(extra);
    if (a === "undo") { say("Asking the helper model for an undo…"); R.undoFor(L.draft).then(function () { repaint(); }); return; }
    if (a === "review") { say("Asking the judge model…"); R.review(L.draft).then(function (v) { L.review = v; repaint(); }); return; }
    if (a === "lint") { var rn = runner(); if (!rn) return; say("Checking the syntax in Termux…"); R.lint(L.draft, rn, function (x) { say(x.ok ? "Syntax: fine." : x.why); }); return; }
    if (a === "save") { R.store(L.draft); say("Saved."); repaint(); return; }
    if (a === "run") {
      var rn2 = runner(); if (!rn2) return; L.log = [];
      repaint();
      R.lint(L.draft, rn2, function (x) {
        if (!x.ok) { say(x.why); return; }
        R.run(L.draft, rn2, { confirmIrreversible: !!($("lbirr") || {}).checked, onLog: say }, function (res) {
          if (res.needConfirm) say(res.log[0]);
          if (L.fixFor && res.ok && Rp()) Rp().linkFix(L.fixFor, L.draft.id).then(function (r) { say(r && r.verdict === "gone" ? "The problem no longer happens: linked to this recipe." : "The problem still happens after this recipe."); });
          var keep = L.log.slice(); repaint(); L.log = keep; var el = $("lablog"); if (el) el.textContent = keep.join("\n");
        });
      });
    }
  }

  /* ---------------------------------------------------------------- Repro Lab */
  var STATUS = { failing: "fails", fixed: "fixed", changed: "fails differently", "no-failure": "did not fail" };
  function reproHtml() {
    L.page = "repro";
    var P = L.rp, h = '<div class="stack plab rplab" id="plab"><section class="rphero"><div class="rpart" aria-hidden="true"><i></i><i></i><b>R</b></div><div class="rpcopy"><small>Parallel · Engineering</small><h2>Repro Lab</h2>'
      + '<p>Every problem as a package that runs again: the files, the exact commands, the output and the environment. Replay it, shrink it to its smallest case without a model, and after an update see what got fixed by itself.</p></div></section><article class="plate rpcap">';
    if (P.recheck && P.recheck.list.length) h += '<div class="lbissues"><p class="lb-warn">Termux or its tools changed since ' + P.recheck.list.length + ' problem' + (P.recheck.list.length > 1 ? "s were" : " was") + ' kept.</p><button class="btn" type="button" data-rp="recheck">Recheck them</button></div>';
    var hs = hist();
    h += '<p class="lbsub">New problem</p><input id="rptitle" placeholder="What goes wrong (a title)"><p class="pmfine">The command (or commands) that show it' + (hs.length ? ', from the Console; the ones you tick run oldest first, in the order numbered here' + (hs.length > 40 ? ' (the 40 newest are shown)' : '') : '') + ':</p>'
      + (hs.length > 6 ? '<input id="rpfind" type="search" placeholder="Find a command" aria-label="Find a command">' : '')
      + (hs.length ? '<div class="lbhist rphist">' + hs.slice(0, 40).map(function (c, i) { return '<label class="lbchk rpcmd"><input type="checkbox" data-rph="' + i + '"><code>' + E(c) + '</code><em class="rpn"></em></label>'; }).join("") + '</div>' : "")
      + '<textarea id="rpcmds" rows="2" placeholder="or type them, one per line"></textarea><textarea id="rpfiles" rows="2" placeholder="Files it needs, from your home folder (one path per line, e.g. project/main.py)"></textarea>'
      + '<div class="tools"><button class="btn" type="button" data-rp="capture"' + (P.busy ? " disabled" : "") + '>' + E(P.busy || "Capture") + '</button></div></article>';
    var list = Rp() ? Rp().list() : [];
    list.forEach(function (b) {
      h += '<article class="plate lbcard"><div class="lbhead"><b>' + E(b.title) + '</b><em class="lbst ' + E(b.status) + '">' + E(STATUS[b.status] || b.status) + '</em></div>'
        + '<p class="pmfine">' + E(b.source) + ' · ' + new Date(b.at).toLocaleString() + ' · ' + b.lines + ' lines in ' + b.paths.length + ' file' + (b.paths.length === 1 ? "" : "s") + (b.minimized ? ' · smallest case ' + b.minimized.lines + ' lines (' + b.minimized.runs + ' runs)' : '') + '</p>'
        + '<code class="lbline">' + E(b.cmds.join(" ; ")) + '</code><p class="pmfine">Failure: <code>' + E(b.sig) + '</code></p>'
        + (b.env ? '<p class="pmfine">Android ' + E(b.env.android) + ' · Termux ' + E(b.env.termux || "?") + ' · ' + E(Object.keys(b.env.tools || {}).map(function (k) { return k + " " + (b.env.tools[k] || "").split(" ").slice(-1)[0]; }).join(", ")) + '</p>' : '')
        + (b.minimized ? '<pre class="lblog">' + E(b.minimized.excerpt) + '</pre>' : '')
        + (b.hypothesis ? '<p class="lbsub">Likely cause (' + E(b.hypothesis.model || "model") + ', unproven)</p><p class="pmfine">' + E(b.hypothesis.text) + '</p>' : '')
        + (b.fixedBy ? '<p class="lb-ok">Fixed by recipe ' + E(b.fixedBy) + '.</p>' : '')
        + ((b.history || []).length ? '<p class="pmfine">Replays: ' + b.history.slice(-6).map(function (x) { return E(x.verdict); }).join(", ") + '</p>' : '')
        + (P.progress && P.progress.id === b.id ? '<p class="lb-warn">Minimizing: ' + P.progress.runs + ' runs, best ' + P.progress.best + ' of ' + P.progress.of + ' lines</p>' : '')
        + '<div class="tools lbbtns"><button class="ghost" type="button" data-rp="replay" data-id="' + E(b.id) + '">Replay</button>'
        + (P.progress && P.progress.id === b.id ? '<button class="ghost" type="button" data-rp="stop">Stop</button>' : '<button class="ghost" type="button" data-rp="min" data-id="' + E(b.id) + '"' + (b.lines < 2 ? " disabled" : "") + '>Smallest case</button>')
        + '<button class="ghost" type="button" data-rp="explain" data-id="' + E(b.id) + '">Likely cause</button><button class="ghost" type="button" data-rp="fix" data-id="' + E(b.id) + '">Fix recipe</button>'
        + '<button class="ghost" type="button" data-rp="export" data-id="' + E(b.id) + '">Export</button><button class="ghost danger" type="button" data-rp="del" data-id="' + E(b.id) + '">' + (P.sure === b.id ? "Tap again: delete it and its files" : "Delete") + '</button></div></article>';
    });
    return h + '<pre class="lblog" id="lablog">' + E(P.log.join("\n")) + '</pre></div>';
  }
  function rsay(t) { L.rp.log.push(t); var el = $("lablog"); if (el) el.textContent = L.rp.log.join("\n"); }
  function actRepro(a, rid) {
    var P = L.rp, X = Rp(); if (!X) return;
    if (a === "del" && P.sure !== rid) { P.sure = rid; repaint(); return; }   /* a delete is asked twice: the package and its files go */
    if (P.sure) { P.sure = null; if (a !== "del") repaint(); }
    if (a === "capture") {
      var hs = hist(), cmds = []; D.querySelectorAll("[data-rph]").forEach(function (c) { if (c.checked) cmds.push(hs[+c.getAttribute("data-rph")]); }); cmds.reverse();
      cmds = cmds.concat((($("rpcmds") || {}).value || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean));
      var paths = (($("rpfiles") || {}).value || "").split("\n").map(function (x) { return x.trim().replace(/^~\//, ""); }).filter(Boolean);
      var title = (($("rptitle") || {}).value || "").trim();
      P.busy = "Capturing…"; repaint();
      X.readHome(paths).then(function (files) { return X.capture({ title: title || cmds[0], cmds: cmds, files: files, source: "console" }); }).then(function (r) { P.busy = ""; rsay(r.ok ? "Kept: " + r.bundle.title + " (" + (STATUS[r.bundle.status] || r.bundle.status) + ")." : r.why); repaint(); });
      return;
    }
    if (a === "recheck") { rsay("Rechecking after the update…"); X.recheckAll(function (x) { if (x) rsay(x.title + ": " + x.verdict); }).then(function (res) { P.recheck = null; rsay(res.length + " rechecked."); repaint(); }); return; }
    if (a === "stop") { X.stop(); return; }
    if (a === "replay") { rsay("Replaying…"); X.replay(rid).then(function (r) { rsay(r ? "Replay: " + ({ same: "the same failure", gone: "it no longer fails", different: "it fails differently now" })[r.verdict] + "." : "Termux did not answer."); repaint(); }); return; }
    if (a === "min") {
      P.progress = { id: rid, runs: 0, best: 0, of: 0 }; repaint();
      X.minimize(rid, function (p) { P.progress = { id: rid, runs: p.runs, best: p.best, of: p.of }; var el = D.querySelector("#plab .lb-warn"); if (el) el.textContent = "Minimizing: " + p.runs + " runs, best " + p.best + " of " + p.of + " lines"; })
        .then(function (m) { P.progress = null; rsay(m ? "Smallest case: " + m.lines + " of " + m.of + " lines, " + m.runs + " runs" + (m.stopped ? " (stopped early)" : "") + "." : "Could not minimize."); repaint(); });
      return;
    }
    if (a === "explain") { rsay("Asking the main model…"); X.explain(rid).then(function (r) { if (!r.ok) rsay(r.why); repaint(); }); return; }
    if (a === "fix") {
      var b = X.get(rid); if (!b || !Rc()) return;
      L.fixFor = rid; L.page = "recipes"; L.tab = "words"; L.draft = null; L.log = [];
      if (W.goNav) W.goNav({ view: "tools", more: "recipes", openCmd: "" });
      setTimeout(function () { var w = $("lbwords"); if (w) w.value = "Fix this problem: " + b.title + ". Failure: " + b.sig + ". Commands: " + b.cmds.join(" ; ") + (b.hypothesis ? ". Likely cause: " + b.hypothesis.text : "") + (b.minimized ? "\nSmallest case:\n" + b.minimized.excerpt : ""); }, 60);
      return;
    }
    if (a === "export") { X.export(rid).then(function (r) { rsay(r.ok ? "Exported to " + r.path : r.why); }); return; }
    if (a === "del") { X.remove(rid).then(function () { repaint(); }); }
  }

  /* ---------------------------------------------------------------- wiring */
  function bind() {
    if (Rp() && typeof W.doctorRun === "function") Rp().use(W.doctorRun());
    if (L.page === "repro" && Rp() && !L.rp.checked) { L.rp.checked = true; Rp().needsRecheck().then(function (n) { if (n.list.length) { L.rp.recheck = n; repaint(); } }); }
  }
  D.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("#plab [data-lab],#plab [data-labtab],#plab [data-labopen],#plab [data-labdel],#plab [data-rp]"); if (!b) return;
    var a = function (n) { return b.getAttribute(n); };
    if (a("data-labtab")) { L.tab = a("data-labtab"); repaint(); return; }
    if (a("data-labopen")) { L.draft = Rc().get(a("data-labopen")); L.review = null; L.log = []; repaint(); return; }
    if (a("data-labdel")) { Rc().remove(a("data-labdel")); if (L.draft && L.draft.id === a("data-labdel")) L.draft = null; repaint(); return; }
    if (a("data-lab")) { actRecipe(a("data-lab"), b); return; }
    if (a("data-rp")) actRepro(a("data-rp"), a("data-id"));
  });
  /* the ticked commands, numbered in the order they run (oldest first: the list is newest first); the filter hides the rest */
  function order() {
    var on = [].slice.call(D.querySelectorAll("#plab [data-rph]")).filter(function (c) { return c.checked; }).reverse();
    D.querySelectorAll("#plab .rpn").forEach(function (n) { n.textContent = ""; });
    on.forEach(function (c, i) { c.parentNode.querySelector(".rpn").textContent = String(i + 1); });
  }
  D.addEventListener("change", function (ev) { if (ev.target.closest && ev.target.closest("#plab [data-rph]")) order(); });
  D.addEventListener("input", function (ev) {
    if (ev.target.id !== "rpfind") return;
    var q = ev.target.value.trim().toLowerCase();
    D.querySelectorAll("#plab .rpcmd").forEach(function (r) { r.hidden = !!q && r.querySelector("code").textContent.toLowerCase().indexOf(q) < 0; });
  });
  (function css() {
    var s = D.createElement("style");
    s.textContent = [
      ".plab textarea,.plab input:not([type=checkbox]){width:100%;box-sizing:border-box;margin:4px 0}.lbtabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.lbtabs button{padding:6px 12px;border-radius:999px;border:1px solid var(--pm-edge,rgba(255,255,255,.12));background:transparent;color:inherit}",
      ".lbtabs button.on{background:var(--accent,#a78bfa);color:#08060f;border-color:transparent}.lbhist{max-height:34vh;overflow:auto;display:flex;flex-direction:column;gap:2px;margin:6px 0}.lbchk{display:flex;gap:8px;align-items:flex-start;font-size:13px}",
      ".lbchk code,.lbline,.lbstep code{font:12px/1.4 ui-monospace,monospace;overflow-wrap:anywhere}.lbline{display:block;padding:4px 8px;margin:3px 0;border-radius:8px;background:var(--pm-tile,rgba(255,255,255,.045))}",
      ".lbhead{display:flex;justify-content:space-between;gap:8px;align-items:center}.lbhead input{flex:1;font-weight:700}.lbst{font-style:normal;font-size:11px;padding:3px 9px;border-radius:999px;border:1px solid currentColor;white-space:nowrap}",
      ".lbst.proven,.lbst.fixed{color:var(--pm-ok,#3ddc84)}.lbst.tested{color:var(--accent,#a78bfa)}.lbst.failing,.lbst.changed{color:var(--pm-er,#ff6b6b)}.lbst.draft{opacity:.7}",
      ".lbsub{margin:10px 0 2px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;opacity:.7}.lbstep{display:grid;grid-template-columns:22px 1fr;gap:8px;padding:6px 8px;margin:4px 0;border-radius:10px;background:var(--pm-tile,rgba(255,255,255,.045));border-left:3px solid transparent}",
      ".lbstep small{display:block;opacity:.72;font-size:11px;margin-top:2px}.lbstep.k-read{border-left-color:rgba(255,255,255,.18)}.lbstep.k-change{border-left-color:var(--accent,#a78bfa)}.lbstep.k-transient{border-left-color:var(--pm-warn,#ffb347)}",
      ".lbstep.k-unknown,.lbstep.irr{border-left-color:var(--pm-warn,#ffb347)}.lbstep.k-refused{border-left-color:var(--pm-er,#ff6b6b)}.lbn{font-weight:800;opacity:.6}.lbundo code{opacity:.85}.lbirr{color:var(--pm-warn,#ffb347)!important;opacity:1!important}",
      ".lbissues{margin:8px 0;padding:8px 10px;border-radius:10px;background:var(--pm-tile,rgba(255,255,255,.045))}.lbissues p{margin:3px 0;font-size:13px}.lb-refuse{color:var(--pm-er,#ff6b6b)}.lb-confirm,.lb-warn,.lb-draft{color:var(--pm-warn,#ffb347)}.lb-ok{color:var(--pm-ok,#3ddc84)}",
      ".lbbtns{flex-wrap:wrap;gap:6px}.lblog{font:11px/1.45 ui-monospace,monospace;white-space:pre-wrap;max-height:30vh;overflow:auto;opacity:.85;margin:6px 0 0}.lblog:empty{display:none}.lbrow{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--pm-edge,rgba(255,255,255,.08))}.lbrow small{display:block;opacity:.65;font-size:11px}",
      /* Repro Lab: its header, and the Console's commands as wrapped monospace rows that never overlap (a row keeps its own height
         in the scrolling list); room below the page for the orb and Aurora's button, so no field stays under them */
      ".lbhist>.lbchk{flex:none}.rplab{padding-bottom:calc(180px + env(safe-area-inset-bottom,0px))}",
      ".rphero{position:relative;display:flex;align-items:center;min-height:120px;padding:16px 118px 16px 16px;box-sizing:border-box;border:1px solid var(--line,rgba(255,255,255,.1));border-radius:18px;overflow:hidden;background:radial-gradient(ellipse at 84% 42%,rgba(130,70,230,.28),transparent 52%),radial-gradient(ellipse at 12% 92%,rgba(20,170,230,.18),transparent 46%),var(--plate,#1e212b)}",
      ".rpcopy{position:relative;z-index:1;min-width:0}.rpcopy small{color:var(--accent,#3b9eff);letter-spacing:.14em;text-transform:uppercase;font-size:10.5px;font-weight:700}.rpcopy h2{margin:4px 0 6px;color:var(--fg);font-size:24px;line-height:1.15}.rpcopy p{margin:0;color:var(--muted);font-size:12.5px;line-height:1.4}",
      ".rpart{position:absolute;right:8px;top:50%;width:104px;height:96px;transform:translateY(-50%);pointer-events:none}.rpart i{position:absolute;inset:14px 4px;border:1px solid rgba(80,190,255,.55);border-radius:50%;transform:rotate(-25deg) scaleY(.55)}.rpart i+i{inset:6px 26px;border-color:rgba(195,110,255,.6);transform:rotate(60deg) scaleY(.55)}",
      ".rpart b{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px 0 0 -21px;display:grid;place-items:center;border-radius:13px;background:linear-gradient(135deg,var(--accent,#3b9eff),#7560d8);color:#fff;font-size:21px;box-shadow:0 0 18px rgba(60,160,255,.35)}",
      ".rplab .rphist{max-height:40vh;padding:4px;gap:0;border:1px solid var(--line,rgba(255,255,255,.1));border-radius:12px;background:var(--field,rgba(0,0,0,.2));overscroll-behavior:contain}",
      ".rplab .rpcmd{align-items:flex-start;gap:10px;min-height:44px;padding:9px 8px;box-sizing:border-box;border-radius:9px}.rplab .rpcmd+.rpcmd{border-top:1px solid var(--line,rgba(255,255,255,.08))}.rplab .rpcmd[hidden]{display:none}.rplab .rpcmd input{margin-top:1px}",
      ".rplab .rpcmd code{flex:1;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 ui-monospace,monospace;color:var(--fg)}.rplab .rpcmd:has(input:checked){background:rgba(59,158,255,.12)}",
      ".rpn{flex:none;min-width:22px;font-style:normal;font-size:11px;font-weight:800;line-height:20px;text-align:center;border-radius:999px;background:var(--accent,#3b9eff);color:#fff}.rpn:empty{display:none}",
      ".rplab .lbline{white-space:pre-wrap}.rplab .lbbtns{display:flex}.rplab .lbbtns button{flex:1 1 104px}.rplab .ghost.danger{color:var(--pm-er,#ff6b6b);border-color:currentColor}"
    ].join("\n");
    (D.head || D.documentElement).appendChild(s);
  })();
  W.ParallelLab = { recipesHtml: recipesHtml, reproHtml: reproHtml, bind: bind, state: function () { return L; } };
})(typeof window !== "undefined" ? window : globalThis);
