#!/usr/bin/env python3
"""Builds the second, independent held-out diagnosis benchmark (diag-heldout2).

Captured cases: writes the fixture under fixtures/<id>/ (see fixtures_def.py),
runs the real tool in this sandbox and stores the exact merged stdout+stderr
as the transcript, with the command in provenance.
Format cases: transcript written by hand in the exact format the real program
prints on Termux/Android; provenance says so.

Run:  python3 tests/diag-heldout2/build_cases.py
Then: node tests/diag-heldout2/validate.js
"""
import json
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
FIX = os.path.join(HERE, "fixtures")
OUT = os.path.join(HERE, "heldout")
TS = "2026-11-15T10:00:00Z"
FORMAT_ONLY = "format-of-real-message, not captured on a phone"
P = "/data/data/com.termux/files"
CAPTURE_ENV = {"LC_ALL": "C.UTF-8"}

sys.path.insert(0, HERE)
from fixtures_def import FIXTURES  # noqa: E402

# Components a read-only check could look at in any scenario, with the value a
# check returns when nothing is wrong with them. Each case overrides what differs.
BASELINE = {
    "termux.app": True, "termux.storage": True, "resource.memory": True, "resource.storage": True,
    "android.net": True, "net.dns": True, "net.reach": True, "project.folder": True,
    "project.runsh": True, "hw.cpu": True,
}
CODE_KINDS = ["syntax", "type", "import", "memory"]


def O(source, component, kind, ok, severity="error", file=None, line=None, col=None,
      code=None, message="", evidence=None):
    return {"source": source, "component": component, "kind": kind, "ok": ok,
            "severity": severity, "file": file, "line": line, "col": col,
            "code": code, "message": message, "evidence": evidence, "ts": TS}


def MON(component, ok, message, evidence=None, kind="resource", code=None):
    """A reading from the on-phone monitor (not parsed from the transcript)."""
    return O("monitor", component, kind, ok, "info" if ok else "warning", code=code,
             message=message, evidence=evidence)


def NET(component, ok, message, evidence=None):
    """What the Android app itself measured (Android-side DNS lookup / TCP connect to a literal IP)."""
    return O("android:net", component, "probe", ok, "info" if ok else "error",
             message=message, evidence=evidence)


def probes(pkgs=(), langs=(), extra=None):
    d = dict(BASELINE)
    for p in pkgs:
        d["pkg." + p] = True
    for lang in langs:
        for k in CODE_KINDS:
            d["code.%s.%s" % (lang, k)] = True
    d.update(extra or {})
    return d


CASES = []


def add(cid, title, category, tags, transcript, provenance, observations, probe_truth, truth, notes=""):
    for t in truth:
        probe_truth[t] = False
    CASES.append({"id": cid, "title": title, "category": category, "tags": tags,
                  "transcript": transcript, "provenance": provenance,
                  "observations": observations, "probe_truth": probe_truth,
                  "truth": truth, "notes": notes})


def capture(cid):
    f = FIXTURES[cid]
    d = os.path.join(FIX, cid)
    if os.path.isdir(d):
        shutil.rmtree(d)
    os.makedirs(d)
    for name, body in f["files"].items():
        p = os.path.join(d, name)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", newline="") as fh:
            fh.write(body)
    env_extra = dict(CAPTURE_ENV, **f.get("env", {}))
    env = dict(os.environ, **env_extra)
    # Same wrapping as validate.js: an outer bash merges stderr into stdout.
    env["MBDH_CMD"] = f["command"]
    r = subprocess.run(["bash", "-c", 'bash -c "$MBDH_CMD" 2>&1'], cwd=d, stdout=subprocess.PIPE,
                       stderr=None, text=True, timeout=180, env=env)
    prov = {"method": "captured", "command": f["command"], "cwd": os.path.relpath(d, REPO),
            "captured_abs_cwd": d, "exit_code": r.returncode, "stream": "stdout+stderr merged",
            "env": env_extra, "host": "Linux sandbox (x86_64, glibc), not the phone"}
    if f.get("normalize"):
        prov["normalize"] = f["normalize"]
    if f.get("env_dependent"):
        prov["env_dependent"] = f["env_dependent"]
    return r.stdout, prov


def fmt(basis):
    return {"method": FORMAT_ONLY, "basis": basis}


def cap_add(cid, title, category, tags, obs, pt, truth, notes=""):
    transcript, prov = capture(cid)
    add(cid, title, category, tags, transcript, prov, obs, pt, truth, notes)


# =========================================================== captured: code
cap_add("go-unused-import", "Go: imported and not used", "code", ["clean-code"],
        [O("go build", "code.go.import", "diagnostic", False, file="main.go", line=5, col=2,
           code="UnusedImport", message='"os" imported and not used')],
        probes(["golang"], ["go"]), ["code.go.import"])

cap_add("rust-mismatched-types", "Rust: E0308 u64 assigned to f64", "code", ["clean-code"],
        [O("rustc", "code.rust.type", "diagnostic", False, file="main.rs", line=2, col=21,
           code="E0308", message="mismatched types", evidence="expected `f64`, found `u64`")],
        probes(["rust"], ["rust"]), ["code.rust.type"])

