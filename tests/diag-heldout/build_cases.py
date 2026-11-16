#!/usr/bin/env python3
"""Builds the Meridian held-out diagnosis benchmark.

For code-error cases this script writes a small broken fixture under
fixtures/<id>/, runs the real tool in this sandbox, and stores the exact
captured output as the transcript (command recorded in provenance).
For Termux/Android system errors that cannot be produced in this sandbox the
transcript is written by hand in the exact format the real program prints and
is marked "format-of-real-message, not captured on a phone".

Run from anywhere:  python3 tests/diag-heldout/build_cases.py
"""
import json
import os
import shutil
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
FIX = os.path.join(HERE, "fixtures")
TS = "2026-11-15T10:00:00Z"
FORMAT_ONLY = "format-of-real-message, not captured on a phone"
PREFIX = "/data/data/com.termux/files"

NODE = "/opt/node22/bin/node"
# Termux sessions run with a UTF-8 locale; pin it so quotes in gcc/env output are stable.
CAPTURE_ENV = {"LC_ALL": "C.UTF-8"}


def O(source, component, kind, ok, severity="error", file=None, line=None, col=None,
      code=None, message="", evidence=None):
    return {"source": source, "component": component, "kind": kind, "ok": ok,
            "severity": severity, "file": file, "line": line, "col": col,
            "code": code, "message": message, "evidence": evidence, "ts": TS}


def capture(cid, files, command, normalize=None, env_dependent=False, modes=None):
    d = os.path.join(FIX, cid)
    if os.path.isdir(d):
        shutil.rmtree(d)
    os.makedirs(d)
    for name, body in files.items():
        p = os.path.join(d, name)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", newline="") as f:
            f.write(body)
        if modes and name in modes:
            os.chmod(p, modes[name])
    env = dict(os.environ, **CAPTURE_ENV)
    r = subprocess.run(["bash", "-c", command], cwd=d, stdout=subprocess.PIPE,
                       stderr=subprocess.STDOUT, text=True, timeout=120, env=env)
    prov = {
        "method": "captured",
        "command": command,
        "cwd": os.path.relpath(d, REPO),
        "captured_abs_cwd": d,
        "exit_code": r.returncode,
        "stream": "stdout+stderr merged",
        "env": CAPTURE_ENV,
        "host": "Linux sandbox (x86_64, glibc), not the phone",
    }
    if normalize:
        prov["normalize"] = normalize
    if env_dependent:
        prov["env_dependent"] = env_dependent
    return r.stdout, prov


def fmt(note):
    return {"method": FORMAT_ONLY, "basis": note}


CASES = []


def case(**kw):
    kw.setdefault("tags", [])
    CASES.append(kw)


# ---------------------------------------------------------------- code (captured)

t, p = capture("c-prinft-typo", {"main.c": """#include <stdio.h>

int main(void) {
    int tokens = 42;
    prinft("tokens: %d\\n", tokens);
    return 0;
}
"""}, "clang -std=c11 -fsyntax-only main.c")
case(id="c-prinft-typo", category="code", title="C: near-miss typo prinft instead of printf",
     transcript=t, provenance=p, tags=["near-miss"],
     observations=[O("clang", "code.c.type", "diagnostic", False, "error", "main.c", 5, 5,
                     "-Wimplicit-function-declaration",
                     "call to undeclared function 'prinft'; ISO C99 and later do not support implicit function declarations",
                     "prinft(\"tokens: %d\\n\", tokens);")],
     probe_truth={"code.c.type": False, "code.c.syntax": True, "code.c.import": True, "pkg.clang": True},
     truth=["code.c.type"],
     notes="Undeclared identifier is a semantic (type/name) error, not a parse error. stdio.h is present; the clang note points at printf.")

t, p = capture("c-local-header-typo", {"main.c": """#include <stdio.h>
#include "utlis.h"

int main(void) {
    printf("%d\\n", util_add(1, 2));
    return 0;
}
""", "utils.h": "#pragma once\nint util_add(int a, int b);\n"}, "clang -fsyntax-only main.c")
case(id="c-local-header-typo", category="code", title="C: missing project header (misspelled include, utils.h exists)",
     transcript=t, provenance=p, tags=["missing-header", "ambiguous"],
     observations=[O("clang", "code.c.import", "diagnostic", False, "fatal", "main.c", 2, 10, "pp_file_not_found",
                     "'utlis.h' file not found", "#include \"utlis.h\"")],
     probe_truth={"code.c.import": False, "project.folder": True, "project.deps": True, "pkg.clang": True},
     truth=["code.c.import"],
     notes="Same observation shape as cpp-fmt-header-missing-pkg; here the header is a local typo and nothing needs installing.")

t, p = capture("cpp-fmt-header-missing-pkg", {"main.cpp": """#include <fmt/core.h>

int main() {
    fmt::print("model loaded: {}\\n", "qwen2.5-0.5b");
    return 0;
}
"""}, "clang++ -std=c++17 -fsyntax-only main.cpp")
case(id="cpp-fmt-header-missing-pkg", category="code", title="C++: system header from an uninstalled package (fmt)",
     transcript=t, provenance=p, tags=["missing-header", "ambiguous", "dependency-up"],
     observations=[O("clang", "code.cpp.import", "diagnostic", False, "fatal", "main.cpp", 1, 10, "pp_file_not_found",
                     "'fmt/core.h' file not found", "#include <fmt/core.h>")],
     probe_truth={"pkg.fmt": False, "code.cpp.import": False, "project.deps": True, "pkg.clang": True},
     truth=["pkg.fmt"],
     notes="Code is correct; Termux package 'fmt' is not installed. An import check of the code fails too (it depends on the package), so the root cause is only decidable by probing pkg.fmt.")

t, p = capture("c-missing-semicolon", {"main.c": """#include <stdio.h>

int main(void) {
    int port = 8080
    printf("listening on %d\\n", port);
    return 0;
}
"""}, "gcc -fsyntax-only main.c")
case(id="c-missing-semicolon", category="code", title="C: missing semicolon (gcc)",
     transcript=t, provenance=p,
     observations=[O("gcc", "code.c.syntax", "diagnostic", False, "error", "main.c", 5, 5, None,
                     "expected ‘,’ or ‘;’ before ‘printf’", "printf(\"listening on %d\\n\", port);")],
     probe_truth={"code.c.syntax": False, "code.c.type": True, "code.c.import": True},
     truth=["code.c.syntax"],
     notes="gcc reports the line after the missing ';' (line 4 is the real culprit). Termux ships clang, not gcc; gcc is used here because it exists in the sandbox.")

