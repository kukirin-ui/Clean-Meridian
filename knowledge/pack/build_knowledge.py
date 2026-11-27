#!/usr/bin/env python3
"""Builds meridian-knowledge.js (the Meridian Family knowledge pack) for Chat, Gaming, Parallel and NullCloud.

Sources (all offline, all in this repository):
  knowledge/sources/app-knowledge.zip   proven = recipes/categories/** ; inbox = recipes/inbox/<letter><digit>*.md
                                                and the claims in recipes/inbox/xda_inbox.md (one card per "## " claim)
  knowledge/sources/icm-bridge.zip      inbox  = icm-bridge/inbox/*.md (APEX drafts, never promoted here)
  knowledge/pack/meridian-cards/*.md            inbox  = Meridian Family and Termux cards (unmeasured until reviewed);
                                                proven = the ones listed in knowledge/pack/proven-by-code.tsv (checked against the source)
  knowledge/pack/reviewed/<id>.md               a card rewritten by tools/card_review.py and accepted by the owner: replaces
                                                that card's text, same id and status (delete the file to go back)
  knowledge/sources/apex-recipes-icm.zip method = apex-recipes/** except 00_core/, app/ and the two index files
  knowledge/qa/verified/*.jsonl                 verified = the verified question-and-answer items (each checked against a verbatim
                                                quote of its source by an independent model): one written from a library card
                                                goes into that card (qa: question, answer, source; asked: what the search reads);
                                                one with no card becomes a card of its own (id qa-<item id>)
  knowledge/pack/knowledge-engine.js            the search / injection / library-view code appended to the data
  knowledge/pack/FAMILY_PREFIX.txt              the Meridian agent layer every model gets ([FULL], [SMALL], [MINI], [TOOLS app]);
                                                prefixSmall = [SMALL] ({APP} and {TOOLS} are filled in by the engine per app)

Status stays distinct: proven = app-knowledge categories/ and the Meridian cards in proven-by-code.tsv; verified = a source-checked
Q&A item's own card (3.0.00). Nothing else is promoted.
Writes: shared/web/knowledge-pack.json (the pack: in Meridian Core only; Core's mirror serves it to every app) and
        shared/web/meridian-knowledge.js (the engine, without the pack, in the apps that search it),
        knowledge/pack/proven-index.{json,tsv} (proven cards only), knowledge/pack/card-index.{json,tsv} (every fix card
        with its status), knowledge/pack/pack-stats.json.
Usage: python3 knowledge/pack/build_knowledge.py [--check]   (--check: build in memory and compare with the files)"""
import hashlib, io, json, os, re, sys, zipfile
from collections import Counter, OrderedDict

VERSION = '2026-11-18'
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(ROOT, 'knowledge', 'sources')


class Zip:
    """read-only view of one source zip, paths relative to its top folder"""
    def __init__(self, name, top):
        self.path = os.path.join(SRC, name)
        self.z = zipfile.ZipFile(self.path)
        self.top = top.rstrip('/') + '/'
        self.sha = hashlib.sha256(open(self.path, 'rb').read()).hexdigest()
        self.names = sorted(n[len(self.top):] for n in self.z.namelist() if n.startswith(self.top) and not n.endswith('/'))

    def read(self, rel):
        return self.z.read(self.top + rel).decode('utf-8')

    def ls(self, folder):
        folder = folder.rstrip('/') + '/'
        return [n for n in self.names if n.startswith(folder) and '/' not in n[len(folder):]]


def agent_layer():
    """FAMILY_PREFIX.txt -> {full, small, mini, tools: {app: text}}; lines starting with # before the first section are notes"""
    t = open(os.path.join(HERE, 'FAMILY_PREFIX.txt'), encoding='utf-8').read()
    out = OrderedDict(full='', small='', mini='', tools=OrderedDict())
    for m in re.finditer(r'^\[([a-z ]+)\]\n(.*?)(?=^\[[a-z ]+\]\n|\Z)', t, re.S | re.M | re.I):
        name, body = m.group(1).strip().lower(), m.group(2).strip()
        if name.startswith('tools '):
            out['tools'][name[6:].strip()] = body
        else:
            out[name] = body
    assert out['full'] and out['small'] and out['mini'], 'FAMILY_PREFIX.txt needs [FULL], [SMALL] and [MINI]'
    assert sorted(out['tools']) == ['chat', 'gaming', 'nullcloud', 'parallel'], sorted(out['tools'])
    assert '\n' not in out['mini'], '[MINI] is one line'
    return out


