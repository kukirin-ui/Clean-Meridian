#!/usr/bin/env python3
"""Meridian features: everything the apps' web code says it does, pulled out into records. Read-only.

    python3 system/os/inventory-to-manifests/src/features.py           write system/atlas/features/
    python3 system/os/inventory-to-manifests/src/features.py --check   fail if the written files are out of date

It reads apps/<app>/web, shared/web (with modules/), the apps' Java, Kotlin, smali and manifests, and nothing else, and writes, per app, one Markdown file and one
JSON file under system/atlas/features/ (MERIDIAN_FEATURES_OUT elsewhere). Nothing reads them; they are a snapshot for
sorting the old system (ADR-0001), so an app change does not fail CI: run it again when a new snapshot is wanted.

Per app: the views of index.html with their menu labels; then per system (Fixer, Debugger, Labs, Android Lab, ...) and
per file: the file's own description (its header comment, whole), what it exports, which other Meridian modules it
uses, its functions, its settings (UPPER_CASE constants), the buttons and headings it draws, its links, the Termux
packages it installs, the home paths it touches, the typed ports and TCP ports it names. Then the native side: each Java and Kotlin class with its doc comment, public
methods, typed ports, home paths and links; the smali class names; the manifest's components and permissions.
Which system a file belongs to comes from the SYSTEMS list below (file names, decided by hand); a file not in it is
listed under "Other". Everything else is read from the files; a name found in a file is a lead, not proof of use.
"""
import collections, glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
OUT = os.environ.get("MERIDIAN_FEATURES_OUT") or os.path.join(ROOT, "system", "atlas", "features")
APPS = ["core", "chat", "parallel", "gaming", "nullcloud"]

# file name -> system, by hand from each file's own header (2026-12-05)
SYSTEMS = [
    ("Fixer (Diagnose)", ["meridian-diag.js", "meridian-diag-methods.js", "meridian-diag-code.js", "meridian-diag-fix.js",
                          "meridian-diag-bridge.js", "meridian-mbd.js", "meridian-mbd-tree.js", "meridian-repair.js",
                          "meridian-struct.js", "meridian-playbooks.js"]),
    ("Generator and AutoFeed", ["meridian-gen.js", "meridian-autofeed.js", "meridian-trace.js"]),
    ("Debugger", ["meridian-debug.js"]),
    ("Sandbox", ["meridian-sandbox.js", "meridian-sandbox-run.js"]),
    ("Code on request and Build", ["meridian-codegen.js", "meridian-codegen-save.js", "meridian-code-engine.js", "meridian-forge.js"]),
    ("Plan (Project)", ["meridian-project.js"]),
    ("Labs", ["meridian-labs.js", "meridian-labs-engine.js", "meridian-labs-knowledge.js", "meridian-labs-library.js",
              "meridian-labs-runner.js"]),
    ("Repro Lab and Recipes", ["meridian-lab.js", "meridian-repro.js", "meridian-repro-train.js", "meridian-recipes.js"]),
    ("Android Lab", ["meridian-android-gen.js", "meridian-android-map.js", "meridian-android-lab.js", "meridian-android-eng.js"]),
    ("Model Lab", ["model-lab.js"]),
    ("Online model and cluster", ["meridian-cloud.js", "cluster-switch.js", "connectors.js", "meridian-net.js",
                                  "meridian-peer-mesh-state.js", "meridian-openai-contract.js"]),
    ("Models and endpoints", ["ports-page.js", "tweaks-pro.js", "autotune.js", "moe.js", "soc-presets.js", "speed-predict.js",
                              "model-cards.js", "adapters-page.js", "meridian-adapters.js", "search-model.js",
                              "embedding-search.js", "phone-page.js", "storage-page.js", "live-gadget.js"]),
    ("Knowledge and memory", ["meridian-knowledge.js", "meridian-cards.js", "meridian-library.js", "meridian-learn.js",
                              "meridian-mem.js", "meridian-mind.js", "meridian-card-outcomes.js", "hub-knowledge.js",
                              "skill-cards.js", "skill-trees.js", "one-tree.js", "cognitive.js"]),
    ("Assistant (Aurora) and voice", ["meridian-aurora.js", "meridian-voice.js", "meridian-voice-studio.js", "meridian-router.js"]),
    ("Health, care and maintenance", ["meridian-doctor.js", "meridian-watch.js", "meridian-pulse.js", "meridian-report.js",
                                      "hub-health.js", "hub-care.js", "hub-startup.js", "hub-setup.js", "gaming-helper.js",
                                      "core-telemetry.js"]),
    ("Links to Core and jobs", ["core-link.js", "meridian-bus.js", "meridian-jobs.js", "port.js", "meridian-links.js",
                                "meridian-tools.js", "meridian-schema-runtime.js", "mshell.js"]),
    ("Security and identity", ["meridian-secrets.js", "meridian-priv.js", "hub-identity.js"]),
    ("Core hub", ["core.js", "hub.js", "hub-helpers.js", "hub-playbooks.js"]),
    ("Chat main", ["chat.js", "meridian-family.js"]),
    ("NullCloud Studio", ["nullcloud-studio.js"]),
    ("App shell and look", ["meridian-deck.js", "meridian-theme.js", "theme-presets.js", "hub-theme.js", "meridian-icons.js",
                            "mfx-design.js", "mfx-gl.js", "mfx-sound.js", "meridian-fx.js", "motion.js", "mclock.js",
                            "meridian-lang.js"]),
]
SYS_OF = {f: s for s, fs in SYSTEMS for f in fs}

