# Meridian model-optional contract

## Availability principle

Meridian is not an LLM-dependent operating system. A model is an optional capability. Every application must continue to operate using its native functions, knowledge tree, recipe/card retrieval, diagnostics and deterministic workflows when no model is configured or available. A missing model must never create a dead-end model-selection screen for ordinary Chat questions.

Online models are BYOK and are used as the final inference fallback only when the online option is active and a usable configured seat/key exists. They are never silently activated when online mode is off. If no online seat is active/available, use model-free knowledge/card output and clearly state capability limits (for example, an attachment cannot be interpreted model-free).

## Model ports

| Port | Contract | Availability | Notes |
|---|---|---|---|
| `8080` | Primary Seat | Optional | User-selected compatible model, model-agnostic; primary answer path. |
| `8081` | Classify | Optional small model, max 1.5B | Task/card decision and classification role. Legacy Chat helper internals remain mapped here for compatibility. |
| `8082` | Format | Optional small model, max 1.5B | Convert structured card/repair context to concise output/command role. Legacy Chat judge internals remain mapped here for compatibility. |
| `8083` | Reserved specialist/tool | Not allocated | No service may claim this port by default. |
| `8084` | Model Lab | Existing tool | Do not repurpose. |
| `8085` | Embedding model | Existing service | CPU-only embedding endpoint; keep the 0.6B embedded/search model behavior unchanged. |
| `8086` | Vector-search proxy | Existing service | Loopback-only proxy for card retrieval. |
| `8087` | NullCloud standalone model | Optional | NullCloud standalone mode only; Chat primary/auxiliary ports remain untouched. |

## Peer Core

Peer Mesh pairing is optional and disabled by default. Premium remote inference is a second explicit opt-in (`premium-inference`), also default-off. Pairing or discovery alone must not send prompt content. Remote inference is available only while Peer Mesh is enabled and the separate inference switch is on. Turning mesh off clears the inference switch.

This switch is a feature gate in the application, not an account/subscription entitlement check.

## Current implementation boundary

The 8081/8082 ports have the small-model size guard and semantic labels, but internal Chat compatibility roles remain named helper/judge and retain legacy routing behavior. Dedicated classify/format prompt workflows are not claimed to be complete by this contract.
