#!/usr/bin/env python3
"""impact.py - before a change goes in: what it reaches across the five apps, and which tests prove it (3.0.00).

Reads the repository's own maps, nothing invented:
  shared/web/shared.json        which app ships which shared file
  apps/<app>/web/index.html     /*#include x#*/ and <script src> (what a page loads)
  docs/ports.json               every port, its owner and its type (a changed port reaches every app that uses it)
  tests/*                       a test covers a file it names (path, file name or its global, e.g. MeridianDeck)
and says, for the files changed (git diff against a base, or the paths given):
  the apps it reaches, the ports it changes, the tests that cover it, and anything with no test at all.

  python3 tools/impact.py                       changes since origin/300-foundation (and uncommitted ones)
  python3 tools/impact.py --base HEAD~3         changes since another commit
  python3 tools/impact.py shared/web/meridian-bus.js apps/core/...   these paths
  python3 tools/impact.py --run                 also run the covering tests, one at a time, and say which failed
  python3 tools/impact.py --json                the same as JSON (CI, other tools)
Standard library only.
"""
import argparse, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS = ["chat", "gaming", "parallel", "nullcloud", "core"]
CORE_SRC = "apps/core/android/"


def sh(*a):
    r = subprocess.run(list(a), cwd=ROOT, capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ""


def changed(base):
    files = set(l for l in sh("git", "diff", "--name-only", base + "...HEAD").splitlines() if l)
    files |= set(l for l in sh("git", "diff", "--name-only", "HEAD").splitlines() if l)
    return sorted(files)


def loads():
    """app -> the shared files its page loads or inlines"""
    shared = json.load(open(os.path.join(ROOT, "shared/web/shared.json")))
    out = {a: set() for a in APPS}
    for f, apps in shared.items():
        for a in apps:
            out[a].add(f)
    for a in APPS:
        p = os.path.join(ROOT, "apps", a, "web", "index.html")
        if os.path.exists(p):
            t = open(p, encoding="utf-8", errors="replace").read()
            out[a] |= set(re.findall(r"/\*#include ([\w./-]+)#\*/", t)) | set(re.findall(r'<script src="([\w./-]+)"', t))
    return out


def globals_of(path):
    """the window globals a shared file defines (MeridianDeck, MeridianBus ...): tests name those"""
    try:
        t = open(os.path.join(ROOT, path), encoding="utf-8", errors="replace").read()
    except OSError:
        return set()
    return set(re.findall(r"\bW(?:indow)?\.(Meridian\w+)\s*=", t))


def ports_changed(base):
    """ports whose declaration differs from the base"""
    now = json.load(open(os.path.join(ROOT, "docs/ports.json"))).get("ports", {})
    try:
        old = json.loads(sh("git", "show", base + ":docs/ports.json") or "{}").get("ports", {})
    except ValueError:
        old = {}
    return {n: p for n, p in now.items() if old.get(n) != p} | {n: {"removed": True} for n in old if n not in now}


def port_reach(name, p):
    """the apps a port reaches: its owner, the app it is for ({app} or cmd.<app>), and every app for an event log"""
    if p.get("removed"):
        return set(APPS)
    owner = p.get("owner", "")
    reach = {owner} if owner in APPS else set()
    if "{app}" in name or p.get("type") == "evr":
        reach |= set(APPS)
    m = re.match(r"cmd\.(\w+)", name)
    if m and m.group(1) in APPS:
        reach.add(m.group(1))
    return reach


def helper_files(text):
    """files other tests load (require("./chrome"), the bridges stand-in): helpers, not tests"""
    h = set()
    for t in text.values():
        for m in re.findall(r"""(?:require\(|path\.join\(__dirname,\s*)["']\.?/?([\w.-]+?)(?:\.js)?["']""", t):
            h.add(m if m.endswith((".js", ".py")) else m + ".js")
    return h


def tests_for(files):
    tests = sorted(f for f in os.listdir(os.path.join(ROOT, "tests")) if re.search(r"\.(js|py|sh)$", f))
    text = {}
    for t in tests:
        try:
            text[t] = open(os.path.join(ROOT, "tests", t), encoding="utf-8", errors="replace").read()
        except OSError:
            text[t] = ""
    helpers = helper_files(text)
    tests = [t for t in tests if t not in helpers]
    cover = {}
    for f in files:
        name = os.path.basename(f)
        keys = {f, name} | globals_of(f)
        stem = re.sub(r"\.\w+$", "", name)
        if len(stem) > 5:
            keys.add(stem)
        cover[f] = sorted(t for t in tests if any(k and k in text[t] for k in keys))
    return cover


def analyse(files, base):
    L = loads()
    apps, why = set(), {}
    for f in files:
        reach = set()
        if f.startswith("shared/web/"):
            item = f[len("shared/web/"):]
            reach = {a for a in APPS if item in L[a] or any(item.startswith(x) for x in L[a] if x.endswith("/"))}
        elif f.startswith("shared/java/"):
            reach = {"chat", "gaming", "parallel", "nullcloud"}
        elif f.startswith(CORE_SRC) or f.startswith("apps/core/"):
            reach = {"core"}
        else:
            m = re.match(r"apps/(\w+)/", f)
            if m and m.group(1) in APPS:
                reach = {m.group(1)}
            elif f.startswith("knowledge/pack/"):
                reach = {a for a in APPS if "meridian-knowledge.js" in L[a]}
            elif f == "docs/ports.json":
                reach = set(APPS)
        apps |= reach
        why[f] = sorted(reach)
    pc = ports_changed(base) if "docs/ports.json" in files else {}
    for n, p in pc.items():
        apps |= port_reach(n, p)
    cover = tests_for([f for f in files if not f.startswith("tests/")])
    runnable = sorted({t for ts in cover.values() for t in ts} | {os.path.basename(f) for f in files if f.startswith("tests/")})
    return {"files": files, "apps": sorted(apps), "byFile": why, "ports": {n: sorted(port_reach(n, p)) for n, p in pc.items()},
            "tests": [t for t in runnable if re.search(r"\.(js|py|sh)$", t)], "uncovered": sorted(f for f, ts in cover.items() if not ts and re.search(r"\.(js|py|java|kt|sh)$", f))}


def run(tests):
    failed = []
    for t in tests:
        cmd = ["node"] if t.endswith(".js") else ["python3"] if t.endswith(".py") else ["sh"]
        r = subprocess.run(cmd + [os.path.join("tests", t)], cwd=ROOT, capture_output=True, text=True, timeout=900)
        last = (r.stdout.strip().splitlines() or [""])[-1]
        print("  %-34s %s" % (t, "ok" if r.returncode == 0 else "FAILED: " + last[:120]))
        if r.returncode:
            failed.append(t)
    return failed


def main():
    ap = argparse.ArgumentParser(description="What a change reaches across the Meridian apps, and which tests prove it")
    ap.add_argument("paths", nargs="*")
    ap.add_argument("--base", default="origin/300-foundation")
    ap.add_argument("--run", action="store_true")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    files = sorted(set(a.paths)) or changed(a.base)
    if not files:
        print("nothing changed since " + a.base); return 0
    r = analyse(files, a.base)
    if a.json:
        print(json.dumps(r, indent=1)); return 0
    print("Changed: %d file(s)" % len(files))
    print("Reaches: " + (", ".join(r["apps"]) or "no app (tools, docs or tests only)"))
    for n, reach in r["ports"].items():
        print("Port %s changed: reaches %s" % (n, ", ".join(reach)))
    print("Tests that cover it (%d): %s" % (len(r["tests"]), " ".join(r["tests"]) or "none"))
    if r["uncovered"]:
        print("No test names these: " + ", ".join(r["uncovered"]))
    if a.run and r["tests"]:
        if any(x != "core" for x in r["apps"]):
            subprocess.run([sys.executable, "tools/assemble.py"], cwd=ROOT, capture_output=True)
        failed = run(r["tests"])
        print("All covering tests passed." if not failed else "%d failed: %s" % (len(failed), " ".join(failed)))
        return 1 if failed else 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
