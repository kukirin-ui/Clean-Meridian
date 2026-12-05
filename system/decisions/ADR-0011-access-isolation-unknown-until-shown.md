# ADR-0011: Access and isolation stay unknown until shown

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

The old system may have reached parts the way it did for reasons the inventory cannot see yet.

## Options

Fill access and isolation from the design; leave them unknown until the source or a test shows them.

## Decision

Every node starts with access unknown and isolation unknown. A value is set only from the source (static) or a device test (runtime), and ADB-authorized is never written as root.

## Consequences

- Easier: No early conclusions about who may reach what.
- Harder: The open questions list stays long for a while.

## Revisit when

Never: this is how values get set.
