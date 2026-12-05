#!/usr/bin/env python3
"""system/ skeleton (3.0.33, manifest v2): the node manifests are valid, the generated map and node headers are up to date,
and the checker catches what it is there for (closed lists, paths outside a repository or missing, unknown repository,
relationships to nothing, VERIFIED from a search, id not its folder, missing CONTEXT.md, duplicate ids, stale map);
the POST, the pool keeper and the agent skeleton run.
    python3 tests/systemtest.py"""
import glob, json, os, shutil, subprocess, sys, tempfile, time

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
r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "syscontext.py"), "--check"], capture_output=True, text=True)
ok(r.returncode == 0, "every node's CONTEXT.md header matches its manifest", r.stdout[-300:])

T = tempfile.mkdtemp(prefix="systest-")
try:
    os.makedirs(os.path.join(T, "tools")); shutil.copy(os.path.join(ROOT, "tools", "sysmap.py"), os.path.join(T, "tools"))
    shutil.copytree(os.path.join(ROOT, "system", "schema"), os.path.join(T, "system", "schema"))
    for f in ("repos.json", "products.json"):
        shutil.copy(os.path.join(ROOT, "system", f), os.path.join(T, "system", f))
    os.makedirs(os.path.join(T, "src")); open(os.path.join(T, "src", "A.java"), "w").write("class A {}\n")

    def node(area, nid, **kw):
        d = os.path.join(T, "system", area, nid); os.makedirs(d, exist_ok=True)
        m = {"schema": 2, "id": nid, "name": "A part", "area": area, "owner": "core", "product_app": None, "kind": "service", "technology": ["Java"],
             "status": "present", "evidence": {"level": "INFERRED", "basis": "a test record", "method": "repo-search"}, "access": "unknown",
             "isolation": "unknown", "source_paths": [{"repo": "clean-meridian", "path": "src/A.java"}], "relationships": {}, "summary": "A part for the test."}
        m.update(kw); ctx = m.pop("_ctx", True)
        json.dump(m, open(os.path.join(d, "node-manifest.json"), "w"))
        if ctx:
            open(os.path.join(d, "CONTEXT.md"), "w").write("# A part\n")

    def bad(why, expect, **kw):
        node("core", "good-one", **kw)
        rc, out = run(T, "--check")
        ok(rc == 1 and expect in out, why, out)
        node("core", "good-one")

    node("core", "good-one"); node("engine", "good-two", owner="engine", relationships={"depends_on": ["good-one"], "consumes": ["app:chat"]})
    rc, out = run(T)
    ok(rc == 0 and json.load(open(os.path.join(T, "system", "map.json")))["nodes"] == 2, "two good nodes make a map of 2", out)
    rc, out = run(T, "--check")
    ok(rc == 0, "a fresh map passes --check", out)
    bad("a status outside the closed list fails", "not one of", status="maybe")
    bad("a technology outside the closed list fails", "not one of", technology=["Rust"])
    bad("an isolation outside the closed list fails", "not one of", isolation="rooted")
    bad("an absolute source path fails", "INVALID_PATH", source_paths=[{"repo": "clean-meridian", "path": "/etc/passwd"}])
    bad("a path leaving the repository fails", "INVALID_PATH", source_paths=[{"repo": "clean-meridian", "path": "src/../../x"}])
    bad("an unknown repository fails", "INVALID_PATH", source_paths=[{"repo": "elsewhere", "path": "src/A.java"}])
    bad("a missing file fails", "PATH_NOT_FOUND", source_paths=[{"repo": "clean-meridian", "path": "src/B.java"}])
    bad("a relationship to no node fails", "is no node", relationships={"depends_on": ["nobody"]})
    bad("a relationship type outside the list fails", "not one of", relationships={"likes": ["good-two"]})
    bad("VERIFIED from a repository search fails", "VERIFIED needs", evidence={"level": "VERIFIED", "basis": "found by grep", "method": "repo-search", "checked_at": "2026-12-05"})
    node("phone", "wrong-folder", id="other-id")
    rc, out = run(T, "--check")
    ok(rc == 1 and "is not its folder name" in out, "an id that is not its folder fails", out)
    shutil.rmtree(os.path.join(T, "system", "phone"))
    node("phone", "no-context", owner="phone", _ctx=False)
    rc, out = run(T, "--check")
    ok(rc == 1 and "no CONTEXT.md" in out, "a node without CONTEXT.md fails", out)
    shutil.rmtree(os.path.join(T, "system", "phone"))
    node("os", "good-one", owner="os")
    rc, out = run(T, "--check")
    ok(rc == 1 and "used twice" in out, "the same id in two areas fails", out)
    shutil.rmtree(os.path.join(T, "system", "os"))
    rc, out = run(T); rc2, out2 = run(T, "--check")
    ok(rc == 0 and rc2 == 0, "fixed again: the map writes and checks", out + out2)
    node("ui", "late-node", owner="shared", kind="ui")
    rc, out = run(T, "--check")
    ok(rc == 1 and "out of date" in out, "a node added without regenerating the map fails --check", out)
    shutil.copy(os.path.join(ROOT, "tools", "sysatlas.py"), os.path.join(T, "tools"))
    rc, out = run(T); first = {f: open(os.path.join(T, "system", "atlas", f)).read() for f in os.listdir(os.path.join(T, "system", "atlas"))}
    run(T); second = {f: open(os.path.join(T, "system", "atlas", f)).read() for f in os.listdir(os.path.join(T, "system", "atlas"))}
    ok(rc == 0 and len(first) == 8 and first == second, "the atlas has its 8 maps and is the same every time", out)
    open(os.path.join(T, "system", "atlas", "PORT_MAP.md"), "a").write("hand edit\n")
    rc, out = run(T, "--check")
    ok(rc == 1 and "PORT_MAP.md is out of date" in out, "a hand-edited atlas map fails --check", out)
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

