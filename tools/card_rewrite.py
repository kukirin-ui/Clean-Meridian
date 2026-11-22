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
        "Measured command", "Note", "Area", "Status", "Device", "Version", "Date", "Written by",
        # v2: the parts of reference cards the new format has no field for, and the card's own sources with their titles and
        # years: copied as they are (the first run lost them in 67 cards, and 58 more over years and example numbers)
        "Example", "Common mistakes", "Check yourself", "Stop when", "Sources", "Source"}   # record lines: copied as they are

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
  caution for the user, at most 2. Name only commands the card itself has; never add a command of your own here.
  Nothing about the card's sources or layout. Empty list when nothing.

Kept as they are, so leave them out of your fields: the card's Sources, Example, Common mistakes, Check yourself and Stop when
lines, and its record lines (Used, Fixed by, Proof, Tested, Kind, Branch, As of...). They are copied under your fields unchanged.
When the card has its own Sources line, give sources as an empty list.

Hard rules: every command, flag, path, package, version, number and URL of the card's other lines must appear in your
fields, written exactly the same. Add none that the card does not have. Do not merge two commands into one or split one
into two."""

R_SYSTEM = """You review a rewrite of one knowledge card. You get the OLD card and the NEW card. Judge the new one against the
old one only.
Report only real content: a fact, step, command, flag, number, condition, warning or source. Never list a heading, a field
name or the layout itself.
The NEW card always has a layout the old one lacks: Question, Also asked as, Answer, Problem, Symptoms, numbered Steps,
Verify, Why it works, How we know, Sources, Open. Those headings, the question and its other phrasings, an Answer that sums up
the old card's own fix, steps that were prose and are now numbered, "Not recorded in the card", and an Open line that warns about a gap or a
contradiction in the old card are expected: never
list them as added and never count them against clarity. The lines after Sources (Kind, Status, Source check...) and any
## sections, and the Example, Common mistakes, Check yourself, Stop when and Sources lines, are copied unchanged from the old card.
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
          ["- **How we know:** " + (L(d.get("how_we_know")) or cr.NOT_RECORDED)] + \
          ([] if re.search(r"^- \*\*Sources?:\*\*", keep, re.M) else ["- **Sources:** " + ("; ".join(src) or "UNFILLED")]) + \
          (["- **Open:** " + " ".join(L(x) for x in d["doubts"][:2])] if [x for x in (d.get("doubts") or []) if L(x)] else [])
    return "\n".join(out + ([keep] if keep else []) + (["", sec] if sec else [])).rstrip()

def checks(c, d):
    if not d: return ["no draft"]
    bad = []
    _, content, _, _ = split(c["body"])
    new = render(c, d)
    written = "\n".join([cr.clean_line(d.get(k)) for k in ("question", "answer", "problem", "symptoms", "verify", "why", "how_we_know")]
                        + list(d.get("also_asked") or []) + list(d.get("steps") or []) + list(d.get("sources") or [])
                        + list(d.get("doubts") or [])[:2])   # v2: the Open line too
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
    room = max(cr.CARD_CHARS, cr.compact_len("fix", c["body"]) + 600)   # v2: a card already longer may stay about as long
    if cr.compact_len("fix", new) > room: bad.append("over %d characters for a model" % room)
    return bad

# --------------------------------------------------------------------------------------------- v2: what the reviewer really found
# MiniCPM lists the new layout as "added" whatever its prompt says (232 refusals in the first run: "added: Question; Also
# asked as; How we know"). An item counts only when it names content that is really new (added) or really gone (dropped):
# its commands, URLs, paths and numbers are checked like the code checks do, and its words must mostly be missing.
FIELD_NAMES = ["question", "also asked as", "answer", "problem", "symptoms", "steps", "verify", "why it works", "how we know",
               "sources", "source", "open", "explanation", "example", "common mistakes", "check yourself", "stop when",
               "diagnose", "method", "intent", "context", "not recorded in the card", "unfilled", "why"]
LAYOUT_WORDS = set("""line lines heading headings section sections numbered field fields label labels layout new old card cards
added moved restructured implied by the now includes include included absent present its content and summarizing summary summarises
split from into as a an of only old's line's step steps list title titles format formatted reformatted renamed replaced with
expected header headers part parts section's none no is are was were there not same this that which it to in on for at
post posts url urls link links reply replies thread trailing period comma dot whole entire also asked how we know why works
1 2 3 4 5 6 7 8 9 10 1-4 1-5 1-6 5-6 heading's card's fix fixes recorded two three four several all both every""".split()) | set(" ".join(FIELD_NAMES).split())

def _strip_field(s):
    low = s.lower()
    for f in sorted(FIELD_NAMES, key=len, reverse=True):
        if low.startswith(f):
            rest = s[len(f):].lstrip(" ")
            rest = re.sub(r"^(line|heading|section)\b", "", rest, flags=re.I).lstrip(" ")
            if rest[:1] in (":", "-", "\u2013", "\u2014", "(") or not rest:
                return rest.lstrip(":-\u2013\u2014 ")
    return s

def real_items(items, against):
    """the reviewer's added (against = the old card) or dropped (against = the new card) items that are real"""
    out, hay = [], cr.norm(against)
    def real(piece):
        if re.match(r"(?i)open\b", piece): return False                       # an Open caution is allowed; code checks its commands
        body = _strip_field(piece)
        if body.lower().strip(" .") in FIELD_NAMES: return False           # "How we know: Not recorded in the card"
        toks = cr.tokens(body)
        if toks: return any(t not in hay for t in toks)
        words = [w.strip(".'-") for w in re.findall(r"[a-z0-9][a-z0-9'.-]*", body.lower())]
        words = [w for w in words if len(w) > 2 and w not in LAYOUT_WORDS]
        if not words: return False                                          # a field name or the layout itself
        return sum(1 for w in words if w in hay) < 0.6 * len(words)
    for raw in items or []:
        s = cr.clean_line(raw)
        # "Common mistakes; Check yourself" is two items; a piece with a command keeps its own semicolons
        pieces = [s] if "`" in s else [x.strip() for x in s.split(";") if x.strip()]
        if s and any(real(x) for x in pieces): out.append(s)
    return out
