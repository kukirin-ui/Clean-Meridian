#!/usr/bin/env python3
"""tools/slot_data.py: training data for the four adapter slots that had none or almost none (3.0.00).

  fixer-shell   finds why a Termux / shell command failed and fixes it
  worker-shell  does a task with Termux / shell commands and checks the result
      Both come from Meridian's own verified knowledge, offline: the verified Q&A items (knowledge/qa/verified, each checked
      against a quote of its source) of the shell branches (5.6 Termux, 5.5 Windows, 5.9 security, 5.10 hardware, or a
      question naming termux, bash, shell, adb, pkg, apt), and the proven fix cards of the knowledge pack (Termux, Android,
      local AI). A failure question goes to fixer-shell, a how-to with steps to worker-shell. Holdout items
      (knowledge/qa/train/holdout_v*.jsonl) are never used.
        python3 tools/slot_data.py shell            -> knowledge/qa/train/fixer-shell_vN.jsonl, worker-shell_vN.jsonl
                                                       (+ knowledge_<slot>.json for Chat's Adapters page)

  the six code slots, each brought to --target rows (1500); a slot that already has that many is not touched
      code-py (python), code-sh (shell), code-web (javascript, typescript), code-c (cpp), code-jvm (kotlin),
      code-rust-go (rust, go). Meridian's own verified rows are kept and count three times each; the rest of the target
      comes from public instruction data: mesolitica/mixtral-magicoder (MIT; OSS-Instruct prompts answered by Mixtral,
      from The Stack), one file per language. Only rows whose answer has a code block in that language are kept, short
      and long ones dropped, duplicates dropped, then a fixed-seed sample. (Its Java file is flagged unsafe by Hugging
      Face's scanner, so code-jvm learns from Kotlin.) Needs the internet (Colab):
        python3 tools/slot_data.py code --out /content/train   -> code-<lang>_vN.jsonl in --out for each slot it filled
      The public rows are marked "source": "public:mesolitica/mixtral-magicoder" in every row and in knowledge_<slot>.json.

  llm, net, android, cards   brought to --target rows (1500) from Meridian's own verified knowledge only, never public
      data: every verified Q&A item whose question is about that subject (any branch, holdout left out) and the pack's
      proven and verified cards about it; cards: "write a card that answers <question>" -> the card, from the verified
      cards. A slot with that many already is not touched; a slot that cannot reach the target says how many it got.
        python3 tools/slot_data.py subjects        -> knowledge/qa/train/<slot>_vN.jsonl

  exports   what the apps learned while you used them, into the training data: Chat's Instructions > Export training data
      writes Download/meridian-train/train_<slot>_<date>.jsonl from Core's episodes (every app's work; failed work left
      out). Each row that passed (a command that ran, a file that checked, a fix the Sandbox proved, an answer the teacher
      judged) and is not in the slot yet is added to that slot's next version, marked "source": "export:<app>". The other
      steps keep these rows: shell carries them over, code and subjects build on the newest file.
        python3 tools/slot_data.py exports [--from ~/storage/downloads/meridian-train]

Writes the next version number for each slot (v1 when none exists), so the newest file is what tools/train_lora.py takes.
"""
import argparse, glob, json, os, random, re, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRAIN = os.path.join(ROOT, "knowledge", "qa", "train")
QA = os.path.join(ROOT, "knowledge", "qa", "verified")
SHELL_BRANCHES = ("5.6", "5.5", "5.9", "5.10")
SHELL_WORDS = re.compile(r"\b(termux|bash|shell|adb|pkg|apt|zsh|proot)\b", re.I)
FAIL = re.compile(r"\b(fail\w*|(says|says:|shows|gives|throws|got|get|getting) (an? )?(\w+ )?error|error:|not found|denied|cannot|can'?t|doesn'?t|"
                  r"won'?t|isn'?t|killed|signal \d+|broken|crash\w*|stuck|unable|refus\w*|missing|no such|exit code|hangs?|timed? ?out|"
                  r"permission)\b", re.I)


def jl(path):
    out = []
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if line:
            try: out.append(json.loads(line))
            except ValueError: pass
    return out


def next_path(d, slot):
    vs = [int(m.group(1)) for f in glob.glob(os.path.join(d, "%s_v*.jsonl" % slot)) for m in [re.search(r"_v(\d+)\.jsonl$", f)] if m]
    return os.path.join(d, "%s_v%d.jsonl" % (slot, (max(vs) if vs else 0) + 1))


