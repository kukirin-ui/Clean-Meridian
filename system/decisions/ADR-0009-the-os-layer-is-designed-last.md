# ADR-0009: The OS layer is designed last

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

Power states, leases and residency depend on every part below them.

## Options

Design the OS first; design it last.

## Decision

The OS layer (System Manager, POWER, residency) is designed when every other part has its place; until then its nodes only record what exists (Survival Mode, Memory Governor, Roster).

## Consequences

- Easier: The OS is designed against real parts, not guesses.
- Harder: Some coordination stays as it is today for longer.

## Revisit when

When the inventory is trusted.
