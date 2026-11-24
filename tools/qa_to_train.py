#!/usr/bin/env python3
"""tools/qa_to_train.py: verified Q&A items -> chat-format JSONL for LoRA training, one file per adapter slot.

  python3 tools/qa_to_train.py ~/storage/downloads/meridian-qa/*.quotes_ok.jsonl [Chat's train_*.jsonl exports ...]
      writes Download/meridian-train/<slot>_v1.jsonl (v2, v3 ... when it exists) for the slots that got rows:
        android  branches 5.6 (Termux and Android Linux) and 5.10 (hardware diagnostics)
        llm      5.4 (edge AI, local LLMs)
        net      5.7 (networking) and 5.11 (web, HTTP, REST APIs)
        code-py, code-sh, code-web, code-c, code-jvm, code-rust-go
                 items of 5.1 / 5.3 (and any branch) whose question names a language, by that language
        chat     every other item (Meridian's voice on general knowledge)
        judge    every item as "is this right?": the answer (yes) and one wrong_answer (no)
        cards    items written from library cards: the question -> the card (title, steps, check)
      Chat's own exports (train_<slot>_<date>.jsonl from Instructions > Export training data) are added to their slot.
      knowledge_<slot>.json: what that slot's data covers (rows, items, cards, top branches), for Chat's Adapters page.
      plus holdout_v1.jsonl: every 10th item, never trained on, for tools/qa_eval.py before and after an adapter.
Pass only items whose quote was found (verify) or that use the card source. Slots with no rows get no file.
After it (3.0.00), always: python3 tools/slot_data.py shell && python3 tools/slot_data.py subjects
  (fixer-shell, worker-shell, llm, net, android and cards are built on top of this output; code slots get their public
  rows in Colab with slot_data.py code). Chat's exports alone: python3 tools/slot_data.py exports.
"""
import json, os, re, sys

BRANCH = {"5.6": "android", "5.10": "android", "5.4": "llm", "5.7": "net", "5.11": "net"}
CODE = [(r"```(?:python|py)\b|\bpython\b|\.py\b|\bpip\b", "code-py"),
        (r"```(?:bash|sh|shell)\b|\bbash\b|\bshell script\b|\.sh\b", "code-sh"),
        (r"```(?:javascript|js|typescript|ts|html|css)\b|\bjavascript\b|\btypescript\b|\bnode(\.js)?\b|\bnpm\b|\bhtml\b|\bcss\b", "code-web"),
        (r"```(?:c|cpp|c\+\+)\b|\bc\+\+|\bcpp\b|\bgcc\b|\bclang\b|\bmalloc\b|\bpointer\b", "code-c"),
        (r"\bkotlin\b|\bjava\b(?!script)|\bgradle\b|\bjvm\b", "code-jvm"),
        (r"\brust\b|\bcargo\b|\bgolang\b|\bgo (build|run|mod)\b", "code-rust-go")]

def out_dir():
    if os.environ.get("MERIDIAN_TRAIN_DIR"):   # tools/qa_push.sh: inside the repo
        os.makedirs(os.environ["MERIDIAN_TRAIN_DIR"], exist_ok=True); return os.environ["MERIDIAN_TRAIN_DIR"]
    d = os.path.expanduser("~/storage/downloads")
    d = os.path.join(d, "meridian-train") if os.path.isdir(d) else os.path.join(os.getcwd(), "meridian-train")
    os.makedirs(d, exist_ok=True)
    return d

def free_name(d, stem):
    v = 1
    while os.path.exists(os.path.join(d, "%s_v%d.jsonl" % (stem, v))): v += 1
    return os.path.join(d, "%s_v%d.jsonl" % (stem, v))

def row(user, assistant, item, slot):
    return {"messages": [{"role": "user", "content": user}, {"role": "assistant", "content": assistant}],
            "slot": slot, "id": item.get("id"), "branch": item.get("branch"), "card_id": item.get("card_id", "")}

