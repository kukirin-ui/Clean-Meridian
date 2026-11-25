# Meridian 3.0.00 — Master Engineering Record

**Date:** 2026-11-25
**Baseline:** `5a1b486` (`300-foundation`)
**Working branch:** `architecture-hardening-final`
**Scope:** Peer Mesh transport/security, RPC, remote inference tasks and fallback, shared schema runtime, Mirror hardening, diagnostics, tests, and platform-validation record.


## 1. Executive record

This engineering run materially extends Meridian Core's opt-in peer link from a transport/state layer into bounded remote inference task execution. The requester-side Core WorkService now has a narrowly scoped local-to-peer failover path for non-streaming OpenAI-compatible chat completions. Remote tasks are asynchronous, pollable, cancellable, bounded, and run against the paired Core's configured loopback Chat model endpoint. The existing local ModelGate remains in the local request path; the remote Core performs its own model availability check and waits instead of blindly competing for an active slot.

The code has been assembled and the available focused test set has been run. Android Gradle compilation, device TLS/NSD, device concurrency, and Galaxy S26 Vulkan validation cannot be represented as passing: this environment has no usable Gradle distribution/Android SDK/device and its DNS/network cannot download Gradle.


## 2. Peer Mesh transport and identity

### 2.1 Transport
- Core-owned, opt-in LAN peer service discovery using Android NSD/mDNS.
- TCP transport on port `39173`.
- TLS 1.3 only.
- Mutual TLS pin checking using the peer certificate SHA-256 fingerprint.
- Local EC P-256 identity in Android Keystore.
- Explicit fingerprint approval/revocation; users compare fingerprints out-of-band.
- Discovery and connection handling remain bounded by the existing Core executors and socket timeouts.
- Peer frame size is now capped at **128 KiB** to accommodate bounded model RPC envelopes without unbounded buffering.
- Heartbeat/ACK sequence checks, 4-second heartbeat cadence, 12-second lease, and leader selection remain in place.

### 2.2 State and failure behavior
- Peer session is single-active-session; candidate sessions are rejected when another is active.
- Pending RPC futures fail when the session ends or Mesh stops.
- Writes for heartbeat, ACK, request, and response share a write lock so frame boundaries cannot interleave.
- Inbound RPC work is bounded; busy responses are returned on overload rather than expanding the executor indefinitely.
- RPC request count, method names, IDs, payloads, and frames are validated before dispatch.

### 2.3 Security boundary
Only explicitly approved peer certificate fingerprints may authenticate. Remote inference is restricted to the paired peer's allow-listed RPC methods; the peer cannot supply an arbitrary destination URL, headers, shell command, or local file path to the remote inference worker.


## 3. Peer RPC

The authenticated peer protocol supports bounded request/response messages with UUID correlation IDs. RPC request/response timeouts are limited to 100 ms–30 s. Outstanding requests are capped at eight per session; inbound jobs are also bounded. RPC methods are allow-listed in CoreRuntime.

Implemented methods:
- `mesh.ping` — returns peer identity, current leader, and timestamp.
- `model.task.start` — starts an asynchronous model task on the paired Core.
- `model.task.poll` — reads the task state/result.
- `model.task.cancel` — cancels a task and disconnects its current HTTP operation when active.

Unknown RPC methods are rejected. The peer transport's request-response channel is not used for arbitrary remote procedure calls.


## 4. Remote model tasks

### 4.1 Host-side `PeerModelTasks`
- Dedicated bounded worker pool: one active inference worker and queue capacity four.
- Task IDs are UUIDs.
- Task states: `queued`, `waiting-model`, `running`, `done`, `error`, `cancelled`.
- Request body limit: 48 KiB.
- Result text limit: 20 KiB, keeping returned RPC envelopes below the frame cap.
- Result/task retention is bounded by a 15-minute TTL for finished tasks.
- Cancellation marks the task terminal and disconnects the active `HttpURLConnection`.
- Maximum model-availability wait: 90 seconds.
- HTTP connect/read timeouts are bounded; inference read timeout is 10 minutes.
- Remote endpoint is read from the peer's Core `prm.engine` record and must resolve to a loopback HTTP endpoint. URL user-info, query, fragment, non-loopback host, and unexpected endpoint path are rejected.
- Remote endpoint path is normalized to root or `/v1`; the inference route is `/v1/chat/completions`.
- Streaming requests are rejected by the remote task endpoint.
- Server availability is checked using `/slots` and fallback `/health` logic. Busy slots are waited on instead of immediately competing with Chat.

### 4.2 Requester-side routing/fallback in `WorkService`
The normal local HTTP model request continues to use the existing WorkService and ModelGate behavior. Automatic peer fallback is deliberately narrow:
- Request must be non-streaming.
- It must be an OpenAI-compatible `POST` body with a `messages` field.
- URL must be loopback HTTP and the path must end with `/v1/chat/completions`.
- Caller-supplied headers are not forwarded; requests with custom headers are excluded.
- Request body must be within 48 KiB.
- Fallback only occurs on a local connection failure (`code == 0` with a connection error); HTTP error responses are not treated as network failure and do not trigger peer inference.