cap_add("java-unclosed-brace", "Java: reached end of file while parsing (unclosed if block)", "code", ["clean-code"],
        [O("javac", "code.java.syntax", "diagnostic", False, file="Main.java", line=7, col=6,
           code="compiler.err.premature.eof", message="reached end of file while parsing")],
        probes(["openjdk-21"], ["java"]), ["code.java.syntax"])

cap_add("ts-relative-import-typo", "TypeScript: TS2307 relative module path typo", "code", ["clean-code"],
        [O("tsc", "code.typescript.import", "diagnostic", False, file="index.ts", line=1, col=30,
           code="TS2307", message="Cannot find module './utls' or its corresponding type declarations.")],
        probes(["nodejs"], ["typescript"], {"project.deps": True}), ["code.typescript.import"],
        "utils.ts exists next to index.ts; the import path is misspelled. Nothing to install.")

cap_add("py-unterminated-string", "Python: unterminated f-string literal", "code", ["clean-code"],
        [O("python3", "code.python.syntax", "diagnostic", False, file="bot.py", line=4, col=12,
           code="SyntaxError", message="unterminated f-string literal (detected at line 4)",
           evidence='return f"hello {name}')],
        probes(["python"], ["python"]), ["code.python.syntax"])

cap_add("py-attribute-typo", "Python: AttributeError str.strp", "code", ["clean-code"],
        [O("python3", "code.python.type", "diagnostic", False, file="clean.py", line=3,
           code="AttributeError", message="'str' object has no attribute 'strp'. Did you mean: 'strip'?",
           evidence='key, value = raw.strp().split("=")')],
        probes(["python"], ["python"]), ["code.python.type"])

cap_add("py-import-name-typo", "Python: cannot import name 'loadz' from json", "code", ["clean-code"],
        [O("python3", "code.python.import", "diagnostic", False, file="cfg.py", line=1,
           code="ImportError", message="cannot import name 'loadz' from 'json'",
           evidence="from json import loadz")],
        probes(["python"], ["python"], {"project.deps": True}), ["code.python.import"],
        "json is the standard library; the name is misspelled, nothing is missing from the system.")

cap_add("cpp-no-matching-function", "C++: no matching function (std::string passed as int)", "code", ["clean-code"],
        [O("clang++", "code.cpp.type", "diagnostic", False, file="probe.cpp", line=14, col=25,
           code="err_ovl_no_viable_function_in_call", message="no matching function for call to 'score'",
           evidence="no known conversion from 'std::string' (aka 'basic_string<char>') to 'int' for 2nd argument")],
        probes(["clang", "libc++"], ["cpp"]), ["code.cpp.type"])

cap_add("js-reference-error", "Node: ReferenceError prot is not defined", "code", ["clean-code"],
        [O("node", "code.javascript.type", "diagnostic", False, file="status.js", line=5, col=32,
           code="ReferenceError", message="prot is not defined",
           evidence='return "http://127.0.0.1:" + prot + path;')],
        probes(["nodejs"], ["javascript"], {"net.port.18090": True}), ["code.javascript.type"],
        "Mentions a localhost URL and port but no network operation happened.")

cap_add("c-asan-heap-use-after-free", "C: AddressSanitizer heap-use-after-free", "code", ["memory-bug"],
        [O("asan", "code.c.memory", "crash", False, "fatal", file="ring.c", line=17,
           code="heap-use-after-free", message="AddressSanitizer: heap-use-after-free on address",
           evidence="freed by thread T0 here: ring.c:16")],
        probes(["clang"], ["c"]), ["code.c.memory"])

cap_add("rust-infinite-recursion", "Rust: main thread overflowed its stack (infinite recursion)", "code",
        ["memory-bug", "runtime-vs-code"],
        [O("tree", "code.rust.memory", "crash", False, "fatal", code="SIGABRT",
           message="has overflowed its stack", evidence="fatal runtime error: stack overflow, aborting"),
         MON("resource.memory", True, "MemAvailable 3.4 GB of 7.5 GB")],
        probes(["rust"], ["rust"]), ["code.rust.memory"],
        "depth() recurses on the same node. Stack overflow is a code bug, not low RAM.")

cap_add("js-max-call-stack", "Node: RangeError Maximum call stack size exceeded", "code",
        ["memory-bug", "runtime-vs-code"],
        [O("node", "code.javascript.memory", "crash", False, file="walk.js", line=3, col=3,
           code="RangeError", message="Maximum call stack size exceeded", evidence="return 1 + countFiles(dir);"),
         MON("resource.memory", True, "MemAvailable 3.1 GB of 7.5 GB")],
        probes(["nodejs"], ["javascript"], {"termux.storage": True}), ["code.javascript.memory"],
        "Mentions /sdcard but never touches the filesystem; storage permission is irrelevant.")

cap_add("c-multi-syntax-and-type", "C: two independent faults (unclosed call paren and pointer-to-int)", "code",
        ["multi-fault", "clean-code"],
        [O("clang", "code.c.type", "diagnostic", False, file="meter.c", line=7, col=9,
           code="-Wint-conversion",
           message="incompatible pointer to integer conversion initializing 'int' with an expression of type 'const char *'"),
         O("clang", "code.c.syntax", "diagnostic", False, file="meter.c", line=8, col=34,
           code="err_expected", message="expected ')'", evidence="note: to match this '('")],
        probes(["clang"], ["c"]), ["code.c.syntax", "code.c.type"])