def newest(d, slot):
    fs = sorted(glob.glob(os.path.join(d, "%s_v*.jsonl" % slot)), key=lambda f: int(re.search(r"_v(\d+)\.jsonl$", f).group(1)))
    return fs[-1] if fs else None


def holdout_ids():
    f = newest(TRAIN, "holdout")
    return set(r.get("id") for r in jl(f)) if f else set()


def row(user, assistant, slot, **meta):
    r = {"messages": [{"role": "user", "content": user.strip()}, {"role": "assistant", "content": assistant.strip()}], "slot": slot}
    r.update(meta)
    return r


def write(d, slot, rows, about):
    os.makedirs(d, exist_ok=True)
    p = next_path(d, slot)
    with open(p, "w", encoding="utf-8") as f:
        for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
    br = {}
    for r in rows: br[r.get("branch") or r.get("source") or "?"] = br.get(r.get("branch") or r.get("source") or "?", 0) + 1
    k = dict({"slot": slot, "rows": len(rows), "built": time.strftime("%Y-%m-%d"), "branches": dict(sorted(br.items(), key=lambda x: -x[1])[:12])}, **about)
    json.dump(k, open(os.path.join(d, "knowledge_%s.json" % slot), "w", encoding="utf-8"), ensure_ascii=False)
    print("%-13s %5d rows -> %s" % (slot, len(rows), os.path.relpath(p, ROOT) if p.startswith(ROOT) else p))
    return p


def steps_of(card):
    st = (card or {}).get("steps") or []
    return "\n".join("%d. %s" % (i + 1, s) for i, s in enumerate(st))


def field(md, name):
    m = re.search(r"\*\*" + name + r":\*\*\s*(.*?)(?=\n- \*\*|\Z)", md, re.S)
    return m.group(1).strip() if m else ""


PACK = None
def pack_cards():
    """every card of the knowledge pack, built in memory as the apps get them (once)"""
    global PACK
    if PACK is None:
        import contextlib, io
        sys.path.insert(0, os.path.join(ROOT, "knowledge", "pack"))
        import build_knowledge as bk
        with contextlib.redirect_stdout(io.StringIO()): bk.main(True)
        PACK = list(bk.cards)
    return PACK


def pack_fix_cards():
    """the proven fix cards of the knowledge pack (Termux, Android, local AI)"""
    return [c for c in pack_cards() if c["kind"] == "fix" and c["status"] == "proven" and c["area"] in ("termux", "android", "localai", "meridian")]


def shell(a):
    hold = holdout_ids()
    items = [it for f in sorted(glob.glob(os.path.join(QA, "*.jsonl"))) for it in jl(f)]
    sh = [it for it in items if it.get("id") not in hold and it.get("question") and it.get("answer")
          and (str(it.get("branch", "")).split(" ")[0] in SHELL_BRANCHES or SHELL_WORDS.search(it["question"]))]
    fixer, worker = [], []
    for it in sh:
        card, qs = it.get("card") or {}, [it["question"]] + list(it.get("also_asked") or [])[:2]
        meta = dict(id=it["id"], branch=it.get("branch"), card_id=it.get("card_id") or "", source="verified")
        if it.get("slot") in ("fixer-shell", "worker-shell"): meta["gap"] = True
        steps, check = steps_of(card), (card.get("verify") or "").strip()
        if it.get("slot") == "fixer-shell" or (not it.get("slot") and FAIL.search(it["question"])):   # a gap item names its slot
            ans = it["answer"].strip() + ("\n\nFix:\n" + steps if steps else "") + ("\nCheck: " + check if check else "")
            for q in qs: fixer.append(row(q, ans, "fixer-shell", **meta))
        if steps and (it.get("slot") == "worker-shell" or (not it.get("slot") and it.get("kind") == "howto")):
            ans = steps + ("\nCheck: " + check if check else "") + "\n\n" + it["answer"].strip()
            for q in qs: worker.append(row("Do this with commands and check the result: " + q, ans, "worker-shell", **meta))
    n_items = len(fixer)
    for c in pack_fix_cards():
        steps, ver, why = field(c["body"], "Steps"), field(c["body"], "Verify"), field(c["body"], "Why it works")
        steps = "\n".join(l.strip() for l in steps.split("\n") if l.strip())
        if not steps: continue
        user = "This failed: " + c["problem"] + ((" Symptoms: " + c["symptoms"]) if c.get("symptoms") else "") + "\nWhy, and what fixes it?"
        ans = ("Why: " + why + "\n\n" if why else "") + "Fix:\n" + steps + ("\nCheck: " + ver if ver else "") + "\n(Card " + c["id"] + ")"
        fixer.append(row(user, ans, "fixer-shell", id=c["id"], branch=c["area"], card_id=c["id"], source="pack:proven"))
    for slot, rows in (("fixer-shell", fixer), ("worker-shell", worker)):   # what the apps learned in use stays
        f = newest(TRAIN, slot)
        rows += [r for r in (jl(f) if f else []) if str(r.get("source", "")).startswith("export:") or (r.get("outcome") and passed(r))]
        cap = getattr(a, "target", 1500) or 1500
        if len(rows) > cap:   # at the target: what the apps learned and the gap items written for this slot come first
            rank = lambda r: 0 if str(r.get("source", "")).startswith("export:") or r.get("outcome") else 1 if r.get("gap") else 2
            rows[:] = sorted(rows, key=rank)[:cap]
    print("fixer-shell: %d rows from verified items, %d from proven cards; worker-shell: %d rows (holdout left out: %d items)"
          % (n_items, len(fixer) - n_items, len(worker), len(hold)))
    about = {"from": "verified Q&A items of the shell branches and the knowledge pack's proven fix cards"}
    d = a.out or TRAIN
    write(d, "fixer-shell", fixer, about)
    write(d, "worker-shell", worker, about)