def field(md, name):
    m = re.search(r'\*\*' + name + r':\*\*\s*(.*?)(?=\n- \*\*|\Z)', md, re.S)
    return m.group(1).strip() if m else ''


def clean(s):
    return re.sub(r'\s+', ' ', re.sub(r'[*`#>]', '', s)).strip()


# helper area of a card: which in-app helper (Meridian, Termux, Local AI, Android, Windows, Methods) it belongs to
CAT_AREA = {'01-local-ai': 'localai', '02-termux-android': 'termux', '03-root-roms-recovery': 'android',
            '04-windows-pc-repair': 'windows', '05-selfhost-networking': 'localai', '06-mobile-everyday': 'android',
            '07-build-ci': 'termux', '08-scripts-automation': 'termux'}
AREA_RX = [('localai', r'llama|gguf|ollama|open ?webui|embedding|model|vulkan|opencl|inference|lora|rag\b'),
           ('windows', r'windows|\bdell\b|bsod|\bpc\b|ahci|bios'),
           ('termux', r'termux|\bshell\b|\bbash\b|\bzsh\b|disk|env(ironment)? snapshot|proot|userland|\bpkg\b|kernel build|ccache'),
           ('android', r'.')]


def area_of(card):
    if card['kind'] == 'method':
        return 'method'
    if card['cat'] in CAT_AREA:
        return CAT_AREA[card['cat']]
    if card['cat'] == 'meridian-app':
        # a card may name its own helper area; older cards go by their id letter
        m = re.search(r'^- \*\*Area:\*\*\s*(\w+)', card['body'], re.M)
        if m and m.group(1) in ('meridian', 'termux', 'localai', 'android', 'windows', 'coding', 'reference'):
            return m.group(1)
        return 'meridian' if card['id'].startswith('m') else 'termux'
    text = (card['title'] + ' ' + card['problem']).lower()
    for a, rx in AREA_RX:
        if re.search(rx, text):
            return a
    return 'android'


cards = []


def icm(c):
    """the card in Core's ICM form (LibCards.java): intent = what is wanted, context = where and how it shows,
    method = the steps, then how to verify. Small models get this when the whole card does not fit."""
    md = c['body']
    ctx = c['symptoms'] or clean((re.search(r'\*\*Symptoms[^:*]*:\*\*\s*(.*?)(?=\n- \*\*|\Z)', md, re.S) or [None, ''])[1])
    steps = field(md, 'Steps')
    lines = [re.sub(r'^\s*(\d+[.)]|[-*])\s*', '', l).strip() for l in steps.split('\n')]
    method = ' ; '.join(clean(l) for l in lines if clean(l))
    ver = clean(field(md, 'Verify'))
    if ver:
        method = (method + ' ; ' if method else '') + 'verify: ' + ver
    return OrderedDict(intent=c['problem'][:300], context=ctx[:300], method=method[:3600])


def fix_card(md, cid, status, cat, src):
    """one fix card from its markdown, or None when it has no title or problem"""
    md = md.strip()
    if not md.startswith('#'):
        return None
    title = md.split('\n', 1)[0].lstrip('# ').strip()
    prob = clean(field(md, 'Problem'))
    if not prob:
        fm = re.search(r'^- \*\*[A-Za-z ]+:\*\*\s*(.+)', md, re.M)
        prob = clean(fm.group(1)) if fm else clean(md.split('\n', 2)[-1][:240])
    if not prob:
        return None
    c = OrderedDict(id=cid, kind='fix', status=status, cat=cat, area='', title=title, problem=prob[:400],
                    symptoms=clean(field(md, 'Symptoms'))[:300], src=src, body=md)
    c['area'] = area_of(c)
    # the Area line is for the builder, not for the reader
    c['body'] = re.sub(r'^- \*\*Area:\*\* *\w+ *\n?', '', c['body'], flags=re.M).rstrip()
    c['icm'] = icm(c)
    return c


