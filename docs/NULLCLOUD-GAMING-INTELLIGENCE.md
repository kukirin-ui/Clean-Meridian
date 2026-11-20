# NullCloud Automation & Gaming Intelligence — Product/Engineering Plan

Status: NullCloud Auto Read and first Research Desk implementation are on the feature branch; runtime/build and live-device verification remain pending. Gaming remains a research-backed implementation plan.  
Branch: `feat/nullcloud-auto-gaming-intelligence`  
Baseline inspected: `main` at `31c018aba7d2dd5ebfd64aa2c0f8afcaf3360747` (Meridian 2.6.56)

## Implementation status — NullCloud Auto Read

Implemented in `apps/nullcloud/web/index.html`:
- Persistent Manual / Auto Read selector; Manual retains the existing 11 actions.
- Local, deterministic first-pass classification for technical documentation/code, research, policy/legal, product comparison, tutorials, and general articles; it also infers a likely reading intent.
- Auto Read structured report prompt covering summary, findings, concepts, practical/technical details, caveats, missing information, and source map. It explicitly forbids invented citations, page numbers, and commands.
- Long-source Auto Read uses the existing multi-part reader path and exposes whether the app truncated the source.
- Optional Auto Read auto-save to the on-device Library; detected source type is retained in saved metadata and Markdown exports.
- Auto Read results continue through the existing Meridian Learn extraction path.
- Added Playwright coverage in `tests/nullcloudtest.js` for mode separation, structured prompt, detected type, and optional auto-save.

Not yet verified: the Playwright suite, Android APK build, on-device model response quality, OCR for scanned PDFs, and deeper source citations. No claim is made that these have passed.

## Implementation status — Research Desk and Power Management

Implemented on the feature branch:
- Added a Research Desk navigation destination with natural-language topic search.
- Added a model-free Fetcher using the existing native page-fetch bridge: search-result parsing, candidate URL filtering, sequential page fetching, readable-text extraction, and a bounded local sandbox.
- Added source selection and Research Studio actions, including the existing 11 manual action types, Auto Read, and a blog/article builder with approximate page count, audience, style, focus, tables, and examples.
- Blog generation is section-based: outline first, then sequential sections with source references.
- Added an explicit model-free Core bridge. User-selected source excerpts become unverified reference cards through the existing MeridianLearn save/sync pipeline, with URL and fetch provenance.
- Added Manual-only / OFF power control. OFF blocks new research/model work, cancels model generation and downloads where supported, and stops only NullCloud's standalone model server. It never stops Chat's shared model servers.
- Added Playwright cases for model-free search, local storage, Core reference cards, and OFF behavior.

Important limitations:
- The current search adapter uses DuckDuckGo's HTML endpoint; live markup and reachability must be validated on Android.
- The current native `NC.fetch` interface has no verified abort method. OFF stops the JavaScript workflow, but an already-started native HTTP request may finish.
- OFF cannot force Android to immediately reclaim the app process/WebView memory. It guarantees no NullCloud-owned model server, background worker, scheduled task, or recurring model-health polling while OFF.
- Blog page count is approximate, not exact printed pagination.
- The sandbox is currently bounded WebView local storage, not a file-backed document store.
- APK build, Playwright execution, live search, model output, and Core sync still require verification. Do not describe this branch as tested or APK-ready.

Full contract: `docs/NULLCLOUD-RESEARCH-DESK.md`.

## Product direction

Meridian should not imitate a generic AI reader or a generic game booster. Its differentiator is a local, cross-app intelligence layer with device-aware automation, verifiable measurements, and explicit user control.

Principles:
- Local-first; no account or cloud dependency for on-device workflows.
- Manual mode remains available and behaves as it does today.
- Automation is opt-in, visible, cancellable, and explains its decisions.
- Never present unavailable measurements as zero or estimates as measured facts.
- Every setting changed automatically must have a recorded prior value and a reliable restore path.
- No automatic RAM cleaning, thermal guard changes, CPU/GPU governor changes, or background-app killing by default. The owner remains in control.
- Keep NullCloud's model isolated on port 8083; Chat keeps 8080/8081/8082.

## Research: existing market capabilities

### NullCloud / document intelligence

- AnythingLLM Mobile supports share-to-app ingestion for links and documents, on-device RAG with citations, model switching, tool selection, and scheduled jobs.
- Anvit positions itself around fully offline document chat, multi-step retrieval, hybrid search, corrective retrieval, and citations to source passages.
- Document-reader apps increasingly add auto-tagging, batch imports, and workflow automation.

Implication: a one-tap summary is not enough. NullCloud should become a local reading and knowledge-processing pipeline.

### Gaming / performance

