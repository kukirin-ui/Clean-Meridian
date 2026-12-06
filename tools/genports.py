#!/usr/bin/env python3
"""Port topology -> code. docs/ports.json is the only place a port is declared.

  python3 tools/genports.py          write Core's Ports.java, Core's ModelRoles.java and the topology block in shared/web/meridian-bus.js
  python3 tools/genports.py --check  exit 1 when any of them is out of date (CI)

3.0.30: docs/ports.json "models" declares the model servers and jobs (seat or chain). Core's ModelGate routes every model job
from ModelRoles.java; the apps read the same table from MeridianBus.ports().models. No app keeps its own map.

A name with {app} becomes one port per family app, owned by that app (cmd.{app} -> cmd.chat, cmd.gaming, ...).

3.0.15: both outputs carry the topology's fingerprint (topo: the first 12 hex digits of the SHA-256 of the expanded
apps and ports, canonical JSON). An app sends it in its check-in (tlm.app.<app>); Core compares it with its own (Roster),
so an app built against another topology is STALE, not assumed compatible."""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.environ.get("MERIDIAN_PORTS_JSON") or os.path.join(ROOT, "docs", "ports.json")   # a test may point it at a changed copy
JAVA = os.path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/data/Ports.java")
ROLES = os.path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/work/ModelRoles.java")
BUS = os.path.join(ROOT, "shared/web/meridian-bus.js")
ORGANISM = os.path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/mind/Organism.java")
BEGIN, END = "/*PORTS-BEGIN (tools/genports.py, do not edit)*/", "/*PORTS-END*/"
TYPES = {"tlm", "prm", "cmd", "evr"}


def load():
    with open(SRC) as f:
        t = json.load(f)
    apps = t["apps"]
    ports = {}
    for name, p in t["ports"].items():
        if p.get("type") not in TYPES:
            sys.exit("genports: %s: type must be one of %s" % (name, sorted(TYPES)))
        if not re.match(r"^[a-z]+(\.[a-z{}]+)+$", name):
            sys.exit("genports: bad port name %s" % name)
        targets = apps.keys() if "{app}" in name else [None]
        for a in targets:
            n = name.replace("{app}", a) if a else name
            owner = p["owner"].replace("{app}", a) if a else p["owner"]
            if owner != "*" and owner not in apps:
                sys.exit("genports: %s: owner %s is not an app" % (n, owner))
            if p["type"] in ("tlm", "prm") and owner == "*":
                sys.exit("genports: %s: a %s port has one owner" % (n, p["type"]))
            if p.get("keyed") and p["type"] not in ("tlm", "prm"):
                sys.exit("genports: %s: only tlm and prm ports can be keyed" % n)
            mb = int(p.get("maxBytes", 65536))
            if not 0 < mb <= 900000:
                sys.exit("genports: %s: maxBytes must be 1..900000 (Android allows about 1 MB per call)" % n)
            ports[n] = {"type": p["type"], "owner": owner, "schema": p.get("schema", {}), "desc": p.get("desc", ""), "keyed": bool(p.get("keyed")), "maxBytes": mb}
    return apps, dict(sorted(ports.items())), models_of(t, apps), organism_of(t, apps, ports)


RUNS = {"always", "core-open", "daily", "weekly", "on-demand", "dormant"}
KINDS = {"app", "service", "store", "port", "model", "learning", "guard", "ui"}
MANIFESTS = {"core": ["apps/core/android/core/src/main/AndroidManifest.xml", "apps/core/android/elevation/src/main/AndroidManifest.xml"],
             "chat": ["apps/chat/android/AndroidManifest.xml"], "gaming": ["apps/gaming/android/AndroidManifest.xml"],
             "parallel": ["apps/parallel/android/AndroidManifest.xml"], "nullcloud": ["apps/nullcloud/android/AndroidManifest.xml"]}