def add_fix(md, cid, status, cat, src):
    c = fix_card(md, cid, status, cat, src)
    if c:
        cards.append(c)
    return bool(c)


# 3.0.00: a card rewritten by tools/card_review (and accepted by the owner) lives in knowledge/pack/reviewed/<id>.md and
# replaces that card's text here. The sources stay as they were, the card keeps its id, status and category, and deleting
# the file brings the original back.
REVIEWED = os.path.join(HERE, 'reviewed')


QA = os.path.join(ROOT, 'knowledge', 'qa', 'verified')


def qa_items():
    """the verified Q&A items, in file order (knowledge/qa/verified/*.jsonl)"""
    out = []
    if not os.path.isdir(QA):
        return out
    for f in sorted(os.listdir(QA)):
        if f.endswith('.jsonl'):
            for line in open(os.path.join(QA, f), encoding='utf-8'):
                line = line.strip()
                if line:
                    out.append(json.loads(line))
    return out


def qa_source(it):
    s = it.get('source') or {}
    who = ', '.join(x for x in (s.get('publisher') or s.get('title') or '', str(s.get('year') or '')) if x)
    return (s.get('url') or '') + (' (' + who + ')' if who else '')


def add_verified():
    """3.0.00: every verified answer reaches the apps.
    - An item written from a library card stays with that card: its question, answer and source go into the card's qa list,
      and its question and other phrasings into asked, which the search reads. The card's own text is not changed (so it
      stays within the size a model gets); the app adds the verified answer that fits the question to the card it sends.
    - An item with no library card becomes a verified card of its own (id qa-<item id>).
    Returns the number of new cards."""
    byid = dict((c['id'], c) for c in cards)
    new = 0
    for it in qa_items():
        q, a = clean(it.get('question') or ''), (it.get('answer') or '').strip()
        if not (q and a):
            continue
        lib = it.get('card_id')
        if lib:
            assert lib in byid, 'verified item %s names a card the pack does not have: %s' % (it.get('id'), lib)
            c = byid[lib]
            c.setdefault('qa', []).append(OrderedDict(id=it['id'], q=q, a=a, src=qa_source(it)))
            c['asked'] = (c.get('asked', '') + ' ' + q + ' ' + ' '.join(it.get('also_asked') or [])).strip()
            continue
        cd, src = it.get('card') or {}, it.get('source') or {}
        steps = ''.join('\n  %d. %s' % (k + 1, st) for k, st in enumerate(cd.get('steps') or []))
        md = ('# ' + (cd.get('title') or q) + '\n- **Question:** ' + q
              + ('\n- **Also asked as:** ' + '; '.join(it['also_asked']) if it.get('also_asked') else '')
              + '\n- **Answer:** ' + a
              + ('\n- **Steps:**' + steps if steps else '') + ('\n- **Verify:** ' + cd['verify'] if cd.get('verify') else '')
              + '\n- **How we know:** Verified: the answer was checked against this quote from its source: "' + (src.get('quote') or '').strip() + '"'
              + '\n- **Sources:** ' + (qa_source(it) or 'UNFILLED')
              + ('\n- **As of:** ' + it['as_of'] + (' (time-sensitive)' if it.get('time_sensitive') else '') if it.get('as_of') else '')
              + '\n- **Branch:** ' + (it.get('branch') or ''))
        branch = (it.get('branch') or '').split(' ')[0]
        c = fix_card(md, 'qa-' + it['id'], 'verified', 'qa-' + branch, 'knowledge/qa/verified')
        assert c, it.get('id')
        text = (c['title'] + ' ' + c['problem']).lower()
        c['area'] = next((ar for ar, rx in AREA_RX[:3] if re.search(rx, text)), 'coding' if branch.startswith('5.') else 'reference')
        assert c['id'] not in byid, 'two cards with the id ' + c['id']
        cards.append(c); byid[c['id']] = c; new += 1
    return new


