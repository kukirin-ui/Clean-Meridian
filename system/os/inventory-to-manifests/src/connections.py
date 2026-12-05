#!/usr/bin/env python3
"""Meridian connections (from the owner's meridian-connections.py): who holds what, who mentions it, and what lives in
an app without being declared anywhere. Read-only.

    python3 system/os/inventory-to-manifests/src/connections.py            (in the repository)
    python3 system/os/inventory-to-manifests/src/connections.py --print    also print the report

Writes docs/inventory/CONNECTIONS.md and docs/inventory/connections.json (not committed; run it again any time).

1. Typed ports from docs/ports.json (the source record; Ports.java is generated from it), each {app} port expanded per
   app, grouped by declared owner ("*" = any app may write: event logs). For each port: which apps and Core files mention
   it. A mention is not proof of a read or a write; the report says "mentioned in", nothing more.
2. Bridges per app from the real registrations in the code (the Phase 0 inventory: smali and Java, not a document).
3. Things an app does that no port or bridge name shows: a keyword scan of each app's own files for device features
   (do-not-disturb, heat, cluster, FPS, CPU and GPU clocks, battery, notifications, ADB, Termux, models), so features
   like Gaming's smart DND appear in the map.
4. Model endpoints from docs/ports.json models.
"""
import collections, glob, json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
APPS = ["core", "chat", "parallel", "gaming", "nullcloud"]
FEATURES = {
    "do-not-disturb": r"\bdnd\b|do.not.disturb|interruption.?filter|zen.?mode",
    "heat and thermal": r"thermal|heat.?guard|\btemp(erature)?\b",
    "cluster and peers": r"cluster|peer.?mesh|\bpeer\b",
    "FPS and game boost": r"\bfps\b|game.?boost|game.?mode|refresh.?rate",
    "CPU and GPU clocks": r"gpu_m(in|ax)_clock|scaling_(min|max)_freq|governor|cpufreq",
    "battery and power": r"battery|charging|power.?save",
    "notifications": r"notification",
    "ADB and elevation": r"\badb\b|elevat|wireless.?debug",
    "Termux jobs": r"termux|RUN_COMMAND|startJob",
    "local models": r"llama|\.gguf|8080|8081|8082",
}


def read(f):
    try:
        return open(f, errors="ignore").read()
    except OSError:
        return ""


def app_files(app):
    """an app's own files: its web folder, its Android source (smali, Java, Kotlin), and the shared web files it ships"""
    own = glob.glob(os.path.join(ROOT, "apps", app, "web", "**", "*.*"), recursive=True)
    own += glob.glob(os.path.join(ROOT, "apps", app, "android", "**", "*.smali"), recursive=True)
    own += [f for p in ("java", "kt") for f in glob.glob(os.path.join(ROOT, "apps", app, "**", "*." + p), recursive=True) if "/build/" not in f and "/test/" not in f]
    own = [f for f in own if f.endswith((".js", ".html", ".smali", ".java", ".kt")) and "/img/" not in f]
    shared = []
    try:
        sj = json.load(open(os.path.join(ROOT, "shared/web/shared.json")))
        shared = [os.path.join(ROOT, "shared/web", n) for n, apps in sj.items() if isinstance(apps, list) and app in apps and n.endswith(".js")]
    except Exception:
        pass
    return own, shared


def rel(f):
    return os.path.relpath(f, ROOT)


