# ADR-0004: Evidence levels and promotion to VERIFIED

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

A record that sounds right is not the same as a record that was checked.

## Options

One status field; status plus a confidence field.

## Decision

Implementation status and evidence are separate. Levels: VERIFIED, INFERRED, REPORTED, PROPOSED, UNKNOWN, RETIRED. A static claim (a declaration exists and says this) may be VERIFIED by reading the source. A runtime claim (it works across apps, the token is enforced, the helper reattaches, a server listens) is VERIFIED only by a reproducible device test or observation. A repository search never verifies anything; tools/sysmap.py refuses VERIFIED from a search.

## Consequences

- Easier: The map says how sure it is, line by line.
- Harder: Many records stay INFERRED until device tests are written and run.

## Revisit when

When a test method changes what a device test can show.