def proven_by_code():
    """knowledge/pack/proven-by-code.tsv: id, commit, what it was checked against (one card per line, # comments)"""
    p = os.path.join(HERE, 'proven-by-code.tsv')
    if not os.path.isfile(p):
        return {}
    rows = [l.split('\t') for l in open(p, encoding='utf-8').read().splitlines() if l.strip() and not l.startswith('#')]
    assert all(len(r) == 3 for r in rows), 'proven-by-code.tsv: id, commit and source on every line'
    return {r[0]: r[1] for r in rows}


def apply_reviewed():
    if not os.path.isdir(REVIEWED):
        return []
    done = []
    for i, c in enumerate(cards):
        p = os.path.join(REVIEWED, c['id'] + '.md')
        if not os.path.isfile(p):
            continue
        md = open(p, encoding='utf-8').read().strip()
        if c['kind'] == 'fix':
            n = fix_card(md, c['id'], c['status'], c['cat'], c['src'])
            assert n, 'reviewed card without a title or problem: ' + p
            n['area'] = c['area']   # the helper area belongs to the card, not to its text (the Area line is not in the body)
        else:
            pm = re.search(r'## Purpose\s*\n+(.+)', md)
            n = OrderedDict(c, title=re.sub(r'^#\s*(Recipe:\s*)?', '', md.split('\n', 1)[0]).strip(),
                            problem=clean(pm.group(1))[:400] if pm else c['problem'], body=md)
        cards[i] = n
        done.append(c['id'])
    known = set(c['id'] for c in cards)
    extra = [f for f in os.listdir(REVIEWED) if f.endswith('.md') and f[:-3] not in known]
    assert not extra, 'reviewed cards for ids the pack does not have: ' + ', '.join(extra)
    return done


