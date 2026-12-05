#!/usr/bin/env python3
"""Meridian inventory (Phase 0, system/os/inventory-to-manifests): a map of what the repository already has.

Run (Termux, in the repository):
    cd ~/300-foundation && git pull && python3 system/os/inventory-to-manifests/src/inventory.py

It reads only; it writes two files and changes nothing else:
    docs/inventory/SYSTEM_MAP.md     the map, for reading
    docs/inventory/inventory.json    the same, for tools and the future registry

What it maps:
    1. Bridges: every JavaScript bridge each app registers (smali and Java), its methods, which methods the pages
       call, which are never called, and method names that appear on more than one bridge (merge candidates).
    2. Services: every <service> in every AndroidManifest.xml.
    3. Shared web files: shared/web/shared.json, which app uses which file.
    4. Model ports and jobs: docs/ports.json (models).
    5. Boot pieces: files that already do part of a BIOS job (setup, health, roster, watch, link, caretaker, ports).
Every item gets a domain guess (core, engine, phone) and a dimension (bridge, data, power, helper, ui). A guess is a
guess: the map marks it "guess" and the owner decides.
"""
import collections, glob, json, os, re, subprocess, sys, time

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
if not os.path.isfile(os.path.join(ROOT, "tools", "assemble.py")):
    sys.exit("Run it in the repository (tools/assemble.py not found in " + ROOT + ")")
S = os.path.join(ROOT, "apps")
JSI = "Landroid/webkit/JavascriptInterface;"
APPS = {"chat": ("chat", "www", 1), "gaming": ("gaming", "www_gaming", 1),
        "parallel": ("parallel", "www_parallel", 1), "nullcloud": ("nullcloud", "www_nullcloud", 0)}

# domain guesses (MASTER3 + the owner's tree): Core = state, memory, registry, security; Engine = models; Phone = device, Termux
DOMAIN = {
    "MeridianData": "core", "MeridianWork": "core", "MeridianCoreLink": "core", "MeridianFamily": "core",
    "MeridianImport": "core", "MeridianElevate": "core", "MeridianUpdate": "core", "HubNative": "core",
    "MeridianStudio": "core", "MeridianBrain": "engine", "MeridianAsync": "engine", "MeridianCloud": "engine",
    "MeridianPhone": "phone", "MeridianGames": "phone", "MeridianFamilyRun": "phone", "NC": "phone",
    "MeridianNet": "phone", "MeridianWeb": "phone",
}


def read(f):
    try:
        return open(f, errors="ignore").read()
    except OSError:
        return ""


def rel(f):
    return os.path.relpath(f, ROOT)


# ---------------------------------------------------------------- 1. bridges (same rules as tests/bridgecheck.py)
def smali_classes(src):
    out = {}
    for f in glob.glob(os.path.join(S, src, "android/smali*/**/*.smali"), recursive=True):
        t = read(f)
        c = re.search(r"^\.class [^\n]*?(L[^;\s]+;)", t, re.M); sp = re.search(r"^\.super (L[^;\s]+;)", t, re.M)
        if not c:
            continue
        ms = {m.group(1) for m in re.finditer(r"^\.method [^\n]*? ([\w$]+)\([^\n]*\n(.*?)^\.end method", t, re.S | re.M) if JSI in m.group(2)}
        out[c.group(1)] = (sp.group(1) if sp else None, ms, rel(f))
    return out


def java_files(src, core):
    d = [os.path.join(ROOT, "shared/java/port"), os.path.join(S, src, "build-java")] + ([os.path.join(ROOT, "shared/java/coreasync")] if core else [])
    return [f for p in d for f in glob.glob(p + "/**/*.java", recursive=True)]


def java_methods(t):
    return set(re.findall(r"@(?:android\.webkit\.)?JavascriptInterface\s+(?:@\w+\s+)*public\s+(?:static\s+)?(?:final\s+)?[\w<>\[\],.? ]+?\s+(\w+)\s*\(", t))


def java_class_blocks(t):
    """class name -> its source text (nested classes too, roughly: from 'class X' to the next 'class' at the same file)"""
    out = {}
    hits = list(re.finditer(r"\bclass (\w+)", t))
    for i, m in enumerate(hits):
        out[m.group(1)] = t[m.start(): hits[i + 1].start() if i + 1 < len(hits) else len(t)]
    return out


