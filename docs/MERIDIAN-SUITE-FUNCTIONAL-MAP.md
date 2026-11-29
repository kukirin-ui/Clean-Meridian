# Meridian Suite Functional Map — UI Experiment Reference

**Audit date:** 2026-11-29  
**Reference:** `ne-diraj` (current `300-foundation` snapshot)  
**Work branch:** `meridian-living-world`  
**Scope:** Subsystem inventory, ownership, visibility, dependencies. This is not a UI rewrite, and it does not claim every button has been interactively crawled.

## Guardrails
- A feature must never be deleted just because it looks duplicated. Classify it first as owner, read-only mirror, shortcut, fallback, or legacy.
- Keep capability ownership separate from visual location. A shortcut invokes the owner; it must not create another controller or state store.
- Keep existing data, routes, bridge methods, ports, schemas, permission checks, model-free fallbacks and confirmations.
- Core remains shared authority; UI is a view, not a replacement architecture.
- Motion Off must stop sensor, RAF, timer and observer work—not only hide animation.
- Static code/path inventory is verified from the GitHub tree. Dynamic routes, hidden sheets, localized labels and action-handler links still require a manual screen crawl.

## 1. Ownership and visibility overview

| App | Canonical role | Entry surface (primary) | Secondary/contextual | Advanced / hidden until requested |
|---|---|---|---|
| **Chat** | Intelligence, conversation, model engine & providers | Chat thread, composer, active model/status | model picker, family cards, knowledge, projects, memory, skills, voice, tools, attachments, connectors | inference settings, adapters, storage, provider/API keys, phone-tuning shortcuts |
| **Core** | System authority, suite hub, privileges, telemetry/arbitration, knowledge/trust | suite map, status, primary action, app launch | Knowledge Tree, telemetry, ports, peers, leases, trust, care/health, voice | setup/pairing/elevation, permissions, logs/reports, maintenance and trust detail |
| **Gaming** | Device/performance control, monitoring, safeguards, profiles | device summary, selected profile, safeguard state | live graphs, tuning, benchmark, profiles, shortcuts, device care | cluster/governor/performance controls, privileged actions, app isolation/kill, permissions/confirmations |
| **Parallel** | Termux workbench, diagnosis, repair, build and file workflows | active workspace/task, console/status | Diagnose, Plan, Files, Tools, Repair, code generation, recipes, sandbox, trace/repro/lab | raw command/output details, filesystem destructive actions, permission grants, generated-code save |
| **NullCloud** | Reading, research, source capture, library and card candidate workflow | input/reader, active document, run/stop, output | PDF/text, sources, library, save/share/export, family import, Doctor | standalone model fallback/install, advanced model/RAM/thread/context/GPU configuration, source/evidence detail |

## 2. Canonical capability ownership (proposal to verify on 3.0.11)

| Capability | Owner | Mirror/shortcut surfaces | Design rule |
|---|---|---|---|
| privilege/elevation, helper connection, capability probing | Core | app headers/connect entry points | show status in apps; setup/actions belong to Core |
| shared telemetry source and publish | Core | Chat/Gaming/Parallel/NullCloud summaries | no extra sensor readers; show stale/unavailable distinctly |
| model inventory, engine, primary/helper/classify/format roles, providers/keys, discovery, per-model configuration | Chat | Gaming benchmark, Parallel Mesh, NullCloud model fallback | owner settings in Chat; other apps link/consume via Core contracts |
| phone tuning, cluster/performance knobs, heat safeguards, profiles, app isolation/device care | Gaming | Chat phone/tweaks, Parallel phone/mesh, Core status | owner Gaming; manual control remains explicit |
| Termux setup/pair/connect, console, plans, build, files, tools, diagnostics, repair, recipes | Parallel | header Connect shortcuts, Core status | Parallel owns tasks; shortcuts open it |
| reading, research, source extraction, PDF, page/link/file input, NullCloud library | NullCloud | Chat links/knowledge views | source/provenance retained |
| family knowledge/cards/learning/retrieval/trust promotion | Core authority/shared knowledge layer | Chat, Parallel, NullCloud, Core | surface contextually, but promotion/trust remains Core governed |
| shared theme, window/effects, sound, voice, pulse, deck/shell, motion | shared layer | all five apps | single preference/state owner, no parallel implementations |

