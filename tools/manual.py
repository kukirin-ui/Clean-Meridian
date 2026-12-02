#!/usr/bin/env python3
"""Aurora's manual: docs/manual/*.md and docs/SUITE-INVENTORY.txt -> docs/manual/manual.json.

Every "## " section of a manual file is one card; every page of the inventory (what each screen shows and every control on
it) is one card. Core ships manual.json (build.gradle.kts, syncReleaseHistory) and puts the cards into its Mind on every
update (Refresh.java: kind ctx, owner aurora, trust SOURCE, ids meridian-man-*). Aurora asks Core's Mind for them.

  python3 tools/manual.py          write docs/manual/manual.json
  python3 tools/manual.py --check  exit 1 when manual.json is not what the sources give (tests/manualtest.js, CI)
"""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAN = os.path.join(ROOT, "docs", "manual")
OUT = os.path.join(MAN, "manual.json")
INV = os.path.join(ROOT, "docs", "SUITE-INVENTORY.txt")
FILES = ["suite", "core", "chat", "gaming", "parallel", "nullcloud", "troubleshooting"]
NAMES = {"suite": "Meridian Family", "core": "Meridian Core", "chat": "Meridian Chat", "gaming": "Meridian Gaming",
         "parallel": "Meridian Parallel", "nullcloud": "Meridian NullCloud", "troubleshooting": "Meridian troubleshooting"}
INV_APPS = {"www_gaming": "gaming", "www_parallel": "parallel", "www_nullcloud": "nullcloud", "www": "chat"}
MAX_BODY = 3000
PREFIX = "meridian-man-"


def slug(s):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")


def card_id(*parts):
    i = PREFIX + "-".join(slug(p) for p in parts if p)
    if len(i) <= 64:
        return i
    return i[:55].rstrip("-") + "-" + hashlib.sha256(i.encode()).hexdigest()[:8]


def clip(s, n=MAX_BODY):
    return s if len(s) <= n else s[: n - 1].rstrip() + "…"


def sections(name):
    text = open(os.path.join(MAN, name + ".md"), encoding="utf-8").read()
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    out, title, lines = [], None, []
    for line in text.split("\n") + ["## "]:
        if line.startswith("## "):
            if title:
                body = re.sub(r"\s+", " ", " ".join(lines)).strip()
                if body:
                    out.append((title, body))
            title, lines = line[3:].strip(), []
        elif title is not None and not line.startswith("# "):
            lines.append(line.strip())
    return out


def inventory():
    """{app: [(page, heads, controls, buttons)]} from the crawl of every screen"""
    apps, app, page = {}, None, None
    for line in open(INV, encoding="utf-8").read().split("\n"):
        if line.startswith("# "):
            app = INV_APPS.get(line[2:].strip())
            page = None
            continue
        if not app:
            continue
        m = re.match(r"^  (\w+):(\w+) \| H: ?(.*)$", line)
        if m:
            page = [m.group(1), m.group(2), m.group(3).strip(), "", ""]
            apps.setdefault(app, []).append(page)
            continue
        m = re.match(r"^\s+([CB]): ?(.*)$", line)
        if m and page:
            page[3 if m.group(1) == "C" else 4] = m.group(2).strip()
    return apps


def page_title(kind, name):
    return ("Tools › " if kind == "more" else "") + ("sheet " if kind == "sheet" else "") + name.capitalize()


def build():
    cards = []
    for f in FILES:
        for title, body in sections(f):
            cards.append({"id": card_id(f, title), "title": NAMES[f] + ": " + title, "body": clip(body),
                          "url": "meridian:manual/" + f + "#" + slug(title)})
    inv = inventory()
    for app in ["chat", "gaming", "parallel", "nullcloud"]:
        for kind, name, heads, ctl, btns in inv.get(app, []):
            where = page_title(kind, name)
            b = NAMES[app] + ", page " + where + "."
            if heads:
                b += " It shows: " + heads + "."
            if ctl:
                b += " Settings on it: " + ctl + "."
            if btns:
                b += " Buttons: " + btns + "."
            cards.append({"id": card_id(app, "page", kind, name), "title": NAMES[app] + " page: " + where, "body": clip(b),
                          "url": "meridian:page/" + app + "/" + kind + ":" + name})
    seen = set()
    for c in cards:
        if c["id"] in seen:
            raise SystemExit("manual: two cards with the id " + c["id"])
        seen.add(c["id"])
    return {"what": "Aurora's manual: written by tools/manual.py from docs/manual/*.md and docs/SUITE-INVENTORY.txt; do not edit",
            "cards": cards}


def main():
    doc = build()
    text = json.dumps(doc, ensure_ascii=False, indent=1) + "\n"
    if "--check" in sys.argv:
        cur = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else ""
        if cur != text:
            print("manual.json is out of date: run python3 tools/manual.py")
            sys.exit(1)
        print("manual ok (%d cards)" % len(doc["cards"]))
        return
    open(OUT, "w", encoding="utf-8").write(text)
    print("manual.json: %d cards" % len(doc["cards"]))


if __name__ == "__main__":
    main()
