# ADR-0014: Model endpoints 8080 to 8084

- Status: ACCEPTED, the 8084 line SUPERSEDED by ADR-0015 (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

ADR-0006 gave each endpoint one kind. The owner refined it: some endpoints take any model, the CPU build is a default
rather than the endpoint's kind, one endpoint stays open, and everything about embeddings becomes one workflow.

## Options

Keep ADR-0006 as it was; adopt the refined plan.

## Decision

- 8080: the MoE system.
- 8081: GPU, any model.
- 8082: any model; its build defaults to the owner's CPU build.
- 8083: open; the Termux package build, any model. A MoE split over two endpoints (for example 8080 and 8083) is wanted
  later.
- 8084: embeddings. It takes over what 8085 (embedding model) and 8086 (search index) do today, as one workflow that
  other parts connect to (ADR-0013).
- Endpoints that are declared and not running stay in the map: declared but idle is not unused.

## Consequences

- Easier: one place for all embedding work; each endpoint says what it accepts instead of what it must be.
- Harder: 8085 and 8086 keep running until 8084 replaces them; docs/ports.json still says 8083 belongs to NullCloud.

## Revisit when

8084 replaces 8085 and 8086, or when the MoE split over two endpoints is tried.