URL = re.compile(r"https?://[A-Za-z0-9._~:/?#\[\]@!$&'*+,;=%-]+")
HOME = re.compile(r"(?:~|\$HOME|\$\{HOME\}|/data/data/com\.termux/files/home)/[A-Za-z0-9._/@+-]+")
PKG = re.compile(r"pkg\s+install\s+(?:-y\s+)?([a-z0-9][a-z0-9 ._+-]{1,80})|\bpkg\s*:\s*[\"']([a-z0-9._+-]+)[\"']")
TCP = re.compile(r"(?:127\.0\.0\.1|localhost):(\d{4,5})|\bport[\"']?\s*[:=]\s*(\d{4,5})\b")
FUNC = re.compile(r"^\s{0,4}function\s+([A-Za-z_$][\w$]*)\s*\(", re.M)
CONST = re.compile(r"^\s{0,4}var\s+([A-Z][A-Z0-9_]{2,})\s*=\s*([^;\n]{1,90})", re.M)
EXPORT = re.compile(r"\b(?:W|window|self|global)\.(Meridian[A-Za-z0-9_]+|MERIDIAN_[A-Z_]+)\s*=(?!=)")
MOD = re.compile(r"\b(Meridian[A-Z][A-Za-z0-9_]*)\b")
BUTTON = re.compile(r"<button[^>]*>((?:<svg.*?</svg>)?[^<>]{2,60})</button>", re.S)
HEAD = re.compile(r"<h[1-4][^>]*>([^<>]{2,80})</h[1-4]>")
VIEW = re.compile(r"data-view=\"(\w+)\"[^>]*>(?:<svg.*?</svg>)?([^<]{1,40})<", re.S)
GO = re.compile(r"data-go=\"(\w+)\"")


def read(p):
    try:
        return open(p, errors="ignore").read()
    except OSError:
        return ""


def header(t):
    """the file's own description: its first comment, if the file starts with one"""
    s = t.lstrip()
    if s.startswith("/*"):
        e = s.find("*/")
        return s[2:e].strip() if e > 0 else ""
    lines = []
    for x in s.splitlines():
        if x.strip().startswith("//"):
            lines.append(x.strip()[2:].strip())
        elif lines or x.strip():
            break
    return "\n".join(lines)


def clean(x):
    return re.sub(r"\s+", " ", re.sub(r"<svg.*?</svg>", "", x, flags=re.S)).strip()


def facts(p, t, port_names, known_exports):
    exp = sorted(set(EXPORT.findall(t)))
    uses = sorted(set(m for m in MOD.findall(t) if m in known_exports and m not in exp))
    pk = sorted(set(" ".join((a or b).split()) for a, b in PKG.findall(t)))
    tcp = sorted(set(int(a or b) for a, b in TCP.findall(t) if 1024 < int(a or b) < 65536))
    return {
        "file": os.path.relpath(p, ROOT),
        "lines": t.count("\n") + 1,
        "description": header(t),
        "exports": exp,
        "uses": uses,
        "functions": sorted(set(FUNC.findall(t))),
        "settings": [{"name": n, "value": v.strip()} for n, v in CONST.findall(t)],
        "buttons": sorted(set(c for c in (clean(b) for b in BUTTON.findall(t)) if c and not c.startswith(("'", '"', "+")))),
        "headings": sorted(set(clean(h) for h in HEAD.findall(t) if clean(h) and "'" not in h and '"' not in h)),
        "links": sorted(set(u.rstrip(".,;:)'\"") for u in URL.findall(t))),
        "packages": pk,
        "home_paths": sorted(set(h.rstrip(".,;:)'\"`") for h in HOME.findall(t))),
        "typed_ports": sorted(n for n in port_names if n in t),
        "tcp_ports": tcp,
    }


