#!/usr/bin/env python3
"""tools/qa_packs.py: the writing packs for the reviewer, up to about 3000 verified Q&A items (knowledge/qa/qa_spec_v2.md).

  python3 tools/qa_packs.py cards      part A: 3 items for every fix card of the library (487 cards, about 1460 items),
                                       6 cards (18 items) per pack -> Download/meridian-qa/qa_cards_partNN.txt
  python3 tools/qa_packs.py branches   part B: every branch of the tree raised to 28 cards (about 1530 items),
                                       up to 20 items per pack -> Download/meridian-qa/qa_branch_<b>_partNN.txt
  python3 tools/qa_packs.py plan       how many items each branch gets, nothing written

Each pack starts with the instruction and the whole spec, so it can be pasted alone. Save the reviewer's reply as a .txt and
turn it into JSONL with:  python3 tools/qa_review.py collect reply.txt qa_cards_part01.jsonl
"""
import contextlib, io, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "knowledge", "pack"))
SPEC = os.path.join(ROOT, "knowledge", "qa", "qa_spec_v2.md")
FLOOR = 28          # part B lifts every branch to this many cards
PER_CARD = 3
CARDS_PER_PACK = 6     # 18 items: what one chat reply holds without being cut off
ITEMS_PER_PACK = 20

TREE = [l.strip() for l in """1.1 Logic and mathematics|1.2 Philosophy and epistemology|1.3 Scientific methods|1.4 Information and systems theory
2.1 Mathematics|2.2 Physics|2.3 Chemistry|2.4 Astronomy and space science|2.5 Earth, climate, ocean, and environmental sciences|2.6 Materials science and nanoscience
3.1 Biology and life sciences|3.2 Medicine, clinical and biomedical sciences|3.3 Public health, epidemiology, and health systems|3.4 Nursing, allied health, nutrition, and rehabilitation|3.5 Mental health and behavioural sciences|3.6 Agriculture, food, veterinary, and animal sciences
4.1 Mechanical, aerospace, and automotive|4.2 Electrical, electronic, and power|4.3 Civil, structural, and construction|4.4 Chemical, process, industrial, and manufacturing|4.5 Architecture, building, and urban systems|4.6 Robotics, control, and automation|4.7 Energy, sustainability, and resource systems
5.1 Computer and information sciences|5.2 Statistics, probability, and data science|5.3 Full-stack application engineering|5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration|5.5 Windows configuration and administration|5.6 Termux and Android Linux|5.7 Computer networking|5.8 Telecommunications|5.9 Cybersecurity (defense-first, authorized offense)|5.10 Hardware diagnostics and repair
6.1 Psychology and cognitive science|6.2 Sociology, anthropology, and social work|6.3 Economics, finance, and accounting|6.4 Political science, public administration, and international relations|6.5 Education and learning sciences|6.6 Geography, demography, and urban studies|6.7 Communication, media, and information studies
7.1 Philosophy and ethics|7.2 History and archaeology|7.3 Religion, theology, and comparative traditions|7.4 Languages and linguistics|7.5 Literature and textual studies
8.1 Visual arts and design|8.2 Music and sound|8.3 Film, theatre, dance, and performance|8.4 Games, interaction, and immersive media|8.5 Crafts, culinary arts, and making
9.1 Business, management, and professional practice|9.2 Value creation and delivery|9.3 Risk, ethics, and financial governance
10.1 Law, rights, governance, and civic knowledge|10.2 Privacy, human rights, and responsible technology|10.3 Safety, security, defence, and resilience
11.1 Vocational, operational, and everyday practical knowledge|11.2 Transport, logistics, and maritime systems|11.3 Information, knowledge organization, and research infrastructure
12.1 Emerging and frontier fields|12.2 Cross-disciplinary systems and interfaces
13.1 Research and evidence|13.2 Learning and mastery|13.3 Creation and execution|13.4 Verification and quality|13.5 Safety and responsibility|13.6 Value creation and delivery""".replace("\n", "|").split("|")]
NUM = {b.split(" ", 1)[0]: b for b in TREE}

