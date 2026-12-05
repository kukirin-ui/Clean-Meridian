# MoE world 8080

The MoE port: dense part on the GPU, experts mapped from storage, MoE settings and expert statistics.

- Owner: engine · product: none · kind: endpoint
- Status: partial · evidence: VERIFIED (device-test) · access: unknown · isolation: unknown
- Evidence basis: 8080 answers health ok and runs Qwen3.5-4B with its LoRA adapters (today's master seat), seen in the owner's scan on the S26, 2026-12-05 17:05 (system/os/inventory-to-manifests/src/scan.py, P4). The MoE world itself is still the plan.
- Technology: JavaScript

## Where it is today

- clean-meridian: apps/chat/web/chat.js
- clean-meridian: shared/web/port.js

Plan (ADR-0014): the MoE system. Today (docs/ports.json models): main, "Seat 1, the Master: the MoE or any model, in real RAM; Chat's answers first". The world by kind is the agreed plan, not yet how it runs. 8080: the MoE system; a mini MoE for now (ADR-0017).

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