t, p = capture("cpp-string-to-int", {"main.cpp": """#include <string>

int parse_threads(const std::string &s) {
    int n = s;
    return n;
}

int main() { return parse_threads("4"); }
"""}, "clang++ -std=c++17 -fsyntax-only main.cpp")
case(id="cpp-string-to-int", category="code", title="C++: assigning std::string to int",
     transcript=t, provenance=p,
     observations=[O("clang", "code.cpp.type", "diagnostic", False, "error", "main.cpp", 4, 9, "err_typecheck_convert_incompatible",
                     "no viable conversion from 'const std::string' (aka 'const basic_string<char>') to 'int'", "int n = s;")],
     probe_truth={"code.cpp.type": False, "code.cpp.syntax": True, "code.cpp.import": True},
     truth=["code.cpp.type"], notes="")

t, p = capture("c-null-deref-segv", {"main.c": """#include <stdio.h>
#include <string.h>

struct cfg { char *model; };

int main(void) {
    struct cfg *c = NULL;
    printf("%zu\\n", strlen(c->model));
    return 0;
}
"""}, "ulimit -c 0; clang -O0 -o crash main.c && ./crash; rc=$?; rm -f crash; exit $rc",
    normalize=[["line 1: +[0-9]+ Segmentation fault", "line 1: <PID> Segmentation fault"]])
case(id="c-null-deref-segv", category="code", title="C: NULL dereference segfault at runtime",
     transcript=t, provenance=p,
     observations=[O("bash", "proc.crash", "process", False, "error", None, None, None, "signal:SIGSEGV",
                     "Segmentation fault", "./crash exited with status 139"),
                   O("monitor", "resource.memory", "resource", True, "info", message="MemAvailable normal")],
     probe_truth={"code.c.memory": False, "resource.memory": True, "code.c.syntax": True, "code.c.type": True},
     truth=["code.c.memory"],
     notes="Only the shell's crash line is visible; a static analyzer probe of code.c.memory would flag the NULL deref.")

t, p = capture("c-analyzer-use-after-free", {"main.c": """#include <stdlib.h>
#include <string.h>

char *load_prompt(void) {
    char *buf = malloc(64);
    strcpy(buf, "hello");
    free(buf);
    return buf;
}

int main(void) {
    char *p = load_prompt();
    return p[0];
}
"""}, "clang --analyze -Xclang -analyzer-output=text -o /dev/null main.c")
case(id="c-analyzer-use-after-free", category="code", title="C: use-after-free found by clang static analyzer",
     transcript=t, provenance=p,
     observations=[O("clang-analyzer", "code.c.memory", "diagnostic", False, "warning", "main.c", 8, 5, "unix.Malloc",
                     "Use of memory after it is freed", "return buf;")],
     probe_truth={"code.c.memory": False, "code.c.syntax": True, "code.c.type": True},
     truth=["code.c.memory"], notes="Compiler exit status is 0; only the analyzer warning reveals the fault.")

t, p = capture("py-missing-colon", {"app.py": """def load(path)
    with open(path) as f:
        return f.read()

print(load("prompt.txt"))
"""}, "python3 app.py")
case(id="py-missing-colon", category="code", title="Python: missing colon after def",
     transcript=t, provenance=p,
     observations=[O("python3", "code.python.syntax", "diagnostic", False, "error", "app.py", 1, None, "SyntaxError",
                     "expected ':'", "def load(path)")],
     probe_truth={"code.python.syntax": False, "pkg.python": True, "code.python.import": True},
     truth=["code.python.syntax"], notes="")

t, p = capture("py-indentation", {"app.py": """def main():
    model = "qwen"
  print(model)

main()
"""}, "python3 app.py")
case(id="py-indentation", category="code", title="Python: inconsistent dedent",
     transcript=t, provenance=p,
     observations=[O("python3", "code.python.syntax", "diagnostic", False, "error", "app.py", 3, None, "IndentationError",
                     "unindent does not match any outer indentation level", "print(model)")],
     probe_truth={"code.python.syntax": False, "pkg.python": True},
     truth=["code.python.syntax"], notes="")

t, p = capture("py-module-not-installed", {"app.py": """from llama_cpp import Llama

llm = Llama(model_path="models/qwen2.5-0.5b-q4_k_m.gguf")
print(llm("Hello", max_tokens=8))
""", "requirements.txt": "llama-cpp-python==0.3.2\n"}, "python3 app.py")
case(id="py-module-not-installed", category="code", title="Python: dependency listed in requirements.txt but not installed",
     transcript=t, provenance=p, tags=["ambiguous", "dependency-up"],
     observations=[O("python3", "code.python.import", "diagnostic", False, "error", "app.py", 1, None, "ModuleNotFoundError",
                     "No module named 'llama_cpp'", "from llama_cpp import Llama")],
     probe_truth={"project.deps": False, "code.python.import": False, "pkg.python": True, "code.python.syntax": True},
     truth=["project.deps"],
     notes="Code is correct and matches requirements.txt; pip install -r requirements.txt was never run. Same observation shape as py-module-typo.")

t, p = capture("py-module-typo", {"app.py": """import lama_cpp

print(lama_cpp.__version__)
""", "requirements.txt": "llama-cpp-python==0.3.2\n"}, "python3 app.py")
case(id="py-module-typo", category="code", title="Python: misspelled module name in import",
     transcript=t, provenance=p, tags=["ambiguous", "near-miss"],
     observations=[O("python3", "code.python.import", "diagnostic", False, "error", "app.py", 1, None, "ModuleNotFoundError",
                     "No module named 'lama_cpp'", "import lama_cpp")],
     probe_truth={"code.python.import": False, "project.deps": True, "pkg.python": True},
     truth=["code.python.import"],
     notes="In the scenario the dependency (llama-cpp-python) IS installed on the phone (project.deps check passes); the import name is misspelled.")

t, p = capture("py-type-concat", {"app.py": """tokens = 128
print("generated " + tokens + " tokens")
"""}, "python3 app.py")
case(id="py-type-concat", category="code", title="Python: str + int TypeError",
     transcript=t, provenance=p,
     observations=[O("python3", "code.python.type", "diagnostic", False, "error", "app.py", 2, None, "TypeError",
                     "can only concatenate str (not \"int\") to str", "print(\"generated \" + tokens + \" tokens\")")],
     probe_truth={"code.python.type": False, "code.python.syntax": True},
     truth=["code.python.type"], notes="")

