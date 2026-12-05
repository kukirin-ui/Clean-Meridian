# Search index endpoint 8086

The search index server in front of the embedding model; Core's search reads it.

- Owner: engine · product: none · kind: endpoint
- Status: present · evidence: VERIFIED (device-test) · access: unknown · isolation: unknown
- Evidence basis: The owner's POST on the S26 got an answer on 8086 with an empty index (ready false, count 0).
- Technology: Bash, llama.cpp

## Where it is today

- clean-meridian: knowledge/pack/scripts/search-up.sh

Plan (ADR-0017): moves into the embedding workflow on 8090. Answers, index not ready, at the owner's scan on the S26, 2026-12-05 17:05 (system/os/inventory-to-manifests/src/scan.py, P4).

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
