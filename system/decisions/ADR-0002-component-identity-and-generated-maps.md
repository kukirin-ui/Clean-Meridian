# ADR-0002: Component identity and generated maps

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

Hand-written maps drift from the code and from each other.

## Options

One big hand-written map; a database; one manifest per part with generated maps.

## Decision

Each part has one folder whose name is its id; its node-manifest.json is the only source record. system/map.json, system/atlas/ and the CONTEXT.md headers are generated (tools/sysmap.py, tools/syscontext.py) and checked in CI.

## Consequences

- Easier: One fact has one home; the maps cannot be edited out of step.
- Harder: A rename of an id is a deliberate change across relationships.

## Revisit when

If the parts move into a build system that needs another identity scheme.
