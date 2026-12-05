#!/usr/bin/env python3
"""system/ skeleton (3.0.33): the node manifests are valid, the map is up to date, and the checker catches the mistakes
it is there for (a bad value, an id that is not its folder, a missing CONTEXT.md, a duplicate id, a dependency on no node).
    python3 tests/systemtest.py"""
import json, os, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = 0


def ok(c, n, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + n + (("  | " + x) if x and not c else ""))
    fails += 0 if c else 1


def run(root, *a):
    r = subprocess.run([sys.executable, os.path.join(root, "tools", "sysmap.py")] + list(a), capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


rc, out = run(ROOT, "--check")
ok(rc == 0, "the repository's system map is valid and up to date", out.strip()[-400:])

T = tempfile.mkdtemp(prefix="systest-")
try:
    os.makedirs(os.path.join(T, "tools")); shutil.copy(os.path.join(ROOT, "tools", "sysmap.py"), os.path.join(T, "tools"))
    shutil.copytree(os.path.join(ROOT, "system", "schema"), os.path.join(T, "system", "schema"))

    def node(area, nid, **kw):
        d = os.path.join(T, "system", area, nid); os.makedirs(d, exist_ok=True)
        m = {"schema": 1, "id": nid, "name": "A part", "area": area, "owner": "core", "kind": "service", "isolation": "guarded",
             "status": "have", "today": [], "depends_on": []}
        m.update(kw); ctx = m.pop("_ctx", True)
        json.dump(m, open(os.path.join(d, "node-manifest.json"), "w"))
        if ctx:
            open(os.path.join(d, "CONTEXT.md"), "w").write("# A part\n")

    node("core", "good-one"); node("engine", "good-two", owner="engine", depends_on=["good-one"])
    rc, out = run(T)
    ok(rc == 0 and json.load(open(os.path.join(T, "system", "map.json")))["nodes"] == 2, "two good nodes make a map of 2", out)
    rc, out = run(T, "--check")
    ok(rc == 0, "a fresh map passes --check", out)
    node("core", "good-one", status="maybe")
    rc, out = run(T, "--check")
    ok(rc == 1 and "status is 'maybe'" in out, "a value outside the schema fails", out)
    node("core", "good-one")
    node("phone", "wrong-folder", id="other-id")
    rc, out = run(T, "--check")
    ok(rc == 1 and "is not its folder name" in out, "an id that is not its folder fails", out)
    shutil.rmtree(os.path.join(T, "system", "phone"))
    node("phone", "no-context", owner="phone", _ctx=False)
    rc, out = run(T, "--check")
    ok(rc == 1 and "no CONTEXT.md" in out, "a node without CONTEXT.md fails", out)
    shutil.rmtree(os.path.join(T, "system", "phone"))
    node("engine", "good-two", owner="engine", depends_on=["nobody"])
    rc, out = run(T, "--check")
    ok(rc == 1 and "depends_on 'nobody' is no node" in out, "a dependency on no node fails", out)
    node("engine", "good-two", owner="engine"); node("os", "good-one", owner="os")
    rc, out = run(T, "--check")
    ok(rc == 1 and "used twice" in out, "the same id in two areas fails", out)
    shutil.rmtree(os.path.join(T, "system", "os"))
    rc, out = run(T); rc2, out2 = run(T, "--check")
    ok(rc == 0 and rc2 == 0, "fixed again: the map writes and checks", out + out2)
    node("ui", "late-node", owner="shared", kind="ui")
    rc, out = run(T, "--check")
    ok(rc == 1 and "out of date" in out, "a node added without regenerating the map fails --check", out)
finally:
    shutil.rmtree(T, ignore_errors=True)

# the BIOS POST runs in a bare HOME without failing and writes a valid JSON record
H = tempfile.mkdtemp(prefix="posttest-")
try:
    env = dict(os.environ, HOME=H, PREFIX=os.environ.get("PREFIX", "/usr"))
    r = subprocess.run(["bash", os.path.join(ROOT, "system/bios/post-runner/src/post.sh"), "--json"], env=env, capture_output=True, text=True, timeout=120)
    js = [os.path.join(H, ".meridian/post", f) for f in os.listdir(os.path.join(H, ".meridian/post"))] if os.path.isdir(os.path.join(H, ".meridian/post")) else []
    j = json.load(open(js[0])) if js else {}
    ok(r.returncode == 0 and j.get("version") == 1 and len(j.get("checks", [])) >= 10 and all(c["level"] in ("OK", "WARN", "FAIL", "INFO") for c in j["checks"]),
       "the POST runs in an empty HOME and writes its JSON record", r.stdout[-300:] + r.stderr[-300:])
finally:
    shutil.rmtree(H, ignore_errors=True)

# the pool keeper: a plan changes nothing; folders make 8 owner-only parcels with MAP.md; a tiny reservation is made and released
PT = tempfile.mkdtemp(prefix="pooltest-"); PL = os.path.join(PT, "pool")
try:
    def pool(*a, gb="0.02"):
        return subprocess.run(["bash", os.path.join(ROOT, "system/pool/pool-keeper/src/pool.sh")] + list(a), capture_output=True, text=True, timeout=60,
                              env=dict(os.environ, MERIDIAN_POOL=PL, MERIDIAN_POOL_GB=gb))
    pool("plan", gb="75")
    ok(not os.path.exists(PL), "pool plan changes nothing")
    r = pool("folders"); ps = sorted(os.listdir(PL)) if os.path.isdir(PL) else []
    ok(r.returncode == 0 and ps == ["bridges", "cpp", "data", "logs", "models", "secure", "svc", "sys"] and all(os.path.isfile(os.path.join(PL, x, "MAP.md")) for x in ps)
       and oct(os.stat(PL).st_mode & 0o777) == "0o700", "pool folders: 8 owner-only parcels, each with MAP.md", r.stdout + r.stderr)
    r = pool("reserve"); has = os.path.isfile(os.path.join(PL, ".reserve"))
    r2 = pool("release"); gone = not os.path.exists(os.path.join(PL, ".reserve"))
    ok((r.returncode == 0 and has or "not supported" in r.stdout) and gone and os.path.isdir(os.path.join(PL, "models")), "a reservation is made and given back; the parcels stay", r.stdout + r2.stdout)
finally:
    shutil.rmtree(PT, ignore_errors=True)

# the Termux agent skeleton: one process, a heartbeat, its 4 built-ins, every other command "unknown"
AT = tempfile.mkdtemp(prefix="agenttest-")
try:
    def ag(*a):
        return subprocess.run(["bash", os.path.join(ROOT, "system/phone/termux-agent/src/agent.sh")] + list(a), capture_output=True, text=True, timeout=30,
                              env=dict(os.environ, MERIDIAN_AGENT_DIR=os.path.join(AT, "agent"))).stdout.strip()
    s1 = ag("start"); p1 = ag("send", "ping"); p2 = ag("send", "build", "everything"); s2 = ag("start")
    hb = os.path.isfile(os.path.join(AT, "agent", "heartbeat"))
    s3 = ag("stop"); s4 = ag("status")
    ok(s1.startswith("OK started") and p1 == "pong" and p2.startswith("unknown") and s2.startswith("already running") and hb and s3 == "OK stopped" and s4 == "not running",
       "the Termux agent starts once, beats, answers ping, refuses what it does not have, stops", " | ".join([s1, p1, p2, s2, s3, s4]))
finally:
    subprocess.run(["bash", os.path.join(ROOT, "system/phone/termux-agent/src/agent.sh"), "stop"], capture_output=True, env=dict(os.environ, MERIDIAN_AGENT_DIR=os.path.join(AT, "agent")))
    shutil.rmtree(AT, ignore_errors=True)

print("all ok" if not fails else "%d FAILED" % fails)
sys.exit(1 if fails else 0)
