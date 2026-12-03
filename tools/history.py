#!/usr/bin/env python3
"""tools/history.py: Meridian's permanent feature history (Documentation > Release history), one entry per version.

The website's What's New page shows only the newest three published releases (tools/whatsnew.py). Everything else, and
those three too, lives here, so a release that drops off What's New is never lost. The history is kept in the repository
(docs/history/), version by version, and the website gets its own copy as a separate page that loads lazily.

    python3 tools/history.py collect --releases R.json --site-repo DIR     (maintenance) rebuild docs/history/releases.json
    python3 tools/history.py docs                                          docs/history/README.md and one .md per version
    python3 tools/history.py site OUTDIR [--releases R.json]               OUTDIR/history.html, OUTDIR/history/*.json
    python3 tools/history.py publish OUTDIR --repo R --branch B            write that copy to the site repository (changed files)

docs/history/releases.json is the record (committed, so the history does not depend on GitHub): per version its tag, date
and channel (stable, beta, or prepared when built but not published yet), the release notes' "What's new" lines (from
kukirin-ui/meridian-releases), the lines the website's What's New page showed for it (recovered from meridian-site's git
history), the highlights written for people (docs/highlights/<version>.md), the engineering notes (docs/<version>-*.md),
the commit subjects of versions that had no notes (from this repository's git history) and, when written, a long
description (docs/history/notes/<version>.md).

The website copy: history.html is a small page of its own (no WebGL, no images); it fetches history/index.json (the list)
only after it loads, and one version's history/<id>.json only when that version is opened. Nothing of it is in the home
page, What's New or Showcase. "site --releases" merges the live releases (GitHub's list) over the record, so a release
published after the last collect is in the history the moment the website is updated (tools/update-website.sh)."""
import argparse, glob, html, json, os, re, subprocess, sys
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HIST = os.path.join(ROOT, "docs", "history")
RECORD = os.path.join(HIST, "releases.json")
COMMIT = re.compile(r"^(feat|fix|perf|chore|test|tests|docs|refactor|build|ci|style|cleanup|polish)(\([^)]*\))?!?:\s*(.+)$", re.I)
DEV = {"chore", "test", "tests", "docs", "refactor", "build", "ci", "style", "cleanup"}


def vkey(v):
    """an order for versions: 3.0.1.4 follows 3.0.13 (3.0.13 is read as 3.0.1.3, 3.0.00 as 3.0.0.0); 2.6.10 follows 2.6.9"""
    p = [int(x) for x in re.findall(r"\d+", v)]
    if len(p) == 3 and p[0] == 3 and p[1] == 0 and len(re.split(r"\.", v)[2]) == 2:
        s = re.split(r"\.", v)[2]; p = [3, 0, int(s[0]), int(s[1])]
    while len(p) < 4: p.append(0)
    return tuple(p)


def sid(v): return "v" + re.sub(r"[^0-9A-Za-z]", "", v)


def ver_of_tag(t): return re.sub(r"-beta$", "", t[1:] if t.startswith("v") else t)


def notes_of(body):
    """[{"group", "text", "kind"}] from a release body's "## What's new" (kind: feat, fix, dev or "")"""
    m = re.search(r"(?ms)^## What's new\s*\n(.*?)(?=^## |\Z)", body or "")
    out, head = [], ""
    for line in (m.group(1) if m else "").splitlines():
        s = line.strip()
        if s.startswith("### "): head = s[4:].strip(); continue
        if s.startswith("- "):
            t = s[2:].strip(); c = COMMIT.match(t); kind = ""
            if c:
                k = c.group(1).lower(); kind = "dev" if k in DEV else ("fix" if k == "fix" else "feat")
                t = c.group(3).strip(); t = t[:1].upper() + t[1:]
            out.append({"group": head, "text": t, "kind": kind})
    return out


def strip_html(s):
    s = re.sub(r"<b>(.*?)</b>", r"**\1**", s, flags=re.S)
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def site_lines(sec):
    """the bullets (and plain paragraphs) a What's New section showed, without its date and download lines"""
    out = [strip_html(x) for x in re.findall(r"(?s)<li[^>]*>(.*?)</li>", sec)]
    if not out:
        out = [strip_html(x) for x in re.findall(r'(?s)<p(?![^>]*class="wn-(?:date|dl|k|g)")[^>]*>(.*?)</p>', sec)]
    return [x for x in out if x and not x.lower().startswith("download ")]


def git(*a):
    return subprocess.run(["git"] + list(a), cwd=ROOT, capture_output=True, text=True).stdout