### Historic duplication notes
`docs/SUITE-MAP.md` (17 Nov audit of 2.5.8) lists model engine controls (4 surfaces), heat guard (5 depending on counted surfaces), model discovery (4), phone tweaks (4), live readings (5), Release RAM (4, Termux connect/setup (4), provider/API keys (2), benchmark/speed test (2). These are **historic indicators**, not newly verified 3.0.11 counts. Shortcut vs owner vs fallback must be checked individually.

## 3. Chat — intelligence and model owner

**Entry:** `apps/chat/web/index.html` (~36.9 KB in audit ref). 16 app-specific JS modules (with some duplicated basename `chat.js` representing main page + module), plus shared modules. Android host/bridge code exists in `apps/chat/added-java/`, `build-java/` and Android source tree. Exact callable methods: `docs/architecture/bridge-contract.md`.

| Files/modules | Functional area | UI placement |
|---|---|---|
| `chat.js` | main conversation controller, message lifecycle/composer | primary screen; always accessible |
| `model-lab.js`, `model-cards.js` | model configuration and model cards | Models drawer/detail |
| `embedding-search.js`, `meridian-knowledge.js`, `meridian-cards.js`, `meridian-learn.js`, `meridian-library.js`, `one-tree.js` | retrieval, family knowledge, card/learning/library actions | inline context/evidence + Knowledge drawer |
| `cognitive.js`, `speed-predict.js`, `autotune.js` | cognitive/model helpers, prediction, tuning support | advanced panel; never silently tune |
| `cluster-switch.js`, `tweaks-pro.js`, `phone-page.js`, `soc-presets.js` | phone and SoC tweaks, cluster interface | Gaming-owned screen or shortcut; keep model-specific needs only |
| `storage-page.js` | storage/model files | Storage drawer |
| `adapters-page.js`, `connectors.js`, `meridian-adapters.js` | adapters and integrations | Connections panel |
| `meridian-family.js` | family settings/interaction | Family panel |
| `meridian-router.js`, `meridian-links.js`, `meridian-deck.js` | navigation/deck/links | shared shell; reuse |
| `meridian-voice.js`, `meridian-voice-studio.js`, `mfx-sound.js` | voice/audio | composer action + voice settings |
| `meridian-pulse.js`, `meridian-aurora.js` | pulse and Aurora assistant | nonblocking status/help |
| `meridian-doctor.js`, `meridian-tools.js` | doctor/tools | Tools drawer |
| `meridian-theme.js`, `meridian-fx.js`, `meridian-icons.js` | theme/effects/icons | shared design system |

**Always visible:** thread, composer, model identity/load status, send/stop, errors.  
**Contextual:** model chooser, knowledge/source cards, attachment, voice, family, projects, memory, skills, tools, providers/connectors.  
**Advanced:** context, threads, CPU/GPU layers, batch, model-specific controls, adapters/storage, keys.  
**Protect:** do not cover composer, current answer, cancel/stop or evidence. Provider secrets must never become shared UI state.

## 4. Core — central authority and hub

**Web:** `apps/core/web/index.html`, `hub.js`, `mfx-gl.js`, `motion.js`, `hub-theme.js`, `hub-identity.js`, `hub-startup.js`, `hub-helpers.js`, `hub-setup.js`, `hub-health.js`, `hub-care.js`, `hub-knowledge.js`, `core.js`, `meridian-card-outcomes.js`, `theme-presets.js`.  
**Native:** 121 Java files under Core Android path (plus Kotlin sources); Core/elevation are distinct modules.

| Subsystem | Key files | Role | Visibility |
|---|---|---|---|
| hub/render/motion | `hub.js`, `mfx-gl.js`, `motion.js`, `hub-theme.js`, `hub-identity.js`, `hub-startup.js`, `hub-helpers.js` | 3D hub, renderer, motion, theme, boot/identity | central scene; one render engine only |
| home/status | `core.js`, `hub-health.js`, `hub-care.js` | dashboard, health and care | summary tiles; details in sheet |
| setup/privilege | `hub-setup.js`, `elevation/`, `Elev.java`, `WorkService.java`, `HubActivity.java` | setup, pairing, elevation, bridge | guided setup and access-gated controls |
| knowledge/trust | `hub-knowledge.js`, shared knowledge/card/learn, `Mind/`, `Kernel/`, `Reasoner/`, `Mirror/`, `Learning/`, `LibCards.java`, `LibStore.java` | tree, retrieval, learning, trust, outcomes | browse/search first; review/promotion in controlled panel |
| ports/telemetry | `HubData.java`, `Ports.java`, `PortRules.java`, `PhoneTlm.java`, `core-telemetry.js`, `core-link.js`, bus | typed communication, telemetry, commands/events | status and read-only monitoring; actions are separate |
| peer mesh | `PeerMesh.java`, `PeerMeshProtocol.java`, `PeerModelTasks.java`, `PeerModelTaskPolicy.java`, peer-mesh-state JS | discovery, peer protocol, task policy/state | peers/leases panel; home shows summary only |
| Model Gate | `ModelGate.java`, `WorkService.java`, model-port docs | mediated model access and arbitration | concise port status; queues/roles on demand |
| family/state | `FamilyCenter.kt`, `FamilyDataProvider.java`, `FamilyLink.java`, `FamilyPrefs*`, `CoreRuntime.kt`, `CoreState.kt`, `LinkMachine.java`, `LinkSnapshot.java` | family link, prefs, runtime state | setup/status panel; clear lifecycle states |
| maintenance | `Health.java`, `Maintenance.java`, `MaintRules.java`, `CareAction.java`, `Caretaker.java`, hub care/health | checks, policy and care actions | home summary; evidence in details |
| work/task lifecycle | `WorkService.java`, `Wake.java`, `WakeCmd.java`, `TermuxDone.java`, `GateAction.java`, `GamePosture.java`, `CoreVpn.java`, `PairNotify.java`, `LearnDaily.java` | work requests, wake, leases, Termux handoff, events | task cards show owner, state, progress, stop when supported |
| voice | `Auralis/`, Sherpa ONNX wrappers | voice, wake, DSP, G2P, lexicon, speech gate, recognition/TTS | optional voice panel, nonblocking status |

**Home always:** suite identity, Core status, app destinations, primary action.  
**Contextual:** Knowledge Tree, phone telemetry, ports/models, peers, leases, Trust Ledger, Care/Health, self-test.  
**Advanced:** pairing, permissions/elevation, raw logs/reports, maintenance, ledger details, voice-engine internals. Sensitive operations require deliberate confirmation.

## 5. Gaming — device/performance owner

**Web:** `index.html` (~369 KB), `gaming-helper.js`, `gaming.js`, background module. Native helper: `GameScan.java`.

| Feature | Existing surface/logic | Visibility |
|---|---|---|
| home/device status | home and device-care summaries | home quick view |
| telemetry | RAM, CPU/cluster, GPU, temp, battery/clock and sparkline IDs | quick summary; charts in monitor detail |
| tuning/heat policy | tuning sheets, heat-stop, safeguard/limit controls | dedicated Tuning area, active safeguard visible |
| game profiles | add/edit/delete/run profile and app shortcuts | Profiles section |
| benchmark | progress, history, abort, verify, export, run options | Benchmark view |
| care/kill/isolation | ZRAM, app isolation/stop, device-care and permission helpers | advanced tools; explain action and confirm |
| shortcuts/help | Connect, shortcuts, Parallel links, docs/support | quick link/status only |

**Always:** current device snapshot, safeguard state, selected profile.  
**Contextual:** graphs, benchmark, profiles, tuning, device care, links/help.  
**Advanced:** cluster/performance controls, permissions, isolation/kill, ZRAM and privileged operations.  
**Manual-control principle:** never silently change thermal, cluster/governor or RAM behavior. User remains in charge.

## 6. Parallel — Termux workbench owner

**Web:** `index.html` (~881 KB), 23 JS modules; native/build helper `NetEvidence.java`.

| Feature group | Modules | UI target |
|---|---|---|
| workspace/tasks | `parallel.js`, `meridian-lab.js`, `meridian-trace.js` | task workspace and state |
| Termux connection/wake | `core-link.js`, `meridian-diag-bridge.js`, `meridian-cloud.js`, `meridian-autofeed.js` | connection strip and guided setup |
| console/execution | `meridian-debug.js`, `meridian-repro.js`, `meridian-struct.js` | terminal with plan/output/evidence/stop |
| diagnosis/repair | `meridian-diag.js`, `meridian-diag-fix.js`, `meridian-diag-methods.js`, `meridian-diag-code.js`, `meridian-repair.js`, `meridian-recipes.js` | diagnose → evidence → plan → approve → fix → recheck |
| planning/build/codegen | `meridian-gen.js`, `meridian-codegen.js`, `meridian-codegen-save.js`, `meridian-forge.js` | plan/build/code panels; preview before save |
| files/projects | `meridian-mbd.js`, `meridian-mbd-tree.js`, filesystem page controls | file tree/editor; preview move/rename/delete |
| tools/knowledge | `meridian-sandbox.js`, cloud, knowledge/cards/library, `one-tree.js`, `skill-trees.js`, learn | Tools/knowledge drawer |
| evidence/network/schema | `meridian-diag-bridge.js`, `meridian-diag-tools.js`, `meridian-net.js`, schema runtime, adapters | evidence/network/bridge/schema details |
| assistant/voice | shared Aurora/voice/Auralis components | help panel and optional voice |

**Always:** current task/workspace, console access, task/connection status, stop/cancel when available.  
**Contextual:** Diagnose, Plan, Files, Tools, Repair, Code/Build, recipes, sandbox, trace/repro, lab.  
**Advanced:** raw commands/logs, destructive filesystem actions, permissions, generated code/save, environment settings. Never execute destructive action on tap without preview and explicit approval.

## 7. NullCloud — research and reader

**Web:** `index.html` (~157 KB), `nullcloud-studio.js`, background module. Native helpers include `NcBridge.java`, `NcFamily.java`, `NcPdf.java`, `NcPrompts.java`, and build-side `NcNet.java`, `NcRadar.java`, `NcStudio.java`.

| Feature | Surface | Visibility |
|---|---|---|
| read/research | source/text reader, input canvas, run/stop/status/result | primary workspace |
| PDF/text/page/link | pick PDF, paste text, page/link actions | reader tools near input |
| model-assisted reading | Chat engine if available; NullCloud standalone fallback | model badge; advanced settings |
| result actions | copy/share/save file/save Library | result toolbar |
| library | browse/open/search/query/copy/share/export/delete | library drawer/page |
| evidence | source links/provenance and candidate learning | evidence drawer |
| model/device setup | find/download/open model, RAM, auto suggestion, threads/context/GPU, engine start/stop | fallback setup, advanced |
| family import | import knowledge/cards | explicit import sheet |
| doctor/support | NullCloud Doctor/result, contact | help drawer |
| shared UX | router/deck/theme/pulse/voice/Aurora | common shell |

**Always:** document/input, reader state, run/stop, progress, output.  
**Contextual:** library, source panel, save/share/export, family import, Doctor, model fallback.  
**Advanced:** engine install and performance settings. Single source stays SOURCE; candidate cards do not become trusted merely by research.

## 8. Cross-app data/command relationships

```mermaid
flowchart LR
  CORE[Core: authority, privileges, arbitration, telemetry] --> CHAT[Chat: model owner]
  CORE --> GAM[Gaming: device owner]
  CORE --> PAR[Parallel: Termux/workbench]
  CORE --> NULL[NullCloud: research]
  CHAT -->|model requests through ModelGate| CORE
  NULL -->|Chat model / fallback| CHAT
  PAR -->|wake and task lifecycle| CORE
  GAM -->|device telemetry/actions| CORE
  CHAT -->|learning candidates/evidence| CORE
  NULL -->|research candidates| CORE
  PAR -->|learned content| CORE
  CORE --> KT[Knowledge Tree / Trust / Learning]
  KT --> CHAT
  KT --> GAM
  KT --> PAR
  KT --> NULL
  SH[Shared shell: theme, deck, router, schema, bus, motion, voice] --- CHAT
  SH --- GAM
  SH --- PAR
  SH --- NULL
  SH --- CORE
```

The diagram describes the ownership model; exact runtime call direction for each action must be confirmed by bridge/port contract and call-site tracing before implementation.

## 9. Shared web layer — 41 JS/JSON assets in audited tree

| Shared family | Files | UI/architecture rule |
|---|---|---|
| Design/effects | `meridian-theme.js`, `meridian-fx.js`, `mfx-design.js`, `theme-presets.js` | consolidate tokens; avoid competing overrides |
| Shell/navigation | `meridian-deck.js`, `meridian-router.js`, `meridian-links.js`, `mshell.js` | reuse existing shell, deck and route primitives |
| schema/communication | `meridian-schema-runtime.js`, `meridian-bus.js`, `port.js`, adapters | contract-bound messaging; no new bus |
| Core integration | `core-link.js`, `core-telemetry.js`, `meridian-priv.js`, peer-mesh-state | single Core authority, mirrors are read-only |
| knowledge | `meridian-knowledge.js`, `meridian-cards.js`, `meridian-learn.js`, `meridian-library.js`, `one-tree.js`, `skill-cards.js`, `skill-trees.js`, `knowledge-pack.js` | one shared knowledge model and visible provenance |
| assistant | `meridian-mind.js`, `meridian-aurora.js`, `meridian-pulse.js` | nonblocking assistant/help |
| audio | `meridian-voice.js`, `meridian-voice-studio.js`, `mfx-sound.js` | explicit mic/voice state and permissions |
| rendering | `meridian-icons.js`, `mfx-gl.js`, `motion.js` | Core owns the 3D scene; lifecycle cleanup |
| utilities | `meridian-report.js`, `meridian-doctor.js`, `meridian-tools.js`, `meridian-net.js`, `mclock.js` | reports/diagnostics/network in contextual drawers |
| data/assets | `config.json`, `shared.json`, `knowledge-pack.json`, `sandbox-sets/`, `img/`, `skills-workspace/` | respect per-app pin lists |

Pinning is per app in `apps/<app>/web/shared.lock.json` and consumers are described in `shared/web/shared.json`. Changes require pin checks and assembly; don't assume shared file changes reach every app.

## 10. Native, bridge, permission, and storage map

| Layer | Main files/contracts | Design consequence |
|---|---|---|
| Core host/WebView | `HubActivity.java`, `HubNavigation.java`, `HubWork.java`, `HubData.java`, `CoreApp.java` | native lifecycle, renderer, routing and bridge host |
| elevation | `apps/core/android/elevation/`: pairing, ADB auth, SPAKE2, token checks, server/client/store | pairing is a guided privileged zone, separate success/failure/permission states |
| Core services | `WorkService.java`, `ModelGate.java`, `WakeCmd.java`, `TermuxDone.java`, `GateAction.java` | queues, model ports, tasks, wake and completion |
| telemetry/ports | `PhoneTlm.java`, `FamilyDataProvider.java`, `Ports.java`, `PortRules.java` | read-only/stale/unavailable states; action-request UI separate |
| knowledge storage | `LibStore.java`, `LibCards.java`, `LearnDups.java`, Mind/Kernel/learning | cards, search, merge, trust and learning UI |
| app native helpers | Chat: `BrainLink`, `CloudGate`, `CoreElevate`; Gaming: `GameScan`; NullCloud: `NcBridge`, `NcFamily`, `NcPdf`, `NcPrompts`, `NcNet`, `NcRadar`, `NcStudio`; Parallel: `NetEvidence` | exact methods/guards live in bridge-contract; no UI action without method and error-state mapping |
| permissions/config | five Android manifests, network security/backup/resources | feature availability must reflect permission state and Android restrictions |
| build | `tools/assemble.py`, pin tooling, Gradle modules, CI workflows | UI migration must assemble all app web bundles and compile/test APK modules |

## 11. Ports and resource ownership (docs/ports.json)

- `cap.now`: Core-owned capability status (shell/root and wake capability).
- `prm.engine`: Chat-owned optional model engine config. Documented Chat roles: 8080 primary, 8081 classify, 8082 format; 8083 reserved. NullCloud fallback 8087; embedding 8085/proxy 8086. Model-free paths remain valid. Other apps use Core mediation/ModelGate.
- `tlm.phone`: Core-owned phone telemetry publication.
- `prm.*`: owner writes settings; consumers read.
- `cmd.*`: one designated app consumes command; UI must show request, owner, pending/complete/error status.
- `evr.*`: event/report append path.
- `keyed` entries and schema byte limits are defined in port descriptions. Use schema/runtime validation; never pass unrestricted UI JSON.

Exact port schemas and owner IDs are authoritative in `docs/ports.json`; regenerate Core/JS contracts and run port tests after changes. This table is an orientation only.

## 12. Navigation, visibility and action safety matrix

| User intent | Primary destination | Shortcut | Preserve |
|---|---|---|---|
| Ask/continue AI | Chat | Aurora/assistant | thread, composer, model and send/stop state |
| Find/load/switch model | Chat Models | Gaming Benchmark, Parallel Mesh, NullCloud fallback | model identity, active state, config and busy/error |
| Research a source/PDF | NullCloud | Chat link handoff | source, progress, output, cancellation |
| Review/save family card | Knowledge/Chat/NullCloud/Parallel | Core Knowledge Tree | source, grade, provenance, trust outcome |
| Tune phone/heat | Gaming | Chat/Parallel phone shortcuts | current settings, guard, reset and confirmation |
| Benchmark/game profile | Gaming | quick entry | run settings, history/result |
| Diagnose/fix | Parallel | Doctor shortcut in other apps | evidence, proposed fix, approval, recheck |
| Termux shell/build/files | Parallel | header Connect | task, working directory, output, exit/cancel |
| Pair/elevation | Core | Connect links | capability, permission, pairing lifecycle |
| Theme/motion/voice | shared settings | every app | single preference, sensor lifecycle |
| Peer/model mesh | Core | Chat/Parallel model surfaces | peer identity, owner, lease, port and recovery state |

## 13. UI structure for future experiments (without moving capabilities yet)

**Core:** top status strip; center world/map; five app nodes; collapsible left assistant/action rail and right knowledge/status rail; bottom status strip. Home summary is not a full diagnostics page.  
**Chat:** conversation-first, composer anchored, compact model badge, contextual knowledge/evidence; tools/settings in drawers.  
**Gaming:** device summary, selected profile, safeguards first; detailed readings/tuning/benchmarks on demand.  
**Parallel:** active workspace is the main canvas; console/output, plan and task evidence stay together; tools contextual.  
**NullCloud:** reader-first; source/evidence panel alongside document; library/research tools contextual.

## 14. Performance and accessibility guardrails

- Avoid per-row live blur; use opaque/translucent surfaces, thin borders and static/pre-rendered artwork.
- Animate only transform/opacity unless profiling proves otherwise; avoid layout-affecting animation.
- `will-change` only on measured hotspots and remove after transition; not global.
- One Motion/sensor source; rate-limit/batch native-to-JS updates and update CSS variables, then use RAF to render.
- Stop timers, RAF, sensors, observers and WebGL resources on page hide/exit; renderer recovery must be bounded, no reload loop.
- Motion off = no continuous scene/gyro work.
- Do not hide touch/keyboard focus, readable labels, error states, offline/stale status or 44dp-ish touch target needs.
- No performance claim (120fps, low RAM, zero lag) without profiler/trace/device evidence.

## 15. Audit completion status

| Audit area | Status |
|---|---|
| GitHub tracked-tree and app file inventory | **Done** (reference commit) |
| App entry/script inventory | **Done** |
| Subsystem-level function mapping | **Done** |
| Ownership / duplicate surface classification | **Mapped, some historic counts only** |
| Shared dependencies and Core/port ownership | **Mapped from contracts** |
| Screen visibility/priority target | **Mapped** |
| Every dynamic button/route → JS handler → bridge/native method | **Not yet crawled** |
| Exact current duplicate controls and shortcut semantics | **Not fully verified** |
| Every permission request/denial/recovery path | **Not yet audited** |
| All persisted keys, migrations and destructive paths | **Not yet audited** |
| WebView lifecycle/resource leaks across every route | **Not yet runtime verified** |
| Gradle APK build/device smoke tests | **Not run in this map update** |

## 16. Required before production UI migration

1. Manual route crawl for each app, including sheets/drawers, dynamic controls, localization, keyboard, screenshots and deep links.
2. Map action → handler → bridge/native method → permission → data key → error/confirmation state.
3. Classify duplicates as owner/mirror/shortcut/fallback/legacy.
4. Verify pin/shared inclusion and route contracts before shared changes.
5. Prototype visual layout only; mock data stays labeled until integration.
6. Reuse current shell/deck/router/theme/schema/bus, no duplicate state or bridge.
7. Run pin validation, assembly, Gradle tests, bridge/port generators and browser suites.
8. Device QA: portrait/landscape, keyboard, background/resume, Motion On/Off, WebView renderer failure/recovery, memory/frame-time measurements.
9. User chooses design direction before the production shell migration. No merges to `main` or `300-foundation` without explicit permission.
