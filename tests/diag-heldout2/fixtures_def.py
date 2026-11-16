"""Fixture files and capture commands for the captured cases of diag-heldout2.

Each entry: id -> dict(files=..., command=..., modes=..., normalize=..., env_dependent=...)
Imported by build_cases.py.
"""

PY_HOLD_PORT = r'''import socket, subprocess, sys
# Simulates a stale process that still holds the port (e.g. an old server
# left running in another Termux session), then runs the real command.
s = socket.socket()
s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(("127.0.0.1", int(sys.argv[1])))
s.listen(1)
sys.exit(subprocess.call(sys.argv[2:]))
'''

FIXTURES = {
    "go-unused-import": dict(
        files={"main.go": '''package main

import (
\t"fmt"
\t"os"
)

func main() {
\tfmt.Println("meridian status: ok")
}
'''},
        command="go build -o /dev/null main.go",
        env={"GO111MODULE": "off"},
    ),
    "rust-mismatched-types": dict(
        files={"main.rs": '''fn tokens_per_second(tokens: u32, millis: u64) -> f64 {
    let secs: f64 = millis / 1000;
    tokens as f64 / secs
}

fn main() {
    println!("{:.1} tok/s", tokens_per_second(128, 4200));
}
'''},
        command="rustc --edition 2021 -o /dev/null main.rs",
    ),
    "java-unclosed-brace": dict(
        files={"Main.java": '''public class Main {
    public static void main(String[] args) {
        int port = 8080;
        if (args.length > 0) {
            port = Integer.parseInt(args[0]);
        System.out.println("listening on " + port);
    }
'''},
        command="env -u JAVA_TOOL_OPTIONS javac -d /tmp/diag-heldout2-javac Main.java",
    ),
    "ts-relative-import-typo": dict(
        files={
            "index.ts": '''import { formatUptime } from "./utls";

console.log(formatUptime(3725));
''',
            "utils.ts": '''export function formatUptime(s: number): string {
  return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
}
''',
        },
        command="tsc --noEmit --strict index.ts",
    ),
    "py-unterminated-string": dict(
        files={"bot.py": '''import sys

def greet(name):
    return f"hello {name}

print(greet(sys.argv[1] if len(sys.argv) > 1 else "termux"))
'''},
        command="python3 bot.py",
    ),
    "py-attribute-typo": dict(
        files={"clean.py": '''lines = ["  temp=41.5  ", " temp=43.0"]
for raw in lines:
    key, value = raw.strp().split("=")
    print(key, float(value))
'''},
        command="python3 clean.py",
    ),
    "py-import-name-typo": dict(
        files={"cfg.py": '''from json import loadz

with open("mesh.json") as f:
    cfg = loadz(f.read())
print(cfg["roles"])
''', "mesh.json": '{"roles": ["scout", "scribe"]}\n'},
        command="python3 cfg.py",
        env_dependent="the stdlib path in the ImportError depends on where python3 is installed",
        normalize=[[r"\(/\S+/json/__init__\.py\)", "(<stdlib>/json/__init__.py)"]],
    ),
    "cpp-no-matching-function": dict(
        files={"probe.cpp": '''#include <string>
#include <vector>
#include <cstdio>

static int score(const std::vector<int>& temps, int limit) {
    int n = 0;
    for (int t : temps) if (t > limit) n++;
    return n;
}

int main() {
    std::vector<int> temps{38, 41, 47};
    std::string limit = "45";
    std::printf("%d\\n", score(temps, limit));
    return 0;
}
'''},
        command="clang++ -std=c++17 -fsyntax-only probe.cpp",
    ),
    "js-reference-error": dict(
        files={"status.js": '''const http = require("http");

const port = Number(process.env.PORT || 18090);
function url(path) {
  return "http://127.0.0.1:" + prot + path;
}
console.log("checking", url("/health"));
'''},
        command="node status.js",
        env_dependent="the node version line at the end of the stack is printed by the installed node",
        normalize=[[r"^Node\.js v[0-9.]+$", "Node.js vX"]],
    ),
    "c-asan-heap-use-after-free": dict(
        files={"ring.c": '''#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct msg { char text[32]; };

static struct msg *make(const char *s) {
    struct msg *m = malloc(sizeof *m);
    strncpy(m->text, s, sizeof m->text - 1);
    m->text[sizeof m->text - 1] = 0;
    return m;
}

int main(void) {
    struct msg *m = make("battery 81%");
    free(m);
    printf("%s\\n", m->text);
    return 0;
}
'''},
        command="gcc -g -O0 -fsanitize=address -o ring ring.c && ASAN_OPTIONS=detect_leaks=0:symbolize=1 ./ring",
        normalize=[[r"0x[0-9a-f]+", "0xADDR"], [r"==[0-9]+==", "==PID=="],
                   [r"\(\S*?/lib[^ )]*\+0x[0-9a-f]+\)", "(LIB+OFF)"],
                   [r"^(=>|  )0xADDR:.*$", ""], [r"BuildId: [0-9a-f]+", "BuildId: X"]],
        env_dependent="ASan report addresses, PIDs and sanitizer source paths depend on the gcc build",
    ),
    "rust-infinite-recursion": dict(
        files={"main.rs": '''struct Node {
    name: String,
    parent: Option<Box<Node>>,
}

fn depth(n: &Node) -> u32 {
    match &n.parent {
        // bug: recurses on the same node instead of the parent
        Some(_) => 1 + depth(n),
        None => 0,
    }
}

fn main() {
    let root = Node { name: "root".into(), parent: None };
    let leaf = Node { name: "leaf".into(), parent: Some(Box::new(root)) };
    println!("{} depth={}", leaf.name, depth(&leaf));
}
'''},
        command="rustc --edition 2021 -o tree main.rs && ./tree; exit $?",
        normalize=[[r"line 1: +[0-9]+ ", "line 1: PID "], [r" \(core dumped\)", ""], [r"Aborted\s+", "Aborted "], [r"thread 'main' \([0-9]+\)", "thread 'main' (TID)"]],
        env_dependent="PID varies; core-dump suffix depends on ulimit -c",
    ),
    "js-max-call-stack": dict(
        files={"walk.js": '''function countFiles(dir) {
  // bug: recurses into the same directory object forever
  return 1 + countFiles(dir);
}

console.log(countFiles({ name: "/sdcard/Download" }));
'''},
        command="node walk.js",
        env_dependent="node version line",
        normalize=[[r"^Node\.js v[0-9.]+$", "Node.js vX"]],
    ),
    "c-multi-syntax-and-type": dict(
        files={"meter.c": '''#include <stdio.h>

struct reading { const char *name; int value; };

int main(void) {
    struct reading r = { "cpu0", 1804 };
    int mhz = r.name;
    printf("%s %d\\n", r.name, mhz;
    return 0;
}
'''},
        command="clang -std=c11 -Werror=int-conversion -fsyntax-only meter.c",
    ),
    "node-eaddrinuse-stale": dict(
        files={"server.js": '''const http = require("http");
const PORT = 18080;
http.createServer((req, res) => res.end("ok"))
  .listen(PORT, "127.0.0.1", () => console.log("dashboard on", PORT));
''', "hold_port.py": PY_HOLD_PORT},
        command="python3 hold_port.py 18080 node server.js",
        env_dependent="node internals line numbers and version line depend on the node build",
        normalize=[[r"^Node\.js v[0-9.]+$", "Node.js vX"], [r"node:[a-z_/]+:[0-9]+:[0-9]+", "node:internal:L:C"]],
    ),
    "curl-connrefused-llama-server": dict(
        files={"prompt.json": '{"prompt": "Say hi", "n_predict": 16}\n'},
        command="curl -sS --noproxy '*' -X POST http://127.0.0.1:18081/completion -H 'Content-Type: application/json' -d @prompt.json",
        normalize=[[r"after [0-9]+ ms", "after N ms"]],
    ),
    "py-urlopen-refused-ollama": dict(
        files={"ask.py": '''import json
import urllib.request

opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
req = urllib.request.Request(
    "http://127.0.0.1:11434/api/generate",
    data=json.dumps({"model": "qwen2.5:0.5b", "prompt": "hi", "stream": False}).encode(),
    headers={"Content-Type": "application/json"},
)
print(json.load(opener.open(req, timeout=5))["response"])
'''},
        command="python3 ask.py",
        env_dependent="stdlib frame paths and line numbers depend on the python3 build",
        normalize=[[r'File "/\S+/urllib/', 'File "<stdlib>/urllib/'], [r'File "/\S+/http/', 'File "<stdlib>/http/'],
                   [r'File "/\S+/socket\.py"', 'File "<stdlib>/socket.py"'], [r", line [0-9]+, in (?!<module>)", ", line N, in "],
                   [r"^\s+[~^]+\s*$\n", ""]],
    ),
    "runsh-march-sigill": dict(
        files={"run.sh": '''#!/bin/bash
# build the tokenizer helper with "fast" flags copied from a forum post
clang -O2 -march=bdver2 -o tok tok.c && ./tok
''', "tok.c": '''#include <stdio.h>
int main(void) {
    float a[256], b[256], s = 0;
    for (int i = 0; i < 256; i++) { a[i] = i * 0.5f; b[i] = i; }
    for (int i = 0; i < 256; i++) s += a[i] * b[i] + a[i];
    printf("%f\\n", s);
    return 0;
}
'''},
        command="bash run.sh",
        normalize=[[r"line 3: +[0-9]+ ", "line 3: PID "], [r" \(core dumped\)", ""], [r"\s+\./tok", " ./tok"]],
        env_dependent="needs an x86 CPU without AMD XOP/FMA4 (the sandbox's Intel Xeon); PID varies",
    ),
    "runsh-pkill-own-server": dict(
        files={"run.sh": '''#!/bin/bash
python3 server.py &
sleep 1
pkill -9 -f "^python3 server\\.py"   # meant to stop an old instance; runs after the new one started
wait
''', "server.py": '''import time
print("meridian bridge listening on 127.0.0.1:18082", flush=True)
while True:
    time.sleep(1)
'''},
        command="bash run.sh",
        normalize=[[r"line [0-9]+: +[0-9]+ ", "line L: PID "], [r"Killed\s+", "Killed "]],
        env_dependent="PID varies",
    ),
    "py-memoryerror-lowmem": dict(
        files={"embed.py": '''# loads a 768 x 400000 float32 embedding table (~1.2 GB) for the local search index
import array
DIM, ROWS = 768, 400_000
table = array.array("f", bytes(4 * DIM * ROWS))
print("loaded", len(table) // DIM, "rows")
'''},
        command="ulimit -v 600000; python3 embed.py",
        env_dependent="the address-space limit stands in for low free RAM on the phone",
        normalize=[[r"^\s+[~^]+\s*$\n", ""]],
    ),
    "py-wrong-folder": dict(
        files={"meridian-bot/main.py": 'print("bot started")\n'},
        command="python3 main.py",
    ),
}
