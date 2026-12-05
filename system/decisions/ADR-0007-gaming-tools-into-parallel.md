# ADR-0007: Gaming's own tools move into Parallel

- Status: ACCEPTED (the owner, 2026-12-05 (as the direction))
- Date: 2026-12-05

## Context

Gaming has few tools of its own; most of what it shows already exists in Parallel.

## Options

Keep five APKs; merge Gaming into Parallel.

## Decision

Gaming's useful tools are placed in Parallel; its settings move first so nothing is lost. Until then products.json keeps five APKs.

## Consequences

- Easier: One device platform instead of two.
- Harder: The Gaming package disappears; its data must be carried over first.

## Revisit when

If a Gaming-only capability turns up that Parallel cannot hold.
