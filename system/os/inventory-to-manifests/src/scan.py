#!/usr/bin/env python3
"""Meridian scan: one read-only report of how Meridian is connected, in the repository and on the phone.

    python3 system/os/inventory-to-manifests/src/scan.py              both parts
    python3 system/os/inventory-to-manifests/src/scan.py --repo       only the repository part
    python3 system/os/inventory-to-manifests/src/scan.py --phone      only the phone part

It changes nothing, moves nothing, deletes nothing. It prints a line per step, so it never looks stuck, and every step
has a time limit. Report: ~/.meridian/scan/scan-<time>.txt (+ .json), and a copy in /sdcard/Download to send.

Repository (when run inside it): typed ports from docs/ports.json ({app} ports expanded per app) by declared owner with
the apps whose files mention each one; bridges per app from the real registrations (the Phase 0 inventory); features
no port or bridge name shows (a keyword scan of each app's own files: do-not-disturb, heat, cluster, FPS, clocks,
battery, notifications, ADB, Termux, local models); model endpoints.

Phone: home folders and sizes; scripts and programs outside any git repository and build folder (newest first, change
date; Android keeps no access times); what starts by itself (Termux:Boot, shell rc files, cron, termux-services,
widget shortcuts); what runs now and which ports listen; who refers to which path, port, model or script; the models.
Secret files (key, token, secret, password, .ssh, .gnupg, keystore, jks, credential) are named, never opened; lines that
look like keys are dropped from the report.
"""
import collections, glob, json, os, re, subprocess, sys, time

HOME = os.path.expanduser("~")
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "../../../.."))
IN_REPO = os.path.isfile(os.path.join(REPO, "docs/ports.json"))
APPS = ["core", "chat", "parallel", "gaming", "nullcloud"]
# a secret is a word of its own in the name (".hf_token", "keys.env", "adbkey", "~/meridian-keys"), not part of "keyboard"
SECRET = re.compile(r"(?:^|[^a-z])(?:api[_-]?key|adbkey|keys?|tokens?|secrets?|passw\w*|credentials?)(?:[^a-z]|$)|\.ssh|\.gnupg|keystore|\.jks", re.I)
KEYLIKE = re.compile(r"[A-Za-z0-9+/]{40,}={0,2}|[0-9a-fA-F]{48,}")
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
    "local models": r"llama|\.gguf|\b808[0-6]\b",
}
SCRIPT_EXT = (".sh", ".py", ".js", ".json", ".conf", ".service", ".toml", ".yaml", ".yml")
SKIP_DIRS = {".git", "node_modules", "__pycache__", ".cache", ".npm", ".gradle", ".cargo", ".rustup", "CMakeFiles", "site-packages", "dist-packages", ".local",
             "build-tools", "platforms", "ndk", "android-sdk"}   # SDK trees: thousands of resources, nothing of Meridian
MAX_FILE = 512 * 1024
REFS = re.compile(r"(?:~|\$HOME|/data/data/com\.termux/files/home)/[A-Za-z0-9._/-]+|127\.0\.0\.1:\d{2,5}|localhost:\d{2,5}|--port[ =]\d{2,5}|[A-Za-z0-9._-]+\.gguf|[A-Za-z0-9_-]+\.(?:sh|py)\b")

L = []          # the report's lines
J = {}          # the report's data


def step(t):
    print("… " + t, flush=True)


def sec(t):
    L.append(""); L.append("==== " + t + " ====")


def run(cmd, limit=10):
    try:
        r = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=limit)
        return r.stdout
    except subprocess.TimeoutExpired:
        return "(stopped after %d s)\n" % limit
    except Exception as e:
        return "(%s)\n" % e


def read(f):
    try:
        if os.path.getsize(f) > MAX_FILE:
            return ""
        return open(f, errors="ignore").read()
    except OSError:
        return ""