# "Version x.y.z" commits whose name was changed before any release: never an entry of the history
WITHDRAWN = {"3.0.40": "renamed 3.0.31 before release (3 Dec 2026)"}


def version_commits():
    """{version: (hash, date, body)} for "Version x.y.z" commits (the newest per version), withdrawn names left out"""
    out = {}
    for line in git("log", "--format=%H%x09%ad%x09%s", "--date=short", "--grep=^Version [0-9]").splitlines():
        h, d, s = line.split("\t", 2)
        m = re.match(r"Version (\d+(?:\.\d+)+)", s)
        if m and m.group(1) not in out and m.group(1) not in WITHDRAWN:
            out[m.group(1)] = (h, d, git("log", "-1", "--format=%b", h).strip())
    return out


def commits_between(a, b):
    """subjects of the commits after a and up to b (merges and version commits left out)"""
    rng = (a + ".." + b) if a else b
    return [s for s in git("log", "--no-merges", "--reverse", "--format=%s", rng).splitlines() if s and not re.match(r"Version \d", s)]


def collect(args):
    rels = json.load(open(args.releases, encoding="utf-8"))
    rec = {}
    def entry(v):
        return rec.setdefault(v, {"version": v, "id": sid(v), "tag": "", "date": "", "channel": "", "notes": [], "site": [], "site_date": "",
                                  "highlights": [], "engineering": [], "commits": [], "doc": ""})
    for r in rels:
        t = r.get("tag_name", "")
        if not t.startswith("v") or r.get("draft"): continue
        e = entry(ver_of_tag(t))
        e.update(tag=t, date=(r.get("published_at") or "")[:10], channel="beta" if t.endswith("-beta") or r.get("prerelease") else "stable", notes=notes_of(r.get("body")))
    # the website's What's New sections, as they last stood (meridian-site's git history, newest first)
    if args.site_repo:
        log = subprocess.run(["git", "log", "--format=%H %ad", "--date=short", "--", "whatsnew.html"], cwd=args.site_repo, capture_output=True, text=True).stdout.split("\n")
        seen = set()
        for line in filter(None, log):
            h, d = line.split()
            page = subprocess.run(["git", "show", h + ":whatsnew.html"], cwd=args.site_repo, capture_output=True, text=True).stdout
            for m in re.finditer(r'(?s)<section class="doc[^"]*" id="(v[^"]+)">(.*?)</section>', page):
                n = re.search(r'<span class="n">([^<]+)</span>', m.group(2))
                if not n: continue
                for v in [x.strip() for x in re.split(r"\s*(?:,|and|to)\s*", n.group(1)) if re.match(r"^\d+(\.\d+)+$", x.strip())]:
                    if v in seen: continue
                    seen.add(v); e = entry(v); e["site"] = site_lines(m.group(2)); e["site_date"] = d
    vc = version_commits()
    for v, (h, d, body) in vc.items():
        e = entry(v)
        if not e["date"]: e["date"] = d
        if not e["channel"]: e["channel"] = "internal"
        if not e["notes"] and body:
            e["notes"] = [{"group": "", "text": l[2:].strip(), "kind": ""} for l in body.splitlines() if l.startswith("- ")]
    for f in sorted(glob.glob(os.path.join(ROOT, "docs", "highlights", "*.md"))):
        v = os.path.basename(f)[:-3]; e = entry(v)
        e["highlights"] = [l[2:].strip() for l in open(f, encoding="utf-8") if l.startswith("- ")]
        if not e["date"] and v in vc: e["date"] = vc[v][1]
    for f in sorted(glob.glob(os.path.join(ROOT, "docs", "[0-9]*.md"))):
        m = re.match(r"(\d+\.\d+\.\d+)-", os.path.basename(f))
        if m:
            e = entry(m.group(1)); e["engineering"].append("docs/" + os.path.basename(f))
            if not e["date"]: e["date"] = git("log", "--diff-filter=A", "--format=%ad", "--date=short", "--", "docs/" + os.path.basename(f)).strip().split("\n")[-1]
            if not e["channel"]: e["channel"] = "internal"
    # before the first release: the first days of the repository (13 November 2026 to 2.5.1)
    first = min((x for x in rec.values() if x["tag"]), key=lambda x: vkey(x["version"]))
    first_commit = git("rev-list", "--max-parents=0", "HEAD").split()[0]
    upto = git("rev-list", "-1", "--before=" + first["date"] + "T23:59:59", "HEAD").strip()
    # versions with nothing written for people: their commits (between this Version commit and the one before it; the first
    # one starts where the first release's day ended)
    order = sorted(vc, key=vkey)
    for i, v in enumerate(order):
        e = rec[v]
        if not e["notes"] and not e["site"] and not e["highlights"]:
            e["commits"] = commits_between(vc[order[i - 1]][0] if i else upto, vc[v][0])[-40:]
    pre = entry("2.5.0")
    pre.update(channel="internal", date=git("log", "-1", "--format=%ad", "--date=short", first_commit).strip(), title="Before the first release",
               commits=[git("log", "-1", "--format=%s", first_commit).strip()] + commits_between(first_commit, upto)[:120])
    for f in glob.glob(os.path.join(HIST, "notes", "*.md")):
        v = os.path.basename(f)[:-3]; entry(v)["doc"] = "docs/history/notes/" + os.path.basename(f)
    cur = re.search(r"^versionName=(.+)$", open(os.path.join(ROOT, "version.properties")).read(), re.M).group(1).strip()
    if cur in rec and not rec[cur]["tag"]: rec[cur]["channel"] = "prepared"
    out = sorted(rec.values(), key=lambda x: vkey(x["version"]), reverse=True)
    json.dump(out, open(RECORD, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("history: %d versions in %s" % (len(out), os.path.relpath(RECORD, ROOT)))


def load(live=None):
    rec = json.load(open(RECORD, encoding="utf-8"))
    if live:
        by = {e["version"]: e for e in rec}
        for r in json.load(open(live, encoding="utf-8")):
            t = r.get("tag_name", "")
            if not t.startswith("v") or r.get("draft"): continue
            v = ver_of_tag(t); e = by.get(v)
            if e is None:
                e = {"version": v, "id": sid(v), "tag": "", "date": "", "channel": "", "notes": [], "site": [], "site_date": "", "highlights": [], "engineering": [], "commits": [], "doc": ""}
                rec.append(e); by[v] = e
                hf = os.path.join(ROOT, "docs", "highlights", v + ".md")
                if os.path.isfile(hf): e["highlights"] = [l[2:].strip() for l in open(hf, encoding="utf-8") if l.startswith("- ")]
            e.update(tag=t, date=(r.get("published_at") or e["date"])[:10], channel="beta" if t.endswith("-beta") or r.get("prerelease") else "stable")
            if r.get("body") and not e["notes"]: e["notes"] = notes_of(r["body"])
        rec.sort(key=lambda x: vkey(x["version"]), reverse=True)
    return rec


def when(d):
    try: return datetime.strptime(d[:10], "%Y-%m-%d").strftime("%-d %B %Y")
    except ValueError: return ""


LABEL = {"stable": "Release", "beta": "Beta", "internal": "Not released (internal build)", "prepared": "Prepared, not published yet"}


def line_of(v):
    p = vkey(v)
    return "%d.%d" % (p[0], p[1]) if p[:2] != (2, 5) or v != "2.5.0" else "2.5"


def md(e):
    v = e["version"]; t = e.get("title") or "Meridian Family " + v
    o = ["# %s" % (t if e.get("title") else "Meridian Family " + v), ""]
    meta = [LABEL.get(e["channel"], e["channel"] or "Version")]
    if e["date"]: meta.append(when(e["date"]))
    if e["tag"]: meta.append("[%s on GitHub](https://github.com/kukirin-ui/meridian-releases/releases/tag/%s)" % (e["tag"], e["tag"]))
    o += [" · ".join(meta), ""]
    if e["highlights"]:
        o += ["## Highlights", ""] + ["- " + x for x in e["highlights"]] + [""]
    if e["site"]:
        o += ["## What's New (as the website showed it)", ""] + ["- " + x for x in e["site"]] + [""]
    people = [n for n in e["notes"] if n["kind"] != "dev"]; dev = [n for n in e["notes"] if n["kind"] == "dev"]
    if people:
        o += ["## Release notes", ""]; g = None
        for n in people:
            if n["group"] != g:
                g = n["group"]
                if g: o += ["", "### " + g, ""]
            o.append("- " + ("Fix: " if n["kind"] == "fix" else "") + n["text"])
        o.append("")
    if dev:
        o += ["## For developers", ""] + ["- " + n["text"] for n in dev] + [""]
    if e["commits"]:
        o += ["## Changes (from the commit history)", ""] + ["- " + c for c in e["commits"]] + [""]
    if not (e["highlights"] or e["site"] or e["notes"] or e["commits"]):
        o += ["No notes were written for this release; it is the state of the apps on that day.", ""]
    if e["engineering"]:
        o += ["## Engineering notes", ""] + ["- [%s](../../%s)" % (os.path.basename(p), p) for p in e["engineering"]] + [""]
    if e["doc"]:
        o += ["## In depth", "", "[%s](notes/%s)" % (os.path.basename(e["doc"]), os.path.basename(e["doc"])), ""]
    return "\n".join(o).rstrip() + "\n"


def docs(args):
    rec = load()
    for f in glob.glob(os.path.join(HIST, "v*.md")): os.remove(f)
    lines = {}
    for e in rec:
        open(os.path.join(HIST, e["id"] + ".md"), "w", encoding="utf-8").write(md(e))
        lines.setdefault(line_of(e["version"]), []).append(e)
    o = ["# Meridian Family: release history", "",
         "Every version of the five apps, newest first, with what it brought. The website's What's New page shows only the newest",
         "three published releases; this history keeps all of them, including the ones that dropped off What's New. Generated by",
         "`python3 tools/history.py docs` from [releases.json](releases.json); the long descriptions are in [notes/](notes/).", ""]
    o += ["Lines: " + " · ".join("[%s](#line-%s)" % (l, l.replace(".", "-")) for l in lines), ""]
    for l, es in lines.items():
        o += ['<a id="line-%s"></a>' % l.replace(".", "-"), "## %s" % l, "", "| Version | Date | Kind | Highlights |", "|---|---|---|---|"]
        for e in es:
            first = (e["highlights"] or e["site"] or [n["text"] for n in e["notes"] if n["kind"] != "dev"] or e["commits"] or [""])[0]
            first = re.sub(r"\*\*(.+?)\*\*.*", r"\1", first) if first.startswith("**") else first
            if len(first) > 110: first = first[:107].rsplit(" ", 1)[0] + "…"
            o.append("| [%s](%s.md) | %s | %s | %s |" % (e.get("title") or e["version"], e["id"], when(e["date"]), LABEL.get(e["channel"], ""), first.replace("|", "/")))
        o.append("")
    open(os.path.join(HIST, "README.md"), "w", encoding="utf-8").write("\n".join(o))
    print("history: docs/history/README.md and %d versions" % len(rec))


def esc(s): return html.escape(s, quote=True)


def inline(s): return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", esc(s))


def frag(e):
    """one version's history as an HTML fragment (the site's history/<id>.json)"""
    h = []
    def ul(items): return '<ul class="dots">' + "".join("<li><span>%s</span></li>" % inline(x) for x in items) + "</ul>"
    if e["highlights"]: h += ["<h3>Highlights</h3>", ul(e["highlights"])]
    if e["site"]: h += ["<h3>What's New, as it was</h3>", ul(e["site"])]
    people = [("Fix: " if n["kind"] == "fix" else "") + n["text"] for n in e["notes"] if n["kind"] != "dev"]
    if people: h += ["<h3>Release notes</h3>", ul(people)]
    if e["commits"]: h += ["<h3>Changes</h3>", ul(e["commits"])]
    if e["engineering"] or e["doc"]:
        links = [p for p in e["engineering"]] + ([e["doc"]] if e["doc"] else [])
        h += ["<h3>In depth</h3>", '<ul class="dots">' + "".join('<li><span><a href="https://github.com/kukirin-ui/Clean-Meridian/blob/main/%s" rel="noopener">%s</a></span></li>' % (esc(p), esc(os.path.basename(p))) for p in links) + "</ul>"]
    if not h: h.append("<p>No notes were written for this release; it is the state of the apps on that day.</p>")
    if e["tag"]: h.append('<p class="dl"><a href="https://github.com/kukirin-ui/meridian-releases/releases/tag/%s" rel="noopener">%s on GitHub</a></p>' % (esc(e["tag"]), esc(e["tag"])))
    return "\n".join(h)


PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Meridian Docs: release history</title>
<meta name="description" content="Every Meridian Family release, newest first: what each version brought. The full history behind What's New.">
<style>
:root{--void:#05030c;--ink:#eef3ff;--mute:#9aa6c8;--cyan:#48d8ff;--violet:#b45cff;--glass:rgba(12,10,30,.72);--line:rgba(160,190,255,.16);--display:"Rajdhani","Arial Narrow",system-ui,sans-serif;--body:"Manrope",system-ui,-apple-system,"Segoe UI",sans-serif;color-scheme:dark}
*{box-sizing:border-box}html{background:var(--void)}body{margin:0;background:radial-gradient(1200px 600px at 70% -10%,rgba(180,92,255,.14),transparent),var(--void);color:var(--ink);font:400 16px/1.6 var(--body)}
a{color:var(--cyan)}:focus-visible{outline:2px solid var(--cyan);outline-offset:3px;border-radius:8px}
.bar{display:flex;align-items:center;gap:12px;padding:12px 16px;max-width:1080px;margin:0 auto}.brand{color:var(--ink);text-decoration:none;font:700 15px/1 var(--display);letter-spacing:.32em}
.bar nav{margin-left:auto;display:flex;gap:16px;flex-wrap:wrap}.bar nav a{font:600 12px/1 var(--display);letter-spacing:.2em;text-transform:uppercase;color:var(--ink);text-decoration:none;opacity:.85;padding:8px 2px}.bar nav a[aria-current="page"]{color:var(--cyan);opacity:1}
main{max-width:860px;margin:0 auto;padding:24px 16px 60px}h1,h2,h3{font-family:var(--display);letter-spacing:.02em;line-height:1.1}h1{font-size:clamp(32px,6vw,56px);margin:8px 0}
.eyebrow{font:600 13px/1 var(--display);letter-spacing:.34em;text-transform:uppercase;color:var(--cyan)}.lead{color:#cfd7f3;max-width:62ch}
.lines{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0}.lines a{padding:6px 12px;border:1px solid var(--line);border-radius:999px;text-decoration:none;font:600 13px/1 var(--display);letter-spacing:.14em}
h2.line{margin:28px 0 10px;font-size:28px}details.v{margin:8px 0;border:1px solid var(--line);border-radius:16px;background:var(--glass)}details.v>summary{cursor:pointer;padding:12px 16px;list-style:none;display:flex;gap:12px;align-items:baseline;flex-wrap:wrap}
details.v>summary::-webkit-details-marker{display:none}.n{font:700 18px/1 var(--display);color:var(--violet);min-width:5.5em}.d{color:var(--mute);font-size:14px}.k{font:600 11px/1 var(--display);letter-spacing:.14em;text-transform:uppercase;color:var(--mute);border:1px solid var(--line);border-radius:999px;padding:3px 8px}
.s{flex-basis:100%;color:#cfd7f3;font-size:15px}.body{padding:0 16px 14px}.body h3{font-size:15px;letter-spacing:.1em;text-transform:uppercase;color:var(--mute);margin:14px 0 4px}
ul.dots{margin:4px 0 8px;padding-left:18px}ul.dots li{margin:4px 0;color:#cfd7f3}.dl{margin:10px 0 0}.wait{color:var(--mute)}
</style>
</head>
<body>
<header class="bar"><a class="brand" href="index.html">MERIDIAN</a><nav aria-label="Pages"><a href="index.html">Home</a><a href="explore.html">Explore</a><a href="showcase.html">Showcase</a><a href="docs.html" aria-current="page">Docs</a><a href="about.html">About</a><a href="whatsnew.html">New</a></nav></header>
<main>
<p class="eyebrow">Documentation</p>
<h1>Release history</h1>
<p class="lead">Every version of Meridian Family, newest first. What's New shows the newest three releases; everything is kept here, including what dropped off it. Open a version to load its details.</p>
<nav class="lines" id="lines" aria-label="Release lines"></nav>
<div id="hist"><p class="wait">Loading the list…</p><noscript><p>The history needs JavaScript to load. It is also in the repository: <a href="https://github.com/kukirin-ui/Clean-Meridian/tree/main/docs/history">docs/history</a>.</p></noscript></div>
</main>
<script>
(function(){
  var box=document.getElementById("hist"),lines=document.getElementById("lines"),K={stable:"Release",beta:"Beta",internal:"Internal build",prepared:"Prepared"};
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function open(d){if(d.dataset.done)return;d.dataset.done="1";var b=d.querySelector(".body");b.textContent="Loading…";
    fetch("history/"+d.id+".json").then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(j){b.innerHTML=j.html;},function(e){b.textContent="Could not load this version ("+e.message+"). Try again.";delete d.dataset.done;});}
  function show(){if(location.hash){var d=document.getElementById(location.hash.slice(1));if(d&&d.tagName==="DETAILS"){d.open=true;open(d);d.scrollIntoView();}}}
  fetch("history/index.json").then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(ix){
    box.textContent="";var last="";
    ix.versions.forEach(function(v){
      if(v.line!==last){last=v.line;var h=el("h2","line","Meridian "+v.line);h.id="line-"+v.line.replace(/\\./g,"-");box.appendChild(h);var a=el("a","",v.line);a.href="#"+h.id;lines.appendChild(a);}
      var d=el("details","v");d.id=v.id;var s=el("summary");s.appendChild(el("span","n",v.title||v.version));if(v.date)s.appendChild(el("span","d",v.date));s.appendChild(el("span","k",K[v.channel]||v.channel));if(v.lead)s.appendChild(el("span","s",v.lead));
      d.appendChild(s);d.appendChild(el("div","body"));d.addEventListener("toggle",function(){if(d.open)open(d);});box.appendChild(d);});
    show();},function(e){box.textContent="The list did not load ("+e.message+"). Reload the page to try again.";});
  window.addEventListener("hashchange",show);
})();
</script>
</body>
</html>
"""


def site(args):
    rec = [e for e in load(args.releases) if e["channel"] in ("stable", "beta", "internal")]   # never a prepared, unpublished version
    out = args.outdir; os.makedirs(os.path.join(out, "history"), exist_ok=True)
    ix = []
    for e in rec:
        first = (e["highlights"] or e["site"] or [n["text"] for n in e["notes"] if n["kind"] != "dev"] or e["commits"] or [""])[0]
        lead = re.sub(r"\*\*(.+?)\*\*.*", r"\1", first) if first.startswith("**") else re.sub(r"\*\*", "", first)
        if len(lead) > 140: lead = lead[:137].rsplit(" ", 1)[0] + "…"
        ix.append({"id": e["id"], "version": e["version"], "title": e.get("title", ""), "line": line_of(e["version"]), "date": when(e["date"]), "channel": e["channel"], "lead": lead})
        json.dump({"version": e["version"], "html": frag(e)}, open(os.path.join(out, "history", e["id"] + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    json.dump({"schema": "meridian.history.v1", "versions": ix}, open(os.path.join(out, "history", "index.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    open(os.path.join(out, "history.html"), "w", encoding="utf-8").write(PAGE)
    print("history: %s/history.html and %d versions" % (out, len(ix)))


def blob_id(data):
    import hashlib
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def publish(args):
    """write the site copy to SITE_REPO on BRANCH through GitHub's contents API: only files whose blob differs or that are
    missing; stops at the first refusal (exit 1), so What's New is not updated over a history that did not go up"""
    import base64, tempfile
    def gh(*a, inp=None):
        r = subprocess.run(["gh", "api"] + list(a), input=inp, capture_output=True, text=True)
        if r.returncode != 0: raise SystemExit("history: gh api %s failed: %s" % (a[0] if a else "", (r.stderr or r.stdout).strip()[:300]))
        return json.loads(r.stdout or "null")
    tree = gh("repos/%s/git/trees/%s?recursive=1" % (args.repo, args.branch))
    have = {t["path"]: t["sha"] for t in tree.get("tree", []) if t.get("type") == "blob"}
    files = ["history.html"] + sorted("history/" + f for f in os.listdir(os.path.join(args.outdir, "history")))
    # the index last: a version's file is up before the list names it
    files = [f for f in files if f != "history/index.json"] + ["history/index.json"]
    n = 0
    for rel in files:
        data = open(os.path.join(args.outdir, rel), "rb").read()
        if have.get(rel) == blob_id(data): continue
        body = {"message": args.message, "content": base64.b64encode(data).decode("ascii"), "branch": args.branch}
        if rel in have: body["sha"] = have[rel]
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f: json.dump(body, f); tmp = f.name
        try: gh("-X", "PUT", "repos/%s/contents/%s" % (args.repo, rel), "--input", tmp)
        finally: os.remove(tmp)
        n += 1
    print("history: %d file(s) written to %s@%s, %d already there" % (n, args.repo, args.branch, len(files) - n))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0]); sp = ap.add_subparsers(dest="cmd", required=True)
    c = sp.add_parser("collect"); c.add_argument("--releases", required=True); c.add_argument("--site-repo", default="")
    sp.add_parser("docs")
    s = sp.add_parser("site"); s.add_argument("outdir"); s.add_argument("--releases", default="")
    pb = sp.add_parser("publish"); pb.add_argument("outdir"); pb.add_argument("--repo", required=True); pb.add_argument("--branch", default="main"); pb.add_argument("--message", default="Release history")
    a = ap.parse_args()
    {"collect": collect, "docs": docs, "site": site, "publish": publish}[a.cmd](a)
