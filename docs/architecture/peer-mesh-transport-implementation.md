# Meridian Core LAN Peer Mesh — transport implementation

## Scope
Core's LAN peer transport is opt-in. It uses Android NSD service discovery, a fixed TCP listener (`39173`), TLS 1.3 with mutual authentication, a non-exportable EC identity in Android Keystore, SHA-256 certificate pinning, bounded JSON frames, heartbeat sequence/ACK validation, and a 12-second peer lease. The owner approves a peer only after comparing fingerprints out-of-band in Core Settings. Pin removal is supported by the runtime API.

## Trust model
- No peer is trusted automatically; unpinned TLS peers fail closed.
- Pairing is manual fingerprint approval, not a numeric-code PAKE. The fingerprint must be compared through a separate trusted channel.
- Both peers need to approve each other's fingerprints.
- Identity keys remain in Android Keystore. No private key export is implemented.
- Transport accepts only protocol version 1 heartbeat and ACK messages. It is not a remote-command or model-execution protocol.

## Coordination
A deterministic two-peer leader choice is provided: the lexicographically smaller SHA-256 fingerprint is leader while the peer lease is live; when the peer lease expires, the local identity becomes leader. This is an election primitive, not application task failover. It does not transfer models, dispatch work, or route app requests.

## Limitations / required device validation
- Android compile and instrumented tests remain unverified because Gradle 8.9 distribution download is blocked by DNS in the work environment.
- Verify certificate chain/key manager behavior on API 30, 33, and 35 devices; Keystore-generated certificate chain and TLS 1.3 mutual-auth compatibility must be checked on-device.
- Validate NSD permission and multicast behavior, Wi-Fi changes, screen-off/Doze, duplicate connection attempts, reconnect backoff, peer-loss detection, and service restart.
- Current transport is a single-peer channel. There is no peer list, multi-hop mesh, authenticated payload RPC, model-service routing, or task-level failover.
- A UI refresh is manual; the Settings screen does not subscribe to live transport events.
