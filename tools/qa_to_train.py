#!/usr/bin/env python3
"""tools/qa_to_train.py: verified Q&A items -> chat-format JSONL for LoRA training, one file per adapter slot.

  python3 tools/qa_to_train.py ~/storage/downloads/meridian-qa/*.quotes_ok.jsonl
      writes Download/meridian-train/qa_<slot>_v1.jsonl (v2, v3 ... when it exists):
        chat   every item: the question and each also_asked form -> the answer (+ the card steps for howto)
        judge  each item once as "is this right?" with the answer (yes) and with one wrong_answer (no)
      plus qa_holdout_v1.jsonl: every 10th item, never trained on, for tools/qa_eval.py before and after the adapter.
Only items whose quote was found on the page (verify) or that use the card source should be passed in.
"""
import json, os, sys

def out_dir():
    d = os.path.expanduser("~/storage/downloads")
    d = os.path.join(d, "meridian-train") if os.path.isdir(d) else os.path.join(os.getcwd(), "meridian-train")
    os.makedirs(d, exist_ok=True)
    return d

def free_name(d, stem):
    v = 1
    while os.path.exists(os.path.join(d, "%s_v%d.jsonl" % (stem, v))): v += 1
    return os.path.join(d, "%s_v%d.jsonl" % (stem, v))

def row(user, assistant, item):
    return {"messages": [{"role": "user", "content": user}, {"role": "assistant", "content": assistant}],
            "id": item.get("id"), "branch": item.get("branch"), "card_id": item.get("card_id", "")}

def main(paths):
    items, seen = [], set()
    for p in paths:
        for line in open(os.path.expanduser(p), encoding="utf-8"):
            line = line.strip()
            if not line: continue
            try: it = json.loads(line)
            except ValueError: continue
            if it.get("id") in seen or not it.get("question") or not it.get("answer"): continue
            seen.add(it["id"]); items.append(it)
    chat, judge, hold = [], [], []
    for n, it in enumerate(sorted(items, key=lambda x: x["id"])):
        if n % 10 == 9: hold.append(it); continue
        ans = it["answer"].strip()
        steps = (it.get("card") or {}).get("steps") or []
        if it.get("kind") == "howto" and steps:
            ans += "\n\nSteps:\n" + "\n".join("%d. %s" % (i + 1, s) for i, s in enumerate(steps))
            v = (it.get("card") or {}).get("verify")
            if v: ans += "\nCheck: " + v
        for q in [it["question"]] + list(it.get("also_asked") or [])[:2]:
            chat.append(row(q, ans, it))
        judge.append(row("Question: %s\nProposed answer: %s\nIs the proposed answer right? Reply yes or no, then one line why." % (it["question"], it["answer"]),
                         "yes: it matches the verified answer.", it))
        wrong = (it.get("wrong_answers") or [])
        if wrong:
            judge.append(row("Question: %s\nProposed answer: %s\nIs the proposed answer right? Reply yes or no, then one line why." % (it["question"], wrong[0]),
                             "no: the verified answer is: %s" % it["answer"], it))
    d = out_dir()
    for stem, rows in (("qa_chat", chat), ("qa_judge", judge)):
        p = free_name(d, stem)
        with open(p, "w", encoding="utf-8") as f:
            for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
        print("%s: %d rows -> %s" % (stem, len(rows), p))
    p = free_name(d, "qa_holdout")
    with open(p, "w", encoding="utf-8") as f:
        for it in hold: f.write(json.dumps(it, ensure_ascii=False) + "\n")
    print("holdout: %d items (never trained on; test them with tools/qa_eval.py) -> %s" % (len(hold), p))

if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    main(sys.argv[1:])
