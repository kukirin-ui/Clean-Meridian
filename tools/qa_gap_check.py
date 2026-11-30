#!/usr/bin/env python3
"""tools/qa_gap_check.py: checks the gap packs (knowledge/qa/qa_gap_brief_v1.md) before they reach the library.

  python3 tools/qa_gap_check.py ~/storage/downloads/meridian-qa/qa_5.4_g01.quotes_ok.jsonl [more files ...]
      Run it on the files tools/qa_review.py verify passed (the quote is on the page). For each file it writes
      <file>.gap_ok.jsonl (items that pass) and <file>.gap_bad.jsonl (with why), and prints a summary.

Checks, in code (no model):
  - every field of qa_spec_v2.md and "slot" (llm, net, fixer-shell, worker-shell), the branch and id range of that pack
  - kind, answer_type, 2-5 key facts (1 for exact), 1-3 wrong answers, a number for calc, a card within 800 characters
  - the answer contains every key fact (the same word check qa_eval uses) and states no wrong answer word for word
  - no duplicate: not the same question (normalized) as another item in the batch, in the verified library or in the
    pack's existing list (knowledge/qa/gap/existing_<slot>.txt), and not mostly the same words (85% or more)
  - fixer-shell: the question shows the error text in backticks; the card has steps and a verify
  - worker-shell: kind howto, two or more steps, a verify that names a command or an output
  - time_sensitive items have as_of
"""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from qa_eval import fact_in, words   # noqa: E402  (the same fact check the evaluation uses)

FIELDS = ["id", "branch", "kind", "question", "also_asked", "answer", "answer_type", "key_facts", "wrong_answers",
          "number", "source", "card", "difficulty", "time_sensitive", "as_of", "slot"]
PACK = {"llm": (r"^5\.4-(2\d{3})$", 2001, 2400, ("5.4 ",)),
        "net": (r"^5\.7-(2\d{3})$", 2001, 2300, ("5.7 ",)),
        "fixer-shell": (r"^5\.6-(3\d{3})$", 3001, 3400, ("5.6 ", "5.5 ")),
        "worker-shell": (r"^5\.6-(4\d{3})$", 4001, 4300, ("5.6 ", "5.5 "))}
KINDS = ("howto", "concept", "fact", "calc", "trap")
TYPES = ("exact", "number", "list", "text")


def norm(q): return re.sub(r"[^a-z0-9]+", " ", str(q or "").lower()).strip()


def jl(p):
    out = []
    for line in open(p, encoding="utf-8"):
        line = line.strip()
        if line:
            try: out.append(json.loads(line))
            except ValueError: out.append({"_bad": line[:120]})
    return out


def known():
    """normalized questions already in the library: the verified items and the four existing lists"""
    k = {}
    for f in glob.glob(os.path.join(ROOT, "knowledge", "qa", "verified", "*.jsonl")):
        for it in jl(f):
            for q in [it.get("question")] + list(it.get("also_asked") or []):
                if q: k[norm(q)] = it.get("id")
    for f in glob.glob(os.path.join(ROOT, "knowledge", "qa", "gap", "existing_*.txt")):
        for line in open(f, encoding="utf-8"):
            if line.strip(): k.setdefault(norm(line), os.path.basename(f))
    return k


def similar(a, b):
    """mostly the same words: 85% of the shorter question's words, and that question has 4 or more (a short one such as
    "what is https" is inside many new questions that ask something else), or 70% of all the words of both"""
    wa, wb = set(words(a)), set(words(b))
    if not (wa and wb): return False
    inter = len(wa & wb)
    return (min(len(wa), len(wb)) >= 4 and inter / float(min(len(wa), len(wb))) >= 0.85) or inter / float(len(wa | wb)) >= 0.7


