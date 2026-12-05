#!/usr/bin/env python3
"""Meridian scan: one read-only report of how Meridian is connected, in the repository and on the phone.

    python3 system/os/inventory-to-manifests/src/scan.py              both parts
    python3 system/os/inventory-to-manifests/src/scan.py --repo       only the repository part
    python3 system/os/inventory-to-manifests/src/scan.py --phone      only the phone part
    python3 system/os/inventory-to-manifests/src/scan.py --trace      only the trace (below)
    python3 system/os/inventory-to-manifests/src/scan.py --copy       the trace, plus a copy of every reached script

It changes nothing, moves nothing, deletes nothing. It prints a line per step, so it never looks stuck, and every step
has a time limit. Report: ~/.meridian/scan/scan-<time>.txt (+ .json), and a copy in /sdcard/Download to send.

Repository (when run inside it): typed ports from docs/ports.json ({app} ports expanded per app) by declared owner with
the apps whose files mention each one; bridges per app from the real registrations (the Phase 0 inventory); features
no port or bridge name shows (a keyword scan of each app's own files: do-not-disturb, heat, cluster, FPS, clocks,
battery, notifications, ADB, Termux, local models); model endpoints.

Phone: home folders and sizes; scripts and programs outside any git repository and build folder (newest first, change
date; Android keeps no access times); what starts by itself (Termux:Boot, shell rc files, cron, termux-services,
widget shortcuts); what runs now and which ports listen; who refers to which path, port, model or script; the models.
Trace: starts from what is alive (Termux processes with their files, open files and working folders; Termux:Boot,
shell start files, cron, termux-services, widget shortcuts; home paths the apps and knowledge/pack name) and follows
every home path and called script, file by file, through code and configuration only (history, logs, data, notes,
build caches, the repository and shared storage are reached but never followed). Then each home folder gets a verdict (RUNS NOW, STARTS BY ITSELF,
APPS EXPECT, NOT REACHED) and an outside description (files, kinds, git remote and last commit, package name, title).
NOT REACHED is a candidate for removal, never proof: a script run by hand reaches nothing. --copy copies the reached
files (not secrets, models, files over 20 MB or files inside git repositories) to ~/.meridian/salvage/<time>/ with
WHY.txt; the originals stay where they are. In the repository, T6 says for each reached file whether the repository
has the same file, a different one with that name, or none (ADR-0016: what Meridian needs ships in the repository).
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


# ---------------------------------------------------------------- trace
HOME_RX = re.compile(r"(?:~|\$HOME|\$\{HOME\}|/data/data/com\.termux/files/home)(/[A-Za-z0-9._/@+-]+)")
CALL_RX = re.compile(r"(?:^|[\s;&|(`'\"=])(?:sh|bash|zsh|python3?|node|source|exec|nohup|\.)\s+(?:-[A-Za-z-]+\s+)*([A-Za-z0-9._/@+-]+\.(?:sh|py|js|mjs))\b|(?:^|[\s;&|(`'\"])(\./[A-Za-z0-9._/@+-]+)")
CD_RX = re.compile(r"\bcd\s+[\"']?((?:~|\$HOME|\$\{HOME\}|/data/data/com\.termux/files/home)/[A-Za-z0-9._/@+-]+)")
NOISE_TOP = {".cache", ".npm", ".gradle", ".cargo", ".rustup", ".local", "storage", ".termux"}
KINDS = ("runs now", "starts by itself", "apps expect")


def _home(path_tail):
    return os.path.normpath(HOME + path_tail.rstrip(".,;:)'\"`"))


def _text(p):
    """a small text file's content; binaries, big files and secret names give ''"""
    if SECRET.search(p) or not os.path.isfile(p):
        return ""
    try:
        if os.path.getsize(p) > MAX_FILE:
            return ""
        with open(p, "rb") as f:
            b = f.read()
        return "" if b"\0" in b[:4096] else b.decode("utf-8", "ignore")
    except OSError:
        return ""