# --------------------------------------------------------------------------------------------- public code data
REPO = "mesolitica/mixtral-magicoder"
FENCE = {"kotlin": r"```\s*(kotlin|kt)\b", "java": r"```\s*java\b", "rust": r"```\s*(rust|rs)\b", "go": r"```\s*(go|golang)\b",
         "python": r"```\s*(python|py)\b", "shell": r"```\s*(bash|sh|shell|zsh)\b", "javascript": r"```\s*(javascript|js|jsx)\b",
         "typescript": r"```\s*(typescript|ts|tsx)\b", "cpp": r"```\s*(cpp|c\+\+|cc|c)\b"}
CODE_SLOTS = {"code-py": ["python"], "code-sh": ["shell"], "code-web": ["javascript", "typescript"], "code-c": ["cpp"],
              "code-jvm": ["kotlin"], "code-rust-go": ["rust", "go"]}


def pair(r):
    """(prompt, answer) from the common instruction formats; None when the row has neither"""
    for p, q in (("prompt", "response"), ("instruction", "output"), ("instruction", "answer"), ("problem", "solution"), ("question", "answer"), ("input", "output"), ("prompt", "completion")):
        if isinstance(r.get(p), str) and isinstance(r.get(q), str) and r[p].strip() and r[q].strip(): return r[p], r[q]
    for key in ("messages", "conversations", "conversation", "chat"):
        m = r.get(key)
        if isinstance(m, str):
            try: m = json.loads(m)
            except ValueError: m = None
        if isinstance(m, list) and len(m) >= 2:
            role = lambda x: str(x.get("role") or x.get("from") or "").lower()
            text = lambda x: str(x.get("content") or x.get("value") or "")
            us = [x for x in m if isinstance(x, dict) and role(x) in ("user", "human")]
            asn = [x for x in m if isinstance(x, dict) and role(x) in ("assistant", "gpt", "bot", "model")]
            if us and asn and text(us[0]).strip() and text(asn[0]).strip(): return text(us[0]), text(asn[0])
    return None


def public_rows(lang, want, seed):
    from huggingface_hub import hf_hub_download
    p = hf_hub_download(REPO, "data/%s-00000-of-00001.jsonl" % lang, repo_type="dataset")
    rows, seen, bad, first = [], set(), 0, None
    for r in jl(p):
        first = first or r
        pr = pair(r)
        if not pr: bad += 1; continue
        q, ans = pr[0].strip(), pr[1].strip()
        if not re.search(FENCE[lang], ans, re.I): continue                      # an answer with code in that language
        if not (40 <= len(q) <= 3000 and 200 <= len(ans) <= 6000): continue     # no empty or huge rows (2048-token window)
        k = re.sub(r"\W+", " ", q.lower())[:160]
        if k in seen: continue
        seen.add(k); rows.append((q, ans))
    if not rows:
        sys.exit("%s: no usable row; the first row's keys are %s - tell Claude so the reader learns this format" % (lang, sorted((first or {}).keys())))
    random.Random(seed).shuffle(rows)
    print("  %s: %d usable rows (%d without a prompt/answer pair), taking %d" % (lang, len(rows), bad, min(want, len(rows))))
    return rows[:want]