- Samsung Game Plugins offers Game Booster Plus performance customization and Perf Z telemetry.
- FPS Meter offers FPS overlay, frame-time/thermal readings, automatic game detection, and a SurfaceFlinger-backed measurement path with Shizuku.
- GameCore demonstrates per-game profiles that restore the exact prior values, session recording, and explicit unavailable readings.
- Android GameManager supports standard/performance/battery modes on supported devices. Android's shell interface also exposes per-game intervention configuration including FPS and downscale where the OS/device supports it.
- Android's official performance guidance uses SurfaceFlinger timestats / FrameTimeline for frame delivery and jank analysis; a refresh-rate readout is not the same thing as a game's rendered FPS.

## Baseline findings from Clean-Meridian

### NullCloud today

- The reader accepts a URL, a selected PDF, or pasted text.
- The user manually selects one action: summary, bullets, key points, about, facts, recipe, how-to, claims, ELI5, translate, or ask.
- Long inputs are split into parts for selected actions; source text is capped according to the current model/context settings.
- Results can be copied, shared, saved as a file, or saved to the local library.
- The Meridian Learn layer can extract proposed learned cards from an answer.
- In Family mode, model requests use the family model route; NullCloud's own llama-server is isolated on 8083.
- PDF text extraction currently depends on Android 15+ and is capped at 120 pages / 400,000 characters. Scanned/image-only PDFs are not OCR'd and must be reported as unreadable rather than silently treated as empty text.
- Important naming note: `cfg.mode` already means Standalone vs Family. A new reader workflow setting must use a separate key/name.

### Gaming today

- Game profiles already exist, games can be auto-discovered/auto-added, and Core can watch the foreground app while Gaming is closed.
- Current profile editor primarily stores package, kill list, DND, brightness, rotation, and screen timeout.
- Core checks foreground app every 5 seconds, saves current display/rotation/timeout/DND settings, applies the selected profile, then restores saved settings when leaving.
- The current Core profile applier does not apply a per-game Android GameManager mode, FPS intervention, or render downscale.
- Gaming already has hardware telemetry and CPU/GPU/RAM benchmark history. It does not yet provide a verified in-game FPS/session overlay. Its existing WebGL benchmark FPS must not be relabelled as game FPS.

## NullCloud target: Manual + Auto Read

### Modes

1. **Manual** — preserve today's workflow and all existing action choices.
2. **Auto Read** — one tap starts an explainable pipeline. The user can still override any stage or switch back to Manual.

### Auto Read pipeline

1. **Ingest**
   - URL, PDF, pasted text, Android Share intent.
   - Detect source type, title, language, page count/length, and extraction limitations.
2. **Classify**
   - Detect document family: article, technical documentation, code/repository page, research paper, product/specification, tutorial, policy/legal, or general text.
   - Detect likely intent: learn, troubleshoot, compare, extract facts, follow steps, or reference.
   - Show classification and allow correction.
3. **Plan**
   - Select output sections based on source and intent (not a fixed generic summary).
   - Choose chunking/context strategy using actual selected model context and source length.
   - Prefer NullCloud's configured reader model on 8083; use the active Chat model only under existing Family routing rules. Never stop, replace, or share Chat's 8080/8081/8082 servers.
4. **Process**
   - Produce: executive summary, key facts/numbers, concepts, steps, commands/code references, risks/caveats, open questions, and source map as applicable.
   - Use source-grounded answers. Mark missing information and extraction gaps.
5. **Verify**
   - Attach URL, page, or section provenance to extracted claims where available.
   - Do not invent page citations for plain text or unstructured pages.
6. **Knowledge proposal**
   - Offer reusable cards with title, tags, source, extracted content, and confidence/provenance.
   - Do not silently promote uncertain model output to verified knowledge.
7. **Save / continue**
   - Optional auto-save to NullCloud Library.
   - Offer collection/project grouping, compare with saved sources, and send selected findings to Chat/Parallel.
   - Background jobs should expose progress, cancel, and resume/retry state.

### Distinctive NullCloud features

- **Read → Understand → Extract → Learn** as one workflow.
- **Source Map**: each claim points to its page/heading/URL when the source format allows it.
- **Knowledge Cards with provenance**: show source, extraction date, model, and verification state.
- **Compare Sources**: compare two or more saved sources and explicitly identify agreements, conflicts, and unique claims.
- **Technical Mode**: extract commands, APIs, dependencies, version constraints, code blocks, and troubleshooting steps separately.
- **Offline Queue**: process already-ingested text/PDFs without network; URL fetching is the only network-dependent ingestion step.
- **No silent truncation**: report pages/characters processed and exactly what was omitted.

### NullCloud acceptance criteria

- Manual mode output and actions remain unchanged.
- Auto Read can process URL, PDF, and pasted text.
- Classification and selected plan are visible before or during processing.
- Long-source handling reports coverage and omitted content.
- Saved results preserve provenance and can be reopened.
- A failed/unsupported PDF extraction gives a precise reason; no empty-summary success.
- All model traffic stays on the correct local endpoint, with NullCloud isolated on 8083.
- Auto-save and card creation are user-configurable.

## Gaming target: Profiles + FPS + Session Intelligence

### Profile model