t, p = capture("py-mypy-arg-type", {"app.py": """def set_threads(n: int) -> None:
    print("threads", n)


set_threads("4")
"""}, "mypy --no-error-summary --cache-dir=/dev/null app.py")
case(id="py-mypy-arg-type", category="code", title="Python: mypy argument type error",
     transcript=t, provenance=p,
     observations=[O("mypy", "code.python.type", "diagnostic", False, "error", "app.py", 5, None, "arg-type",
                     "Argument 1 to \"set_threads\" has incompatible type \"str\"; expected \"int\"", None)],
     probe_truth={"code.python.type": False, "code.python.syntax": True},
     truth=["code.python.type"], notes="Program would run (prints 'threads 4'); only the type checker reports it.")

t, p = capture("py-nameerror-typo", {"app.py": """reply = "ready"
pirnt(reply)
"""}, "python3 app.py")
case(id="py-nameerror-typo", category="code", title="Python: near-miss typo pirnt",
     transcript=t, provenance=p, tags=["near-miss"],
     observations=[O("python3", "code.python.type", "diagnostic", False, "error", "app.py", 2, None, "NameError",
                     "name 'pirnt' is not defined. Did you mean: 'print'?", "pirnt(reply)")],
     probe_truth={"code.python.type": False, "code.python.syntax": True, "pkg.python": True},
     truth=["code.python.type"], notes="Name-resolution errors are filed under 'type' (semantic) by convention, see manifest.")

t, p = capture("js-syntax", {"server.js": """const http = require('http');

http.createServer((req, res) => {
  res.end('ok';
}).listen(8080);
"""}, NODE + " --check server.js",
    normalize=[["Node\\.js v[0-9.]+", "Node.js vX"]])
case(id="js-syntax", category="code", title="JavaScript: missing parenthesis",
     transcript=t, provenance=p,
     observations=[O("node", "code.javascript.syntax", "diagnostic", False, "error", "server.js", 4, None, "SyntaxError",
                     "missing ) after argument list", "res.end('ok';")],
     probe_truth={"code.javascript.syntax": False, "pkg.nodejs": True},
     truth=["code.javascript.syntax"], notes="")

t, p = capture("js-cannot-find-module-deps", {"server.js": """const express = require('express');
const app = express();
app.get('/', (req, res) => res.send('ok'));
app.listen(8080);
""", "package.json": json.dumps({"name": "meridian-mini", "version": "1.0.0", "main": "server.js",
                                 "dependencies": {"express": "^4.21.1"}}, indent=2) + "\n"},
    NODE + " server.js",
    normalize=[["Node\\.js v[0-9.]+", "Node.js vX"], ["\\(node:internal[^)]*\\)", "(node:internal)"]])
case(id="js-cannot-find-module-deps", category="code", title="Node: dependency in package.json, node_modules missing",
     transcript=t, provenance=p, tags=["ambiguous", "dependency-up"],
     observations=[O("node", "code.javascript.import", "diagnostic", False, "error", "server.js", 1, None, "MODULE_NOT_FOUND",
                     "Cannot find module 'express'", "require('express')")],
     probe_truth={"project.deps": False, "code.javascript.import": False, "pkg.nodejs": True, "net.reach": True},
     truth=["project.deps"], notes="npm install was never run in the project folder.")

t, p = capture("js-typeerror-undefined", {"app.js": """const cfg = JSON.parse('{"server": {"port": 8080}}');
console.log(cfg.model.path);
"""}, NODE + " app.js",
    normalize=[["Node\\.js v[0-9.]+", "Node.js vX"], ["\\(node:internal[^)]*\\)", "(node:internal)"]])
case(id="js-typeerror-undefined", category="code", title="Node: reading property of undefined",
     transcript=t, provenance=p,
     observations=[O("node", "code.javascript.type", "diagnostic", False, "error", "app.js", 2, 23, "TypeError",
                     "Cannot read properties of undefined (reading 'path')", "console.log(cfg.model.path);")],
     probe_truth={"code.javascript.type": False, "code.javascript.syntax": True, "pkg.nodejs": True},
     truth=["code.javascript.type"], notes="")

t, p = capture("js-heap-oom", {"cache.js": """const cache = [];
let i = 0;
while (true) {
  cache.push({ id: i++, text: 'token-' + i + '-'.repeat(64) });
}
"""}, NODE + " --max-old-space-size=24 cache.js 2>&1 | grep -E 'FATAL ERROR|Last few GCs|^ ?1: |Allocation failed'",
    normalize=[["0x[0-9a-f]+", "0xADDR"], ["^ ?1: 0xADDR .*$", "1: 0xADDR <native frame>"]])
case(id="js-heap-oom", category="code", title="Node: JavaScript heap out of memory from unbounded cache",
     transcript=t, provenance=p,
     observations=[O("node", "proc.node", "crash", False, "fatal", None, None, None, "ERR_HEAP_OOM",
                     "Reached heap limit Allocation failed - JavaScript heap out of memory", None),
                   O("monitor", "resource.memory", "resource", True, "info", message="MemAvailable 3.1 GiB at crash time")],
     probe_truth={"code.javascript.memory": False, "resource.memory": True, "pkg.nodejs": True},
     truth=["code.javascript.memory"],
     notes="Transcript is filtered with grep to the stable lines (GC timings and native frame addresses vary run to run); the full output is longer. Heap limit artificially lowered so it reproduces quickly.")

t, p = capture("sh-syntax", {"build.sh": """#!/usr/bin/env bash
if [ -d build ]; then
  cmake --build build
else
  cmake -B build
"""}, "bash -n build.sh")
case(id="sh-syntax", category="code", title="Shell: unterminated if in build script",
     transcript=t, provenance=p,
     observations=[O("bash", "code.bash.syntax", "diagnostic", False, "error", "build.sh", 6, None, "syntax",
                     "syntax error: unexpected end of file", None)],
     probe_truth={"code.bash.syntax": False, "project.runsh": True, "pkg.bash": True},
     truth=["code.bash.syntax"], notes="")

t, p = capture("runsh-not-executable", {"run.sh": "#!/data/data/com.termux/files/usr/bin/bash\nexec python app.py\n"},
               "bash -c './run.sh'", modes={"run.sh": 0o644})
case(id="runsh-not-executable", category="system", title="run.sh exists but has no execute bit",
     transcript=t, provenance=p,
     observations=[O("bash", "proc.run.sh", "process", False, "error", None, None, None, "exit:126",
                     "./run.sh: Permission denied", None)],
     probe_truth={"project.runsh": False, "project.folder": True, "termux.storage": True},
     truth=["project.runsh"],
     notes="Captured in the sandbox with bash -c (hence 'line 1:'); interactive Termux prints 'bash: ./run.sh: Permission denied'.")