def app_files(a, shared_map):
    own = sorted(f for f in glob.glob(os.path.join(ROOT, "apps", a, "web", "**", "*"), recursive=True)
                 if f.endswith((".js", ".html")) and "/img/" not in f)
    sh = sorted(os.path.join(ROOT, "shared", "web", n) for n, apps in shared_map.items()
                if isinstance(apps, list) and a in apps and n.endswith(".js"))
    mods = sorted(glob.glob(os.path.join(ROOT, "shared", "web", "modules", "*", "*.js"))) if a == "parallel" else []
    return own, sh + mods


JDOC = re.compile(r"/\*\*(.*?)\*/\s*(?:@\w+(?:\([^)]*\))?\s*)*(?:(?:public|private|internal|final|abstract|open|data|sealed|object)\s+)*(?:class|interface|object|enum)\s+(\w+)", re.S)
JMETH = re.compile(r"^\s*(?:public|internal|override\s+fun|fun)\s+(?:static\s+|final\s+|synchronized\s+)*(?:[\w<>\[\],.? ]+\s+)?(\w+)\s*\(", re.M)
COMP = re.compile(r"<(activity|service|receiver|provider)\b[^>]*android:name=\"([^\"]+)\"")
PERM = re.compile(r"<uses-permission[^>]*android:name=\"([^\"]+)\"")


def native(a, port_names):
    """Java and Kotlin: each class with its own doc comment, public methods and the ports it names; the manifest"""
    recs = []
    for f in sorted(glob.glob(os.path.join(ROOT, "apps", a, "**", "*.java"), recursive=True) +
                    glob.glob(os.path.join(ROOT, "apps", a, "**", "*.kt"), recursive=True)):
        if "/build/" in f or "/test/" in f or "/androidTest/" in f:
            continue
        t = read(f)
        docs = [(c, re.sub(r"^\s*\* ?", "", d, flags=re.M).strip()) for d, c in JDOC.findall(t)]
        lead = header(re.sub(r"^\s*//\s*SPDX[^\n]*\n", "", t))
        recs.append({"file": os.path.relpath(f, ROOT), "lines": t.count("\n") + 1,
                     "description": "\n\n".join(x for x in [lead] + ["%s: %s" % (c, d) for c, d in docs] if x),
                     "methods": sorted(set(m for m in JMETH.findall(t) if m not in ("if", "for", "while", "switch", "return", "catch"))),
                     "typed_ports": sorted(n for n in port_names if '"' + n + '"' in t),
                     "home_paths": sorted(set(h.rstrip(".,;:)'\"`") for h in HOME.findall(t))),
                     "links": sorted(set(u.rstrip(".,;:)'\"") for u in URL.findall(t)))})
    smali = sorted(set(os.path.basename(f)[:-6].split("$")[0] for f in glob.glob(os.path.join(ROOT, "apps", a, "**", "*.smali"), recursive=True)))
    man = []
    for m in sorted(glob.glob(os.path.join(ROOT, "apps", a, "**", "AndroidManifest.xml"), recursive=True)):
        if "/build/" in m or "/original/" in m:
            continue
        t = read(m)
        man.append({"file": os.path.relpath(m, ROOT), "components": [{"kind": k, "name": n} for k, n in COMP.findall(t)],
                    "permissions": sorted(set(PERM.findall(t)))})
    return {"classes": recs, "smali_classes": smali, "manifests": man}