A profile is per package and contains nullable settings: null means “leave the current device value alone”.

Recommended fields:
- Profile preset: Standard, Performance, Balanced, Battery Saver, Custom.
- Android GameManager mode: standard / performance / battery, only when supported.
- FPS intervention target: 30 / 40 / 45 / 60 / 90 / 120 / device-supported maximum / system default, only when supported by that OS/device/game.
- Render downscale: optional supported Android intervention values; default off.
- Display refresh preference: informational or applied only through a verified device-supported API.
- Brightness, orientation, screen timeout, DND.
- Optional app isolation list (existing kill list), off by default.
- Session recording and HUD layout preferences.

Core must:
- Snapshot every setting it will change before applying a profile.
- Apply only explicitly configured fields.
- Check OS/device support and command success.
- Restore the exact prior value when the game leaves, when watch is disabled, and after service recovery where possible.
- Report applied / unsupported / failed per field. Never report a profile as fully applied if only part succeeded.

### FPS and live telemetry

Provide two clearly labelled measurement tiers:
- **Basic / unprivileged**: refresh cadence and device readings that Android exposes. Do not label refresh rate as actual game FPS.
- **Verified game FPS**: SurfaceFlinger/FrameTimeline or equivalent compositor-backed measurement when the device and granted Core/ADB/Shizuku capability permit it.

HUD/session metrics:
- FPS, average FPS, frame-time distribution, 1% low where sample count is sufficient, dropped/janky frames.
- CPU/GPU load and clocks when exposed by the device.
- CPU/GPU/battery temperature where exposed.
- Battery power draw where reliable.
- Network latency/jitter only when the user enables the probe.
- Recording timeline and exportable session report.

### Smart controls without taking away control

- Automatic profile activation on foreground game detection remains available.
- No automatic RAM cleaning, thermal guard changes, governor changes, or forced app killing by default.
- Optional user-authored rules can be added later, but each rule must be explicit, previewable, reversible, and disabled by default.
- Add a visible “Restore device settings” action and a current-profile status card.

### Distinctive Gaming features

- **Profile Lab**: compare two sessions/profiles for the same game on the same device.
- **Frame Stability Score**: derive only from measured frame-time consistency and dropped frames; show the formula and sample count.
- **Thermal/Power Cost**: correlate frame pacing with temperature and battery draw, without claiming causality from correlation alone.
- **Device Capability Map**: show which sensors, GameManager interventions, and privileged FPS sources are actually available on this phone.
- **Profile receipts**: a before/after record of each setting, command result, and restoration.
- **Per-game presets**: competitive (stable high FPS), balanced, battery, and custom; never assume one preset is best for every game.

### Gaming acceptance criteria

- Existing profiles continue to load; new fields are optional and backward-compatible.
- Each profile can set a game mode/FPS intervention only if the device reports support.
- Core snapshots and restores the previous game mode/intervention state.
- Unsupported FPS is shown as unavailable with a reason, not 0 FPS.
- Overlay is opt-in and its polling overhead is measured.
- Session metrics are labelled with source and precision.
- No hidden thermal/RAM automation or forced process killing is introduced.

## Delivery order

1. **NullCloud Auto Read MVP**: add Manual/Auto selector, classification/planning prompt, source coverage metadata, optional auto-save, and card proposal review.
2. **Gaming profile schema + Core restore contract**: add nullable game mode/FPS/downscale fields, capability checks, before/after receipt, and exact restore logic.
3. **FPS measurement foundation**: implement a capability probe and a truthful basic/verified distinction before building the HUD.
4. **Gaming session HUD/history**: overlay, recordings, frame-time stats, profile comparison, export.
5. **Cross-app loop**: NullCloud knowledge cards and Gaming performance receipts become readable by Meridian Chat; Parallel can turn technical findings into reviewed fix cards.

## Research references

- AnythingLLM Mobile: https://docs.anythingllm.com/mobile/overview
- Anvit offline document AI: https://www.anvit.app/
- Samsung Game Launcher / Game Plugins: https://www.samsung.com/ca/support/mobile-devices/galaxy-phone-set-up-game-launcher/
- FPS Meter: https://f-droid.org/en/packages/com.rdevzph.fpsmeter/
- GameCore profile and telemetry design: https://github.com/Dreamucxe/GameCore
- Android GameManager API: https://developer.android.com/reference/android/app/GameManager
- Android Game Mode API: https://developer.android.com/games/optimize/adpf/gamemode/gamemode-api
- Android GameManager shell command source: https://android.googlesource.com/platform/frameworks/base/+/12f5992e4df6/services/core/java/com/android/server/app/GameManagerShellCommand.java
- Android frame-rate measurement guidance: https://developer.android.com/games/optimize/framerate
- Perfetto FrameTimeline: https://android.googlesource.com/platform/external/perfetto/+/e01069ca0fc634849b7b2ccf2384546ba043e58e/docs/data-sources/frametimeline.md
