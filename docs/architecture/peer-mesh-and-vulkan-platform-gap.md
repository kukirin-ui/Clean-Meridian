# Peer Mesh and Vulkan platform gap — implementation decision

Status: research and integration design, **not a completed Core transport or device-validation claim**.

## Peer transport choice

Do not implement a custom Noise handshake, key exchange, encrypted frame format, or peer discovery protocol in Meridian. Adopt an established open-source transport and keep Meridian-specific authorization/leases/failover above it.

Candidate: **P2pKit**, Apache-2.0, Kotlin Multiplatform. Its published RC provides LAN discovery (JmDNS/Bonjour), TCP transport, persistent X25519 identity, authenticated Noise XX, reconnection, bounded framing, and typed peer/session APIs. The README documents Android dependencies, initialization, LAN transport setup, discovery/advertising, QR parsing, and connecting with a pinned fingerprint. It is a release candidate, not a production audited or phone-tested claim.

Published RC3 coordinates documented by the upstream project:
- `io.github.apdelrahman1911:p2p-core-android:0.7.0-rc3`
- `io.github.apdelrahman1911:p2p-transport-lan-android:0.7.0-rc3`

The upstream project currently advertises newer 0.8.0 release candidates; do not update the dependency without pinning an immutable version and reviewing its migration/API docs. Keep all modules aligned to one version. Avoid plaintext or `AcceptAnyAuthenticatedSameApp` admission. Pin paired identities and let Meridian's own allowlist decide which authenticated peer is authorized to participate.

## Meridian Core integration boundaries

1. Core owns the peer kit lifecycle; sibling apps communicate only with Core's authenticated/signature-protected bridge.
2. Pairing is owner-confirmed and identity-pinned. Discovery metadata (names, addresses, IDs) is untrusted until cryptographic identity verification succeeds.
3. Transport state (`DISCOVERED`, `AUTHENTICATING`, `AUTHENTICATED`, `CONNECTED`, `DISCONNECTED`) is separate from Meridian trust state (`PENDING`, `PAIRED`, `REVOKED`).
4. Heartbeats are authenticated session messages, carry monotonic sequence numbers and protocol versions, and renew leases only after validation.
5. Failover decisions are computed from authenticated peer records and deterministic election policy; capability claims must be negotiated and bounded.
6. Reconnect uses bounded exponential backoff with jitter; explicit owner stop/revoke must prevent automatic restart.
7. LAN discovery is not internet signaling or NAT traversal. Wi-Fi multicast may be blocked by client isolation, guest networks, or hotspot routing. Report degraded discovery rather than claiming a global mesh.

## Peer Mesh integration acceptance tests

- Pairing rejects wrong identity/fingerprint, revoked identity, malformed QR and expired pairing token.
- Noise/TCP session rejects altered frames, oversized frames and replayed application message IDs.
- A peer only renews lease after authenticated heartbeat with increasing sequence number.
- Lease expires on process death/network loss; election converges deterministically.
- Reconnect does not resurrect a revoked or explicitly stopped peer.
- Discovery works across two Android devices on the same LAN; hotspot and client-isolation cases are separately recorded.
- Device tests include Core process restart, app background/foreground, Wi-Fi switch, and low-memory kill.

## Shared Memory Mirror acceptance

The existing Core `Mirror` remains the single knowledge mirror. Do not add a parallel bus. Host-side source tests are not substitutes for Android ART/process tests.

- Multi-reader test: at least 3 reader processes read while writer updates each section repeatedly.
- Readers must never observe torn section/header/CRC data; sequence lock retry behavior is measured.
- Lifecycle: creator process restart, Binder death, remapping, unmapping, stale FD, and version-zero initialization.
- Bounds: fuzz header offsets/counts/lengths, overflow and truncation.
- Performance: capture update/read latency and CPU under concurrent readers on S26.

## Vulkan runtime-supervisor acceptance

Existing startup logic can fall back when Vulkan fails during startup; this does not cover crashes after the server becomes healthy. A future supervisor must:

- supervise only the exact model-server PID and port it started (never `pkill llama-server` globally);
- preserve user-selected CPU/GPU modes and only fallback automatically for `Auto`;
- detect exit, failed health probe, and crash-loop threshold;
- mark backend `DEGRADED`, preserve the crash log, and restart CPU with a bounded retry policy;
- require explicit user consent for repeated GPU retry after crash-looping;
- stop the supervisor as part of an explicit stop/unload operation;
- never bypass Android's thermal protections.

Device campaign: cold start, repeated model load/unload, long generation, context overflow, low memory, app background/foreground, thermal throttling, GPU process/driver reset, and CPU fallback. Capture exact device/OS/driver/llama.cpp build, model/quant, settings, logs and exit codes. A desktop pass is not a Galaxy S26 pass.

## Open-source reference sources

- P2pKit upstream repository and API/readme: https://github.com/p2pKit/P2pKit
- libp2p protocol specifications (Noise, mDNS, identity, ping/lease-adjacent mechanisms): https://github.com/libp2p/specs
- libp2p connectivity/security upgrade overview: https://libp2p.io/connectivity/
- Bitchat Android (Noise-encrypted decentralized mesh implementation): https://github.com/permissionlesstech/bitchat-android
- QPeer Android library (QR pairing, Noise, mDNS, reconnect, key rotation; evaluate code maturity before adopting): https://github.com/BreuerFlorian/qpeer-android-lib
- llama.cpp Vulkan driver crash discussion (illustrates device/driver-specific runtime failure, not proof of S26 behavior): https://github.com/ggml-org/llama.cpp/issues/30920

## Follow-on hardening checkpoint (2026-11-25)

Implemented after the initial review:

- Chat's OpenAI-compatible completion envelope is now checked by the shared schema runtime before its message/tool-call payload is accepted. Invalid or oversized envelopes are rejected; tool action conversion is not attempted.
- Tool contracts are registered by name in the schema runtime. Input validation uses the registry and output block strings are checked against bounded string output schemas before conversion.
- Added a standalone envelope contract test suite.
- Hardened the Android shared-memory reader to fail closed on wrong magic, undersized mapping, invalid version/count, duplicate section IDs, invalid section versions, and unsafe section bounds; stable sequence and magic are checked again after copying.

Verified in this checkpoint: envelope contract tests (8), tool schema tests (18), schema runtime tests (24), peer state tests (13), Mirror source audit (16 source assertions plus 2 simulations, pins, and five-app assembly. These are repository-side tests only; they do not prove Android ART concurrency, process races, Vulkan driver recovery, or phone/network behavior.

## Environment validation limits

The test runner now reports browser tests as `SKIP` when Playwright is absent instead of mislabeling missing dependency failures as product failures, and imposes a 45-second per-test limit. A full runner attempt in this work environment still timed out at the outer execution limit before completing; therefore no full-suite PASS is claimed.

Android build validation was attempted with the Core Gradle wrapper, but the wrapper could not download Gradle because DNS/network access to `services.gradle.org` was unavailable (`UnknownHostException`). No Android SDK is installed/configured (`ANDROID_HOME` unset), and no physical Galaxy S26 is attached. Those are hard validation blockers, not items that can be solved by source edits alone.

Peer Mesh remains unintegrated. A researched candidate library (P2pKit) is currently published as a release candidate and explicitly lacks production-audit/device validation. Its APIs and dependency graph have not been independently inspected or compiled here, so adding it blindly would make Meridian less reliable, not more. Production integration requires a pinned, reviewed transport, then device tests on at least two phones over actual LAN, pairing/identity reset tests, replay/unauthorized-peer tests, lifecycle/reconnect/failover tests, and network isolation tests.

Vulkan crash recovery also remains unimplemented beyond the existing startup fallback logic. A watchdog/recovery implementation must be tested against actual process death, GPU-driver failure, resource exhaustion, and recovery on the target Xclipse driver before it is considered production-ready.