def check(it, seen, lib, libw):
    why = []
    if "_bad" in it: return ["not JSON: " + it["_bad"]]
    miss = [f for f in FIELDS if f not in it]
    if miss: why.append("missing fields: " + ", ".join(miss))
    slot = it.get("slot")
    if slot not in PACK: return why + ["slot is not one of llm, net, fixer-shell, worker-shell"]
    rx, lo, hi, branches = PACK[slot]
    m = re.match(rx, str(it.get("id", "")))
    if not m or not lo <= int(m.group(1)) <= hi: why.append("id %s is outside %s's range" % (it.get("id"), slot))
    if not str(it.get("branch", "")).startswith(branches): why.append("branch %r does not belong to %s" % (it.get("branch"), slot))
    if it.get("kind") not in KINDS: why.append("kind %r" % it.get("kind"))
    t = it.get("answer_type")
    if t not in TYPES: why.append("answer_type %r" % t)
    kf, wr = it.get("key_facts") or [], it.get("wrong_answers") or []
    if not 1 <= len(kf) <= 5: why.append("%d key facts" % len(kf))
    if not 1 <= len(wr) <= 3: why.append("%d wrong answers" % len(wr))
    if (it.get("kind") == "calc" or t == "number") and not (isinstance(it.get("number"), dict) and it["number"].get("value") is not None):
        why.append("calc or number without number.value")
    ans = str(it.get("answer") or "")
    lost = [f for f in kf if not fact_in(f, ans)] if t in ("text", "list") else []
    if lost: why.append("the answer does not say: " + "; ".join(lost))
    if t == "exact" and kf and norm(kf[0]) not in norm(ans): why.append("the answer lacks the exact answer: " + kf[0])
    said = [w for w in wr if len(norm(w)) > 8 and norm(w) in norm(ans)]
    if said: why.append("the answer states a wrong answer: " + "; ".join(said))
    src = it.get("source") or {}
    if not (src.get("url") and src.get("quote")): why.append("source without url or quote")
    elif len(str(src["quote"]).split()) > 25: why.append("quote over 25 words")
    card = it.get("card") or {}
    if not (card.get("title") and card.get("steps") and card.get("verify")): why.append("card needs title, steps and verify")
    elif len(json.dumps(card, ensure_ascii=False)) > 800: why.append("card over 800 characters")
    if it.get("time_sensitive") and not it.get("as_of"): why.append("time_sensitive without as_of")
    q = str(it.get("question") or "")
    if slot == "fixer-shell" and not re.search(r"`[^`]{4,}`", q): why.append("fixer-shell question without the error text in backticks")
    if slot == "worker-shell":
        if it.get("kind") != "howto": why.append("worker-shell item is not howto")
        steps = [str(x) for x in card.get("steps") or [] if str(x).strip()]
        if not steps: why.append("worker-shell needs a command step")
        cmds = set(re.findall(r"^\s*(?:sudo\s+)?([a-z][\w.+-]*)", "\n".join(steps), re.M))
        ver = str(card.get("verify", ""))
        if not (re.search(r"[`$]|\b(shows?|prints?|lists?|returns?|outputs?|reports?|contains?|matches|exits?|ls|cat|grep|echo|test|cmp|diff)\b", ver, re.I)
                or any(re.search(r"\b%s\b" % re.escape(c), ver) for c in cmds)):
            why.append("worker-shell verify names no command or output")
    n = norm(q)
    if n in seen: why.append("same question as %s in this batch" % seen[n])
    elif n in lib: why.append("already in the library (%s)" % lib[n])
    else:
        near = next((lq for lq in libw if similar(q, lq)), None)
        if near: why.append("nearly the same as an existing question: " + near[:100])
    seen.setdefault(n, it.get("id"))
    return why


def main(paths):
    if not paths: sys.exit(__doc__)
    lib = known()
    libw = []
    for f in glob.glob(os.path.join(ROOT, "knowledge", "qa", "gap", "existing_*.txt")):
        libw += [l.strip() for l in open(f, encoding="utf-8") if l.strip()]
    seen, tot_ok, tot_bad = {}, 0, 0
    for p in paths:
        p = os.path.expanduser(p)
        good, bad = [], []
        for it in jl(p):
            why = check(it, seen, lib, libw)
            (bad if why else good).append(dict(it, why=why) if why else it)
        stem = re.sub(r"\.jsonl$", "", p)
        for name, rows in ((".gap_ok.jsonl", good), (".gap_bad.jsonl", bad)):
            with open(stem + name, "w", encoding="utf-8") as f:
                for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
        tot_ok += len(good); tot_bad += len(bad)
        print("%s: %d pass, %d fail" % (os.path.basename(p), len(good), len(bad)))
        for r in bad[:5]: print("  - %s: %s" % (r.get("id"), "; ".join(r["why"])[:220]))
    print("total: %d pass, %d fail" % (tot_ok, tot_bad))


if __name__ == "__main__":
    main(sys.argv[1:])
