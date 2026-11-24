#!/usr/bin/env python3
"""tools/slot_data.py without the internet: fixer-shell and worker-shell come from verified items and proven cards, never
from holdout items; the public code reader understands the common row formats, keeps only answers with code in the right
language, drops duplicates, and keeps Meridian's own rows. python3 tests/slotdatatest.py"""
import json, os, sys, tempfile, types
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import slot_data as sd  # noqa: E402

fails = 0
def ok(c, name, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + name + ("  | %s" % (x,) if x and not c else "")); fails += 0 if c else 1

ok(sd.pair({"prompt": "p", "response": "r"}) == ("p", "r"), "prompt / response")
ok(sd.pair({"instruction": "p", "output": "r"}) == ("p", "r"), "instruction / output")
ok(sd.pair({"problem": "p", "solution": "r"}) == ("p", "r"), "problem / solution")
ok(sd.pair({"messages": [{"role": "user", "content": "p"}, {"role": "assistant", "content": "r"}]}) == ("p", "r"), "chat messages")
ok(sd.pair({"conversations": json.dumps([{"from": "human", "value": "p"}, {"from": "gpt", "value": "r"}])}) == ("p", "r"), "conversations as a JSON string")
ok(sd.pair({"text": "x"}) is None, "an unknown format is not guessed")