t, p = capture("runsh-crlf", {"run.sh": "#!/usr/bin/env bash\r\necho starting\r\n"},
               "bash -c './run.sh'", modes={"run.sh": 0o755})
case(id="runsh-crlf", category="system", title="run.sh saved with Windows line endings (message names bash)",
     transcript=t, provenance=p, tags=["misleading"],
     observations=[O("bash", "proc.run.sh", "process", False, "error", None, None, None, "exit:127",
                     "/usr/bin/env: ‘bash\\r’: No such file or directory", None)],
     probe_truth={"project.runsh": False, "pkg.bash": True, "pkg.coreutils": True},
     truth=["project.runsh"],
     notes="Text suggests bash is missing; the real fault is CRLF in run.sh. On the phone env lives at /data/data/com.termux/files/usr/bin/env.")

t, p = capture("java-cannot-find-symbol", {"Main.java": """public class Main {
    public static void main(String[] args) {
        int threads = Runtime.getRuntime().availableProcesors();
        System.out.println(threads);
    }
}
"""}, "env -u JAVA_TOOL_OPTIONS javac -d /tmp/mbdh-javac-out Main.java")
case(id="java-cannot-find-symbol", category="code", title="Java: misspelled method name",
     transcript=t, provenance=p, tags=["near-miss"],
     observations=[O("javac", "code.java.type", "diagnostic", False, "error", "Main.java", 3, None, "compiler.err.cant.resolve.location.args",
                     "cannot find symbol", "availableProcesors()")],
     probe_truth={"code.java.type": False, "code.java.syntax": True, "pkg.openjdk-17": True},
     truth=["code.java.type"], notes="Sandbox javac is 21; Termux ships openjdk-17/21 with identical message format.")

t, p = capture("go-undefined", {"main.go": """package main

import "fmt"

func main() {
	fmt.Printn("meridian up")
}
"""}, "go build -o /dev/null main.go")
case(id="go-undefined", category="code", title="Go: undefined fmt.Printn",
     transcript=t, provenance=p, tags=["near-miss"],
     observations=[O("go", "code.go.type", "diagnostic", False, "error", "main.go", 6, 6, "UndeclaredImportedName",
                     "undefined: fmt.Printn", None)],
     probe_truth={"code.go.type": False, "code.go.import": True, "pkg.golang": True},
     truth=["code.go.type"], notes="")

t, p = capture("rust-use-after-move", {"main.rs": """fn consume(v: Vec<String>) -> usize { v.len() }

fn main() {
    let prompts = vec![String::from("hi")];
    let n = consume(prompts);
    println!("{} {}", n, prompts.len());
}
"""}, "rustc --edition 2021 --emit=metadata -o /dev/null main.rs")
case(id="rust-use-after-move", category="code", title="Rust: borrow of moved value",
     transcript=t, provenance=p,
     observations=[O("rustc", "code.rust.memory", "diagnostic", False, "error", "main.rs", 6, 26, "E0382",
                     "borrow of moved value: `prompts`", "prompts.len()")],
     probe_truth={"code.rust.memory": False, "code.rust.type": True, "pkg.rust": True},
     truth=["code.rust.memory"], notes="Ownership errors are filed under memory by convention.")

t, p = capture("ts-type", {"app.ts": """function setPort(port: number): void {
  console.log(port);
}

setPort("8080");
"""}, "tsc --noEmit --pretty false app.ts")
case(id="ts-type", category="code", title="TypeScript: string passed where number expected",
     transcript=t, provenance=p,
     observations=[O("tsc", "code.typescript.type", "diagnostic", False, "error", "app.ts", 5, 9, "TS2345",
                     "Argument of type 'string' is not assignable to parameter of type 'number'.", None)],
     probe_truth={"code.typescript.type": False, "code.typescript.syntax": True},
     truth=["code.typescript.type"], notes="")

t, p = capture("c-multi-fault", {"a.c": """int add(int a, int b) {
    return a + b
}
""", "b.c": """struct tok { int id; };

int score(int x) { return x * 2; }

int run(void) {
    struct tok t = { 3 };
    return score(t);
}
"""}, "gcc -fsyntax-only a.c b.c")
case(id="c-multi-fault", category="code", title="C: syntax error in one file and type error in another",
     transcript=t, provenance=p, tags=["multi-fault"],
     observations=[O("gcc", "code.c.syntax", "diagnostic", False, "error", "a.c", 2, 17, None,
                     "expected ‘;’ before ‘}’ token", None),
                   O("gcc", "code.c.type", "diagnostic", False, "error", "b.c", 7, 18, None,
                     "incompatible type for argument 1 of ‘score’", "score(t)")],
     probe_truth={"code.c.syntax": False, "code.c.type": False, "code.c.import": True},
     truth=["code.c.syntax", "code.c.type"], notes="Two independent faults.")

t, p = capture("py-shell-injection", {"tool.py": """import subprocess
import sys

subprocess.run("ls " + sys.argv[1], shell=True)
"""}, "ruff check --no-cache --isolated --select S602 --output-format concise tool.py")
case(id="py-shell-injection", category="code", title="Python: subprocess with shell=True on user input (ruff/bandit rule)",
     transcript=t, provenance=p,
     observations=[O("ruff", "code.python.security", "diagnostic", False, "warning", "tool.py", 4, 1, "S602",
                     "`subprocess` call with `shell=True` identified, security issue", None)],
     probe_truth={"code.python.security": False, "code.python.syntax": True, "code.python.type": True},
     truth=["code.python.security"], notes="Program runs; only a security linter flags it.")

# ------------------------------------------------------------- system (captured)

t, p = capture("port-in-use", {"holder.py": """import socket, time
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(("127.0.0.1", 8080)); s.listen(); time.sleep(3)
""", "server.py": """from http.server import HTTPServer, SimpleHTTPRequestHandler

HTTPServer(("127.0.0.1", 8080), SimpleHTTPRequestHandler).serve_forever()
"""}, "python3 holder.py >/dev/null 2>&1 & sleep 1; python3 server.py; rc=$?; wait; exit $rc",
    env_dependent="needs TCP port 8080 free in the sandbox before the run")
