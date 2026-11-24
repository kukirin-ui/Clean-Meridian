# Claude handoff v1 (2026-11-24, 22:50 Zagreb)

Branch `claude-progress` = `300-foundation` (d5999a4, "Version 3.0.00", the last tested state, also on `main`)
+ commit "Chat speed: SME2 on every thread, speculative decoding on by default, true memory estimate, chats kept on disk"
+ a WIP commit with the unfinished answer-speed fixes in `apps/chat/web/chat.js`
+ this file.

**Nothing on `claude-progress` past d5999a4 is release-ready.** With the WIP applied, `tests/agenttest.js` (1 failure) and
`tests/learntest.js` (6 failures) fail. Every other node test passed (assemble OK). `300-foundation` and `main` were not touched.

---

## 0. Update 2026-11-24, 23:30 Zagreb: answer speed done on claude-progress (not yet tested on the phone)

Commits on `claude-progress` after 9cebd6b:
- `c6e7147` Chat: turn material back on the question (fixes agenttest 1, learntest 6).
- `8970f29` Chat answer speed: thinking per request, small talk direct, targeted flag fallback (+ `tests/answerspeedtest.js`).
- this doc update.

`tests/agenttest.js`, `tests/learntest.js`, `tests/chatspeedtest.js`, `tests/answerspeedtest.js` (new, 15 checks) pass.
Full `sh tests/run.sh` on the box: running at the time of this update (results in the next doc update). `tests/debugflow.js` [23] fails the same way on
d5999a4 (the box kills Termux differently), so it is not from this work.

### What each fix is based on (rule: look at how serious open-source projects do it first)

