# ADR-0006: Model endpoints by kind: 8080 MoE, 8081 GPU, 8082 CPU, 8085 Search

- Status: SUPERSEDED by ADR-0014 (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

Seats by role (master, helper, judge) mixed every kind of setting in one place.

## Options

Keep roles; split by backend kind.

## Decision

Each endpoint becomes a world of one kind with only its own settings: 8080 MoE, 8081 GPU, 8082 CPU, 8085 Search. Today's roles stay in docs/ports.json until the worlds are built.

## Consequences

- Easier: Fewer settings per screen; each world can be tuned and tested on its own.
- Harder: Routing must learn the kinds; today's roles and the plan coexist for a while.

## Revisit when

When the worlds are built and routing moves to them.
