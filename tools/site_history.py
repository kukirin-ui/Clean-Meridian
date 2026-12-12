#!/usr/bin/env python3
"""tools/site_history.py: the website's Release history (history/index.json and one history/<id>.json per version).

What the public sees is what each published release says is new, and nothing else: no bug fixes, no build notes, no
commit subjects, no internal names. The source is each release's own "## What's new" section on GitHub (written from
docs/highlights/<version>.md by tools/release.sh). A release with no What's new (a bug-fix build) is not listed; a
version that was never published is not listed.

    python3 tools/site_history.py RELEASES.json OUTDIR      RELEASES.json is GitHub's release list (gh api .../releases)

OUTDIR/history/ gets index.json and the versions' files; files of versions no longer listed are removed from OUTDIR/history
(tools/update-website.sh then publishes OUTDIR with tools/history.py publish)."""
import html, json, os, re, sys
from datetime import datetime


def ver(tag): return re.sub(r"-beta$", "", tag[1:] if tag.startswith("v") else tag)


def sid(version): return "v" + re.sub(r"[^0-9A-Za-z]", "", version)


def bullets(body):
    m = re.search(r"(?ms)^## What's new[^\n]*\n(.*?)(?=^## |\Z)", (body or "").replace("\r", ""))
    return [l.strip()[2:].strip() for l in (m.group(1) if m else "").splitlines() if l.strip().startswith("- ")]


def inline(t): return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", html.escape(t))


def main(src, out):
    rels = [r for r in json.load(open(src, encoding="utf-8")) if r.get("tag_name", "").startswith("v") and not r.get("draft")]
    rels.sort(key=lambda r: r.get("published_at") or "", reverse=True)
    hist = os.path.join(out, "history"); os.makedirs(hist, exist_ok=True)
    index, keep = [], {"index.json"}
    for r in rels:
        items = bullets(r.get("body"))
        if not items: continue
        v = ver(r["tag_name"]); i = sid(v)
        try: when = datetime.strptime((r.get("published_at") or "")[:10], "%Y-%m-%d").strftime("%-d %B %Y")
        except ValueError: when = ""
        lead = re.match(r"\*\*(.+?)\*\*", items[0]); lead = (lead.group(1) if lead else items[0]).rstrip(".,:;")
        index.append({"id": i, "version": v, "title": "", "line": ".".join(v.split(".")[:2]), "date": when,
                      "channel": "beta" if r.get("prerelease") or r["tag_name"].endswith("-beta") else "stable", "lead": lead})
        page = ("<h3>What's new</h3>\n<ul class=\"dots\">" + "".join("<li><span>" + inline(t) + "</span></li>" for t in items) + "</ul>\n"
                + '<p class="dl"><a href="https://github.com/kukirin-ui/meridian-releases/releases/tag/' + html.escape(r["tag_name"]) + '" rel="noopener">'
                + html.escape(r["tag_name"]) + " on GitHub</a></p>")
        json.dump({"version": v, "html": page}, open(os.path.join(hist, i + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        keep.add(i + ".json")
    json.dump({"schema": "meridian.history.v1", "versions": index}, open(os.path.join(hist, "index.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    gone = [f for f in os.listdir(hist) if f.endswith(".json") and f not in keep]
    for f in gone: os.remove(os.path.join(hist, f))
    print("site history: %d versions, %d old files removed" % (len(index), len(gone)))


if __name__ == "__main__":
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