# =========================================================== captured: system-ish
cap_add("node-eaddrinuse-stale", "Node server: EADDRINUSE, a stale process holds 18080", "system",
        ["port-taken"],
        [O("node", "net.port.18080", "process", False, "fatal", code="EADDRINUSE",
           message="listen EADDRINUSE: address already in use 127.0.0.1:18080")],
        probes(["nodejs"], ["javascript"], {"net.port.18080": False}), ["net.port.18080"],
        "hold_port.py stands in for a stale server left running in another Termux session. "
        "The JS code is fine; the port is taken.")

cap_add("curl-connrefused-llama-server", "curl to llama-server: connection refused (server not running)", "system",
        ["server-down"],
        [O("curl", "proc.llama-server", "process", False, code="curl:7",
           message="Failed to connect to 127.0.0.1 port 18081", evidence="Couldn't connect to server")],
        probes(["curl", "libcurl", "llama-cpp"], extra={"net.port.18081": True, "engine.llama": True,
                                                        "proc.llama-server": False}),
        ["proc.llama-server"],
        "llama-server was never started (or exited). Port 18081 is free; nothing foreign holds it.")

cap_add("py-urlopen-refused-ollama", "Python urllib to Ollama 11434: [Errno 111] Connection refused", "system",
        ["server-down"],
        [O("python3", "proc.ollama", "process", False, code="ECONNREFUSED",
           message="<urlopen error [Errno 111] Connection refused>", file="ask.py", line=10)],
        probes(["python", "ollama"], ["python"], {"net.port.11434": True, "proc.ollama": False}),
        ["proc.ollama"], "`ollama serve` is not running. Loopback connection, the Wi-Fi state is irrelevant.")

cap_add("runsh-march-sigill", "run.sh builds with a foreign -march, binary dies with Illegal instruction", "system",
        ["cpu-mismatch", "misleading"],
        [O("bash", "proc.tok", "crash", False, "fatal", code="SIGILL", message="Illegal instruction",
           file="run.sh", line=3),
         MON("hw.cpu", True, "CPU flags read: avx2 avx512f ... (no xop, no fma4)", kind="resource")],
        probes(["clang", "bash"], ["c"], {"proc.tok": False}), ["project.runsh"],
        "Sandbox analogue of copying -march flags for another CPU: -march=bdver2 emits AMD-only "
        "XOP/FMA4 instructions on an Intel CPU. On a phone the equivalent is e.g. -march=armv9-a+sve2 "
        "on a CPU without SVE. The CPU and the C code are fine; the build line in run.sh is wrong.")

cap_add("runsh-pkill-own-server", "run.sh kills its own freshly started server (signal 9, memory fine)", "system",
        ["signal9", "misleading"],
        [O("bash", "proc.python3", "process", False, "error", code="SIGKILL", message="Killed",
           file="run.sh", line=4),
         MON("resource.memory", True, "MemAvailable 4.2 GB of 7.5 GB")],
        probes(["python", "bash", "procps"], ["python"], {"proc.python3": False, "net.port.18082": True}),
        ["project.runsh"],
        "pkill -9 meant for an old instance runs after the new server started.")

cap_add("py-memoryerror-lowmem", "Python MemoryError loading a 1.2 GB table with little free RAM", "system",
        ["runtime-vs-code"],
        [O("python3", "resource.memory", "crash", False, file="embed.py", line=4, code="MemoryError",
           message="MemoryError"),
         MON("resource.memory", False, "MemAvailable 540 MB of 5.6 GB", evidence="swap 0 B free")],
        probes(["python"], ["python"]), ["resource.memory"],
        "The table genuinely needs ~1.2 GB; the code is not leaking or looping. Captured with "
        "ulimit -v standing in for low free RAM.")

cap_add("py-wrong-folder", "python3 main.py from the parent folder of the project", "system", [],
        [O("python3", "project.folder", "process", False, code="ENOENT",
           message="can't open file", evidence="[Errno 2] No such file or directory",
           file="main.py")],
        probes(["python"], ["python"]), ["project.folder"],
        "main.py lives in meridian-bot/; the user ran it one directory up.")

# =========================================================== format: network
add("wget-no-network-androidnet", "wget model download with no active network (Android probe says none)", "system",
    ["no-network", "android-net"],
    "--2026-11-15 09:58:12--  https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf\n"
    "Resolving huggingface.co (huggingface.co)... failed: No address associated with hostname.\n"
    "wget: unable to resolve host address 'huggingface.co'\n",
    fmt("GNU wget 1.2x resolve failure; bionic EAI_NODATA text"),
    [O("wget", "net.dns", "log", False, code="exit:4",
       message="wget: unable to resolve host address 'huggingface.co'",
       evidence="failed: No address associated with hostname."),
     NET("android.net", False, "no active network", "ConnectivityManager.getActiveNetwork() = null"),
     NET("net.dns", False, "lookup huggingface.co failed", "UnknownHostException"),
     NET("net.reach", False, "TCP connect 1.1.1.1:443 failed", "ENETUNREACH (Network is unreachable)")],
    probes(["wget", "openssl", "resolv-conf"], extra={"net.dns": False, "net.reach": False}),
    ["android.net"], "Airplane mode / Wi-Fi and data off. DNS and reach fail only as a consequence.")

