#!/usr/bin/env python3
"""Meridian knowledge inventory (from the owner's knowledge-inventory.py). Read-only: counts, compares and lists what is
not indexed; it changes nothing.

    python3 system/core/knowledge-store/src/knowledge_inventory.py           (in the repository)
    python3 system/core/knowledge-store/src/knowledge_inventory.py --json    also write docs/inventory/knowledge.json

What it reads, all under knowledge/:
  pack/card-index.json      the index (one entry per card: id, status, category, area, title, problem, source)
  pack/meridian-cards/*.md  the Meridian cards on disk
  pack/reviewed/            reviewed cards
  pack/proven-index.json    the proven cards
  pack/pack-stats.json      the counts the pack builder wrote
  sources/*.zip             source archives some index entries point into

What it reports:
  1 cards on disk and their groups (the file name's letter prefix: c, d, g, k, m...)
  2 the index: entries by status, area and category, and where their sources live
  3 every index source resolved: a file in the repository, a member of a zip in knowledge/sources, or missing
  4 cards on disk the index does not list, index entries pointing at nothing, duplicate ids, identical card files
  5 the proven index against the card index (same ids, status proven)
  6 pack-stats.json against what is really there: every number that differs
"""
import collections, glob, hashlib, json, os, re, sys, zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
K = os.path.join(ROOT, "knowledge")
PACK = os.path.join(K, "pack")


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(65536), b""):
            h.update(b)
    return h.hexdigest()[:16]


def category(name):
    """the file name's letter prefix: k01-..., k02-... are both k; g1-2-... and g10-... are both g"""
    m = re.match(r"^([a-z]+)\d", name)
    return m.group(1) if m else "other"


