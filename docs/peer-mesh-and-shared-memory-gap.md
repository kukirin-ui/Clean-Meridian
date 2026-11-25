# Peer mesh and shared-memory gap closure notes

## Existing shared memory is already implemented (not POSIX `shm_open`)
Core owns `Mirror.java`, which creates Android `SharedMemory`, maps it read/write in Core,
then applies `setProtect(PROT_READ)` before sharing the Parcelable memory handle through
`MindService` Binder. The shared Java bridge in `shared/java/port/Data.java` binds to
Core, maps the region read-only, validates the MRD3 header, section table, sequence
lock and per-section CRC, then exposes sections to the WebView. This is a one-way,
Core-owned read-only knowledge mirror; it is not a generic writable IPC bus and should
not be replaced with a cross-app `shm_open` assumption.


## Peer mesh state machine prototype
`shared/web/meridian-peer-mesh-state.js` implements a transport-independent state
core: pending challenges, challenge expiry and replay rejection, protocol version
matching, an external authentication-verifier callback, monotonic heartbeat sequence,
leases, offline transitions, and deterministic priority/node-ID leader election.

**Not yet production mesh:** this module does not discover peers, create sockets,
perform cryptographic identity/signature validation, persist identity keys, or wire into
Core's services. The verifier callback must be supplied by a trusted crypto/transport
layer; passing `()=>true` is test-only. Production must not use this prototype as an
authentication boundary.

## Next production integration gates
- Core owns peer identity and keys; pairing must require explicit owner consent.
- Use authenticated transport (TLS or equivalent) and mutual peer proof; bind challenge
  to peer identity, protocol, role, capabilities, expiry, and nonce.
- Add LAN discovery as an optional path; do not make discovery imply trust.
- Validate message schema, size, sequence, time skew, and replay before dispatch.
- Lease expiry only changes availability; failover must not duplicate exclusive jobs.
- Keep suite's Core-centred architecture: apps never connect directly to peer apps.
- Device validation: at least two physical phones; wrong-key/replay/protocol mismatch;
  lease expiry; reconnect; interrupted transport; duplicate leader/job prevention.
