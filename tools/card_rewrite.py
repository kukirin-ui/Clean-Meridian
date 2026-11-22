#!/usr/bin/env python3
"""card_rewrite.py - how a fix or reference card is rewritten (tools/card_fix.py runs it):

  # A1. <the card's title, unchanged>
  - **Question:** the question the card answers, as a user types it
  - **Also asked as:** other ways people ask it
  - **Answer:** the direct answer in 1-3 sentences
  - **Problem:** / - **Symptoms:**
  - **Steps:** numbered, one action each, commands in backticks
  - **Verify:** how the user checks it worked
  - **Why it works:**
  - **How we know:** how this answer was reached (tests, proof, who fixed it), or "Not recorded in the card."
  - **Sources:** every URL and document the card cites, or UNFILLED
  - **Open:** a gap or contradiction the card's own text cannot settle (only when there is one)
  <the card's record lines, unchanged: Used, Fixed by, Proof, Tested, Kind, Branch, As of, Source check, and ## sections>

The prompts for the writer and the reviewer, and the checks in code: every command, flag, path, version, number and URL
of the old card must be in the new one, and anything in the new one must come from the old one.
"""
import os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import card_review as cr  # noqa: E402  (tokens, sizes, clean_line)

KEEP = {"Kind", "Branch", "As of", "Source check", "Used", "Fixed by", "Proof", "Tested", "Proposed category", "Measured",
        "Measured command", "Note", "Area", "Status", "Device", "Version", "Date", "Written by"}   # record lines: copied as they are

W_SCHEMA = {"type": "object", "additionalProperties": False,
            "required": ["question", "also_asked", "answer", "problem", "symptoms", "steps", "verify", "why", "how_we_know", "sources", "doubts"],
            "properties": {"question": {"type": "string"}, "also_asked": {"type": "array", "items": {"type": "string"}},
                           "answer": {"type": "string"}, "problem": {"type": "string"}, "symptoms": {"type": "string"},
                           "steps": {"type": "array", "items": {"type": "string"}}, "verify": {"type": "string"}, "why": {"type": "string"},
                           "how_we_know": {"type": "string"}, "sources": {"type": "array", "items": {"type": "string"}},
                           "doubts": {"type": "array", "items": {"type": "string"}}}}

W_SYSTEM = """You rewrite one card of the Meridian knowledge library (Android, Termux, local AI, phones, PCs) into one clear
format. The card below is the only truth you have: you cannot browse and must not use anything you know from elsewhere.

Fields, in English:
- question: the one question this card answers, as a real user would type it, naming the device, tool or error.
- also_asked: up to 3 other ways people ask it (other words, a pasted error line, a short form).
- answer: 1-3 sentences that answer the question directly: what is wrong and what fixes it, naming the key command or
  setting. Never "see the steps" or "it depends".
- problem: what goes wrong, from the card. symptoms: what the user sees (errors, behaviour), or "" if the card has none.
- steps: every step of the card in order, one action each, each command in backticks exactly as in the card. A card with
  Diagnose, Method, Fix or Explanation parts: those become steps too. Nothing is left out.
- verify: how the user checks it worked, from the card ("" only if the card has none).
- why: why it works, only what the card says or plainly implies.
- how_we_know: how this answer was reached, only from what the card records (Tested, Proof, Fixed by, Used, measured
  numbers, sources). If it records none of that: Not recorded in the card.
- sources: every URL and named document the card cites, exactly. None: an empty list.
- doubts: where the card contradicts itself, is cut off or leaves out a caution the user needs. When the card's own text
  settles it (its measured numbers show which value is fastest, its own steps show which flag does what), write the
  fields the way the card's evidence says and leave it out of doubts. What the card cannot settle goes here, as a short
  caution for the user ("The card does not say which user this needs; check `pm list users` first."), at most 2.
  Nothing about the card's sources or layout. Empty list when nothing.

Hard rules: every command, flag, path, package, version, number and URL of the card must appear in your fields, written
exactly the same. Add none that the card does not have. Do not merge two commands into one or split one into two."""

R_SYSTEM = """You review a rewrite of one knowledge card. You get the OLD card and the NEW card. Judge the new one against the
old one only.
The NEW card always has a layout the old one lacks: Question, Also asked as, Answer, Problem, Symptoms, numbered Steps,
Verify, Why it works, How we know, Sources, Open. Those headings, the question and its other phrasings, an Answer that sums up
the old card's own fix, steps that were prose and are now numbered, "Not recorded in the card", and an Open line that warns about a gap or a
contradiction in the old card are expected: never
list them as added and never count them against clarity. The lines after Sources (Kind, Status, Source check...) and any
## sections are copied unchanged from the old card.
- dropped: every fact, step, command, flag, number, condition or warning of the old card that the new one lost. [] if none.
- added: every fact, command, flag, number, claim or source in the new card that the old one does not contain. [] if none.
- same_meaning: the new card tells the user to do the same things, in the same order, with the same conditions.
- clearer: the new card is at least as clear and as usable as the old one.
- answer_specific: the Answer names what is wrong and the fix; a vague answer ("check settings", "see steps") is not.
- score: 5 = nothing dropped or added, same meaning, clearer, specific answer. 4 = the same with a small wording problem.
  3 = vaguer or less usable than the old card. 2 = something dropped or changed. 1 = something invented or wrong.
A shorter or vaguer card is worse, not safer."""
R_SCHEMA = {"type": "object", "additionalProperties": False,
            "required": ["dropped", "added", "same_meaning", "clearer", "answer_specific", "score", "reason"],
            "properties": {"dropped": {"type": "array", "items": {"type": "string"}}, "added": {"type": "array", "items": {"type": "string"}},
                           "same_meaning": {"type": "boolean"}, "clearer": {"type": "boolean"}, "answer_specific": {"type": "boolean"},
                           "score": {"type": "integer", "minimum": 1, "maximum": 5}, "reason": {"type": "string"}}}