def build():
    ports = json.load(open(os.path.join(ROOT, "docs", "ports.json")))
    port_names = sorted(n for n in ports.get("ports", {}) if "{" not in n)
    shared_map = json.load(open(os.path.join(ROOT, "shared", "web", "shared.json")))
    texts = {}
    for a in APPS:
        own, sh = app_files(a, shared_map)
        for f in own + sh:
            texts.setdefault(f, read(f))
    known = set()
    for t in texts.values():
        known |= set(EXPORT.findall(t))
    out = {}
    for a in APPS:
        own, sh = app_files(a, shared_map)
        idx = os.path.join(ROOT, "apps", a, "web", "index.html")
        it = texts.get(idx, "")
        views = []
        for v, label in VIEW.findall(it):
            if v not in [x["view"] for x in views]:
                views.append({"view": v, "label": label.strip()})
        groups = collections.defaultdict(list)
        for f in own + sh:
            rec = facts(f, texts[f], port_names, known)
            rec["shared"] = f in sh
            groups[SYS_OF.get(os.path.basename(f), "Other" if not f.endswith("index.html") else "The app's page (index.html)")].append(rec)
        out[a] = {"views": views, "goes_to": sorted(set(GO.findall(it))), "native": native(a, port_names),
                  "systems": {s: sorted(groups[s], key=lambda r: r["file"]) for s in [x for x, _ in SYSTEMS] + ["The app's page (index.html)", "Other"] if groups.get(s)}}
    return out


def md(a, d):
    L = ["# Features of %s (generated; do not edit)" % a.capitalize(), "",
         "Written by system/os/inventory-to-manifests/src/features.py from the app's web code. A name found in a file is",
         "a lead, not proof of use. Which system a file belongs to is set by hand in the script.", ""]
    if d["views"]:
        L.append("## Views (menu)"); L.append("")
        L += ["- %s: %s" % (v["view"], v["label"]) for v in d["views"]]
        if d["goes_to"]:
            L.append("- also opens: " + ", ".join(d["goes_to"]))
        L.append("")
    L.append("## Systems"); L.append("")
    for s, recs in d["systems"].items():
        L.append("- %s: %s" % (s, ", ".join(os.path.basename(r["file"]) + (" (shared)" if r["shared"] else "") for r in recs)))
    nv = d["native"]
    L += ["", "## Native side (Android)"]
    for m in nv["manifests"]:
        L += ["", "### " + m["file"], ""]
        for c in m["components"]:
            L.append("- %s: %s" % (c["kind"], c["name"]))
        if m["permissions"]:
            L.append("- permissions (%d): %s" % (len(m["permissions"]), ", ".join(p.replace("android.permission.", "") for p in m["permissions"])))
    if nv["smali_classes"]:
        L += ["", "### Smali classes (%d; the original app's code)" % len(nv["smali_classes"]), "", ", ".join(nv["smali_classes"])]
    for r in nv["classes"]:
        L += ["", "### %s (%d lines)" % (r["file"], r["lines"]), ""]
        if r["description"]:
            L += ["```text"] + r["description"].splitlines() + ["```", ""]
        for k, label in (("typed_ports", "Typed ports"), ("home_paths", "Home paths"), ("links", "Links"), ("methods", "Methods")):
            if r[k]:
                L.append("- %s (%d): %s" % (label, len(r[k]), ", ".join(r[k])))
    for s, recs in d["systems"].items():
        L += ["", "## " + s]
        for r in recs:
            L += ["", "### %s%s (%d lines)" % (r["file"], ", shared" if r["shared"] else "", r["lines"]), ""]
            if r["description"]:
                L += ["```text"] + r["description"].splitlines() + ["```", ""]
            for k, label in (("exports", "Exports"), ("uses", "Uses"), ("typed_ports", "Typed ports"), ("tcp_ports", "TCP ports"),
                             ("packages", "Termux packages"), ("home_paths", "Home paths"), ("links", "Links"),
                             ("headings", "Headings"), ("buttons", "Buttons"), ("functions", "Functions")):
                if r[k]:
                    L.append("- %s (%d): %s" % (label, len(r[k]), ", ".join(str(x) for x in r[k])))
            if r["settings"]:
                L.append("- Settings (%d): %s" % (len(r["settings"]), "; ".join("%s = %s" % (x["name"], x["value"]) for x in r["settings"])))
    return "\n".join(L) + "\n"


def main():
    data = build()
    files = {}
    for a, d in data.items():
        files[os.path.join(OUT, a + ".md")] = md(a, d)
        files[os.path.join(OUT, a + ".json")] = json.dumps(d, indent=1, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        stale = [os.path.relpath(p, ROOT) for p, t in files.items() if read(p) != t]
        if stale:
            print("out of date: " + ", ".join(stale)); sys.exit(1)
        print("features up to date"); return
    os.makedirs(OUT, exist_ok=True)
    for p, t in files.items():
        open(p, "w").write(t)
    n = sum(len(r) for d in data.values() for r in d["systems"].values())
    print("wrote %d files: %d file records over %d apps" % (len(files), n, len(data)))


if __name__ == "__main__":
    main()