add("pip-no-network", "pip install with the phone fully offline (no Android probe)", "system",
    ["no-network", "ambiguous"],
    "".join(
        "WARNING: Retrying (Retry(total=%d, connect=None, read=None, redirect=None, status=None)) after connection "
        "broken by 'NewConnectionError('<pip._vendor.urllib3.connection.HTTPSConnection object at 0x7b3c9a1d%02x>: "
        "Failed to establish a new connection: [Errno 7] No address associated with hostname')': /simple/flask/\n"
        % (t, 0x50 + t) for t in (4, 3, 2, 1, 0))
    + "ERROR: Could not find a version that satisfies the requirement flask (from versions: none)\n"
      "ERROR: No matching distribution found for flask\n",
    fmt("pip 24/25 retry warnings on Termux (bionic errno 7 text)"),
    [O("pip", "net.dns", "log", False, code="EAI_NODATA",
       message="Failed to establish a new connection: [Errno 7] No address associated with hostname"),
     O("pip", "project.deps", "log", False, code="ResolutionImpossible",
       message="No matching distribution found for flask")],
    probes(["python", "python-pip", "openssl", "resolv-conf"],
           extra={"net.dns": False, "net.reach": False, "project.deps": False}),
    ["android.net"],
    "Same visible symptom as a DNS-only failure; only probes separate them (android.net false here). "
    "project.deps is false only because flask could not be downloaded.")

add("git-clone-dns-only-androidnet", "git clone: Could not resolve host; Android sees network up, DNS down, IP reachable", "system",
    ["dns-only", "android-net"],
    "Cloning into 'llama.cpp'...\n"
    "fatal: unable to access 'https://github.com/ggml-org/llama.cpp.git/': Could not resolve host: github.com\n",
    fmt("git 2.4x over libcurl, resolve failure"),
    [O("git", "net.dns", "log", False, code="curl:6", message="Could not resolve host: github.com"),
     NET("android.net", True, "active network: WIFI", "capabilities: INTERNET, NOT_METERED"),
     NET("net.dns", False, "lookup github.com failed", "UnknownHostException after 5000 ms"),
     NET("net.reach", True, "TCP connect 1.1.1.1:443 ok", "41 ms")],
    probes(["git", "libcurl", "openssl", "resolv-conf"], extra={"net.dns": False}),
    ["net.dns"], "Router DNS is broken; the uplink works.")

add("ssh-dns-only", "ssh: Could not resolve hostname (DNS down, no Android probe)", "system",
    ["dns-only", "ambiguous"],
    "ssh: Could not resolve hostname vps.example.net: No address associated with hostname\n",
    fmt("OpenSSH client resolve failure on Termux (bionic gai_strerror)"),
    [O("ssh", "net.dns", "log", False, code="exit:255",
       message="Could not resolve hostname vps.example.net: No address associated with hostname")],
    probes(["openssh", "openssl", "resolv-conf"], extra={"net.dns": False}),
    ["net.dns"], "Same error text as an offline phone; here Wi-Fi is up and IPs are reachable.")

add("curl-captive-portal-androidnet", "curl TLS name mismatch on hotel Wi-Fi (captive portal, Android probe)", "system",
    ["captive-portal", "misleading", "android-net"],
    "curl: (60) SSL: no alternative certificate subject name matches target host name 'huggingface.co'\n"
    "More details here: https://curl.se/docs/sslcerts.html\n\n"
    "curl failed to verify the legitimacy of the server and therefore could not\n"
    "establish a secure connection to it. To learn more about this situation and\n"
    "how to fix it, please visit the webpage mentioned above.\n",
    fmt("curl 8.x error 60 text"),
    [O("curl", "pkg.ca-certificates", "log", False, code="curl:60",
       message="SSL: no alternative certificate subject name matches target host name 'huggingface.co'"),
     NET("android.net", True, "active network: WIFI", "capabilities: INTERNET; not VALIDATED"),
     NET("net.dns", True, "lookup huggingface.co ok", "1 address: 10.10.0.1"),
     NET("net.reach", False, "TCP connect 1.1.1.1:443 failed", "timeout after 5000 ms")],
    probes(["curl", "libcurl", "openssl", "ca-certificates", "resolv-conf"]),
    ["net.reach"],
    "The portal answers every DNS query with its own address and blocks all other traffic until "
    "the user signs in. The certificate error is a symptom; CA bundle and openssl are fine.")

add("git-push-captive-portal", "git push: Failed to connect after 134 s (portal, no Android probe)", "system",
    ["captive-portal"],
    "fatal: unable to access 'https://github.com/example-user/meridian-notes.git/': Failed to connect to github.com port 443 after 134512 ms: Couldn't connect to server\n",
    fmt("git 2.4x over libcurl 8.x connect timeout"),
    [O("git", "net.reach", "log", False, code="curl:7",
       message="Failed to connect to github.com port 443 after 134512 ms: Couldn't connect to server")],
    probes(["git", "libcurl", "openssl", "resolv-conf"]),
    ["net.reach"], "Name resolved (connect stage reached), traffic is blocked.")

