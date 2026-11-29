# Meridian Master Performance & Architecture Review
**Branch:** meridian-master-performance  
**Base:** core-renderer-stability-gate  
**Goal:** offline-first, low-latency, memory-bounded, secure Meridian runtime.

> Scope honesty: this is a targeted static review and audit harness. Repository tree inventory and core architecture files were inspected, but every source file has not yet undergone manual line-by-line review. No device benchmark or Gradle build is claimed.

## Inventory snapshot
Git tree: 3,018 files; 1,608 within apps/shared/tools/tests. Source extensions counted in that scope: 586 files, ~12.6 MB. Large items include:
- Core scene background JS: ~1.30 MB
- Gaming background JS: ~1.36 MB
- Parallel background JS: ~1.26 MB
- NullCloud background JS: ~1.15 MB
- Chat background JS: ~1.12 MB
- Chat main JS: ~397 KB
- Shared meridian-deck.js: ~158 KB
- Shared skill-cards.js: ~141 KB
- Knowledge pack JSON: ~7.50 MB
- Parallel diagnostic methods: ~145 KB
- Core Mind.java: ~83 KB
Large files are review priorities, not proven bottlenecks; background files may embed model/scene assets. Avoid splitting or deleting by file size alone.

## Preserve strengths
- Five standalone apps; offline/local-first.
- Core is the authority for shared knowledge, privileges and arbitration.
- Shared web assets are assembled from pinned/locked sources.
- Mind uses a read-only shared-memory Mirror for app consumers.
- Learning Kernel is pure Java where feasible, keeping deterministic logic testable.
- Core Android native UI uses Kotlin/Compose; existing Java interoperability is not a reason to rewrite.
- Model roles remain Chat-owned: 8080 primary, 8081 classify-small, 8082 format-small; 8083 reserved; NullCloud standalone 8087.
- Peer Mesh stays opt-in and bounded.
- Meridian manual-control policy remains: no silent thermal, governor, CPU/GPU cluster, or RAM-cleaning automation.

## Prioritized master improvements

### P0 — Core/WebView lifecycle
- Dead renderer must be detached and destroyed, never reused. Recovery is bounded; repeated failure escalates to native Safe Mode.
- Host Java heap is not total WebView memory. Track host and isolated renderer separately.
- Add unresponsive-renderer monitoring only after API/provider compatibility is verified; avoid false-positive reload loops.
- Reproduce Aurora prompt, opt-in navigation, background/foreground, and repeated Core open/close.

### P0 — WebGL/scene work
- Profile CPU/GPU frame time, draw calls, textures/buffers, JS heap, renderer PMF and frame pacing.
- One animation loop per active scene. Stop RAF/timers on exit/background; dispose textures, geometries, buffers, materials, listeners.
- Lazy activate galleries/3D worlds; avoid scene setup during first-shell render.
- Cap render pixel ratio and provide measured adaptive graphics-quality fallback; this must not touch device thermals/governors.
- Avoid default full-screen blur/bloom and large translucent effects unless profiling supports them.

### P1 — Web UI / JavaScript
- Yield/chunk long synchronous jobs. Worker only isolated CPU computations, never UI/Android bridge.
- Avoid full repaint on high-frequency state changes in large scripts; use targeted updates where measured.
- Lazy load cards/tree/page payloads; parse only the needed slice. Page/virtualize lists with hard limits.
- Bound/version bridge payloads; avoid duplicate JSON serialization/copies and synchronous calls.
- Audit interval, RAF, event listeners, and timer cleanup; ensure no duplicate loop after navigation.
- WebView inspection enabled only in debug builds or a deliberate dev setting.

### P1 — Mind/SQLite
- One database helper/owner per DB per process.
- Parameterized SQL, narrow SELECTs, bounded result sets, indexes based on EXPLAIN QUERY PLAN.
- Use framework-recognized WAL configuration when appropriate; do not set WAL manually in a way that prevents framework pool recognition.
- Keep transactions short; no network, filesystem, IPC, waits, or broadcasts inside transaction.
- Measure FTS, ranking, dedup and retrieval loops; add bounded caches only with explicit invalidation.
- Mirror keeps sequence/version/CRC validation, read-only consumers and bounded sections. Test invalid offsets, CRC failures, torn reads, writer shutdown and stale versions.
- Never blindly enlarge SQLite caches: caches consume native memory too.