# --------------------------------------------------------------------------------------------- the old card's parts
def split(body):
    """(title line, content text the model must carry, record lines kept as they are, ## sections kept as they are)"""
    head, _, rest = body.partition("\n")
    sec = ""
    m = re.search(r"^## ", rest, re.M)
    if m: rest, sec = rest[:m.start()], rest[m.start():]
    content, keep, cur = [], [], None
    for line in rest.split("\n"):
        f = re.match(r"^- \*\*([A-Za-z ]+?):\*\*", line)
        if f: cur = "keep" if f.group(1).strip() in KEEP else "content"
        (keep if cur == "keep" else content).append(line)
    return head, "\n".join(content).strip(), "\n".join(l for l in keep if l.strip()), sec.strip()

def question(d):
    """the model sometimes ends a real question with a full stop or nothing: that is not worth refusing the card"""
    q = cr.clean_line(d.get("question")).rstrip(" .")
    return q + "?" if q and not q.endswith("?") else q

def render(c, d):
    head, _, keep, sec = split(c["body"])
    L = cr.clean_line
    steps = [L(s) for s in (d.get("steps") or []) if L(s)]
    also = [L(x) for x in (d.get("also_asked") or []) if L(x)][:3]
    src = [L(x) for x in (d.get("sources") or []) if L(x)]
    out = [head, "- **Question:** " + question(d)] + (["- **Also asked as:** " + "; ".join(also)] if also else []) + \
          ["- **Answer:** " + L(d.get("answer")), "- **Problem:** " + L(d.get("problem"))] + \
          (["- **Symptoms:** " + L(d.get("symptoms"))] if L(d.get("symptoms")) else []) + \
          ["- **Steps:**"] + ["  %d. %s" % (i + 1, re.sub(r"^\d+[.)]\s*", "", s)) for i, s in enumerate(steps)] + \
          (["- **Verify:** " + L(d.get("verify"))] if L(d.get("verify")) else []) + \
          (["- **Why it works:** " + L(d.get("why"))] if L(d.get("why")) else []) + \
          ["- **How we know:** " + (L(d.get("how_we_know")) or cr.NOT_RECORDED), "- **Sources:** " + ("; ".join(src) or "UNFILLED")] + \
          (["- **Open:** " + " ".join(L(x) for x in d["doubts"][:2])] if [x for x in (d.get("doubts") or []) if L(x)] else [])
    return "\n".join(out + ([keep] if keep else []) + (["", sec] if sec else [])).rstrip()

def checks(c, d):
    if not d: return ["no draft"]
    bad = []
    _, content, _, _ = split(c["body"])
    new = render(c, d)
    written = "\n".join([cr.clean_line(d.get(k)) for k in ("question", "answer", "problem", "symptoms", "verify", "why", "how_we_know")]
                        + list(d.get("also_asked") or []) + list(d.get("steps") or []) + list(d.get("sources") or []))
    nb = cr.norm(new)
    lost = sorted(t for t in cr.tokens(content) if t not in nb)
    if lost: bad.append("dropped from the card: " + ", ".join(lost[:8]))
    old = cr.norm(c["body"])
    added = sorted(t for t in cr.tokens(written) if t not in old)
    if added: bad.append("not in the card: " + ", ".join(added[:8]))
    q, ans = question(d), cr.clean_line(d.get("answer"))
    if len(q) < 15: bad.append("question is not a real question")
    if len(ans) < 40 or re.search(r"(?i)\bno card\b|not covered|see the steps|refer to the card|it depends", ans): bad.append("answer avoids the question")
    if not [s for s in (d.get("steps") or []) if cr.clean_line(s)]: bad.append("no steps")
    # the search finds a card by its problem and symptoms: the new ones must keep the old words (the trial lost cards without this)
    stop = set("only there shows show with that this when from have does after into your then will what which still about been being were they them than some more most also just like over such very even into onto".split())
    words = lambda t: set(w for w in re.findall(r"[a-z0-9][a-z0-9_.-]{3,}", (t or "").lower()) if w not in stop)
    m = re.search(r"^- \*\*Problem:\*\*\s*(.+)", c["body"], re.M)
    was = words((m.group(1) if m else "") + " " + c["title"])
    now = words(" ".join(cr.clean_line(d.get(k)) for k in ("question", "answer", "problem", "symptoms")) + " " + " ".join(d.get("also_asked") or []))
    if was and len(was & now) < 0.6 * len(was): bad.append("the problem lost its search words: " + ", ".join(sorted(was - now)[:8]))
    if re.search(r"[　-鿿가-힯Ѐ-ӿ]", written): bad.append("not English (CJK or Cyrillic)")
    if re.search(r"[čćšđžČĆŠĐŽ]", written) and not re.search(r"[čćšđžČĆŠĐŽ]", c["body"]): bad.append("not English (Croatian letters)")
    if cr.compact_len("fix", new) > cr.CARD_CHARS: bad.append("over %d characters for a model" % cr.CARD_CHARS)
    return bad
