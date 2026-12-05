# GPU world 8081

The GPU port: Vulkan build and GPU settings (ngl, flash attention, batch, ubatch, KV type).

- Owner: engine · product: none · kind: endpoint
- Status: partial · evidence: INFERRED (repo-search) · access: unknown · isolation: unknown
- Evidence basis: Status estimated from a keyword search of the repository; the behaviour itself was not inspected.
- Technology: JavaScript

## Where it is today

- clean-meridian: shared/web/port.js

Plan (ADR-0014): GPU, any model. Today (docs/ports.json models): helper, "Seat 2, the worker and backup (any model, with its adapters): the Fixer, code, Doctor and Labs; answers Chat when Seat 1 is down or busy". The world by kind is the agreed plan, not yet how it runs. Not running at the owner's scan on the S26, 2026-12-05 17:05 (system/os/inventory-to-manifests/src/scan.py, P4). 8081: GPU backend, the owner's build without KleidiAI; Qwen3.5 2B or a newer generation (ADR-0017).

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
