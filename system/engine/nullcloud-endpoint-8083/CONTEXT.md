# NullCloud model endpoint 8083

NullCloud's own model server, last in NullCloud's order; normally empty.

- Owner: engine · product: nullcloud · kind: endpoint
- Status: present · evidence: VERIFIED (source-inspection) · access: unknown · isolation: unknown
- Evidence basis: Declared in docs/ports.json models.servers 8083 (owner nullcloud); whether a server runs there is not observed.
- Technology: llama.cpp

## Where it is today

- clean-meridian: docs/ports.json

Plan (ADR-0014): open endpoint, the Termux package build, any model; a MoE split over 8080 and 8083 is wanted later. docs/ports.json still names NullCloud as its owner. Declared, not running at the owner's scan on the S26, 2026-12-05 17:05 (system/os/inventory-to-manifests/src/scan.py, P4). 8083: the basic Termux build, an empty seat (ADR-0017); docs/ports.json still names NullCloud.

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