add("termux-resolvconf-broken", "ollama pull: lookup on [::1]:53 refused while Android DNS works (Termux resolv.conf missing)", "system",
    ["dns-only", "android-net", "dependency-up", "misleading"],
    "~ $ ollama pull qwen2.5:0.5b\n"
    "pulling manifest \n"
    "Error: pull model manifest: Get \"https://registry.ollama.ai/v2/library/qwen2.5/manifests/0.5b\": "
    "dial tcp: lookup registry.ollama.ai on [::1]:53: read udp [::1]:43816->[::1]:53: read: connection refused\n",
    fmt("ollama CLI error; Go net resolver falling back to [::1]:53 when resolv.conf is absent"),
    [O("ollama", "net.dns", "log", False, code="lookup",
       message="lookup registry.ollama.ai on [::1]:53: read udp [::1]:43816->[::1]:53: read: connection refused"),
     NET("android.net", True, "active network: WIFI", "capabilities: INTERNET, VALIDATED"),
     NET("net.dns", True, "lookup registry.ollama.ai ok", "2 addresses"),
     NET("net.reach", True, "TCP connect 1.1.1.1:443 ok", "37 ms")],
    probes(["ollama"], extra={"pkg.resolv-conf": False, "proc.ollama": True, "net.port.11434": True}),
    ["pkg.resolv-conf"],
    "$PREFIX/etc/resolv.conf (package resolv-conf) was deleted, so Go's resolver falls back to [::1]:53. "
    "Android's own resolver is fine, so net.dns (the network's DNS service) passes. 'connection refused' "
    "refers to the local DNS fallback, not to ollama's port.")

# =========================================================== format: libraries
add("ffmpeg-libdav1d-two-level", "ffmpeg: libdav1d.so.7 not found, needed by libavcodec", "system",
    ["library-depth-2", "dependency-up"],
    'CANNOT LINK EXECUTABLE "ffmpeg": library "libdav1d.so.7" not found: needed by '
    + P + '/usr/lib/libavcodec.so.61 in namespace (default)\n',
    fmt("Android bionic linker error format (Android 10+)"),
    [O("linker", "proc.ffmpeg", "process", False, "fatal", code="exit:1",
       message='CANNOT LINK EXECUTABLE "ffmpeg": library "libdav1d.so.7" not found',
       evidence="needed by " + P + "/usr/lib/libavcodec.so.61")],
    probes(["ffmpeg", "libdav1d"], extra={"pkg.libdav1d": False, "proc.ffmpeg": False}),
    ["pkg.libdav1d"],
    "ffmpeg -> libavcodec (both from package ffmpeg, intact) -> libdav1d (removed by a partial upgrade).")

add("git-https-libnghttp2-three-level", "git clone: git-remote-https -> libcurl -> libnghttp2 missing", "system",
    ["library-depth-3", "dependency-up"],
    "Cloning into 'whisper.cpp'...\n"
    'CANNOT LINK EXECUTABLE "' + P + '/usr/libexec/git-core/git-remote-https": library "libnghttp2.so" not found: '
    "needed by " + P + "/usr/lib/libcurl.so in namespace (default)\n",
    fmt("git spawning its https remote helper; bionic linker error format"),
    [O("linker", "proc.git-remote-https", "process", False, "fatal", code="exit:1",
       message='library "libnghttp2.so" not found', evidence="needed by " + P + "/usr/lib/libcurl.so")],
    probes(["git", "libcurl", "openssl", "libnghttp2", "resolv-conf"],
           extra={"proc.git-remote-https": False}),
    ["pkg.libnghttp2"],
    "git (ok) -> git-remote-https (ok) -> libcurl (ok) -> libnghttp2 (files missing). Network is fine.")

add("python-lxml-libicu-three-level", "Python import lxml: libicuuc not found, needed by libxml2", "system",
    ["library-depth-3", "misleading", "dependency-up"],
    "Traceback (most recent call last):\n"
    '  File "' + P + '/home/scraper/scrape.py", line 2, in <module>\n'
    "    from lxml import etree\n"
    'ImportError: dlopen failed: library "libicuuc.so.76" not found: needed by '
    + P + "/usr/lib/libxml2.so.2 in namespace (default)\n",
    fmt("CPython 3.12 traceback on Termux with bionic dlopen error"),
    [O("python3", "code.python.import", "diagnostic", False, file="scrape.py", line=2,
       code="ImportError", message='dlopen failed: library "libicuuc.so.76" not found',
       evidence="needed by " + P + "/usr/lib/libxml2.so.2")],
    probes(["python", "python-lxml", "libxml2", "libicu"], ["python"],
           {"pkg.libicu": False, "project.deps": True}),
    ["pkg.libicu"],
    "python -> lxml/etree.so (python-lxml, intact) -> libxml2 (intact) -> libicu (old soname left after "
    "an interrupted upgrade). The Python code and the import line are correct.")

add("rsync-xxhash-dep-broken", "rsync: libxxhash.so.0 not found (rsync package intact)", "system",
    ["dependency-up"],
    'CANNOT LINK EXECUTABLE "rsync": library "libxxhash.so.0" not found: needed by main executable\n',
    fmt("Android bionic linker error format, direct dependency"),
    [O("linker", "proc.rsync", "process", False, "fatal", code="exit:1",
       message='CANNOT LINK EXECUTABLE "rsync": library "libxxhash.so.0" not found')],
    probes(["rsync", "xxhash", "openssl", "zstd", "liblz4"], extra={"proc.rsync": False}),
    ["pkg.xxhash"], "dpkg check of rsync passes; xxhash files were deleted.")

