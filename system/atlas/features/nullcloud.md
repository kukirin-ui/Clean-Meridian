# Features of Nullcloud (generated; do not edit)

Written by system/os/inventory-to-manifests/src/features.py from the app's web code. A name found in a file is
a lead, not proof of use. Which system a file belongs to is set by hand in the script.

## Systems

- Models and endpoints: meridian-adapters.js (shared)
- Knowledge and memory: meridian-cards.js (shared), meridian-knowledge.js (shared), meridian-learn.js (shared), meridian-library.js (shared), meridian-mem.js (shared), meridian-mind.js (shared)
- Assistant (Aurora) and voice: meridian-aurora.js (shared), meridian-router.js (shared), meridian-voice-studio.js (shared), meridian-voice.js (shared)
- Health, care and maintenance: core-telemetry.js (shared), meridian-doctor.js (shared), meridian-pulse.js (shared)
- Links to Core and jobs: meridian-jobs.js (shared), meridian-links.js (shared), meridian-schema-runtime.js (shared)
- Security and identity: meridian-secrets.js (shared)
- NullCloud Studio: nullcloud-studio.js
- App shell and look: meridian-deck.js (shared), meridian-icons.js (shared), meridian-lang.js (shared), meridian-theme.js (shared), mfx-sound.js (shared)
- The app's page (index.html): index.html

## Native side (Android)

### apps/nullcloud/android/AndroidManifest.xml

- activity: com.meridian.nullcloud.MainActivity
- provider: com.meridian.nullcloud.FamilyPrefs
- provider: com.meridian.nullcloud.FamilyAsk
- activity: com.meridian.port.PickActivity
- service: com.meridian.nullcloud.NcRadar
- service: com.meridian.port.Lease
- permissions (7): INTERNET, RECEIVE_BOOT_COMPLETED, REQUEST_INSTALL_PACKAGES, com.meridian.permission.CORE, com.meridian.permission.FAMILY_PREFS, com.meridian.permission.FAMILY_RUN, com.termux.permission.RUN_COMMAND

### Smali classes (23; the original app's code)

FamilyAsk, FamilyPrefs, MainActivity, NcBridge, NcFamily, NcPdf, NcPrompts, a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p

### apps/nullcloud/added-java/FamilyAsk.java (139 lines)

```text
FamilyAsk: Family API v16: content://com.meridian.nullcloud.ask, call("ask" | "health").
Same contract as before (status, answer, error), but no Python server any more: the page is read
on the phone and the answer comes from Chat's shared model, or from NullCloud's own model.
```

- Methods (1): call

### apps/nullcloud/added-java/NcBridge.java (491 lines)

```text
NcBridge: NullCloud v16 bridge, exposed to the page as window.NC. Everything runs on this phone.
```

- Methods (24): NcBridge, brain, clip, device, dlCancel, dlStatus, download, fetch, getPref, health, installed, llm, onPerm, onReceive, onResult, openApp, pdfFromUri, pickModel, pickPdf, saveText, setPref, stop, termux, termuxJob

### apps/nullcloud/added-java/NcFamily.java (75 lines)

```text
NcFamily: Meridian family link. When Meridian Chat is installed and shares its "brain", NullCloud loads no
model of its own: every job goes to the one model Chat runs for all five apps.
```


### apps/nullcloud/added-java/NcPdf.java (82 lines)

```text
NcPdf: PDF text on the phone, with Android's own PDF reader (text needs Android 15 or newer).
```


### apps/nullcloud/added-java/NcPrompts.java (27 lines)

```text
NcPrompts: Task prompts for the family API. The app page keeps the same list in index.html.
```


### apps/nullcloud/build-java/com/meridian/nullcloud/NcNet.java (171 lines)

```text
NcNet: Small HTTP helpers. Pages are fetched by the phone itself; no proxy, no cloud.
```

- Links (2): http://127.0.0.1, http://localhost

### apps/nullcloud/build-java/com/meridian/nullcloud/NcRadar.java (195 lines)

```text
NcRadar: 3.0.00: the Morning Radar. Once a day, early in the morning, NullCloud reads a short list of public feeds (RSS and Atom)
about what the suite is built on (llama.cpp, Termux, Android, on-device models) and puts each new item into Meridian
Core's shared data (namespace radar.item), where every app reads it (meridian-pulse.js ranks it against the One Knowledge
Tree). No model, no account, no cookie: one plain GET per feed.

Each source is on its own: one that fails or times out does not stop the others, and the run's report (radar.meta / last)
says which ones failed and why. The internet switch is obeyed (com.meridian.port.Net): with this app's switch or the
family's master switch off, nothing is fetched and the report says so. Items older than 21 days are removed.

When: Android does not let a periodic job choose its hour, so the job wakes every 6 hours (with a network) and runs on
the first wake after 05:00 of a day it has not run yet: the morning, once a day. The job is persisted (it comes back after
a reboot). NullCloud schedules it when it opens (MeridianStudio.radar("schedule")); "now" runs it at once.
```

- Links (8): https://android-developers.googleblog.com/feeds/posts/default, https://github.com/ggml-org/llama.cpp/releases.atom, https://github.com/ggml-org/whisper.cpp/releases.atom, https://github.com/termux/termux-app/releases.atom, https://github.com/termux/termux-packages/releases.atom, https://news.ycombinator.com/rss, https://rss.arxiv.org/rss/cs.CL, https://www.phoronix.com/rss.php
- Methods (1): onStartJob

### apps/nullcloud/build-java/com/meridian/nullcloud/NcStudio.java (332 lines)

```text
NcStudio: 3.0.00: window.MeridianStudio, NullCloud's Studio (Write, Learn, Scrape). Attached after Port.attach in MainActivity.

  get(id, url, headersJson)  GET a public http(s) page with optional headers (a search provider's key). The body is decoded
                             as it streams and written to this app's cache in parts of PART characters, so a page of any
                             size passes: no byte cap. The only stop is real capacity: free storage below RESERVE (the
                             same floor Core's Survival Mode uses). Answer: window.ncStudioGot(id, {status, url, type,
                             parts, chars, ms, error?}).
  part(id, k)                part k of a fetched body ("" past the end).
  cancel(id)                 stop a fetch in flight: its connection is closed, so the request ends on the wire too.
  drop(id)                   delete one fetched body.
  cache()                    {files, bytes, free} for the Storage & Cache Manager.
  clear()                    delete every fetched body.
  browse(url)                the web, unchanged, in a pane over the app (Google's results page as Google shows it). Its
                             bar has "Add to research": window.ncStudioAdd({url, title}) for the page on screen.

Only public addresses: this phone, the local network and link-local addresses are refused, on every redirect too.
```

- Methods (11): attach, browse, cache, cancel, clear, drop, get, onDismiss, onKey, part, radar

## Models and endpoints

### shared/web/meridian-adapters.js, shared (103 lines)

```text
MERIDIAN_ADAPTERS  meridian-adapters.js (3.0.00, shared): LoRA adapters on Chat's model server, for the other apps.
   Chat loads a base model with every adapter of that base (files <base>.<slot>.lora.gguf, --lora-init-without-apply, all
   at scale 0). Any app that sends a request to that server can name the adapter for its job:
     MeridianAdapters.lora(baseUrl, slot, get) -> Promise<[{id, scale}] | null>   null = the plain base (no adapter)
       baseUrl  the server's OpenAI base, e.g. http://127.0.0.1:8080/v1
       slot     one of MeridianAdapters.SLOTS
       get(url) -> Promise<{ ok, text }>   the app's own GET through Core (an empty body is a GET in Core's http job)
   The server's own list (GET /lora-adapters) gives the ids, so they are right whatever Chat loaded; it is asked once a
   minute per server. A failed read uses the last list that server gave (kept across page loads); null only when the
   server never listed any adapter.
```

