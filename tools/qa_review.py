#!/usr/bin/env python3
"""tools/qa_review.py: send Q&A items to the reviewer for a researched check, and take its verdicts back.

  python3 tools/qa_review.py pack ~/storage/downloads/qa_5.6_01.jsonl
      writes review_qa_5.6_01_part01.txt, part02 ... (10 items each, the instruction on top) to Download.
      Paste each part into the reviewer and save each reply as a text file in Download (any name).
  python3 tools/qa_review.py merge ~/storage/downloads/qa_5.6_01.jsonl ~/storage/downloads/review_reply*.txt
      reads the reviewer's JSON verdicts (check packs) and writes, next to the input:
        qa_5.6_01.verified.jsonl   items the reviewer marked ok, and the reviewer's fixed versions (after the same field checks)
        qa_5.6_01.rejected.jsonl   rejected items, fixes that fail the checks, and items the reviewer did not answer, with why
  python3 tools/qa_review.py collect ~/storage/downloads/reply.txt ~/storage/downloads/qa_cards_part01.jsonl
      takes the items the reviewer wrote (writing packs from qa_packs.py) out of its reply, with the field checks
  python3 tools/qa_review.py verify ~/storage/downloads/qa_cards_part01.jsonl
      opens every source.url and looks for the quote word for word (needs internet; card sources are passed through):
      writes <file>.quotes_ok.jsonl and <file>.quotes_bad.jsonl
      Items with a card_fix (the reviewer's correction of a library card) are checked in the same run: the wrong text must be
      on the card and the quote must be on the page. Fixes that pass are added to meridian-qa/card_fixes.jsonl,
      the rest to meridian-qa/card_fixes_rejected.jsonl, with why. Send card_fixes.jsonl to Claude to apply.
  python3 tools/qa_review.py apply ~/storage/downloads/meridian-qa/card_fixes.jsonl
      puts the fixes into the card files (reviewed/ and meridian-cards/); then rebuild, test, commit, pin (see pins.py)
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PROMPT = os.path.join(HERE, "qa_review_prompt.md")
FIELDS = ["id", "branch", "kind", "question", "also_asked", "answer", "answer_type", "key_facts", "wrong_answers",
          "number", "source", "card", "difficulty", "time_sensitive", "as_of"]

def out_dir():
    """one folder for everything, not loose files in Download"""
    d = os.path.expanduser("~/storage/downloads")
    d = os.path.join(d, "meridian-qa") if os.path.isdir(d) else os.path.join(os.getcwd(), "meridian-qa")
    os.makedirs(d, exist_ok=True)
    return d

def load(path):
    rows = []
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if line:
            try: rows.append(json.loads(line))
            except ValueError: pass
    return rows

def check(it):
    """the shape qa_spec_v1.md asks for; the reviewer checks the facts, this checks that a fixed item is still usable"""
    bad = [k for k in FIELDS if k not in it]
    if bad: return ["missing fields: " + ", ".join(bad)]
    why = []
    src = it.get("source") or {}
    url = str(src.get("url", ""))
    if not (url.startswith("https://") or (url.startswith("card:") and it.get("card_id"))): why.append("source.url is not https (or card:<id> for a card item)")
    q = str(src.get("quote", "")).split()
    if not q or len(q) > 25: why.append("quote must be 1 to 25 words")
    kf = it.get("key_facts")
    lo = 1 if it.get("answer_type") == "exact" else 2   # an exact answer is one fact
    if not isinstance(kf, list) or not lo <= len(kf) <= 5: why.append(f"{lo} to 5 key facts")
    if it.get("answer_type") == "number" and not isinstance(it.get("number"), dict): why.append("number missing")
    c = it.get("card") or {}
    if not c.get("title") or not c.get("steps") or not c.get("verify"): why.append("card needs title, steps and verify")
    if len(json.dumps(c, ensure_ascii=False)) >= 800: why.append("card over 800 characters")
    return why

def pack(path, size=10):
    items, stem = load(path), os.path.basename(path).rsplit(".", 1)[0]
    head = open(PROMPT, encoding="utf-8").read().rstrip() + "\n"
    n = 0
    for i in range(0, len(items), size):
        n += 1
        p = os.path.join(out_dir(), "review_%s_part%02d.txt" % (stem, n))
        with open(p, "w", encoding="utf-8") as f:
            f.write(head + "\n".join(json.dumps(x, ensure_ascii=False) for x in items[i:i + size]) + "\n")
        print("wrote", p)
    print("%d items in %d parts. Paste each part into the reviewer, save each reply as a .txt in Download." % (len(items), n))

def verdicts(text):
    """every JSON object with an id and a verdict in the reviewer's reply (code fences and prose around them are ignored)"""
    out = {}
    for line in text.splitlines():
        line = line.strip().rstrip(",")
        if not line.startswith("{"): continue
        try: v = json.loads(line)
        except ValueError: continue
        if isinstance(v, dict) and v.get("id") and v.get("verdict"): out[v["id"]] = v
    if not out:   # a reply that put the objects in a JSON array or across several lines
        for m in re.finditer(r"```(?:json)?\s*([\s\S]*?)```", text):
            try: data = json.loads(m.group(1))
            except ValueError: continue
            for v in data if isinstance(data, list) else [data]:
                if isinstance(v, dict) and v.get("id") and v.get("verdict"): out[v["id"]] = v
    return out

