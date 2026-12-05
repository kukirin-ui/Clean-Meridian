#!/usr/bin/env python3
"""
Meridian knowledge inventory.
Reads knowledge/pack/meridian-cards/ and knowledge/pack/card-index.json.
Prints counts, categories, indexed vs not, duplicates, orphans.
Does not modify anything.

Usage:
  python3 knowledge-inventory.py /path/to/Clean-Meridian
"""
import sys, os, json, hashlib, re
from collections import defaultdict

def die(msg):
    print(msg, file=sys.stderr)
    sys.exit(1)

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()[:16]

def category_from_name(name):
    """c01-..., g1-2-..., d44-... -> prefix before first dash number or letter group."""
    m = re.match(r'^([a-z]+\d*)', name)
    return m.group(1) if m else "other"

def main():
    if len(sys.argv) < 2:
        die("usage: python3 knowledge-inventory.py /path/to/Clean-Meridian")
    root = sys.argv[1]
    cards_dir = os.path.join(root, "knowledge/pack/meridian-cards")
    index_path = os.path.join(root, "knowledge/pack/card-index.json")

    if not os.path.isdir(cards_dir):
        die(f"not found: {cards_dir}")
    if not os.path.isfile(index_path):
        die(f"not found: {index_path}")

    # load index
    with open(index_path, "r", encoding="utf-8") as f:
        index = json.load(f)
    index_ids = {}
    for entry in index:
        eid = entry.get("id")
        if eid:
            index_ids[eid] = entry

    # scan cards
    cards = []
    cats = defaultdict(int)
    for name in sorted(os.listdir(cards_dir)):
        if not name.endswith(".md"):
            continue
        path = os.path.join(cards_dir, name)
        cid = name[:-3]  # strip .md
        cat = category_from_name(cid)
        cats[cat] += 1
        cards.append({"id": cid, "path": path, "cat": cat, "sha": sha256(path)})

    card_ids = {c["id"] for c in cards}
    indexed = card_ids & set(index_ids.keys())
    not_indexed = card_ids - set(index_ids.keys())
    orphan_index = set(index_ids.keys()) - card_ids

    # duplicates in index
    id_counts = defaultdict(int)
    for entry in index:
        eid = entry.get("id")
        if eid:
            id_counts[eid] += 1
    dups = {k: v for k, v in id_counts.items() if v > 1}

    print("=== KNOWLEDGE INVENTORY ===")
    print(f"cards on disk: {len(cards)}")
    print(f"index entries: {len(index)}")
    print(f"indexed: {len(indexed)}")
    print(f"not indexed: {len(not_indexed)}")
    print(f"index orphans (no file): {len(orphan_index)}")
    print(f"duplicate ids in index: {len(dups)}")

    print("\n=== CATEGORIES ===")
    for cat in sorted(cats):
        print(f"  {cat:12} {cats[cat]}")

    if not_indexed:
        print(f"\n=== NOT INDEXED ({len(not_indexed)}) ===")
        for cid in sorted(not_indexed)[:50]:
            print(f"  {cid}")
        if len(not_indexed) > 50:
            print(f"  ... and {len(not_indexed) - 50} more")

    if orphan_index:
        print(f"\n=== INDEX ORPHANS ({len(orphan_index)}) ===")
        for cid in sorted(orphan_index)[:20]:
            print(f"  {cid}")
        if len(orphan_index) > 20:
            print(f"  ... and {len(orphan_index) - 20} more")

    if dups:
        print(f"\n=== DUPLICATE IDS ===")
        for cid, n in sorted(dups.items()):
            print(f"  {cid}: {n}")

if __name__ == "__main__":
    main()