def components():
    """3.0.32: everything in the code a node must cover: manifest services, receivers and providers, and the shared modules"""
    out = set()
    for app, ms in MANIFESTS.items():
        for m in ms:
            with open(os.path.join(ROOT, m), encoding="utf-8") as f:
                for k, n in re.findall(r'<(service|receiver|provider)\b[^>]*?android:name="([^"]+)"', f.read(), re.S):
                    out.add("component:%s/%s" % (app, n))
    with open(os.path.join(ROOT, "shared/web/shared.json")) as f:
        out |= {"module:" + k for k in json.load(f)}
    return out


def organism_of(t, apps, ports):
    """docs/ports.json "organism": the nodes and edges of the family (docs/plans/living-meridian.md step 2)"""
    o = t.get("organism")
    if not o:
        sys.exit("genports: docs/ports.json has no \"organism\" section")
    nodes, ids = [], set()
    for x in o["nodes"]:
        i = x.get("id", "")
        if not re.match(r"^[a-z][a-z0-9]*(\.[a-z0-9]+)*$", i) or i in ids:
            sys.exit("genports: organism: bad or repeated node id %r" % i)
        ids.add(i)
        if x.get("kind") not in KINDS or x.get("runs") not in RUNS or x.get("home") not in apps:
            sys.exit("genports: organism: %s: kind, runs or home is not one of %s / %s / the apps" % (i, sorted(KINDS), sorted(RUNS)))
        ev = int(x.get("everyMin", 0))
        if x["runs"] in ("daily", "weekly") and ev <= 0:
            sys.exit("genports: organism: %s runs %s and needs everyMin" % (i, x["runs"]))
        for c in x.get("code", []):
            if not os.path.exists(os.path.join(ROOT, c)):
                sys.exit("genports: organism: %s: its code %s is gone" % (i, c))
        nodes.append({"id": i, "name": x["name"], "kind": x["kind"], "home": x["home"], "runs": x["runs"], "everyMin": ev,
                      "repair": x.get("repair") or "", "manual": x.get("manual", ""), "depends": x.get("depends", []), "covers": x.get("covers", [])})
    for x in nodes:
        for dep in x["depends"]:
            if dep not in ids:
                sys.exit("genports: organism: %s depends on %s, which is no node" % (x["id"], dep))
    edges = []
    for e in o.get("edges", []):
        if e.get("from") not in ids or e.get("to") not in ids or e.get("kind") not in ("declared", "port"):
            sys.exit("genports: organism: bad edge %r" % e)
        edges.append({"from": e["from"], "to": e["to"], "kind": e["kind"]})
    covered = {c for x in nodes for c in x["covers"]}
    # every port (one per app for {app} ports, written name@app) and every model server must be covered too
    need = set(components())
    for name, p in t["ports"].items():
        need |= {"port:%s@%s" % (name, a) for a in apps} if "{app}" in name and p["owner"] == "{app}" else {"port:" + name}
    need |= {"model:" + k for k in t["models"]["servers"]}
    loose = sorted(need - covered)
    if loose:
        sys.exit("genports: organism: no node covers " + ", ".join(loose) + " (add them to a node: nothing may be left out by accident)")
    ghosts = sorted(covered - need)
    if ghosts:
        sys.exit("genports: organism: nodes cover what the code does not have: " + ", ".join(ghosts))
    return {"nodes": nodes, "edges": edges}