with tempfile.TemporaryDirectory() as d:
    good = "Write a Kotlin function that returns the sum of a list of integers, with a short explanation of the edge cases."
    rows = [{"prompt": good, "response": "Here it is:\n```kotlin\nfun sum(xs: List<Int>) = xs.fold(0) { a, b -> a + b }\n```\n" + "x" * 200},
            {"prompt": good + " ", "response": "```kotlin\nfun s() = 1\n```" + "y" * 220},   # the same prompt: dropped
            {"prompt": "Write a Rust function that adds two numbers and explain ownership briefly please.", "response": "```rust\nfn a() {}\n```" + "z" * 220},
            {"prompt": "too short", "response": "```kotlin\n```" + "q" * 300}]
    p = os.path.join(d, "kotlin.jsonl"); open(p, "w").write("".join(json.dumps(r) + "\n" for r in rows))
    fake = types.ModuleType("huggingface_hub"); fake.hf_hub_download = lambda repo, f, repo_type=None: p
    sys.modules["huggingface_hub"] = fake
    got = sd.public_rows("kotlin", 10, 1)
    ok(len(got) == 1 and got[0][0] == good, "only a Kotlin answer, once, of a sensible size", len(got))

    # code: every code slot under the target gets public rows up to it (own rows x3); one at the target is left alone
    langs = {}
    def fake_rows(lang, n, seed):
        langs[lang] = n; return [("q%s%d" % (lang, i), "```x\n```") for i in range(n)]
    real, sd.public_rows = sd.public_rows, fake_rows
    big = os.path.join(d, "big"); os.makedirs(big)
    TR = sd.TRAIN; sd.TRAIN = big
    open(os.path.join(big, "code-py_v1.jsonl"), "w").write("".join(json.dumps({"messages": [{"role": "user", "content": "q"}, {"role": "assistant", "content": "a"}]}) + "\n" for _ in range(1500)))
    open(os.path.join(big, "code-sh_v1.jsonl"), "w").write("".join(json.dumps({"messages": [{"role": "user", "content": "q"}, {"role": "assistant", "content": "a"}]}) + "\n" for _ in range(100)))
    out = os.path.join(d, "out"); sd.code(types.SimpleNamespace(out=out, target=1500, seed=1))
    sd.TRAIN, sd.public_rows = TR, real
    ok("python" not in langs and not os.path.exists(os.path.join(out, "code-py_v1.jsonl")), "a slot with 1500 rows already is not touched", langs)
    sh = sd.jl(os.path.join(out, "code-sh_v1.jsonl"))
    ok(langs.get("shell") == 1200 and len(sh) == 1500, "code-sh: 100 own rows x3 + 1200 public = 1500", "%s %d" % (langs.get("shell"), len(sh)))
    ok(langs.get("rust") == 750 and langs.get("go") == 750 and langs.get("javascript") == 750 and langs.get("typescript") == 750 and langs.get("kotlin") == 1500 and langs.get("cpp") == 1500,
       "two-language slots split evenly; empty slots get the whole target", langs)
    a = types.SimpleNamespace(out=d)
    sd.shell(a)
    fx = sd.jl(os.path.join(d, "fixer-shell_v1.jsonl")); wk = sd.jl(os.path.join(d, "worker-shell_v1.jsonl"))
    hold = sd.holdout_ids()
    ok(len(fx) >= 50 and len(wk) >= 50, "both shell slots have enough rows to train (50)", "%d %d" % (len(fx), len(wk)))
    ok(not any(r.get("id") in hold for r in fx + wk), "no holdout item is used")
    ok(all(r["messages"][1]["content"].strip() for r in fx + wk), "every row has an answer")
    ok(any(r.get("source") == "pack:proven" for r in fx) and all(r.get("source") in ("verified", "pack:proven") for r in fx + wk),
       "only verified items and proven cards")
    ok(all(r["messages"][0]["content"].startswith("Do this with commands") for r in wk) and all("\n1. " in "\n" + r["messages"][1]["content"] for r in wk),
       "worker rows ask for a task and answer with numbered commands")
    # subjects: from verified knowledge only, up to the target, never a holdout item, nothing asked twice
    sub = os.path.join(d, "sub"); sd.subjects(types.SimpleNamespace(out=sub, target=1500))
    for slot in ("llm", "net", "android", "cards"):
        f = sd.newest(sub, slot)
        rs = sd.jl(f) if f else sd.jl(sd.newest(sd.TRAIN, slot))   # a slot at the target already is not written again
        qs = [r["messages"][0]["content"].strip().lower() for r in rs]
        ok(len(rs) <= 1500 and not any(r.get("id") in hold for r in rs if r.get("source") == "verified"), slot + ": at most 1500 rows, no holdout item", len(rs))
        ok(not any(str(r.get("source", "")).startswith("public") for r in rs), slot + ": no public data")
    # exports: rows that passed join their slot once; failed and unknown work never; shell keeps them
    ex = os.path.join(d, "ex"); os.makedirs(ex)
    def er(q, a2, outcome, **k): return dict({"messages": [{"role": "user", "content": q}, {"role": "assistant", "content": a2}], "outcome": outcome, "app": "chat"}, **k)
    open(os.path.join(ex, "train_worker-shell_20261124.jsonl"), "w").write("".join(json.dumps(x) + "\n" for x in [
        er("zip ~/zz into a dated archive", "tar -czf zz-$(date +%F).tar.gz zz", "pass"), er("zip ~/zz into a dated archive", "tar -czf zz-$(date +%F).tar.gz zz", "pass"),
        er("delete everything", "rm -rf ~", "fail"), er("maybe", "?", "unknown"),
        er("set my key", "export OPENAI_API_KEY=sk-abcdefghijklmnopqrstuvwx", "pass")]))
    exo = os.path.join(d, "exo"); sd.exports(types.SimpleNamespace(out=exo, src=ex))
    wr = sd.jl(sd.newest(exo, "worker-shell"))
    new = [r for r in wr if str(r.get("source", "")).startswith("export:")]
    ok(len(new) == 1 and "tar -czf" in new[0]["messages"][1]["content"], "an export row that passed joins its slot once; failed, unknown and key-holding rows never", len(new))
    ok(not sd.SECRET.search("magisk-samsung-patch-example, check-disk-health-now") and sd.SECRET.search("key: sk-abcdefghijklmnopqrstuvwx"),
       "the key filter does not take magisk- or disk- for a key")
    # shell at the target: never more rows than the target
    shc = os.path.join(d, "shc"); sd.shell(types.SimpleNamespace(out=shc, target=50))
    ok(all(len(sd.jl(sd.newest(shc, s))) <= 50 for s in ("fixer-shell", "worker-shell")), "shell slots stop at the target")
    # --min: a slot gets its new version only once enough rows wait, and says it is ready
    import io, contextlib
    exm = os.path.join(d, "exm"); buf = io.StringIO()
    with contextlib.redirect_stdout(buf): sd.exports(types.SimpleNamespace(out=exm, src=ex, min=2))
    ok(sd.newest(exm, "worker-shell") is None and "ready" not in buf.getvalue() and "waiting" in buf.getvalue(), "under --min nothing is written, the rows wait", buf.getvalue())
    open(os.path.join(ex, "train_worker-shell_202611250300.jsonl"), "w").write(json.dumps(er("list big files in ~", "du -ah ~ | sort -rh | head -20", "", trust="VERIFIED")) + "\n")
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf): sd.exports(types.SimpleNamespace(out=exm, src=ex, min=2))
    ok(sd.newest(exm, "worker-shell") and "ready worker-shell 2" in buf.getvalue(), "at --min the slot is written and reported ready", buf.getvalue())
print("%d failed" % fails if fails else "all passed")
sys.exit(1 if fails else 0)
