# Meridian Peer Mesh / SHM / Schema / Vulkan completion status

Snapshot audited: `clean-meridian-full.tar.gz`, branch `300-foundation`, source commit `5a1b486` with the local upgrade branch's existing commit `f776e55`.

## Confirmed source facts

- Core's knowledge Mirror uses Android `SharedMemory`, created in `com.meridian.core.mind.Mirror`; `MindService` hands it to suite clients over Binder; client `Data.java` maps it read-only. This is the appropriate Android shared-memory mechanism; a second `shm_open` bus is not justified by the source audit.
- Mirror format is a 32 MiB region with `MRD3` header, sequence counter, section table, section versions and CRC32; Core writer keeps an RW map and marks the shared object read-only for future maps.
- Existing sequence-lock/CRC design has only source-level and deterministic protocol simulation coverage in this environment. No real cross-process mmap stress or phone lifecycle test was run.
- `meridian-peer-mesh-state.js` is a state machine only. It is not connected to Android Core and its verifier callback is not cryptographic. Network discovery, secure pairing, TLS/authenticated transport, network heartbeat, leases/failover between real processes are not implemented.
- `meridian-tools.js` had a private JSON-Schema subset validator. This is Chat tool-call validation, not a universal skill/tool/engine/output contract system.
- Chat's Vulkan selection is startup-oriented. The generated shell script retries flag groups, adapters and in `auto` mode can step down to CPU if startup fails. It does not prove runtime crash recovery after the server becomes READY. GPU stability on Galaxy S26 has not been measured in this session.

## Architecture recommendation for real mesh

Use a Core-owned PeerMeshService. Start with Android platform discovery/association where available; otherwise LAN discovery is an opt-in fallback. Pairing must be explicit and user-confirmed with a short-authentication-string/QR out-of-band verification. Device keys live in Android Keystore; peer identity fingerprints are pinned after pairing. Prefer TLS with mutual authentication (or a reviewed secure-channel library), never custom cryptographic primitives. Define signed protocol messages with version, node ID, monotonic counter, nonce, capability set and bounded payload; reject replay, protocol downgrade and malformed frames. Heartbeats renew leases, but lease expiry is a failover signal—not proof of a remote peer's death. Failover must be deterministic and split-brain aware, with Core arbitrating ownership. Keep mesh transport in a service and test its state independently from UI.

## Universal schema runtime target

The shared runtime added in this branch supports a bounded JSON-Schema subset: type (including union and integer-as-number), required/properties/additionalProperties, array items and bounds, uniqueItems, string bounds/pattern/selected formats, numeric bounds/multipleOf, const/enum, oneOf/anyOf/allOf. It is currently wired into Chat's tool call validation. Remaining integration points: skills loader and execution, all tool dispatchers, engine inputs/outputs, API adapters, command payloads, repair patches and result envelopes. Unsupported keywords must fail closed or be explicitly rejected at schema registration; do not silently accept an unimplemented schema feature.

## SHM hardening

The writer now caches each section's full content and compares exact text when deciding whether its section version increments (avoids `String.hashCode()` collisions), and the reader rejects section offsets into the header/table and uses long arithmetic for bounds checks. Source assertions plus a deterministic seqlock/CRC simulation pass. Next validation required on Android: concurrent writer/client readers with randomized updates, CRC and sequence consistency, Core death/restart/rebind, client unbind/remap, read-only protection, version rollover and near-capacity sections. Plain Java monitor fences are process-local; cross-process ordering needs explicit device/native validation before the lock-free protocol can be called proven.

## Vulkan resilience target

A supervisor should distinguish launch/load failure from post-READY process death. Capture exit code, log tail, selected backend, device, model fingerprint and request stage. On crash, quarantine that model/backend combination for the session, restart with safe CPU configuration only when Auto/fallback is allowed, and never silently alter explicit user GPU selection. Health probes should include device enumeration, a tiny allocation/compute test, warm-up inference, and a short benchmark; tests should cover timeout, crash, server death during generation, restart-loop circuit breaker and cleanup. The S26 result must be a phone-run evidence artifact, not a desktop PASS.

## Test status and environment blocker

- Schema runtime test: PASS (15 assertions).
- Tool schema test: PASS (14 checks).
- Peer mesh state test: PASS (13 checks; state-machine only).
- Vector search / keyword fallback / card replay / knowledge tests passed when run directly.
- Browser suite requires `playwright`; package install attempted in temporary prefix but timed out twice, no package installed. Therefore browser tests and the full suite remain unverified.
- `assemble.py` succeeds. `pins.py check` succeeds after the schema runtime pin is committed.