def main():
    P = json.load(open(os.path.join(ROOT, "docs/ports.json")))
    texts = {}
    files_of = {}
    for a in APPS:
        own, shared = app_files(a)
        files_of[a] = (own, shared)
        for f in own + shared:
            if f not in texts:
                texts[f] = read(f)

    # 1. ports, expanded per app
    ports = []
    for name, v in sorted(P["ports"].items()):
        names = [(name.replace("{app}", a), a if "{app}" in v.get("owner", "") else v.get("owner", "")) for a in APPS] if "{app}" in name else [(name, v.get("owner", ""))]
        for n, owner in names:
            base = name.split("{")[0]
            mentioned = collections.defaultdict(list)
            for a in APPS:
                own, shared = files_of[a]
                for f in own:
                    t = texts[f]
                    if n in t or ("{app}" in name and base in t):
                        mentioned[a].append(rel(f))
                if any(n in texts[f] or ("{app}" in name and base in texts[f]) for f in shared):
                    mentioned[a].append("(shared web code)")
            ports.append({"port": n, "type": v.get("type"), "owner": owner or "unknown", "template": name if "{app}" in name else None,
                          "max_bytes": v.get("maxBytes"), "mentioned_in": {a: sorted(set(x))[:8] for a, x in mentioned.items()}})

    # 2. bridges, from the Phase 0 inventory (real registrations)
    inv_p = os.path.join(ROOT, "docs/inventory/inventory.json")
    if not os.path.isfile(inv_p):
        subprocess.run([sys.executable, os.path.join(ROOT, "system/os/inventory-to-manifests/src/inventory.py")], cwd=ROOT, capture_output=True)
    inv = json.load(open(inv_p)) if os.path.isfile(inv_p) else {"bridges": {}}
    bridges = collections.defaultdict(list)
    for b, info in sorted(inv.get("bridges", {}).items()):
        for a, x in info.get("apps", {}).items():
            bridges[a].append({"bridge": b, "methods": len(x.get("methods", [])), "called": len(x.get("called", [])), "from": x.get("from")})

    # 3. features no port or bridge name shows
    feats = {}
    for a in APPS:
        own, _ = files_of[a]
        hits = {}
        for k, rx in FEATURES.items():
            r = re.compile(rx, re.I)
            fs = sorted({rel(f) for f in own if r.search(texts[f])})
            if fs:
                hits[k] = fs[:6] + (["… %d more" % (len(fs) - 6)] if len(fs) > 6 else [])
        feats[a] = hits

    endpoints = {k: v for k, v in sorted(P.get("models", {}).get("servers", {}).items())}
    out = {"ports": ports, "bridges": bridges, "features": feats, "endpoints": endpoints}
    os.makedirs(os.path.join(ROOT, "docs/inventory"), exist_ok=True)
    json.dump(out, open(os.path.join(ROOT, "docs/inventory/connections.json"), "w"), indent=1)

    L = ["# Meridian connections", "", "Generated by system/os/inventory-to-manifests/src/connections.py from docs/ports.json, the code and the Phase 0 inventory.",
         "'Mentioned in' means the name appears in that app's files: a lead to read, not proof of a read or a write.", ""]
    by_owner = collections.defaultdict(list)
    for p in ports:
        by_owner[p["owner"]].append(p)
    L += ["## 1. Typed ports by declared owner (%d after {app} is expanded)" % len(ports), ""]
    for o in sorted(by_owner):
        L.append("### %s (%d)%s" % (o, len(by_owner[o]), "  any app may write" if o == "*" else ""))
        for p in by_owner[o]:
            m = ", ".join(a + (" (shared code only)" if p["mentioned_in"][a] == ["(shared web code)"] else "") for a in sorted(p["mentioned_in"]))
            L.append("- %s (%s)%s: mentioned in %s" % (p["port"], p["type"], ", max %s B" % p["max_bytes"] if p["max_bytes"] else "", m or "no app file"))
        L.append("")
    L += ["## 2. Bridges per app (registered in the code)", ""]
    for a in APPS:
        bs = bridges.get(a, [])
        L.append("- **%s** (%d): " % (a, len(bs)) + ", ".join("%s %d/%d called" % (b["bridge"], b["called"], b["methods"]) for b in bs))
    L += ["", "## 3. What each app does that no port or bridge name shows", "", "A keyword scan of each app's own files (not the shared web code).", ""]
    for a in APPS:
        L.append("### " + a)
        for k, fs in feats[a].items():
            L.append("- %s: %s" % (k, ", ".join(fs)))
        L.append("")
    L += ["## 4. Model endpoints (docs/ports.json models)", ""]
    for k, v in endpoints.items():
        L.append("- %s %s (owner %s): %s" % (k, v.get("name", ""), v.get("owner", ""), v.get("what", "")))
    text = "\n".join(L) + "\n"
    open(os.path.join(ROOT, "docs/inventory/CONNECTIONS.md"), "w").write(text)
    print("wrote docs/inventory/CONNECTIONS.md and connections.json: %d ports, %d apps with bridges, %d feature groups found"
          % (len(ports), len(bridges), sum(len(v) for v in feats.values())))
    if "--print" in sys.argv:
        print(text)


if __name__ == "__main__":
    main()
