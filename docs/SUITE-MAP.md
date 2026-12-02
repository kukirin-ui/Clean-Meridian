# Meridian Suite map (audit of 2.5.8, 17 Nov 2026; HISTORICAL snapshot, not kept up to date: current owners and routing are in docs/ARCHITECTURE.md)

Every screen of Chat, Gaming, Parallel and NullCloud was opened in a browser and every control recorded (`tools/audit/crawl.js`).
This file is the single source for **where each function lives**. One function, one owner. Other apps link to the owner
or show it in the shared drawer; they never keep their own copy.

## 1. What is duplicated today

| Function | Where it exists now (copies) | Copies |
|---|---|---|
| **Local model engine** (llama.cpp: backend, threads, cores, context, GPU layers, batch, micro batch, max reply, flash attention, KV cache) | Chat › Local models (defaults + per model) · Gaming › Benchmark · Parallel › Mesh · NullCloud › Model (threads, GPU layers, context, phone RAM typed by hand) | 4 |
| **Heat guard** | Chat › Local models "Heat stop °C" · Gaming › Tuning "Mesh heat stop" · Gaming heat guard (3 limits) · Parallel › Mesh "Heat limits" (pause, resume, cores) · Parallel › Phone "Heat guard" (CPU, GPU, battery °C, When hot) | 5 |
| **Find models on this phone** | Chat · Gaming › Benchmark · Parallel › Mesh · NullCloud › Model | 4 |
| **Phone tweaks** (clusters, GPU, fixed performance, GOS, phantom killer, restricted performance, lock clusters) | Chat › Settings for this model › Phone tweaks · Chat › Phone · Gaming › Tuning · Parallel › Phone (full copy of Gaming's list) | 4 |
| **Live readings** (RAM, CPU clusters, GPU, temperature) | Gaming › Home/Hardware · Chat › Phone · Parallel › Phone "Live monitor" · Core page · NullCloud (RAM chosen by hand) | 5 |
| **Release RAM** | Chat › Phone · Chat › Phone tweaks · Core page · Chat "Free RAM before loading" | 4 |
| **Online providers and API keys** (Groq, Gemini, OpenRouter, Mistral, Cerebras, NVIDIA NIM, OpenAI, Grok, Anthropic, Custom) | Chat › Online (BYOK) · Parallel › APIs / Key | 2 |
| **Termux setup and connect** | Gaming › Setup · Parallel › Setup · Chat › Connect Termux · every header (Connect) | 4 |
| **Benchmark / speed test** | Gaming › Benchmark · Chat › Speed test per model | 2 |
| **Fixes, doctor, recipes** | Chat › Recipes / Recipe pack · Parallel › Fix recipes, Doctor, Diagnose · Gaming › Docs | 3 |
| Look and feel (theme, colour, window, motion, level, showcase, haptics, notices) | already one shared block (`meridian-fx.js`) | 1 ✔ |

## 2. Who owns what (proposal)

| Owner | Owns | Moves in | Moves out |
|---|---|---|---|
| **Core** (the bridge) | Helper (Wi-Fi / USB debugging), shared data, priority, family log, **telemetry source** (one reader for the suite) | Release RAM (the action) | — |
| **Chat** (models) | **The one model engine**: models list, per-model settings, defaults, Fit check, Find models, Hugging Face, speed test, **online providers and keys** | Parallel › APIs / Key; NullCloud's engine settings | Phone tweaks, Phone sheet → Gaming |
| **Gaming** (the phone) | **The one heat guard**, phone tweaks, live monitor, game profiles, task killer, hardware + model benchmark | Parallel › Phone page; all heat settings; Chat's tweaks | — |
| **Parallel** (Termux) | Console, plans, build, files, scheduler, fixes, doctor, diagnose, debug, Debian/Ubuntu (proot-distro), **Termux setup** | Gaming › Setup (Termux part) | Phone page → Gaming, APIs → Chat, Mesh model settings → Chat |
| **NullCloud** (reading) | Read, library, tools for pages and files | — | Its own engine settings → uses Chat's engine (keeps "standalone" only as a fallback when Chat is not installed) |

## 3. The shared drawer (logo button, same in every app)

Only the crucial things, each a live view of its owner's data:

1. **Apps**: the five apps, open or get.
2. **This phone** (from Core's telemetry): RAM bar + **Release RAM**, CPU per cluster, GPU, temperature.
3. **Heat guard** (owner Gaming): on/off and the limit slider.
4. **Model** (owner Chat): what is loaded, tokens/s, unload.
5. **Termux** (owner Parallel): connected or Connect.
6. **Look**: window and text size sliders.

## 4. Numbers become sliders

Every number field becomes a slider with its value shown beside it and its real range. The 6-digit pairing code stays
digits (it is a code, not a quantity).

| App | Fields |
|---|---|
| Chat | Threads, GPU layers, Context, Max reply, Heat stop °C, Size (billions), per model: Threads, Context, GPU layers, Batch, Micro batch, Max reply; Online: Step budget, Cost cap |
| Gaming | Benchmark: GPU layers, Threads, Prompt, Generate, Repeats, Batch, Micro batch; Heat stop °C; heat guard limits; tuning knobs; game profile Brightness, Screen timeout |
| Parallel | Keep models loaded; Heat: pause °C, resume °C, cores while warm; Phone: CPU / GPU / battery limit °C; job rate |
| NullCloud | Threads, GPU layers, Context |

After the moves in section 2 most of these exist once (in Chat or Gaming).

## 5. Ports (how the apps talk)

The apps already share Core's data provider (`content://com.meridian.core.data`, `MeridianData` in every app). The
ports are named namespaces in it, each with one writer (the owner) and a typed record, on the F Prime pattern
(components talk only through declared ports):

| Port | Writer | Readers | Record |
|---|---|---|---|
| `tlm.phone` | Core | all | RAM, swap, clusters (now / cap / max), GPU, temperature, time |
| `prm.heat` | Gaming | all | on, CPU / GPU / battery limits, action when hot |
| `prm.engine` | Chat | Parallel, NullCloud, Gaming | backend, threads, cores, context, GPU layers, batch, flash attention, KV cache |
| `tlm.model` | Chat | all | loaded model, tokens/s, port of llama-server |
| `prm.ui` | any | all | window, text size, theme, motion |
| `cmd.open` | any | target app | open app X at view Y with argument Z |
| `evr.log` | all | Core, Parallel | event: app, severity, message |

Defence: each port has a schema (types, ranges, maximum size); records without a valid schema, from a non-owner, or
older than the stored sequence are dropped by every reader; a CI check fails if code writes a port it does not own.