# =========================================================== format: CPU / signals / resources
add("llama-selfbuilt-sigill", "Self-built llama-cli: Illegal instruction (built for SVE, CPU has none)", "system",
    ["cpu-mismatch"],
    "~/llama.cpp $ ./build/bin/llama-cli -m ~/models/Llama-3.2-3B-Instruct-Q4_K_M.gguf -p \"hello\" -n 32\n"
    "Illegal instruction\n",
    fmt("bash job report for SIGILL in a Termux session"),
    [O("bash", "proc.llama-cli", "crash", False, "fatal", code="SIGILL", message="Illegal instruction"),
     MON("hw.cpu", True, "CPU features read from /proc/cpuinfo",
         "fp asimd evtstrm aes pmull sha1 sha2 crc32 atomics fphp asimdhp cpuid asimdrdm lrcpc dcpop asimddp")],
    probes(["llama-cpp", "clang", "cmake"], extra={"engine.llama": False, "proc.llama-cli": False}),
    ["engine.llama"],
    "The user's own build used GGML_CPU_ARM_ARCH=armv9-a+sve2 from a guide for a newer SoC. "
    "The CPU is a normal armv8.2 core; the packaged llama-cpp (pkg) works.")

add("llama-server-killed-lowmem", "llama-server Killed while loading a 9B model, little free RAM", "system",
    ["signal9"],
    "build: 6123 (a1b2c3d4) with clang version 20.1.8 for aarch64-unknown-linux-android24\n"
    "system info: n_threads = 8, n_threads_batch = 8, total_threads = 8\n"
    "llama_model_loader: loaded meta data with 40 key-value pairs and 464 tensors from "
    + P + "/home/models/gemma-2-9b-it-Q4_K_M.gguf (version GGUF V3 (latest))\n"
    "load_tensors:   CPU_Mapped model buffer size =  5459.93 MiB\n"
    "llama_context: n_ctx         = 8192\n"
    "Killed\n",
    fmt("llama.cpp 2025 server startup lines; bash 'Killed' job report"),
    [O("bash", "proc.llama-server", "process", False, "fatal", code="SIGKILL", message="Killed"),
     MON("resource.memory", False, "MemAvailable 1.1 GB of 7.4 GB", "swap 12 MB free"),
     MON("resource.memory", False, "lmkd: Kill 'llama-server' (18324), uid 10287, oom_score_adj 0 to free 5361244kB rss",
         "reason: low watermark is breached and swap is low", kind="log")],
    probes(["llama-cpp"], extra={"engine.llama": True, "proc.llama-server": False}),
    ["resource.memory"])

add("node-signal9-phantom-killer", "Termux session ends with signal 9, plenty of RAM (phantom process killer)", "system",
    ["signal9", "misleading"],
    "~/meridian-web $ node server.js &\n"
    "[1] 23456\n"
    "~/meridian-web $ dashboard on 8090\n"
    "\n"
    "[Process completed (signal 9) - press Enter]\n",
    fmt("Termux terminal session end banner"),
    [O("termux", "proc.node", "process", False, "fatal", code="SIGKILL",
       message="[Process completed (signal 9) - press Enter]"),
     MON("resource.memory", True, "MemAvailable 5.9 GB of 11.2 GB"),
     MON("termux.app", False,
         "ActivityManager: Killing PhantomProcessRecord {b2c9e5f 23456:com.termux/u0a287}: Trying to kill phantom processes, too many phantom processes",
         kind="log")],
    probes(["nodejs"], ["javascript"], {"proc.node": False, "net.port.8090": True}),
    ["termux.app"],
    "Android 12+ phantom-process limit kills Termux children. termux.app here covers the Android-side "
    "restrictions applied to the Termux app (fix: disable child-process restrictions / phantom killer).")

add("llama-model-truncated-storage-full", "llama.cpp says model is corrupted; storage is full (truncated download)", "system",
    ["misleading"],
    "llama_model_loader: loaded meta data with 29 key-value pairs and 291 tensors from models/mistral-7b-instruct-v0.3.Q4_K_M.gguf (version GGUF V3 (latest))\n"
    "llama_model_load: error loading model: tensor 'blk.22.ffn_down.weight' data is not within the file bounds, model is corrupted or incomplete\n"
    "llama_model_load_from_file_impl: failed to load model\n"
    "main: error: unable to load model\n",
    fmt("llama.cpp 2025 loader error lines"),
    [O("llama-cli", "engine.llama", "log", False, code="model-load",
       message="data is not within the file bounds, model is corrupted or incomplete"),
     MON("resource.storage", False, "free 18 MB on /data", "models/mistral-7b-instruct-v0.3.Q4_K_M.gguf 3.1 GB (expected 4.4 GB)")],
    probes(["llama-cpp", "wget"], extra={"engine.llama": True}),
    ["resource.storage"],
    "The download stopped when /data filled up. The llama build is fine.")

