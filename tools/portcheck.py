#!/usr/bin/env python3
"""CI guard for the port bus (docs/ports.json). Fails when an app's code:
  - publishes or takes a port it does not own (MeridianBus.publish / take with a literal name)
  - sends, logs or subscribes to a port that is not declared
  - writes a port namespace directly through MeridianData (only MeridianBus may, so Core's rules apply)
  - uses one of the retired shared names (brain, family, inbox.*, work.*, doctor, gaming, core): they moved to ports
Names built at run time (e.g. "tlm.app." + me.id) are checked by Core at run time (PortRules) instead.

  python3 tools/portcheck.py"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS = ["chat", "gaming", "parallel", "nullcloud", "core"]
RETIRED = re.compile(r"""MeridianData\.(put|add|putIf|del|clear|get|list|watch)\(\s*["'](brain|family|inbox\.[a-z]*|work\.[a-z]*|doctor|gaming)["']|MeridianData\.(get|watch)\(\s*["']core["']""")
RAW_PORT = re.compile(r"""MeridianData\.(put|add|putIf|del|clear)\(\s*["']port\.""")
CALL = re.compile(r"""MeridianBus\.(publish|send|take|subscribe|read|inbox)\(\s*["']([a-z.]+)["']""")


def ports():
    with open(os.path.join(ROOT, "docs", "ports.json")) as f:
        t = json.load(f)
    out = {}
    for name, p in t["ports"].items():
        for a in (t["apps"] if "{app}" in name else [None]):
            out[name.replace("{app}", a) if a else name] = p["owner"].replace("{app}", a) if a else p["owner"]
    return out


def sources(app):
    base = os.path.join(ROOT, "apps", app, "web")
    for dp, _, fs in os.walk(base):
        for f in fs:
            if f.endswith((".js", ".html")):
                yield os.path.join(dp, f)


def main():
    P = ports()
    errs = []
    files = [(a, f) for a in APPS for f in sources(a)] + [("*", os.path.join(ROOT, "shared/web", f)) for f in os.listdir(os.path.join(ROOT, "shared/web")) if f.endswith(".js")]
    for app, path in files:
        rel = os.path.relpath(path, ROOT)
        try:
            text = open(path, encoding="utf-8").read()
        except UnicodeDecodeError:
            continue
        for n, line in enumerate(text.split("\n"), 1):
            for m in RETIRED.finditer(line):
                errs.append("%s:%d uses the retired name %s; use its port (docs/ports.json)" % (rel, n, m.group(2) or "core"))
            if RAW_PORT.search(line) and not rel.endswith("meridian-bus.js"):
                errs.append("%s:%d writes a port through MeridianData; use MeridianBus so Core's rules apply" % (rel, n))
            for m in CALL.finditer(line):
                op, name = m.group(1), m.group(2)
                if name.endswith("."):
                    continue                      # built at run time: Core checks it
                if name not in P:
                    errs.append("%s:%d %s on undeclared port %s" % (rel, n, op, name))
                elif op in ("publish", "take") and app != "*" and P[name] not in (app, "*"):
                    errs.append("%s:%d %s %s from %s, but the owner is %s" % (rel, n, op, name, app, P[name]))
    if errs:
        print("\n".join(errs))
        sys.exit("portcheck: %d problem(s)" % len(errs))
    print("portcheck ok (%d files)" % len(files))


if __name__ == "__main__":
    main()
