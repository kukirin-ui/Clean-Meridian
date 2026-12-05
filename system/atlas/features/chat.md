# Features of Chat (generated; do not edit)

Written by system/os/inventory-to-manifests/src/features.py from the app's web code. A name found in a file is
a lead, not proof of use. Which system a file belongs to is set by hand in the script.

## Systems

- Sandbox: meridian-sandbox-run.js (shared)
- Model Lab: model-lab.js
- Online model and cluster: cluster-switch.js, connectors.js, meridian-openai-contract.js (shared)
- Models and endpoints: adapters-page.js, autotune.js, embedding-search.js, live-gadget.js, model-cards.js, moe.js, phone-page.js, ports-page.js, search-model.js, soc-presets.js, speed-predict.js, storage-page.js, tweaks-pro.js, meridian-adapters.js (shared)
- Knowledge and memory: cognitive.js, meridian-cards.js (shared), meridian-knowledge.js (shared), meridian-learn.js (shared), meridian-library.js (shared), meridian-mem.js (shared), meridian-mind.js (shared), one-tree.js (shared), skill-cards.js (shared), skill-trees.js (shared)
- Assistant (Aurora) and voice: meridian-aurora.js (shared), meridian-router.js (shared), meridian-voice-studio.js (shared), meridian-voice.js (shared)
- Health, care and maintenance: core-telemetry.js (shared), meridian-doctor.js (shared), meridian-pulse.js (shared)
- Links to Core and jobs: core-link.js (shared), meridian-jobs.js (shared), meridian-links.js (shared), meridian-schema-runtime.js (shared), meridian-tools.js (shared)
- Security and identity: meridian-secrets.js (shared)
- Chat main: chat.js, meridian-family.js
- App shell and look: meridian-deck.js (shared), meridian-icons.js (shared), meridian-lang.js (shared), meridian-theme.js (shared), mfx-sound.js (shared)
- The app's page (index.html): index.html

## Native side (Android)

### apps/chat/android/AndroidManifest.xml

- activity: com.meridian.shell.MainActivity
- receiver: com.meridian.shell.TermuxResult
- receiver: com.meridian.shell.agent.ParallelReply
- provider: com.meridian.chat.CloudGate
- provider: com.meridian.shell.BrainProvider
- provider: com.meridian.shell.FamilyPrefs
- activity: com.meridian.port.PickActivity
- service: com.meridian.port.Lease
- permissions (11): ACCESS_NETWORK_STATE, ACCESS_WIFI_STATE, INTERNET, RECORD_AUDIO, REQUEST_INSTALL_PACKAGES, USE_BIOMETRIC, com.meridian.permission.CORE, com.meridian.permission.ELEVATION, com.meridian.permission.FAMILY_PREFS, com.meridian.permission.FAMILY_RUN, com.termux.permission.RUN_COMMAND

### Smali classes (83; the original app's code)

A, AgentEvents, AgentExecutor, AgentPlan, AgentQuality, AgentTools, AgentTurnPolicy, ArtifactBuilder, AttachPick, AttachReader, B, BiometricPrompt, BrainLink, BrainProvider, ChatClient, ChatNet, ContextCompactor, CoreElevate, D, E, F, FamilyPrefs, FamilyTools, FetchAllowlist, G, H, I, J, K, L, LlamaNative, LocalModelPort, LocalPrompt, M, MainActivity, N, O, ParallelReply, Q, S, SecretStore, SysRead, T, TermuxResult, ToolCallXml, U, V, W, WebGet, WorkLog, X, Y, Z, a, a0, b, b0, c, c0, d, d0, e, f, g, h, i, j, k, l, m, n, o, p, q, r, s, t, u, v, w, x, y, z

### apps/chat/added-java/BrainLink.java (47 lines)

```text
BrainLink: window.MeridianBrain: Chat shares its model with the family and opens family apps with work.
```

- Methods (4): BrainLink, installed, openNullCloud, put

### apps/chat/added-java/BrainProvider.java (30 lines)

```text
BrainProvider: content://com.meridian.chat.brain/state (signature permission FAMILY_RUN).
Tells the other Meridian apps which one local model Chat runs for the whole family,
so they use it instead of loading a second model.
```

- Methods (1): query

### apps/chat/added-java/CoreElevate.java (92 lines)

```text
CoreElevate: window.MeridianElevate: Meridian Core's shell helper, reached through Core's ElevationService
(signature permission com.meridian.permission.ELEVATION). Without Core everything returns
"unavailable" and Chat keeps working on its own.
```

- Methods (5): CoreElevate, onServiceConnected, onServiceDisconnected, run, state

### apps/chat/build-java/com/meridian/chat/CloudGate.java (203 lines)

```text
CloudGate: 3.0.00: content://com.meridian.chat.cloud, the family's one way to an online model. Chat owns the API platforms: the
keys (Chat's SecretStore, Android Keystore) and the chosen provider and model (the "seat", set from Chat's page).
A family app sends messages and gets text back; no key ever leaves Chat.

  call("seat")              {ok, provider, name, model, base, key, why}  what Chat would use now (no key, only whether one is saved)
  call("seat.set", json)    Chat's own page only: {provider, name, base, model, vpnOnly}
  call("chat", id, {json})  {messages, max_tokens?, temperature?, response_format?}  ->  {ok, text, code, err, ms, model, usage}
  call("cancel", id)        stops a running chat
  call("adopt", json)       {provider, base, model, key}: a key moved from an older app; kept only if Chat has none there

Every call needs the family's signature permission FAMILY_RUN (checked here: call() is not covered by the manifest's
read and write permissions). OpenAI-compatible chat API only, the way Chat's own agent speaks to every provider.
```

- Links (1): https://github.com/kukirin-ui
- Methods (1): call

## Sandbox

### shared/web/meridian-sandbox-run.js, shared (133 lines)

```text
Meridian Sandbox runner (3.0.32): run.sh, the one script that runs a program in Termux under the Sandbox's limits (a private
   folder that is wiped, ulimit, a timeout over the whole process group, stdin from /dev/null, a framed result). It was
   Parallel's alone; now every app that runs programs installs the same script when it is missing or older, so no app
   depends on another having been opened first. Parallel's meridian-sandbox.js and Chat's Model Lab both use it.
   window.MeridianSandboxRun = { VERSION, text, install }   install: shell lines that put run.sh in place (prints SANDBOX_INSTALLED
   when it wrote it) and leave its path in $S.
```