# ---------------------------------------------------------------- repository
def repo_part():
    step("repository: typed ports")
    P = json.load(open(os.path.join(REPO, "docs/ports.json")))
    sj = {}
    try:
        sj = json.load(open(os.path.join(REPO, "shared/web/shared.json")))
    except Exception:
        pass
    texts, own_of, shared_of = {}, {}, {}
    for a in APPS:
        own = [f for f in glob.glob(os.path.join(REPO, "apps", a, "**", "*"), recursive=True)
               if f.endswith((".js", ".html", ".smali", ".java", ".kt")) and "/build/" not in f and "/test/" not in f and "/img/" not in f]
        shared = [os.path.join(REPO, "shared/web", n) for n, apps in sj.items() if isinstance(apps, list) and a in apps and n.endswith(".js")]
        own_of[a], shared_of[a] = own, shared
        for f in own + shared:
            if f not in texts:
                texts[f] = read(f)
    rel = lambda f: os.path.relpath(f, REPO)
    ports = []
    for name, v in sorted(P["ports"].items()):
        expand = [(name.replace("{app}", a), a if "{app}" in v.get("owner", "") else v.get("owner", "")) for a in APPS] if "{app}" in name else [(name, v.get("owner", ""))]
        for n, owner in expand:
            base = name.split("{")[0]
            hit = lambda t: n in t or ("{app}" in name and base in t)
            m = {}
            for a in APPS:
                fs = sorted({rel(f) for f in own_of[a] if hit(texts[f])})
                if not fs and any(hit(texts[f]) for f in shared_of[a]):
                    fs = ["(shared web code)"]
                if fs:
                    m[a] = fs[:6]
            ports.append({"port": n, "type": v.get("type"), "owner": owner or "unknown", "max_bytes": v.get("maxBytes"), "mentioned_in": m})
    J["ports"] = ports
    by = collections.defaultdict(list)
    for p in ports:
        by[p["owner"]].append(p)
    sec("R1 typed ports by declared owner (%d after {app} is expanded; '*' = any app may write; a mention is a lead, not proof of use)" % len(ports))
    for o in sorted(by):
        L.append("-- %s (%d)" % (o, len(by[o])))
        for p in by[o]:
            L.append("  %-22s %-4s %s" % (p["port"], p["type"], ", ".join(a + (" (shared code only)" if fs == ["(shared web code)"] else "") for a, fs in sorted(p["mentioned_in"].items())) or "no app file"))

    step("repository: bridges (Phase 0 inventory)")
    inv_p = os.path.join(REPO, "docs/inventory/inventory.json")
    if not os.path.isfile(inv_p):
        subprocess.run([sys.executable, os.path.join(HERE, "inventory.py")], cwd=REPO, capture_output=True, timeout=300)
    inv = json.load(open(inv_p)) if os.path.isfile(inv_p) else {"bridges": {}}
    sec("R2 bridges per app (registered in the code; called/methods)")
    J["bridges"] = {}
    for a in APPS:
        bs = [(b, x) for b, info in sorted(inv.get("bridges", {}).items()) for app, x in info.get("apps", {}).items() if app == a]
        J["bridges"][a] = [{"bridge": b, "methods": len(x.get("methods", [])), "called": len(x.get("called", []))} for b, x in bs]
        L.append("  %-9s %s" % (a, ", ".join("%s %d/%d" % (b, len(x.get("called", [])), len(x.get("methods", []))) for b, x in bs)))

    step("repository: features no port or bridge name shows")
    sec("R3 what each app does that no port or bridge name shows (keyword scan of the app's own files)")
    J["features"] = {}
    for a in APPS:
        L.append("-- " + a)
        J["features"][a] = {}
        for k, rx in FEATURES.items():
            r = re.compile(rx, re.I)
            fs = sorted({rel(f) for f in own_of[a] if r.search(texts[f])})
            if fs:
                J["features"][a][k] = fs
                L.append("  %-20s %s" % (k, ", ".join(os.path.basename(f) for f in fs[:8]) + (" +%d" % (len(fs) - 8) if len(fs) > 8 else "")))
    sec("R4 model endpoints (docs/ports.json models)")
    for k, v in sorted(P.get("models", {}).get("servers", {}).items()):
        L.append("  %s %-9s owner %-9s %s" % (k, v.get("name", ""), v.get("owner", ""), v.get("what", "")))


