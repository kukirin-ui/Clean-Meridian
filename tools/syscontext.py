#!/usr/bin/env python3
"""Writes the header of each node's CONTEXT.md from its node-manifest.json, so the two never disagree.

    python3 tools/syscontext.py            rewrite the headers (everything from "## Inputs" down is kept as written)
    python3 tools/syscontext.py --check    fail if a header is out of date

Header = title, summary, one line of owner, product, kind, status, evidence, access and isolation, then where it is
today (repository paths) and notes. A node's Inputs, Process and Outputs sections are the author's and are never touched.
"""
import glob, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEEP = "## Inputs"
PLACEHOLDER = "## Inputs\n\nTo be defined when the whole structure is agreed.\n\n## Process\n\nTo be defined when the whole structure is agreed.\n\n## Outputs\n\nTo be defined when the whole structure is agreed.\n"


def header(m):
    ev = m["evidence"]
    where = "\n".join("- " + s["repo"] + ": " + s["path"] for s in m["source_paths"]) or "- nothing yet"
    lines = ["# " + m["name"], "", m["summary"], "",
             "- Owner: %s · product: %s · kind: %s" % (m["owner"], m["product_app"] or "none", m["kind"]),
             "- Status: %s · evidence: %s (%s) · access: %s · isolation: %s" % (m["status"], ev["level"], ev["method"], m["access"], m["isolation"]),
             "- Evidence basis: " + ev["basis"]]
    if m.get("technology"):
        lines.append("- Technology: " + ", ".join(m["technology"]))
    lines += ["", "## Where it is today", "", where, ""]
    if m.get("notes"):
        lines += [m["notes"], ""]
    return "\n".join(lines) + "\n"


def main():
    bad = 0
    for mf in sorted(glob.glob(os.path.join(ROOT, "system/*/*/node-manifest.json"))):
        m = json.load(open(mf)); c = os.path.join(os.path.dirname(mf), "CONTEXT.md")
        old = open(c).read() if os.path.isfile(c) else ""
        tail = old[old.index(KEEP):] if KEEP in old else PLACEHOLDER
        new = header(m) + tail
        if new != old:
            if "--check" in sys.argv:
                print("FAIL " + os.path.relpath(c, ROOT) + " header is out of date: python3 tools/syscontext.py"); bad += 1
            else:
                open(c, "w").write(new)
    if "--check" in sys.argv:
        print("ok   node CONTEXT headers match their manifests" if not bad else "")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
