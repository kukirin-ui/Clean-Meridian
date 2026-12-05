# Features of Gaming (generated; do not edit)

Written by system/os/inventory-to-manifests/src/features.py from the app's web code. A name found in a file is
a lead, not proof of use. Which system a file belongs to is set by hand in the script.

## Views (menu)

- home: Dashboard
- hardware: Hardware
- system: System
- battery: Battery
- security: Security
- tools: Tools
- also opens: settings, support

## Systems

- Knowledge and memory: meridian-mem.js (shared), meridian-mind.js (shared)
- Assistant (Aurora) and voice: meridian-aurora.js (shared), meridian-voice-studio.js (shared), meridian-voice.js (shared)
- Health, care and maintenance: gaming-helper.js, core-telemetry.js (shared), meridian-pulse.js (shared)
- Links to Core and jobs: core-link.js (shared), meridian-jobs.js (shared), meridian-schema-runtime.js (shared)
- App shell and look: meridian-deck.js (shared), meridian-icons.js (shared), meridian-theme.js (shared), mfx-sound.js (shared)
- The app's page (index.html): index.html

## Native side (Android)

### apps/gaming/android/AndroidManifest.xml

- activity: com.meridian.shell.MainActivity
- receiver: com.meridian.shell.TermuxResult
- service: com.meridian.shell.ProfileWatchService
- service: com.meridian.shell.GameBubbleService
- provider: com.meridian.shell.FamilyPrefs
- activity: com.meridian.port.PickActivity
- service: com.meridian.port.Lease
- permissions (15): ACCESS_NETWORK_STATE, ACCESS_NOTIFICATION_POLICY, ACCESS_WIFI_STATE, FOREGROUND_SERVICE, FOREGROUND_SERVICE_SPECIAL_USE, INTERNET, KILL_BACKGROUND_PROCESSES, PACKAGE_USAGE_STATS, POST_NOTIFICATIONS, REQUEST_INSTALL_PACKAGES, SYSTEM_ALERT_WINDOW, WRITE_SETTINGS, com.meridian.permission.CORE, com.meridian.permission.ELEVATION, com.meridian.permission.FAMILY_PREFS

### Smali classes (57; the original app's code)

A, B, BitBuffer, C, D, DataTooLongException, E, F, FamilyPrefs, G, GameBubbleService, H, J, K, L, M, MainActivity, N, O, P, ProfileWatchService, Q, QrCode, QrSegment, S, T, TermuxResult, U, W, X, Y, a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p, q, r, s, t, u, v, w, x, y, z

### apps/gaming/build-java/com/meridian/shell/GameScan.java (64 lines)

```text
GameScan: window.MeridianGames (2.3.7): every app that has a launcher icon, with Android's own "this is a game" mark.
games() -> JSON [{pkg, label, game, sys}]. game = ApplicationInfo.category == CATEGORY_GAME or the old FLAG_IS_GAME.
Gaming adds known games from its own list on top, because many games do not set the category.
```

- Methods (1): games

## Knowledge and memory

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

### apps/gaming/web/gaming-helper.js (584 lines)

```text
GAMING_HELPER  gaming-helper.js: Smart gaming (3.0.00, Gaming's own file).

   The idea: not the most power, the least power that still holds the game. Vendor boost clocks need extra voltage (power grows
   with voltage squared times frequency), extra cores mostly wait and heat, and a game drawing 120 frames it cannot hold burns
   power for nothing. The helper finds, per game and on this one chip, the cheapest setup that keeps the game's frame rate.

   Pieces
     Flight recorder   Core records every session while the game is in front (Gaming is in the background then): frame times
                       from SurfaceFlinger, load and clock per core, GPU, temperatures, battery power, the CPU time of the game
                       and of Chat's models, and apps that came back after being stopped (GamePosture.java, Core's watch).
     Sessions          read here when Gaming opens again: average FPS, 1% low, energy per frame, heat rise per minute, when
                       throttling began, who used the CPU. Every number is measured; nothing is estimated (Constitution C8).
     Sweet Spot Finder one change at a time from the setup that works: models off the game's cores, an FPS cap at what the game
                       holds, Android's battery game mode, a lower refresh, a lower resolution. A change stays when the 1% low
                       holds and energy per frame or heat rise drops; otherwise it is undone. Each verdict reaches Core.
     Silicon Fingerprint  each core group measured on this phone: throughput, watts and throughput per watt with 1..n threads.
                       It shows where more threads stop paying, and which cores are the efficient ones for the models.
     Throttle Forecast the temperature at which this phone began to throttle is learned from sessions; the live card says how
                       many minutes are left at the current rise. Before the phone has throttled once, it says so.
     Postures          Keep, Efficient, Pause, Full offload. Full offload closes everything else, stops all three models and
                       runs Game Mode performance with no cap: its cost is heat, so the battery guard watches it.
   Autonomy: L2. Nothing changes before the owner taps Play on the plan, and everything comes back when the game closes.
```