def main():
    for need in (os.path.join(PACK, "card-index.json"), os.path.join(PACK, "meridian-cards")):
        if not os.path.exists(need):
            sys.exit("not found: " + os.path.relpath(need, ROOT) + " (run it inside the repository)")
    index = json.load(open(os.path.join(PACK, "card-index.json")))
    cards = {f[:-3]: os.path.join(PACK, "meridian-cards", f) for f in sorted(os.listdir(os.path.join(PACK, "meridian-cards"))) if f.endswith(".md")}
    reviewed = [f for f in glob.glob(os.path.join(PACK, "reviewed", "**", "*"), recursive=True) if os.path.isfile(f)]
    zips = {}
    for z in glob.glob(os.path.join(K, "sources", "*.zip")):
        try:
            zips[os.path.basename(z)[:-4]] = set(zipfile.ZipFile(z).namelist())
        except zipfile.BadZipFile:
            zips[os.path.basename(z)[:-4]] = set()
    out = {}
    L = ["=== MERIDIAN KNOWLEDGE INVENTORY (read-only) ==="]

    cats = collections.Counter(category(c) for c in cards)
    L += ["", "1. Cards on disk (knowledge/pack/meridian-cards): %d" % len(cards)]
    L += ["   %-8s %d" % (c, n) for c, n in sorted(cats.items())]
    L += ["   reviewed files (knowledge/pack/reviewed): %d" % len(reviewed)]

    ids = collections.Counter(e.get("id") for e in index)
    L += ["", "2. Index (knowledge/pack/card-index.json): %d entries" % len(index)]
    for key in ("status", "area"):
        c = collections.Counter(e.get(key) or "(none)" for e in index)
        L.append("   by %-9s %s" % (key + ":", ", ".join("%s %d" % kv for kv in sorted(c.items(), key=lambda x: -x[1]))))
    L.append("   categories: %d" % len({e.get("category") for e in index}))
    roots = collections.Counter((e.get("source") or "(no source)").split("/")[0] for e in index)
    L.append("   sources by top folder: " + ", ".join("%s %d" % kv for kv in roots.most_common()))

    res = collections.Counter(); missing = []
    for e in index:
        s = e.get("source") or ""
        if not s:
            res["no source"] += 1; missing.append((e.get("id"), "(no source)")); continue
        if os.path.isfile(os.path.join(ROOT, s)):
            res["file in the repository"] += 1; continue
        if os.path.isdir(os.path.join(ROOT, s)):
            res["folder in the repository (" + s + ")"] += 1; continue   # Q&A items: many entries share one folder
        top, rest = (s.split("/", 1) + [""])[:2]
        if top in zips and (s in zips[top] or rest in zips[top] or any(n.endswith(rest) for n in zips[top])):
            res["inside knowledge/sources/%s.zip" % top] += 1; continue
        res["missing"] += 1; missing.append((e.get("id"), s))
    L += ["", "3. Index sources resolved"] + ["   %-40s %d" % kv for kv in res.most_common()]
    if missing:
        L.append("   missing (first 20): " + "; ".join("%s -> %s" % m for m in missing[:20]))

    not_indexed = sorted(set(cards) - set(ids))
    dup_ids = {k: v for k, v in ids.items() if k and v > 1}
    by_hash = collections.defaultdict(list)
    for cid, p in cards.items():
        by_hash[sha(p)].append(cid)
    same = [v for v in by_hash.values() if len(v) > 1]
    L += ["", "4. Gaps",
          "   cards on disk not in the index: %d" % len(not_indexed)] + ["     " + x for x in not_indexed[:50]]
    if len(not_indexed) > 50:
        L.append("     ... and %d more" % (len(not_indexed) - 50))
    L += ["   index entries whose source is missing: %d" % res["missing"],
          "   duplicate ids in the index: %d" % len(dup_ids)] + ["     %s x%d" % kv for kv in sorted(dup_ids.items())[:20]]
    L += ["   identical card files (same bytes, different names): %d groups" % len(same)] + ["     " + ", ".join(g) for g in same[:20]]

    pv = []
    if os.path.isfile(os.path.join(PACK, "proven-index.json")):
        pv = json.load(open(os.path.join(PACK, "proven-index.json")))
    by_id = {e.get("id"): e for e in index}
    pv_missing = [p.get("id") for p in pv if p.get("id") not in by_id]
    pv_status = [p.get("id") for p in pv if p.get("id") in by_id and by_id[p["id"]].get("status") != "proven"]
    idx_proven = sum(1 for e in index if e.get("status") == "proven")
    L += ["", "5. Proven index: %d entries; in the card index as proven: %d" % (len(pv), idx_proven),
          "   proven ids missing from the card index: %d %s" % (len(pv_missing), pv_missing[:10]),
          "   proven ids with another status in the card index: %d %s" % (len(pv_status), pv_status[:10])]

    st = {}
    if os.path.isfile(os.path.join(PACK, "pack-stats.json")):
        st = json.load(open(os.path.join(PACK, "pack-stats.json")))
    diffs = []
    if st:
        status_now = collections.Counter(e.get("status") for e in index)
        area_now = collections.Counter(e.get("area") for e in index)
        if st.get("total") != len(index):
            diffs.append("total: stats %s, index %d" % (st.get("total"), len(index)))
        for k, v in sorted((st.get("status") or {}).items()):
            if status_now.get(k, 0) != v:
                diffs.append("status %s: stats %s, index %d" % (k, v, status_now.get(k, 0)))
        for k, v in sorted((st.get("area") or {}).items()):
            if area_now.get(k, 0) != v:
                diffs.append("area %s: stats %s, index %d" % (k, v, area_now.get(k, 0)))
        if "reviewed" in st and st["reviewed"] != len(reviewed):
            diffs.append("reviewed: stats %s, files %d" % (st["reviewed"], len(reviewed)))
    L += ["", "6. pack-stats.json (version %s) against what is there: %s" % (st.get("version", "?"), "all the same" if not diffs else "%d differences" % len(diffs))]
    L += ["   " + d for d in diffs]

    print("\n".join(L))
    if "--json" in sys.argv:
        out = {"cards_on_disk": len(cards), "categories": dict(cats), "index_entries": len(index), "sources": dict(res), "not_indexed": not_indexed,
               "missing_sources": missing, "duplicate_ids": dup_ids, "identical_files": same, "proven": {"entries": len(pv), "missing": pv_missing, "other_status": pv_status},
               "stats_differences": diffs}
        os.makedirs(os.path.join(ROOT, "docs/inventory"), exist_ok=True)
        json.dump(out, open(os.path.join(ROOT, "docs/inventory/knowledge.json"), "w"), indent=1)
        print("\nwritten: docs/inventory/knowledge.json")


if __name__ == "__main__":
    main()