### P1 — Bridge/services/mesh
- UI thread must not block on ADB/elevation, SQLite, networking, peer calls or model waits.
- Bridge contracts should be narrow, allowlisted, schema-checked, size-bounded, cancellable and versioned.
- Use event/lease/state-change signals rather than high-frequency polling when possible.
- Bound peer concurrency, duration, retries, payloads and cancellation. Preserve local fallback and primary model fairness.
- Avoid repeated discovery/connect attempts when idle; back off and log state changes.
- Audit foreground-service lifetimes, receivers and listeners for stop/unregister cleanup.

### P2 — Languages and toolchain
- Kotlin/Java remain the primary Android languages. Kotlin is not automatically faster than Java; do not rewrite working Java for aesthetics.
- C/C++ (NDK) for measured compute hotspots, SIMD, model/runtime integrations and low-level code only—not normal app logic.
- Rust is a possible memory-safe native choice for isolated parser/data-processing/protocol algorithms if profiling justifies JNI and build complexity. Not a blanket speed boost.
- TypeScript can improve maintainability/contracts of large JS; it does not itself guarantee runtime speed. Compile to supported WebView JS and measure bundle/startup impact.
- Go: keep for developer tools/server-side tasks where useful, not Android UI/JNI-heavy app paths; extra runtime/packaging is unlikely to solve measured phone bottlenecks.
- Python stays in offline tooling/build/QA.
- Review R8/ProGuard, ABI packaging, third-party dependencies and licenses. Do not shrink by filename. Add Baseline/Startup Profiles and Macrobenchmark only after reproducible benchmark setup.

## What to measure before/after
| Path | Capture | Gate |
|---|---|---|
| Cold start | TTID/TTFD, CPU, host/renderer memory | median+p95 repeat runs |
| Aurora | JS long tasks, memory delta, input latency | popup stays lightweight; pages load only on opt-in |
| Knowledge Tree | query p50/p95, bytes read, rendered nodes | bounded pages, no eager full-tree |
| WebGL | frame time p50/p95, draw calls, GPU time, allocations | stable pacing and no growth across cycles |
| Navigation | host/renderer RSS/PMF, heap, live object counts | memory plateaus after transitions |
| Mind/Mirror | query latency, bytes, CRC cost, retries | no torn reads; bounded sections |
| Bridges | calls/sec, payload bytes, latency, timeouts | bounded/versioned, no UI blocking |
| Models/mesh | queue wait, CPU/RAM, latency, cancel/retry | no starvation; local fallback |
| Idle/background | wakeups, timers, services, CPU | inactive work stopped |

## Safety/quality rules
- Speed cannot bypass privacy, TLS/pairing, schema checks, evidence/trust promotion, or permission boundaries.
- No unbounded cache; every cache has size/TTL/invalidation.
- No automatic CPU governor/cluster/thermal/RAM-clean actions.
- Performance degradation is observable and graceful, not silent.
- Offline operation remains the default; providers/peers are optional.

## Implemented in this branch
- `tools/performance-audit.py`: offline scanner counts files/bytes/lines, largest sources, and hotspot markers (intervals, RAF, JSON parsing, bridge markers, DB opener markers). It reports review candidates only, is non-mutating and does not fail for ordinary findings.
- `tests/performanceaudittest.py`: smoke test that runs scanner and validates its JSON contract.

## Validation status
- [x] Created isolated branch from renderer-stability gate; main and 300-foundation untouched.
- [x] Tree inventory and large-file prioritization.
- [x] Reviewed core Android runtime/state, Mind, Mirror, Kernel, LibStore, manifest/build, assembler, and test runner.
- [x] Android official performance research checked.
- [ ] Full source-by-source manual audit of all 586 source files.
- [ ] Scanner executed against full local checkout and output reviewed.
- [ ] Full existing test suite run.
- [ ] Android Gradle build/R8 verification.
- [ ] Galaxy S26 Perfetto, WebView renderer memory, WebGL GPU profiling.
- [ ] Benchmarks and regression comparison.
- [ ] Runtime optimizations beyond the stability recovery verified with device evidence.

Do not merge until remaining validation is done or consciously waived.

## Research links
- SQLite performance: https://developer.android.com/topic/performance/sqlite-performance-best-practices
- WebView Perfetto: https://developer.android.com/develop/ui/views/layout/webapps/trace-webview
- WebView memory: https://developer.android.com/develop/ui/views/layout/webapps/manage-webview-memory
- Android architecture: https://developer.android.com/topic/architecture/recommendations
- Kotlin-first Android: https://developer.android.com/kotlin/first
- NDK memory/language safety: https://developer.android.com/ndk/guides/memory-debug
- JNI: https://developer.android.com/ndk/guides/jni-tips
