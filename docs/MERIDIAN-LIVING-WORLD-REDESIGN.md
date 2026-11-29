# Meridian Living World — Connected UI & Architecture Redesign

**Working branch:** `meridian-living-world`  
**Protected reference:** `ne-diraj`  
**Starting point:** current GitHub `300-foundation` commit `fefdba2f982e45d03eff065f554724d939091912`  
**Local archive inspected:** `meridian-foundation.tgz` (62,898,755 bytes; snapshot contains commit `e74f7ab826b49192fc5606f15661ca2703c01a83`, 22 commits behind current GitHub `300-foundation` by GitHub compare metadata)

> This is an architecture and design contract grounded in source inventory. It is not a claim that the full UI has been replaced or device-tested.

## 1. Design intent: turn the dashboard into a living world

The redesign must stop looking like five disconnected dashboards. Meridian is a single living system with five organs, one Core authority, a shared knowledge tree, common navigation and a consistent visual language.

### Visual direction
- Dark, high-contrast, OLED-friendly cosmic environment; keep content contrast and accessibility above decoration.
- A restrained luminous lotus/orbital motif: use one central focal point on Core, not repeated giant hero art in every app.
- Apps feel like distinct zones in the same world: Chat = Intelligence/command, Gaming = device & performance, Parallel = workshop/repair, NullCloud = research/library, Core = system authority and orchestration.
- Cards should be layered and tactile but primarily use solid/translucent surfaces; no blur on every list row.
- Accent colors encode meaning (status, warning, action, trust) and remain consistent across all five apps.
- Motion is an optional enhancement. Motion Off means the visual scene is static and unnecessary loops/sensor work are stopped.

## 2. Screen model and visibility

| Surface | Always visible on entry | Contextual/secondary | Hidden until requested |
|---|---|---|---|
| Core Home | status, central suite map, top-level navigation, essential health | knowledge progress, model ports, telemetry summary, peer/lease state | detailed diagnostics, Trust Ledger entries, permissions, setup steps, theme controls |
| Chat | conversation, composer, current model/connection | cards, skills, memory, projects, provider switch, Termux link, tools | advanced inference knobs, keys/settings, storage, adapters, benchmarks |
| Gaming | device/performance summary, current profile | live readings, tuning, tools, game profiles, benchmark | privileged controls, governors/cluster actions, safeguards and confirmation details |
| Parallel | active workspace/task and primary tools | Diagnose, Plan, Console, Files, Tools, recipes, code/build, APIs | raw logs, command plans, advanced repair, destructive actions and confirmations |
| NullCloud | read/research workspace, current document | library, cards, source evidence, research tools, model fallback | fetched raw sources, privacy review, candidate promotion/evidence detail |

This is a design target only. Before moving or hiding any current feature, its existing callers, deep links, persisted state and permission gates must be mapped.

## 3. Feature ownership — do not duplicate controls

Use the existing owner model in `docs/SUITE-MAP.md` as the migration guide; validate it against current source before moving controls.

| Capability | Owner | Other apps |
|---|---|---|
| Shared data, privileges, leases, telemetry source, Trust Ledger arbitration | Core | read/command through contracts |
| Local model list, inference engine, per-model settings, provider credentials, model gate | Chat | consume via Core-mediated contracts |
| Device readings, tuning, game profiles, heat guard | Gaming | link to owner's view; show read-only status |
| Termux console, repair, plan/build/files/tools/diagnostics | Parallel | invoke/link only |
| Research, reading, evidence capture, card candidates | NullCloud | consume shared family cards |
| Family knowledge promotion and trusted shared state | Core Learning Kernel/Knowledge Tree | contribute candidates/evidence through contracts |
| Shared visual preferences and Motion engine | shared theme/motion layer | all apps |

The ownership table is a contract candidate; duplicate controls identified in `docs/SUITE-MAP.md` must be verified on the current foundation before migration. Do not delete a duplicate merely because it appears duplicated: check whether it is a shortcut, read-only mirror, owner view, or fallback.

## 4. Architecture inventory (archive snapshot)

- Android wrapper + WebView assets: five app roots; Core's `HubActivity` hosts the Hub WebView.
- Shared web layer: theme, deck, pulse, voice, schema runtime, router, learn/cards/knowledge, mind, icons, sound, ports and motion.
- Shared assets are pinned per app with `apps/<app>/web/shared.lock.json`; assembly resolves `/*#include ...#*/` and `shared/web/shared.json`. Never bypass pins during UI work.
- Core owns the hub 3D/WebGL loop (`apps/core/web/hub.js`, `mfx-gl.js`, `motion.js`, `hub-theme.js`).
- `shared/web/motion.js` already provides normalized phone movement, filtering, dead-zone/clamp and Motion preference handling. Do not create a second sensor listener or gyro engine for the redesign.
- Core's Java `HubActivity` already calls WebView lifecycle hooks and its JS `hubPause/hubResume`; validate behavior on renderer termination and navigation.
- App HTML is unusually large and contains inline styles, inline scripts, and assembler include markers. Treat the HTML files as integration boundaries, not as safe places for blind rewrites.

## 5. Cross-app navigation

One shell contract for every app:
- **World switcher**: all five app destinations; opens the target owner app, not a copied page.
- **Back**: current panel/page → app home → Core suite hub, following each app's existing behavior.
- **Quick status**: read-only summary of Core telemetry, Chat model state, Gaming safeguard state and Parallel Termux link.
- **Knowledge shortcut**: opens owner-managed Knowledge Tree/card views; preserves source and trust status.
- **Command/notification**: deep link must include a schema-validated route, bounded arguments and no arbitrary bridge method name.

Do not add a second navigation router or second deck. Reuse existing `meridian-router.js`, `meridian-deck.js`, Core `HubNavigation`, and app entry behavior where possible.

