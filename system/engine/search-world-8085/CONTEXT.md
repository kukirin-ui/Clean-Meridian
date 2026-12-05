# Search world 8085

The embedding model and its index server, used by Core's search.

- Owner: engine · product: none · kind: endpoint
- Status: present · evidence: VERIFIED (device-test) · access: unknown · isolation: unknown
- Evidence basis: 8085, the embedding server, answers health ok in the owner's scan on the S26, 2026-12-05 17:05 (system/os/inventory-to-manifests/src/scan.py, P4).
- Technology: Bash

## Where it is today

- clean-meridian: knowledge/pack/scripts/search-up.sh

Plan (ADR-0017): the embedding model moves to 8090, then 8085 becomes a spare endpoint for any model, off by default. Named today without a single file yet: index on 8086.

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
