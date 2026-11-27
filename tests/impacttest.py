#!/usr/bin/env python3
"""tools/impact.py: a shared file reaches every app that loads it, an app's own file reaches that app, a port reaches its
owner and the apps it is for, and test helpers are never counted as tests.  python3 tests/impacttest.py"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
import impact  # noqa: E402

fails = 0
def ok(c, name, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + name + ("  | %s" % (x,) if x and not c else "")); fails += 0 if c else 1

r = impact.analyse(["shared/web/meridian-deck.js"], "HEAD")
ok(r["apps"] == sorted(impact.APPS) and "decktest.js" in r["tests"], "a shared file loaded by all five reaches all five, with its test", r)
r = impact.analyse(["apps/gaming/web/index.html"], "HEAD")
ok(r["apps"] == ["gaming"], "an app's own page reaches that app only", r["apps"])
ok(impact.port_reach("cmd.parallel", {"type": "cmd", "owner": "parallel"}) == {"parallel"} and impact.port_reach("evr.log", {"type": "evr", "owner": "core"}) == set(impact.APPS),
   "a command port reaches its app, the event log reaches every app")
r = impact.analyse(["shared/web/meridian-bus.js"], "HEAD")
ok(not set(r["tests"]) & {"bridges.js", "chrome.js", "chatseed.js", "README.md"}, "test helpers are not tests", r["tests"])
print("all ok" if not fails else "%d FAILED" % fails); sys.exit(1 if fails else 0)