case(id="port-in-use", category="system", title="Python server: port 8080 already taken by a leftover server",
     transcript=t, provenance=p,
     observations=[O("python3", "proc.server.py", "crash", False, "error", "server.py", 3, None, "EADDRINUSE",
                     "[Errno 98] Address already in use", None)],
     probe_truth={"net.port.8080": False, "code.python.syntax": True, "net.reach": True},
     truth=["net.port.8080"], notes="holder.py stands in for an old llama-server still bound to 8080; its output is discarded.")

t, p = capture("llama-server-not-running", {"ask.sh": "curl -sS http://127.0.0.1:8080/completion -d '{\"prompt\":\"hi\"}'\n"},
               "env -u http_proxy -u HTTP_PROXY -u https_proxy -u HTTPS_PROXY -u all_proxy -u ALL_PROXY bash ask.sh",
               env_dependent="needs nothing listening on 127.0.0.1:8080")
case(id="llama-server-not-running", category="system", title="curl to local llama-server: connection refused",
     transcript=t, provenance=p, tags=["ambiguous"],
     observations=[O("curl", "net.port.8080", "process", False, "error", None, None, None, "curl:7",
                     "Failed to connect to 127.0.0.1 port 8080 after 0 ms: Couldn't connect to server", None)],
     probe_truth={"proc.llama-server": False, "net.port.8080": True, "engine.llama": True, "net.reach": True},
     truth=["proc.llama-server"],
     notes="The server process was never started / died; port check (is the port free/usable) passes. Curl 8.5.0 wording.")

t, p = capture("node-enotfound", {"fetch.js": """const https = require('https');
https.get('https://huggingface.co/api/models?search=qwen', (res) => {
  console.log(res.statusCode);
}).on('error', (e) => { console.error(e); process.exit(1); });
"""}, "env -u http_proxy -u HTTP_PROXY -u https_proxy -u HTTPS_PROXY -u all_proxy -u ALL_PROXY " + NODE + " fetch.js",
    normalize=[["\\(node:[a-z_/]+:[0-9]+:[0-9]+\\)", "(node:internal)"]],
    env_dependent="needs the sandbox to have no DNS resolution (network off)")
case(id="node-enotfound", category="system", title="Node https.get: getaddrinfo ENOTFOUND",
     transcript=t, provenance=p, tags=["ambiguous"],
     observations=[O("node", "net.dns", "log", False, "error", None, None, None, "ENOTFOUND",
                     "getaddrinfo ENOTFOUND huggingface.co", "huggingface.co")],
     probe_truth={"net.dns": False, "net.reach": True, "code.javascript.type": True},
     truth=["net.dns"],
     notes="Scenario: Android Private DNS set to an unreachable provider; ping to 1.1.1.1 works. Captured in a sandbox with networking off.")

CURL_CMD = ("env -u http_proxy -u HTTP_PROXY -u https_proxy -u HTTPS_PROXY -u all_proxy -u ALL_PROXY "
            "curl -sS -L -o qwen.gguf https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf")
t, p = capture("curl-resolve-dns", {".keep": ""}, CURL_CMD, env_dependent="needs no DNS in the sandbox")
case(id="curl-resolve-dns", category="system", title="curl model download: Could not resolve host (DNS broken)",
     transcript=t, provenance=p, tags=["ambiguous"],
     observations=[O("curl", "net.dns", "log", False, "error", None, None, None, "curl:6",
                     "Could not resolve host: huggingface.co", "huggingface.co")],
     probe_truth={"net.dns": False, "net.reach": True, "pkg.curl": True},
     truth=["net.dns"],
     notes="Identical transcript to curl-resolve-offline. Here Wi-Fi works (IP reachability ok) but DNS fails.")

t, p = capture("curl-resolve-offline", {".keep": ""}, CURL_CMD, env_dependent="needs no DNS in the sandbox")
case(id="curl-resolve-offline", category="system", title="curl model download: Could not resolve host (phone offline)",
     transcript=t, provenance=p, tags=["ambiguous"],
     observations=[O("curl", "net.dns", "log", False, "error", None, None, None, "curl:6",
                     "Could not resolve host: huggingface.co", "huggingface.co")],
     probe_truth={"net.reach": False, "net.dns": False, "pkg.curl": True},
     truth=["net.reach"],
     notes="Airplane mode / no data. A DNS probe also fails because nothing is reachable; the root cause is reachability.")

t, p = capture("runsh-missing", {"app.py": "print('ok')\n"}, "bash -c './run.sh'")
case(id="runsh-missing", category="system", title="Project folder present but run.sh missing",
     transcript=t, provenance=p, tags=["ambiguous"],
     observations=[O("bash", "proc.run.sh", "process", False, "error", None, None, None, "exit:127",
                     "./run.sh: No such file or directory", None)],
     probe_truth={"project.runsh": False, "project.folder": True},
     truth=["project.runsh"], notes="Pair with node-wrong-folder: 'No such file' can mean the launcher or the whole folder.")

t, p = capture("node-wrong-folder", {".keep": ""}, NODE + " server.js",
               normalize=[["Node\\.js v[0-9.]+", "Node.js vX"], ["\\(node:internal[^)]*\\)", "(node:internal)"]])
case(id="node-wrong-folder", category="system", title="node server.js run from a folder that is not the project",
     transcript=t, provenance=p, tags=["ambiguous"],
     observations=[O("node", "code.javascript.import", "diagnostic", False, "error", None, None, None, "MODULE_NOT_FOUND",
                     "Cannot find module '" + os.path.join(FIX, "node-wrong-folder", "server.js") + "'", None)],
     probe_truth={"project.folder": False, "project.runsh": True, "pkg.nodejs": True, "project.deps": True},
     truth=["project.folder"],
     notes="Project folder was moved (it is not where the launcher expects). Message has the same code as js-cannot-find-module-deps.")

# ------------------------------------------------- system (format of real messages)

case(id="npm-not-found", category="system", title="bash: npm: command not found (nodejs not installed)",
     transcript="bash: npm: command not found\n",
     provenance=fmt("bash command-not-found message when Termux's command-not-found handler is absent"),
     tags=["misleading"],
     observations=[O("bash", "proc.npm", "process", False, "error", None, None, None, "exit:127",
                     "npm: command not found", "npm")],
     probe_truth={"pkg.nodejs": False, "termux.app": True, "project.deps": True},
     truth=["pkg.nodejs"], notes="Text names npm; in Termux npm ships inside the nodejs package, so pkg.nodejs is the fault. There is no pkg.npm.")