def code(a):
    d = a.out or TRAIN
    for slot, langs in CODE_SLOTS.items():
        f = newest(TRAIN, slot)
        mine = jl(f) if f else []
        if len(mine) >= a.target:
            print("%-13s %5d rows already: not touched" % (slot, len(mine))); continue
        for r in mine: r.setdefault("source", "verified")
        need = max(0, a.target - 3 * len(mine))   # Meridian's own rows count three times: a few hundred public rows never drown them
        pub = []
        for k, lang in enumerate(langs):
            n = need // len(langs) + (1 if k < need % len(langs) else 0)
            for q, ans in public_rows(lang, n, a.seed):
                pub.append(row(q, ans, slot, source="public:" + REPO, branch="public " + lang))
        rows = mine * 3 + pub
        random.Random(a.seed).shuffle(rows)
        write(d, slot, rows, {"from": "%d verified rows (x3) + %d public rows (%s) from %s (MIT)" % (len(mine), len(pub), ", ".join(langs), REPO)})


SUBJECT = {"llm": r"\b(llms?|llama|gguf|ggml|quanti[sz]\w*|lora|ollama|transformers?|tokens?|context (window|length)|inference|model (file|weights)|"
                  r"embeddings?|rag|fine-?tun\w*|prompts?|kv cache|vulkan|npu|vram)\b",
           "net": r"\b(https?|dns|tcp|udp|ip address(es)?|ipv[46]|subnet\w*|routers?|wi-?fi|vpn|wireguard|ssh|tls|ssl|certificates?|ports?|"
                  r"prox(y|ies)|firewalls?|nat|dhcp|curl|apis?|rest|websockets?|bandwidth|latency|ping|traceroute|cors|urls?)\b",
           "android": r"\b(android|termux|adb|fastboot|magisk|root(ed)?|kernel|apks?|bootloader|recovery|twrp|roms?|samsung|pixel|xiaomi|"
                      r"oneplus|selinux|shizuku)\b"}


def item_answer(it):
    card, ans = it.get("card") or {}, it["answer"].strip()
    st = steps_of(card)
    if it.get("kind") == "howto" and st:
        ans += "\n\nSteps:\n" + st + ("\nCheck: " + card["verify"] if card.get("verify") else "")
    return ans


def subjects(a):
    hold = holdout_ids()
    items = [it for f in sorted(glob.glob(os.path.join(QA, "*.jsonl"))) for it in jl(f) if it.get("id") not in hold and it.get("question") and it.get("answer")]
    cards = [c for c in pack_cards() if c["kind"] == "fix" and c["status"] in ("proven", "verified")]
    d = a.out or TRAIN
    for slot in ("llm", "net", "android", "cards"):
        f = newest(TRAIN, slot)
        mine = jl(f) if f else []
        if len(mine) >= a.target:
            print("%-13s %5d rows already: not touched" % (slot, len(mine))); continue
        have = set(r["messages"][0]["content"].strip().lower() for r in mine if r.get("messages"))
        add = []
        def put(user, ans, **meta):
            k = user.strip().lower()
            if k in have or len(mine) + len(add) >= a.target: return
            have.add(k); add.append(row(user, ans, slot, **meta))
        if slot == "cards":
            for c in cards:
                if c["status"] != "verified": continue
                q = field(c["body"], "Question")
                st = "\n".join(l.strip() for l in field(c["body"], "Steps").split("\n") if l.strip())
                if not (q and st): continue
                body = "# %s\n%s\nCheck: %s" % (c["title"], st, field(c["body"], "Verify") or "Compare with the source.")
                put("Write a Meridian library card that answers: " + q, body, id=c["id"], branch=field(c["body"], "Branch"), card_id=c["id"], source="verified")
        else:
            rx = re.compile(SUBJECT[slot], re.I)
            for it in items:
                if it.get("slot") and it["slot"] != slot: continue        # a gap item trains the slot it names
                if it.get("slot") != slot and not rx.search(" ".join([it["question"]] + list(it.get("also_asked") or []))): continue
                for q in [it["question"]] + list(it.get("also_asked") or [])[:2]:
                    put(q, item_answer(it), id=it["id"], branch=it.get("branch"), card_id=it.get("card_id") or "", source="verified")
            for c in cards:
                if not rx.search(c["title"] + " " + c["problem"]): continue
                q = field(c["body"], "Question") or c["problem"]
                st = "\n".join(l.strip() for l in field(c["body"], "Steps").split("\n") if l.strip())
                ans = (field(c["body"], "Answer") or "") + ("\n\nSteps:\n" + st if st else "") + ("\nCheck: " + field(c["body"], "Verify") if field(c["body"], "Verify") else "")
                if ans.strip(): put(q, ans.strip(), id=c["id"], branch=c["area"], card_id=c["id"], source="pack:" + c["status"])
        rows = mine + add
        short = "" if len(rows) >= a.target else " (short of %d: Meridian has no more verified knowledge on this yet)" % a.target
        print("%-13s %5d own rows + %d new from verified knowledge = %d%s" % (slot, len(mine), len(add), len(rows), short))
        write(d, slot, rows, {"from": "Meridian's verified Q&A and proven / verified cards only"})


