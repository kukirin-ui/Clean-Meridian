# Meridian Living World — source audit findings

**Audit snapshot:** 2026-11-29  
**Archive:** `meridian-foundation.tgz` (62,898,755 bytes; SHA-256 `793e45475c2f115dd9e389dd84e5209ff10528fea23242e3d2da01518a9c8298`)  
**Archive commit:** `e74f7ab826b49192fc5606f15661ca2703c01a83` (`Version 3.0.10`)  
**Current GitHub base used for work:** `300-foundation` = `fefdba2f982e45d03eff065f554724d939091912`

## Provenance / branch corrections
- The archive is a full repository snapshot and contains the Git object store, not just source files.
- Archive's embedded local `300-foundation` ref was stale and pointed to its own archive main commit (`e74f7ab`). It does not represent current remote `300-foundation`.
- GitHub compare shows archive commit `e74f7ab` is an ancestor of current `300-foundation`, which is 22 commits newer than the archive snapshot.
- GitHub `main` (`19107b98`) is 13 commits behind current `300-foundation` (the compare is base foundation, head main, status behind).
- `ne-diraj` was corrected to current `300-foundation` SHA `fefdba2f` using a lease against its previous SHA. Its current GitHub protection flag is false; it is not technically protected yet.
- Repo Auto-merge setting was previously checked as disabled (`allow_auto_merge=false`). Branch protection/ruleset permissions could not be fully configured/verified.

## Archive inventory
- Tracked files on archive main: 3,011; archive `300-foundation` ref: 2,946.
- Top-level systems: `apps/`, `shared/`, `knowledge/`, `docs/`, `tests/`, `tools/`, `brand/`, `third_party/`, `out/`.
- The five app web roots: Chat, Core, Gaming, NullCloud, Parallel. Core's WebView is hosted by `HubActivity`.
- Shared web layer contains 40 code/data files (about 8.52 MB): theme, deck, pulse, voice, schema runtime, ports, router, learning/cards/knowledge, mind, icons, sound, motion, peer-mesh state and shared knowledge pack.
- Archive source-only scan (Java/JS/CSS/HTML): Chat 22 files, ~1.95 MB; Core 173 files, ~2.96 MB; Gaming 4 files, ~1.79 MB; NullCloud 11 files, ~1.43 MB; Parallel 25 files, ~3.08 MB. These exclude decoded smali/originals and are not total APK size.
- App HTML is assembled from shared pinned files and include markers. Shared files are pinned per app. Never modify shared assets and assume all apps inherit the change; pinning and build output must be updated/tested explicitly.

## Existing systems to preserve/reuse
- Shared navigation/deck: `shared/web/meridian-deck.js`, `meridian-router.js`, `HubNavigation`.
- Shared theme/preferences: `meridian-theme.js`, `meridian-fx.js`, app theme/presets and Core Theme Studio.
- Existing Motion engine: `shared/web/motion.js` normalizes relative device motion, filtering/dead-zone/clamp, preference and visibility changes. Core uses `MfxMotion` and `MfxGL`; do not introduce a second sensor listener/gyro engine.
- Core render: `apps/core/web/hub.js`, `mfx-gl.js`, `motion.js`, `hub-theme.js`; the Core menu already has a 3D/WebGL scene, motion-aware rendering and Motion Off behavior.
- Core Java host: `HubActivity` already calls `hubPause/hubResume`, WebView pause/resume and existing bridge contracts. Renderer failure/recovery remains a test target.
- Shared state/bridge/knowledge: `meridian-schema-runtime.js`, `meridian-bus.js`, `meridian-mind.js`, `meridian-knowledge.js`, `meridian-learn.js`, `meridian-cards.js`, Core data provider, typed ports. Do not add another state store, bus, trust ledger or learning authority.
- Parallel is a large feature-rich workbench (diagnose/repair/plan/console/files/tools/codegen/trace/recipes etc). UI migration must map every feature and preserve state/deep links.
- Chat has many model/provider, cards/skills, memory, family, storage, adapters, phone/tweaks, connectors and voice-related modules; keep conversation/composer first.
- Gaming has device/hardware, tuning, benchmark, profiles, tools and safeguards; manual control remains a principle.
- NullCloud is source/read/research, library and card workflow; evidence remains visible and trust promotion remains Core-owned.

## Findings that require follow-up

1. **Stale documentation:** `docs/SUITE-MAP.md` is dated 17 Nov and `docs/architecture/family-diagram.md` contains historical decoded-smali/package details. Reconcile with current source and manifests before feature moves.
2. **Duplicate ownership surfaces:** model controls, device telemetry/tuning, Termux connection, benchmark and release-RAM actions appear in multiple apps. Distinguish owner, mirror, shortcut and fallback before hiding/moving.
3. **Large inline app pages:** Chat/Core/Gaming/NullCloud/Parallel HTML have substantial inline CSS/script/markup and multiple assembler includes. No blind replace or global selector override.
4. **Renderer/motion:** Core already has one motion system; audit lifecycle cleanup and frame scheduling rather than add parallel loops.
5. **Bridge contract check failure (archive build):** `tests/bridgecheck.py` reports `MeridianPhone.webGet` absent in Parallel and NullCloud, while shared `meridian-cards.js` offers a fallback `checkSource()` that calls it. The current cards helper checks for a method before calling and returns an unavailable error, so the feature degrades, but the source check remains failing and the bridge feature is not uniformly available. Investigate whether the intended route is Core-mediated async fetch, a narrowly allowed app bridge, or hide the action where unavailable. Do not add a synchronous unbounded network bridge on the UI thread.
6. **Test harness:** `tests/pulsefake.js` fails standalone in Node because it references `window` without a stub. The runner doesn't exclude this fixture. `tests/debugtest.js` exceeds the runner's 45-second limit in this environment. `tests/webtest.py` fails because Playwright Chromium is not installed. These are harness/environment issues to classify, not runtime defects automatically.
7. **Build:** `python3 tools/pins.py check` passed on the archive. `python3 tools/assemble.py build` assembled all five web assets successfully.
8. **Test runner:** archive test run ended with aggregate `PASS=63 SKIP=99 FAIL=1`; the runner's FAIL field is a boolean aggregate. Individual failures observed in logs: debugtest (45s timeout), pulsefake (missing `window`), bridgecheck (Parallel/NullCloud webGet), webtest (missing Playwright browser). The 99 skipped suites require Playwright. These are archive tests, not current-foundation device tests.

## UI prototype status
- A local, standalone HTML concept prototype exists in the working container at `/mnt/data/meridian_audit/prototype/meridian-living-world.html`.
- It uses mock data only and demonstrates the connected five-app layout and visual language; it is not wired to Android bridge or production app state.
- The new design document `docs/MERIDIAN-LIVING-WORLD-REDESIGN.md` defines the target architecture, feature visibility map, ownership, navigation, render contract and migration gates.
- No production app HTML/CSS/JS has been rewritten in this branch yet.

## Required next implementation work
- Create a current-source route/control/permission/bridge/port map for every app and sheet.
- Build the prototype against existing theme and deck contracts; remove mock state and use existing owners/bridges only after integration.
- Create shared components/tokens in pinned shared web, pin each app only after tests/build.
- Integrate the five app shells as one migration sequence, preserving existing controls, routes and settings.
- Fix/resolve the bridge evidence check and test-fixture problems as separate commits.
- Build all APKs with CI toolchain; run browser suites and Galaxy S26 device QA; test crash recovery and memory/frame-time.