def slot_of(it):
    """code in a fence or a file name wins; then the branch (android, llm, net); then a language named in the question"""
    text = " ".join([it.get("question", "")] + list(it.get("also_asked") or [])).lower()
    strong = "```" in text or re.search(r"[\w-]+\.(py|sh|js|ts|kt|java|rs|go|cpp|c|h)\b", text)
    b = str(it.get("branch", "")).split(" ")[0]
    if not strong and b in BRANCH: return BRANCH[b]
    for rx, s in CODE:
        if re.search(rx, text): return s
    return BRANCH.get(b, "chat")

def main(paths):
    items, seen, exports = [], set(), {}
    for p in paths:
        base = os.path.basename(p)
        m = re.match(r"train_([a-z][a-z-]*)_\d+\.jsonl$", base)
        for line in open(os.path.expanduser(p), encoding="utf-8"):
            line = line.strip()
            if not line: continue
            try: it = json.loads(line)
            except ValueError: continue
            if m and it.get("messages"):   # Chat's own export, already chat-format
                exports.setdefault(it.get("role") or m.group(1), []).append(it); continue
            if it.get("id") in seen or not it.get("question") or not it.get("answer"): continue
            seen.add(it["id"]); items.append(it)
    out, hold = {}, []
    for n, it in enumerate(sorted(items, key=lambda x: x["id"])):
        if n % 10 == 9: hold.append(it); continue
        ans = it["answer"].strip()
        card = it.get("card") or {}
        steps = card.get("steps") or []
        if it.get("kind") == "howto" and steps:
            ans += "\n\nSteps:\n" + "\n".join("%d. %s" % (i + 1, s) for i, s in enumerate(steps))
            if card.get("verify"): ans += "\nCheck: " + card["verify"]
        s = slot_of(it)
        for q in [it["question"]] + list(it.get("also_asked") or [])[:2]:
            out.setdefault(s, []).append(row(q, ans, it, s))
        ask = "Question: %s\nProposed answer: %s\nIs the proposed answer right? Reply yes or no, then one line why."
        out.setdefault("judge", []).append(row(ask % (it["question"], it["answer"]), "yes: it matches the verified answer.", it, "judge"))
        if it.get("wrong_answers"):
            out["judge"].append(row(ask % (it["question"], it["wrong_answers"][0]), "no: the verified answer is: %s" % it["answer"], it, "judge"))
        if it.get("card_id") and card.get("title") and steps:
            body = "# %s\n%s\nCheck: %s" % (card["title"], "\n".join("%d. %s" % (i + 1, x) for i, x in enumerate(steps)), card.get("verify", ""))
            out.setdefault("cards", []).append(row("Write a Meridian library card that answers: " + it["question"], body, it, "cards"))
    for s, rows in exports.items():
        out.setdefault(s, []).extend(rows)
    d = out_dir()
    for s in sorted(out):
        p = free_name(d, s)
        with open(p, "w", encoding="utf-8") as f:
            for r in out[s]: f.write(json.dumps(r, ensure_ascii=False) + "\n")
        print("%-13s %5d rows -> %s" % (s, len(out[s]), p))
    # what each adapter's data covers, for Chat's Adapters page (Storage can open it; the page reads knowledge_*.json here)
    import collections, datetime
    for sl, rows in out.items():
        br = collections.Counter(str(r.get("branch") or "Chat's own use") for r in rows)
        k = {"slot": sl, "rows": len(rows), "items": len({r.get("id") for r in rows if r.get("id")}),
             "cards": len({r.get("card_id") for r in rows if r.get("card_id")}), "branches": dict(br.most_common(12)),
             "built": datetime.date.today().isoformat()}
        with open(os.path.join(d, "knowledge_%s.json" % sl), "w", encoding="utf-8") as f: json.dump(k, f, ensure_ascii=False)
    p = free_name(d, "holdout")
    with open(p, "w", encoding="utf-8") as f:
        for it in hold: f.write(json.dumps(it, ensure_ascii=False) + "\n")
    print("holdout       %5d items (never trained on; test with tools/qa_eval.py) -> %s" % (len(hold), p))

if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    main(sys.argv[1:])