SECRET = re.compile(r"((?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|hf_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|"
                    r"xox[abpr]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(api[_-]?key|token|password|passwd|secret)\s*[:=]\s*['\"]?[A-Za-z0-9_\-]{12,})", re.I)


def passed(r):
    """an exported row that may train: it passed, or the teacher's judged answer; failed or unknown work never"""
    return r.get("outcome") in ("pass", "teacher") or r.get("trust") == "VERIFIED"


def exports(a):
    src = os.path.expanduser(getattr(a, "src", "") or "~/storage/downloads/meridian-train")
    files = sorted(glob.glob(os.path.join(src, "train_*_*.jsonl")))
    if not files: print("no exports in %s (Chat > Instructions > Export training data writes them)" % src); return
    by = {}
    for f in files:
        m = re.match(r"train_([a-z][a-z-]*)_\d+\.jsonl$", os.path.basename(f))
        if not m: continue
        for r in jl(f):
            msgs = r.get("messages")
            if not (isinstance(msgs, list) and len(msgs) >= 2 and str(msgs[-1].get("content", "")).strip()) or not passed(r): continue
            if SECRET.search(json.dumps(msgs, ensure_ascii=False)): skipped = by.setdefault("_secret", []); skipped.append(r); continue   # no key ever goes into git
            by.setdefault(r.get("slot") or r.get("role") or m.group(1), []).append(r)
    if by.get("_secret"): print("left out %d rows that look like they hold a key, token or password" % len(by.pop("_secret")))
    d = a.out or TRAIN
    for slot, rows in sorted(by.items()):
        f = newest(TRAIN, slot)
        mine = jl(f) if f else []
        key = lambda r: (str(r["messages"][-2].get("content", "")).strip().lower()[:400], str(r["messages"][-1].get("content", "")).strip()[:400])
        have = set(key(r) for r in mine if r.get("messages") and len(r["messages"]) >= 2)
        add = []
        for r in rows:
            k = key(r)
            if k in have: continue
            have.add(k)
            add.append({"messages": [m for m in r["messages"] if m.get("role") in ("system", "user", "assistant")], "slot": slot,
                        "id": r.get("id") or "", "source": "export:" + str(r.get("app") or "chat"), "outcome": r.get("outcome") or "pass"})
        if not add: print("%-13s nothing new" % slot); continue
        least = max(1, getattr(a, "min", 1) or 1)
        if len(add) < least: print("%-13s %5d new rows waiting (a new version at %d)" % (slot, len(add), least)); continue
        print("%-13s %5d rows + %d learned while in use" % (slot, len(mine), len(add)))
        write(d, slot, mine + add, {"from": "the slot's rows and %d rows the apps learned in use (Core's verified episodes)" % len(add)})
        if least > 1: print("ready %s %d" % (slot, len(add)))   # tools/learn_daily.sh and Core's notice read this line


def main():
    ap = argparse.ArgumentParser(description="training data for fixer-shell, worker-shell, code-jvm and code-rust-go")
    ap.add_argument("what", choices=["exports", "shell", "code", "subjects", "all"])
    ap.add_argument("--min", type=int, default=1, help="exports: write a slot's new version only when it gains at least this many rows (the rest wait in the exports)")
    ap.add_argument("--from", dest="src", default="", help="exports: the folder with Chat's train_<slot>_<date>.jsonl (default Download/meridian-train)")
    ap.add_argument("--out", default="", help="where to write (default knowledge/qa/train)")
    ap.add_argument("--target", type=int, default=1500, help="rows each code slot is brought to; a slot with that many already is left alone")
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    if a.what == "exports": exports(a)
    if a.what in ("shell", "all"): shell(a)
    if a.what in ("subjects", "all"): subjects(a)
    if a.what in ("code", "all"): code(a)


if __name__ == "__main__":
    main()
