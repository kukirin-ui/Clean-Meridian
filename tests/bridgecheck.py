"""2.5.1: the bridge contract of Chat, Gaming, Parallel and NullCloud. Every window.<Bridge>.method(...) call in an app's web files
(out/assets/<www dir>, .js and .html, also through a local alias like var P = W.MeridianPhone) must be a @JavascriptInterface
method of the class that app registers under that name (smali addJavascriptInterface in apktool-decoded, or the build-time Java
that tools/build-app.sh compiles into it). A bridge the app never registers is listed once as a note (the page checks for it).
No phone, no build needed.   python3 tests/bridgecheck.py
With --dead it also lists every registered @JavascriptInterface method that no page of that app calls (report only, never fails):
"no caller" = the name is not in the app's web files at all; "named only" = the name is there but not as a bridge call (maybe a
dynamic call like P[name](), check by hand).   python3 tests/bridgecheck.py --dead"""
import collections, glob, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(ROOT, "apps")
# app: (source folder, web folder, MeridianAsync / CoreAsync compiled in) - the same table as tools/build-app.sh
APPS = {"chat": ("chat", "www", 1), "gaming": ("gaming", "www_gaming", 1),
        "parallel": ("parallel", "www_parallel", 1), "nullcloud": ("nullcloud", "www_nullcloud", 0)}
JSI = "Landroid/webkit/JavascriptInterface;"
# Calls a shared page snippet makes only when the method is there; the app does not need it.
OPTIONAL = {("nullcloud", "MeridianPhone", "startJob"): "the shared Termux auto-link shim returns when there is no startJob",
            ("nullcloud", "MeridianPhone", "jobStatus"): "the shim reads it only after startJob is there",
            ("nullcloud", "MeridianPhone", "appId"): "the Termux setup line uses the app id when the bridge has it",
            ("nullcloud", "MeridianPhone", "clip"): "Connect copies with clip, else copy, else the web clipboard",
            ("nullcloud", "MeridianPhone", "openTermux"): "Connect opens Termux with openTermux, else NC.openApp",
            ("chat", "MeridianPhone", "copy"): "Connect copies with clip, else copy",
            ("nullcloud", "MeridianPhone", "open"): "meridian-links.js opens with MeridianWeb (Port, every 3.0.00 app); older builds' open is tried only when it is there",
            ("nullcloud", "NC", "openUrl"): "meridian-links.js: an older NullCloud's openUrl, tried only when it is there (MeridianWeb comes first)",
            ("gaming", "MeridianPhone", "copy"): "Connect copies with clip, else copy",
            ("parallel", "MeridianPhone", "webGet"): "meridian-cards.js opens the source page through Core (MeridianJobs) when the app has no webGet",
            ("nullcloud", "NC", "version"): "mshell.js reads the version from MeridianPhone first and tries NC.version only when it is there",
            ("nullcloud", "MeridianPhone", "webGet"): "meridian-cards.js opens the source page through Core (MeridianJobs) when the app has no webGet"}
# 2.6.58: meridian-priv.js (shared) and the apps' own core checks try the older bridge names only when they are there
# (if (X && X.m) / try): MeridianAsync first, then MeridianPhone.coreElevationState / coreRun, then MeridianCoreLink.coreState / coreRun
for _a in ("chat", "gaming", "parallel", "nullcloud"):
    for _b, _m in (("MeridianPhone", "coreElevationState"), ("MeridianPhone", "coreRun"), ("MeridianCoreLink", "coreState"), ("MeridianCoreLink", "coreRun")):
        OPTIONAL[(_a, _b, _m)] = "older Core bridge name, called only when the bridge has it (meridian-priv.js)"
fails = 0
def ok(c, n, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + n + (("  | " + str(x)) if x != "" else "")); fails += 0 if c else 1

def smali_classes(src):
    """class descriptor -> (super, set of @JavascriptInterface methods)"""
    out = {}
    for f in glob.glob(os.path.join(S, src, "android/smali*/**/*.smali"), recursive=True):
        t = open(f, errors="ignore").read()
        c = re.search(r"^\.class [^\n]*?(L[^;\s]+;)", t, re.M); sp = re.search(r"^\.super (L[^;\s]+;)", t, re.M)
        ms = {m.group(1) for m in re.finditer(r"^\.method [^\n]*? ([\w$]+)\([^\n]*\n(.*?)^\.end method", t, re.S | re.M) if JSI in m.group(2)}
        out[c.group(1)] = (sp.group(1) if sp else None, ms)
    return out

def java_files(src, core):
    d = [os.path.join(ROOT, "shared/java/port"), os.path.join(S, src, "build-java")] + ([os.path.join(ROOT, "shared/java/coreasync")] if core else [])
    return [f for p in d for f in glob.glob(p + "/**/*.java", recursive=True)]

