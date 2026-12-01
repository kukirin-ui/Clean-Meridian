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
SRC = os.path.join(ROOT, "docs", "ports.json")
JAVA = os.path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/data/Ports.java")
ROLES = os.path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/work/ModelRoles.java")
BUS = os.path.join(ROOT, "shared/web/meridian-bus.js")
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
    return apps, dict(sorted(ports.items())), models_of(t, apps)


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
        servers[port] = {"owner": v["owner"], "name": v.get("name", ""), "what": v.get("what", "")}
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
    return {"servers": dict(sorted(servers.items())), "jobs": dict(sorted(jobs.items()))}


def topo(apps, ports, models):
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
         "    /** port, owner app, name, what it is */", "    public static final String[][] SERVERS = {"]
    o += ["        { %s, %s, %s, %s }," % (jstr(p), jstr(v["owner"]), jstr(v["name"]), jstr(v["what"])) for p, v in models["servers"].items()]
    o += ["    };", "    /** job, kind (seat or chain), ports in order (comma separated), what it is for */", "    public static final String[][] JOBS = {"]
    o += ["        { %s, %s, %s, %s }," % (jstr(j), jstr(v["kind"]), jstr(",".join(str(x) for x in v["ports"])), jstr(v["what"])) for j, v in models["jobs"].items()]
    o += ["    };", "}", ""]
    return "\n".join(o)


def block(apps, ports, models):
    t = {"apps": apps, "ports": {n: {"type": p["type"], "owner": p["owner"], "schema": p["schema"], "keyed": p["keyed"], "maxBytes": p["maxBytes"]} for n, p in ports.items()},
         "models": models, "topo": topo(apps, ports, models)}
    return BEGIN + "\n  var TOPOLOGY = " + json.dumps(t, separators=(",", ":"), sort_keys=True) + ";\n  " + END


def bus_with(apps, ports, models):
    with open(BUS) as f:
        s = f.read()
    a, b = s.find(BEGIN), s.find(END)
    if a < 0 or b < 0:
        sys.exit("genports: markers missing in %s" % BUS)
    return s[:a] + block(apps, ports, models) + s[b + len(END):]


def main():
    apps, ports, models = load()
    want = {JAVA: java(apps, ports, models), ROLES: roles_java(models), BUS: bus_with(apps, ports, models)}
    if "--check" in sys.argv:
        stale = [p for p, s in want.items() if not os.path.exists(p) or open(p).read() != s]
        if stale:
            sys.exit("genports: out of date, run python3 tools/genports.py: " + ", ".join(os.path.relpath(p, ROOT) for p in stale))
        print("ports ok (%d ports)" % len(ports))
        return
    for p, s in want.items():
        with open(p, "w") as f:
            f.write(s)
    print("wrote %d ports" % len(ports))


if __name__ == "__main__":
    main()
