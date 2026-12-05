#!/usr/bin/env python3
"""
Meridian connection map.
Reads Ports.java and bridge-contract.md from a local Clean-Meridian clone.
Prints: who owns what, who calls it, which ports exist.

Usage:
  python3 meridian-connections.py /path/to/Clean-Meridian
"""
import sys, re, os, json
from collections import defaultdict

def die(msg):
    print(msg, file=sys.stderr)
    sys.exit(1)

def read(path):
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            return f.read()
    except FileNotFoundError:
        return None

def parse_ports_java(text):
    """Extract name, type, owner from Ports.ALL array."""
    rows = []
    # match { "name", "type", "owner", ...
    for m in re.finditer(r'\{\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"', text):
        rows.append({"name": m.group(1), "type": m.group(2), "owner": m.group(3)})
    return rows

def parse_bridge_contract(text):
    """Extract app -> bridge list from bridge-contract.md."""
    apps = defaultdict(list)
    current = None
    for line in text.splitlines():
        m = re.match(r'^##\s+(\w+)\s+', line)
        if m:
            current = m.group(1)
            continue
        m = re.match(r'^###\s+(\S+)', line)
        if m and current:
            apps[current].append(m.group(1))
    return apps

def main():
    if len(sys.argv) < 2:
        die("usage: python3 meridian-connections.py /path/to/Clean-Meridian")
    root = sys.argv[1]
    ports_path = os.path.join(root, "apps/core/android/core/src/main/java/com/meridian/core/data/Ports.java")
    bridge_path = os.path.join(root, "docs/architecture/bridge-contract.md")

    ports_txt = read(ports_path)
    bridge_txt = read(bridge_path)
    if not ports_txt:
        die(f"not found: {ports_path}")
    if not bridge_txt:
        die(f"not found: {bridge_path}")

    ports = parse_ports_java(ports_txt)
    bridges = parse_bridge_contract(bridge_txt)

    # group ports by owner
    by_owner = defaultdict(list)
    for p in ports:
        by_owner[p["owner"]].append(p)

    print("=== PORTS BY OWNER ===")
    for owner in sorted(by_owner):
        print(f"\n{owner} ({len(by_owner[owner])})")
        for p in by_owner[owner]:
            print(f"  {p['name']:30} {p['type']}")

    print("\n=== BRIDGES BY APP ===")
    for app in sorted(bridges):
        print(f"\n{app}")
        for b in bridges[app]:
            print(f"  {b}")

    print("\n=== SUMMARY ===")
    print(f"ports: {len(ports)}")
    print(f"apps with bridges: {len(bridges)}")
    print(f"unique bridges: {len(set(b for bs in bridges.values() for b in bs))}")

if __name__ == "__main__":
    main()
