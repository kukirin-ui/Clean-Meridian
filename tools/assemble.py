#!/usr/bin/env python3
"""Assemble the web part of the five apps into out/assets/ (build output, never kept in git).

Each app's own files are in apps/<app>/web. Code and files used by more than one app exist once, in shared/web:
  - shared/web/shared.json says which apps get which shared file or folder as a file;
  - a page pulls shared code inline with /*#include <file>#*/ (the file is taken from shared/web).
  - 2.5.9 isolation: each app builds from the version of every shared item it pinned in apps/<app>/web/shared.lock.json
    (Git object ids, see tools/pins.py). An edit in shared/web reaches an app only after "tools/pins.py pin <app> <item>",
    so a mistake there cannot break the apps that were not pinned to it. An item the app uses without a pin stops the build.

    python3 tools/assemble.py          build out/assets/{www,www_gaming,www_parallel,www_nullcloud,hub}

The output folder names are the ones the builds and the tests use: www = Chat, www_gaming = Gaming,
www_parallel = Parallel, www_nullcloud = NullCloud, hub = Core.
"""
import base64
import hashlib
import json
import os
import tempfile
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = os.path.join(ROOT, "shared", "web")
OUT = os.path.join(ROOT, "out", "assets")
APPS = {"chat": "www", "gaming": "www_gaming", "parallel": "www_parallel", "nullcloud": "www_nullcloud", "core": "hub"}
INCLUDE = re.compile(r"/\*#include ([\w./-]+)#\*/")
THIRD = os.path.join(ROOT, "apps", "core", "android", "third_party", "libadb-android")
# name, where it is used, licence, the licence text shown (a file in this repository, or a line that says where to read it)
LICENCES = [
    ("libadb-android", "Meridian Core", "MIT, Apache-2.0, BSD-3-Clause", [os.path.join(THIRD, "NOTICE"), os.path.join(THIRD, "LICENSE-MIT.txt"), os.path.join(THIRD, "LICENSE-BSD-3-Clause.txt")]),
    ("AndroidX, Jetpack Compose and Conscrypt", "Meridian Core", "Apache-2.0", [os.path.join(THIRD, "LICENSE-Apache-2.0.txt")]),
    ("Bouncy Castle", "Meridian Core", "Bouncy Castle Licence (MIT style)", "Copyright (c) 2000-2024 The Legion of the Bouncy Castle Inc. (https://www.bouncycastle.org). The licence text is at https://www.bouncycastle.org/licence.html"),
    ("BoringSSL", "Meridian Core", "its own open-source licences", "The licence text is at https://boringssl.googlesource.com/boringssl/+/HEAD/LICENSE"),
    ("Source Serif", "Meridian Core", "SIL Open Font License 1.1", [os.path.join(ROOT, "apps", "core", "web", "fonts", "OFL.md")]),
    ("Open English WordNet", "optional download in Meridian Chat", "CC BY 4.0", "The licence text is at https://creativecommons.org/licenses/by/4.0/legalcode"),
    ("Bergamot translator (Mozilla, github.com/mozilla/translations, inference/)", "Meridian Core (Translator engine)", "MPL-2.0", "Unmodified source at https://github.com/mozilla/translations (commit in tools/translator/build.sh). The licence text is at https://www.mozilla.org/MPL/2.0/"),
    ("Marian NMT, SentencePiece, ruy, ssplit-cpp, PCRE2, simd_utils", "Meridian Core (Translator engine, inside Bergamot)", "MIT, Apache-2.0, BSD-3-Clause", "Each project's licence is in its folder of github.com/mozilla/translations (inference/marian-fork and inference/3rd_party) at the commit in tools/translator/build.sh."),
    ("Firefox Translations models, Croatian <-> English", "Meridian Core (Translator, downloaded by Core's setup)", "MPL-2.0", "github.com/mozilla/firefox-translations-models (models/tiny/hren and enhr). The licence text is at https://www.mozilla.org/MPL/2.0/"),
]


# 3.0.00: the Theme Studio's presets and icon sets, each licence as its project ships it (tools/themepresets.py)
_TI = os.path.join(ROOT, "third_party", "themes", "index.json")
if os.path.exists(_TI):
    for _p, _l, _f in json.load(open(_TI)):
        LICENCES.append((_p, "Theme Studio (Meridian Core) and every app's theme", _l, [os.path.join(ROOT, _f)]))