def cards():
    """every card of the pack as the apps see it (reviewed texts applied)"""
    import build_knowledge as bk
    with contextlib.redirect_stdout(io.StringIO()):
        bk.main(True)
    return [c for c in bk.cards if c["kind"] == "fix"]

def branch_of(c):
    m = re.search(r"^- \*\*Branch:\*\*\s*(\d+\.\d+)", c["body"], re.M)
    return m.group(1) if m and m.group(1) in NUM else ""

def out_dir():
    """one folder for everything, not loose files in Download"""
    d = os.path.expanduser("~/storage/downloads")
    d = os.path.join(d, "meridian-qa") if os.path.isdir(d) else os.path.join(os.getcwd(), "meridian-qa")
    os.makedirs(d, exist_ok=True)
    return d

def spec(): return open(SPEC, encoding="utf-8").read().strip()

def write(name, text):
    p = os.path.join(out_dir(), name)
    with open(p, "w", encoding="utf-8") as f: f.write(text.rstrip() + "\n")
    return p

def plan(cs):
    have = {b: 0 for b in NUM}
    for c in cs:
        b = branch_of(c)
        if b: have[b] += 1
    return {b: max(0, FLOOR - have[b]) for b in NUM}, have

def pack_cards(cs):
    cs = sorted(cs, key=lambda c: (branch_of(c), c["id"]))
    head = ("Write question-and-answer items from the library cards below, following the spec that comes after this "
            "instruction (section 8 is the one for cards). For every card write exactly %d items. Use the ids given with "
            "each card. Output only JSON Lines, one item per line, inside one ```json code block, nothing else.\n\n" % PER_CARD)
    n = 0
    for i in range(0, len(cs), CARDS_PER_PACK):
        n += 1
        part = cs[i:i + CARDS_PER_PACK]
        body = []
        for c in part:
            ids = ", ".join("c-%s-%d" % (c["id"], k) for k in range(1, PER_CARD + 1))
            body.append("=== CARD %s (ids: %s) ===\n%s" % (c["id"], ids, c["body"].strip()))
        write("qa_cards_part%02d.txt" % n, head + spec() + "\n\n# THE CARDS\n\n" + "\n\n".join(body))
    print("%d cards -> %d packs (qa_cards_part01..%02d.txt), %d items to write" % (len(cs), n, n, len(cs) * PER_CARD))

def pack_branches(cs):
    need, have = plan(cs)
    titles = {}
    for c in cs:
        b = branch_of(c)
        if b: titles.setdefault(b, []).append(re.sub(r"^#\s*", "", c["body"].split("\n", 1)[0]).strip())
    files, total = 0, 0
    for b in NUM:
        k = need[b]
        if not k: continue
        start = 1001
        for p, off in enumerate(range(0, k, ITEMS_PER_PACK), 1):
            cnt = min(ITEMS_PER_PACK, k - off)
            ids = "%s-%04d to %s-%04d" % (b, start + off, b, start + off + cnt - 1)
            head = ("Write %d new question-and-answer items for branch %s, following the spec below. Use the ids %s. "
                    "Spread them over the branch's main topics, and do not repeat what these existing cards already cover:\n%s\n"
                    "Output only JSON Lines, one item per line, inside one ```json code block, nothing else.\n\n"
                    % (cnt, NUM[b], ids, "\n".join("- " + t for t in titles.get(b, [])) or "- (none yet)"))
            write("qa_branch_%s_part%02d.txt" % (b, p), head + spec())
            files += 1; total += cnt
    print("%d packs (qa_branch_*.txt), %d items to write" % (files, total))

def show_plan(cs):
    need, have = plan(cs)
    for b in NUM: print("%-5s has %3d, writes %3d  %s" % (b, have[b], need[b], NUM[b][len(b) + 1:]))
    print("part A %d items (%d cards x %d), part B %d items, total %d" % (len(cs) * PER_CARD, len(cs), PER_CARD, sum(need.values()),
                                                                     len(cs) * PER_CARD + sum(need.values())))

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd not in ("cards", "branches", "plan"): sys.exit(__doc__)
    cs = cards()
    {"cards": pack_cards, "branches": pack_branches, "plan": show_plan}[cmd](cs)
