#!/usr/bin/env python3
"""tools/proven_to_train.py: training rows from the fixes Parallel's Sandbox proved.
3.0.00: proven work now goes to Core as episodes the moment the Sandbox proves it (meridian-sandbox.js keep, Code on
request parts), and Chat's "Export training data" writes them from Core with every other app's work. This tool is for the
cases kept in proven/ before that.

Every case Parallel proves (the generator, Diagnose, Code on request) is kept on the phone in
~/meridian-sandbox/gen/proven/<case id>/ : broken/ and fixed/ files, and case.json (language, the error, the expected
output). A proven fix is the best training data there is: it ran and printed exactly what it should. This turns them into
the same chat-format rows Chat's "Export training data" writes, one file per code slot:

  python3 tools/proven_to_train.py                      (reads ~/meridian-sandbox/gen/proven, writes Download/meridian-train)
  python3 tools/proven_to_train.py --proven DIR --out DIR

  out/train_<slot>_<yyyymmdd>.jsonl   {"messages": [user, assistant], "role": slot, "outcome": "pass", "model": "sandbox", ...}
  slots by language: python code-py, c and cpp code-c, bash code-sh, javascript and typescript code-web, go and rust
  code-rust-go, java and kotlin code-jvm (other languages are counted and skipped).

The user turn is the failing program with its error, the assistant turn the corrected files in full. A case whose broken
and fixed files are the same, or whose files are missing, is skipped; the same broken -> fixed pair is written once.
tools/qa_to_train.py takes these files like Chat's exports (pass them with the verified items), then tools/train_lora.py.
"""
import argparse, collections, glob, hashlib, json, os, sys, time

SLOT = {"python": "code-py", "c": "code-c", "cpp": "code-c", "bash": "code-sh", "javascript": "code-web",
        "typescript": "code-web", "go": "code-rust-go", "rust": "code-rust-go", "java": "code-jvm", "kotlin": "code-jvm"}
NAME = {"python": "Python", "c": "C", "cpp": "C++", "bash": "Bash", "javascript": "JavaScript", "typescript": "TypeScript",
        "go": "Go", "rust": "Rust", "java": "Java", "kotlin": "Kotlin"}
FENCE = {"cpp": "cpp", "c": "c", "bash": "bash", "javascript": "javascript", "typescript": "typescript", "python": "python",
         "go": "go", "rust": "rust", "java": "java", "kotlin": "kotlin"}
MAX_CHARS = 12000   # one row stays well inside the 2048-token training window's neighbourhood; longer cases are skipped

def read(p):
    try: return open(p, encoding="utf-8", errors="replace").read()
    except OSError: return None

def files_of(case_dir, meta, side):
    out = []
    for rel in meta.get("files") or []:
        t = read(os.path.join(case_dir, side, rel))
        if t is None: return None
        out.append((rel, t))
    return out

def error_text(meta):
    e = meta.get("error") or {}
    t = e.get("text") if isinstance(e, dict) else str(e)
    return str(t or "").strip()[-1500:]

def row(meta, broken, fixed):
    lang = meta.get("lang", ""); fence = FENCE.get(lang, "")
    show = lambda fs: "\n\n".join("%s\n```%s\n%s\n```" % (p, fence, t.rstrip("\n")) for p, t in fs)
    err = error_text(meta)
    exp = str(meta.get("expect") or "").strip()
    user = "This %s program fails.%s%s\n\n%s\n\nFix it. Reply with every file you change, in full." % (
        NAME.get(lang, lang), "\n\nError:\n" + err if err else "", "\n\nExpected output:\n" + exp[:600] if exp else "", show(broken))
    changed = [(p, t) for (p, t), (_, b) in zip(fixed, broken) if t != b]
    return user, show(changed)

def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--proven", default=os.path.expanduser("~/meridian-sandbox/gen/proven"))
    ap.add_argument("--out", default=os.path.expanduser("~/storage/downloads/meridian-train"))
    a = ap.parse_args()
    cases = sorted(glob.glob(os.path.join(a.proven, "*", "case.json")))
    if not cases: sys.exit("No proven cases in %s (Parallel keeps them there once the Sandbox proves a fix)" % a.proven)
    by, seen, skip = collections.defaultdict(list), set(), collections.Counter()
    for cj in cases:
        d = os.path.dirname(cj)
        try: meta = json.loads(read(cj) or "")
        except ValueError: skip["case.json is not JSON"] += 1; continue
        lang = meta.get("lang", "")
        if lang not in SLOT: skip["no slot for " + (lang or "?")] += 1; continue
        broken, fixed = files_of(d, meta, "broken"), files_of(d, meta, "fixed")
        if not broken or not fixed: skip["files missing"] += 1; continue
        if all(b == f for (_, b), (_, f) in zip(broken, fixed)): skip["fixed = broken"] += 1; continue
        user, reply = row(meta, broken, fixed)
        if len(user) + len(reply) > MAX_CHARS: skip["longer than %d characters" % MAX_CHARS] += 1; continue
        h = hashlib.sha1((user + "\0" + reply).encode()).hexdigest()
        if h in seen: skip["same pair again"] += 1; continue
        seen.add(h)
        by[SLOT[lang]].append({"messages": [{"role": "user", "content": user}, {"role": "assistant", "content": reply}],
                               "role": SLOT[lang], "outcome": "pass", "model": "sandbox", "case": meta.get("id") or os.path.basename(d),
                               "t": meta.get("provenAt") or ""})
    os.makedirs(a.out, exist_ok=True)
    day = time.strftime("%Y%m%d")
    for slot, rs in sorted(by.items()):
        p = os.path.join(a.out, "train_%s_%s.jsonl" % (slot, day))
        with open(p, "w", encoding="utf-8") as f:
            for r in rs: f.write(json.dumps(r, ensure_ascii=False) + "\n")
        print("%-13s %5d rows -> %s" % (slot, len(rs), p))
    print("%d proven cases read, %d rows written" % (len(cases), sum(len(v) for v in by.values())))
    for k, n in skip.most_common(): print("  skipped %d: %s" % (n, k))

if __name__ == "__main__":
    main()