def _refs(p, t):
    """paths a file names: home paths, and scripts it calls relative to its own folder or a folder it cds into"""
    out = {_home(m) for m in HOME_RX.findall(t)}
    bases = [os.path.dirname(p)] + [_home(HOME_RX.match(c).group(1)) for c in CD_RX.findall(t) if HOME_RX.match(c)]
    for a, b in CALL_RX.findall(t):
        c = a or b
        if c.startswith("/"):
            out.add(os.path.normpath(c)); continue
        for base in bases:
            q = os.path.normpath(os.path.join(base, c))
            if os.path.exists(q):
                out.add(q); break
        else:
            out.add(os.path.normpath(os.path.join(bases[0], c)))
    return {x for x in out if x.startswith(HOME) and x != HOME}


def trace_roots():
    """where Meridian is alive: processes now, what starts by itself, paths the apps use in Termux"""
    roots = []                                    # (path, kind, why)
    me = os.getpid()
    pids = [d for d in os.listdir("/proc") if d.isdigit()] if os.path.isdir("/proc") else []
    for pid in pids:
        if int(pid) in (me, os.getppid()):
            continue
        try:
            args = [a for a in open("/proc/%s/cmdline" % pid, "rb").read().decode("utf-8", "ignore").split("\0") if a]
        except OSError:
            continue
        if not args or os.path.basename(args[0]).lstrip("-") in ("bash", "sh", "zsh", "login", "ps", "ss") and len(args) == 1:
            continue
        try:
            cwd = os.readlink("/proc/%s/cwd" % pid)
        except OSError:
            cwd = HOME
        why = "pid %s: %s" % (pid, " ".join(args)[:120])
        try:
            exe = os.readlink("/proc/%s/exe" % pid)
            if exe.startswith(HOME):
                roots.append((exe, KINDS[0], why))
        except OSError:
            pass
        for a in args:
            for v in (a.split("=", 1)[-1],):
                q = v if v.startswith("/") else os.path.join(cwd, v)
                if v and not v.startswith("-") and os.path.exists(q) and os.path.normpath(q).startswith(HOME) and os.path.normpath(q) != HOME:
                    roots.append((os.path.normpath(q), KINDS[0], why))
        try:
            for fd in os.listdir("/proc/%s/fd" % pid)[:300]:
                try:
                    t = os.readlink("/proc/%s/fd/%s" % (pid, fd))
                except OSError:
                    continue
                if t.startswith(HOME + "/") and os.path.isfile(t):
                    roots.append((t, KINDS[0], why + " (open file)"))
        except OSError:
            pass
    for f in glob.glob(os.path.join(HOME, ".termux/boot/*")):
        roots.append((f, KINDS[1], "Termux:Boot"))
    for rc in (".bashrc", ".bash_profile", ".profile", ".zshrc"):
        if os.path.isfile(os.path.join(HOME, rc)):
            roots.append((os.path.join(HOME, rc), KINDS[1], "shell start file"))
    cron = run("crontab -l 2>/dev/null", 5)
    if cron.strip() and not cron.startswith("("):
        for x in _refs(HOME, cron):
            roots.append((x, KINDS[1], "crontab"))
    sv = os.path.join(os.environ.get("PREFIX", "/data/data/com.termux/files/usr"), "var/service")
    for f in glob.glob(os.path.join(sv, "*", "run")):
        for x in _refs(f, read(f)):
            roots.append((x, KINDS[1], "termux-services " + os.path.basename(os.path.dirname(f))))
    for f in glob.glob(os.path.join(HOME, ".shortcuts", "**", "*"), recursive=True):
        if os.path.isfile(f):
            roots.append((f, KINDS[1], "widget shortcut"))
    expected = collections.defaultdict(set)
    if IN_REPO:
        for base in ("apps", "shared/web", "knowledge/pack"):
            for d, dirs, files in os.walk(os.path.join(REPO, base)):
                dirs[:] = [x for x in dirs if x not in SKIP_DIRS and x not in ("build", "img", "test")]
                for f in files:
                    if f.endswith((".js", ".html", ".java", ".kt", ".smali", ".sh", ".py", ".json")):
                        p = os.path.join(d, f)
                        for m in HOME_RX.findall(read(p)):
                            q = _home(m)
                            if "$" not in q and q != HOME:
                                expected[q].add(os.path.relpath(p, REPO))
        for q, src in expected.items():
            if os.path.exists(q):
                roots.append((q, KINDS[2], "named in " + ", ".join(sorted(src)[:3]) + (" +%d" % (len(src) - 3) if len(src) > 3 else "")))
    return roots, expected