case(id="termux-cnf-python", category="system", title="Termux command-not-found handler: python",
     transcript="The program python is not installed. Install it by executing:\n pkg install python\n",
     provenance=fmt("termux command-not-found handler output (single matching package)"),
     observations=[O("bash", "proc.python", "process", False, "error", None, None, None, "exit:127",
                     "The program python is not installed.", "python")],
     probe_truth={"pkg.python": False, "termux.app": True},
     truth=["pkg.python"], notes="")

case(id="termux-api-cmd-missing", category="system", title="termux-battery-status: command not found",
     transcript="bash: termux-battery-status: command not found\n",
     provenance=fmt("bash command-not-found message"), tags=["ambiguous"],
     observations=[O("bash", "proc.termux-battery-status", "process", False, "error", None, None, None, "exit:127",
                     "termux-battery-status: command not found", "termux-battery-status")],
     probe_truth={"pkg.termux-api": False, "termux.api": True, "termux.app": True},
     truth=["pkg.termux-api"],
     notes="The Termux:API Android app is installed; the termux-api CLI package is not. Engines must not blame termux.api.")

case(id="cannot-link-curl-libssl", category="system", title="curl fails to link: libssl.so.3 needed by libcurl",
     transcript=("CANNOT LINK EXECUTABLE \"curl\": library \"libssl.so.3\" not found: needed by "
                 + PREFIX + "/usr/lib/libcurl.so in namespace (default)\n"),
     provenance=fmt("Android bionic linker error format (Android 10+)"), tags=["dependency-up", "misleading"],
     observations=[O("linker", "proc.curl", "process", False, "fatal", None, None, None, "exit:1",
                     "CANNOT LINK EXECUTABLE \"curl\": library \"libssl.so.3\" not found",
                     "needed by " + PREFIX + "/usr/lib/libcurl.so")],
     probe_truth={"pkg.openssl": False, "pkg.libcurl": True, "pkg.curl": True, "termux.app": True},
     truth=["pkg.openssl"],
     notes="Two levels up: curl -> libcurl -> openssl. Partial upgrade left openssl at an old ABI / removed. dpkg checks of curl and libcurl pass.")

case(id="cannot-link-node-icu", category="system", title="node fails to link: libicui18n missing",
     transcript="CANNOT LINK EXECUTABLE \"node\": library \"libicui18n.so.76\" not found: needed by main executable\n",
     provenance=fmt("Android bionic linker error format"), tags=["misleading", "dependency-up"],
     observations=[O("linker", "proc.node", "process", False, "fatal", None, None, None, "exit:1",
                     "CANNOT LINK EXECUTABLE \"node\": library \"libicui18n.so.76\" not found", "needed by main executable")],
     probe_truth={"pkg.libicu": False, "pkg.nodejs": True, "termux.app": True},
     truth=["pkg.libicu"], notes="Names node; the fault is the libicu package (nodejs upgraded without libicu).")

case(id="apt-locate-dns", category="system", title="apt: Unable to locate package after index fetch failed on DNS",
     transcript=("Err:1 https://packages-cf.termux.dev/apt/termux-main stable InRelease\n"
                 "  Could not resolve 'packages-cf.termux.dev'\n"
                 "Reading package lists... Done\n"
                 "W: Failed to fetch https://packages-cf.termux.dev/apt/termux-main/dists/stable/InRelease  Could not resolve 'packages-cf.termux.dev'\n"
                 "W: Some index files failed to download. They have been ignored, or old ones used instead.\n"
                 "Reading package lists... Done\n"
                 "Building dependency tree... Done\n"
                 "E: Unable to locate package llama-cpp\n"),
     provenance=fmt("apt update followed by apt install output format (apt 2.x)"), tags=["dependency-up"],
     observations=[O("apt", "log.apt", "log", False, "warning", None, None, None, "W",
                     "Failed to fetch https://packages-cf.termux.dev/apt/termux-main/dists/stable/InRelease  Could not resolve 'packages-cf.termux.dev'", None),
                   O("apt", "pkg.llama-cpp", "log", False, "error", None, None, None, "E",
                     "Unable to locate package llama-cpp", "llama-cpp")],
     probe_truth={"net.dns": False, "net.reach": True, "pkg.llama-cpp": False, "termux.app": True},
     truth=["net.dns"], notes="The package exists in the repo; the index was never downloaded because DNS failed. pkg.llama-cpp check fails (not installed) but it is a consequence.")

case(id="sdcard-ls", category="system", title="ls /sdcard Permission denied (no termux-setup-storage)",
     transcript="ls: cannot open directory '/sdcard/': Permission denied\n",
     provenance=fmt("GNU coreutils ls message"),
     observations=[O("ls", "termux.storage", "log", False, "error", "/sdcard/", None, None, "EACCES",
                     "cannot open directory '/sdcard/': Permission denied", None)],
     probe_truth={"termux.storage": False, "termux.app": True, "resource.storage": True},
     truth=["termux.storage"], notes="")

case(id="sdcard-python-model", category="system", title="Python open() on /sdcard model: PermissionError",
     transcript=("Traceback (most recent call last):\n"
                 "  File \"" + PREFIX + "/home/meridian/load.py\", line 3, in <module>\n"
                 "    with open(\"/sdcard/Download/qwen2.5-0.5b-q4_k_m.gguf\", \"rb\") as f:\n"
                 "         ~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^\n"
                 "PermissionError: [Errno 13] Permission denied: '/sdcard/Download/qwen2.5-0.5b-q4_k_m.gguf'\n"),
     provenance=fmt("CPython 3.12+ traceback format with Termux paths"), tags=["ambiguous"],
     observations=[O("python3", "code.python.type", "diagnostic", False, "error", "load.py", 3, None, "PermissionError",
                     "[Errno 13] Permission denied: '/sdcard/Download/qwen2.5-0.5b-q4_k_m.gguf'", None)],
     probe_truth={"termux.storage": False, "code.python.type": True, "project.folder": True},
     truth=["termux.storage"], notes="Analyser files the runtime exception under code.python; the code is fine.")

case(id="llama-oom", category="system", title="llama.cpp: failed to allocate buffer (model too large for RAM)",
     transcript=("llama_model_loader: loaded meta data with 34 key-value pairs and 339 tensors from models/qwen2.5-7b-instruct-q4_k_m.gguf (version GGUF V3 (latest))\n"
                 "ggml_aligned_malloc: insufficient memory (attempted to allocate 4460.45 MB)\n"
                 "ggml_backend_cpu_buffer_type_alloc_buffer: failed to allocate buffer of size 4677150752\n"
                 "llama_model_load: error loading model: unable to allocate CPU buffer\n"
                 "llama_model_load_from_file_impl: failed to load model\n"
                 "main: error: unable to load model\n"),
     provenance=fmt("llama.cpp (2025 builds) loader log lines"), tags=["ambiguous"],
     observations=[O("llama-cli", "engine.llama", "log", False, "error", None, None, None, "alloc",
                     "failed to allocate buffer of size 4677150752", None)],
     probe_truth={"resource.memory": False, "engine.llama": True, "termux.storage": True},
     truth=["resource.memory"], notes="Phone has ~3 GB available; a 7B Q4 model needs ~4.4 GB. Binary is fine.")

