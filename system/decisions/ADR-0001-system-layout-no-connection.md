# ADR-0001: System directory layout and the no-connection rule

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

The project had no single place that said what exists, who owns it and where it lives; app code was spread over five APKs, shared web code and Termux scripts.

## Options

Keep mapping in chat and documents only; reorganize the apps' code now; add a separate map tree that touches nothing.

## Decision

A separate tree, system/, with one folder per area of the owner's tree (bios, os, core, engine, phone, contracts, bridges, pool, ui, crosscut) plus decisions, unknown and deprecated. Nothing under system/ is connected to the apps and no part gets a workflow until the whole structure is agreed.

## Consequences

- Easier: The map can grow and be corrected without risk to the five apps; what is real code and what is only the map is always clear.
- Harder: Two places describe the same code (the code and its node) until the parts move; CI keeps the map from going stale.

## Revisit when

When the structure is agreed and parts start to move into it.