- Uses (1): MeridianMind
- Headings (1): The least power that still holds the game.
- Buttons (6): Ask me, Never touch, Play ' + E(label(pkg)) + ', Restrict, Try again from the start, ‹ Smart gaming
- Functions (53): E, Mind, addSession, analyze, anomaly, anomalyLine, autoTarget, beforeAfter, bestOf, bind, changed, coreMap, curve, dropAt, fingerprint, forecast, fpPage, fpPolicies, fpRun, game, gamePage, ghost, heatBudget, homePage, html, importNew, job, keyOf, label, learnAnomaly, learnedThrottle, listsPage, lsGet, maskOf, num, ownerLimits, paint, pct, planHtml, play, postureOf, quantile, readFile, restrict, save, sessionCard, slope, sq, stat, suggest, tunerOn, verdictLine, watts
- Settings (8): LEVELS = [30, 40, 45, 60, 90, 120, 144]; KNOBS = ["models", "fps", "gameMode", "refresh", "downscale"]; KNOB_TEXT = { models: "Chat's models off the game's cores", fps: "FPS cap at what the game holds", gam; DIR = "/data/local/tmp/meridian-rec"; CAUSE = { thermal: "heat (the phone was warming up or throttling)", models: "Chat's models were ru; CHECK = { thermal: "play the same part again with an FPS cap or after the phone cools", models: "p; KNOB_CAUSE = { models: "models", fps: "thermal", gameMode: "thermal", refresh: "thermal", downscale: "t; MODELS = [["keep", "Keep", "models as they are"], ["efficient", "Efficient", "on the efficient core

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

### shared/web/core-link.js, shared (92 lines)

```text
Meridian Core onboarding card. Usage: MeridianCoreCard.html(opts) returns markup ("" when not
   needed or dismissed); call MeridianCoreCard.wire(root, onChange) after the markup is in the page.
   opts: { need: "installed" | "running", lang: "en" | "hr", why: {en, hr} }
```

- Exports (1): MeridianCoreCard
- Functions (5): css, esc, sheet, state, tr
- Settings (1): KEY = "m-core-card-dismissed"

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

### shared/web/meridian-schema-runtime.js, shared (44 lines)

```text
Shared, fail-closed JSON Schema subset for Meridian capability boundaries.
```

- Exports (1): MeridianSchemaRuntime
- Functions (6): contractCheck, equal, kind, register, validate, walk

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

### apps/gaming/web/index.html (4666 lines)

- Exports (1): MERIDIAN_APP
- Uses (4): MeridianCoreCard, MeridianData, MeridianTelemetry, MeridianWork
- Typed ports (3): prm.games, tlm.phone, tlm.watch
- Home paths (4): $HOME/.meridian/heatguard, $HOME/.meridian/tuning-orig, $HOME/rish, ~/.meridian/heat-stop-c
- Links (33): https://browser.geekbench.com, https://chipsandcheese.com, https://cs.android.com, https://developer.android.com, https://developer.arm.com, https://docs.vulkan.org, https://en.wikipedia.org/wiki/OpenCL, https://en.wikipedia.org/wiki/OpenGL, https://en.wikipedia.org/wiki/Vulkan, https://grapheneos.org, https://hwbot.org, https://itch.io, https://lineageos.org, https://mesa3d.org, https://shizuku.rikka.app, https://source.android.com, https://store.epicgames.com, https://store.steampowered.com, https://vulkan.gpuinfo.org, https://www.gog.com, https://www.gsmarena.com, https://www.khronos.org, https://www.khronos.org/opencl/, https://www.khronos.org/opengl/, https://www.khronos.org/opengles/, https://www.notebookcheck.net, https://www.overclock.net, https://www.pcgamingwiki.com, https://www.protondb.com, https://www.techpowerup.com, https://www.tomshardware.com, https://www.vulkan.org, https://www.xda-developers.com
- Headings (6): Gaming and monitoring, Help, Privacy, Shortcuts, Terms, Your data is your own
- Buttons (25): About, Add any app, Add profile, App preferences, Back, Battery, Close, Connect, Contact Support, Dashboard, Developer options, Device settings, Documentation, Get support, Hardware, Help, Import from Meridian Family, Open link, Privacy, Security, Stop keeping isolated, Support, System, Tools, ‹ ' + E('Categories') + '
- Functions (287): $, E, aboutOwnPage, aboutPage, accBadge, accLabel, accOk, accWhy, accent, advCard, advGo, anyJob, appNameOf, appVersion, applyDensity, applyPref, applySkin, applyZoom, apps, arm, armKeyboard, askRun, backPill, bar, batBarClip, batBarFill, batCharging, batGraphic, batLabel, batLevel, batRing, batTone, batteryPage, benchCanonical, benchCard, benchDrawSpark, benchHeatStop, benchHistoryPage, benchLoad, benchLog, benchPage, benchProbeSnap, benchSaveAll, benchVerifyPage, bind, bindBench, bindKiller, bindProfileEdit, bindProfiles, bindTune, captureNav, card, carrierLabel, catLive, catOf, cleanOut, clipOut, clk, close, closeSetMenu, cmdField, cmdRows, copyMarkdownReport, coreAsync, coreDiag, coreGrid, coreJob, coreUp, coreWord, dialog, diskPctN, dist, docsPage, el, end, esc, execJob, extraControls, familyInstalled, familySharedSnapshot, fillEmptyCards, frame, gaugeHtml, gb, gi, goNav, gpApps, gpAutoAdd, gpAutoOn, gpCore, gpDismissed, gpLoad, gpNewProfile, gpPublish, gpRunKill, gpSave, gpStatus, gpWatchSet, gpuLiveCmd, gpuNode, gpuStepCmd, graph, groups, guide, hardwareFacts, hardwareMarkdown, hardwarePage, hardwareReport, hardwareReportHtml, haveCore, heatLabel, heatLevel, heatLimit, heatStopCard, heatTone, helpText, hgCmd, hgCollect, hgFormHtml, homePage, hw, hydrateSharedPrefs, inkFor, isText, isoOpt, isoScript, isoSel, jump, kbSync, kbps, keepFocus, keyboardInset, keyboardOpen, killerLoad, killerPage, kv, languagePage, lift, linkCount, linkFmt, linkFolderRow, linkRow, linksPage, live, livePolicies, loadOpts, loadTestCmd, loadTestPretty, localRead, lsGet, lsSet, mark, mbps, memMb, meridianMark, mhz, mid, navBack, needOf, netDial, netView, noAccessWhy, nowLabel, num, onKeys, openSheet, orientKey, paint, paintBatGraphic, paintBattery, paintChrome, paintGear, paintGraph, paintHardware, paintMarks, paintMeters, paintSignal, paintTlm, paintTune, parallelPage, parse, parseNow, pct, pctOf, phantomCmd, phone, policyId, pressable, prettyFreqs, prettyGpu, prettyLoad, prettyMon, privJob, privacyPage, profCmd, profOpts, profPretty, profileEditPage, profilesPage, push, pushCpu, pushGpu, putScroll, pwBenchSet, pwPower, pwPowerCells, pwThrHtml, readPrefs, refreshDownloads, refreshTune, render, resolvedMotion, resolvedTheme, restoreNav, revealField, rgbaHex, rishSet, row, sameNav, sameText, saveHeatStop, savePref, savedDownloads, scan, securityPage, seg, setCard, setGauge, setSpeedNote, settingSwitch, settingsPage, shareReport, sheet, shortGpu, shortKernel, shorten, showCheat, shq, sick, signalMark, sparkFill, sparkPath, sq, startLiveTune, startRefresh, step, supportPage, sysLabel, systemPage, t, tap, textField, tick, tickClock, tickSignal, tlmLine, toast, toolsPage, tuneAccessText, tuneApply, tuneControls, tuneCtlById, tuneCtlHtml, tuneDevName, tuneExtraName, tuneIsOpen, tuneKey, tuneParse, tunePrelude, tuneProbeCmd, tuneRead, tuneRememberOpen, tuneResetAll, tuneResetOne, tuneRestore, tuneWrite, tuningPage, typingInField, uniqueParts, up, virtPool, watchScript, webglGpuName, windowTitle, zoomGet, zoomRead, zoomSet
- Settings (11): APP = window.__FAM_APP || "app"; ZMIN = 0.65, ZMAX = 2.0, ZSTART = 0.8, KEY = "m-fs-zoom-" + APP; SHORT = { "API Platforms": "APIs", "Dashboard": "Dash", "Preferences": "Prefs" }; TELE_SH = [; FG_SH = '\necho "FG $(dumpsys activity activities 2>/dev/null | grep -m1 -E "topResumedActivity|mR; GMS = ['com.google.android.gms', 'com.google.android.gsf', 'com.android.vending', 'com.google.an; ALWAYS = ['com.meridian.core', 'com.termux', 'com.termux.api', 'com.termux.x11', 'com.termux.boot',; EXTRAS = [['com.samsung.android.bixby.agent', 'Bixby'], ['com.samsung.android.app.spage', 'Samsung; ISO = G4.iso = { q: '', res: null, busy: false, watch: lsGet('g4-iso-watch', null) }; CATS = [['cpu', 'CPU', 'M4 4h16v16H4zM9 9h6v6H9z'], ['cores', 'Cores and clusters', 'M3 6h4v4H3zM; ADV = G4.adv = { cat: '', open: false }