def java_methods(t):
    return set(re.findall(r"@(?:android\.webkit\.)?JavascriptInterface\s+(?:@\w+\s+)*public\s+(?:static\s+)?(?:final\s+)?[\w<>\[\],.? ]+?\s+(\w+)\s*\(", t))

def registered(src, core):
    """bridge name -> set of methods, from the app's addJavascriptInterface calls"""
    cls = smali_classes(src); reg = {}
    def smethods(d):
        ms = set()
        while d in cls: ms |= cls[d][1]; d = cls[d][0]
        return ms
    for f in glob.glob(os.path.join(S, src, "android/smali*/**/*.smali"), recursive=True):
        lines = open(f, errors="ignore").read().split("\n")
        for i, l in enumerate(lines):
            if "WebView;->addJavascriptInterface(" not in l: continue
            back = lines[max(0, i - 20):i]
            name = [re.search(r'const-string \w+, "(\w+)"', b).group(1) for b in back if re.search(r'const-string \w+, "(\w+)"', b)]
            inst = [re.search(r"new-instance \w+, (L[^;]+;)", b).group(1) for b in back if "new-instance" in b]
            if name and inst: reg[name[-1]] = smethods(inst[-1])
    jf = java_files(src, core); jt = {os.path.basename(f)[:-5]: open(f, errors="ignore").read() for f in jf}
    for t in jt.values():
        for m in re.finditer(r'addJavascriptInterface\(\s*new (\w+)\(.*?"(\w+)"\s*\)', t): reg[m.group(2)] = java_methods(jt.get(m.group(1), ""))
        for m in re.finditer(r'Class\.forName\("([\w.]+)"\).*?addJavascriptInterface\(\w+,\s*"(\w+)"\)', t):
            k = m.group(1).split(".")[-1]
            if k in jt: reg[m.group(2)] = java_methods(jt[k])
    return reg

BRIDGES = r"(?:MeridianPhone|NC|MeridianCoreLink|MeridianAsync|MeridianElevate|MeridianBrain|MeridianFamily|MeridianFamilyRun|MeridianData|MeridianWork|MeridianImport|MeridianGames|MeridianStudio)"
def web_text(web):
    return "\n".join(open(f, errors="ignore").read() for f in glob.glob(os.path.join(ROOT, "out/assets", web, "**/*"), recursive=True) if f.endswith((".js", ".html")))

def calls(web):
    c = collections.defaultdict(set)
    for f in glob.glob(os.path.join(ROOT, "out/assets", web, "**/*"), recursive=True):
        if not f.endswith((".js", ".html")): continue
        t = open(f, errors="ignore").read()
        t = re.sub(r"/\*.*?\*/", " ", t, flags=re.S); t = re.sub(r"(^|[\s;{}])//[^\n]*", r"\1", t)   # comments are not calls
        rel = os.path.relpath(f, ROOT)
        for m in re.finditer(r"(?<![\w.$])(?:window\.|W\.)?(" + BRIDGES + r")\??\.(\w+)\s*\(", t): c[(m.group(1), m.group(2))].add(rel)
        for a in re.finditer(r"(?:var|let|const)\s+(\w+)\s*=\s*(?:window|W)\.(" + BRIDGES + r")\b\s*(?:\|\|\s*null\s*)?;", t):
            if a.group(1) == a.group(2): continue
            # 2.6.58: an alias counts until the same name is declared again (var P = W.MeridianPremium later in the page is
            # another object, not MeridianPhone)
            nxt = re.compile(r"(?:var|let|const)\s+" + re.escape(a.group(1)) + r"\s*=").search(t, a.end())
            region = t[a.end():nxt.start() if nxt else len(t)]
            for m in re.finditer(r"(?<![\w.$])" + a.group(1) + r"\??\.(\w+)\s*\(", region): c[(a.group(2), m.group(1))].add(rel)
    return c

for app, (src, web, core) in APPS.items():
    reg = registered(src, core); cs = calls(web)
    ok("MeridianPhone" in reg and len(reg["MeridianPhone"]) > 5, app + ": MeridianPhone is registered", len(reg.get("MeridianPhone", ())))
    miss = sorted((b, m, ", ".join(sorted(f))) for (b, m), f in cs.items() if b in reg and m not in reg[b] and (app, b, m) not in OPTIONAL)
    ok(not miss, app + ": every bridge call in " + web + " has a @JavascriptInterface method (" + str(len(cs)) + " calls)", "; ".join("%s.%s in %s" % x for x in miss))
    absent = sorted({b for (b, m) in cs if b not in reg})
    if absent: print("note " + app + ": not registered in this app (pages check first): " + ", ".join(absent))
    if "--dead" in sys.argv:
        wt = web_text(web)
        for b in sorted(reg):
            for m in sorted(reg[b]):
                if (b, m) in cs: continue
                print("dead %s: %s.%s  | %s" % (app, b, m, "named only" if re.search(r"\b" + m + r"\b", wt) else "no caller"))
sys.exit(1 if fails else 0)
