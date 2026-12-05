#!/usr/bin/env python3
"""Meridian system map: reads every system/**/node-manifest.json and writes system/map.json.

    python3 tools/sysmap.py            write system/map.json
    python3 tools/sysmap.py --check    fail if a manifest is invalid or map.json is out of date (nothing written)

Checks, without any library: every field the schema (system/schema/node-manifest.schema.json) requires, its allowed
values, the id equals its folder name and is unique, the area equals the folder it sits in, every depends_on names a
node that exists, every folder with a manifest also has CONTEXT.md. Nothing here runs a node or connects anything:
the map only says what exists, who owns it and how far along it is.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SYS = os.path.join(ROOT, "system")
SCHEMA = json.load(open(os.path.join(SYS, "schema", "node-manifest.schema.json")))


def check(m, path):
    errs = []
    props = SCHEMA["properties"]
    for k in SCHEMA["required"]:
        if k not in m:
            errs.append("missing " + k)
    for k in m:
        if k not in props:
            errs.append("unknown field " + k)
    for k, p in props.items():
        if k not in m:
            continue
        v = m[k]
        if "const" in p and v != p["const"]:
            errs.append(k + " must be " + str(p["const"]))
        if "enum" in p and v not in p["enum"]:
            errs.append(k + " is " + repr(v) + ", not one of " + ", ".join(p["enum"]))
        if p.get("type") == "string" and not isinstance(v, str):
            errs.append(k + " must be text")
        if p.get("type") == "array" and not (isinstance(v, list) and all(isinstance(x, str) for x in v)):
            errs.append(k + " must be a list of text")
        if "pattern" in p and isinstance(v, str) and not re.match(p["pattern"], v):
            errs.append(k + " " + repr(v) + " is not a lowercase-dash id")
    folder = os.path.basename(os.path.dirname(path))
    area = os.path.relpath(os.path.dirname(os.path.dirname(path)), SYS).split(os.sep)[0]
    if m.get("id") != folder:
        errs.append("id " + repr(m.get("id")) + " is not its folder name " + repr(folder))
    if m.get("area") != area:
        errs.append("area " + repr(m.get("area")) + " is not the folder it sits in " + repr(area))
    if not os.path.isfile(os.path.join(os.path.dirname(path), "CONTEXT.md")):
        errs.append("no CONTEXT.md next to it")
    return errs


def build():
    nodes, errs = [], []
    for p in sorted(glob.glob(os.path.join(SYS, "*", "*", "node-manifest.json"))):
        rel = os.path.relpath(p, ROOT)
        try:
            m = json.load(open(p))
        except Exception as e:
            errs.append(rel + ": not JSON (" + str(e) + ")"); continue
        errs += [rel + ": " + x for x in check(m, p)]
        m["path"] = os.path.relpath(os.path.dirname(p), ROOT)
        nodes.append(m)
    ids = [n.get("id") for n in nodes]
    for i in sorted({x for x in ids if ids.count(x) > 1}):
        errs.append("id " + repr(i) + " is used twice")
    for n in nodes:
        for d in n.get("depends_on", []):
            if d not in ids:
                errs.append(n["path"] + ": depends_on " + repr(d) + " is no node")
    count = lambda key: {v: sum(1 for n in nodes if n.get(key) == v) for v in sorted({n.get(key) for n in nodes if n.get(key)})}
    m = {"schema": 1, "nodes": len(nodes), "by_status": count("status"), "by_area": count("area"), "by_owner": count("owner"),
         "map": [{k: n[k] for k in ("id", "name", "area", "owner", "kind", "isolation", "status", "path") if k in n} for n in nodes]}
    return m, errs


def main():
    m, errs = build()
    for e in errs:
        print("FAIL " + e)
    out = os.path.join(SYS, "map.json")
    text = json.dumps(m, indent=1, ensure_ascii=True) + "\n"
    if "--check" in sys.argv:
        old = open(out).read() if os.path.isfile(out) else ""
        if old != text:
            print("FAIL system/map.json is out of date: python3 tools/sysmap.py")
            errs.append("map")
        if not errs:
            print("ok   system map: %d nodes, %s" % (m["nodes"], ", ".join("%s %d" % kv for kv in m["by_status"].items())))
        sys.exit(1 if errs else 0)
    if errs:
        sys.exit(1)
    open(out, "w").write(text)
    print("wrote system/map.json: %d nodes, %s" % (m["nodes"], ", ".join("%s %d" % kv for kv in m["by_status"].items())))


if __name__ == "__main__":
    main()