## 6. Layout language

### Core
- Compact top status strip (connection, time, settings).
- Central living map/lotus as the visual anchor.
- Five app nodes orbit around the center; each node displays only a meaningful state indicator.
- Side panels are collapsible: Assistant/actions on left; Knowledge Tree and Today on right.
- Bottom strip: Core health, knowledge, models, phone temperature/battery, ports/leases/trust/Android Lab.
- The home view must not become a second full diagnostic screen. Detailed data belongs in dedicated sheets.

### Chat
- Conversation-first. Model and provider are compact in header; conversation occupies the usable area.
- Prompt composer anchored to bottom and stable through keyboard/resizing.
- Family knowledge/evidence appears inline and can be expanded; never block text entry with decorative overlays.
- Advanced model controls live in a dedicated settings panel.

### Gaming
- Device state first; profile and safeguards visible.
- Hardware metrics are compact and grouped; advanced tuning is opt-in and explicitly user controlled.
- Gaming never silently changes governors, clusters, thermal limits, or RAM policy.

### Parallel
- Workbench, not a dashboard grid. Active task/console occupies primary space.
- Tools are contextual drawers/rail; logs and fix sheets can expand without losing task state.
- Command plan, output and evidence remain linked. Destructive commands require preview + explicit user confirmation.

### NullCloud
- Reader/research canvas with source panel and evidence trail.
- Research actions appear near document; library and card promotion are secondary.
- Single-source results stay source documents, not trusted cards.
- Candidate card shows provenance and promotion status; no hidden trust escalation.

## 7. Render & Motion contract

- Prefer `transform` and `opacity` for animation; avoid layout-triggering animation for decorative motion.
- No per-row `backdrop-filter` on scroll lists; use opaque/translucent surfaces and thin borders.
- Keep live blur limited to major stationary surfaces and prove it via profiling.
- `will-change` is not a global default; only use on measured hotspots, remove after transition.
- Every animation/timer/sensor subscription must have an owner and explicit start/pause/stop/dispose.
- Stop RAF, timers, gyro updates, observers, and listeners when the page/app is hidden or inactive.
- Use existing `MfxMotion` and Core's `MfxGL` lifecycle; do not introduce parallel sensor pipelines.
- Motion Off disables parallax and continuous animation; it must still allow ordinary interaction and transitions.
- Bound renderer recovery; no reload loops. Provide native recovery/diagnostics if WebView renderer is lost.
- Dispose WebGL textures, buffers, geometries and programs on scene exit/context loss; keep non-WebGL fallback.
- Avoid synchronous JS↔native bridge calls and large payloads. Rate-limit state updates and batch low-priority telemetry.

## 8. Shared component contract

Create or evolve a shared design system rather than app-local CSS copies:
- tokens: spacing, typography, corner radius, surfaces, line, accent, status colors, elevation, safe-area;
- components: header, app switcher, panel, drawer, list row, chip, slider, status tile, empty/loading/error states, evidence/trust marker;
- states: default, pressed, focused, disabled, loading, stale, unavailable, warning, error, offline;
- accessibility: readable contrast, scalable text, focus/keyboard state, reduced-motion preference, touch target minimums;
- density: compact data mode and readable default; no content overflow at narrow portrait sizes;
- responsive: portrait phone as primary; landscape/tablet use wider layout without requiring desktop.

## 9. Performance budget and validation

Budget numbers must be established from measurements, not invented:
- record cold start, first interactive, JS long tasks, memory peak/plateau, WebView renderer memory separately;
- record frame-time p50/p95, frame drops, draw calls, texture memory estimates for Core scene;
- benchmark knowledge retrieval p50/p95 and amount of data transferred to UI;
- verify one active render loop, no timer/sensor leaks across 10 navigation cycles;
- compare Motion On/Off, idle/background, active app switching, and renderer crash recovery;
- build and test all five APKs; inspect assembler output and shared pins;
- test visual hierarchy and feature discovery on phone screenshots before retiring existing controls.

A visual improvement is not accepted if it hides a capability, breaks deep links, increases startup work, or causes the renderer to crash.

## 10. Migration sequence (cross-cutting; no app-by-app isolated changes)

1. **Baseline & provenance:** verify archive and GitHub branch ancestry; record exact source commits and file inventory.
2. **Contract map:** reconcile current routes, owners, bridges, ports, permissions, shared pins, and build assembly.
3. **Design prototype:** create new shared shell in a separate prototype; use fake data only and label it.
4. **Integration adapter:** connect shared shell to existing app state and existing bridge APIs; no second state store.
5. **Feature visibility audit:** every existing control gets an owner, new location, visibility rule, deep-link/shortcut and test case.
6. **Whole-suite migration:** change app surfaces in one cohesive branch/commit series, keeping each commit buildable.
7. **Regression:** test routes, shared pins, schemas, permissions, offline mode, motion lifecycle, renderer recovery, model gate, knowledge promotion, Termux workflows.
8. **Device QA:** APK build + Galaxy S26 testing; only then mark stable.

## 11. Source evidence and scope caveats

- `docs/SUITE-MAP.md` describes ownership and duplication from its 17 Nov 2026 audit; it is useful but stale by date. Validate every row against current source.
- `docs/architecture/family-diagram.md` includes older package/smali context and explicitly flags historical permission gaps; not a current manifest verdict.
- `docs/ports.json` is the authoritative port declaration in this archive snapshot; regenerate and compare app/Core port contracts when current branch changes.
- The archive's local `300-foundation` ref is stale and points to the same snapshot commit as archive `main`. Current GitHub `300-foundation` is newer. Use GitHub branch as work base; archive is for deep local inspection and historical cross-check.
- No device benchmarks, APK build or full app interaction test are asserted by this document.