def registered(src, core):
    """bridge name -> {"methods": set, "from": file}"""
    cls = smali_classes(src); reg = {}

    def smethods(d):
        ms = set(); f = ""
        while d in cls:
            ms |= cls[d][1]; f = f or cls[d][2]; d = cls[d][0]
        return ms, f
    for f in glob.glob(os.path.join(S, src, "android/smali*/**/*.smali"), recursive=True):
        lines = read(f).split("\n")
        for i, l in enumerate(lines):
            if "WebView;->addJavascriptInterface(" not in l:
                continue
            back = lines[max(0, i - 20):i]
            name = [re.search(r'const-string \w+, "(\w+)"', b).group(1) for b in back if re.search(r'const-string \w+, "(\w+)"', b)]
            inst = [re.search(r"new-instance \w+, (L[^;]+;)", b).group(1) for b in back if "new-instance" in b]
            if name and inst:
                ms, cf = smethods(inst[-1])
                reg[name[-1]] = {"methods": ms, "from": cf or rel(f), "lang": "smali"}
    blocks = {}
    for f in java_files(src, core):
        for k, v in java_class_blocks(read(f)).items():
            blocks.setdefault(k, (v, rel(f)))
    for f in java_files(src, core):   # a top-level class is its whole file (as tests/bridgecheck.py reads it)
        blocks[os.path.basename(f)[:-5]] = (read(f), rel(f))
    for f in java_files(src, core):
        t = read(f)
        for m in re.finditer(r'addJavascriptInterface\(\s*new (\w+)\(.*?"(\w+)"\s*\)', t):
            b = blocks.get(m.group(1), ("", rel(f)))
            reg[m.group(2)] = {"methods": java_methods(b[0]), "from": b[1], "lang": "java"}
        for m in re.finditer(r'Class\.forName\("([\w.]+)"\).*?addJavascriptInterface\(\w+,\s*"(\w+)"\)', t):
            b = blocks.get(m.group(1).split(".")[-1])
            if b:
                reg[m.group(2)] = {"methods": java_methods(b[0]), "from": b[1], "lang": "java"}
    return reg


def core_registered():
    """Core's own page (HubActivity and friends): Java and Kotlin in apps/core"""
    reg = {}; blocks = {}
    files = glob.glob(os.path.join(S, "core/android/**/*.java"), recursive=True) + glob.glob(os.path.join(S, "core/android/**/*.kt"), recursive=True)
    files = [f for f in files if "/build/" not in f and "/test/" not in f]
    for f in files:
        for k, v in java_class_blocks(read(f)).items():
            blocks.setdefault(k, (v, rel(f)))
    for f in files:
        blocks[os.path.basename(f).rsplit(".", 1)[0]] = (read(f), rel(f))
    for f in files:
        for m in re.finditer(r'addJavascriptInterface\(\s*new (\w+)\(.*?"(\w+)"\s*\)', read(f)):
            b = blocks.get(m.group(1), ("", rel(f)))
            reg[m.group(2)] = {"methods": java_methods(b[0]), "from": b[1], "lang": "java"}
    return reg


def web_files(web):
    return [f for f in glob.glob(os.path.join(ROOT, "out/assets", web, "**/*"), recursive=True) if f.endswith((".js", ".html"))]


def calls(web, names):
    if not names:
        return {}
    B = "(?:" + "|".join(sorted(names, key=len, reverse=True)) + ")"
    c = collections.defaultdict(set)
    for f in web_files(web):
        t = read(f)
        t = re.sub(r"/\*.*?\*/", " ", t, flags=re.S); t = re.sub(r"(^|[\s;{}])//[^\n]*", r"\1", t)
        r = rel(f)
        for m in re.finditer(r"(?<![\w.$])(?:window\.|W\.)?(" + B + r")\??\.(\w+)\s*\(", t):
            c[(m.group(1), m.group(2))].add(r)
        for a in re.finditer(r"(?:var|let|const)\s+(\w+)\s*=\s*(?:window|W)\.(" + B + r")\b\s*(?:\|\|\s*null\s*)?;", t):
            if a.group(1) == a.group(2):
                continue
            nxt = re.compile(r"(?:var|let|const)\s+" + re.escape(a.group(1)) + r"\s*=").search(t, a.end())
            region = t[a.end():nxt.start() if nxt else len(t)]
            for m in re.finditer(r"(?<![\w.$])" + a.group(1) + r"\??\.(\w+)\s*\(", region):
                c[(a.group(2), m.group(1))].add(r)
    return c