- Exports (1): MeridianSandboxRun
- Termux packages (1): coreutils
- Home paths (3): $HOME/.meridian/sandbox, $HOME/.meridian/sandbox/run.sh, $HOME/meridian-sandbox/gen
- Functions (1): b64
- Settings (3): VERSION = 3; TEXT = [; INSTALL = "S=\"$HOME/.meridian/sandbox/run.sh\"\n" +

## Model Lab

### apps/chat/web/model-lab.js (780 lines)

```text
MODEL_LAB  model-lab.js: Chat's Model Lab (3.0.00). Which model is better at what, measured on this phone.

   Speed   a live test against the model that is loaded (llama-server on 8080, through Core's work service, streamed): a live
           strip with the phase, the tokens as they come, generation tok/s, the phone's temperatures and Heat Guard; at the
           end prompt processing and generation measured apart, and where the time went (prompt vs answer).
   Tests   every answer checked by code, never by a model:
             tools    20 prompts, scored on the right tool AND exact arguments, with 10 tools and again with 40 (30 extra
                      distractor tools): a model that holds at 40 can be trusted with many tools. Seconds per call and the
                      answer's length are kept too: on a phone the answer's length often costs more than the prompt.
             code     5 functions, run against their unit tests in Termux (python3)
             json     5 strict JSON answers, values checked
             follow   5 instructions with a checkable rule (all capitals, exactly 3 bullets, a number only...)
             context  a code word hidden at 25, 50 and 75 % of a long text
           A scorecard per model and "best for" per category. Each result is also a learner outcome for Core (learner chat,
           action model:<test>), so the Concierge and the Reasoner know which model to use for what.
   Store   Hugging Face's GGUF models (the existing search and download into Termux), with what this phone measured
           next to each one, and the best model on this phone per category on top.
   Results imported from earlier runs on this phone (the 10 / 40 tool test, 21 Nov 2026) are marked "imported".
   Index   3.0.32 the Meridian Index: the same five tests twice on the same model, the model alone and the model with
           Meridian around it, so the number says what the system adds, not only what the weights know:
             tools    alone: all 40 tools; Meridian: the request picks its 6 likeliest tools first (words of the request
                      against each tool's name and description), as Chat gives a model only the tools that fit
             code     alone: one answer; Meridian: the failing test's output goes back once and the fixed answer runs
                      again (Meridian's fix loop)
             json     alone: asked for JSON; Meridian: llama-server holds the answer to a JSON schema of the keys and types
             follow   alone: one answer; Meridian: the rule is checked by code and, when it was broken, asked once more
                      with the rule named
             context  alone: the whole long text; Meridian: the 3 passages that share the most words with the question
                      (Meridian reads through search, not by holding everything)
           The index is the mean of the five pass rates, 0 to 100, alone and with Meridian, with what was measured
           (model file, GPU, date) and a report to copy, so anyone can run the same tests on the same model.

   window.ModelLab: body(), wire(), badge(name), score helpers for the tests (scoreTool, checkFollow, checkJson, sse).
```

- Uses (5): MeridianLive, MeridianMind, MeridianSandboxRun, MeridianWatch, MeridianWork
- TCP ports (2): 8080, 8084
- Home paths (8): $HOME/meridian-index, $HOME/meridian-sandbox/gen/run-, ~/.meridian/sandbox/run.sh, ~/answer.txt, ~/meridian, ~/models, ~/notes.txt, ~/site
- Links (4): http://127.0.0.1, http://127.0.0.1:8080, https://example.com/docs, https://kukirin-ui.github.io/meridian-site/
- Buttons (10): Copy the report, Index vs size, Index vs speed, Run every test, Run the Meridian Index, Run the live speed test, Save JSON, Save Markdown, Save picture, Stop
- Functions (64): b64, badge, best, board, boardList, body, cell, chat, checkFollow, checkJson, code, codeOf, debugView, esc, filler, fn, gX, gpu, indexCard, indexCat, indexRun, lab, labHtml, ladder, lastNum, liveHtml, models, norm, outcome, paintLive, passages, pick, picture, post, ready, repaint, report, runCode, runPy, sandbox, save, saveFile, scatter, scoreTool, scorecard, seats, shortlist, simple, slug, spark, speed, speedCard, sse, start, stop, temps, toolCall, toolScore, tools, typeOf, unb64, val, wire, words
- Settings (15): CATS = [["tools", "Tools"], ["code", "Code"], ["json", "JSON"], ["follow", "Instructions"], ["con; BASE = "http://127.0.0.1:8080"; IMPORTED = {; SPEED_PROMPT = "Write a long, detailed guide about keeping a phone cool while it runs a local language mo; CORE_TOOLS = [; EXTRA_TOOLS = [; TOOL_CASES = [; CODE_CASES = [; JSON_CASES = [; FOLLOW_CASES = [; ALL_TOOLS = CORE_TOOLS.concat(EXTRA_TOOLS); RULE_TEXT = { caps: "every letter must be a capital letter", bullets3: "exactly 3 lines, each starting; MATH_CASES = [; ICATS = [["tools", "Tools (40)"], ["code", "Code"], ["json", "JSON"], ["follow", "Instructions"],; INDEX_V = "v1"

## Online model and cluster

### apps/chat/web/cluster-switch.js (583 lines)

```text
Meridian cluster switch. One small pill on the screen; tap it to see the cluster, edit its phones and turn it on or off.
   Used by Meridian Chat (Parallel keeps a copy of this file but does not load it). Needs the Termux link the app already has
   (MeridianPhone.writeFile / readFile). Nothing runs in the background: state is read when the sheet opens and after a press.

   Any phones: the person lists them (name, IPv4 host, port, free role, which suite apps that phone runs) and picks the master,
   the phone whose Termux runs the fabric daemon. No phone model is special: the name is only a label the person types.
     ~/.meridian/nodes.json  {"version":1,"master":"id","nodes":[{"id","name","host","port","role","apps":[...]}]}  (this sheet)
     ~/.meridian/nodes.txt   "id host port" lines, the format meridian_fabric already reads (written from nodes.json)
   If nodes.json is missing and nodes.txt exists, nodes.txt is imported (the master then has to be picked).
   ON/OFF writes the word to ~/.meridian/power.req; the daemon applies it and writes ~/.meridian/fabric.state (read back here,
   with its heartbeat checked so an old file from a stopped daemon does not count as an answer).
   Fail-safe: ON is refused (nothing written) with an empty or invalid list, no master, or no live fabric. A phone that is down
   shows as down (DEGRADED). Nothing here touches Chat's chats, models or settings: the local suite works the same, on or off.
   route(job) says which listed phone would take a job by its role and declared apps, or that this phone does it itself.
   It does not send the job: the cross-phone transport is not wired in the apps yet.
```

- Exports (1): MeridianClusterSwitch
- Uses (1): MeridianRoster
- TCP ports (1): 9001
- Home paths (7): $HOME/.meridian, ~/.meridian/cloud.json, ~/.meridian/fabric.state, ~/.meridian/keys.env, ~/.meridian/nodes.json, ~/.meridian/nodes.txt, ~/.meridian/power.req
- Functions (54): checkNode, cleanLine, close, css, doClearBackup, doMaster, doRemoveNode, doSaveModels, doSaveNode, dotClass, ensurePill, esc, fmt, fold, formView, listProblem, live, loadNodes, modelState, modelsView, nameOf, nodeUp, normNode, open, paintPill, parseEnv, phone, phonesView, planLines, planText, problem, rawRead, rawWrite, readState, readStateSafe, readText, refresh, route, saveModels, saveNodes, sel, setPower, slug, start, stripExit, tag, tr, txtFor, validIp, validKey, view, watchPill, writeReq, writeText
- Settings (3): DIR = "$HOME/.meridian", REQ = DIR + "/power.req", STATE = DIR + "/fabric.state",; STALE_MS = 15000, MAX_NODES = 64; APP_IDS = ["core", "chat", "gaming", "parallel", "nullcloud"],

### apps/chat/web/connectors.js (132 lines)

```text
Meridian Chat connectors: outside services you sign in to with your own token.
   - GitHub: browse a repository (public ones without a token) and add a file to your message; a token adds private
     repositories and a higher rate limit. Read only: nothing is written to GitHub.
   - Hugging Face: a token for gated and private models; Local models sends it with downloads.
   - Web search lives in its own sheet (chat.js, "web").
   Tokens stay on this phone in Chat's settings (X.conn) and go only to the service they belong to.
```

- Exports (1): MeridianConnectors
- Uses (1): MeridianLinks
- Links (2): https://api.github.com, https://huggingface.co/api/whoami-v2
- Buttons (2): Download models, Remove token
- Functions (10): attach, conn, enc, ghBody, ghFetch, hfBody, on, openRepo, parse, wire
- Settings (1): MAX_TEXT = 400000

### shared/web/meridian-openai-contract.js, shared (27 lines)

```text
OpenAI-compatible completion envelope guard: shape checks only, never semantic validation.
```

- Exports (1): MeridianOpenAIContract
- Uses (1): MeridianSchemaRuntime

## Models and endpoints

### apps/chat/web/adapters-page.js (155 lines)

```text
Chat · Adapters (3.0.00): the monitor for the 14 LoRA adapters on Chat's model server.
   Per adapter: status (trained file on the phone, loaded on the running model, or missing so the base answers), uses in the
   last 7 days and by which app, success rate (commands, files and Parallel's code tasks that passed or failed), a
   14-day trend, where it breaks (the newest failures with their error), and what it knows (the training data it was built
   from: rows, items, cards, top branches, from Download/meridian-train/knowledge_<slot>.json).
   Events: every app logs to Core's evr.adapter (MeridianAdapters.note/outcome); Core keeps the newest 100, so this page
   folds them into Chat's own history (localStorage, a year at most, 20 000 events at most) each time it opens.
   Chat's own events also land here directly (window.__adapterNote), so the page works without Core too.
   Uses Chat's globals: X, esc, paint, termuxRun, trainAll, meshModels, toast.
```

- Exports (1): MeridianAdapterPage
- Uses (1): MeridianAdapters
- Typed ports (1): evr.adapter
- Home paths (2): $HOME/meridian-train, $HOME/storage/downloads/meridian-train
- Buttons (1): Refresh
- Functions (11): ago, body, files, fold, knowLoad, load, ring, save, spark, stats, wire
- Settings (1): KEY = "meridian-adapter-hist", SEEN = "meridian-adapter-seen", DAY = 86400000

### apps/chat/web/autotune.js (500 lines)

```text
Meridian Chat 3.0.00: Auto-tweak. Measures, on this phone, every sensible way to run the model the owner picks, with the
   llama.cpp that is already installed (no rebuild; clocks are only read, never written), and shows each test as it runs.
   1. Detect: SoC, cores per cluster (cpuinfo_max_freq) and the cap Android puts on them now (scaling_max_freq), CPU
      features (SME2), RAM, the build's devices (llama-server --list-devices) and GPU name (vulkaninfo).
   2. Tests, one llama-bench job each (-p 512 -n 64, -o jsonl), so every result appears on the screen at once:
      A. placement: the owner's settings, the published setup for this SoC (soc-presets.js, as one more candidate, never
         applied untested), CPU on each core group (fastest cluster, fastest two, ... all, PocketPal's 80% rule), GPU with
         2 and 4 threads, CPU+GPU split.
      B. the grid on the best 2 placements (Smart) or on every placement (All combinations): flash attention off/on,
         ubatch 128/256/512 (64 too on Xclipse), SME2 auto/off when the CPU has SME2.
      C. confirm: the top 3 and the owner's settings again, 3 repetitions each; only a confirmed win (3% or more) is applied.
   3. Before each test it waits (up to 60 s) for the phone to cool to its starting temperature + 3 °C (never above 42 °C
      when it started cooler), and marks a test throttled when the big cores' cap dropped below the cap at the start.
   4. Score: seconds for a typical turn, 800 tokens read + 256 written (800/pp + 256/tg, docs/claude_handoff_v1.md), the mean
      of an empty chat and one with 2048 tokens in it (3.0.32: llama-bench -d 0,2048).
   5. The winner is written to that model's settings (Tweaks › llama.cpp) with Undo. KV cache type is never lowered;
      context only grows, to the largest that fits free RAM.
   Method from llama.cpp's llama-bench (MIT; -o jsonl, -C masks), thread rules seen in Ollama (performance cores, PR
   #6264) and PocketPal (src/utils/deviceCapabilities.ts).
```

- Exports (1): MeridianAutoTune
- Uses (1): MeridianLive
- Termux packages (1): llama-cpp
- Home paths (4): $HOME/.meridian, $HOME/.meridian/autotune.err, $HOME/.meridian/bin, $HOME/.meridian/bin/llama-bench
- Buttons (5): All combinations, Auto-tweak, Stop, Undo, Use this
- Functions (54): args, bigCpu, binLine, binName, capOf, card, choices, clusters, coresMask, cur, decide, e, eta, firstErr, fitCtx, fresh, ghz, grid, groups, haystack, job, keepUndo, key, label, layers, markBest, mask, match, models, more, nglOf, pack, parseDetect, parseOne, picked, placements, rank, resolve, runAll, say, score, script, sideOf, smeLine, start, stop, stopped, store, ubs, undo, use, val, wire, write
- Settings (5): COOL_C = 42, COOL_MAX = 60; P_TOK = 512, N_TOK = 64, DEPTH = 2048, BENCH = "-p " + P_TOK + " -n " + N_TOK + " -d 0," + DEPTH; CTX_STEPS = [4096, 8192, 12288, 16384, 24576, 32768]; TEMP = 'T=0; DETECT = [

### apps/chat/web/embedding-search.js (40 lines)

```text
Meridian Chat: optional local semantic card search. Keyword search remains the fallback.
```

- Exports (1): MeridianEmbeddingSearch
- Uses (1): MeridianKnowledge
- TCP ports (1): 8086
- Links (2): http://127.0.0.1:8086/health, http://127.0.0.1:8086/search
- Functions (7): apply, boot, cacheGet, cacheSet, refresh, seen, setEnabled
- Settings (3): KEY = "meridian-search-embeddings-enabled-v1", enabled = true, state = { ready: false, index: fa; CACHE = new Map(), CACHE_MAX = 64; SEEN = "meridian-search-proxy-seen-v1"

### apps/chat/web/live-gadget.js (305 lines)

```text
Meridian Chat 3.0.32: the live window for every benchmark (Auto-tweak, Speed test, Model Lab, Meridian Index).
   Laid out after the owner's "Phone Performance" dashboard: CPU clusters with their clocks, the GPU clock, temperature with
   the heat guard, memory, and the numbers of the test that is running, as they come. Every number is read, none is made up:
   a reading the phone does not give (the GPU clock without root on many phones) says so.
   How the readings arrive: a Termux job only answers when it ends, so a benchmark runs detached (like Tweaks › Build) and a
   short job reads its files every POLL ms: the sampler's lines (S|...) and the test's own output (llama-bench's jsonl, one
   line per finished test). MeridianLive.run(script, opt) does that and resolves like termuxRun: { ok, out }.
     MeridianLive.open({ title, model, mode: "bench"|"tokens" })   show the window
     MeridianLive.test({ label, side, bin, n, tot, eta, stage })     the test that runs now
     MeridianLive.result({ label, side, bin, pp, tg, pp2, tg2, err }) a finished test
     MeridianLive.tokens({ phase, k, n, cat, tokens, tps, ttft, pass }) Model Lab / Index while they answer
     MeridianLive.done(msg)                                           the run ended (the window stays until closed)
     MeridianLive.run(script, { onOut(lines), max })                  a detached job with live readings
     MeridianLive.sensors(on)                                         the sampler alone (Model Lab, Index)
     MeridianLive.polling()                                           a read job is in flight (termuxRun waits for it)
```

- Exports (1): MeridianLive
- Uses (1): MeridianWatch
- Home paths (1): $HOME/.meridian/live
- Buttons (1): Stop
- Functions (24): b64, blank, chip, close, clusters, css, e, feed, html, mmss, mount, open, outLines, paint, push, quick, ring, run, sensors, spark, stop, termLine, termPush, wire
- Settings (4): SAMPLER = [; KILL = 'cd ' + LIVE + ' 2>/dev/null; CRASH = /(Segmentation fault|Aborted|device lost|VK_ERROR_DEVICE_LOST|failed to load model|error l; RUN = null, lastStopped = false

### apps/chat/web/model-cards.js (22 lines)

```text
Meridian Chat 3.0.00: what each model family's makers recommend, kept out of chat.js (which names no model). One entry per
   family, matched on the model's file or name; a family that is not listed gets nothing and llama-server's defaults run.
   Sampling per request (llama-server /v1/chat/completions: temperature, top_p, top_k, min_p, presence_penalty):
     Qwen3 / Qwen3.5 (model cards, "Best Practices"): non-thinking general tasks temperature 0.7, top_p 0.8, top_k 20, min_p 0,
     presence_penalty 1.5 (small Qwens repeat themselves without it); thinking for code temperature 0.6, top_p 0.95, top_k 20,
     min_p 0, presence_penalty 0.
   MeridianModelCards.sampling(fileOrName, think) -> {} or the values.
```

- Exports (1): MeridianModelCards
- Functions (1): sampling
- Settings (1): CARDS = [

### apps/chat/web/moe.js (127 lines)

```text
Meridian Chat 3.0.32: MoE models and the Master (Tweaks › Pipeline).
   A mixture-of-experts model keeps most of its weights in experts and uses only a few per token, so a file far bigger than
   the phone's memory can run: attention and the shared weights stay in real RAM (and on the GPU), the experts stay in the
   file and are read as needed (llama.cpp --cpu-moe; mapped memory). What decides if it fits is the part that must stay in
   RAM, not the file size.
     info(m)   from the GGUF: experts, experts used per token, total and active parameters, the experts' share of the file
     probe()   one Termux read: real RAM, RAM Plus (swap: its own category, never counted as RAM), free storage
     tier(p)   50 GB of MoE files when the phone has the memory and storage for it, else the smaller 20 GB tier
     fit(m, p) the file within the tier, and the part that must stay in RAM within the real-RAM budget (6 GB: the rest of the
               phone keeps running); RAM Plus is never counted for it. Experts read from storage, or held in memory where
               RAM Plus may take the cold ones (the owner's choice, measured by Auto-tweak), never the attention part.
     master    the advanced engine: the MoE model picked as Master answers every turn while it runs. When it is not active
               (none picked, its file missing, it does not fit, or it failed to start in the last 10 minutes) the model on
               line 1 answers, as before, and the family status says so once.
   Nothing here sets threads, cores or GPU layers: they stay the owner's (Tweaks › llama.cpp).
```

- Exports (1): MeridianMoE
- Uses (1): MeridianWatch
- Home paths (1): $HOME/models
- Functions (16): active, card, css, e, failed, fit, gb, info, kvMB, masterModel, parse, probe, route, st, tier, wire
- Settings (2): REAL_BUDGET_MB = 6144, TIER_BIG = 50, TIER_SMALL = 20, FAIL_MS = 10 * 60000; PROBE = 'awk \'/^MemTotal:/{t=$2}/^MemAvailable:/{a=$2}/^SwapTotal:/{s=$2}/^SwapFree:/{f=$2}END{pr

### apps/chat/web/phone-page.js (847 lines)

```text
Meridian Chat: the Phone page. One page for this phone and the local model:
   - names and sensors come from Meridian Core (its helper reads getprop and /sys/class/thermal); nothing is guessed
     before Core answers;
   - Heat Guard pauses the local model at a limit and Safeguard resumes it (Termux owns llama-server, so Termux sends the
     STOP and CONT signals); with Safeguard off the answer stops instead;
   - CPU clusters as the kernel lists them (one per cpufreq policy): ticked clusters are where llama-server runs
     (Termux starts it with taskset);
   - memory, the model that answers, every llama.cpp setting of that model, and Fit check as a sub-page;
   - Pipeline (2.6.13): the fix ladder for Parallel's Diagnose: fixer (8080), helper (8081), judge (8082) (chat.js);
   - Speed test of the model in focus and of every ladder model, with the last result next to it.
   It uses Chat's own state and helpers (chat.js); it adds no second store.
```

- Uses (8): MeridianAutoTune, MeridianEmbeddingSearch, MeridianMind, MeridianMoE, MeridianPorts, MeridianSearchModel, MeridianSpeed, MeridianTelemetry
- Typed ports (2): prm.suite, tlm.phone
- Termux packages (1): util-linux
- Home paths (2): $HOME/.meridian/bin/meridian-embedding, $HOME/models/Qwen3-Embedding-0.6B-Q8_0.gguf
- Buttons (11): Ask about this phone, Build / resume index, Fit check, Load all now, Open Meridian Core, Refresh status, Release RAM, Restart 1 with the new settings, Restart with the new settings, Start search services, Stop
- Functions (80): addFound, adoptGuard, advDrawers, advHtml, apZone, backendName, body, card, cel, clkText, clustersCard, coreSet, coreStr, dcard, deviceCard, deviceName, embeddingSearchCard, fitPage, focus, focusCard, focusOpt, focusRun, focusScript, foundList, gpuStat, gpuText, grp, guard, guardCard, guardSet, guardStart, guardStop, guardToCore, hasCore, kindOf, liveHtml, liveMode, liveTick, liveWanted, llamaCard, llamaGroups, llamaModel, mLabel, maxOf, memCard, memHtml, mindApi, missingNote, modelCard, modelUp, modelsCard, needLocal, open, page, pct, pipeCard, qOf, range, readCore, readLocal, report, sec, sensHtml, setSlot, shortQ, signal, slotModel, slotOf, slotState, slotUp, socName, speedHtml, sw, sweepHtml, temps, tempsHtml, tick, tlm, wire, zonesNow
- Settings (12): PROPS = ["ro.product.marketname", "ro.product.vendor.marketname", "ro.config.marketing_name", "ro.; NAME_ONLY = 'echo "PROP|' + PROPS.map(function (p) { return "$(getprop " + p + ")"; READ = 'echo "PROP|' + PROPS.map(function (p) { return "$(getprop " + p + ")"; HAL_TYPE = { 0: "cpu", 1: "gpu", 2: "batt", 3: "skin", 9: "npu", 13: "soc" }; KEYS = [["batt", "Battery", "bat"], ["cpu", "CPU", "chip"], ["gpu", "GPU", "gpu"], ["ap", "AP", "; RANGE = { heat: { batt: [30, 65], cpu: [50, 100], gpu: [50, 100], ap: [45, 95] }, safe: { batt: [2; LIVE = [["model", "While a model runs"], ["always", "Always"], ["page", "Only on this page"]]; FOCUS_KEEP = ["com.termux", "com.termux.api", "com.termux.x11", "com.termux.boot", "com.android.systemu; FOCUS_GMS = ["com.google.android.gms", "com.google.android.gsf", "com.android.vending"]; FOCUS_EXTRAS = ["com.samsung.android.bixby.agent", "com.samsung.android.app.spage", "com.samsung.android.; ADV_HEADS = [["Memory and speed", "a-mem", "lock, map, MoE, cache"], ["Sampling", "a-samp", "temperatu; SECS = [["models", "Models"], ["run", "llama.cpp"], ["search", "Search model"], ["build", "Build"

### apps/chat/web/ports-page.js (216 lines)

```text
Meridian Chat 3.0.33: Tweaks › Ports. Every model port is its own pod in Termux, ~/.meridian/ports/<port>/:
     bin/        that port's own llama.cpp (llama-server, llama-bench; static, so two builds never share a .so). None: the
                 Termux package runs it, as before.
     build.json  which build preset it is (key, preset, commit, when)
     ensure.sh   run at every start of the port (Chat's seats and Core's search starter): the pod's build matches the
                 port's build preset, else it is copied from ~/.meridian/builds/<key> (built once per preset, shared by
                 the ports that use it), else that build starts in the background, one build at a time; the start goes
                 on with what is there and the next start uses the new build. A failed build is not retried by a start,
                 only by Build now.
     env         that port's driver and switches (sourced after the family ones, so the port's own win): Android's driver,
                 or RADV for Xclipse through a Khronos loader kept in ~/.meridian/drivers (nothing installed globally, so the
                 other ports keep Android's driver)
   Roles (the model in each is the owner's choice):
     8080 Seat 1 · Master: the MoE or any model, real RAM; its file mapped (mmap), never locked
     8081 Seat 2 · Worker: Doctor, Fixer, code, Labs while it waits; the backup when Seat 1 is down
     8082 Seat 3: a helper or judge next to the search model
     8085 Search model: Core's embedding model (its starter reads this pod too)
   Live, per port, read from /proc (never estimated): the process, its memory in RAM (anonymous: KV and buffers) and mapped
   from the file (the weights), swap, and page reads from storage per second (on a MoE these are its experts coming in).
   chat.js llamaEnv(tu, port) adds the pod to every start of that port.
```

- Exports (1): MeridianPorts
- TCP ports (4): 8080, 8081, 8082, 8085
- Termux packages (1): unzip
- Home paths (8): $HOME/.meridian/builds, $HOME/.meridian/builds/, $HOME/.meridian/builds/.lock, $HOME/.meridian/drivers, $HOME/.meridian/ports/, ~/.meridian/builds/, ~/.meridian/drivers, ~/.meridian/ports/
- Buttons (2): Build now, Rebuild
- Functions (22): b64, bline, buildCfg, card, dir, e, ensure, env, key, known, label, mb, parse, profile, refresh, role, setProfile, statusScript, useDriver, wire, writeEnsure, xs
- Settings (5): ROLE = { 8080: { cores: "6-9", threads: 4 }, 8081: { cores: "2-5", threads: 4 }, 8082: { cores: "; PORTS = [; DRV = "$HOME/.meridian/drivers", RADV = DRV + "/radv-xclipse", KHR = DRV + "/khronos"; PROFILES = [["gpu", "GPU build (Vulkan)"], ["cpu", "CPU build (no Vulkan)"], ["mine", "My Build setti; DEF = { 8080: "gpu", 8081: "gpu", 8082: "cpu", 8085: "cpu" }

### apps/chat/web/search-model.js (160 lines)

```text
Meridian Chat 3.0.32: Tweaks › Search model. Core's own small model (Qwen3-Embedding-0.6B in Termux, port 8085, with the
   vector-search proxy on 8086) is what finds things by meaning: Core's knowledge, the Fixer's retrieval. It runs on this
   phone's hardware like any model, so it has its own settings, its own Auto-tweak and an On/Off that Core honours.
   The settings live in Termux at ~/.meridian/search.conf (KEY=value lines; Core's starter reads them with sed, never runs
   them): off, threads, cores (taskset list; default 0-5, the small cores, so a chat model keeps the big ones), ctx, batch,
   ubatch, ngl, bin. Apply writes the file and starts the model again with Core's own starter (the same text as
   knowledge/pack/scripts/search-up.sh, kept equal by tests/searchmodeltest.js). Off stops both servers; Core then leaves
   them off (it looks again every 30 minutes, and On here starts them at once).
   Auto-tweak: llama-bench -embd 1 -p 512 -n 0 on each core cluster (all its cores and half), on the GPU, then batch sizes on
   the best; every result is a choice with Use this, nothing is applied by itself.
```

- Exports (1): MeridianSearchModel
- Uses (3): MeridianAutoTune, MeridianLive, MeridianWatch
- Home paths (6): $HOME/.meridian, $HOME/.meridian/search-up.sh, $HOME/.meridian/search.conf, $HOME/models/Qwen3-Embedding-0.6B-Q8_0.gguf, ~/.meridian/search.conf, ~/models
- Links (2): http://127.0.0.1:$1/health, http://127.0.0.1:$EP/v1/embeddings
- Buttons (6): Apply, Auto-tweak, Check, Off, On, Use this
- Functions (17): apply, b64, bench, card, cfg, check, clean, confText, css, e, field, int, rank, run, tune, use, wire
- Settings (4): STARTER = "#!/data/data/com.termux/files/usr/bin/bash\n# Meridian 3.0.15: start search by meaning an; MODEL = "$HOME/models/Qwen3-Embedding-0.6B-Q8_0.gguf"; DEF = { off: false, threads: 2, cores: "0-5", ctx: 2048, batch: 2048, ubatch: 2048, ngl: 0, bin:; STOP = 'for p in $(pgrep -f "llama-server .*--port 8085" 2>/dev/null)

### apps/chat/web/soc-presets.js (58 lines)

```text
Meridian Chat 3.0.00: per-SoC starting points for Tweaks › Build › Auto-tweak (autotune.js), from public llama.cpp
   results. Rule: no number is made up. A value is either taken from the linked source (its "src" says which), derived by a
   stated rule ("rule"), or left to the short on-phone sweep ("sweep" / absent = Chat's default). Every entry still gets a
   seconds-long confirm bench on the phone before anything is applied, and the owner can undo it.
   match: tested against "ro.soc.model ro.hardware ro.board.platform | GPU name" (lower case). ctx is never a fixed number:
   Chat picks the largest context that fits the phone's free RAM (as llama-server --fit does), so it is "fit" everywhere.
   Sources were read on 2026-11-24.
```

- Links (11): https://github.com/Ishabdullah/OpenCL-S24-Ultra, https://github.com/ggml-org/llama.cpp/blob/master/docs/backend/OPENCL.md, https://github.com/ggml-org/llama.cpp/discussions/10879, https://github.com/ggml-org/llama.cpp/discussions/23736, https://github.com/ggml-org/llama.cpp/issues/7351, https://github.com/ggml-org/llama.cpp/pull/28531, https://github.com/greyoak111/cccodroid-components/issues/47, https://github.com/ollama/ollama/pull/6264, https://huggingface.co/datasets/vovaxa44/snapdragon778g-llama-cpp-opencl-bench, https://jonathansblog.co.uk/running-local-llms-on-android-with-llama-cpp-in-termux, https://tokatlas.github.io/hardware/dimensity-9400/

### apps/chat/web/speed-predict.js (76 lines)

```text
Meridian Chat 3.0.00: how fast a model will write on THIS phone, before it is loaded or downloaded.
   The method of Magnitude's generation-performance estimate (magnitudedev/magnitude, design/icn/performance-estimation.md,
   Apache 2.0): writing one token is bound by the bytes it reads, so a step's time is those bytes over the speed the machine
   streams them at. That speed is measured, never taken from a spec sheet: every speed this phone has really shown (a speed
   test, an Auto-tweak result, a fit test) times the bytes that model reads per token gives the phone's effective streaming
   speed, per backend (CPU, GPU, CPU+GPU); the median of those is the phone's figure. Any model's prediction is that figure
   over its own bytes per token.
   Bytes per token: a dense model reads all its weights; a mixture-of-experts model reads everything but its experts plus
   only the k of E experts the router picks (expert_count / expert_used_count from the file; a name like 35B-A3B as a
   fallback), which is why a big MoE can write as fast as a small dense model.
   Plain decode at a short context: prompt reading, long-context attention and speculative decoding are not in it.
   MeridianSpeed.predict(m[, backend]) -> null or { tg, measured, basis, backend }.
```

- Exports (1): MeridianSpeed
- Functions (11): at, bytesPerToken, cls, current, figure, fits, layers, median, ngl, points, predict
- Settings (1): NAME = { cpu: "CPU", gpu: "GPU", hybrid: "CPU+GPU" }

### apps/chat/web/storage-page.js (157 lines)

```text
Chat · Storage (3.0.00): the phone's files from inside the app, through Termux (so it reaches everything Termux can:
   its home, ~/storage/shared = the phone's storage, Download, DCIM, the models).
   Top: free space (Termux home and phone storage). Places: Home, Download, Models, Meridian, Phone, Camera, Documents,
   Trash, plus two smart lists: Big files (over 50 MB) and Recent (changed in the last 3 days). A filter box narrows the
   list; "Find" searches by name under the current place. Each row: size and date. A file opens a card with Read,
   Attach to chat, Copy path, Rename, Move, Duplicate and Delete. Delete moves to ~/.meridian/trash (Restore brings it
   back; only "Empty trash" deletes for good, after a confirm). Every path goes to the shell single-quoted.
   Uses Chat's globals: termuxRun, toast, paint, esc, svg, onPicked, mfConfirm.
```

- Exports (1): MeridianStorage
- Home paths (2): ~/.meridian/trash, ~/storage/shared
- Buttons (13): Attach to chat, Back, Copy path, Delete, Duplicate, Empty trash, Find, Move, Read, Refresh, Rename, Restore, Up
- Functions (15): act, body, card, date, go, kind, list, open, parse, q, run, short, size, spaceLoad, wire
- Settings (3): HOME = "/data/data/com.termux/files/home"; TRASH = HOME + "/.meridian/trash"; PLACES = [

### apps/chat/web/tweaks-pro.js (417 lines)

```text
Meridian Chat 3.0.00: Tweaks › Build, Drivers and Presets (phone-page.js shows them as sections of Tweaks).
   Build   llama.cpp from source in Termux with every switch upstream has that matters on a phone, in categories: source,
           toolchain (CMake, Ninja or Make, clang, ccache, LTO), CPU (native, ARM architecture, KleidiAI and SME2, repack,
           OpenMP, all variants), Vulkan and SPIR-V (glslc from shaderc, validation, debug), OpenCL for Adreno, server and
           HTTPS, the programs to build, sanitizers. The exact commands are shown before they run. The build runs detached in
           Termux (it takes many minutes), its log and state are read while the page is open; "Run my build" puts the result
           in front of the package for every model start and speed test (chat.js llamaEnv).
   Drivers the Vulkan driver (Android's own, Mesa Turnip for Adreno, Mesa's wrapper) and llama.cpp's runtime switches,
           written to ~/.meridian/env and ~/.meridian/vk_icd, read by every start.
   Presets every setting of the model in focus, the build, the drivers, Heat Guard and Focus, saved under a name and loaded
           in one tap; built-in starting points; export and import as text.
   Upstream names checked against llama.cpp's build docs and ggml/CMakeLists.txt (2026-11).
```

- Termux packages (1): x11-repo
- Home paths (13): $HOME/.meridian, $HOME/.meridian/bin, $HOME/.meridian/bin/llama-bench, $HOME/.meridian/build, $HOME/.meridian/drivers/radv-xclipse, $HOME/.meridian/env, $HOME/.meridian/env.new, $HOME/.meridian/use_build, $HOME/.meridian/vk_icd, ~/.meridian/bin, ~/.meridian/env, ~/.meridian/vk_icd, ~/llama.cpp
- Links (1): https://github.com/ggml-org/llama.cpp
- Buttons (5): Copy the newest, Import, Load, Refresh, Save
- Functions (28): all, apply, b64, buildPage, capture, cfg, clean, cmakeArgs, cmpModel, compare, drawer, driversPage, e, envScript, field, home, launch, packages, parse, presetsPage, problems, q, refresh, saved, schedule, script, statusHtml, wire
- Settings (8): BLD = "$HOME/.meridian/build"; CATS = [; DRIVERS = [["system", "Android's own driver", "vulkan-loader-android: the phone's Vulkan driver (Adr; RUNENV = [; SAFE = /^[\w@:\/.~+=,-]*$/; STATUS = "cat " + BLD + "/state 2>/dev/null || echo NONE\necho ---\ngrep -E '^(STEP|COMMIT|NOTE|Ins; RUN_KEYS = ["backend", "threads", "ngl", "ctx", "b", "ub", "fa", "ctk", "n", "think", "extra", "cores; BUILTIN = [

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

### apps/chat/web/cognitive.js (256 lines)

```text
Meridian Chat · Cognitive Engine (3.0.00). Chat's own learner on the suite's Learning Kernel; no model needed.

   Intelligence Router: every message is classified (conversation, question, research, code, diagnosis, task, writing) by an
   online naive Bayes over words and the message's shape (a question mark, code, an error, a link, an order, its length).
   It starts from a small seed in English and Croatian and learns from you: tap the route chip under an answer to correct it.
   Each correction is also an outcome for Core (learner "chat"), so the suite's Mind knows how well Chat routes.

   The route decides a plan: how much of Core's knowledge to bring, whether to search the web, which model slots fit
   (1, 1+2, 1+2+3). The slots are only a suggestion: you choose models.

   Context Engine: brings Core's knowledge into the prompt inside a budget. Cards come from the mirror (in-process, no wait);
   documents and passages come from Core's full-text search when the route needs them. Each line carries its trust label, so
   the model weighs a tested fix above a guess. Duplicates of what the prompt already holds are left out.

   window.ChatMind: route(text), context(text, route, budgetChars, already), chips(message, index), correct(index, intent),
   INTENTS, LABEL.
```

- Uses (1): MeridianMind
- Functions (25): add, answerFromKnowledge, atom, betaS, calc, chips, context, correct, coverage, esc, features, fresh, gammaS, kaArms, knowledgeResult, learn, model, mul, num, pow, route, sameQuestion, save, settled, toks
- Settings (13): INTENTS = ["chat", "question", "research", "code", "diagnose", "task", "write"]; LABEL = { chat: "Conversation", question: "Question", research: "Research", code: "Code", diagnose; PLAN = {; SEED = {; GREET = /^(hi|hello|hey|yo|bok|hej|ej|hvala|thanks|thank you|ok|okay|lol|good (morning|night|eveni; IMPER = /^(make|build|create|install|set ?up|run|start|stop|clean|delete|add|configure|napravi|ins; ERR = /(error|exception|traceback|failed|failure|exit code|segfault|crash|denied|not found|canno; CODE = /```|\b(def|function|class|import|const|let|var|return|#include|public static)\b|[{}; WRITE = /\b(write|draft|compose|blog|article|essay|story|email|report|readme|napiši|članak|blog|es; RESEARCH = /\b(research|compare|sources|papers|latest|newest|benchmark|istraži|usporedi|izvori|najnov; MIND_CUT = 0.5; MIND_HIT = 0.5; KAKEY = "chatMind.kanswer.v1", KA_INTENTS = { question: 1, diagnose: 1 }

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

### shared/web/one-tree.js, shared (5 lines)

```text
One Knowledge Tree v6 (APEX-ENGINEER, edition 6.0, 1 November 2026). Generated by make_onetree.py.
```


### shared/web/skill-cards.js, shared (4 lines)

```text
Generated from skills-workspace/ for Meridian Chat v19.
```

- TCP ports (1): 8080
- Links (1): http://127.0.0.1:8080/v1

### shared/web/skill-trees.js, shared (3 lines)

```text
Card bodies load one file at a time from skills-workspace/.
```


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

### shared/web/meridian-tools.js, shared (71 lines)

```text
MERIDIAN_TOOLS  meridian-tools.js: the family's tools for models, one list (3.0.00, pinned per app).

   Meridian's own actions, as OpenAI-style tools (the form llama-server takes with --jinja, the same form Chat's Model Lab
   tests): every model that can call tools gets the same list, in the same order (a fixed order keeps llama-server's prompt
   cache warm). A tool call is not run here: it becomes the block a model would otherwise write (```termux, ```file,
   ```build), so it runs through the one path that already exists, with its holds and checks, through Core:
     run_command    -> ```termux       Chat's Me mode / Run (destructive commands wait for the owner's tap)
     write_file     -> ```file <path>  checked in the sandbox, the old file backed up first
     build_program  -> ```build <lang> Parallel writes, tests and delivers it (Core opens Parallel: MeridianBus.work)
   Which models get the list is measured, not assumed: Chat's Model Lab tool test (right tool with exact arguments).

   MeridianTools.list()            the tools, OpenAI form
   MeridianTools.toBlocks(calls)   tool_calls from an answer -> the blocks, as text ("" when none is one of these)
   MeridianTools.names             the tool names
```

- Exports (1): MeridianTools
- Uses (1): MeridianSchemaRuntime
- Functions (9): args, clean, ensureContracts, fn, outputValid, schemaFor, toBlocks, validate, validateCall
- Settings (2): LANGS = ["python", "bash", "javascript", "typescript", "c", "cpp", "go", "rust", "lua", "ruby", "w; LIST = [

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

## Chat main

### apps/chat/web/chat.js (4856 lines)

```text
Meridian Chat: the whole app in one script (index.html holds the kit, the family shell and the markup root).
   State: prefs (m-prefs), cfg (m-chat-cfg: online provider and seats), chats (m-chat-threads),
   X (mchat-v17: projects, instructions, memory, files, prompts, skills, the local mesh).
   paint() draws everything from state; bind() wires the drawn page. Native calls in: window.__meridianEvent,
   __meridianData, __coreAsync, meridianLinked, meridianMesh, mFamilyPrefsPull.
   All rights reserved.
```

- Uses (28): MeridianAdapterPage, MeridianAdapters, MeridianAurora, MeridianBoot, MeridianClusterSwitch, MeridianConnectors, MeridianCoreCard, MeridianData, MeridianDoctor, MeridianKnowledge, MeridianLang, MeridianLearn, MeridianLinks, MeridianLive, MeridianMind, MeridianMoE, MeridianModelCards, MeridianOffline, MeridianOpenAIContract, MeridianPorts, MeridianRoster, MeridianRouter, MeridianSpeed, MeridianStorage, MeridianTools, MeridianVoice, MeridianWatch, MeridianWork
- Typed ports (2): evr.adapter, prm.engine
- TCP ports (1): 8080
- Termux packages (7): com.meridian.chat, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming, llama-cpp, python, util-linux
- Home paths (51): $HOME/.meridian, $HOME/.meridian/backup/, $HOME/.meridian/bin, $HOME/.meridian/bin/llama-server, $HOME/.meridian/dict.py, $HOME/.meridian/engine, $HOME/.meridian/env, $HOME/.meridian/fit-req.json, $HOME/.meridian/keys.env, $HOME/.meridian/sandbox/, $HOME/.meridian/slots, $HOME/.meridian/spec-req.json, $HOME/.meridian/speed.err, $HOME/.meridian/use_build, $HOME/.meridian/vk_icd, $HOME/meridian-library/lessons, $HOME/meridian-library/lessons/, $HOME/meridian-library/manifest.json, $HOME/meridian-library/packs/, $HOME/meridian-qa, $HOME/meridian-train, $HOME/meridian-vpn.conf, $HOME/storage, $HOME/storage/downloads, $HOME/storage/downloads/meridian-qa, $HOME/storage/downloads/meridian-train, ~/.meridian, ~/.meridian/backup, ~/.meridian/backup/, ~/.meridian/engine/, ~/.meridian/env, ~/.meridian/fit-req.json, ~/.meridian/hf-dl.log, ~/.meridian/hf-dl.sh, ~/.meridian/keys.env, ~/.meridian/llama-helper.log, ~/.meridian/llama-judge.log, ~/.meridian/llama-server.log, ~/.meridian/sandbox/, ~/.meridian/spec-req.json, ~/.meridian/use_build, ~/.meridian/vk_icd, ~/.termux, ~/.termux/termux.properties, ~/meridian-library, ~/meridian-library/learned, ~/meridian-library/lessons, ~/models, ~/models/model.gguf, ~/recipe-forge.py, ~/storage/shared
- Links (35): http://127.0.0.1, http://127.0.0.1:8080/completion, http://127.0.0.1:8080/health, http://127.0.0.1:8080/v1, https://, https://api.cerebras.ai/v1, https://api.example.com/v1, https://api.groq.com/openai/v1, https://api.invalid/, https://api.mistral.ai/v1, https://api.openai.com/v1, https://api.search.brave.com/res/v1/web/search?count=5&q=, https://api.x.ai/v1, https://build.nvidia.com/settings, https://cloud.cerebras.ai, https://console.groq.com/docs/rate-limits, https://console.groq.com/keys, https://console.mistral.ai, https://console.x.ai, https://developers.openai.com/api/docs/pricing, https://docs.x.ai/developers/rate-limits, https://example.org/search?q=, https://forums.developer.nvidia.com/t/nvidia-nim-faq/300317, https://github.com/open-webui/open-webui, https://help.mistral.ai/en/articles/698531-why-am-i-hitting-api-rate-limits-and-how-do-i-increase-them, https://huggingface.co/, https://inference-docs.cerebras.ai/support/rate-limits, https://integrate.api.nvidia.com/v1, https://lite.duckduckgo.com/lite/?q=, https://openrouter.ai/, https://openrouter.ai/api/v1, https://openrouter.ai/docs/api-reference/limits, https://openrouter.ai/settings/keys, https://platform.openai.com/api-keys, https://searx.example.org
- Headings (1): $1
- Buttons (46): Add, Add file, Allow Termux, Android VPN settings, Attach, Back to results, Back to the list, Browse the recipe pack (' + packCount() + ' cards), Cancel, Check download, Copy, Copy command, Delete, Delete all chats, Download to Termux, Export training data (' + trainAll().length + '), Fit check, Forget, Get a key, Import from Meridian Family, Keep, Kept, Load OpenRouter models, Local, Local models, Look up a word, New project, No project, Official limits, Online, Online (BYOK), Open Termux, Refresh, Remove, Run, Save, Save current message, Save prompt, Save to Termux home, Show files, Support: kalyx.solutions@proton.me, Sync library, Undo, Up, Use, ‹ ' + esc("Models") + '
- Functions (344): aboutBody, aboutOwnBody, activeSeat, adapterBaseKey, adapterOwner, adapterRecency, adapterSwapLater, addModel, agentLine, anyRoleUp, anyStale, applyChrome, askInbox, autoSizeNext, b64ToBytes, benchCard, benchCfg, benchFmt, benchLast, benchLine, benchParse, benchRun, benchScript, bind, boxFind, boxKey, bpwOf, brName, brainState, brainSync, buildInbox, buildJob, builds, buildsSave, bySize, calcCheck, cancelTurn, cardBranch, cardSub, classifyRoleModel, cleanTermux, closeHelp, cmdBtns, contentBlocked, coreAdd, coreAnswer, coreAnswerNow, coreAnswerOnce, coreAsync, coreCheck, coreEars, coreGroups, coreHeard, coreLayoutHtml, corePending, coreRecord, coreResult, coreSweep, coreUpNow, ctxErr, ctxRestart, curChat, defaultJobs, dictLookup, dictText, dictWord, doctorBtn, doctorPlan, doctorResults, doctorSend, draftFind, draftFlags, draftFor, drawerHtml, dropOldBuiltins, errShort, esc, estTok, familyLine, familyOf, familySeat, fdel, fget, fitBackendName, fitBody, fitEstimate, fitReadMeta, fitSave, fitStore, fitTest, fitToContext, fixerModel, fixerStale, fmtSize, formatResult, formatRoleModel, fput, gb, ggufMeta, gpuName, haptic, hasKey, hfAuth, hfBody, hfCheck, hfCmd, hfDir, hfLink, hfParts, hfRepaint, hfScript, hfUrl, idb, installed, isEmbeddingModel, jobGiveUp, jobHint, jobName, jobPassed, jobRun, jobTrace, jobsOf, keyLine, killPort, kvLayers, learnFromReply, learnOverhead, learnedAll, lessonBranch, lessonsHtml, lessonsLoad, libIndex, line2For, linkLine, llamaEnv, loadCfg, loadChats, loadMode, loadPrefs, loadTermux, looksText, loraFor, md, meAutoCmd, meFileJob, meHold, meLog, meSafe, meWords, memOpts, meshAdapterSet, meshAdapters, meshChat, meshFreeRam, meshLevel, meshListBody, meshLoad, meshModels, meshName, meshNeed, meshNext, meshNgl, meshOpts, meshPath, meshRoute, meshRunsOn, meshScript, meshSplit, meshTs, meshTune, meshTuneFor, meshUsable, meshWeak, mindGate, modelOn, msgChars, needTermux, normalizeSeat, noteOverhead, nullcloudCommand, onlineBody, openBtns, openNewChat, openPack, openPkg, openTermuxFile, packCount, paint, paintLive, paramsFromMeta, paramsOf, parseDdgLite, parseLinks, phoneFacts, pick, pickKept, pickRecipes, pickSkills, pillText, pipeBench, pipeLoad, pipeModel, pipeState, pipeSync, portChip, portTune, proj, provById, provId, provInfo, provModel, provSelect, publishSeat, readPage, readPhone, realCtx, recurrentBytes, refreshKeyFlag, releaseRam, renderRoom, renderShell, replyLang, rescueCard, rescueLog, rescueSeat, ribbon, roleCompletion, roleModel, rolePort, roleScript, roleStale, roleStart, roleStop, rolesDown, roomBrief, roomTitle, routePick, runBuild, runTermux, samplingFor, saveCfg, saveChats, saveLessons, saveOnline, savePrefs, saveWebCard, saveX, sayHere, scanModels, seatBar, seatCards, seatName, seatProvSelect, seatsForTurn, setChoice, settingsBody, sheetWrap, shortModel, showHelp, shrinkImage, skillIndex, slotCall, slotFile, slotSaveBeforeKill, slotsOn, smallModel, smallTalk, smeEnv, smeMode, speakAnswers, specOpts, specParse, specTest, specVerdict, sq, srcName, srvThen, startTurn, startVoice, stepsHtml, stopVoice, stripEcho, stripHtml, svg, sweepParse, sweepRun, sweepThreads, syncLibrary, sys, tcDone, tcHtml, tcLinked, teacherAsk, teacherBackground, teacherSeat, teacherSeats, termuxBody, termuxFree, termuxJoin, termuxRun, termuxSafe, termuxText, termuxWhy, thinkFlags, tickTimer, toCoreEars, toast, toastEl, toks, toolsFor, trainAll, trainLog, trainOutcome, trainReward, trainSync, tuneSig, turnRole, turnThinks, uiKey, uiLang, uiRestore, uiSnap, uid, visibleText, vpnOk, wakeWrite, watchSay, webAsk, webBlock, webCopy, webEngine, webEngineName, webGet, webKeywords, webMayLeave, webSearch, webWanted, wireHf, wireProvLinks, workPort, xclipse, xferModel, xferRow, xsheetHtml
- Settings (1): BPW = [[/IQ1_S/i, 1.6], [/IQ1_M/i, 1.8], [/IQ2_XXS/i, 2.1], [/IQ2_XS/i, 2.3], [/IQ2_S|IQ2_M/i, 2

### apps/chat/web/meridian-family.js (144 lines)

```text
Meridian family roster and command catalog (Chat, 2026-11-13). The start of the command layer, not the whole of it.
   - roster(): which of the five apps are on THIS phone, read every time (MeridianFamilyUi.status from the family shell,
     else MeridianPhone.appInstalled). Nothing assumes all five are there.
   - catalog(): the named commands Chat can really use now, per app, with ready / why-not. What is not wired says so.
     Chat keeps no copy of Gaming's settings: Gaming owns them (a change from Chat will be a request on its cmd.gaming port).
   - answer(text): the typed commands Chat answers itself (family: apps, family: commands, core: status) and the plain
     "not installed / Core missing / not commandable yet" replies; null = not handled here (chat.js sends nullcloud:).
   - promptLine(size): the live roster and the commands for the model, so it only offers apps that are installed.
   - proposals(reply): RUN_COMMAND: lines a model wrote → buttons the person taps (and confirms); the model never runs them.
   Changing anything still goes through the person's tap and Core; Termux/agent commands keep their own yes.
```

- Exports (1): MeridianRoster
- Uses (2): MeridianClusterSwitch, MeridianData
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Links (1): https://example.org
- Functions (14): add, answer, app, catalog, catalogText, coreInfo, coreText, has, promptLine, proposals, roster, rosterText, state, yes
- Settings (5): APPS = [; SELF = "chat"; ALIAS = { obitelj: "family", family: "family", apps: "family", core: "core", chat: "chat", gaming:; NL_APPS = /^\s*(which|what)\s+(meridian\s+)?apps\s+(are\s+|do\s+i\s+have\s+)?(installed|here|on\s+th; RUN_RX = /^[ \t>*_`-]*RUN_COMMAND[*_`]*\s*:\s*[*_`]*\s*([a-z]+)\s*:?\s*([^`*\n]*?)[*_`]*\s*$/i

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

### apps/chat/web/index.html (543 lines)

- Exports (2): MERIDIAN_APP, MeridianBoot
- Functions (13): $, arm, dialog, dist, el, end, isText, kbSync, keepFocus, pressable, shorten, zoomGet, zoomSet
- Settings (3): APP = window.__FAM_APP || "app"; ZMIN = 0.65, ZMAX = 2.0, ZSTART = 0.8, KEY = "m-fs-zoom-" + APP; SHORT = { "API Platforms": "APIs", "Dashboard": "Dash", "Preferences": "Prefs" }