- Exports (1): MeridianAdapters
- Typed ports (1): evr.adapter
- TCP ports (1): 8080
- Links (1): http://127.0.0.1:8080/v1
- Functions (13): codeSlot, forBase, keep, last, list, lora, note, origin, outcome, portFor, slotOf, table, topicSlot
- Settings (5): SLOTS = {; BASE = "Qwen3.5-4B"; CODE = { py: "code-py", python: "code-py", sh: "code-sh", bash: "code-sh", shell: "code-sh", zsh:; LAST = "meridian-adapters-last"; ROLES = (function () {

## Knowledge and memory

### shared/web/meridian-cards.js, shared (299 lines)

```text
MERIDIAN_CARDS  meridian-cards.js 3.0.00: the owner's edits of the knowledge pack, live in every app that has the pack.

   The built-in pack (meridian-knowledge.js) is read-only. The owner changes a card from the Deck's tree, and the change counts
   at once, in this app and in every other one, with no new pack build:
     correct(id, text, link)       what is wrong / what is right, with an optional source link
     addQA(id, q, a, link)         one more question and answer for the card (the tree's "3 questions, 3 answers")
     move(id, branch)              the card belongs on another branch of the One Knowledge Tree
     hide(id) / unhide(id)         the card stops being offered; undone at any time
     tested(id)                    "I tested it, it works": the card is PROVEN (the owner's own test)
     add(branch, title, answer, link)  a new card on a branch
   Each edit is an ICM card in the shared learned library (MeridianLearn: Intent = the card's question, Context = the card and
   its branch, Method = the owner's words, Sources = the link) with a fingerprint per card and edit, so the same edit twice is
   one card, and Core syncs it to every app (namespace learned.c). Nothing is deleted: a correction keeps the old answer as
   "Was", and hide is undone by unhide.
   apply() rewrites the loaded cards in memory from those edits (from the original each time, so it can be run again) and
   tells the knowledge engine to build its index again: the next search, the next answer and the Deck see the change.

   Trust, by itself, from what really happened on this phone; a link alone never makes a card PROVEN:
     PROVEN    the owner's tested(), or a Sandbox-proven fix that used the card (MeridianLibrary.put sends Core one outcome per
               card it used under the app's own name; the Mind's arms "<app>:card-proven:<id>" carry them)
     VERIFIED  checkSource(id): the correction's link is opened (MeridianPhone.webGet, through the internet switch) and a passage
               that says what the owner wrote is found there; the passage is kept as the quote
     SOURCE    a correction with a link not checked yet (or the page did not say it: the reason is kept)
     OWNER     a correction with no link

   window.MeridianCards: find(q, n), card(id), cards(), branches(), edits(id), correct, addQA, move, hide, unhide, tested, add,
   apply(), trustOf(id), on(fn)
```

- Exports (1): MeridianCards
- Uses (7): MeridianJobs, MeridianKnowledge, MeridianLearn, MeridianLibrary, MeridianMind, MeridianOffline, MeridianRouter
- Functions (39): K, L, add, addQA, all, apply, branchOf, branches, card, check, checkSource, clean, correct, cwords, edits, field, find, hash, hide, judge, keep, line, move, now, okLink, on, pageText, passage, provenRuns, question, quoteOf, refuse, restore, save, setField, start, tested, trustOf, unhide
- Settings (3): ORIG = {}, HIDDEN = {}, subs = [], lastSig = ""; MAX_TEXT = 4000, MAX_LINE = 600; STOPW = /^(the|and|for|with|that|this|from|what|when|then|than|into|your|have|will|must|should|unt

### shared/web/meridian-knowledge.js, shared (644 lines)

```text
Meridian Family knowledge engine 2026-11-18: the search and the model context over the knowledge pack (3559 cards: 99 proven, 2927 verified, 394 inbox, 139 method). The pack itself is in Meridian Core only (knowledge-pack.json); this engine reads it from Core's mirror. Built by knowledge/pack/build_knowledge.py. Do not edit.
```

- Exports (2): MERIDIAN_KNOWLEDGE_DATA, MeridianKnowledge
- Uses (2): MeridianData, MeridianLearn
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Functions (51): add, agent, boost, browse, card, chip, close, commands, compact, decodeVectors, encodeVectors, endList, ensure, esc, famOf, fill, fold, forModel, forModelAsync, fromCore, groups, helperOf, icmText, idRef, inl, isTask, label, learnedCards, list, look, mdHtml, openCard, paintChips, paintHome, paintList, prefixFor, qaFor, reindex, route, scriptApp, search, setRemoteVectorSearch, setVectors, sizeFor, splitQuery, stats, stem, toks, turn, vectorSearch, words
- Settings (12): STOP = {}; PHRASES = [; HAS_EN = {}; TRUST = { proven: 1.25, verified: 1.15, inbox: 1.0, method: 0.8 }; APPS = {; HELPERS = [; APP = scriptApp(); CARD_CHARS = 3600; FAMILY = [; VECTOR_INDEX = null, VECTOR_REMOTE = null; CSS = "#mkb{position:fixed; CMD0 = /^(pkg|apt|apt-get|dpkg|pip|pip3|python3?|npm|node|git|curl|wget|ls|cat|head|grep|echo|mkd

### shared/web/meridian-learn.js, shared (552 lines)

```text
Meridian Family: what the models learned by themselves, kept in ICM layout (Jake Van Clief's Interpretable Context Methodology).
   Each card: Intent, Context, Method, sources, date, evidence grade. Tier "learned" sits between proven and method.
   Kept in the app (m-learned; Chat, Gaming, Parallel and NullCloud share it through Meridian Core) and, when Termux is linked, written as
   ~/meridian-library/learned/<category>/<slug>.md with one line per card in ~/meridian-library/learned/INDEX.md.
   Before saving, a close card is searched first: if one exists it is improved instead of adding a duplicate.
   2026-11-12: fromReply() reads a model's answer in any of the four model apps: a LEARN_CARD block becomes a learned card (ICM
   policy, fail closed: never proven, no secrets / personal data / prices, no copy of a card it was given, a source counts only
   when it was really in the conversation), and OPEN_APP: <app> (or "open Parallel" / "otvori Gaming") becomes a one-tap Open
   button for that Meridian app. Nothing opens without a tap.
   2026-11-12 (honesty pass): a block needs Title, Intent and Method and must be finished (END_CARD or Category); the template
   placeholders are refused; a source is evidence only for the exact URL the app used; "don't open X" gives no button; learned
   cards go to a model marked unreviewed with their evidence grade. The model can still ignore LEARN_CARD or OPEN_APP: then
   nothing is saved and no button appears (a save or a button only comes from a block or line really in the reply).
```

- Exports (1): MeridianLearn
- Uses (3): MeridianData, MeridianKnowledge, MeridianSecrets
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Home paths (3): $HOME/meridian-library/learned, ~/meridian-library/learned/, ~/meridian-library/learned/INDEX.md
- Functions (69): D, absorb, accepts, all, all_, app, bag, body, bury, byFp, canon, category, check, chipsHtml, clean, cnt, commit, coreMode, cover, duplicates, esc, fail, fam, fileOf, forModel, fpOf, fromReply, hash, index, indexMd, joinCounts, joinSameFp, keepBoth, keySentences, legacyCards, local, merge, newer, note, now, openApp, parse, personal, pick, q, qWords, qaCard, question, remove, restore, same, save, saveSyncState, scrub, search, slug, sourcesOf, strip, sync, syncState, textFp, toMd, touch, union, words, words4, working, writeLocal, writeOut
- Settings (14): KEY = "m-learned", MAX = 3000, SYNC_KEY = "m-learned-sync", NS = "learned.c", TOMB_DAYS = 120; STOP = /^(the|and|for|with|that|this|from|what|how|why|when|where|which|your|you|are|was|can|does; APPS = { gaming: function (c) { return c.category === "gaming" || c.from === "gaming" || c.from =; QSTOP = /^(the|a|an|and|or|but|of|to|in|on|at|for|with|by|from|as|is|are|was|were|be|been|it|its|t; FAMILY = [; KEY_RX = /^\s*[-*>]*\s*[*_]*(title|naslov|intent|namjera|context|kontekst|method|metoda|steps|korac; KEYS = { title: "title", naslov: "title", intent: "intent", namjera: "intent", context: "context"; START = /^[ \t>*_`#-]*LEARN_CARD\b[*_`: \t]*$/i, END = /^[ \t>*_`#-]*END_CARD\b[*_` \t]*$/i, FENCE; OPEN_RX = /^[ \t>*_`-]*OPEN_APP[*_`]*\s*:\s*[*_`]*\s*(?:meridian\s+)?([a-z.]+)[*_`]*\s*$/i; SAY_RX = /\b(?:open|otvori|go to|switch to|continue in|nastavi u|idi u|prebaci se u)\s+(?:the\s+)?(; NEG_RX = /(?:\b(?:don'?t|do not|never|no need to|not|nemoj|ne|nemojte)\s+(?:\w+\s+)?)$/i; SECRET_RX = [; CATS = { termux: 1, "local-ai": 1, android: 1, meridian: 1, gaming: 1, reading: 1, windows: 1, ge; TEMPLATE_RX = /^(short title|what it is for|the steps, one per line|phone, app, versions, when it applie

### shared/web/meridian-library.js, shared (175 lines)

```text
meridian-library.js: window.MeridianLibrary, the family's fix library (Chat, Parallel, NullCloud).
   The cards live in Meridian Core (FamilyDataProvider "lib.*" -> LibStore, SQLite with full-text search). This file is the
   app's side only: it reaches Core through the same native bridge every app already has (window.MeridianData, one method
   lib(op, json)), and Core decides everything else: what a valid card is, duplicates (same lang + error signature + fixed text
   -> merged, count + 1), size limits.
     put(card)                 -> Promise<{ ok, id, merged, retired? }>   (+ queued: true when Core was not reachable)
     search(q, { lang, limit, kind }) -> Promise<card[]>   kind: "fix" (the default) or "lesson".
     get(id)                   -> Promise<card | null>
     stats()                   -> Promise<{ total, byLang, bySource }>
     queued(), flush()         the offline queue (cards waiting for Core)
   card = { id, kind: "fix", tier: "proven", lang, error: { signature, text }, wrong, fixed, file, line, lines,
            test: { cmd, hash }, tools: { name: version }, source: "generator"|"diagnose"|"code"|"user", app, at }
   2.6.31, lesson = { kind: "lesson", tier: "failed", lang, error, wrong, tried, file, line, outcome, by, view, source }: a change
   a model tried that the Sandbox refused. Core accepts or refuses it (a lesson never stands against a proven fix) and
   serves it back with search(q, { kind: "lesson" }), so no step tries the same change again.
   Standalone: without Core (not installed, not running, or older than the library) a card waits in localStorage and is sent
   the next time Core answers; search and stats then look at the waiting cards, so the app still finds what it just learned.
   One-time move: Parallel's Diagnose kept its verified repairs as learned cards (meridian-learn.js, tier "verified"); the first
   time Core answers, those go into the library too (once per phone, the mark is kept in Core). The learned cards stay where they
   are: memory, Merge review and Diagnose's own hints still use them.
```

- Exports (1): MeridianLibrary
- Uses (5): MeridianCards, MeridianData, MeridianLearn, MeridianMind, MeridianRouter
- Functions (16): bridge, core, credit, flush, fromLearned, get, migrate, put, queue, saveQueue, search, searchQueue, shape, soon, stats, words
- Settings (1): MIG_NS = "library", MIG_KEY = "migrated-learned"

### shared/web/meridian-mem.js, shared (103 lines)

```text
meridian-mem.js (3.0.16): what a page does when the phone runs short of memory, before Android has to end it.

   From the owner's Meridian Core Runtime v3.2.2 (meridian-mem.js). The state comes from Core's Memory Governor
   (MemoryGovernor.kt): in Core's own page as window.MeridianMem(state, meta) from Core, in the family apps from the
   tlm.mem port (MeridianBus). NORMAL, LOW or CRITICAL; meta = { availPct, availMB, totalMB, pssMB, valid, source, reason }.

   LOW:      registered caches are cleared (registerCache), pictures with data-src that are off screen let go of their
             pixels (they come back when scrolled to).
   CRITICAL: also everything marked data-meridian-discardable="true" is emptied, canvases marked the same way are cleared
             (and redrawn on recovery through registerCanvasRecovery), and the living background (MfxGL) holds its last
             still frame instead of drawing.
   back to LOW or NORMAL: pictures in view come back, canvas recovery runs, the background draws again.

   Changed from v3.2.2: canvases are cleared only when they are marked discardable (v3.2.2 cleared every canvas without a
   keep-alive mark, which would blank the apps' charts and tools that never registered a redraw); the state also comes from
   the tlm.mem port, so the four apps need no receiver of their own. Nothing here lowers quality while memory is NORMAL.

   window.MeridianMemory = { currentState, lastMeta, onStateChange(fn) -> off, registerCache(name, fn),
                             registerCanvasRecovery(name, fn) -> off, handleState(state, meta) }
```

- Exports (2): MeridianMem, MeridianMemory
- Typed ports (1): tlm.mem
- Functions (1): subscribe

### shared/web/meridian-mind.js, shared (233 lines)

```text
MERIDIAN_MIND  meridian-mind.js: Core's Mind for every family app (3.0.00, pinned per app).

   The hall of mirrors: the suite has one library, in Core. Its hot knowledge (cards, skills and context, proven fixes, lessons,
   learned cards, sources, the learners' arms, the Trust Ledger head, the Caretaker's plan) sits in one read-only shared memory
   region, in sections. MeridianData.mirrorIndex() gives each section's version; this file reads again only the sections that
   moved, and keeps one small index for in-app search. Core announces each new version on the tlm.mind port, so every app sees the same
   knowledge at the same moment and nothing drifts: there is no copy to go stale.

   Cold knowledge (every stored document and passage) stays in Core's FTS5 database: query() asks Core.
   Writes go to Core only: put() for knowledge, outcome() for what a learner tried and what the check measured.
   With no Core (standalone), everything answers empty and the app keeps working on its own.

   MeridianMind.available()            Core's Mind answers
   MeridianMind.mirror()               the current mirror {version, cards, fixes, lessons, learned, docs, arms, trust, care} or null
   MeridianMind.search(q, n)           in-process BM25 over every knowledge section (no IPC): [{card, score}]
   MeridianMind.query(q, opts)         Core's full-text search over everything {ok, hits}
   MeridianMind.put(rec)               store knowledge {kind, title, body|text, url?, trust?}
   MeridianMind.outcome(o)             a learner result {learner, action, ctx?, reward 0..1, evidence?, card?}
   MeridianMind.episode(e)             one piece of work {slot, prompt, reply, model?, teacher?, reward?, evidence?} -> {ok, id, trust}
                                       or its result later {id, reward, evidence}; reward 1 with evidence = VERIFIED in Core
   MeridianMind.episodes(o)            {q, slot?} the most similar work (verified first), or {since, slot?, minReward?} for the
                                       training export -> {ok, rows, next, more}. Every app's work, one store: Core's.
   MeridianMind.trust() / stats()      the ledger (recent + verify), counts
   MeridianMind.onChange(fn)           fn(mirror) on every new version

   3.0.00 the family's settings and the Core Reasoner:
   MeridianMind.suite()                the owner's settings {helpers:{core,chat,parallel,gaming,nullcloud}, heat, safe, at} (prm.suite; no IPC)
   MeridianMind.helperOn(app)          is that app's model-free helper on (true without Core: a standalone app keeps its helper)
   MeridianMind.setSuite(change)       {helpers?:{gaming:false}, heat?:{on?, cpu?...}, safe?:{...}} through Core -> the settings or {ok:false, why}
   MeridianMind.onSuite(fn)            fn(settings) whenever the owner changes them in any app
   MeridianMind.reason(c)              Core's Reasoner {family, text?, conflicts?, checks?, attempts?, visited?, hops?}
                                       -> {status, top:[{kind, what, p, check, why, strategy, key}], next?, visited, hops}; {off:true} when switched off
   MeridianMind.reasonLearn(o)         the verdict {family, strategy, ok, fault?, normal?, evidence?}

   3.0.15 the app's Basic Maintainer (its link to Core's registry; Core judges, the app only reports):
   MeridianMind.checkIn(force)         tlm.app.<app>: {app, at, miss (3.0.30: scripts that failed to start), topo (the port topology this copy was built with), helper (the
                                       switch it applies, only once it has seen prm.suite), active (in front)}. Sent 1.5 s after
                                       the page opens, when it comes to the front or goes to the back, and when the owner's
                                       settings change; otherwise at most once a minute. Never from Core's own page.
   MeridianMind.roster()               Core's verdict on every app (tlm.roster): {at, topo, core, apps:{chat:{status, synced,
                                       why, seen, version}}}; status MISSING, REGISTERED, STALE, DEGRADED, ACTIVE or IDLE.
                                       null without Core. The app's own link being down is "DISCONNECTED" (Core cannot see it).
```

- Exports (1): MeridianMind
- Uses (2): MeridianData, MeridianModules
- Typed ports (4): prm.suite, tlm.health, tlm.mind, tlm.roster
- Functions (12): D, announced, ask, build, changed, checkIn, mirror, mods_, roster, search, suite, toks
- Settings (1): SECS = ["cards", "fixes", "lessons", "learned", "docs", "arms", "trust", "care"], secV = {}, secs

## Assistant (Aurora) and voice

### shared/web/meridian-aurora.js, shared (830 lines)

```text
MERIDIAN_AURORA  meridian-aurora.js 3.0.10: Aurora, the assistant, in all five apps (the Deck loads this file).

   She is not a script that reads out steps. She works from what is true on this phone, now:
     memory      Core data "aurora/state": met, your name (auralis/name, shared with her voice), what she has shown and
                 what was done, what she already told you (so nothing is said twice). Kept in Core, so all five apps share it.
     the screen  which app and page you are on, the page's own title and words, the controls on it (the Deck's discover)
     the state   setup, Health, look-alike cards, running work, the phone: read from Core each time, never assumed
   What she does:
     first meeting   she introduces herself, asks your name, offers to show you around or to let you explore alone
     the tour        goals with a real check each: what is done is said and skipped; a goal shows its control on the
                     screen (a ring that follows it) and is done when you did it, not when she finished talking
     conversation    what she understands by herself (guide me, next, repeat, what is this, where am I, what now, I will
                     go on alone, small talk, the Deck's commands, cards that answer a question); anything else goes to
                     Chat's model when it runs on this phone, with the screen and the cards as its context. No model
                     running: she says so plainly and says what she can do.
     she speaks up   rarely, once per thing: look-alike cards to merge, something in Health that needs you, work you
                     are benchmarking; never while you type, never twice in three minutes
   Her words are shown on a short card beside the orb (her button above it); she also speaks them when her voice is on the phone.
   3.0.12: she runs only when you tap her button or say "Aurora" (and once at start: the first meeting, a tour going on);
   a conversation that ended closes 3 s after her last word. The first meeting can be turned off in the Voice studio.
   You move her card by holding it anywhere (its buttons, words and field too) and moving past a few px; a tap stays a tap.
   Where you put it is yours: kept for all five apps, never moved for you; a double tap on her header puts her back. Her own
   place (nothing put) is left of the orb, off the deck; while her card shows she lifts the orb above it.
   MeridianAurora: open, close, hear(text) -> handled, say(text, chips), tour(), state()
```

- Exports (1): MeridianAurora
- Uses (7): MeridianData, MeridianDeck, MeridianKnowledge, MeridianLearn, MeridianPulse, MeridianVoice, MeridianWork
- Functions (74): C, J, afterPaint, ago, alone, answer, appTour, aside, benching, button, cardsFor, close, control, core, covers, data, docked, dodge, esc, explain, facts, finish, firstWords, fold, health, hear, idle, inside, intro, isManual, jobs, keep, layout, leaveDeck, load, manualFor, mark, meet, meridianDocs, meridianHits, mine, missingSetup, model, move, name, notice, openApp, openSettings, panel, partFor, pause, place, placed, put, raise, save, say, screen, setName, setup, show, showHealth, shown, speak, spot, start, step, still, style, suggest, typing, waitingCards, watchHeat, you
- Settings (10): NAMES = { core: "Core", chat: "Chat", gaming: "Gaming", parallel: "Parallel", nullcloud: "NullClou; PKG = { core: "com.meridian.core", chat: "com.meridian.chat", gaming: "com.meridian.shell.gaming; ABOUT = {; KEY = "meridian-aurora"; CSS = "html.mau-open *:not(#mau):not(#mau *){-webkit-backdrop-filter:none!important; LOTUS = "<svg viewBox=\"0 0 40 40\"><defs><linearGradient id=\"maulg\" x1=\"0\" y1=\"0\" x2=\"0\"; CHIPICON = { "What should I do?": '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>', "W; POS = "meridian-aurora-pos"; GOALS = [; COMMON = { phone: 1, page: 1, data: 1, work: 1, search: 1, library: 1, client: 1, shell: 1, learn:

### shared/web/meridian-router.js, shared (528 lines)

```text
meridian-router.js: window.MeridianRouter, the lightweight ICM router (Chat, Parallel, NullCloud).
   Why it exists: the family's knowledge is large (124 skill cards + the master cards, the 493-card recipe pack, learned
   cards, Core's proven fix library). A small model that gets loosely related cards makes up an answer from them, so the
   top-level ICM policy (skills-workspace POLICY.md / agent.md) is used strictly as a router: it points at the exact card(s)
   the current task needs, or at nothing.

     route(task, { kind: "diagnose"|"code"|"plan"|"chat", lang, error, slice, part, budgetTokens, pool, filter })
       -> Promise<{ policy, skills, proven, learned, recipes, tokens, why, empty, text, used }>
          every card entry is { id, title, version, text, src, rel } (+ card: the library card for proven fixes);
          text = policy + the cards, ready to put into a prompt; used = [{ id, version, src }] to record.
     versions(ids?) -> Promise<{ id: version }>     version = 8 hex digits, FNV-1a of the card's whole body
     changed()      -> Promise<[{ id, src, was, now }]>  cards whose body differs from the version last seen (localStorage)
     accept(ids)    -> Promise                       record the current versions as seen
     recheck(ids, { max }) -> Promise<report>        re-runs proven programs that used a changed card (MeridianSandbox)
     toolsOf(used)  -> { "card:<id>": version }      the form a MeridianLibrary card's tools field carries
     on("recheck", fn), lastCheck(), policy(kind)

   Scoring (one rule for skill cards and passed-in pools): only ids, titles, tags and languages are indexed (bodies load
   only for the card that is picked). rel = the share of the query's information (idf-weighted words) the card's indexed
   words hold; a title word counts 1, a tag 0.8, a word of the card's "Why" line 0.5; words no card has still count a
   little, so a question mostly about something else pulls nothing. A card is attached only with rel >= THRESH, at least
   two matching words (one when the query has one word), and within REL_TOP of the best card. Proven fixes are matched on
   their error signature, learned cards and recipes by their own engines' fail-closed thresholds. Nothing above the bar:
   empty: true, no policy, no text.
```

- Exports (1): MeridianRouter
- Uses (5): MeridianKnowledge, MeridianLearn, MeridianLibrary, MeridianSandbox, MeridianStruct
- Home paths (1): $HOME/meridian-sandbox/gen/proven
- Functions (56): accept, autoCheck, bin2text, buildIdx, changed, chatty, contractOf, cut, emit, finish, fnv, fold, idsIn, injectCards, job, key, keyLines, lastCheck, learnedById, learnedFor, learnedText, listCases, loadBody, masters, memBody, memCards, note, okId, okRel, on, pick, piece, policyFor, poolFor, provenFor, put, rate, readAsset, readProven, recheck, recheckOne, recipesFor, route, saveSeen, seen, skillEntry, skills, stem, terms, toks, toolsOf, trees, versionNow, versions, whyOf, withTimeout
- Settings (14): DEFAULT_BUDGET = 800, MIN_BUDGET = 200, MAX_BUDGET = 6000, CHARS_PER_TOKEN = 4, MIN_ROOM = 80; THRESH = 0.5, REL_TOP = 0.75, UNKNOWN_W = 0.6, PROVEN_MIN = 0.6, LEARN_MIN = 0.6; SEEN_KEY = "m-router-seen", CHECK_KEY = "m-router-recheck", RECHECK_MAX = 3, READ_CHUNK = 24000, READ; KINDS = { diagnose: 1, code: 1, plan: 1, chat: 1 }; LANG_CARD = { python: "L-11", c: "L-12", cpp: "L-12", javascript: "L-13", typescript: "L-13", rust: "L; LANG_NAME = { python: "Python", c: "C", cpp: "C++", javascript: "JavaScript", typescript: "TypeScript"; CODE_TAGS = {; CODE_LANGS = { "L-11": ["python"], "L-12": ["c", "cpp"], "L-13": ["javascript", "typescript"], "L-14":; POLICY = {; STOP = {}; SYN = { cpp: "c++", cxx: "c++", js: "javascript", ts: "typescript", golang: "go", py: "python",; ERR_LINE = /error|exception|panic|traceback|undefined|undeclared|cannot|can't|expected|mismatch|not f; CHATTY = /^(hi|hello|hey|hiya|yo|thanks|thank you|thx|ok|okay|cool|nice|great|bok|hej|hvala|pozdrav; PROVEN_DIR = "\"$HOME/meridian-sandbox/gen/proven\""

### shared/web/meridian-voice-studio.js, shared (384 lines)

```text
Aurora's Voice studio (3.0.00): her voice, made the way the Theme Studio makes the look. Opens from Core's Settings and
   from the Command deck in every app (MeridianVoiceStudio.open()). One engine does it all: Aurora's, inside Meridian Core
   (Auralis: Kokoro through sherpa-onnx); nothing leaves the phone, nothing runs in Termux.
     Voice   her voice from shares of Kokoro's voices (Aurora is Aoede 60 % with Isabella 40 %) and her speed; a test
             sentence; Save makes it hers in every app
     Better  A or B: two versions of her, you pick the one you like; the next pair starts from your choice and the steps
             get smaller, so she settles where you like her. The model does not change: her sound does, by your choices
     Words   how she says words: say the word and she finds how you say it (her closest versions, played; you pick, and move
             the stress by ear), or write how it sounds; play, keep, remove
```

- Exports (1): MeridianVoiceStudio
- Uses (1): MeridianData
- Buttons (22): A is better, Another B, Aurora as she was made, B is better, Close, Download, Download her voice, Hear her, Hold to talk, Keep, Keep: ' + esc(L.ipa || L.options[L.pick].ipa) + ', Revision ' + r + ', Save, Save as Aurora, Start listening, Stop, Stop listening, This one, Undo, ▶ Play, ▶ Play A, ▶ Play B
- Functions (38): afterMic, body, changes, changesHtml, click, clone, close, core, coreSync, ears, earsBody, earsDo, earsRead, earsTick, get, hello, input, introOn, json, keepWord, line, load, logChange, mixer, myName, newPair, norm, open, paint, play, save, setWord, slider, stresses, style, toast, undo, voiceReady
- Settings (8): AURORA = { blend: { af_aoede: 0.6, bf_isabella: 0.4 }, speed: 1 }; FEMALE = ["af_aoede", "af_bella", "af_heart", "af_kore", "af_sarah", "af_nicole", "af_nova", "af_sk; MORE = ["am_adam", "am_michael", "am_eric", "am_liam", "am_onyx", "bm_george", "bm_lewis", "bm_da; NAME = function (k) { var p = k.split("_"); PRESETS = [["Aurora", AURORA.blend], ["Bella", { af_bella: 1 }], ["Aoede", { af_aoede: 1 }], ["Kore"; REASON = { TOO_SHORT: "too short", LOW_SNR: "too quiet for the room", CLIPPED: "too loud (distorted; FEAT = { PITCH_ST: ["Pitch", " st"], PITCH_RANGE_ST: ["Pitch range", " st"], LEVEL_DB: ["Loudness; VOW = "ɑæaʌɛeəɪiɔoʊuɜɚᵻɐ"

### shared/web/meridian-voice.js, shared (119 lines)

```text
Meridian's voice and ears in every app (3.0.00).
   One voice, one engine: Aurora lives in Meridian Core (Auralis: Kokoro, speech recognition and the wake word through
   sherpa-onnx, on the phone). Every app asks Core; nothing runs in Termux, nothing leaves the phone, no port is used.
   The one setting, "speak answers", is kept in Core (voice/prefs), so it is the same in all five apps.
     MeridianVoice.ready()          true when she can speak (her voice is on the phone, in Core)
     MeridianVoice.say(text)        speak (always, when asked directly); stop()
     MeridianVoice.listen(cb)       first call: she listens (as while holding to talk) until you pause or call again; cb(text, err)
     MeridianVoice.resume()         3.0.15: her ears back on in an app when you had them on (Core's PendingIntent)
     MeridianVoice.why()            3.0.15: why her ears are off, in Core's words ("" when nothing is missing)
     MeridianVoice.speaks() / setSpeaks(on)   speak answers by themselves (Chat's answers, the morning brief)
```

- Exports (1): MeridianVoice
- Uses (1): MeridianData
- Functions (19): core, emit, finish, heard, listen, plain, poll, prefs, ready, release, resume, say, setSpeaks, soon, speaks, startEars, state, stop, why

## Health, care and maintenance

### shared/web/core-telemetry.js, shared (33 lines)

```text
MERIDIAN_TELEMETRY  core-telemetry.js: the phone's live readings from Meridian Core (port tlm.phone, docs/ports.json).
   Core is the one reader for the suite: an app that shows readings asks Core (WorkService kind "phone", a 30 s lease renewed
   every 10 s while the page is visible) and reads what Core publishes. No app reads the sensors itself while this works.
     MeridianTelemetry.want(true|false, who)  ask Core to read while a page with readings is open; who (default "page") lets
                                          the Deck and a page ask apart: Core keeps reading while anyone still wants it
     MeridianTelemetry.latest()           { at, zones:[{n,t,type}], cpu, gpu, battery, memTotal, memAvail } or null
     MeridianTelemetry.fresh()            latest() when it is under 10 s old, else null (old Core, helper off)
     MeridianTelemetry.on(fn)             fn(data) on every new reading
```

- Exports (1): MeridianTelemetry
- Uses (1): MeridianWork
- Typed ports (1): tlm.phone
- Functions (3): ask, hook, latest

### shared/web/meridian-doctor.js, shared (555 lines)

```text
Meridian Doctor: the family's diagnostic library and its diagnose-and-fix loop.
   One file, the same copy in Parallel, Chat and NullCloud (kit/doctor/meridian-doctor.js; tests/doctortest.js keeps them equal).

   ICM on every recipe:
     Intent   what the recipe is for, in one line
     Context  read-only checks first (they print KEY=value facts); nothing changes the phone
     Method   one fix at a time, the least disruptive first; the exact commands are shown and run only after Approve;
              then the same checks run again, so every fix is verified, and the next fix comes only if it is still broken
   A fix that failed is not offered again in the same session. Every outcome is logged as a learned card (problem, fix, result);
   a fix that worked three times and never failed for the same problem becomes proven and is offered first.

   Runs only through the app's own runners:
     core    Meridian Core's helper (ADB shell rights, no root): svc, cmd, settings, dumpsys, device_config, pm
     termux  Termux (the user's own shell)
   Nothing here needs root.

   Chat and NullCloud: skill() is the model's instruction. The model answers with a JSON array of recipe ids; parsePlan() keeps
   only ids from this library. The plan goes to Parallel through Meridian Core (the cmd.parallel port); Parallel runs it
   here and sends the result back to the app and chat thread it came from.
```

- Exports (1): MeridianDoctor
- Uses (1): MeridianLearn
- Typed ports (1): prm.doctor
- TCP ports (1): 8080
- Termux packages (3): com.meridian.core, curl, llama-cpp
- Home paths (9): $HOME/.cache, $HOME/.cache/pip, $HOME/.npm/_cacache, $HOME/.termux, $HOME/.termux/termux.properties, $HOME/storage/shared, ~/.termux/termux.properties, ~/models, ~/storage
- Links (4): http://127.0.0.1:8080/health, http://connectivitycheck.gstatic.com/generate_204, http://neverssl.com, https://speed.cloudflare.com/__down?bytes=10000000
- Buttons (3): Check again, Show readings, Skip
- Functions (34): E, areaFor, body, check, diagnose, exitCode, facts, finish, go, inbox, isProblem, logGet, logPut, maybeFinish, mount, num, on, order, paint, parsePlan, pending, problemKey, record, runRecipe, runStep, saveOrig, sendPlan, sendResult, sfx, skill, stepHtml, style, summary, toast
- Settings (9): VERSION = "2026-11-09"; FAMILY_PKGS = "com.meridian.core com.meridian.chat com.meridian.parallel com.meridian.nullcloud com.meri; AREAS = [; CHECKS = {; RULES = {; LOG_KEY = "m-doctor-learned", failedNow = {}; PROBLEM = /\b(wi-?fi|wlan|internet|network|dns|offline|no connection|mobile data|hotspot|vpn|proxy|s; RISK = { read: "Read-only: changes nothing", low: "Low risk: easy to undo", medium: "Medium risk:; VIA = { core: "through Meridian Core (no root)", termux: "in Termux", open: "opens an app" }

### shared/web/meridian-pulse.js, shared (236 lines)

```text
MERIDIAN_PULSE  meridian-pulse.js 3.0.00: the suite watching itself and the world, in every app (pinned per app).

   One record, in Meridian Core (shared data, the same for every app; nothing is copied into an app):
     pulse.know    one snapshot of the knowledge per day: cards by status, questions answered, learned cards, the owner's
                   corrections, sources checked, cards proven by work on this phone
     pulse.adapt   each adapter's day (uses, passed, failed), folded from Core's evr.adapter, which keeps only its newest 100:
                   the history stays after the events are gone (pulse.adseen marks how far it was folded)
     radar.item    the Morning Radar's items (NullCloud collects them, NcRadar); ranked here against the One Knowledge Tree
   Read where they already are, never a second reader: the models' scores from the Mind's arms (Model Lab writes
   chat:model:<test>|<model>), the phone from Core's telemetry (tlm.phone), the trust from MeridianCards.

   MeridianPulse.knowledge()    the knowledge right now          snapshot()  today's snapshot into Core (once in 6 h)
   MeridianPulse.history(n)     the snapshots, oldest first      growth()    what changed in 1 and 7 days
   MeridianPulse.models()       {test: [{name, score, n}]}, best first, from the arms
   MeridianPulse.fold() / adapters()   the adapters' days; per slot: 7-day uses and pass rate, a 14-day series
   MeridianPulse.radar(n)       the Radar's items, ranked: closeness to the tree, newness, the phone's own stack
   MeridianPulse.phone()        {hot, temp, ram, battery, at} from Core's telemetry, or null
   MeridianPulse.advice()       the upgrade advisor: what to do next, each with the evidence it rests on
   MeridianPulse.morning()      one screen's worth: growth, the Radar's top, the advice, the phone
   Without Core everything answers empty: the apps keep working on their own. No model anywhere here.
```

- Exports (1): MeridianPulse
- Uses (6): MeridianCards, MeridianData, MeridianKnowledge, MeridianLearn, MeridianMind, MeridianTelemetry
- Typed ports (2): evr.adapter, tlm.phone
- Functions (26): adapters, advice, arms, before, brief, briefSeen, core, d, day, delta, fold, get, growth, history, knowledge, list, models, morning, phone, put, radar, radarSeen, radarState, s, snapshot, start
- Settings (3): DAY = 864e5, SNAP_EVERY = 6 * 3600e3; TEST = { speed: "Speed", tools: "Tool calling", code: "Code", json: "Structured output", reason:; STACK = /\b(llama\.?cpp|gguf|ggml|termux|android|qwen|gemma|llama|mistral|phi|lora|quantiz|vulkan|

## Links to Core and jobs

### shared/web/meridian-jobs.js, shared (82 lines)

```text
MERIDIAN_JOBS  meridian-jobs.js (3.0.30): the one way a family app sends a request through Meridian Core's WorkService.

   Before this file, Chat, Parallel, NullCloud and Aurora each kept their own copy of "start an http job, then poll
   tlm.work.<app> until it ends". They now all use this one.

   window.MeridianJobs
     available()                      true when Core is installed, has the family key and its WorkService answers
     app()                            this app's name as Core sees it
     http(spec, o) -> Promise         spec: { url } for a fixed address (https, or a page on this phone),
                                            or { job, path } for a model request: Core's ModelGate picks the model server
                                            for the job (docs/ports.json "jobs"); the app never names a model port;
                                      plus body (object, string or null = GET), headers (object), stream (bool)
                                      o: { timeoutMs (default 15 min), onProgress(record), onStart(id), onEnd(id),
                                           prefix (job id prefix) }
                                      resolves { ok, text, code, err, ms, route } and never rejects; route is Core's
                                      routing record for a model job ({ job, port, tried, why }) or null
     model(job, path, body, o)        http({ job, path, body }, o)
     cancel(id)

   A job that Core refuses ("unknown job", "the online models are switched off", "no model for this job") resolves with
   ok false and Core's reason in err, so every caller can say exactly why.
```

- Exports (1): MeridianJobs
- Uses (1): MeridianWork
- Functions (7): app, available, cancel, http, model, record, work

### shared/web/meridian-links.js, shared (58 lines)

```text
MERIDIAN_LINKS  meridian-links.js (3.0.00, shared): the places people go for models, code and help, opened over the app.
   MeridianLinks.open(url)        https page as a Custom Tab over the app (window.MeridianWeb, Back returns to the app);
                                  an older build opens it in the browser (MeridianPhone.open / NC.openUrl / Phone.openUrl)
   MeridianLinks.row(group)       HTML: a row of link chips for "models", "code" or "help" (or "all")
   Any element with data-mlink="<url>" opens that url when tapped (one listener for the whole page).
```

- Exports (1): MeridianLinks
- Links (18): https://f-droid.org/packages/com.termux/, https://github.com, https://github.com/ggml-org/llama.cpp, https://github.com/ggml-org/llama.cpp/releases, https://github.com/kukirin-ui?tab=repositories, https://github.com/termux/termux-packages, https://huggingface.co/bartowski, https://huggingface.co/ggml-org, https://huggingface.co/models?library=gguf&sort=trending, https://huggingface.co/settings/tokens, https://huggingface.co/unsloth, https://ollama.com/library, https://stackoverflow.com/, https://wiki.termux.com/, https://www.modelscope.cn/models, https://www.reddit.com/r/LocalLLaMA/, https://www.reddit.com/r/termux/, https://xdaforums.com/
- Functions (3): esc, open, row
- Settings (1): NETS = {

### shared/web/meridian-schema-runtime.js, shared (44 lines)

```text
Shared, fail-closed JSON Schema subset for Meridian capability boundaries.
```

- Exports (1): MeridianSchemaRuntime
- Functions (6): contractCheck, equal, kind, register, validate, walk

## Security and identity

### shared/web/meridian-secrets.js, shared (99 lines)

```text
MERIDIAN_SECRETS  meridian-secrets.js (3.0.1.4, shared, pinned per app): the family's one secret sanitizer.

   Why one: Repro Lab, the training traces and Android Lab each had their own list, and the lists disagreed (one missed
   "sk-" keys, one missed "hf_" tokens, none masked a password inside a URL). A secret that one path masks and another
   keeps is a leak. Every path that keeps, shows, logs or sends text asks this file, in the browser and in Termux:
     mask(text)        the text with every secret replaced by <SECRET> (a private key block by <SECRET private key>)
     count(text)       { text, masked }: the same, with how many were replaced
     scan(text)        [{ rule, n }]: which kinds of secret a text holds and how many, never the values (for a warning)
     deep(value)       a copy of a JSON value: strings masked, and a key that names a secret (password, token...) masked whole
     secretName(name)  does an environment variable's or field's name say it holds a secret
     sed()             the same rules as a GNU sed -E script (one rule a line), so Termux masks output before it reaches a
                       disk log, a tee or the runner's answer: the raw text never lands anywhere
   The rules are prefix and shape rules adapted from gitleaks' default config (github.com/gitleaks/gitleaks,
   config/gitleaks.toml, MIT licence): GitHub, OpenAI/Anthropic style sk-, Hugging Face, AWS, Google, Slack, Groq,
   GitLab, npm, Stripe, Telegram, JWT, private keys, Bearer/Basic headers, cookies, user:password@ in URLs, and
   name = value assignments whose name says secret. Like gitleaks without entropy, it prefers masking too much to too
   little. Every rule's source is written in the part of regex syntax JavaScript and POSIX ERE share (\s is turned into
   [[:space:]] for sed), so the browser and Termux run the same rules.
```

- Exports (1): MeridianSecrets
- Functions (7): count, deep, ere, mask, scan, secretName, sed
- Settings (5): RULES = [; KEY_BEGIN = "-----BEGIN [A-Z ]*PRIVATE KEY-----", KEY_END = "-----END [A-Z ]*PRIVATE KEY-----"; KEY_RE = new RegExp(KEY_BEGIN + "[\\s\\S]*?(" + KEY_END + "|$)", "g"); COMPILED = RULES.map(function (r) { return { id: r[0], re: new RegExp(r[1], "g" + r[2]), rep: r[3] }; NAME = /(KEY|TOKEN|SECRET|PASS|AUTH|COOKIE|CRED|SESSION|PRIVATE)/i

## NullCloud Studio

### apps/nullcloud/web/nullcloud-studio.js (778 lines)

```text
NULLCLOUD_STUDIO  nullcloud-studio.js: "What should we write, learn or scrape today?" (3.0.00, NullCloud's own file).

   Learn   model-free. A topic goes through the search chain; every result is fetched, its text extracted with the rule this
           phone learned for that site, and stored in Core's Mind as a SOURCE document. The sentences that carry the topic
           become fact cards with their source and how many independent sites said the same thing.
   Scrape  model-free. One page, or a site followed link by link to the depth you choose (robots.txt respected); each page
           goes to the Mind the same way. Extraction rules are learned: per site, each candidate rule is an arm (Beta-
           Bernoulli in Core), rewarded by how clean the text it gave was. The best rule wins next time; a weak result explores.
   Write   needs a model. Sources from the Mind and your research list are numbered; the model proposes a plan, you approve
           or edit it, then every section is written from the sources only, with [n] after each claim. A model-free check
           lists every sentence with no source and every [n] that points nowhere.

   Search  a chain of providers ranked by what they measurably delivered on this phone (Thompson sampling over Core's arms,
           kept locally too when Core is absent): DuckDuckGo Lite, Brave Search (with your key), SearXNG (your instance).
   Modes   ACTIVE: unfinished Learn and Scrape work resumes by itself while NullCloud is open. IDLE (the default): only what
           you start. OFF: the Studio makes no network request. No mode touches Chat's model servers.
   Limits  none of its own (Constitution C7): no cap on results, pages, depth or size. You can stop any run; the fetcher
           stops only when storage reaches the floor Android needs.
```

- Uses (2): MeridianLearn, MeridianMind
- Typed ports (1): tlm.care
- Links (2): https://api.search.brave.com/res/v1/web/search?q=, https://lite.duckduckgo.com/lite/?q=
- Headings (1): What should we write, learn or scrape today?
- Buttons (10): Clear fetch cache, Clear research list, Close, Discard, Go, Learn, Save, Scrape, Stop, Write
- Functions (69): E, Mind, allowed, armOf, ask, begin, budget, cancelAll, careBusy, chain, check, contradictions, ctxTokens, densest, end, extract, facts, finish, frame, full, gamma, gb, get, homeCard, host, judgeSources, keep, keepFacts, learn, libOn, links, load, logHtml, mean, next, nextSec, note, numbersOf, one, packFor, paint, paintDraft, parseRobots, plan, quality, readPending, rerender, resume, reward, robots, rules, sample, save, sayLine, scrape, scrub, search, setMode, settingsHtml, sig, sourcesFor, step, suggestions, textOf, toks, topicRec, understand, view, write
- Settings (5): PROVIDERS = {; RULES = ["article", "main", "[itemprop=articleBody]", "[role=main]", ".post-content", ".entry-cont; STOP = /^(the|a|an|and|or|of|to|in|on|for|is|are|was|were|be|by|with|as|at|it|this|that|from|i|je; SECRET = [; SAY = {

## App shell and look

### shared/web/meridian-deck.js, shared (1801 lines)

```text
MERIDIAN_DECK  meridian-deck.js 3.0.00: one orb, the same in all five apps (pinned per app), holding what that app has.

   The orb (bottom right, drag it up or down; while Aurora's card shows she lifts it above the card, lift(px)):
     tap         the Command deck: search this screen's actions, your pinned shortcuts, the other apps; tiles for what this
                 app offers (below); "Waiting for you" when something waits for the owner
     long press  Running tasks: every job Core runs for any app (model calls, Termux, shell), live, tap to go there
     Ctrl+K      the Command deck from a keyboard; Esc and Android Back close the top layer first
   The orb's ring turns while work runs anywhere in the family, and its badge counts it (gold: something waits for you).

   Tiles, by what the app really has (checked when the deck opens, not assumed):
     an app with the knowledge (Core, Chat, Parallel, NullCloud: meridian-cards.js and the pack from Core's mirror)
       Find a card       describe it in your own words, tap it to read and change it
       Knowledge tree    the One Knowledge Tree in 3D with its own search: a branch for its cards, a card for what it says,
                         its trust and Correct, + Q&A, I tested it, Move, Evidence, Hide; + a new card on a branch
       Apps and pages · Running tasks · Flight recorder
     an app without it (Gaming)
       Apps and pages · Running tasks
     every app: Flight recorder, what the family did, in order (Core's event log, its jobs, the results of work)
   Every change to a card goes through MeridianCards and counts at once in every app with the knowledge. The daily merge
   (once a day, nothing new means nothing) runs where the learned library is. Motion off keeps everything still.

   MeridianDeck: open, tray, close, back, card, branch, tree, find, pages, evidence, daily, waiting, review, merged, graph, view
```

- Exports (1): MeridianDeck
- Uses (11): MeridianAurora, MeridianAutoFeed, MeridianCards, MeridianData, MeridianLearn, MeridianMind, MeridianPulse, MeridianTelemetry, MeridianVoice, MeridianVoiceStudio, MeridianWork
- Typed ports (3): evr.log, tlm.mem, tlm.phone
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Headings (5): Radar this morning, Status, This week, What to do next, Where questions are missing
- Buttons (20): Check the source now, Close, Every detail in Chat · Adapters ›, Keep both, Merge, Open Chat · Model Lab ›, Open Core, Save, What happened, Why did it fail?, ↺ Undo, ⇄ Move, ▶ Read it to me, ◎ Evidence, ✎ Correct, ✎ Correct a card, ✓ I tested it, ✦ Make a card, ＋ New card on this branch, ＋ Q&amp;A
- Functions (143): actions, adopt, adviceCard, afterPaint, ago, ago2, askChat, back, best, branchList, branchOf, branchSheet, briefDue, byApp, byIdL, caption, cardFromText, cardSheet, cards, checkNow, close, closePulse, command, coreData, correctFromText, covered, crashSeen, crashSeenNow, crashSheet, crashText, crashes, daily, data, dayOf, discover, dockOpen, draw, dsave, dstate, el, endedSheet, esc, evidence, fields, findCard, firstWhy, form, fromDeck, goAttr, goPage, goTo, graph, guardWhy, hasKnowledge, heardWatch, hookBack, hue, jobRow, jobs, k2, k3, keys, kick, knowledgeMap, label, learnSig, leaseWatch, lift, makeDock, makeOrb, makeSky, match, mergedSheet, micLive, mixes, motion, num, onRadar, open, openApp, ownerName, pagesSheet, paint, paintFound, paintTab, pairs, phoneChips, phoneNow, phonePaint, phoneWatch, press, proj, pulse, pulseView, radarRow, reasonAsk, recorder, reply, request, resized, review, ring, row, running, save, score, select, selectionWatch, set, setField, sheet, show, shown, shut, signed, size, smallTalk, space, spark, spokenNum, sprite, srcLine, st, start, step, still, style, systemEnded, takeGo, tick, toast, topList, tray, up, vibe, view, voiceOk, waiting, when, whyFailed, withCore, word, words
- Settings (14): APPS = [; RISKY = /\b(delete|remove|wipe|erase|reset|uninstall|revoke|flash|format|clear all|forget|send|run; CSS = ''; MIC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-; GONE = /^(family map|knowledge graph|knowledge tree|flight recorder|running tasks|port map.*)$/i; TILES = [["Pulse", "◉", function () { pulseView(); SPR = {}, sky = null, skyW = 0, skyH = 0, q = 1, ft = 16, tLast = 0, pickAt = 0; TOPNAME = { 1: "Foundations of Knowledge", 2: "Natural and Formal Sciences", 3: "Life and Health Sci; WORD = { proven: "Tested, works", verified: "Checked against a source", inbox: "Not reviewed yet"; NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9; KIND = { job: "work", event: "event", episode: "result", crash: "stopped" }, filt = "all"; DAILY = "meridian-daily", DAY = 24 * 3600 * 1000, AUTO = 0.92, LOOK = 0.75, waitCache = null, wait; PTABS = [["morning", "Morning"], ["knowledge", "Knowledge"], ["models", "Models"], ["adapters", "A; PAGES = {

### shared/web/meridian-icons.js, shared (3 lines)

```text
Built by tools/themepresets.py from each project's own files (see each preset's credit). Do not edit.
```

- Exports (1): MERIDIAN_ICONS
- Links (3): https://github.com/lucide-icons/lucide, https://github.com/phosphor-icons/core, https://github.com/tabler/tabler-icons

### shared/web/meridian-lang.js, shared (78 lines)

```text
MERIDIAN_LANG  meridian-lang.js (3.0.00, shared): the apps' side of Core · Translator.
   The family's own models speak English only. With Core's Translator on (Core › Settings › Helpers) an app can:
     MeridianLang.forModel(text)          -> Promise<{ text, from, ok, why? }>  the owner's message in English for a model
     MeridianLang.forOwner(text, from)    -> Promise<{ text, ok, why? }>        the model's English back in the owner's language
     MeridianLang.translate(text, to)     -> Promise<{ ok, text, engine, why? }> to: "en" or "hr"
     MeridianLang.status()                -> { ok, on, pack, glossary } or null without Core 3.0.00
     MeridianLang.ready()                 -> true when the Translator is on and its Croatian pack is on the phone
   Code, commands, paths, URLs, flags, card ids, OPEN_APP and LEARN_CARD never reach the engine (Core protects them).
   Whatever fails (no Core, Translator off, no pack, a damaged translation) gives the text back unchanged with ok:false and
   the reason, so a caller shows the original instead of a broken translation. Nothing is stored here.
```

- Exports (1): MeridianLang
- Uses (1): MeridianData
- Functions (11): J, bridge, call, callAsync, detect, forModel, forOwner, pieces, ready, status, translate
- Settings (1): PIECE = 6000

### shared/web/meridian-theme.js, shared (451 lines)

```text
MERIDIAN_THEME  meridian-theme.js: the suite's theme, live in all five apps (3.0.00, pinned per app).

   One theme, made in Core's Theme Studio and published on Core's prm.theme port. Every app applies it at once and again on
   every change; the last one is kept here too (localStorage), so an app opens already in it, also when Core is away.
   No theme = the Meridian default: each app's own living scene with the gyroscope, untouched. That is Meridian's own look and
   it stays the default; everything else is a choice.

   A theme, part by part (any part may be left out: it then stays as Meridian draws it):
     colors   bg, surface, text, muted, accent, accent2, ok, warn, bad          (hex)
     shape    radius 0..32 px, buttons "pill" | "rounded" | "sharp" | "cut", cards "glass" | "solid" | "outline", border 0..3 px,
              rim true|false (the light that travels round windows)
     type     family "system" | "condensed" | "serif" | "mono", weight 400..800 (headings)
     space    "compact" | "regular" | "roomy"
     glass    blur 0..40 px, alpha 0..1
     icons    pack "meridian" | "lucide" | "tabler" | "phosphor" (navigation icons), stroke 1..3, duo true|false
     bg       kind "meridian" | "aurora" | "nebula" | "mesh" | "waves" | "grid" | "stars" | "gradient" | "solid",
              c1 c2 c3 (hex, default bg/accent/accent2), intensity 0..1, speed 0..2, gyro 0..1, grain true|false
     fx       glass 0..1 (a lens at the card's edges that bends whatever lies behind, Meridian's own scene too),
              tilt 0..1 (cards lean with the gyroscope and toward the finger), depth 0..1 (cards and the tab bar float above
              the page and move against it), shadow 0..1 (shadows fall away from one light, so they move as the phone tilts)
     seed     the one colour a theme was made from (MeridianTheme.fromSeed): kept so the Studio can show it again
     apps     { chat|gaming|parallel|nullcloud|core: a partial theme for that app only }
   Every background is driven by the same motion engine as the Meridian scenes (MfxMotion: tilt and twist), runs only while
   the app is on screen, at 30 frames a second (60 on Motion level High), and is one still frame with Motion off.

   MeridianTheme.current()  the theme in force (null = Meridian)
   MeridianTheme.apply(t)   show t in this app now (Core's Studio previews with it)
   MeridianTheme.publish(t) Core's page only: the theme for the whole suite (null = back to Meridian)
   MeridianTheme.contrast(a, b), MeridianTheme.readable(t)  WCAG contrast; the fixes a theme needs to stay readable
```

- Exports (1): MeridianTheme
- Uses (1): MeridianData
- Typed ports (1): prm.theme
- Links (1): http://www.w3.org/2000/svg
- Functions (46): apply, background, bgFrame, bgInit, bgLoop, bgSchedule, bgSize, cached, clean, contrast, css, effects, frame, fromCore, fromSeed, fxCss, fxPrefs, fxPress, fxTick, gam, gyroOn, hex, hexA, icons, ink, lensMap, lensSvg, lightMode, lin, lum, merged, mix, motionOn, num, oklch, one, prefs, preview, readable, rgb, start, style, sync, toOklch, v3, watchIcons
- Settings (9): NAME = W.MERIDIAN_APP || (/www_gaming/.test(path) ? "gaming" : /www_parallel/.test(path) ? "paral; ENUM = { buttons: ["pill", "rounded", "sharp", "cut"], cards: ["glass", "solid", "outline"], fami; CARDS = ".win,.plate,.hero,.card,.g4card,.ghcard,.ico,.tile,.nmtile,.pmst,.nmst,.accordion,details; BTNS = "button:not(nav button):not(.ghcore),.btn,.ghost,.chip,.pill,.ghbtn,.ghgo,.ghpill,.x-btn,.; FONTS = { system: 'system-ui,-apple-system,"Roboto","Segoe UI",sans-serif', condensed: '"sans-seri; LIFT = ".plate,.hero,.card,.g4card,.ghcard,.ico,.tile,.nmtile,.pmst,.nmst,.studio-card,.sugitem,.; LENS_URL = ""; VIEW_ICON = { home: "home", hardware: "hardware", system: "system", battery: "battery", security: "sec; KINDS = { aurora: 0, nebula: 1, mesh: 2, waves: 3, grid: 4, stars: 5, gradient: 6 }

### shared/web/mfx-sound.js, shared (192 lines)

```text
Meridian sound (2.5.1): one sound engine for all five apps, made live with Web Audio (no sound files).
   The same copy is in Chat, Gaming, Parallel, NullCloud (www, www_gaming, www_parallel, www_nullcloud: mfx-sound.js) and Core's menu (hub/mfx-sound.js);
   tests/soundtest.js keeps them equal to kit/fx/mfx-sound.js.
   Each app has its own world chord: Core warm and low (G), Chat airy (A), Gaming deep (E), Parallel rhythmic (B),
   NullCloud high and glassy (C).
   Three layers:
     Ambient  a very quiet bed that lives with the living background (Sound Full only; none when Motion is Off or Level is
              Low; it fades out while the app is hidden). Chat's brightens while the model answers; Gaming's hum follows
              the CPU load, so it drops when the clocks are held low.
     Taps     an optional short soft click on a tap (a separate switch, off by default).
     Events   Chat: a rising tone when the model starts, a resolve when it ends.
              Gaming: a shockwave on a tap on the scene. Parallel: an Approve tick, a chime when Doctor says Fixed, a low
              tone when a fix or a command fails. NullCloud: a glassy rise when the result is ready.
   Settings (the family store m-prefs, so one change sets all five apps): sound = off | events | full (default events;
   events = the app's moments only, full = events and the ambient bed), taps = off | on (default off),
   vol = low | mid | high (default mid). Android plays it at the media volume. Nothing starts before the first tap
   (Android's rule), nothing plays while the app is hidden, no sound but the ambient bed lasts longer than about a second.
```

- Functions (21): ambientBuild, ambientWanted, arm, bell, bus, busyNow, env, graph, levelLow, load, mode, motionOff, noise, play, prefs, seg, setPref, taps, tick, tone, vol
- Settings (3): NAME = window.MERIDIAN_APP || (/www_gaming/.test(path) ? 'gaming' : /www_parallel/.test(path) ? '; ROOT = { core: 98, chat: 110, gaming: 82.41, parallel: 123.47, nullcloud: 130.81 }[NAME]; VOL = { low: .35, mid: .65, high: 1 }

## The app's page (index.html)

### apps/nullcloud/web/index.html (2173 lines)

- Exports (2): MERIDIAN_APP, MeridianCoreCard
- Uses (8): MeridianData, MeridianDoctor, MeridianKnowledge, MeridianLang, MeridianLearn, MeridianLinks, MeridianOffline, MeridianWork
- Typed ports (1): prm.engine
- TCP ports (1): 8083
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.parallel, com.meridian.shell.gaming, llama-cpp
- Home paths (4): $HOME/.nullcloud-llm.log, $HOME/storage/shared, /data/data/com.termux/files/home/models, ~/models
- Links (7): http://127.0.0.1, http://127.0.0.1:8083/v1, https://huggingface.co/LiquidAI/LFM2.5-2.6B-GGUF/resolve/main/LFM2.5-2.6B-QAD-Q4_0.gguf, https://huggingface.co/bartowski/LFM3-1.7B-GGUF/resolve/main/LFM3-1.7B-Q4_K_M.gguf, https://huggingface.co/ggml-org/gemma-4-E4B-it-GGUF/resolve/main/gemma-4-E4B-it-Q4_K_M.gguf, https://www.apache.org/licenses/LICENSE-2.0, https://www.liquid.ai/lfm-license
- Buttons (3): Import from Meridian Family, Meridian Chat, kalyx.solutions@proton.me
- Functions (133): $, E, aboutView, actionGrid, addToLibrary, agentSystem, applySkin, arm, asMarkdown, chatLine, chatServers, checkEngine, cleanThink, closeMenu, collectLd, coreCardHtml, coreReady, css, ctxOf, detectDevice, dialog, dist, el, end, endpoint, engineErr, engineLine, engineWord, enrichBrain, ensureReader, esc, familyPush, familyScript, fetchPage, fileFor, gb, go, healthOf, hexA, homeView, inkFor, installEngine, isFamily, isLight, isText, isoDur, kbSync, keepFocus, kv, libLine, libraryView, llmStream, llmStreamRaw, loadLibrary, marketingRam, maxChars, md, menuOpen, meridianMark, meter, myPhone, ncCoreLlm, ncCoreStep, ncCoreSweep, ncDoctorHtml, ncDoctorPlan, ncDoctorResults, ncDoctorSend, ncGate, ncInbox, ncOpenHtml, ncPend, ncRec, ncWorkWatch, netNow, nid, nmCards, onShow, pageToText, paintNet, pickRoute, pollDownload, presetCard, presetOf, pressable, privacyView, readBrain, readClip, readNoModel, readView, readingOf, recommendFor, render, roleWord, rootOf, routeLabel, runTermux, saveCfg, saveFile, saveLibrary, savePrefs, scanHtml, scanModels, seg, serverRoot, setOut, settingsView, sheet, shorten, shq, sizeOf, soloScript, startDownload, startEngine, startJob, startScript, state, stopEngine, stopRun, t, tap, taskFor, termuxToast, tickClock, toast, toggleMenu, toolsView, tr, useModelPath, useSource, win, zoomGet, zoomSet
- Settings (4): KEY = "m-core-card-dismissed"; APP = window.__FAM_APP || "app"; ZMIN = 0.65, ZMAX = 2.0, ZSTART = 0.8, KEY = "m-fs-zoom-" + APP; SHORT = { "API Platforms": "APIs", "Dashboard": "Dash", "Preferences": "Prefs" }