# ---------------------------------------------------------------- 2. services
def services():
    out = []
    for f in glob.glob(os.path.join(S, "*/android/**/AndroidManifest.xml"), recursive=True):
        if "/build/" in f:
            continue
        app = rel(f).split("/")[1]
        t = read(f)
        for m in re.finditer(r"<service\b[^>]*?android:name=\"([^\"]+)\"([^>]*)>", t, re.S):
            exported = re.search(r'android:exported="(\w+)"', m.group(0))
            proc = re.search(r'android:process="([^"]+)"', m.group(0))
            out.append({"app": app, "name": m.group(1), "exported": exported.group(1) if exported else "", "process": proc.group(1) if proc else "", "manifest": rel(f)})
    return out


# ---------------------------------------------------------------- 3. shared web files
def shared_files():
    p = os.path.join(ROOT, "shared/web/shared.json")
    try:
        j = json.load(open(p))
    except Exception:
        j = {}
    items = j.get("files", j) if isinstance(j, dict) else {}
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "shared/web/*.js"))):
        n = os.path.basename(f)
        apps = items.get(n) if isinstance(items, dict) else None
        out.append({"file": n, "lines": read(f).count("\n"), "apps": apps if isinstance(apps, list) else []})
    return out


# ---------------------------------------------------------------- 4. model ports
def model_ports():
    try:
        m = json.load(open(os.path.join(ROOT, "docs/ports.json")))["models"]
        return {"servers": m.get("servers", {}), "jobs": m.get("jobs", {})}
    except Exception as e:
        return {"error": str(e)}


# ---------------------------------------------------------------- 5. boot pieces (BIOS candidates)
BOOT = re.compile(r"(setup|health|roster|watch|link|caretaker|ports?|boot|ready|recovery|refresh|beat|maint)", re.I)


def boot_pieces():
    out = []
    pats = ["apps/*/web/*.js", "shared/web/*.js", "apps/core/android/core/src/main/java/**/*.java", "apps/core/android/core/src/main/java/**/*.kt",
            "knowledge/pack/scripts/*.sh"]
    for p in pats:
        for f in glob.glob(os.path.join(ROOT, p), recursive=True):
            n = os.path.basename(f)
            if BOOT.search(n):
                out.append({"file": rel(f), "lines": read(f).count("\n")})
    return sorted(out, key=lambda x: x["file"])


def dimension(bridge, method):
    m = method.lower()
    if re.search(r"(data|get|put|read|write|save|load|store|list|import|export)", m):
        return "data"
    if re.search(r"(job|run|start|stop|exec|kill|cancel)", m):
        return "helper"
    if re.search(r"(heat|therm|cpu|gpu|ram|mem|battery|power|clock|freq)", m):
        return "power"
    if re.search(r"(open|toast|copy|clip|share|haptic|vibrate|theme|ui|screen)", m):
        return "ui"
    return "bridge"