When local connection failure qualifies, WorkService starts a remote task, polls it with bounded RPC timeouts, updates the existing `tlm.work.<app>` status, and returns the remote completion response through the same work result channel. Poll/cancel errors trigger a best-effort remote cancellation. The remote task is tracked by the same app/job key so user cancellation cancels the remote task as well as disconnecting the local connection. Remote fallback is not used for streaming, custom headers, arbitrary URLs, non-completion routes, or other HTTP jobs.

### 4.3 Cancellation
- Local HTTP connection is disconnected on WorkService cancellation.
- Remote task ID is stored per WorkService job.
- Cancel sends `model.task.cancel` best-effort and removes the mapping.
- Polling stops when the WorkService job is cancelled.
- Client-side deadline is 12 minutes; server-side availability wait is 90 seconds and HTTP inference read is bounded.
- Cancellation is cooperative around polling and waiting; disconnecting an HTTP request is best-effort because the model server may not instantly stop underlying inference.

### 4.4 ModelGate relationship
- The requester's local model path retains ModelGate's existing busy/paused/user-consent handling.
- Peer model tasks on the receiving Core check the receiving model's `/slots` and `/health` availability before inference, waiting up to 90 seconds.
- Remote task workers serialize peer inference (one worker) to prevent two peer tasks from concurrently probing and then racing to use the same server.
- This is task-level local-to-one-paired-peer fallback, not a multi-peer cluster scheduler or global leader-based model routing.


## 5. Schema runtime

- Shared `meridian-schema-runtime.js` is mapped into all five app asset bundles.
- Runtime pin is synchronized across Chat, Gaming, Parallel, NullCloud, and Core.
- JSON Schema subset includes structural validation, required/properties, type checks, enums/const, `not`, and contract registry.
- Contract registry supports `register`, `validateInput`, `validateOutput`, and `contractNames`.
- Duplicate and unknown contracts fail closed.
- Completion envelopes and tool input/output contracts are checked.
- Structural const/enum equality is independent of object key ordering.
- Non-finite numbers are rejected.


## 6. Shared Memory / Mirror hardening

Source hardening covers:
- Header magic/version/section-count validation.
- Mapping length and section bounds validation.
- Overflow-safe offset/length checks.
- Duplicate section identifiers and malformed metadata rejection.
- Sequence-lock/CRC validation around copies.
- Re-checking header state after data copy.

`mirror-source-audit.js` provides source assertions and consistency simulations. It does **not** substitute for concurrent multi-process stress testing on Android hardware.


## 7. Diagnostics and debugging

- Timeout guards prevent unsafe/unbounded diagnostic probes.
- Debugger runtime-health checks reject broken tools and allow fallback selection.
- Debug sessions are bounded and reject malformed paths, language identifiers, session IDs, breakpoints, and expressions.
- Tool-health and timeout regression tests are included.


## 8. Commit history from archive baseline

| Commit | Change |
|---|---|
| `4ee5ffe` | Expand shared schema runtime and platform gap audit |
| `9eb3efb` | Enforce completion contracts and harden shared memory reader |
| `4c3a085` | Report test skips and document platform validation blockers |
| `ea2bd80` | Fix structural schema equality and finite-number validation |
| `de19c92` | Implement opt-in LAN peer TLS transport and heartbeat election |
| `a463023` | Fix peer session coordination and protocol framing |
| `d0d651a` | Add bounded request-response RPC over pinned peer TLS |
| `c5749ab` | Bound peer RPC concurrency and overload handling |
| Current run | Add async remote inference task host, routing policy, local-to-peer failover, cancellation plumbing, bounded response frames, and regression tests |

The last row is represented by the uncommitted diff when this document was authored; its commit is recorded in the patch after final verification.


## 9. Verification evidence

### Focused tests that passed
- `python3 tools/assemble.py` — all five application assets assembled.
- `python3 tools/pins.py check` — pins verified.
- `node tests/schema-runtime-apps.js` — shared runtime asset/pin checks across five apps.
- `node tests/schema-runtime-test.js` — 29 assertions.
- `node tests/peer-mesh-state-test.js` — 13 checks.
- `node tests/tool-schema-validation.js` — 18 checks.
- `node tests/vectorsearchtest.js` — all passed.
- `node tests/cardreplaytest.js` — all passed.
- `node tests/knowledgetest.js` — all passed.
- `node tests/structuralretrievaltest.js` — all passed.
- `node tests/mirror-source-audit.js` — 16 source assertions + 2 consistency simulations; no Android concurrency claim.
- `node tests/debugtoolhealthtest.js` — all passed.
- `node tests/diagtimeoutguard.js` — all passed.
- `python3 tools/diag/tests/test_analyze.py` — 45 tests, 7 skips, OK.
- Java syntax compilation of `PeerModelTaskPolicy`, `PeerModelTasks`, and `PeerMeshProtocol` against lightweight Android/org.json stubs — PASS. This is a syntax/contract smoke check only, not Android compilation.
- Peer model failover policy smoke — 6 assertions using the stubbed JSON API.
- `git diff --check` — PASS.