def _describe(d, limit_s=6):
    """what a folder is, from the outside: counts, kinds, git, package name, title line, newest change"""
    t0, n, ext, newest, mer, sec_n = time.time(), 0, collections.Counter(), 0, 0, 0
    for dd, dirs, files in os.walk(d):
        if time.time() - t0 > limit_s:
            n = -n; break
        dirs[:] = [x for x in dirs if x not in (".git", "node_modules", "__pycache__")]
        for f in files:
            n += 1
            ext[os.path.splitext(f)[1].lower() or "(none)"] += 1
            if "meridian" in (dd + f).lower():
                mer += 1
            if SECRET.search(f):
                sec_n += 1
            try:
                newest = max(newest, os.path.getmtime(os.path.join(dd, f)))
            except OSError:
                pass
    info = {"files": n if n >= 0 else "%d+ (stopped)" % -n, "kinds": ", ".join("%s %d" % kv for kv in ext.most_common(5)),
            "newest": time.strftime("%Y-%m-%d", time.localtime(newest)) if newest else "?", "meridian_names": mer, "secret_names": sec_n}
    if os.path.isdir(os.path.join(d, ".git")):
        info["git"] = " ".join(x for x in (run("git -C '%s' remote get-url origin 2>/dev/null" % d, 5).strip(),
                                          run("git -C '%s' branch --show-current 2>/dev/null" % d, 5).strip(),
                                          run("git -C '%s' log -1 --format=%%cd --date=short 2>/dev/null" % d, 5).strip()) if x) or "(no commits)"
    for pk, rx in (("package.json", r'"name"\s*:\s*"([^"]+)"'), ("pyproject.toml", r'^name\s*=\s*"([^"]+)"'), ("CMakeLists.txt", r"project\s*\(\s*([A-Za-z0-9_.-]+)")):
        m = re.search(rx, read(os.path.join(d, pk)), re.M)
        if m:
            info["package"] = "%s (%s)" % (m.group(1), pk)
    for rd in ("README.md", "README", "readme.md", "README.txt"):
        t = [x.strip("# ").strip() for x in read(os.path.join(d, rd)).splitlines() if x.strip()]
        if t:
            info["title"] = t[0][:100]; break
    return info


FOLLOW_EXT = (".sh", ".bash", ".py", ".js", ".mjs", ".conf", ".service", ".env", ".toml", ".yaml", ".yml", ".properties")


def _follow(p):
    """only code and configuration lead on: history, logs, data, notes and build caches only mention paths, and the
    repository and shared storage describe themselves"""
    if p.startswith(REPO + os.sep) and IN_REPO or p.startswith(os.path.join(HOME, "storage") + os.sep):
        return False
    if os.path.isdir(p):
        return True
    b = os.path.basename(p)
    if b in (".bashrc", ".bash_profile", ".profile", ".zshrc", "crontab"):
        return True
    if b.endswith(FOLLOW_EXT):
        return True
    return "." not in b and os.access(p, os.X_OK)


