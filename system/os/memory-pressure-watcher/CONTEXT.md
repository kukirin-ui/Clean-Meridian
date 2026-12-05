# Memory pressure watcher

GREEN, YELLOW, RED from free RAM and the swap growth rate, with one action list per level, acting before lmkd does.

- Owner: os · product: core · kind: service
- Status: present · evidence: INFERRED (source-inspection) · access: unknown · isolation: unknown
- Evidence basis: Core's Memory Governor judges NORMAL, LOW or CRITICAL from /proc/meminfo, Core's own PSS and Android's trim signals, with hysteresis, and publishes tlm.mem (docs/ports.json).
- Technology: Android, Java, Kotlin

## Where it is today

- clean-meridian: apps/core/android/core/src/main/java/com/meridian/hub/HubActivity.java
- clean-meridian: apps/core/android/core/src/main/java/com/meridian/core/mem/MemoryGovernor.kt

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
