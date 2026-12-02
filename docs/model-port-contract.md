# Meridian model-optional contract

## Availability principle

Meridian is not an LLM-dependent operating system. A model is an optional capability. Every application must continue to operate using its native functions, knowledge tree, recipe/card retrieval, diagnostics and deterministic workflows when no model is configured or available. A missing model must never create a dead-end model-selection screen for ordinary Chat questions.

Online models (BYOK) are switched off for now by the owner (3.0.30): Chat's CloudGate refuses every family app and Chat's
own online path stops at `ONLINE_OFF` (chat.js), with the same words. Keys and provider settings are kept, so switching it
back on is those two constants. Without a model, use model-free knowledge/card output and clearly state capability limits
(for example, an attachment cannot be interpreted model-free).

## Model ports

The servers and jobs are declared once, in `docs/ports.json` "models" (see docs/ARCHITECTURE.md, "Ports and models").
Apps send jobs; Core's ModelGate picks the server.

| Port | Contract | Availability | Notes |
|---|---|---|---|
| `8080` | Chat main | Optional, any size | Jobs chat, fix; first in the read/write/aurora chain. |
| `8081` | Chat helper | Optional, any size | Jobs helper, classify; second in the chain. The 1.5B limit is gone (3.0.30). |
| `8082` | Chat judge | Optional, any size | Jobs judge, format; third in the chain. The 1.5B limit is gone (3.0.30). |
| `8083` | NullCloud's own | Optional, normally empty | Last in the chain; NullCloud uses Chat's models first. (Before 3.0.30 NullCloud's server was on 8087; an old one there is still stopped.) |
| `8084` | Model Lab | Existing tool | Do not repurpose. |
| `8085` | Embedding model | Existing service | CPU-only embedding endpoint; keep the 0.6B embedded/search model behavior unchanged. |
| `8086` | Vector-search proxy | Existing service | Loopback-only proxy for card retrieval. |

## Peer Core

Peer Mesh pairing is optional and disabled by default. Premium remote inference is a second explicit opt-in (`premium-inference`), also default-off. Pairing or discovery alone must not send prompt content. Remote inference is available only while Peer Mesh is enabled and the separate inference switch is on. Turning mesh off clears the inference switch.

This switch is a feature gate in the application, not an account/subscription entitlement check.

## Current implementation boundary

Seats (chat, fix, helper, classify, judge, format) keep their one server so the Fixer, its Debugger lines and the models
work together as before; only read, write and aurora fail over along 8080 -> 8081 -> 8082 -> 8083 and then go on without a
model. Dedicated classify/format prompt workflows are not claimed to be complete by this contract.