def main():
    t0 = time.time()
    print("assembling the pages (tools/assemble.py) so the calls are read from what the apps ship…")
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools/assemble.py")], cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        print("NOTE assemble failed; calls are read from the last out/assets:", (r.stderr or r.stdout).strip()[-300:])

    bridges = {}   # name -> {domain, apps: {app: {...}}}
    for app, (src, web, core) in APPS.items():
        reg = registered(src, core); cs = calls(web, list(reg.keys()) + list(DOMAIN.keys()))
        for name, info in reg.items():
            called = sorted({m for (b, m) in cs if b == name})
            b = bridges.setdefault(name, {"domain": DOMAIN.get(name, "investigate"), "apps": {}})
            b["apps"][app] = {"from": info["from"], "lang": info["lang"], "methods": sorted(info["methods"]),
                              "called": [m for m in called if m in info["methods"]], "never_called": sorted(info["methods"] - set(called)),
                              "called_but_missing": [m for m in called if m not in info["methods"]]}
    creg = core_registered(); ccs = calls("hub", list(creg.keys())) if os.path.isdir(os.path.join(ROOT, "out/assets/hub")) else {}
    for name, info in creg.items():
        called = sorted({m for (b, m) in ccs if b == name})
        b = bridges.setdefault(name, {"domain": DOMAIN.get(name, "investigate"), "apps": {}})
        b["apps"]["core"] = {"from": info["from"], "lang": info["lang"], "methods": sorted(info["methods"]), "called": [m for m in called if m in info["methods"]],
                             "never_called": sorted(info["methods"] - set(called)), "called_but_missing": [m for m in called if m not in info["methods"]]}

    # the same method name on more than one bridge: merge candidates
    owners = collections.defaultdict(set)
    for name, b in bridges.items():
        for a in b["apps"].values():
            for m in a["methods"]:
                owners[m].add(name)
    dup = {m: sorted(v) for m, v in owners.items() if len(v) > 1}

    reg_count = sum(len(b["apps"]) for b in bridges.values())
    inv = {"generated": time.strftime("%Y-%m-%d %H:%M"), "root": ROOT,
           "counts": {"bridge_names": len(bridges), "bridge_registrations": reg_count,
                      "bridge_methods": sum(len(a["methods"]) for b in bridges.values() for a in b["apps"].values())},
           "bridges": bridges, "duplicate_methods": dup, "services": services(), "shared_web": shared_files(),
           "model_ports": model_ports(), "boot_pieces": boot_pieces()}
    inv["counts"].update({"services": len(inv["services"]), "shared_web_files": len(inv["shared_web"]), "boot_pieces": len(inv["boot_pieces"])})

    out = os.path.join(ROOT, "docs/inventory"); os.makedirs(out, exist_ok=True)
    json.dump(inv, open(os.path.join(out, "inventory.json"), "w"), indent=1, default=sorted)

    L = ["# Meridian system map (Phase 0 inventory)", "",
         "Generated " + inv["generated"] + " by system/os/inventory-to-manifests/src/inventory.py. Read-only map of what exists; nothing was moved.",
         "Domains (core, engine, phone) and dimensions (bridge, data, power, helper, ui) are guesses for the owner to confirm.", "",
         "## Counts", ""]
    for k, v in inv["counts"].items():
        L.append("- " + k.replace("_", " ") + ": " + str(v))
    L += ["", "## 1. Bridges", ""]
    for dom in ("core", "engine", "phone", "investigate"):
        names = sorted(n for n, b in bridges.items() if b["domain"] == dom)
        if not names:
            continue
        L += ["### " + dom.capitalize() + " (guess)", ""]
        for n in names:
            b = bridges[n]
            L.append("**" + n + "** registered in " + ", ".join(sorted(b["apps"])))
            for app, a in sorted(b["apps"].items()):
                L.append("- " + app + " (" + a["lang"] + ", " + a["from"] + "): " + str(len(a["methods"])) + " methods, " + str(len(a["called"])) + " called, "
                         + str(len(a["never_called"])) + " never called" + (", called but not on this bridge (the page checks first, or a gap): " + ", ".join(a["called_but_missing"]) if a["called_but_missing"] else ""))
                if a["never_called"]:
                    L.append("  - never called by name (retire candidates, check by hand: a page can call by a computed name): " + ", ".join(a["never_called"]))
                dims = collections.Counter(dimension(n, m) for m in a["methods"])
                L.append("  - dimensions: " + ", ".join(k + " " + str(v) for k, v in dims.most_common()))
            L.append("")
    L += ["## 2. Method names on more than one bridge (merge candidates)", ""]
    for m, v in sorted(dup.items()):
        L.append("- " + m + ": " + ", ".join(v))
    L += ["", "## 3. Services", ""]
    for s in inv["services"]:
        L.append("- " + s["app"] + ": " + s["name"] + (" (process " + s["process"] + ")" if s["process"] else "") + (" exported=" + s["exported"] if s["exported"] else ""))
    L += ["", "## 4. Shared web files", ""]
    for s in inv["shared_web"]:
        L.append("- " + s["file"] + " (" + str(s["lines"]) + " lines): " + (", ".join(s["apps"]) if s["apps"] else "not listed in shared.json (included by #include or unused)"))
    L += ["", "## 5. Model ports and jobs", ""]
    mp = inv["model_ports"]
    for p, s in sorted(mp.get("servers", {}).items()):
        L.append("- " + p + " " + s.get("name", "") + ": " + s.get("what", ""))
    for j, s in sorted(mp.get("jobs", {}).items()):
        L.append("- job " + j + " (" + s.get("kind", "") + " " + ",".join(str(x) for x in s.get("ports", [])) + "): " + s.get("what", ""))
    L += ["", "## 6. Boot pieces (what a BIOS can gather instead of rewriting)", ""]
    for b in inv["boot_pieces"]:
        L.append("- " + b["file"] + " (" + str(b["lines"]) + " lines)")
    L += ["", "## Next", "", "- Confirm or change each domain guess.",
          "- Mark each item: keep, merge, move, rewrite, retire, investigate.",
          "- The BIOS draft starts from section 6 and the Core bridges in section 1."]
    open(os.path.join(out, "SYSTEM_MAP.md"), "w").write("\n".join(L) + "\n")
    print("wrote", rel(os.path.join(out, "SYSTEM_MAP.md")), "and", rel(os.path.join(out, "inventory.json")), "in", round(time.time() - t0, 1), "s")
    for k, v in inv["counts"].items():
        print(" ", k.replace("_", " ") + ":", v)


if __name__ == "__main__":
    main()