# Gruvbox ships no licence file; its README says MIT/X11
# 3.0.00 Aurora (Auralis) and Meridian's setup: the engine built into Core, and the models Core downloads by itself
SHERPA = os.path.join(ROOT, "apps", "core", "android", "core", "src", "main", "java", "com", "k2fsa", "sherpa", "onnx", "LICENSE")
LICENCES += [
    ("sherpa-onnx (k2-fsa, v2.0.3: its Kotlin API and native library)", "Meridian Core (Aurora: voice, ears, wake word)", "Apache-2.0", [SHERPA]),
    ("ONNX Runtime (Microsoft, inside sherpa-onnx)", "Meridian Core (Aurora)", "MIT", "Copyright (c) Microsoft Corporation. MIT licence: https://github.com/microsoft/onnxruntime/blob/main/LICENSE"),
    ("Apache Commons Compress", "Meridian Core (reads the models' release archives)", "Apache-2.0", "Copyright The Apache Software Foundation. https://www.apache.org/licenses/LICENSE-2.0"),
    ("Kokoro-82M v1.0 (hexgrad), int8 for sherpa-onnx", "Meridian Core (Aurora's voice, downloaded by Core's setup)", "Apache-2.0", "https://huggingface.co/hexgrad/Kokoro-82M · https://www.apache.org/licenses/LICENSE-2.0"),
    ("Streaming Zipformer, English (k2-fsa icefall, 2023-06-26)", "Meridian Core (Aurora's ears, downloaded by Core's setup)", "Apache-2.0", "https://github.com/k2-fsa/icefall · https://www.apache.org/licenses/LICENSE-2.0"),
    ("Silero VAD", "Meridian Core (Aurora's ears, downloaded by Core's setup)", "MIT", "Copyright (c) Silero Team. https://github.com/snakers4/silero-vad/blob/master/LICENSE"),
    ("Keyword spotter, English (k2-fsa, GigaSpeech 3.3M)", "Meridian Core (Aurora's wake word, downloaded by Core's setup)", "Apache-2.0", "https://github.com/k2-fsa/sherpa-onnx · https://www.apache.org/licenses/LICENSE-2.0"),
    ("Qwen3-Embedding-0.6B (Alibaba Qwen)", "Termux (search by meaning, set up by Core)", "Apache-2.0", "https://huggingface.co/Qwen/Qwen3-Embedding-0.6B · https://www.apache.org/licenses/LICENSE-2.0"),
    ("Qwen3.5-4B (Alibaba Qwen), with Meridian's 14 adapters", "Termux (preset, downloaded only if you say yes)", "Apache-2.0", "https://huggingface.co/Qwen · https://www.apache.org/licenses/LICENSE-2.0"),
]
LICENCES.append(("Gruvbox", "Theme Studio (Meridian Core)", "MIT/X11", "The Gruvbox palette (colors/gruvbox.vim) by Pavel Pertsev. The project's README states the MIT/X11 licence; the repository has no licence file. https://github.com/morhetz/gruvbox"))


def licences_js():
    """meridian-licenses.js: the open-source notices, read when the Licenses page is opened."""
    rows = []
    for name, where, licence, text in LICENCES:
        if isinstance(text, list):
            text = "\n\n".join(open(f, encoding="utf-8").read().strip() for f in text)
        rows.append({"name": name, "where": where, "licence": licence, "text": text})
    return "/* Built by tools/assemble.py from the licence files in this repository. Do not edit. */\nwindow.MERIDIAN_LICENSES = " + json.dumps(rows, ensure_ascii=False) + ";\n"



DIAG_TOOLS = [os.path.join(ROOT, "tools", "diag", n) for n in ("analyze.py", "monitor.py")]


def diag_tools_js():
    """meridian-diag-tools.js (Parallel only): tools/diag/analyze.py and monitor.py, gzip + base64, for Diagnose to write
    into Termux (~/.meridian/diag) in the same way the page already writes its helper scripts (printf ... | base64 -d),
    only after the user taps Run on the command that does it. version = the first 12 hex digits of their SHA-256."""
    import base64, gzip, hashlib
    h, files = hashlib.sha256(), {}
    for f in DIAG_TOOLS:
        data = open(f, "rb").read()
        h.update(os.path.basename(f).encode() + b"\0" + data + b"\0")
        files[os.path.basename(f)] = {"bytes": len(data), "gz64": base64.b64encode(gzip.compress(data, 9, mtime=0)).decode("ascii")}
    return ("/* Built by tools/assemble.py from tools/diag/*.py. Do not edit. */\nwindow.MERIDIAN_DIAG_TOOLS = "
            + json.dumps({"version": h.hexdigest()[:12], "files": files}, sort_keys=True) + ";\n")


