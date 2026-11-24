/* 3.0.00: Settings > Mind & Caretaker on Core's own page (window.MeridianData = HubData.java).
   Core's Mind: what the suite knows (cards, sources, outcomes) and the Trust Ledger's integrity.
   The Caretaker: the moment's focus and load, the learned rest window, the last upkeep, file upkeep waiting for your answer,
   the switch "may clean temporary files on its own", and the records it retired (restorable for 90 days). */
(function () {
  var D = document, W = window, timer = 0;
  var $ = function (id) { return D.getElementById(id); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function J(s) { try { return JSON.parse(String(s || "null")); } catch (e) { return null; } }
  function api() { return W.MeridianData && MeridianData.care && MeridianData.mind ? MeridianData : null; }
  var TASK = { rollup: "Folded old outcomes", optimize: "Compacted the index", merge: "Merged near-duplicates", retire: "Retired failing cards", episodes: "Retired old unfinished and failed work", learn: "Sent what was learned in use to the training data", immune: "Kept failing knowledge out of advice", deepcheck: "Checked the database and the Trust Ledger", vacuum: "Gave back space", purge: "Removed old retired records", cache: "Cleared Core's temporary files", sessions: "Cleared old Console sessions" };
  function ago(t) { var s = Math.max(0, (Date.now() - t) / 1000); return s < 90 ? "just now" : s < 5400 ? Math.round(s / 60) + " min ago" : s < 129600 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " days ago"; }

  function paint() {
    var A = api(), mind = $("mindline"), care = $("careline"), box = $("carebox"); if (!mind || !care || !box) return;
    if (!A) { mind.textContent = "Core's Mind is not in this build."; return; }
    var st = J(A.mind("stats", "{}")) || {}, tr = J(A.mind("trust", '{"limit":1}')) || {};
    var v = tr.verify || {};
    mind.textContent = st.ok ? ("One library: " + (st.fixes || 0) + " proven fixes, " + (st.lessons || 0) + " lessons, " + (st.learned || 0) + " learned cards, " + st.cards + " cards · " + st.docs + " sources (" + st.passages + " passages) · " + st.outcomes + " outcomes · ledger " + (v.checked || 0) + " records " + (v.ok ? "verified" : "FAILED its integrity check")) : "Core's Mind could not be read.";
    var c = J(A.care("state")) || {};
    if (!c.at) { care.textContent = "The Caretaker has not run yet. It runs by itself while the phone charges and rests, or now with Run now."; box.innerHTML = ""; setSwitch(false); return; }
    var r = c.rest || {};
    care.textContent = "Now: " + (c.focus || "?") + " · load " + Math.round((c.load || 0) * 100) + "%. Rest window: " + (r.day || "?") + " " + (r.from || "") + " for " + (r.hours || "?") + " h" + (r.sure ? "" : " (still learning your week: " + (r.learnedHours || 0) + " h seen)") + ".";
    var last = c.last || {}, h = "";
    var ran = (last.ran || []).map(function (x) { return '<li>' + esc(TASK[x.task] || x.task) + ': ' + esc(x.ok ? x.note : "failed: " + x.note) + ' <small>' + x.ms + ' ms</small></li>'; }).join("");
    var sk = (last.skipped || []).map(function (x) { return '<li>' + esc(TASK[x.task] || x.task) + ': waited, ' + esc(x.why) + '</li>'; }).join("");
    h += '<div class="kc"><small class="kt">Last upkeep · ' + esc(ago(last.at || c.at)) + (last.rest ? " · rest window" : last.manual ? " · run by you" : "") + '</small>' + (ran || sk ? '<ul>' + ran + sk + '</ul>' : '<span>Nothing needed doing.</span>') + '</div>';
    if ((c.pending || []).length) h += '<div class="kc"><small class="kt">Waiting for you</small><ul>' + c.pending.map(function (p) { return '<li>' + esc(p.what) + '</li>'; }).join("") + '</ul><div class="row kbtns"><button class="btn" type="button" data-care="once">Allow</button><button class="ghost" type="button" data-care="always">Always allow</button></div></div>';
    var ret = c.retired || [];
    if (ret.length) h += '<div class="kc"><small class="kt">Retired · restorable for 90 days</small>' + ret.slice(0, 10).map(function (x) { return '<div class="row kbtns"><span>' + esc(x.title || x.id) + ' <small>' + esc(x.reason) + '</small></span><button class="ghost" type="button" data-restore="' + esc(x.id) + '">Restore</button></div>'; }).join("") + '</div>';
    box.innerHTML = h;
    setSwitch(!!c.allowFiles);
  }
  /* the Constitution and Survival Mode */
  var STATE = { ONLINE: "Online: everything works.", DEGRADED: "Degraded: one service is isolated; the rest works.", STORAGE_CRITICAL: "Storage critical: only small writes; space-hungry upkeep waits.", RECOVERY: "Recovery: apps' writes wait while Core checks its knowledge." };
  function paintConst() {
    var A = api(), line = $("healthline"), box = $("constbox"); if (!A || !A.constitution || !line || !box) return;
    var h = J(A.health(false)) || {}, k = J(A.constitution()) || {};
    line.textContent = (STATE[h.state] || "Survival Mode unknown.") + ((h.reasons || []).length ? " " + h.reasons.join("; ") + "." : "") + (h.total ? " Free storage " + Math.round(h.free / 1073741824) + " of " + Math.round(h.total / 1073741824) + " GB." : "") + (h.checked ? " Deep check " + ago(h.checked) + "." : " No deep check yet.");
    var on = !!k.suspended, b = $("suspend"); if (b) { b.textContent = on ? "On" : "Off"; b.setAttribute("aria-pressed", on ? "true" : "false"); }
    box.innerHTML = '<div class="kc"><small class="kt">Constitution v' + esc(k.version || "?") + ' · SHA-256 ' + esc(String(k.hash || "not readable").slice(0, 16)) + '…</small>' + (k.rules || []).map(function (r) { return '<div><b>' + esc(r.id) + '</b> ' + esc(r.rule) + '<br><small>Enforced by: ' + esc((r.enforcedBy || []).join("; ")) + '</small></div>'; }).join("") + '</div>';
  }
  function setSwitch(on) { var b = $("careauto"); if (b) { b.textContent = on ? "On" : "Off"; b.setAttribute("aria-pressed", on ? "true" : "false"); } }
  function after() { clearInterval(timer); var n = 0; timer = setInterval(function () { paint(); if (++n > 35) clearInterval(timer); }, 2000); }

  D.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var A = api(); if (!A) return;
    if (t.closest("#carerun")) { A.care("run"); $("careline").textContent = "Running upkeep…"; after(); }
    else if (t.closest("#careauto")) { var on = $("careauto").getAttribute("aria-pressed") === "true"; A.care(on ? "off" : "always"); setTimeout(paint, 300); }
    else if (t.closest("[data-care]")) { A.care(t.closest("[data-care]").getAttribute("data-care")); after(); }
    else if (t.closest("[data-restore]")) { var r = J(A.mind("restore", JSON.stringify({ id: t.closest("[data-restore]").getAttribute("data-restore") }))); paint(); if (r && !r.ok && W.toast) toast(r.why || "Could not restore"); }
    else if (t.closest("#suspend")) { var sOn = $("suspend").getAttribute("aria-pressed") === "true"; A.suspend(!sOn); setTimeout(function () { paintConst(); paint(); }, 200); }
    else if (t.closest("#healthdeep")) { A.health(true); $("healthline").textContent = "Checking the knowledge database and the whole ledger…"; setTimeout(paintConst, 1500); setTimeout(paintConst, 6000); }
    else if (t.closest("#gear")) setTimeout(function () { paint(); paintConst(); }, 0);
  });
})();