add("npm-symlink-eperm-sdcard", "npm install on /storage/emulated/0: EPERM symlink", "system",
    ["misleading"],
    "npm error code EPERM\n"
    "npm error syscall symlink\n"
    "npm error path ../acorn/bin/acorn\n"
    "npm error dest /storage/emulated/0/Projects/meridian-web/node_modules/.bin/acorn\n"
    "npm error errno -1\n"
    "npm error Error: EPERM: operation not permitted, symlink '../acorn/bin/acorn' -> '/storage/emulated/0/Projects/meridian-web/node_modules/.bin/acorn'\n"
    "npm error  [Error: EPERM: operation not permitted, symlink '../acorn/bin/acorn' -> '/storage/emulated/0/Projects/meridian-web/node_modules/.bin/acorn'] {\n"
    "npm error   errno: -1,\n"
    "npm error   code: 'EPERM',\n"
    "npm error   syscall: 'symlink',\n"
    "npm error   path: '../acorn/bin/acorn',\n"
    "npm error   dest: '/storage/emulated/0/Projects/meridian-web/node_modules/.bin/acorn'\n"
    "npm error }\n"
    "npm error\n"
    "npm error The operation was rejected by your operating system.\n"
    "npm error It is likely you do not have the permissions to access this file as the current user\n"
    "npm error\n"
    "npm error If you believe this might be a permissions issue, please double-check the\n"
    "npm error permissions of the file and its containing directories, or try running\n"
    "npm error the command again as root/Administrator.\n"
    "npm error A complete log of this run can be found in: " + P + "/home/.npm/_logs/2026-11-15T09_41_07_312Z-debug-0.log\n",
    fmt("npm 10/11 error block"),
    [O("npm", "termux.storage", "log", False, code="EPERM",
       message="EPERM: operation not permitted, symlink '../acorn/bin/acorn'",
       file="/storage/emulated/0/Projects/meridian-web/node_modules/.bin/acorn")],
    probes(["nodejs"], ["javascript"], {"project.deps": False}),
    ["project.folder"],
    "Shared storage (FUSE/sdcardfs) does not support symlinks; storage permission is granted and writes "
    "work. Fix: keep the project under $HOME. project.deps false only as a consequence.")

add("runsh-bad-interpreter", "run.sh shebang points to /usr/local/bin/bash (not remapped by termux-exec)", "system",
    [],
    "bash: ./run.sh: /usr/local/bin/bash: bad interpreter: No such file or directory\n",
    fmt("bash ENOENT-on-interpreter message"),
    [O("bash", "proc.run.sh", "process", False, code="exit:126",
       message="./run.sh: /usr/local/bin/bash: bad interpreter: No such file or directory")],
    probes(["bash", "termux-exec"], extra={"proc.run.sh": False}),
    ["project.runsh"], "run.sh exists and is executable; only its first line is wrong.")

add("multi-dns-and-port", "run.sh: git pull cannot resolve, then llama-server cannot bind 8080", "system",
    ["multi-fault", "android-net", "port-taken"],
    "+ git pull --ff-only\n"
    "fatal: unable to access 'https://github.com/ggml-org/llama.cpp.git/': Could not resolve host: github.com\n"
    "+ llama-server -m " + P + "/home/models/qwen2.5-1.5b-instruct-q4_k_m.gguf --host 127.0.0.1 --port 8080\n"
    "build: 6123 (a1b2c3d4) with clang version 20.1.8 for aarch64-unknown-linux-android24\n"
    "main: couldn't bind HTTP server socket, hostname: 127.0.0.1, port: 8080\n",
    fmt("bash -x trace, git/libcurl resolve error, llama-server bind error"),
    [O("git", "net.dns", "log", False, code="curl:6", message="Could not resolve host: github.com"),
     O("llama-server", "net.port.8080", "process", False, "fatal", code="bind",
       message="couldn't bind HTTP server socket, hostname: 127.0.0.1, port: 8080"),
     NET("android.net", True, "active network: MOBILE", "capabilities: INTERNET"),
     NET("net.dns", False, "lookup github.com failed", "UnknownHostException after 5000 ms"),
     NET("net.reach", True, "TCP connect 1.1.1.1:443 ok", "88 ms")],
    probes(["git", "libcurl", "llama-cpp", "resolv-conf"],
           extra={"engine.llama": True, "proc.llama-server": False}),
    ["net.dns", "net.port.8080"],
    "Two independent faults: carrier DNS is down, and an old server from yesterday still holds 8080. "
    "proc.llama-server (ours) is not running only because the bind failed.")

add("multi-storage-and-missing-pkg", "cp from /sdcard denied, then llama-cli not installed", "system",
    ["multi-fault"],
    "~ $ cp /sdcard/Download/qwen2.5-0.5b-instruct-q4_k_m.gguf ~/models/\n"
    "cp: cannot stat '/sdcard/Download/qwen2.5-0.5b-instruct-q4_k_m.gguf': Permission denied\n"
    "~ $ llama-cli -m ~/models/qwen2.5-0.5b-instruct-q4_k_m.gguf\n"
    "The program llama-cli is not installed. Install it by executing:\n"
    " pkg install llama-cpp\n",
    fmt("GNU coreutils cp error; Termux command-not-found handler text"),
    [O("cp", "termux.storage", "log", False, code="EACCES",
       message="cannot stat '/sdcard/Download/qwen2.5-0.5b-instruct-q4_k_m.gguf': Permission denied"),
     O("command-not-found", "pkg.llama-cpp", "log", False, code="exit:127",
       message="The program llama-cli is not installed.")],
    probes(["coreutils"], extra={"engine.llama": False}),
    ["termux.storage", "pkg.llama-cpp"],
    "termux-setup-storage never run, and llama-cpp never installed. engine.llama fails only because "
    "there is no binary.")