| # | Fix | Based on | Why |
|---|---|---|---|
| WIP | Material (cards, web, files) rides on the question again, no separate message | Open WebUI puts RAG context in the user message by default (`RAG_SYSTEM_CONTEXT` off, `add_or_update_user_message` in `backend/open_webui/utils/middleware.py`, https://github.com/open-webui/open-webui). Design reference only: its licence is the Open WebUI License (BSD-3 plus branding terms), no code taken. llama.cpp `cache_prompt` (https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md) reuses the common prefix. | The prefix changes at the same message either way, so the separate message gained nothing for the cache and broke the RAG and web tests. |
| 1 | Thinking per request: `chat_template_kwargs {"enable_thinking": false}` + `reasoning_effort: "none"` for plain chat; thinking only with the Thinking switch AND a code/diagnose route at >= 0.6; `max_tokens` 1024 (2048 when thinking) | llama.cpp server README (`chat_template_kwargs`, `reasoning_effort` "none" disables reasoning) and `tools/server/server-common.cpp` (checks the template's levels so "none" never answers 400), MIT; Ollama's per-request `think` (https://github.com/ollama/ollama/blob/main/docs/api.md, MIT); Qwen3's `enable_thinking` switch in its chat template. | The 150-300 s waits were hidden thinking. `turnRoute` was declared but never set, so it is now set from the router each turn. |
| 1b | Start script thinking flags: off = `-rea off`, stepping down to `--reasoning-budget 0`, then `--chat-template-kwargs {"enable_thinking":false}`, each with a NOTE; on = `--reasoning-budget 1024` | llama.cpp `common/arg.cpp`: `-rea/--reasoning on/off/auto` is the current switch and the old kwargs form is marked deprecated; `--reasoning-budget N`, N>0 is a token budget. | Before, any refused option dropped THINK first with no NOTE, so thinking ran unlimited. |
| 2 | All-thinking reply (empty `content`, text in `reasoning_content`): asked once more with thinking off, else said plainly | llama.cpp README: reasoning is returned in `message.reasoning_content` (DeepSeek API format). | That was the "(empty)" answer. |
| 3 | Small talk (hi, kako si, thanks) answered directly: no research, web, cards or ESCALATE hint; web/research only at router confidence >= 0.5 or explicit web words; the web query is the message's keywords; a local model gets snippets only | Open WebUI's query-generation step (`DEFAULT_QUERY_GENERATION_PROMPT_TEMPLATE` in `backend/open_webui/config.py`: decide first whether a search is needed, then send short queries, not the raw sentence). Design reference only. | "How are you" ran research + web + cards; the raw sentence gave "polite email" results. `gatherContext` was called without the local flag, so the local rules never ran; it is passed now. |
| 3b | Stop pressed by the owner reads "Stopped by you." and ends the turn (no bigger model, no library card, no other seats) | Usual chat-app behaviour: Stop ends the turn and nothing else runs after it. | A Stop used to step up to the next model and then show "No card in Meridian's library covers this". |
| 4 | Small = <= 8B (one card of at most 1,800 chars, learned 1,200, router 900 tokens, Core knowledge 1,200, examples 1/1,500), no APEX prompt for local models; Core knowledge hits under half of the best BM25 score are dropped | Relevance cut like LlamaIndex `SimilarityPostprocessor(similarity_cutoff)` (MIT) and Open WebUI `RELEVANCE_THRESHOLD`; BM25 has no fixed scale, so the cut is relative to the best hit. | A 4B got big-model budgets and a ~3.2k-token system prompt; one shared word pulled a card in. |
| 5 | `cache_prompt: true` on every request; the system message and history stay the same text turn to turn | llama.cpp README `cache_prompt` (default true on current builds, sent anyway for older ones). | Only the new turn is read again, not the whole chat. Keep the LoRA fixed in a chat: a `lora` change clears the cache. |
| 6 | A refused flag goes alone: the script reads the flag name llama-server prints (`error: invalid argument: --x`, `error while handling argument "--x"`) and drops only it, before speculative decoding, the cache options or the adapters are blamed; `--mlock`/`--no-mmap` are now `-lm/--load-mode` (mlock, mmap+mlock, none) with the old flags for older builds | llama.cpp `common/arg.cpp` (the two error strings, `-lm/--load-mode`, removed `--draft-max`), MIT. | One unknown flag used to wipe all options (and could blame the adapters). Tweaks presets with `mlock: "on"` now get `-lm mmap+mlock`. |
| 7 | Route chip: "suggested models 1+2" instead of "models 1+2" | handoff item 7 | It is only a suggestion; Chat does not load two models from it. |

### What Alen must check on the S26 (Exynos, no root, Shizuku/rish)

1. Pull `claude-progress` in Termux, then build and install Chat the usual way (do not release).
2. Chat > Local models > Qwen3.5-4B: Thinking off. Send "kako si" and "hi". The answer should come in a few seconds, with no
   "Searching the web" and no cards. If it is slow, open `~/.meridian/llama-server.log` and look for `-rea off` on the start
   line and for any `NOTE` line in Chat's start output.
3. Turn Thinking on and ask a code question (for example "why does `for i in {1..5}` print {1..5} in sh?"). It may think, but at
   most about 1,024 thinking tokens, and it must end with an answer, not "(empty)".
4. Press Stop during an answer: it must read "Stopped by you." and not load a bigger model.
5. If a Tweaks preset uses mlock: the start line has `-lm mmap+mlock` (new build) or `--mlock` with a NOTE (old build).
6. Report the "kako si" time and the NOTE lines.

---

### Auto-tweak, the quick one (added 2026-11-24, 23:45 Zagreb; Alen's change: no rebuild, no build changes)

Tweaks › Build › **Auto-tweak** tunes the llama.cpp that is already installed, for the model in focus
(`apps/chat/web/autotune.js`, presets in `apps/chat/web/soc-presets.js`, test `tests/autotunetest.js`, 20 checks ok).
- Detect (one Termux job, seconds): `getprop ro.soc.model / ro.soc.manufacturer / ro.hardware / ro.board.platform /
  ro.product.model`, `cpuinfo_max_freq` per core (clusters), `CPU part` and `Features` from /proc/cpuinfo, MemTotal and
  MemAvailable, `llama-server --version` (build number), `llama-server --list-devices` (Vulkan / OpenCL in this build),
  `vulkaninfo --summary` deviceName, CPU temperature.
- Known SoC: its preset is applied at once and checked with a tiny bench (`llama-bench -p 64 -n 16 -r 1 -o jsonl`, the
  preset and the settings it replaces, seconds). A preset slower here (score more than 3% worse) is not kept.
- Unknown SoC, or **Full sweep**: a short screen with the same tiny bench: the fastest cluster, the two fastest, all but the
  little cores (each with its `-C` mask and that many threads), PocketPal's 80%-of-cores rule, and GPU `-ngl 99` and
  half-layers CPU+GPU when the build has a GPU; then FA off/on x ubatch 128/256/512 (64 too on Xclipse) on the winner; the
  top 3 are confirmed with `-r 3`. It must beat the current settings by 3% or nothing changes. About 15 tiny runs.
- Waits up to 90 s for the CPU to be at or below 42 C before measuring; after every run it reads the big core's
  `scaling_max_freq` against `cpuinfo_max_freq` and marks the run **throttled** when it was cut (a throttled run does not win
  when an unthrottled one exists). Clocks are only read, never written (a test checks the scripts).
- Stop at any time (ends the Termux job and `pkill -x llama-bench`, nothing changed). The result goes into the model's
  Tweaks (backend, ngl, threads, `-C` mask, ubatch, FA; GPU env such as `GGML_VK_DISABLE_COOPMAT` through Drivers) with
  **Undo** (the earlier tune and env are kept). KV cache type is never lowered (quality); context only ever grows, to the
  largest that fits 85% of free RAM by Chat's own Fit estimate (the same idea as llama-server `--fit`).
- Not swept, on purpose: `-tb` (Tweaks' existing thread sweep does it), `-Cb` (llama-bench has no `-Cb`, so a prompt mask
  cannot be measured there), KV type, SME cap, poll.
- Score: 800/pp + 256/tg seconds per typical turn (this file, section 6).

Preset table, every value from a source or a stated rule; values without public numbers stay Chat's default and come
from the sweep (sources read 2026-11-24):

| SoC (match) | Preset | Source |
|---|---|---|
| Exynos 2600, Xclipse 960 (GPU name) | CPU+GPU `-ngl 40`, 3 threads `-C 0x1C0` (~932 pp / 47 tg; full Vulkan `-ngl 99 -t 2` 45-48 tg; all 10 cores 21.9 tg) | Alen's S26, https://jonathansblog.co.uk/running-local-llms-on-android-with-llama-cpp-in-termux |
| Exynos 2500, s5e9955 / Xclipse 950 | GPU `-ngl 99` by rule (same Xclipse family); threads, mask, ubatch from the sweep | rule from the 2400 and 2600 rows |
| Exynos 2400, s5e9945 / Xclipse 940 | GPU `-ngl 99`, 4 threads; ubatch 64 only on builds before b10829 (32 KiB shared memory bug) | https://github.com/ggml-org/llama.cpp/pull/28531, https://github.com/ggml-org/llama.cpp/issues/7351 |
| Snapdragon 8 Elite, SM8750 / Adreno 830 | OpenCL build: `-ngl 99`, 4 threads `-C 0xf`, f16 KV, FA off; CPU only: 6 threads `-C 0x3f` | https://github.com/ggml-org/llama.cpp/discussions/23736 |
| Snapdragon 8 Gen 3, SM8650 / Adreno 750 | CPU (generic OpenCL slower), ubatch 256, f16 KV; 6 threads = performance cores (Ollama's rule) | https://github.com/Ishabdullah/OpenCL-S24-Ultra, https://github.com/ollama/ollama/pull/6264 |
| Snapdragon 8 Gen 2, SM8550 / Adreno 740 | CPU, 4 threads, FA off | https://huggingface.co/datasets/vovaxa44/snapdragon778g-llama-cpp-opencl-bench |
| Snapdragon 778G / 778G+ (Honor 70), SM7325 / Adreno 642L | CPU, 4 threads, FA off (778G measured; 778G+ is the same design at higher clocks) | same dataset |
| Snapdragon 7s Gen 3, SM7635 / Adreno 810 | OpenCL `-ngl 99` (Adreno 810 supported); the rest from the sweep | https://github.com/ggml-org/llama.cpp/blob/master/docs/backend/OPENCL.md |
| Dimensity 9400, MT6991 / Immortalis-G925 | GPU `-ngl 99`, `GGML_VK_DISABLE_COOPMAT=1` (prompt faster without coopmat) | https://tokatlas.github.io/hardware/dimensity-9400/, https://github.com/ggml-org/llama.cpp/discussions/10879 |
| Dimensity 9300, MT6989 / Immortalis-G720 | GPU `-ngl 99` (67.8 vs 3.1 t/s CPU) | https://github.com/greyoak111/cccodroid-components/issues/47 |
| Tensor G3, zuma | CPU, 5 threads `-C 0x1f0` (cores 4-8; Mali Vulkan 3-8x slower) | https://www.reddit.com/r/LocalLLM/comments/1x5e2mf/research_gemma_4_e2b_on_a_pixel_8_pro_tensor_g3/ |
| Tensor G4, zumapro | nothing public to start from: the short sweep | (none found) |

Method sources: llama-bench README (`-o jsonl`, `-C`, `-fa on|off|auto`, comma lists; MIT),
https://github.com/ggml-org/llama.cpp/tree/master/tools/llama-bench; thread rules Ollama (performance cores, PR #6264) and
PocketPal (`src/utils/deviceCapabilities.ts`, 80% of cores above 4); ChatterUI defaults (ctx 4096, 4 threads, batch 512) for
comparison. `GGML_OPENCL_ADRENO_XMEM_GEMM` (+5% in the 8 Elite thread) is on by default on Adreno in current llama.cpp, so
it is not set. Unverified: the SoC id strings for Exynos 2600 (matched by its GPU name instead), Tensor (zuma/zumapro) and
Dimensity (MT6989/MT6991); a wrong id only means the short sweep runs instead.

S26 check for Auto-tweak: Tweaks › Build › Auto-tweak with a model ticked. Expected: "This phone: SM-S94x · ... · Samsung
Xclipse 960 · preset Exynos 2600", seconds later "Applied ... CPU+GPU ngl 40 · 3 threads · -C 0x1c0". Load the model and
compare speed with Undo. Then Full sweep once (a few minutes) and send the "Measured" table. If the SoC line is empty or
says no preset, send `getprop ro.soc.model; getprop ro.hardware; vulkaninfo --summary | grep deviceName`.

### Draft model for speculative decoding, on by default (added 2026-11-24, 23:55 Zagreb)

Alen is downloading `~/models/Qwen3.5-0.8B-Q4_K_M.gguf` (unsloth). Its tokenizer.json is byte-identical to Qwen3.5-4B's,
which the parent agent checked. Chat now uses it for Qwen3.5-4B without it being added to Chat (`chat.js` draftFind,
draftFlags, specOpts; test `tests/drafttest.js`, 16 checks ok).
- Found by the start script: it picks the smallest file in `~/models` (and the models folder) named `<family>-<=1.5B>`
  (e.g. `qwen3.5-0.8b-*.gguf`). Adapters, mmproj, larger sizes and other families are skipped. llama-server checks the
  vocabulary itself, and a refusal steps down the fallback chain below. Auto-tweak finds the draft too, and Fit counts its
  memory once it has been seen (`m.draftSeen`).
- Flags (llama.cpp docs/speculative.md, common/arg.cpp): `--spec-type draft-simple,ngram-simple -md <0.8B>
  --spec-draft-n-max 3 -ngld 99|0 -td <threads> [-tbd] [-Cd <mask>] [-ctkd/-ctvd <main KV type>] --spec-draft-p-min 0.75`.
  The draft runs where the main model runs, on the same threads, cores and KV type (quality is never lowered).
  `--spec-draft-p-min 0.75` stops a draft at the first token the draft model is less than 75% sure of; that was
  llama.cpp's default (common/common.h at b6000: p_min 0.75, n_max 16) before the refactor in PR #22397; it is 0 now.
  n-max 3 is the upstream default and what CPU measurements recommend (2-3 tokens; DevQuasar, AI Frontier Post). The
  16-token drafts in PR #22400 are for desktop GPUs.
- Fallbacks with a NOTE: a refused draft setting means the same draft without its settings (SPECMIN); an older build gets
  `-md <draft> --draft-max 3` (SPECOLD); a build that takes neither starts without speculative decoding.
- An MTP head in the main file still wins over a draft model (draft-mtp keeps the recurrent state cheaply), and Off sends
  nothing.
- **Risk, measured upstream:** llama.cpp issue #32776 (open, 2026-11-22) has Qwen3.5-4B + Qwen3.5-0.8B draft-simple at
  0.41-0.46x the speed without a draft, at 56% acceptance (CUDA, b12602). Qwen3.5 is a Gated DeltaNet hybrid, and the server
  saves and restores its recurrent state at every step. PR #22400 (partial seq_rm for GDN) fixed this for a 27B. A CPU
  phone study (Discussion #31507) also found that a draft cannot win when decoding is compute-bound. So the draft is on by
  default, but **Auto-tweak measures it with Chat's speed test (specTest: the same prompt with and without) and turns it off
  for that model when writing is more than 3% slower**, as part of the same Undo. Chat's own speed test still only reports
  the result.
- S26 check: put the 0.8B in ~/models, load Qwen3.5-4B, and look for "NOTE draft model found" in the load log and
  `draft acceptance` in the server log. Then run Tweaks › Build › Auto-tweak, which ends with "With draft-simple,...: X tok/s,
  without: Y tok/s" and either "Kept on" or "Turned off". Send that line.

## 1. Done today (on 300-foundation and main, CI green)

- **Daily learning:** Core's Caretaker task "learn" (`LearnExport.java`) exports verified episodes to `Download/meridian-train`,
  starts `tools/learn_daily.sh` in Termux (merge with `slot_data.py exports --min 100`, commit, push on 300-foundation only,
  clean tree only), `TermuxDone` turns `ready <slot> <rows>` lines into one notice. Tests: `LearnExportTest`, `tests/learndailytest.sh`.
- **Knowledge:** 1,392 new verified Q&A items (llm 400, net 300, fixer-shell 392, worker-shell 300) in
  `knowledge/qa/verified/qa_gap_*_v1.quotes_ok.jsonl`; quotes checked word for word on the phone (`tools/gap_ingest.sh`);
  8 fixer items dropped (wiki.debian.org blocks the checker). Pack: 3,553 cards. Pinned in chat, parallel, nullcloud.
- **Training data at 1,500 rows:** `llm_v5`, `net_v5`, `fixer-shell_v3`, `worker-shell_v3`, `android_v4`, `cards_v4`.
  Code slots (`code-*`) are filled to 1,500 only on Colab (`slot_data.py code --out /content/train`, needs internet).
- **qa_eval:** judge resume (`graded` tag), `--files-at-once`, judge calls on the progress line, separate
  `judge-calibration-nothink.json`, a failed judge test stops a regrade, stored test re-measured against `--calib-pass`.
- **slot_data:** shell mode uses two also_asked per item, caps at 1,500 (gap and export rows first); key filter no longer
  matches `magisk-`/`disk-`/`task-`.
- **qa_gap_check:** fixed false duplicates (short existing questions), one key fact allowed, worker-shell verify rule relaxed.
- **3.0.00 notes and site:** versionCode 122, notes extended (daily learning, knowledge, fixes); meridian-site `whatsnew.html`
  3.0.00 section regenerated (b3c7ea7). **The release itself was not confirmed as run.** Command (phone):
  `cd ~/300-foundation && git checkout main && git pull --ff-only origin main && sh tools/termux-release-all.sh; git checkout 300-foundation && git pull --ff-only origin 300-foundation`
  **Recommendation: do not publish until section 3 (answer speed) is fixed and tested on the phone.**

## 2. MiniCPM field test (private until OpenBMB launches)

- Report v3 (v1 + v2 graded again with an evidence-bound judge) built: `MiniCPM5_Field_Test_Report_v3.pdf` (5 pages, charts)
  and `.docx`; sent to the owner. Headline: v1 29% bare / 48% card; v2 34% / 62% (fast judge, lower bound;
  judge passed 0/300 wrong answers, 41% of right ones). Answers were given with thinking off (v1 400, v2 700 output tokens).
- **Report v4** = the slow thinking judge on v1 (`--out knowledge/qa/results/v1-judge-think`), running on the phone; resume:
  `python3 tools/qa_eval.py --workers 8 --files-at-once 3 --judge --regrade --calib-pass 0.5 --out knowledge/qa/results/v1-judge-think`
- Rules: never name Claude/Anthropic in the report; "Built with AI assistance. Model training on the author's AI-assistant
  conversations was switched off, and no MiniCPM output was used to train any model." Never train on MiniCPM answers.

## 3. Answer speed (TOP PRIORITY): done in code, see section 0; waiting for the phone test

Symptom: "how are you" takes 40-400 s; one answer "(empty)". Measured 230 t/s prompt, 19 t/s generation on Qwen3.5-4B Q4_K_M.
Root causes (all in `apps/chat/web/chat.js` unless noted; line numbers are from d5999a4 and shift with the WIP):

1. **Hidden thinking (150-300 s).** Requests (`coreAnswerNow` ~1995) send no `chat_template_kwargs`/`reasoning_effort`/
   `max_tokens`. The start loop (~2532) drops `THINK="--reasoning-budget 0"` FIRST when the server refuses any option, with no
   NOTE, so thinking runs unlimited. Fix: per request `chat_template_kwargs:{enable_thinking:false}`, `reasoning_effort:"none"`
   for plain chat; thinking only with the model's Thinking switch AND route code/diagnose at confidence >= 0.6, then
   `--reasoning-budget 1024`; always `max_tokens` (1024 / 2048); drop THINK only when the log names reasoning-budget, then
   fall back to `--chat-template-kwargs '{"enable_thinking":false}'` with a NOTE.
2. **"(empty)":** `coreResult` (~1883) reads only `content`; when thinking eats the budget, text is in `reasoning_content`.
   Fix: retry once with thinking off, else say so plainly.
3. **Small talk gets research + web + cards:** router picks a route at 22% confidence (`cognitive.js` 88-101), research plan
   turns on web (~1370), `autoWeb` (~1437) fires for any question; web query is the raw sentence (~1441, hence "polite email"
   results). Fix: greetings/thanks/"kako si" answer directly; web/research only at confidence >= 0.5 or explicit web words;
   keywords for the query; snippets only for local models. Never show "No card in Meridian's library covers this" for small
   talk; a user Stop must read "Stopped by you".
4. **Too much material for a 4B:** "small" is `< 4B` (~1374), so 4B gets big-model budgets; ~3.2k-token system prompt
   (FAMILY_PREFIX full + APEX_PROMPT_LOCAL `one-tree.js:4`). Fix: small = <= 8B; forModel k=1/1,800 chars, learned 1,200,
   router 900 tokens, Core knowledge 1,200, examples 1/1,500; drop APEX_PROMPT_LOCAL for local; min score in
   `shared/web/meridian-mind.js` search (~99).
5. **No prompt-cache reuse:** send `cache_prompt:true`; put per-turn material in its own message after the history (~1836);
   keep the LoRA fixed for chat (a `lora` change clears the cache).
6. **Removed llama.cpp flags wipe all options:** `--mlock`/`--no-mmap` no longer exist (now `-lm/--load-mode`), `--draft-max`
   renamed (`--spec-draft-n-max`). A refused flag makes the start loop drop ALL of OPT. Fix: new names with fallback; speculative
   flags in their own SPEC group; match "error while handling argument" and "the argument has been removed".
7. Chip "models 1+2" is only a label (`cognitive.js` 139): rename "suggested".

**WIP state:** the WIP commit holds part of this (about +60/-19 lines in chat.js). It breaks `tests/agenttest.js` (1) and
`tests/learntest.js` (6). Next person: run those two tests, finish or revert the WIP hunk that breaks them, then complete items 1-7
with tests, then the owner tests on the phone ("kako si" must answer in a few seconds).

## 4. Committed on claude-progress, not yet tested on the phone: Chat speed features

Commit "Chat speed: SME2 on every thread, speculative decoding on by default, true memory estimate, chats kept on disk".
Owner decisions: everything that helps is ON by default; no vision/mmproj on purpose (Core has embeddings); his Qwen3.5-4B
GGUF has **no MTP layers** (`grep -a -c nextn.eh_proj` gave 0) -> Chat should offer an MTP-carrying Q4_K_M (bartowski
Qwen_Qwen3.5-4B-GGUF built b9180+, or unsloth Qwen3.5-4B-MTP-GGUF; verify); adapters stay valid (same base weights);
Qwen3.5-0.8B draft supported when present (Q4_K_M is ~0.5 GB, not 200-300 MB; no compatible draft under 0.8B);
MoE models: detect and offer `--n-cpu-moe`/`-ot exps=CPU`/`--lazy-mode`. Check what the commit covers against this list:
SME2 Auto (`GGML_KLEIDIAI_SME` unset = auto; Chat used to write 1 = one thread), speculative selector (Auto/MTP/n-gram/draft/off)
with an on/off speed test that never switches off by itself, fitEstimate counting KV only on Qwen3.5's 8 full-attention layers
(8k f16 ~256 MiB), slot save/restore + `--cache-ram` slider, thread sweep button, Vulkan `GGML_VK_DISABLE_GDN_CHUNKED`, note that
`--cache-reuse` does nothing for Qwen3.5.

## 5. Not started: other bugs found

- **Gaming lowers clocks on its own** (breaks the owner's rule): Heat guard v2 (`apps/gaming/web/index.html` ~2278-2305, same in
  `apps/parallel/web/index.html` ~3245-3250, 3413-3415) applies p_gentle/p_cool/p_fixed when hot, even with the app closed;
  profile `p_model` enables fixed-performance mode (all clusters locked at 1,248 MHz, GPU 461). Fix: hot action = notify or pause
  Meridian's own work only; p_model without fixed-performance; name Heat guard v2 visibly (owner found only Tools > Advanced >
  Thermal "When hot: Gentle step-down"). Gaming live readings show "-" for temps/current/voltage while Connected: find why.
- Chat CPU card: warn "Clocks locked (min = max)" with the active profile.
- **Build** (`apps/chat/web/tweaks-pro.js`): `parse()` breaks on `script` typescript headers/CRLF/"[earlier output trimmed]"
  -> "No build yet"; install step pipes `llama-server --version | head || true`, so a binary that aborts (SIGABRT) is installed
  anyway; no backup of `~/.meridian/bin` (keep `bin.prev`); Drivers RUNENV writes Vulkan disable vars for "0" too (llama.cpp
  only checks existence); presets use `mlock` (now `-lm`). Narrow the abort: `~/.meridian/bin/llama-server --version; echo rc=$?`,
  rebuild with `-DGGML_VULKAN=OFF`, then `-DGGML_OPENMP=OFF`.
- `--poll` has no effect in OpenMP builds (default); `sweepRun`/`benchScript` ignore taskset, `-tb`, `-ub`, `-ctk`.

## 6. Deferred by Alen (2026-11-24): the long Auto build with build variants. The quick Auto-tweak of the installed build is done (section 0)

Spec (research done, nothing built): new `apps/chat/web/autotune.js` + window (`xsheet="tune"`), button on Build page.
- Detect: clusters (related_cpus, max MHz), /proc/cpuinfo features (dotprod, i8mm, sve2, sme2), SME units, GPU, model, commit.
- Builds (variants build only llama-bench into `~/.meridian/variants/<id>`, current `~/.meridian/bin` untouched until "Use this",
  previous kept as `bin.prev`): SME2 phones (Exynos 2600): B1 native+KleidiAI+repack+OpenMP+Vulkan, B2 KleidiAI off CPU-only,
  B3 KleidiAI OpenMP off; Deep adds `GGML_CPU_ARM_ARCH=armv9.2-a+sme2+i8mm+dotprod+fp16` and LTO. Snapdragon: + OpenCL (Adreno).
- Runtime sweep on the best build (llama-bench `-o jsonl --progress`): threads/masks separately for generation (`-C`) and prompt
  (`-Cb`), SME cap {auto,1,2,t}, ub, fa/KV, poll (threadpool builds), GPU ngl/env, speculative (server only).
- Method: screening `-p 64 -n 16 -r 1`, confirm `-p 256 -n 64 -r 3`, depth `-d 1024`; final numbers from llama-server timings;
  start each batch only when cool (CPU <= start+4 C, battery <= start+2 C); mark "throttled" when the fastest cluster runs
  under 90% of max and repeat; winner must beat the current setup by max(3%, 2x spread); successive halving for threads.
- Profiles: Performance (lowest 800/pp + 256/tg), Balanced (same with 90 s sustained tg, heat-rate cap), Cool (tg per watt,
  tg >= 0.7x Performance). Never touches clocks; Stop any time; pauses on overheat. Cache per phone+SoC+commit+flags+model.
- Time on the S26: settings only ~25 min, Quick ~50-70 min, Deep ~90-120 min.

## 7. LoRA adapters (trained on Colab tonight)

Owner reports **4 identical code-sh files and code-py duplicates**. Not investigated. Likely causes to check:
(a) the download cell was run more than once per runtime (and the Notebook 3 cell was re-run in a finished runtime), so the
same file downloaded several times (names like `Qwen3.5-4B.code-sh.lora (1).gguf`); (b) real same-content files.
Check on the laptop/phone: `sha256sum *.lora.gguf | sort`. Expected: 12 distinct files, one per slot:
code-jvm, code-rust-go, code-py, code-sh, fixer-shell, worker-shell, code-web, code-c, llm, net, android, cards
(file name `Qwen3.5-4B.<slot>.lora.gguf`). If code-py and code-sh are truly identical, check that `/content/train` held separate
`code-py_vN`/`code-sh_vN` files after `slot_data.py code` (grep `"slot"` in each) and that `train_lora.py` picked the newest per slot.
Install: copy into `~/models`, Chat > Local models > scan.

## 8. Other open items

- Kernel review for ZHIDR MI (MizhiDR/G0335D-kernel) delivered as a message; nothing else owed.
- Branches to delete (the session could not; owner runs): Clean-Meridian `300`, `feat/meridian-300-current`,
  `feat/meridian-300-upgrade`, `feat/nullcloud-auto-gaming-intelligence`, `models-3.0.01`; meridian-site `site-3.0`;
  meridian-showcase/releases `docs/complete-product-showcase-2.6.55`, `showcase-3.0`, `readme-3.0`. PR #1 is commented superseded.
- Owner preferences: hand long work to background workers; a "research what's new" request means a ready-to-build proposal;
  everything that helps is ON by default; never lower clocks/quality on its own; versions stay 3.0.00; signing key stays on
  the phone (back it up before any factory reset).