def gen_data_js():
    """meridian-gen-data.js (Parallel only): the generator's code blocks, apps/parallel/web/gen/<lang>.json, as one script.
    The page reads files from file:// and the WebView does not allow fetching local files, so the data is inlined here."""
    d = os.path.join(ROOT, "apps", "parallel", "web", "gen")
    data = {n[:-5]: json.load(open(os.path.join(d, n), encoding="utf-8")) for n in sorted(os.listdir(d)) if n.endswith(".json")}
    return "/* Built by tools/assemble.py from apps/parallel/web/gen/*.json. Do not edit. */\nwindow.MERIDIAN_GEN = " + json.dumps(data, separators=(",", ":"), sort_keys=True) + ";\n"


def copy(src, dst):
    if os.path.isdir(src):
        shutil.copytree(src, dst, dirs_exist_ok=True)
    else:
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(src, dst)


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pins  # noqa: E402


def resolve(app, item, lock):
    """the path of the version of shared/web/<item> this app is pinned to (the working tree when it is the same)"""
    oid = lock.get(item)
    if not oid:
        sys.exit("assemble: %s uses shared/web/%s without a pin. Run: python3 tools/pins.py pin %s %s" % (app, item, app, item))
    path = os.path.join(SHARED, item)
    if os.path.exists(path) and pins.current_id(item) == oid:
        return path
    dst = os.path.join(PINNED, app, item)
    if not os.path.exists(dst):
        try:
            pins.extract(oid, dst)
        except RuntimeError as e:
            sys.exit("assemble: the pinned %s of %s (%s) is not in Git: %s" % (item, app, oid[:12], e))
    return dst


# Audit R2: a family page carries bridges that reach Termux, so it allows only its own scripts. Inline <script> blocks are
# allowed by their SHA-256, worked out here on the assembled page, so an injected script never runs. A page that already
# has a policy keeps it, with 'unsafe-inline' in script-src replaced by those hashes.
INLINE = re.compile(r"<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)</script>")
CSP_META = re.compile(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)"\s*/?>')


def csp(html):
    hashes = " ".join("'sha256-%s'" % base64.b64encode(hashlib.sha256(b.encode("utf-8")).digest()).decode()
                      for b in dict.fromkeys(INLINE.findall(html)))
    m = CSP_META.search(html)
    if m:
        if "'unsafe-inline'" not in re.search(r"script-src([^;]*)", m.group(1)).group(1):
            return html
        rules = re.sub(r"(script-src[^;]*?)\s*'unsafe-inline'", lambda x: x.group(1) + (" " + hashes if hashes else ""), m.group(1))
        return html[:m.start()] + '<meta http-equiv="Content-Security-Policy" content="%s" />' % rules + html[m.end():]
    rules = "script-src 'self'%s; object-src 'none'; base-uri 'none'; frame-src 'none'" % (" " + hashes if hashes else "")
    return re.sub(r"<head>", '<head>\n<meta http-equiv="Content-Security-Policy" content="%s" />' % rules, html, count=1)


PINNED = os.path.join(tempfile.gettempdir(), "meridian-pinned-%d" % os.getpid())

# 3.0.30 no script is silently off. A page carries a script either because its index.html loads it with <script src>, or
# because another file loads it later (LAZY, checked: the loader must name it), or because it is kept on purpose and not
# loaded (KEPT, with the reason). Any other shipped script, or a <script src> whose file is not there, stops the build:
# that is how meridian-struct.js sat in Parallel for weeks without being loaded.
LAZY = {
    "skill-trees.js": "meridian-router.js",       # the skill tree page loads it when it opens
    "skill-cards.js": "meridian-router.js",       # Parallel's skill cards, loaded on demand
    "meridian-licenses.js": "index.html",         # the licences sheet loads it when it opens
}
KEPT = {
    ("parallel", "cluster-switch.js"): "Parallel keeps a copy of Chat's cluster sheet (tests/clustertest.js keeps them equal); only Chat loads it",
}
SCRIPT_SRC = re.compile(r'<script[^>]*\bsrc="([^"]+)"')