add("meridian-chat-connect-refused", "Meridian Chat logcat: ConnectException to 127.0.0.1:8080 (server not started)", "system",
    ["server-down", "misleading"],
    "11-15 10:12:03.551 14522 14610 E MeridianChat: request failed\n"
    "11-15 10:12:03.551 14522 14610 E MeridianChat: java.net.ConnectException: Failed to connect to /127.0.0.1:8080\n"
    "11-15 10:12:03.551 14522 14610 E MeridianChat: \tat okhttp3.internal.connection.RealConnection.connectSocket(RealConnection.kt:297)\n"
    "11-15 10:12:03.551 14522 14610 E MeridianChat: \tat okhttp3.internal.connection.RealConnection.connect(RealConnection.kt:207)\n"
    "11-15 10:12:03.551 14522 14610 E MeridianChat: Caused by: java.net.ConnectException: failed to connect to /127.0.0.1 (port 8080) from /127.0.0.1 (port 45672) after 10000ms: isConnected failed: ECONNREFUSED (Connection refused)\n",
    fmt("logcat threadtime format; OkHttp 4 / libcore ConnectException text"),
    [O("logcat", "proc.llama-server", "log", False, code="ECONNREFUSED",
       message="Failed to connect to /127.0.0.1:8080",
       evidence="isConnected failed: ECONNREFUSED (Connection refused)")],
    probes(["llama-cpp"], extra={"engine.llama": True, "proc.llama-server": False, "net.port.8080": True,
                                 "app.com.meridian.chat.crash": True}),
    ["proc.llama-server"],
    "A handled exception in the app (no crash). The user never started llama-server in Termux. "
    "Loopback only: Wi-Fi state is irrelevant.")


def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    names = []
    for c in CASES:
        name = c["id"] + ".json"
        names.append(name)
        with open(os.path.join(OUT, name), "w") as f:
            json.dump(c, f, indent=2, ensure_ascii=False)
            f.write("\n")
    manifest = {
        "version": 1,
        "generated_by": "tests/diag-heldout2/build_cases.py",
        "independent_of": "tests/diag-heldout (no shared scenarios with its dev split; its heldout/cases were not read)",
        "conventions": {
            "truth": "Set of root-cause components. Components that fail only because something upstream failed are not in truth.",
            "probe_truth": "What a read-only check of that component would really return (true = passes). Every component that could plausibly be checked is given: the baseline set (termux.app, termux.storage, resource.memory, resource.storage, android.net, net.dns, net.reach, project.folder, project.runsh, hw.cpu), the package of each command and its library packages, code.<lang>.{syntax,type,import,memory} for the languages involved, and relevant net.port.N / proc.X. Downstream components may be false as a consequence (e.g. net.dns when the phone is offline); they are then not in truth.",
            "android.net": "The phone has an active network (Wi-Fi or mobile data).",
            "net.dns": "The network's DNS service answers names (as Android's resolver sees it). Termux's own resolver config is pkg.resolv-conf.",
            "net.reach": "TCP to a literal public IP (e.g. 1.1.1.1:443) succeeds.",
            "android:net observations": "source 'android:net', kind 'probe': what the Android app measured itself (active network, Android-side DNS lookup, TCP connect to a literal IP).",
            "hw.cpu": "The CPU (feature flags readable, a normal supported core). It is never the root cause when a binary was built for a CPU feature the phone lacks; that is the build (engine.llama / project.runsh).",
            "net.port.N": "Port N is not held by an unexpected (stale/foreign) process. Nothing listening = true.",
            "proc.X": "Process X is running/serving.",
            "termux.app": "The Termux Android app and the Android-side restrictions applied to it (battery optimisation, phantom process killer).",
            "project.runsh": "The project's launcher script is fine (present, executable, valid shebang, correct commands). True when not involved.",
            "project.folder": "The command runs in the right folder and the project sits where it can work (e.g. not on shared storage).",
            "code categories": "syntax = parser rejects; type = semantic errors incl. undeclared names and runtime TypeError/NameError/AttributeError/ReferenceError; import = header/module resolution; memory = memory/stack safety bugs in the program (use-after-free, infinite recursion).",
            "pkg.<name>": "Termux package by its real Termux package name.",
            "monitor observations": "source 'monitor': readings from the on-phone monitor (meminfo, df, /proc/cpuinfo, logcat lines it collected). Not parsed from the transcript.",
        },
        "dev": [],
        "heldout": names,
    }
    with open(os.path.join(HERE, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)
        f.write("\n")
    cap = sum(1 for c in CASES if c["provenance"]["method"] == "captured")
    print("wrote %d cases (%d captured, %d format-only)" % (len(CASES), cap, len(CASES) - cap))


if __name__ == "__main__":
    main()