def trace_part(copy=False):
    """follow every chain from what runs, what starts and what the apps use; say which home folders it reaches.
    A folder nothing reaches is a candidate, never proof: a script run by hand now and then reaches nothing."""
    h = lambda p: p.replace(HOME, "~", 1)
    step("trace: roots (processes, start files, paths the apps use)")
    roots, expected = trace_roots()
    seen, why, kind_of, missing = {}, {}, collections.defaultdict(set), collections.defaultdict(set)
    q = collections.deque()
    for p, k, w in roots:
        kind_of[p].add(k)
        if p not in seen:
            seen[p] = 0; why[p] = w; q.append(p)
    step("trace: following chains (up to 90 s)")
    t0 = time.time()
    while q and time.time() - t0 < 90 and len(seen) < 6000:
        p = q.popleft()
        if seen[p] >= 8 or not _follow(p):
            continue
        if os.path.isdir(p):                      # a named folder: its own scripts, one level, not everything below
            if os.path.isdir(os.path.join(p, ".git")):
                continue                          # a repository: its history describes it
            try:
                kids = sorted(os.path.join(p, x) for x in os.listdir(p) if x.endswith((".sh", ".py", ".js", ".json", ".conf")))[:50]
            except OSError:
                kids = []
            for r in kids:
                if os.path.isfile(r) and not SECRET.search(r):
                    kind_of[r] |= kind_of[p]
                    if r not in seen:
                        seen[r] = seen[p] + 1; why[r] = "inside " + h(p) + "/"; q.append(r)
            continue
        for r in sorted(_refs(p, _text(p))):
            if not os.path.exists(r):
                missing[r].add(p); continue
            kind_of[r] |= kind_of[p]
            if r not in seen:
                seen[r] = seen[p] + 1; why[r] = h(p); q.append(r)
    J["trace"] = {"reached": {h(p): {"why": why[p], "how": sorted(kind_of[p])} for p in seen}, "missing": {h(k): sorted(h(x) for x in v) for k, v in missing.items()}}

    sec("T1 roots: where Meridian is alive (%d)" % len(roots))
    for k in KINDS:
        first = {}
        for p, kk, w in roots:
            if kk == k:
                first.setdefault(h(p), w)
        rs = sorted(first.items())
        L.append("-- %s (%d)" % (k, len(rs)))
        for p, w in rs[:60]:
            L.append("  %s  <- %s" % (p, w))
        if len(rs) > 60:
            L.append("  ... +%d" % (len(rs) - 60))

    top = lambda p: os.path.relpath(p, HOME).split(os.sep)[0]
    by_top = collections.defaultdict(list)
    for p in seen:
        by_top[top(p)].append(p)
    sec("T2 what the chains reach, per home folder (file <- who names it)")
    for t in sorted(by_top):
        ks = set().union(*(kind_of[p] for p in by_top[t]))
        L.append("-- ~/%s  (%d; %s)" % (t, len(by_top[t]), ", ".join(k for k in KINDS if k in ks)))
        for p in sorted(by_top[t])[:40]:
            L.append("  %s%s  <- %s" % (h(p), "/" if os.path.isdir(p) else "", why[p]))
        if len(by_top[t]) > 40:
            L.append("  ... +%d" % (len(by_top[t]) - 40))

    sec("T3 named but absent (a broken chain, or a file made at run time)")
    for r in sorted(missing)[:120]:
        L.append("  %s  <- %s" % (h(r), ", ".join(sorted(h(x) for x in missing[r])[:3])))
    gone = sorted(k for k in expected if not os.path.exists(k))
    L.append("-- paths the apps name that are not on this phone (%d; many are made on first use)" % len(gone))
    for k in gone[:80]:
        L.append("  %s  <- %s" % (h(k), sorted(expected[k])[0]))

    step("trace: describing each home folder (a few seconds each)")
    sec("T4 every home folder: reached or not, and what it is from the outside (never proof of use or of no use)")
    J["folders"] = {}
    tops = sorted(x for x in os.listdir(HOME) if os.path.isdir(os.path.join(HOME, x)) and x not in NOISE_TOP)
    for t in tops:
        ks = set().union(*(kind_of[p] for p in by_top.get(t, []))) if by_top.get(t) else set()
        verdict = next((k.upper() for k in KINDS if k in ks), "NOT REACHED")
        info = _describe(os.path.join(HOME, t))
        J["folders"][t] = dict(info, verdict=verdict, reached=len(by_top.get(t, [])))
        L.append("-- ~/%s: %s (%d reached)" % (t, verdict, len(by_top.get(t, []))))
        L.append("  files %s, newest %s, kinds: %s" % (info["files"], info["newest"], info["kinds"] or "-"))
        for k in ("git", "package", "title"):
            if info.get(k):
                L.append("  %s: %s" % (k, info[k]))
        if info["meridian_names"] or info["secret_names"]:
            L.append("  names with 'meridian': %d, secret-like names (not opened): %d" % (info["meridian_names"], info["secret_names"]))

    if IN_REPO:
        step("trace: comparing reached files with the repository")
        import hashlib
        digest = lambda f: hashlib.sha1(open(f, "rb").read()).hexdigest()
        names = collections.defaultdict(list)
        for d, dirs, files in os.walk(REPO):
            dirs[:] = [x for x in dirs if x not in SKIP_DIRS and x != "build"]
            for f in files:
                names[f].append(os.path.join(d, f))
        sec("T6 reached files and the repository (ADR-0016: what Meridian needs ships in the repository)")
        rows = {"same": [], "differs": [], "not in repository": []}
        for p in sorted(seen):
            if not os.path.isfile(p) or p.startswith(REPO + os.sep) or SECRET.search(p) or p.endswith(".gguf") or os.path.getsize(p) > 20 * 1048576:
                continue
            if os.path.basename(p) in (".bashrc", ".bash_profile", ".profile", ".zshrc") or not _follow(p) and not os.access(p, os.X_OK):
                continue                          # logs, pids, history and data are not shipped
            tail = os.path.join(*os.path.normpath(p).split(os.sep)[-2:])
            cands = [c for c in names.get(os.path.basename(p), [])   # same name AND same folder name, or the pack it came from
                     if c.endswith(os.sep + tail) or os.sep + "knowledge" + os.sep + "pack" + os.sep in c]
            try:
                d0 = digest(p)
                same = [c for c in cands if os.path.getsize(c) == os.path.getsize(p) and digest(c) == d0]
            except OSError:
                continue
            key = "same" if same else "differs" if cands else "not in repository"
            rows[key].append((h(p), os.path.relpath((same or cands or [p])[0], REPO) if cands else ""))
        J["vs_repo"] = rows
        for k in ("not in repository", "differs", "same"):
            L.append("-- %s (%d)" % (k, len(rows[k])))
            for a, b in rows[k][:150]:
                L.append("  %s%s" % (a, ("  = " if k == "same" else "  ~ ") + b if b else ""))

    if copy:
        step("trace: copying reached scripts (copies only)")
        stamp = time.strftime("%Y%m%d-%H%M%S")
        dst = os.path.join(HOME, ".meridian", "salvage", stamp)
        n, skipped = 0, []
        for p in sorted(seen):
            if not os.path.isfile(p) or p.startswith(os.path.join(HOME, ".meridian", "salvage")):
                continue
            inside_repo = any(os.path.isdir(os.path.join(a, ".git")) for a in [os.path.dirname(p)] + [os.path.join(HOME, *os.path.relpath(p, HOME).split(os.sep)[:i]) for i in range(1, 4)])
            if SECRET.search(p) or p.endswith(".gguf") or os.path.getsize(p) > 20 * 1048576 or inside_repo:
                skipped.append(h(p)); continue
            o = os.path.join(dst, os.path.relpath(p, HOME))
            os.makedirs(os.path.dirname(o), exist_ok=True)
            with open(p, "rb") as a, open(o, "wb") as b:
                b.write(a.read())
            n += 1
        os.makedirs(dst, exist_ok=True)
        open(os.path.join(dst, "WHY.txt"), "w").write("".join("%s <- %s [%s]\n" % (h(p), why[p], ", ".join(sorted(kind_of[p]))) for p in sorted(seen)))
        sec("T5 copy of what the chains reach")
        L.append("  %d files copied to %s (with WHY.txt); not copied: secrets, models, files over 20 MB, files inside git repositories (%d)" % (n, h(dst), len(skipped)))


def main():
    t0 = time.time()
    picked = {a for a in ("--repo", "--phone", "--trace") if a in sys.argv} | ({"--trace"} if "--copy" in sys.argv else set())
    want_repo = not picked or "--repo" in picked
    want_phone = not picked or "--phone" in picked
    want_trace = not picked or "--trace" in picked
    L.append("Meridian scan  %s" % time.strftime("%Y-%m-%d %H:%M:%S"))
    if want_repo:
        if IN_REPO:
            repo_part()
        else:
            L.append("(repository part skipped: run it from inside the repository)")
    if want_phone:
        phone_part()
    if want_trace:
        trace_part(copy="--copy" in sys.argv)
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