def merge(path, replies):
    items, stem = load(path), os.path.basename(path).rsplit(".", 1)[0]
    vs = {}
    for r in replies: vs.update(verdicts(open(os.path.expanduser(r), encoding="utf-8").read()))
    ok, rej = [], []
    for it in items:
        v = vs.get(it["id"])
        if not v: rej.append(dict(it, _why=["The reviewer gave no verdict"])); continue
        verdict = str(v.get("verdict")).lower()
        if verdict == "ok": ok.append(it)
        elif verdict == "fix" and isinstance(v.get("fixed"), dict):
            fx = dict(v["fixed"], id=it["id"], branch=it["branch"])
            why = check(fx)
            if why: rej.append(dict(it, _why=["The reviewer's fix fails checks: " + "; ".join(why)] + (v.get("problems") or [])))
            else: ok.append(fx)
        else: rej.append(dict(it, _why=["Reviewer: " + verdict] + (v.get("problems") or [])))
    base = os.path.join(os.path.dirname(os.path.abspath(path)), stem)
    with open(base + ".verified.jsonl", "w", encoding="utf-8") as f:
        for it in ok: f.write(json.dumps(it, ensure_ascii=False) + "\n")
    with open(base + ".rejected.jsonl", "w", encoding="utf-8") as f:
        for it in rej: f.write(json.dumps(it, ensure_ascii=False) + "\n")
    print("verified %d, rejected %d, of %d -> %s.verified.jsonl" % (len(ok), len(rej), len(items), base))
    for it in rej: print("  %s: %s" % (it["id"], "; ".join(it["_why"])[:200]))

def items_in(text):
    """every Q&A item (a JSON object with an id and a question) in a reply"""
    out = []
    for line in text.splitlines():
        line = line.strip().rstrip(",")
        if line.startswith("{"):
            try: v = json.loads(line)
            except ValueError: continue
            if isinstance(v, dict) and v.get("id") and v.get("question"): out.append(v)
    if not out:
        for m in re.finditer(r"```(?:json)?\s*([\s\S]*?)```", text):
            try: data = json.loads(m.group(1))
            except ValueError: continue
            out += [v for v in (data if isinstance(data, list) else [data]) if isinstance(v, dict) and v.get("question")]
    return out

def collect(reply, dest):
    """The reviewer's written items -> JSONL, with the field checks; items that fail them are listed, not written"""
    its = items_in(open(os.path.expanduser(reply), encoding="utf-8").read())
    good, seen = [], set()
    for it in its:
        why = check(it)
        if it["id"] in seen: why.append("duplicate id")
        seen.add(it["id"])
        if why: print("  %s: %s" % (it["id"], "; ".join(why)))
        else: good.append(it)
    with open(os.path.expanduser(dest), "w", encoding="utf-8") as f:
        for it in good: f.write(json.dumps(it, ensure_ascii=False) + "\n")
    print("%d items found, %d written to %s" % (len(its), len(good), dest))

def page_text(url):
    import html, urllib.request
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Linux; Android 14) qa-check"})
    with urllib.request.urlopen(req, timeout=20) as r:
        raw = r.read().decode("utf-8", errors="replace")
    raw = re.sub(r"<(script|style)[\s\S]*?</\1>", " ", raw, flags=re.I)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", raw))).lower()

def squash(s): return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()

CARDS = os.path.join(os.path.dirname(HERE), "knowledge", "pack")

def card_files(cid):
    """the card text the apps use (reviewed/), then the original (meridian-cards/)"""
    out = []
    for d in ("reviewed", "meridian-cards"):
        p = os.path.join(CARDS, d, cid + ".md")
        if os.path.isfile(p): out.append(p)
    return out

def norm(s): return re.sub(r"\s+", " ", s).strip()

def check_fix(it, quote_on_page):
    """why a card_fix cannot be used (empty list = usable)"""
    fx, why = it.get("card_fix"), []
    if not isinstance(fx, dict): return ["card_fix is not an object"]
    old, new = str(fx.get("old", "")), str(fx.get("new", ""))
    url, quote = str(fx.get("url", "")), str(fx.get("quote", ""))
    if not it.get("card_id"): why.append("no card_id")
    if len(old.split()) < 3: why.append("old must be at least 3 words copied from the card")
    if not new.strip() or norm(new) == norm(old): why.append("new is empty or the same as old")
    if not url.startswith("https://"): why.append("url is not https")
    if not quote.split() or len(quote.split()) > 25: why.append("quote must be 1 to 25 words")
    files = card_files(it.get("card_id", ""))
    if not files: why.append("card file not found")
    elif not any(norm(old) in norm(open(f, encoding="utf-8").read()) for f in files): why.append("old text is not on the card")
    if not why and not quote_on_page(url, quote): why.append("quote not on the page")
    return why