def check_scripts(app, out, html):
    """the build check above; returns the problems (empty: every script is accounted for)"""
    loaded = [s for s in SCRIPT_SRC.findall(html) if not re.match(r"^[a-z]+:", s)]
    bad = ["index.html loads %s, which is not in the app" % s for s in loaded if not os.path.isfile(os.path.join(out, s))]
    for name in sorted(f for f in os.listdir(out) if f.endswith(".js")):
        if name in loaded or (app, name) in KEPT:
            continue
        loader = LAZY.get(name)
        if loader:
            path = os.path.join(out, loader)
            text = html if loader == "index.html" else open(path, encoding="utf-8", errors="replace").read() if os.path.isfile(path) else ""
            if name in text:
                continue
            bad.append("%s is declared as loaded by %s, which does not name it" % (name, loader))
            continue
        bad.append("%s ships but nothing loads it (add it to index.html, or to LAZY/KEPT in tools/assemble.py with the reason)" % name)
    return bad


# 3.0.30 the start watch: the first script of every page before its script files. It writes down every script that could not be loaded (not found)
# or stopped with an error while the page was starting (window.MeridianStart.failed); meridian-mind.js sends that list to
# Core in the check-in ("miss") and Core's roster shows the app DEGRADED with the files named. A script that fails later,
# after the page has started, is not counted: that is a bug in one action, not a missing part.
START_WATCH = r"""/* meridian start watch (tools/assemble.py; written as meridian-start.js, loaded before every other script file) */(function(){var W=window,f=[],up=false,seen={};
function nm(u){u=String(u||"");var b=String(location.href).replace(/[#?].*$/,"").replace(/[^/]*$/,"");return u.indexOf(b)===0?u.slice(b.length):u.replace(/^.*\//,"");}
function add(file,why){file=nm(file);if(!file||seen[file])return;seen[file]=1;f.push(file+": "+why);try{console.error("Meridian: "+file+" "+why);}catch(e){}}
W.addEventListener("error",function(e){var t=e&&e.target;if(t&&t.tagName==="SCRIPT"&&t.src){add(t.src,"not found");return;}
var cs=document.currentScript,file=e&&(e.filename||(cs&&cs.src));if(!up&&file)add(file,"stopped while starting: "+String(e.message||"error").slice(0,80));},true);
W.addEventListener("load",function(){up=true;});
W.MeridianStart={failed:f,started:function(){return up;}};})();
"""


def watch(html, out):
    """write meridian-start.js and load it right before the first <script src> (so before every other script file; an inline
    block that must be first, port.js in the four apps, stays first; a page whose policy allows no inline script, Core's hub,
    still runs it), or at the end of <head> when the page loads no script file"""
    open(os.path.join(out, "meridian-start.js"), "w", encoding="utf-8").write(START_WATCH)
    tag = '<script src="meridian-start.js"></script>'
    if tag in html:
        return html
    m = re.search(r"<script[^>]*\bsrc=", html)
    if m:
        return html[:m.start()] + tag + "\n" + html[m.start():]
    return html.replace("</head>", tag + "\n</head>", 1)


CODE_EXT = (".js", ".java", ".kt", ".py", ".html", ".css", ".c", ".cpp", ".h", ".sh")
CODE_SKIP = {".git", "out", "tests", "node_modules", "build", ".gradle", "vendor", "third_party"}
CODE_HIDE = re.compile(r"(?i)key|token|secret|passw|bearer|auth|com\.meridian")   # no family ids in the web files (standalonecheck)


def _head_files():
    """The committed tree (HEAD): {path: text} of every code file outside out/ and tests/, or None without git. The code
    field reads the committed code, so an edit reaches Core's picture when it is committed, never before (the pins rule:
    an edit in shared/web or in another app changes no app's build by itself; tests/pinstest.sh)."""
    import subprocess
    try:
        names = subprocess.run(["git", "-C", ROOT, "ls-tree", "-r", "--name-only", "HEAD"], capture_output=True, text=True, check=True).stdout.split("\n")
    except (OSError, subprocess.CalledProcessError):
        return None
    names = [n for n in names if n.endswith(CODE_EXT) and ".min." not in n and not (set(n.split("/")[:-1]) & CODE_SKIP)]
    out = subprocess.run(["git", "-C", ROOT, "cat-file", "--batch"], input="".join("HEAD:%s\n" % n for n in names).encode(), capture_output=True, check=True).stdout
    files, i = {}, 0
    for n in names:
        head_end = out.index(b"\n", i); size = int(out[i:head_end].split()[2]); body = out[head_end + 1:head_end + 1 + size]
        files[n] = body.decode("utf-8", "replace"); i = head_end + 1 + size + 1
    return files