case(id="llama-cannot-link-libllama", category="system", title="Self-built llama-cli cannot find libllama.so",
     transcript="CANNOT LINK EXECUTABLE \"./llama-cli\": library \"libllama.so\" not found: needed by main executable\n",
     provenance=fmt("Android bionic linker error format"),
     observations=[O("linker", "proc.llama-cli", "process", False, "fatal", None, None, None, "exit:1",
                     "CANNOT LINK EXECUTABLE \"./llama-cli\": library \"libllama.so\" not found", "needed by main executable")],
     probe_truth={"engine.llama": False, "pkg.llama-cpp": True, "resource.memory": True},
     truth=["engine.llama"], notes="Binary copied out of build/bin without its shared libs; Termux package llama-cpp is not involved.")

case(id="llama-illegal-instruction", category="system", title="llama-cli killed with Illegal instruction",
     transcript="Illegal instruction\n",
     provenance=fmt("bash job status message for SIGILL in an interactive shell"),
     observations=[O("bash", "proc.llama-cli", "process", False, "fatal", None, None, None, "signal:SIGILL",
                     "Illegal instruction", "exit status 132")],
     probe_truth={"engine.llama": False, "resource.memory": True, "resource.thermal": True},
     truth=["engine.llama"], notes="Built with -march flags for a newer core (e.g. SVE/i8mm) than the phone has.")

case(id="logcat-npe", category="system", title="Meridian Core crashes on launch (NullPointerException)",
     transcript=("11-15 10:21:33.412 12345 12345 E AndroidRuntime: FATAL EXCEPTION: main\n"
                 "11-15 10:21:33.412 12345 12345 E AndroidRuntime: Process: com.meridian.core, PID: 12345\n"
                 "11-15 10:21:33.412 12345 12345 E AndroidRuntime: java.lang.RuntimeException: Unable to start activity ComponentInfo{com.meridian.core/com.meridian.core.MainActivity}: java.lang.NullPointerException: Attempt to invoke virtual method 'java.lang.String java.io.File.getAbsolutePath()' on a null object reference\n"
                 "11-15 10:21:33.412 12345 12345 E AndroidRuntime: \tat android.app.ActivityThread.performLaunchActivity(ActivityThread.java:3782)\n"
                 "11-15 10:21:33.412 12345 12345 E AndroidRuntime: \tat android.app.ActivityThread.handleLaunchActivity(ActivityThread.java:3922)\n"
                 "11-15 10:21:33.412 12345 12345 E AndroidRuntime: Caused by: java.lang.NullPointerException: Attempt to invoke virtual method 'java.lang.String java.io.File.getAbsolutePath()' on a null object reference\n"
                 "11-15 10:21:33.412 12345 12345 E AndroidRuntime: \tat com.meridian.core.MainActivity.onCreate(MainActivity.kt:58)\n"),
     provenance=fmt("adb logcat -v threadtime AndroidRuntime fatal exception format"),
     observations=[O("logcat", "app.com.meridian.core.crash", "crash", False, "fatal", "MainActivity.kt", 58, None,
                     "java.lang.NullPointerException", "Unable to start activity ComponentInfo{com.meridian.core/com.meridian.core.MainActivity}", None)],
     probe_truth={"app.com.meridian.core.crash": False, "termux.app": True, "termux.storage": True},
     truth=["app.com.meridian.core.crash"], notes="")

case(id="logcat-sigsegv", category="system", title="Meridian Gaming native crash (SIGSEGV)",
     transcript=("11-15 11:02:07.881  4521  4567 F libc    : Fatal signal 11 (SIGSEGV), code 1 (SEGV_MAPERR), fault addr 0x0 in tid 4567 (RenderThread), pid 4521 (meridian.gaming)\n"
                 "11-15 11:02:07.990  4601  4601 F DEBUG   : *** *** *** *** *** *** *** *** *** *** *** *** *** *** *** ***\n"
                 "11-15 11:02:07.990  4601  4601 F DEBUG   : pid: 4521, tid: 4567, name: RenderThread  >>> com.meridian.gaming <<<\n"
                 "11-15 11:02:07.990  4601  4601 F DEBUG   : signal 11 (SIGSEGV), code 1 (SEGV_MAPERR), fault addr 0x0000000000000000\n"),
     provenance=fmt("adb logcat -v threadtime libc fatal signal + debuggerd tombstone header"),
     observations=[O("logcat", "app.com.meridian.gaming.crash", "crash", False, "fatal", None, None, None,
                     "SIGSEGV", "Fatal signal 11 (SIGSEGV), code 1 (SEGV_MAPERR), fault addr 0x0", "RenderThread")],
     probe_truth={"app.com.meridian.gaming.crash": False, "resource.memory": True, "resource.thermal": True},
     truth=["app.com.meridian.gaming.crash"], notes="")

PROC9 = "\n[Process completed (signal 9) - press Enter]\n"
case(id="signal9-phantom", category="system", title="Termux session killed with signal 9 (phantom process killer)",
     transcript="llama_perf_context_print: load time = 2210.38 ms" + PROC9,
     provenance=fmt("Termux session end message"), tags=["ambiguous"],
     observations=[O("termux", "proc.llama-cli", "process", False, "fatal", None, None, None, "signal:SIGKILL",
                     "Process completed (signal 9)", None)],
     probe_truth={"termux.app": False, "resource.memory": True, "engine.llama": True},
     truth=["termux.app"],
     notes="Android 12+ phantom process killer (settings_enable_monitor_phantom_procs not disabled). Memory is fine. Same transcript shape as signal9-lowmem.")

case(id="signal9-lowmem", category="system", title="Termux session killed with signal 9 (low memory killer)",
     transcript="llama_perf_context_print: load time = 2210.38 ms" + PROC9,
     provenance=fmt("Termux session end message"), tags=["ambiguous"],
     observations=[O("termux", "proc.llama-cli", "process", False, "fatal", None, None, None, "signal:SIGKILL",
                     "Process completed (signal 9)", None)],
     probe_truth={"resource.memory": False, "termux.app": True, "engine.llama": True},
     truth=["resource.memory"], notes="lmkd killed it; phantom-process monitoring is already disabled on this phone.")

