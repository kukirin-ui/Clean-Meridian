# Quick 20-question duel run: Qwen3.5-4B + routed LoRA adapters on local llama-server.
# Bare round only (no card). Code-only grading (approximation of the field-test grader, lower bound).
import json, os, random, re, sys, time, urllib.request
D = os.path.expanduser("~/300-foundation/knowledge/qa/train")
SRC = D + "/holdout_clean_v1.jsonl"
if not os.path.exists(SRC):
    SRC = D + "/holdout_v3.jsonl"; print("WARNING: clean set missing, using holdout_v3")
URL = os.environ.get("URL", "http://127.0.0.1:8080/v1/chat/completions")
N = int(os.environ.get("N", "20"))
NOADAPTER = os.environ.get("NOADAPTER") == "1"
STOP = set("the a an and or of to in on for with is are be by as at it this that from was were which into its can not no use used using".split())

def route(branch):
    b = branch.lower()
    if "termux" in b or "android" in b: return 0, "android"
    if "edge ai" in b or "llm" in b: return 11, "llm"
    if "network" in b: return 12, "net"
    if "shell" in b: return 13, "worker-shell"
    return None, "base"

def words(s):
    return [w for w in re.findall(r"[a-z0-9][a-z0-9._+-]*", s.lower()) if w not in STOP and len(w) > 1]

def fact_ok(fact, ans):
    w = words(fact); A = set(words(ans))
    return bool(w) and sum(x in A for x in w) / len(w) >= 0.7

def grade(item, ans):
    a = ans.lower()
    if any(x.lower() in a for x in item.get("wrong_answers") or []): return False
    kf = item.get("key_facts") or []
    return bool(kf) and all(fact_ok(f, ans) for f in kf)

def ask(q, lora_id):
    body = {"messages": [{"role": "user", "content": q}], "temperature": 0, "max_tokens": 700,
            "chat_template_kwargs": {"enable_thinking": False}}
    body["lora"] = [] if lora_id is None else [{"id": lora_id, "scale": 1.0}]
    req = urllib.request.Request(URL, json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.load(r)["choices"][0]["message"]["content"] or ""

rows = [json.loads(l) for l in open(SRC) if l.strip()]
random.seed(42); pick = random.sample(rows, min(N, len(rows)))
out = open(os.path.expanduser("~/duel20_%s.jsonl" % ("base" if NOADAPTER else "lora")), "w")
ok = 0; t0 = time.time()
for i, it in enumerate(pick, 1):
    lid, name = (None, "base") if NOADAPTER else route(it["branch"])
    t = time.time()
    try: ans = ask(it["question"], lid)
    except Exception as e: ans = ""; print("  error:", e)
    p = grade(it, ans); ok += p
    print(f"{i:2}/{len(pick)} {'PASS' if p else 'fail'} {name:12} {time.time()-t:5.1f}s  {it['branch'][:40]}", flush=True)
    out.write(json.dumps({"id": it["id"], "adapter": name, "pass": p, "answer": ans}, ensure_ascii=False) + "\n")
print(f"\nRESULT: {ok}/{len(pick)} = {100*ok/len(pick):.0f}%  ({(time.time()-t0)/60:.1f} min)")
