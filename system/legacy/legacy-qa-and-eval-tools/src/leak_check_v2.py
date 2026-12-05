import json, glob, os
d = os.path.expanduser("~/300-foundation/knowledge/qa/train")
def strs(o):
    if isinstance(o, str): yield o.lower()
    elif isinstance(o, dict):
        for v in o.values(): yield from strs(v)
    elif isinstance(o, list):
        for v in o: yield from strs(v)
H = [json.loads(l) for l in open(d + "/holdout_v3.jsonl") if l.strip()]
parts = []
for f in glob.glob(d + "/*_v*.jsonl"):
    if "holdout" in os.path.basename(f): continue
    try:
        parts += list(strs(json.load(open(f))))
    except ValueError:
        for l in open(f):
            if l.strip(): parts += list(strs(json.loads(l)))
T = "\n".join(parts)
q = [h["id"] for h in H if h["question"].lower() in T]
a = [h["id"] for h in H if h["answer"][:80].lower() in T]
print("holdout:", len(H), "| question in train:", len(q), "| answer in train:", len(a))
if q or a: print("ids:", sorted(set(q + a))[:20])
