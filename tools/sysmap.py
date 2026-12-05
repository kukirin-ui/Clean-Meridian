#!/usr/bin/env python3
"""Meridian system map: checks every system/*/*/node-manifest.json and writes system/map.json (and the atlas).

    python3 tools/sysmap.py            write system/map.json and system/atlas/*.md
    python3 tools/sysmap.py --check    fail if a manifest is invalid or a generated file is out of date (writes nothing)

The manifests are the only source records; everything this tool writes is generated and never edited by hand.
Checks, with no library: the schema's fields and its closed lists (system/schema/node-manifest.schema.json $defs), the
id equals its folder and is unique, the area equals the folder it sits in, CONTEXT.md is there, each source path names
a repository of system/repos.json and stays inside it (no absolute path, no ..) and exists when the repository is
available, each relationship target is a node id or app:<product id> (system/products.json), and a VERIFIED evidence
level carries a check date and a method other than a repository search. Nothing here runs a node or connects anything.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SYS = os.path.join(ROOT, "system")
SCHEMA = json.load(open(os.path.join(SYS, "schema", "node-manifest.schema.json")))
DEFS = SCHEMA["$defs"]
REPOS = {r["id"]: r for r in json.load(open(os.path.join(SYS, "repos.json")))["repositories"]}
PRODUCTS = {p["id"]: p for p in json.load(open(os.path.join(SYS, "products.json")))["products"]}


def enum_of(p):
    if "$ref" in p:
        return DEFS[p["$ref"].split("/")[-1]].get("enum")
    return p.get("enum")


def check_obj(v, p, where, errs):
    """the subset of JSON Schema these manifests use: type, const, enum, $ref, required, additionalProperties, items, pattern"""
    if "const" in p and v != p["const"]:
        errs.append(where + " must be " + json.dumps(p["const"])); return
    e = enum_of(p)
    if e is not None:
        if v not in e:
            errs.append(where + " is " + json.dumps(v) + ", not one of: " + ", ".join(str(x) for x in e))
        return
    pat = p.get("pattern") or ("$ref" in p and DEFS[p["$ref"].split("/")[-1]].get("pattern"))
    t = p.get("type") or ("$ref" in p and DEFS[p["$ref"].split("/")[-1]].get("type"))
    types = t if isinstance(t, list) else [t] if t else []
    ok_t = {"string": isinstance(v, str), "integer": isinstance(v, int) and not isinstance(v, bool), "boolean": isinstance(v, bool),
            "array": isinstance(v, list), "object": isinstance(v, dict), "null": v is None}
    if types and not any(ok_t.get(x, False) for x in types):
        errs.append(where + " must be " + " or ".join(types)); return
    if isinstance(v, str):
        if pat and not re.match(pat, v):
            errs.append(where + " " + json.dumps(v) + " does not match " + pat)
        if p.get("minLength") and len(v) < p["minLength"]:
            errs.append(where + " is too short")
    if isinstance(v, list) and "items" in p:
        for i, x in enumerate(v):
            check_obj(x, p["items"], where + "[" + str(i) + "]", errs)
    if isinstance(v, dict) and ("properties" in p or "propertyNames" in p):
        props = p.get("properties", {})
        for k in p.get("required", []):
            if k not in v:
                errs.append(where + " is missing " + k)
        for k, x in v.items():
            if k in props:
                check_obj(x, props[k], where + "." + k, errs)
            elif "propertyNames" in p:
                check_obj(k, p["propertyNames"], where + " key", errs)
                if isinstance(p.get("additionalProperties"), dict):
                    check_obj(x, p["additionalProperties"], where + "." + k, errs)
            elif p.get("additionalProperties") is False:
                errs.append(where + " has unknown field " + k)


def resolve(sp):
    """RESOLVED, REPOSITORY_UNAVAILABLE, PATH_NOT_FOUND or INVALID_PATH"""
    r = REPOS.get(sp.get("repo"))
    if not r:
        return "INVALID_PATH", "no repository " + repr(sp.get("repo")) + " in system/repos.json"
    path = sp.get("path", "")
    if not path or os.path.isabs(path) or path.startswith("~") or ".." in path.replace("\\", "/").split("/"):
        return "INVALID_PATH", "path " + repr(path) + " must be relative and stay inside the repository"
    if r.get("status") != "available":
        return "REPOSITORY_UNAVAILABLE", r["id"]
    base = os.path.normpath(os.path.join(ROOT, r["root"]))
    full = os.path.normpath(os.path.join(base, path))
    if os.path.commonpath([base, full]) != base:
        return "INVALID_PATH", "path " + repr(path) + " leaves the repository"
    return ("RESOLVED", full) if os.path.exists(full) else ("PATH_NOT_FOUND", path)


def check(m, path):
    errs = []
    check_obj(m, SCHEMA, "manifest", errs)
    folder = os.path.basename(os.path.dirname(path))
    area = os.path.relpath(os.path.dirname(os.path.dirname(path)), SYS).split(os.sep)[0]
    if m.get("id") != folder:
        errs.append("id " + repr(m.get("id")) + " is not its folder name " + repr(folder))
    if m.get("area") != area:
        errs.append("area " + repr(m.get("area")) + " is not the folder it sits in " + repr(area))
    if not os.path.isfile(os.path.join(os.path.dirname(path), "CONTEXT.md")):
        errs.append("no CONTEXT.md next to it")
    for sp in m.get("source_paths", []) if isinstance(m.get("source_paths"), list) else []:
        res, what = resolve(sp if isinstance(sp, dict) else {})
        if res in ("INVALID_PATH", "PATH_NOT_FOUND"):
            errs.append("source path " + res + ": " + str(what))
    ev = m.get("evidence") if isinstance(m.get("evidence"), dict) else {}
    if ev.get("level") == "VERIFIED" and (ev.get("method") in ("repo-search", "none", None) or not ev.get("checked_at")):
        errs.append("VERIFIED needs a check date and a method other than a repository search (ADR-0004, accepted)")
    return errs


def load():
    nodes, errs = [], []
    for p in sorted(glob.glob(os.path.join(SYS, "*", "*", "node-manifest.json"))):
        rel = os.path.relpath(p, ROOT)
        try:
            m = json.load(open(p))
        except Exception as e:
            errs.append(rel + ": not JSON (" + str(e) + ")"); continue
        errs += [rel + ": " + x for x in check(m, p)]
        m["_path"] = os.path.relpath(os.path.dirname(p), ROOT).replace(os.sep, "/")
        nodes.append(m)
    ids = [n.get("id") for n in nodes]
    for i in sorted({x for x in ids if ids.count(x) > 1}):
        errs.append("id " + repr(i) + " is used twice")
    known = set(ids)
    for n in nodes:
        for rel, targets in (n.get("relationships") or {}).items():
            for t in targets if isinstance(targets, list) else []:
                ok = t in known or (t.startswith("app:") and t[4:] in PRODUCTS)
                if not ok:
                    errs.append(n["_path"] + ": " + rel + " " + repr(t) + " is no node and no app:<product>")
    return nodes, errs


def count(nodes, key, sub=None):
    vals = [(n.get(key) or {}).get(sub) if sub else n.get(key) for n in nodes]
    return {str(v): vals.count(v) for v in sorted({x for x in vals}, key=lambda x: str(x))}


def outputs(nodes):
    """every generated file: path -> text (deterministic: no times, sorted)"""
    m = {"schema": 2, "nodes": len(nodes), "by_status": count(nodes, "status"), "by_evidence": count(nodes, "evidence", "level"),
         "by_area": count(nodes, "area"), "by_owner": count(nodes, "owner"), "by_kind": count(nodes, "kind"),
         "map": [{"id": n["id"], "name": n.get("name"), "area": n.get("area"), "owner": n.get("owner"), "kind": n.get("kind"),
                  "status": n.get("status"), "evidence": (n.get("evidence") or {}).get("level"), "path": n["_path"]} for n in nodes]}
    out = {"system/map.json": json.dumps(m, indent=1, ensure_ascii=True) + "\n"}
    try:
        import importlib.util
        spec = importlib.util.spec_from_file_location("sysatlas", os.path.join(ROOT, "tools", "sysatlas.py"))
        if spec and os.path.isfile(spec.origin):
            mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
            out.update(mod.atlas(nodes, PRODUCTS, REPOS))
    except Exception as e:
        raise SystemExit("atlas generator failed: " + str(e))
    return out


def main():
    nodes, errs = load()
    for e in errs:
        print("FAIL " + e)
    out = outputs(nodes)
    summary = "%d nodes; status %s; evidence %s" % (len(nodes), ", ".join("%s %d" % kv for kv in count(nodes, "status").items()),
                                                    ", ".join("%s %d" % kv for kv in count(nodes, "evidence", "level").items()))
    if "--check" in sys.argv:
        for rel, text in sorted(out.items()):
            p = os.path.join(ROOT, rel)
            if not os.path.isfile(p) or open(p).read() != text:
                print("FAIL " + rel + " is out of date: python3 tools/sysmap.py"); errs.append(rel)
        atlas = os.path.join(SYS, "atlas")
        for p in sorted(glob.glob(os.path.join(atlas, "*.md"))):
            rel = os.path.relpath(p, ROOT).replace(os.sep, "/")
            if rel not in out:
                print("FAIL " + rel + " is not generated any more: python3 tools/sysmap.py"); errs.append(rel)
        if not errs:
            print("ok   system map: " + summary)
        sys.exit(1 if errs else 0)
    if errs:
        sys.exit(1)
    for rel, text in out.items():
        p = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, "w").write(text)
    atlas = os.path.join(SYS, "atlas")
    for p in glob.glob(os.path.join(atlas, "*.md")):
        if os.path.relpath(p, ROOT).replace(os.sep, "/") not in out:
            os.remove(p)
    print("wrote " + str(len(out)) + " files: " + summary)


if __name__ == "__main__":
    main()
