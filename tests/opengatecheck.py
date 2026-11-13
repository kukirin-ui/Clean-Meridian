#!/usr/bin/env python3
"""F-09: the smali gate at the start of each open/openUrl bridge method has the right branch direction.
allowOpen*/launchPackage only run in Java tests, so this walks the smali itself. Run: python3 tests/opengatecheck.py"""
import re, sys, glob
base = "apps/%s/android/smali*/com/meridian/%s/"
APPS = [("chat", "shell", "MainActivity$Deck.smali", "open", "allowOpen", False),
        ("gaming", "shell", "MainActivity$Deck.smali", "open", "allowOpen", False),
        ("parallel", "shell", "MainActivity$Deck.smali", "open", "allowOpenOrPackage", True),
        ("nullcloud", "nullcloud", "MainActivity$Bridge.smali", "openUrl", "allowOpen", False)]
fails = n = 0
def ok(name, cond):
    global fails, n
    n += 1
    print(("ok   " if cond else "FAIL ") + name)
    if not cond: fails += 1
for app, pk, cls, meth, gate, pkg in APPS:
    files = glob.glob(base % (app, pk) + cls)
    ok(app + " " + cls + " found", len(files) == 1)
    if len(files) != 1: continue
    s = open(files[0]).read()
    m = re.search(r"\.method public " + meth + r"\(Ljava/lang/String;\)V(.*?)\.end method", s, re.S)
    ok(app + " " + meth + "() found", m is not None)
    if not m: continue
    code = [l.strip() for l in m.group(1).splitlines() if l.strip() and not l.strip().startswith(".")]
    i = next((k for k, l in enumerate(code) if l.startswith("invoke-static")), -1)
    # gate: allowed (true) jumps over return-void, blocked (false) returns
    ok(app + " first call is NavGuard." + gate, i == 0 and ("NavGuard;->" + gate + "(") in code[0])
    ok(app + " gate: if-nez jumps to body, else return-void",
       i == 0 and code[1].startswith("move-result v") and code[2].startswith("if-nez ") and code[3] == "return-void")
    lp = [k for k, l in enumerate(code) if "NavGuard;->launchPackage(" in l]
    if pkg:
        ok(app + " launchPackage called once", len(lp) == 1)
        if len(lp) == 1:
            k = lp[0]
            # launched (true) returns, not a package (false) jumps to the https/mailto body
            ok(app + " launchPackage: if-eqz jumps to body, else return-void",
               code[k + 1].startswith("move-result v") and code[k + 2].startswith("if-eqz ") and code[k + 3] == "return-void")
    else:
        ok(app + " no launchPackage", not lp)
print("opengatecheck: all %d ok" % n if fails == 0 else "opengatecheck: %d of %d failed" % (fails, n))
sys.exit(1 if fails else 0)