case(id="no-space-left", category="system", title="cp model: No space left on device",
     transcript="cp: error writing '" + PREFIX + "/home/models/qwen2.5-3b-instruct-q4_k_m.gguf': No space left on device\n",
     provenance=fmt("GNU coreutils cp ENOSPC message"),
     observations=[O("cp", "log.shell", "log", False, "error", None, None, None, "ENOSPC",
                     "No space left on device", None),
                   O("monitor", "resource.storage", "resource", False, "warning", message="/data free 112 MB (99% used)")],
     probe_truth={"resource.storage": False, "termux.storage": True},
     truth=["resource.storage"], notes="")

case(id="multi-storage-dns", category="system", title="Setup script: /sdcard denied and DNS failure",
     transcript=("ls: cannot open directory '/sdcard/Download': Permission denied\n"
                 "curl: (6) Could not resolve host: huggingface.co\n"),
     provenance=fmt("coreutils ls + curl error formats, as two lines from one setup script"),
     tags=["multi-fault"],
     observations=[O("ls", "termux.storage", "log", False, "error", "/sdcard/Download", None, None, "EACCES",
                     "cannot open directory '/sdcard/Download': Permission denied", None),
                   O("curl", "net.dns", "log", False, "error", None, None, None, "curl:6",
                     "Could not resolve host: huggingface.co", None)],
     probe_truth={"termux.storage": False, "net.dns": False, "net.reach": True},
     truth=["termux.storage", "net.dns"], notes="Two independent faults.")

case(id="pkg-termux-mirror-broken-git", category="system", title="git clone: Could not resolve host github.com",
     transcript=("Cloning into 'llama.cpp'...\n"
                 "fatal: unable to access 'https://github.com/ggml-org/llama.cpp.git/': Could not resolve host: github.com\n"),
     provenance=fmt("git over libcurl error format"), tags=["ambiguous"],
     observations=[O("git", "net.dns", "log", False, "error", None, None, None, "curl:6",
                     "Could not resolve host: github.com", None)],
     probe_truth={"net.reach": False, "net.dns": False, "pkg.git": True},
     truth=["net.reach"], notes="Mobile data off. Like curl-resolve-offline, the root is reachability.")

case(id="python-ssl-two-level", category="system", title="pip: SSL module not available (openssl missing under python)",
     transcript=("WARNING: pip is configured with locations that require TLS/SSL, however the ssl module in Python is not available.\n"
                 "Could not fetch URL https://pypi.org/simple/llama-cpp-python/: There was a problem confirming the ssl certificate: HTTPSConnectionPool(host='pypi.org', port=443): Max retries exceeded with url: /simple/llama-cpp-python/ (Caused by SSLError(\"Can't connect to HTTPS URL because the SSL module is not available.\")) - skipping\n"
                 "ERROR: Could not find a version that satisfies the requirement llama-cpp-python (from versions: none)\n"
                 "ERROR: No matching distribution found for llama-cpp-python\n"),
     provenance=fmt("pip 23/24 output when CPython's _ssl cannot load"), tags=["dependency-up", "misleading"],
     observations=[O("pip", "project.deps", "log", False, "error", None, None, None, "ERROR",
                     "No matching distribution found for llama-cpp-python", None),
                   O("pip", "log.pip", "log", False, "warning", None, None, None, "WARNING",
                     "the ssl module in Python is not available", None)],
     probe_truth={"pkg.openssl": False, "pkg.python": True, "project.deps": False, "net.reach": True, "net.dns": True},
     truth=["pkg.openssl"],
     notes="Reads like a missing PyPI package; the chain is project.deps <- python ssl module <- pkg.openssl. Check of project.deps fails (not installed) as a consequence.")


def main():
    dev_ids = {"c-missing-semicolon", "py-missing-colon", "js-syntax", "py-type-concat", "runsh-not-executable",
               "curl-resolve-dns", "sdcard-ls", "cannot-link-curl-libssl", "logcat-npe", "llama-oom"}
    for sub in ("cases", "dev", "heldout"):
        d = os.path.join(HERE, sub)
        if os.path.isdir(d):
            shutil.rmtree(d)
        os.makedirs(d)
    manifest = {"version": 1, "generated_by": "tests/diag-heldout/build_cases.py",
                "conventions": CONVENTIONS, "dev": [], "heldout": []}
    seen = set()
    for c in CASES:
        assert c["id"] not in seen, c["id"]
        seen.add(c["id"])
        out = {k: c[k] for k in ("id", "title", "category", "tags", "transcript", "provenance",
                                 "observations", "probe_truth", "truth", "notes")}
        body = json.dumps(out, indent=2, ensure_ascii=False) + "\n"
        split = "dev" if c["id"] in dev_ids else "heldout"
        for sub in ("cases", split):
            with open(os.path.join(HERE, sub, c["id"] + ".json"), "w") as f:
                f.write(body)
        manifest[split].append(c["id"] + ".json")
    assert len(manifest["dev"]) == len(dev_ids)
    with open(os.path.join(HERE, "manifest.json"), "w") as f:
        f.write(json.dumps(manifest, indent=2) + "\n")
    print("cases:", len(CASES), "dev:", len(manifest["dev"]), "heldout:", len(manifest["heldout"]))


CONVENTIONS = {
    "truth": "Set of root-cause components. Components that fail only because something upstream failed are not in truth.",
    "probe_truth": "What a read-only check of that component would really return in the scenario (true = check passes). "
                   "Package checks (dpkg status + files present) pass even if the program cannot run because of a missing dependency; "
                   "behavioural checks such as net.dns resolution or project.deps (installed vs. declared) can fail as a consequence of an upstream fault, and do so here where that is realistic.",
    "code categories": "syntax = parser rejects; type = semantic errors incl. undeclared names and runtime TypeError/NameError; "
                       "import = header/module resolution; memory = memory/ownership safety (segfault, use-after-free, borrow errors, heap OOM in the program); "
                       "lint = style warnings; security = dangerous patterns.",
    "project.deps": "Project-declared dependencies (requirements.txt, package.json) are installed.",
    "pkg.<name>": "Termux package by its real Termux package name (nodejs, python, openssl, libicu, termux-api, fmt, curl, libcurl, llama-cpp...).",
    "termux.api": "The Termux:API Android app; pkg.termux-api is the CLI package.",
}

if __name__ == "__main__":
    main()
