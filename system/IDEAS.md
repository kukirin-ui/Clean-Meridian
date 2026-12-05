# Ideas for later

Written down while placing the parts, 2026-12-05. None of these is built or decided; each waits for the whole
structure to be agreed. Grouped by area of the skeleton.

## BIOS

- Run the POST at every Core start and keep the last 10 results, so a part that started failing shows when it began.
- Give every POST code a fixed meaning and a one-line fix that Aurora can read out.
- Recheck the phantom process setting after every reboot: Google Play config sync can turn the killer back on.
- A part counts as had when the original has one working form of it; a missing copy is made from that pattern.

## OS

- Memory pressure from /proc/pressure/memory where Android lets Termux read it; free RAM plus swap growth rate where not.
- Act before lmkd: the GREEN/YELLOW/RED limits are measured on the S26 (2.8 GB free with a model on 8080, 16 GB swap).
- EXCLUSIVE needs evict, not pause: a paused server keeps its RAM.
- A lease must name the real step it takes on the phone, or it is only paper.
- Keep the System Manager in Core's Android service and the hands in the Termux agent: Core cannot drive Termux processes directly.
- Closed loops: group helpers into one process each, so Meridian stays far under the 32-process limit.

## Core

- Aurora, Mind and Auralis become one assistant with one memory; Chat stops keeping its own copy.
- Thermal state from Android's API (thermal status, thermal headroom) in Core; Termux cannot read the thermal zones.
- Backup the map, sys and secure parcels daily, encrypted, to shared storage: uninstalling Termux deletes the pool.
- Every setting keeps its source: manual, chosen configuration, preset, default.

## Engine

- Ports by kind: 8080 MoE, 8081 GPU, 8082 CPU, 8085 Search; each world shows only its own kind of settings.
- The corner marker chooses the world being tuned; routing stays the Engine's choice.
- Verified configuration base: an entry is verified only after one run on this phone; web finds stay candidates with their link.
- Config composer: owner's basics + one verified configuration + up to 3 changes.
- MoE: preflight from GGUF metadata (dense size, KV, free RAM) and remember the --n-cpu-moe value that worked last.
- Own C++ engine on llama.cpp's library API for scheduling, MoE control and measurements; a llama.cpp fork only for patches.
- Auto-builds, core presets and the MoE cache need a visible Auto switch per world, or go back to manual.
- Seat 1 as one system: the MoE model, the embedding model and the Qwen3 reranker together; seat 2 most likely its own.
- Split the MoE over two phones: the Honor 70 runs llama.cpp's rpc-server and holds about 2 GB of the model (it has
  about 6 GB free); the S26 keeps the rest. Measure the network cost per token before choosing which layers go there.
- Fix chain when seats are missing: no seat 3 → a new round repeats test and fix on the same error, and seat 1
  becomes the judge; seat 1 down or absent → the same attempt again, on whatever model is left; no model at all →
  the Fixer tries once more with the debugger and its other tools.
- The pipeline is one equation (which port does what, in which order); anyone can write it from inside the app, with
  some options hidden.
- Reranker: Qwen3-Reranker-0.6B (smallest of 0.6B/4B/8B), started with --reranking --pooling rank on llama-server.
  Some GGUF conversions give every document a score near 0: test one known relevant and one irrelevant pair first.
- Budget check before 4 models stay in RAM at once: MoE + seat 2 are the heavy pair; embedding and reranker are
  small and can load on demand.
- Before the old system is deleted: run the trace (scan.py --copy), keep what the chains reach, and turn the kept
  scripts into one larger script or a separate system part.

## Phone

- Gaming's few own tools move into Parallel; its settings move first so nothing is lost.
- Heat Guard and cluster screens live in Chat; their logic stays in Phone and OS.
- The Termux agent registers functions one by one, each with a timeout, a working folder and output capture.

## Bridges and contracts

- 18 bridge names, 52 registrations and 489 methods today; target: 10 contracts over 4 transports.
- Method names on several bridges (copy, clip, haptic, open, get, health, cancel) are the first merge candidates.
- Never-called methods are retire candidates only after a by-hand check: a page can call by a computed name.
- Contract adapters keep the old calls working while each app moves.

## Pool

- 75 GB in Termux's private storage; 144 GB were free at the first POST.
- Parcels: sys 0.5, cpp 8, svc 1, bridges 0.5, secure 0.5, models 50, data 4, logs 1 GB; 9.5 GB unassigned.
- Parts move in one at a time (strangler): the old path keeps a link until nothing reads it.

## Apps

- Every app is its own world with its own rules (not only Parallel); it reaches the rest only through contracts.
- Apps become manifests over one WebView shell; 10 apps are 10 manifests.
- Leave smali app by app: NullCloud first, Chat last.

## Owner's plan, 2026-12-05 evening

- Every app keeps its maintenance helper.
- The Fixer and the Debugger hold at least eight top-ranked systems; with many sandboxes and models the work spreads
  out in time.
- Knowledge is one, in the middle. At night "dream" learning runs if it is switched on; otherwise a system script
  is run by hand and deals only with what is needed then.
- Nothing of the old system is deleted until everything is pulled out of the Fixer, the Debugger, all links and
  tools, Android Lab, every page and advanced system, Plan and Build (system/atlas/features/, the trace).
- All 14 LoRA adapters stay loaded in one llama-server (--lora for each, --lora-init-without-apply), about 460 MB
  next to the 4B model's 2.6 GB; each request names its own adapters in its "lora" field, so the owner's 4-at-a-time
  change costs nothing. Requests with different adapters are not batched together: the rail controller groups work
  by adapter set.
- The mill (the owner, 2026-12-05): work that enters the rings never leaves as a failure; it keeps turning until it
  is solved, with self-maintenance programs helping. Claude's caution: a problem that cannot be solved yet (missing
  hardware, missing knowledge) would turn forever and cost heat and battery, so after some laps it slows down and
  sleeps in the mill until something new arrives (a card, a model, the night's learning) and wakes it.
- A second phone (the Honor 70) over Bluetooth: Bluetooth is a carrier, not a way of connecting; events and requests
  (ways 2 and 3) can run over it. It is too slow for a MoE split (llama.cpp RPC sends tensors every token): that needs
  Wi-Fi (hotspot or Wi-Fi Direct) or USB tethering. Bluetooth suits control messages and wake-ups.
- Recycling (the owner, 2026-12-05): a problem asleep in the mill goes to the centre to be woken, gets a level up and
  one more lap. Core stays the librarian and does not do this work; Aurora does it, as the city's worker. A level up
  is one more resource each time, for example: more context and knowledge cards, another set of LoRA adapters, a
  bigger seat (seat 2 to the MoE on seat 1), the online model, and last the owner.