# the scan (repository + phone, one script): read-only, finds boot scripts and references, skips other repositories,
# names secret files without opening them, and still finds Gaming's DND in the repository part
PH = tempfile.mkdtemp(prefix="scantest-")
try:
    for d in (".termux/boot", "sandbox", "llama.cpp/.git", "llama.cpp/models", "models"):
        os.makedirs(os.path.join(PH, d))
    for i in range(500):
        open(os.path.join(PH, "llama.cpp", "f%d.py" % i), "w").write("x\n")
    open(os.path.join(PH, "llama.cpp", "models", "ggml-vocab.gguf"), "w").write("GGUF")
    open(os.path.join(PH, "models", "q.gguf"), "w").write("GGUF")
    open(os.path.join(PH, ".termux", "boot", "start.sh"), "w").write("llama-server --port 8080 &\npython3 ~/sandbox/run.py\n")
    open(os.path.join(PH, "sandbox", "run.py"), "w").write("URL='http://127.0.0.1:8081/v1'\nTOKEN='" + "Zx9" * 20 + "'\n")
    open(os.path.join(PH, ".api_key"), "w").write("do-not-read-me\n")
    r = subprocess.run([sys.executable, os.path.join(ROOT, "system/os/inventory-to-manifests/src/scan.py")], capture_output=True, text=True, timeout=300,
                       env=dict(os.environ, HOME=PH))
    rep = glob.glob(os.path.join(PH, ".meridian", "scan", "scan-*.txt")); t = open(rep[0]).read() if rep else ""
    ok(r.returncode == 0 and "start.sh" in t and "127.0.0.1:8081" in t and "~/.api_key" in t and "do-not-read-me" not in t and "Zx9Zx9Zx9" not in t
       and "~/models/q.gguf" in t and "llama.cpp/f1" not in t and "ggml-vocab" not in t and "GameBubbleService" in t,
       "the scan: boot scripts, references and models found, other repositories skipped, secrets never opened, Gaming's DND found", (r.stdout + r.stderr)[-400:])
finally:
    shutil.rmtree(PH, ignore_errors=True)