def code_field_js():
    """meridian-codefield.js (Core only): the background of Core's one page is Meridian's own code. How many lines the
    repository has (its committed code files outside out/ and tests/), and for each part of the organism
    (docs/ports.json "organism", its "code" paths) up to 24 real lines of its own code, spread evenly over its files.
    Lines that only open or close, comments, imports, and anything that names a key, token, password or a family id are
    left out."""
    files = _head_files()
    if files is None:   # no git (a copy of the tree): the working copy
        files = {}
        for d, dirs, names in os.walk(ROOT):
            dirs[:] = [x for x in dirs if x not in CODE_SKIP and not x.startswith(".")]
            for n in names:
                if n.endswith(CODE_EXT) and ".min." not in n:
                    f = os.path.join(d, n)
                    files[os.path.relpath(f, ROOT).replace(os.sep, "/")] = open(f, encoding="utf-8", errors="replace").read()
    total = sum(t.count("\n") + (0 if t.endswith("\n") or not t else 1) for t in files.values())
    org = json.load(open(os.path.join(ROOT, "docs", "ports.json"), encoding="utf-8")).get("organism", {}).get("nodes", [])
    nodes = {}
    for k, n in enumerate(org):
        paths = n.get("code") or []
        paths = paths if isinstance(paths, list) else [paths]
        good = []
        for p in paths:
            p = p.rstrip("/")
            for f in sorted(x for x in files if x == p or x.startswith(p + "/")):
                for line in files[f].split("\n"):
                    t = line.strip()
                    if len(t) < 14 or t.startswith(("//", "*", "/*", "#", "import ", "package ", "@", "<!--")) or CODE_HIDE.search(t):
                        continue
                    good.append(t[:72])
        if not good:
            continue
        step, off = max(1, len(good) // 24), (k * 7) % max(1, len(good) // 24)   # parts that share a file show different lines
        nodes[n["id"]] = [good[i] for i in range(off, len(good), step)][:24]
    return ("/* Built by tools/assemble.py from this repository's own committed code. Do not edit. */\nwindow.MERIDIAN_CODE = "
            + json.dumps({"lines": total, "files": len(files), "nodes": nodes}, ensure_ascii=False, separators=(",", ":")) + ";\n")


def main():
    licences = licences_js()
    manifest = json.load(open(os.path.join(SHARED, "shared.json"), encoding="utf-8"))
    for app, folder in APPS.items():
        out = os.path.join(OUT, folder)
        shutil.rmtree(out, ignore_errors=True)
        lock = pins.read_lock(app)
        for name, apps in manifest.items():
            if app in apps:
                copy(resolve(app, name.rstrip("/"), lock), os.path.join(out, name.rstrip("/")))
        copy(os.path.join(ROOT, "apps", app, "web"), out)   # the app's own files win over shared ones
        try:
            os.remove(os.path.join(out, "shared.lock.json"))   # the pins are build input, not part of the app
        except FileNotFoundError:
            pass
        open(os.path.join(out, "meridian-licenses.js"), "w", encoding="utf-8").write(licences)
        if app == "core" and "meridian-codefield.js" in open(os.path.join(ROOT, "apps", "core", "web", "index.html"), encoding="utf-8").read():   # only the one-page Core draws it
            open(os.path.join(out, "meridian-codefield.js"), "w", encoding="utf-8").write(code_field_js())
        if app == "parallel":
            open(os.path.join(out, "meridian-diag-tools.js"), "w", encoding="utf-8").write(diag_tools_js())
            open(os.path.join(out, "meridian-gen-data.js"), "w", encoding="utf-8").write(gen_data_js())
        page = os.path.join(out, "index.html")
        html = open(page, encoding="utf-8").read()
        inc = lambda m: open(resolve(app, m.group(1), lock), encoding="utf-8").read().strip()
        html = INCLUDE.sub(inc, html)
        html = watch(html, out)
        bad = check_scripts(app, out, html)
        if bad:
            sys.exit("assemble: %s:\n  " % app + "\n  ".join(bad))
        open(page, "w", encoding="utf-8").write(csp(html))
        print("assembled out/assets/%s (%s)" % (folder, app))


if __name__ == "__main__":
    try:
        main()
    finally:
        shutil.rmtree(PINNED, ignore_errors=True)