### Environment-bound validation
- Android Gradle test/build cannot run because the wrapper cannot resolve `services.gradle.org` (`UnknownHostException`).
- Android SDK/device build environment is unavailable.
- Playwright is unavailable; browser-dependent tests in the full runner are marked SKIP.
- The full `tests/run.sh` did not complete within the available run window. It reported `debugtest` as timed out during that attempt; a direct run passed a large set of unit/round-trip/fault/loop/output/path checks but timed out at the end of its run window.
- No Galaxy S26 device is attached. NSD discovery, TLS/Keystore, multi-process shared-memory concurrency, and Vulkan driver recovery were not hardware-verified.

These statements are verification boundaries, not test passes. No release build, APK install, S26 hardware run, or production-readiness certification is claimed.


## 10. File ownership and changes

- `apps/core/android/core/src/main/java/com/meridian/core/peer/PeerModelTasks.java` — asynchronous remote inference task service.
- `apps/core/android/core/src/main/java/com/meridian/core/peer/PeerModelTaskPolicy.java` — strict local-to-peer inference eligibility.
- `apps/core/android/core/src/main/java/app/meridian/core/bridge/CoreRuntime.kt` — remote task RPC wiring and exposed task API.
- `apps/core/android/core/src/main/java/com/meridian/core/work/WorkService.java` — local HTTP failure fallback, task polling, cancellation mapping.
- `apps/core/android/core/src/main/java/com/meridian/core/peer/PeerMeshProtocol.java` — bounded 128 KiB RPC frame cap.
- `apps/core/android/core/src/test/java/com/meridian/core/peer/PeerModelTaskPolicyTest.java` — routing eligibility regression tests.


## Model-independent runtime and port contract — 2026-11-25

- Meridian is model-optional: all apps and knowledge/card workflows must remain usable without a local model, paired peer, or online provider. Online BYOK is a last-resort answer path only when enabled and a valid key/seat exists; absence must fall back to model-free knowledge/cards, not stop the workflow.
- Chat primary Seat: `8080`. Optional small-model roles: `8081` classify and `8082` format. Auxiliary selected models are restricted to 1.5B parameters or smaller by the current model-size guard. The existing helper/judge internal keys remain for compatibility; their legacy task behavior has not been fully re-authored into dedicated classifier/formatter prompts.
- `8083` is reserved for a future specialist/tool and intentionally unallocated. NullCloud's optional standalone model moved from `8083` to `8087`. Embedding service remains `8085`, search proxy `8086`.
- Peer mesh pairing remains opt-in. Remote inference is separately gated by `premium-inference`, defaults off, and requires mesh enabled; disabling mesh also clears that flag. This is a premium feature switch, not a subscription/entitlement verifier.
- Gaming posture explicitly skips both `8083` (reserved) and `8087` (NullCloud standalone) when stopping or moving llama-server processes.
- Added static `tests/model-port-contract.js` checks for semantic ports, small-model cap, reserved 8083, NullCloud move, and peer inference gate.

## 11. Dedicated classify and format protocols — 2026-11-25

- Port 8081 now has a dedicated classifier prompt protocol used only when its optional small model is selected and running. It requests strict JSON `{intent, needs_card, needs_web, format}` with an allowlisted intent/format set and boolean validation. The output is advisory and is appended to context; deterministic routing remains authoritative.
- Port 8082 now has a dedicated format-only prompt protocol invoked only for explicit user formatting requests (table, JSON, checklist, steps, etc.) and only when its optional small model is selected and running. It preserves caveats and uncertainty, must not add/remove/correct content, and returns fail-open to the original answer.
- Role requests use bounded HTTP work through Core, 1,800-character input caps, 128-token classifier / 512-token formatter output caps, 2.5-second classifier timeout and 12-second formatter timeout, and cancellation on timeout. Queued/waiting-model task states are polled rather than treated as errors.
- Formatter validation rejects short/oversized responses, altered fenced code blocks, and control markers (`tool_call`, `LEARN_CARD`, `OPEN_APP`, `NEED_WEB`) so formatting cannot change executable command blocks or inject Meridian control actions. A rejected format pass leaves the original response intact.
- Added `tests/model-role-protocols.js` (9 assertions) to cover role endpoint, prompt contract, fail-closed validation, explicit format gating, bounded/cancellable work, and preservation guard.
- Verification: `node --check apps/chat/web/chat.js`, `node tests/model-role-protocols.js`, model port contract, schema runtime, peer state, tool schema, vector search, card replay, knowledge, structural retrieval, Mirror audit, debugger health, and diagnostic timeout guard passed in this run. The Python diagnostic analyzer test started but exceeded the run timeout; it is not reported as passing in this run.
- Dedicated classify/format roles are optional and fail-open. Neither is required for normal Chat operation. The old Parallel helper/judge compatibility paths remain separate.