def save_fixes(rows, name):
    p = os.path.join(out_dir(), name)
    have = {(r.get("card_id"), norm(r["card_fix"].get("old", ""))) for r in load(p)} if os.path.isfile(p) else set()
    n = 0
    with open(p, "a", encoding="utf-8") as f:
        for r in rows:
            k = (r.get("card_id"), norm(r["card_fix"].get("old", "")))
            if k in have: continue
            have.add(k); n += 1
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    return p, n

def apply(path):
    """put each fix into the card files that hold the old text; whitespace in the old text may differ from the file"""
    done = miss = 0
    for r in load(os.path.expanduser(path)):
        fx, hit = r["card_fix"], False
        pat = r"\s+".join(re.escape(w) for w in fx["old"].split())
        for f in card_files(r["card_id"]):
            t = open(f, encoding="utf-8").read()
            t2, k = re.subn(pat, lambda m: fx["new"], t, count=1)
            if k:
                open(f, "w", encoding="utf-8").write(t2); hit = True
        if hit: done += 1
        else: miss += 1; print("  not applied (old text gone): %s: %s" % (r["card_id"], fx["old"][:80]))
    print("applied %d, not applied %d" % (done, miss))

def verify(path):
    """the check a second model would do on the quotes: open every source.url and look for the quote word for word"""
    items, cache = load(path), {}
    good, bad = [], []
    for it in items:
        src = it.get("source") or {}
        url, quote = str(src.get("url", "")), str(src.get("quote", ""))
        if url.startswith("card:"):
            good.append(dict(it, _quote="card source")); continue
        if url not in cache:
            try: cache[url] = page_text(url)
            except Exception as e: cache[url] = "ERROR " + type(e).__name__ + ": " + str(e)[:80]
        page = cache[url]
        if page.startswith("ERROR "): bad.append((it, "page did not open (%s)" % page[6:]))
        elif squash(quote) and squash(quote) in squash(page): good.append(dict(it, _quote="found on the page"))
        else: bad.append((it, "quote not on the page"))
    base = path.rsplit(".", 1)[0]
    with open(base + ".quotes_ok.jsonl", "w", encoding="utf-8") as f:
        for it in good: f.write(json.dumps(it, ensure_ascii=False) + "\n")
    with open(base + ".quotes_bad.jsonl", "w", encoding="utf-8") as f:
        for it, why in bad: f.write(json.dumps(dict(it, _why=why), ensure_ascii=False) + "\n")
    def on_page(url, quote):
        if url not in cache:
            try: cache[url] = page_text(url)
            except Exception as e: cache[url] = "ERROR " + type(e).__name__ + ": " + str(e)[:80]
        return not cache[url].startswith("ERROR ") and bool(squash(quote)) and squash(quote) in squash(cache[url])
    fixes, nofix = [], []
    for it in items:
        if "card_fix" not in it: continue
        why = check_fix(it, on_page)
        row = {"card_id": it.get("card_id"), "item": it.get("id"), "doubt": it.get("doubt", ""), "card_fix": it.get("card_fix")}
        (nofix.append(dict(row, _why=why)) if why else fixes.append(row))
    print("%d items: quote found %d, card source %d, failed %d -> %s.quotes_ok.jsonl" % (
        len(items), sum(1 for g in good if g["_quote"] == "found on the page"), sum(1 for g in good if g["_quote"] == "card source"), len(bad), base))
    for it, why in bad: print("  %s: %s  %s" % (it["id"], why, (it.get("source") or {}).get("url", "")))
    if fixes or nofix:
        p, n = save_fixes(fixes, "card_fixes.jsonl")
        q, m = save_fixes(nofix, "card_fixes_rejected.jsonl")
        print("card fixes: %d passed (%d new) -> %s; %d rejected -> %s" % (len(fixes), n, p, len(nofix), q))
        for r in nofix: print("  %s: %s" % (r["item"], "; ".join(r["_why"])))

if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "pack": pack(os.path.expanduser(sys.argv[2]))
    elif len(sys.argv) >= 4 and sys.argv[1] == "merge": merge(os.path.expanduser(sys.argv[2]), sys.argv[3:])
    elif len(sys.argv) >= 4 and sys.argv[1] == "collect": collect(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 3 and sys.argv[1] == "verify": verify(os.path.expanduser(sys.argv[2]))
    elif len(sys.argv) >= 3 and sys.argv[1] == "apply": apply(sys.argv[2])
    else: sys.exit(__doc__)
