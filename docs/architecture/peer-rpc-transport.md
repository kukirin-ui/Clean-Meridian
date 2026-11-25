# Core Peer RPC Transport

## Implemented in this change

- Request/response messages over the active mutual-TLS, fingerprint-pinned peer session.
- UUID correlation IDs; bounded request timeout (100 ms to 30 s); payload/frame bound (64 KiB).
- Maximum eight outstanding local requests.
- Request method syntax validation and strict v1 request/response envelope validation.
- Bounded Core executor (2–4 threads, queue 32) to avoid unbounded peer-created threads.
- Pending RPCs fail closed on peer-session loss or mesh shutdown.
- Response writes and heartbeat/ACK writes are serialized to prevent interleaved frame corruption.
- Core currently exposes only `mesh.ping` as an RPC handler. Unknown methods are rejected.

## Deliberately not enabled

Task/model relay is not exposed. Before adding `model.relay`, it must have a strict allowlist of loopback endpoints/ports, request/response body budgets, per-caller quotas, cancellation semantics, owner consent policy, no forwarding of arbitrary headers/credentials, and a regression suite for cross-device duplicate requests and peer loss. Current RPC is transport plumbing, not a distributed execution system.

## Validation

The JVM protocol test adds valid/invalid RPC envelope cases. Android Gradle compilation and device TLS/NSD testing are still required; this environment cannot fetch Gradle because `services.gradle.org` DNS is unavailable. The peer protocol helper compiles against a local minimal JSON API stub to verify Java syntax, but that is not a substitute for Android compilation.
