/* meridian-labs-library.js 3.0.17: the Labs Library, sources with their provenance.
   Each entry says where it comes from (URL, maintainer, project, branch), its license as the project states it, how it
   fits this phone, the day the license was looked at, and, once fetched into the sandbox, the exact commit (integrity).
   A source whose license is unclear or decided package by package is kept in its own list: no license is not
   permission. Fetching clones into the Labs sandbox only ($HOME/.meridian/labs/<session>/library). */
(function (W) {
  "use strict";
  var D = W.document, KEY = "m-labs-lib";
  function E(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function q(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
  /* reuse: "ok" = the license allows reuse on its terms; "check" = per package, unclear or not stated: kept apart */
  var BASE = [
    { id: "aosp", name: "Android Open Source Project", url: "https://android.googlesource.com", who: "Google · AOSP", branch: "android-latest-release", lic: "Apache-2.0 (preferred; most projects). Exceptions per project, e.g. kernel patches GPL-2.0", seen: "2026-12-01", reuse: "ok", fits: "Android framework and HAL interfaces of this phone's Android version" },
    { id: "ack", name: "Android Common Kernel", url: "https://android.googlesource.com/kernel/common", who: "Google · AOSP kernel team", branch: "@ack", lic: "GPL-2.0-only WITH Linux-syscall-note", seen: "2026-12-01", reuse: "ok", git: true, fits: "@ackfit" },
    { id: "gki", name: "GKI release builds (tags and SHA-1)", url: "https://source.android.com/docs/core/architecture/kernel/gki-android16-6_12-release-builds", who: "Google · source.android.com", branch: "android16-6.12-*_rN tags", lic: "Kernel builds: GPL-2.0; the page publishes each tag's SHA-1", seen: "2026-12-01", reuse: "ok", fits: "Signed GKI boot images and the commit of each release, to check a kernel against" },
    { id: "stable", name: "Linux stable kernel", url: "https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git", who: "kernel.org · stable maintainers", branch: "@lts", lic: "GPL-2.0-only WITH Linux-syscall-note", seen: "", reuse: "ok", git: true, fits: "The upstream LTS line this phone's kernel is built on" },
    { id: "llama", name: "llama.cpp", url: "https://github.com/ggml-org/llama.cpp", who: "ggml-org", branch: "master", lic: "MIT", seen: "2026-12-01", reuse: "ok", git: true, fits: "The model server Parallel builds in Termux" },
    { id: "proot", name: "proot-distro", url: "https://github.com/termux/proot-distro", who: "Termux", branch: "master", lic: "GPL-3.0", seen: "2026-12-01", reuse: "ok", git: true, fits: "Linux distributions in Termux (Labs' Linux on this phone)" },
    { id: "tpkg", name: "termux-packages", url: "https://github.com/termux/termux-packages", who: "Termux", branch: "master", lic: "Per package: each build script and patch carries its package's license (LICENSE.md)", seen: "2026-12-01", reuse: "check", git: true, fits: "How every Termux package is built and patched" },
    { id: "samsung", name: "Samsung Open Source Release Center", url: "https://opensource.samsung.com", who: "Samsung", branch: "@model", lic: "Per release: kernel parts GPL-2.0; other parts as each release states", seen: "", reuse: "check", fits: "Kernel and platform source Samsung publishes for @modelname" }
  ];
  function load() { try { return JSON.parse(W.localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  var L = load(); L.own = L.own || []; L.got = L.got || {};
  function save() { try { W.localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) { } }
  function env() { try { return (W.MeridianLabs && W.MeridianLabs.target().env) || {}; } catch (e) { return {}; } }
  /* this phone's kernel 6.12.69-android16-6-… belongs to the common kernel branch android16-6.12 and the LTS line 6.12 */
  function ackOf(k) { var m = String(k || "").match(/^(\d+)\.(\d+)\.\d+-(android\d+)/); return m ? m[3] + "-" + m[1] + "." + m[2] : ""; }
  function ltsOf(k) { var m = String(k || "").match(/^(\d+)\.(\d+)\./); return m ? "linux-" + m[1] + "." + m[2] + ".y" : ""; }
  function fill(x) {
    var e = env(), k = e.kernel || "", o = {}; for (var p in x) o[p] = x[p];
    if (o.branch === "@ack") o.branch = ackOf(k) || "android-mainline";
    if (o.branch === "@lts") o.branch = ltsOf(k) || "master";
    if (o.branch === "@model") o.branch = e.model ? "search " + e.model : "your model";
    if (o.fits === "@ackfit") o.fits = ackOf(k) ? "Matches this phone: kernel " + k + " is on " + ackOf(k) : "Read the target first to see which branch matches this phone";
    o.fits = String(o.fits).replace("@modelname", e.model || "this phone");
    return o;
  }
  var busy = "", out = "";
  function row(x) {
    x = fill(x); var g = L.got[x.id];
    return '<div class="lbl-src ' + x.reuse + '"><div class="lbl-h"><b>' + E(x.name) + '</b><span class="lbl-tag">' + (x.reuse === "ok" ? "Reuse on its terms" : "Check before reuse") + '</span></div>'
      + '<dl class="lbx-facts"><dt>Source</dt><dd class="lbx-mono">' + E(x.url) + '</dd><dt>Maintainer</dt><dd>' + E(x.who) + '</dd><dt>Branch</dt><dd class="lbx-mono">' + E(x.branch) + '</dd>'
      + '<dt>License</dt><dd>' + E(x.lic) + '</dd><dt>Fits</dt><dd>' + E(x.fits) + '</dd><dt>Looked at</dt><dd>' + (x.seen ? E(x.seen) : '<i class="lbx-un">not checked in this build: read its LICENSE first</i>') + '</dd>'
      + '<dt>Integrity</dt><dd class="lbx-mono">' + (g ? E(g.commit + " · fetched " + new Date(g.at).toLocaleDateString()) : '<i class="lbx-un">not fetched</i>') + '</dd></dl>'
      + '<div class="lbx-row">' + (x.git ? '<button type="button" class="ghost" data-lbl="fetch" data-id="' + E(x.id) + '"' + (busy ? " disabled" : "") + '>Fetch into the sandbox</button>' : '') + '<button type="button" class="ghost" data-lbl="test" data-id="' + E(x.id) + '">Test this source</button>' + '<button type="button" class="ghost" data-lbl="open" data-url="' + E(x.url) + '">Open the page</button>'
      + (x.own ? '<button type="button" class="ghost" data-lbl="del" data-id="' + E(x.id) + '">Remove</button>' : '') + '</div></div>';
  }
  function html() {
    var all = BASE.concat(L.own), ok = all.filter(function (x) { return x.reuse === "ok"; }), ck = all.filter(function (x) { return x.reuse !== "ok"; });
    return '<div id="lbllib"><section class="pmcard"><b class="pmlbl">Approved for reuse (' + ok.length + ')</b><p class="pmfine">Official sources first. "Reuse on its terms" means the license allows it; copyleft licenses (GPL) still ask you to share your changes when you distribute.</p>' + ok.map(row).join("") + '</section>'
      + '<section class="pmcard lbl-apart"><b class="pmlbl">Kept apart: check before reuse (' + ck.length + ')</b><p class="pmfine">Licensed package by package, or not stated. Nothing here is copied into another project until its own license says it may be.</p>' + ck.map(row).join("") + '</section>'
      + (busy ? '<p class="lbx-busy">' + E(busy) + '</p>' : '') + (out ? '<pre class="lbx-out">' + E(out) + '</pre>' : '')
      + '<section class="pmcard"><b class="pmlbl">Add a source</b><label class="lbx-l">Name<input id="lblname" type="text"></label><label class="lbx-l">Git URL or page<input id="lblurl" type="url" spellcheck="false" placeholder="https://…"></label>'
      + '<label class="lbx-l">Maintainer<input id="lblwho" type="text"></label><label class="lbx-l">Branch or release<input id="lblbr" type="text" spellcheck="false"></label>'
      + '<label class="lbx-l">License<select id="lbllic"><option value="">Not stated / unknown</option><option>Apache-2.0</option><option>MIT</option><option>BSD-3-Clause</option><option>GPL-2.0-only</option><option>GPL-3.0</option><option>LGPL-2.1</option><option>Per package</option></select></label>'
      + '<button type="button" class="btn" data-lbl="add">Add</button><p class="pmfine">A source with no stated license or "Per package" goes to the kept-apart list.</p></section></div>';
  }
  function paint() { var el = D.getElementById("lbllib"); if (el) el.outerHTML = html(); }
  function fetch(id) {
    var x = fill(BASE.concat(L.own).filter(function (s) { return s.id === id; })[0] || {}); if (!x.url) return;
    var X = W.MeridianRepro; if (!X || !X.sh) { out = "Termux is not linked; nothing was fetched."; paint(); return; }
    var sid = (W.MeridianLabs && W.MeridianLabs.target().sandbox || "").split("/").pop(), dir = '"$HOME/.meridian/labs/' + sid + '/library/' + id + '"';
    var br = /^[\w.\/-]+$/.test(x.branch) ? x.branch : "";
    busy = "Fetching " + x.name + (br ? " (" + br + ")" : "") + " into the sandbox: a shallow copy, one commit…"; out = ""; paint();
    X.sh('command -v git >/dev/null || { echo "__NOGIT"; exit 0; }\nrm -rf -- ' + dir + '\nmkdir -p "$(dirname ' + dir + ')"\ntimeout 1800 git clone --depth 1 ' + (br ? '--branch ' + q(br) + ' ' : '') + q(x.url) + ' ' + dir + ' 2>&1 | tail -n 3\necho "C=$(git -C ' + dir + ' rev-parse HEAD 2>/dev/null)"\necho __OK').then(function (o) {
      busy = "";
      if (o && o.indexOf("__NOGIT") >= 0) out = "git is not installed in Termux: pkg install git";
      else { var m = o && o.match(/^C=([0-9a-f]{40})$/m); if (m) { L.got[id] = { commit: m[1], at: Date.now() }; save(); out = x.name + " fetched. Commit " + m[1] + "."; } else out = "The fetch did not finish:\n" + String(o || "Termux did not answer.").slice(-600); }
      paint();
    });
  }
  D.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-lbl]"); if (!b || !b.closest("#lbllib")) return;
    var a = b.getAttribute("data-lbl"), id = b.getAttribute("data-id");
    if (a === "fetch") fetch(id);
    else if (a === "test") { if (W.MeridianLabsEngine) W.MeridianLabsEngine.discover("lib:" + id); try { goNav({ view: "labs", more: "test", openCmd: "" }); } catch (e) { } }
    else if (a === "open") { try { if (W.MeridianPhone && MeridianPhone.open) MeridianPhone.open(b.getAttribute("data-url")); else W.open(b.getAttribute("data-url"), "_blank"); } catch (e) { } }
    else if (a === "del") { L.own = L.own.filter(function (x) { return x.id !== id; }); save(); paint(); }
    else if (a === "add") {
      var v = function (i) { var el = D.getElementById(i); return el ? el.value.trim() : ""; }, url = v("lblurl"), lic = v("lbllic");
      if (!v("lblname") || !/^https?:\/\/\S+$/.test(url)) { try { W.toast("A name and an https:// address, please."); } catch (e) { } return; }
      L.own.push({ id: "own" + Date.now().toString(36), own: true, name: v("lblname"), url: url, who: v("lblwho") || "not stated", branch: v("lblbr") || "default", lic: lic || "Not stated", seen: new Date().toISOString().slice(0, 10), reuse: lic && lic !== "Per package" ? "ok" : "check", git: /\.git$|github\.com|gitlab|googlesource|codeberg/.test(url), fits: "Added by you" });
      save(); paint();
    }
  });
  /* for the test engine: every source, filled for this phone, with what was fetched (commit, time) */
  function sources() { return BASE.concat(L.own).map(function (x) { var o = fill(x); o.got = L.got[x.id] || null; o.git = !!x.git; return o; }); }
  W.MeridianLabsLibrary = { html: html, sources: sources };
})(window);