def models_of(t, apps):
    m = t.get("models")
    if not m:
        sys.exit("genports: docs/ports.json has no \"models\" section")
    servers = {}
    for port, v in m["servers"].items():
        if not port.isdigit() or not 1024 < int(port) < 65536:
            sys.exit("genports: models: bad server port %s" % port)
        if v.get("owner") not in apps:
            sys.exit("genports: models: server %s: owner %s is not an app" % (port, v.get("owner")))
        keep, idle = v.get("keep", "manual"), v.get("idle", 0)
        if keep not in ("always", "demand", "manual") or not isinstance(idle, int) or not 0 <= idle <= 720:
            sys.exit("genports: models: server %s: keep must be always, demand or manual and idle 0-720 minutes" % port)
        servers[port] = {"owner": v["owner"], "name": v.get("name", ""), "what": v.get("what", ""), "keep": keep, "idle": idle}
    jobs = {}
    for job, v in m["jobs"].items():
        if not re.match(r"^[a-z]{2,16}$", job):
            sys.exit("genports: models: bad job name %s" % job)
        if v.get("kind") not in ("seat", "chain"):
            sys.exit("genports: models: job %s: kind must be seat or chain" % job)
        ps = [int(x) for x in v.get("ports", [])]
        if not ps or (v["kind"] == "seat" and len(ps) != 1):
            sys.exit("genports: models: job %s: a seat has one port, a chain at least one" % job)
        for x in ps:
            if str(x) not in servers:
                sys.exit("genports: models: job %s: port %d is not a declared server" % (job, x))
        jobs[job] = {"kind": v["kind"], "ports": ps, "what": v.get("what", "")}
    procs = {}
    for name, v in m.get("processes", {}).items():
        if not re.match(r"^[a-z]{2,16}$", name):
            sys.exit("genports: models: bad process name %s" % name)
        steps = []
        for st in v.get("steps", []):
            if ("job" in st) == ("tool" in st):
                sys.exit("genports: models: process %s: a step is a job or a tool" % name)
            if "job" in st and st["job"] not in jobs:
                sys.exit("genports: models: process %s: job %s is not declared" % (name, st["job"]))
            if "tool" in st and st["tool"] not in ("debugger", "search", "sandbox"):
                sys.exit("genports: models: process %s: tool %s is not debugger, search or sandbox" % (name, st["tool"]))
            steps.append({k: st[k] for k in ("name", "job", "tool") if k in st})
        if not steps:
            sys.exit("genports: models: process %s has no steps" % name)
        procs[name] = {"what": v.get("what", ""), "exclusive": bool(v.get("exclusive", False)), "steps": steps}
    return {"servers": dict(sorted(servers.items())), "jobs": dict(sorted(jobs.items())), "processes": procs}


def topo(apps, ports, models, organism=None):
    # the organism is not part of the fingerprint: a new node does not make an app built before it STALE
    t = {"apps": apps, "ports": {n: {"type": p["type"], "owner": p["owner"], "schema": p["schema"], "keyed": p["keyed"], "maxBytes": p["maxBytes"]} for n, p in ports.items()},
         "models": {"servers": {k: {"owner": v["owner"]} for k, v in models["servers"].items()}, "jobs": {k: {"kind": v["kind"], "ports": v["ports"]} for k, v in models["jobs"].items()}}}
    return hashlib.sha256(json.dumps(t, separators=(",", ":"), sort_keys=True).encode("utf-8")).hexdigest()[:12]