def main(check):
    ak = Zip('app-knowledge.zip', 'app-knowledge')
    apex = Zip('apex-recipes-icm.zip', 'apex-recipes')
    br = Zip('icm-bridge.zip', 'icm-bridge')
    expect = Counter()

    # 1. proven: app-knowledge/recipes/categories/<cat>/*.md (CONTEXT.md is routing, not a card)
    for rel in ak.names:
        m = re.match(r'recipes/categories/([^/]+)/([^/]+)\.md$', rel)
        if m and m.group(2) != 'CONTEXT':
            expect['proven'] += 1
            assert add_fix(ak.read(rel), m.group(2), 'proven', m.group(1), 'app-knowledge/' + rel), rel
    # 2. inbox: app-knowledge/recipes/inbox one-card files; batch notes (g_inbox, x_batch, xda_import) are logs, not cards
    for rel in ak.ls('recipes/inbox'):
        f = os.path.basename(rel)
        if re.match(r'^[a-z]\d', f) and f.endswith('.md'):
            expect['inbox'] += 1
            assert add_fix(ak.read(rel), f[:-3], 'inbox', 'inbox', 'app-knowledge/' + rel), rel
        elif re.match(r'^\d{8}_[\w-]+\.md$', f):
            #    a dated note in Q/A form (Q:, A:, Sources:, Used:) becomes one inbox card in the template's form
            note = ak.read(rel)
            qa = dict((k.lower(), v.strip()) for k, v in re.findall(r'^(Q|A|Sources|Used):\s*(.+)$', note, re.M))
            if not (qa.get('q') and qa.get('a')):
                continue
            md = ('# ' + note.split('\n', 1)[0].lstrip('# ').strip() + '\n- **Problem:** ' + qa['q'] + '\n- **Steps:**\n  1. ' + qa['a']
                  + '\n- **Verify:** UNFILLED (not confirmed yet)\n- **Sources:** ' + qa.get('sources', 'UNFILLED') + '\n- **Used:** ' + qa.get('used', 'UNFILLED'))
            expect['inbox'] += 1
            assert add_fix(md, f[:-3].split('_', 1)[1], 'inbox', 'inbox', 'app-knowledge/' + rel), rel
    #    xda_inbox.md keeps unreviewed claims as "## title" sections with "- Claim:" lines: one inbox card per claim
    xi = ak.read('recipes/inbox/xda_inbox.md')
    for sec in re.split(r'\n(?=## )', xi)[1:]:
        head, _, rest = sec.partition('\n')
        title = head.lstrip('# ').strip()
        claim = re.search(r'^- Claim:\s*(.+)', rest, re.M)
        why = re.search(r"^- Why it's in the inbox:\s*(.+)", rest, re.M)
        used = re.search(r'^- Used:\s*(.+)', rest, re.M)
        if not claim:
            continue
        slug = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')[:48]
        md = ('# ' + title + '\n- **Problem:** ' + claim.group(1).strip() + '\n- **Steps:**\n  1. ' + claim.group(1).strip()
              + '\n- **Verify:** UNFILLED (' + (why.group(1).strip() if why else 'not confirmed yet') + ')'
              + '\n- **Sources:** app-knowledge recipes/inbox/xda_inbox.md\n- **Used:** ' + (used.group(1).strip() if used else 'UNFILLED'))
        expect['inbox'] += 1
        assert add_fix(md, 'xda-' + slug, 'inbox', 'inbox', 'app-knowledge/recipes/inbox/xda_inbox.md'), title
    # 3. inbox: icm-bridge drafts (APEX-derived, stay unreviewed)
    for rel in br.ls('inbox'):
        if rel.endswith('.md'):
            expect['inbox'] += 1
            assert add_fix(br.read(rel), os.path.basename(rel)[:-3], 'inbox', 'apex-bridge', 'icm-bridge/' + rel), rel
    # 4. inbox: Meridian Family and Termux cards. 3.0.00: a Meridian card checked claim by claim against the app source
    #    (listed in proven-by-code.tsv with the commit it was checked at) is proven (same category and helper area).
    mc = os.path.join(HERE, 'meridian-cards')
    pbc = proven_by_code()
    for f in sorted(os.listdir(mc)):
        if f.endswith('.md'):
            st = 'proven' if f[:-3] in pbc else 'inbox'
            expect[st] += 1
            assert add_fix(open(os.path.join(mc, f), encoding='utf-8').read(), f[:-3], st, 'meridian-app',
                           'knowledge/pack/meridian-cards/' + f), f
    assert not set(pbc) - set(f[:-3] for f in os.listdir(mc)), 'proven-by-code.tsv names cards that do not exist'
    # 5. method: APEX method recipes
    router = {}
    for line in apex.read('app/ROUTER.tsv').splitlines():
        if '\t' in line and not line.startswith('#'):
            k, v = line.split('\t', 1)
            router[v.strip()] = k.strip()
    for rel in apex.names:
        if not rel.endswith('.md') or '/' not in rel or rel.startswith('00_core/') or rel.startswith('app/'):
            continue
        md = apex.read(rel)
        m = re.search(r'^# ID:\s*(\S+)', md, re.M) or re.search(r'## Recipe ID\s*\n+\s*(\S+)', md)
        rid = (m.group(1) if m else router.get(rel)) or rel[:-3].replace('/', '.')
        title = re.sub(r'^#\s*(Recipe:\s*)?', '', md.split('\n', 1)[0]).strip()
        pm = re.search(r'## Purpose\s*\n+(.+)', md)
        expect['method'] += 1
        cards.append(OrderedDict(id=rid, kind='method', status='method', cat=rel.split('/')[0], area='method', title=title,
                                 problem=clean(pm.group(1))[:400] if pm else '', symptoms='', src='apex-recipes/' + rel,
                                 body=md.strip()))

    reviewed = apply_reviewed()
    expect['verified'] += add_verified()
    ids = [c['id'] for c in cards]
    dup = [i for i, n in Counter(ids).items() if n > 1]
    assert not dup, dup
    got = Counter(c['status'] for c in cards)
    assert got == expect, (got, expect)
    missing = [c['id'] for c in cards if c['kind'] == 'fix' and not (field(c['body'], 'Steps') and field(c['body'], 'Verify'))]

    ag = agent_layer()
    data = OrderedDict(version=VERSION, prefixSmall=ag['small'], agent=ag,
                       prefixApex=apex.read('app/SYSTEM_PREFIX.txt').strip(),
                       sources=OrderedDict(appKnowledge=ak.sha[:16], apexRecipes=apex.sha[:16], icmBridge=br.sha[:16]),
                       cards=cards)
    engine = open(os.path.join(HERE, 'knowledge-engine.js'), encoding='utf-8').read()
    # 3.0.00: the pack lives in Core only (knowledge-pack.json, in Core's APK). Core's Mind puts it in the mirror's "pack" section
    # and every app's engine reads it from there; no app carries a copy, so the mirror is the one source.
    pack = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
    js = ('/* Meridian Family knowledge engine ' + VERSION + ': the search and the model context over the knowledge pack (' + str(len(cards)) + ' cards: '
          + ', '.join('%d %s' % (got[k], k) for k in ('proven', 'verified', 'inbox', 'method'))
          + '). The pack itself is in Meridian Core only (knowledge-pack.json); this engine reads it from Core\'s mirror. Built by knowledge/pack/build_knowledge.py. Do not edit. */\n'
          + engine)

    fixes = [c for c in cards if c['kind'] == 'fix']
    def row(c): return OrderedDict(id=c['id'], status=c['status'], category=c['cat'], area=c['area'], title=c['title'], problem=c['problem'], source=c['src'])
    proven = [row(c) for c in fixes if c['status'] == 'proven']
    allfix = [row(c) for c in fixes]
    def tsv(rows): return 'id\tstatus\tcategory\tarea\tproblem\tsource\n' + ''.join('\t'.join(r[k].replace('\t', ' ') for k in ('id', 'status', 'category', 'area', 'problem', 'source')) + '\n' for r in rows)
    stats = OrderedDict(version=VERSION, total=len(cards), status=OrderedDict((k, got[k]) for k in ('proven', 'verified', 'inbox', 'method')), reviewed=len(reviewed),
                        area=OrderedDict(sorted(Counter(c['area'] for c in cards).items())),
                        inboxBySource=OrderedDict(sorted(Counter(c['cat'] for c in cards if c['status'] == 'inbox').items())),
                        cardsWithoutStepsOrVerify=missing, agentChars=OrderedDict((k, len(ag[k])) for k in ('full', 'small', 'mini')), bytes=len(pack.encode('utf-8')),
                        sha256=hashlib.sha256((pack + js).encode('utf-8')).hexdigest(), sources=data['sources'])
    outs = {os.path.join(ROOT, 'shared', 'web', 'meridian-knowledge.js'): js,    # the engine, in every app that searches the pack
            os.path.join(ROOT, 'shared', 'web', 'knowledge-pack.json'): pack}   # the pack, in Core only (shared/web/shared.json)
    outs[os.path.join(HERE, 'proven-index.json')] = json.dumps(proven, ensure_ascii=False, indent=1) + '\n'
    outs[os.path.join(HERE, 'proven-index.tsv')] = tsv(proven)
    outs[os.path.join(HERE, 'card-index.json')] = json.dumps(allfix, ensure_ascii=False, indent=1) + '\n'
    outs[os.path.join(HERE, 'card-index.tsv')] = tsv(allfix)
    outs[os.path.join(HERE, 'pack-stats.json')] = json.dumps(stats, ensure_ascii=False, indent=1) + '\n'
    stale = []
    for p, t in outs.items():
        old = open(p, encoding='utf-8').read() if os.path.exists(p) else None
        if old != t:
            stale.append(os.path.relpath(p, ROOT))
            if not check:
                open(p, 'w', encoding='utf-8').write(t)
    print(json.dumps(OrderedDict(total=len(cards), status=stats['status'], bytes=stats['bytes'], sha256=stats['sha256'][:16],
                                 stale=stale if check else [], written=[] if check else stale)))
    return 1 if (check and stale) else 0


if __name__ == '__main__':
    sys.exit(main('--check' in sys.argv[1:]))