# the trace: from a running script and a boot file it follows calls (also after cd) and home paths, says which folders
# nothing reaches, names a broken chain, and --copy copies reached scripts but never a secret
TR = tempfile.mkdtemp(prefix="tracetest-")
sl = None
try:
    for d in ("svc", "junk", ".termux/boot", "tools"):
        os.makedirs(os.path.join(TR, d))
    open(os.path.join(TR, ".termux/boot/go.sh"), "w").write("cd ~/tools\nsh helper.sh\npython3 ~/svc/lib.py\n")
    open(os.path.join(TR, "tools/helper.sh"), "w").write("echo hi\n")
    open(os.path.join(TR, "svc/serve.sh"), "w").write("sleep 30\n# ~/svc/gone.py\n")
    open(os.path.join(TR, "svc/lib.py"), "w").write("x = 1\n")
    open(os.path.join(TR, "svc/.api_key"), "w").write("do-not-copy\n")
    open(os.path.join(TR, "junk/a.txt"), "w").write("a\n")
    open(os.path.join(TR, ".termux/boot/go.sh"), "a").write("sh ~/svc/hook.sh\n")
    open(os.path.join(TR, "svc/hook.sh"), "w").write("echo $1 >> ~/svc/history.tsv\n")
    open(os.path.join(TR, "svc/history.tsv"), "w").write("cat ~/junk/a.txt\n")
    sl = subprocess.Popen(["sh", os.path.join(TR, "svc/serve.sh")])
    time.sleep(0.3)
    r = subprocess.run([sys.executable, os.path.join(ROOT, "system/os/inventory-to-manifests/src/scan.py"), "--copy"], capture_output=True, text=True, timeout=300,
                       env=dict(os.environ, HOME=TR))
    rep = glob.glob(os.path.join(TR, ".meridian", "scan", "scan-*.txt")); t = open(rep[0]).read() if rep else ""
    cp = [os.path.relpath(f, TR) for f in glob.glob(os.path.join(TR, ".meridian", "salvage", "*", "**", "*"), recursive=True) if os.path.isfile(f)]
    ok(r.returncode == 0 and "~/svc: RUNS NOW" in t and "~/tools: STARTS BY ITSELF" in t and "~/junk: NOT REACHED" in t and "~/svc/gone.py" in t and "~/svc/history.tsv" in t
       and any(c.endswith("tools/helper.sh") for c in cp) and any(c.endswith("WHY.txt") for c in cp) and not any("api_key" in c for c in cp) and "Repository" not in t,
       "the trace: chains from a process and a boot file, folders nothing reaches, a broken chain, a copy without secrets", (r.stdout + r.stderr)[-400:] + t[-600:])
finally:
    if sl:
        sl.kill()
    shutil.rmtree(TR, ignore_errors=True)

r = subprocess.run([sys.executable, os.path.join(ROOT, "system/core/knowledge-store/src/knowledge_inventory.py")], capture_output=True, text=True, timeout=120)
ok(r.returncode == 0 and all(("%d. " % i) in r.stdout for i in range(1, 7)), "the knowledge inventory reads the pack and prints its 6 sections", (r.stdout + r.stderr)[-300:])


# the features snapshot (repository only): written; every app has its records, Parallel's systems are all there
FO = tempfile.mkdtemp(prefix="features-")
r = subprocess.run([sys.executable, os.path.join(ROOT, "system/os/inventory-to-manifests/src/features.py")], capture_output=True, text=True, timeout=300,
                   env=dict(os.environ, MERIDIAN_FEATURES_OUT=FO))
fj = json.load(open(os.path.join(FO, "parallel.json"))) if os.path.isfile(os.path.join(FO, "parallel.json")) else {"systems": {}, "views": []}
shutil.rmtree(FO, ignore_errors=True)
ok(r.returncode == 0 and all(k in fj["systems"] for k in ("Fixer (Diagnose)", "Debugger", "Labs", "Android Lab", "Plan (Project)", "Code on request and Build"))
   and [v["view"] for v in fj["views"]][:3] == ["home", "diagnose", "plan"],
   "features: written, Parallel's Fixer, Debugger, Labs, Android Lab, Plan and Build recorded", r.stdout + r.stderr)

print("all ok" if not fails else "%d FAILED" % fails)
sys.exit(1 if fails else 0)