def jstr(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def java(apps, ports, models):
    o = ["package com.meridian.core.data;", "",
         "/** Generated by tools/genports.py from docs/ports.json. Do not edit; run the tool. */",
         "final class Ports {", "    private Ports() { }",
         "    /** the topology's fingerprint (tools/genports.py topo()): the same string is in meridian-bus.js */",
         "    static final String TOPO = %s;" % jstr(topo(apps, ports, models)),
         "    static final String[][] APPS = {"]
    o += ["        { %s, %s }," % (jstr(a), jstr(p)) for a, p in apps.items()]
    o += ["    };", "    /** name, type, owner, schema (JSON), keyed (\"1\" or \"\"), maxBytes */", "    static final String[][] ALL = {"]
    o += ["        { %s, %s, %s, %s, %s, %s }," % (jstr(n), jstr(p["type"]), jstr(p["owner"]), jstr(json.dumps(p["schema"], separators=(",", ":"), sort_keys=True)),
                                            jstr("1" if p["keyed"] else ""), jstr(str(p["maxBytes"])))
          for n, p in ports.items()]
    o += ["    };", "}", ""]
    return "\n".join(o)


def roles_java(models):
    o = ["package com.meridian.core.work;", "",
         "/** Generated by tools/genports.py from docs/ports.json \"models\". Do not edit; run the tool. */",
         "public final class ModelRoles {", "    private ModelRoles() { }",
         "    /** port, owner app, name, what it is, keep (always, demand, manual), idle minutes (0 = never sleeps) */", "    public static final String[][] SERVERS = {"]
    o += ["        { %s, %s, %s, %s, %s, %s }," % (jstr(p), jstr(v["owner"]), jstr(v["name"]), jstr(v["what"]), jstr(v["keep"]), jstr(str(v["idle"]))) for p, v in models["servers"].items()]
    o += ["    };", "    /** job, kind (seat or chain), ports in order (comma separated), what it is for */", "    public static final String[][] JOBS = {"]
    o += ["        { %s, %s, %s, %s }," % (jstr(j), jstr(v["kind"]), jstr(",".join(str(x) for x in v["ports"])), jstr(v["what"])) for j, v in models["jobs"].items()]
    o += ["    };", "    /** process, exclusive (\"1\" or \"\"), steps in order (name:job:x or name:tool:x, | separated) */", "    public static final String[][] PROCESSES = {"]
    o += ["        { %s, %s, %s }," % (jstr(n), jstr("1" if v["exclusive"] else ""), jstr("|".join(st["name"] + (":job:" + st["job"] if "job" in st else ":tool:" + st["tool"]) for st in v["steps"]))) for n, v in models["processes"].items()]
    o += ["    };", "}", ""]
    return "\n".join(o)


def organism_java(org):
    o = ["package com.meridian.core.mind;", "",
         "/** Generated by tools/genports.py from docs/ports.json \"organism\". Do not edit; run the tool. */",
         "public final class Organism {", "    private Organism() { }",
         "    /** id, name, kind, home, runs, everyMin, repair (a Health repair id or \"\"), manual, depends (comma separated) */",
         "    public static final String[][] NODES = {"]
    o += ["        { %s }," % ", ".join(jstr(str(v)) for v in (x["id"], x["name"], x["kind"], x["home"], x["runs"], x["everyMin"], x["repair"], x["manual"], ",".join(x["depends"])))
          for x in org["nodes"]]
    o += ["    };", "    /** from, to, kind */", "    public static final String[][] EDGES = {"]
    o += ["        { %s, %s, %s }," % (jstr(e["from"]), jstr(e["to"]), jstr(e["kind"])) for e in org["edges"]]
    o += ["    };", "}", ""]
    return "\n".join(o)


def block(apps, ports, models, org=None):
    t = {"apps": apps, "ports": {n: {"type": p["type"], "owner": p["owner"], "schema": p["schema"], "keyed": p["keyed"], "maxBytes": p["maxBytes"]} for n, p in ports.items()},
         "models": models, "topo": topo(apps, ports, models)}
    if org is not None:
        t["organism"] = {"nodes": [{k: v for k, v in x.items() if k != "covers"} for x in org["nodes"]], "edges": org["edges"]}
    return BEGIN + "\n  var TOPOLOGY = " + json.dumps(t, separators=(",", ":"), sort_keys=True) + ";\n  " + END


def bus_with(apps, ports, models, org=None):
    with open(BUS) as f:
        s = f.read()
    a, b = s.find(BEGIN), s.find(END)
    if a < 0 or b < 0:
        sys.exit("genports: markers missing in %s" % BUS)
    return s[:a] + block(apps, ports, models, org) + s[b + len(END):]


def main():
    apps, ports, models, org = load()
    want = {JAVA: java(apps, ports, models), ROLES: roles_java(models), BUS: bus_with(apps, ports, models, org), ORGANISM: organism_java(org)}
    if "--check" in sys.argv:
        stale = [p for p, s in want.items() if not os.path.exists(p) or open(p).read() != s]
        if stale:
            sys.exit("genports: out of date, run python3 tools/genports.py: " + ", ".join(os.path.relpath(p, ROOT) for p in stale))
        print("ports ok (%d ports, %d organism nodes)" % (len(ports), len(org["nodes"])))
        return
    for p, s in want.items():
        with open(p, "w") as f:
            f.write(s)
    print("wrote %d ports" % len(ports))


if __name__ == "__main__":
    main()