# ---------------------------------------------------------------- phone
def walk_home(limit_s=60, max_files=20000):
    """files a person or Meridian wrote: outside git repositories, build folders, caches and models"""
    out, t0, seen = [], time.time(), 0
    for d, dirs, files in os.walk(HOME):
        if time.time() - t0 > limit_s:
            out.append(("(stopped after %d s)" % limit_s, 0)); break
        if os.path.isdir(os.path.join(d, ".git")) and d != HOME:
            dirs[:] = []; continue                       # a repository: its own history describes it
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not x.startswith("build") and x != "models" and not (d == HOME and x in ("storage",))]
        for f in files:
            seen += 1
            if seen > max_files:
                break
            p = os.path.join(d, f)
            if f.endswith(SCRIPT_EXT) or (os.access(p, os.X_OK) and not f.endswith((".so", ".a", ".o"))):
                out.append((p, os.path.getmtime(p) if os.path.exists(p) else 0))
    return out


def phone_part():
    h = lambda p: p.replace(HOME, "~", 1)
    step("phone: home folders")
    sec("P1 home folders (largest first)")
    tops = [os.path.join(HOME, x) for x in os.listdir(HOME) if os.path.isdir(os.path.join(HOME, x)) and x != "storage"]
    sizes = []
    for t in tops:
        o = run("du -sm '%s' 2>/dev/null" % t, limit=25).split()
        sizes.append((int(o[0]) if o and o[0].isdigit() else -1, h(t)))
    for mb, t in sorted(sizes, reverse=True):
        L.append("  %8s MB  %s" % (mb if mb >= 0 else "?", t))
    repos = sorted(h(os.path.dirname(g)) for g in glob.glob(os.path.join(HOME, "*", ".git")) + glob.glob(os.path.join(HOME, "*", "*", ".git")))
    L.append("  git repositories (skipped below, their history describes them): " + (", ".join(repos) or "none"))

    step("phone: scripts and programs (up to 60 s)")
    files = walk_home()
    sec("P2 scripts and programs outside repositories and builds (newest first, change date; %d found)" % len(files))
    scripts = []
    for p, mt in sorted(files, key=lambda x: -x[1])[:400]:
        if SECRET.search(p):
            continue
        scripts.append(p)
        L.append("  %s  %s" % (time.strftime("%Y-%m-%d %H:%M", time.localtime(mt)) if mt else "?", h(p)))
    J["scripts"] = [h(p) for p in scripts]

    step("phone: what starts by itself")
    sec("P3 what starts by itself")
    boot = os.path.join(HOME, ".termux/boot")
    L.append("-- ~/.termux/boot (Termux:Boot runs these when the phone starts)")
    for f in sorted(glob.glob(boot + "/*")) or []:
        L.append("  --- " + h(f))
        for line in read(f).splitlines():
            if line.strip() and not line.strip().startswith("#") and not SECRET.search(line):
                L.append("    " + line[:200])
    if not glob.glob(boot + "/*"):
        L.append("  (none)")
    for rc in (".bashrc", ".bash_profile", ".profile", ".zshrc"):
        t = read(os.path.join(HOME, rc))
        if t:
            L.append("-- ~/" + rc)
            for i, line in enumerate(t.splitlines(), 1):
                if re.search(r"meridian|llama|python|node |bash |sh |nohup|&\s*$|termux|alias|export PATH|cd ", line) and not SECRET.search(line):
                    L.append("  %d: %s" % (i, line[:200]))
    L.append("-- crontab"); L.append("  " + (run("crontab -l 2>/dev/null", 5).strip().replace("\n", "\n  ") or "(none)"))
    sv = os.path.join(os.environ.get("PREFIX", "/data/data/com.termux/files/usr"), "var/service")
    L.append("-- termux-services: " + (", ".join(sorted(os.listdir(sv))) if os.path.isdir(sv) else "(none)"))
    sc = [h(x) for x in glob.glob(os.path.join(HOME, ".shortcuts", "**", "*"), recursive=True) if os.path.isfile(x)]
    L.append("-- widget shortcuts: " + (", ".join(sc) or "(none)"))

    step("phone: what runs and listens")
    sec("P4 what runs now (Termux's own processes) and which ports listen")
    L.extend(["  " + x for x in run("ps -eo pid,etime,rss,args 2>/dev/null", 5).splitlines()[:80] if "ps -eo" not in x])
    ls = run("ss -ltnp 2>/dev/null || netstat -ltnp 2>/dev/null", 5).strip()
    L.append("-- listening TCP ports"); L.extend(["  " + x for x in (ls.splitlines()[:40] or ["(no ss or netstat: pkg install iproute2)"])])
    L.append("-- model ports answering /health")
    for p in (8080, 8081, 8082, 8083, 8085, 8086, 17331):
        r = run("curl -s -m 1 http://127.0.0.1:%d/health" % p, 3).strip()[:80]
        if r and not r.startswith("("):
            L.append("  %d: %s" % (p, r))

    step("phone: who refers to what")
    sec("P5 who refers to what (script -> paths, ports, models, scripts)")
    edges = {}
    for p in scripts:
        if not p.endswith((".sh", ".py", ".js", ".conf", ".service")):
            continue
        refs = sorted({x for x in REFS.findall(read(p)) if not SECRET.search(x)})[:25]
        if refs:
            edges[h(p)] = refs
            L.append("  %s -> %s" % (h(p), " ".join(refs)))
    J["refers"] = edges

    step("phone: models")
    sec("P6 models (.gguf)")
    gg = []
    for base in (HOME, "/sdcard/Download"):
        for d, dirs, files in os.walk(base):
            dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not os.path.isdir(os.path.join(d, x, ".git"))] if base == HOME else []
            gg += [os.path.join(d, f) for f in files if f.endswith(".gguf")]
    for f in sorted(set(gg)):
        try:
            L.append("  %7d MB  %s" % (os.path.getsize(f) // 1048576, h(f)))
        except OSError:
            pass
    sec("P7 files named like secrets (never opened)")
    n = 0
    for d, dirs, files in os.walk(HOME):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS and x != "models" and x != "storage" and not os.path.isdir(os.path.join(d, x, ".git"))]
        for f in files:
            if SECRET.search(f) or SECRET.search(d.replace(HOME, "")):
                L.append("  " + h(os.path.join(d, f))); n += 1
                if n >= 80:
                    break
        if n >= 80:
            break


def main():
    t0 = time.time()
    want_repo = "--phone" not in sys.argv
    want_phone = "--repo" not in sys.argv
    L.append("Meridian scan  %s" % time.strftime("%Y-%m-%d %H:%M:%S"))
    if want_repo:
        if IN_REPO:
            repo_part()
        else:
            L.append("(repository part skipped: run it from inside the repository)")
    if want_phone:
        phone_part()
    text = "\n".join(x for x in L if not KEYLIKE.search(x)) + "\n"
    stamp = time.strftime("%Y%m%d-%H%M%S")
    outd = os.path.join(HOME, ".meridian", "scan"); os.makedirs(outd, exist_ok=True)
    out = os.path.join(outd, "scan-%s.txt" % stamp)
    open(out, "w").write(text)
    json.dump(J, open(out[:-4] + ".json", "w"), indent=1)
    print("written: %s (%d lines, %.0f s)" % (out, text.count("\n"), time.time() - t0))
    if os.path.isdir("/sdcard/Download"):
        try:
            open("/sdcard/Download/meridian-scan-%s.txt" % stamp, "w").write(text)
            print("copy to send: /sdcard/Download/meridian-scan-%s.txt" % stamp)
        except OSError:
            pass


if __name__ == "__main__":
    main()
