# ADR-0012: Gaming stays its own app

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

ADR-0007 planned to move Gaming's tools into Parallel. Looking closer, Gaming is a mid-size module with its own screen and its own services (game bubble, profile watch, smart do-not-disturb).

## Options

Merge into Parallel; keep Gaming as its own APK.

## Decision

Gaming stays a separate APK and a mid-size module of the family. Nothing in it is merged or moved. Supersedes ADR-0007.

## Consequences

- Easier: No data migration, no lost settings, Gaming keeps its own screen.
- Harder: Five APKs to build and sign instead of four.

## Revisit when

If Gaming's own features shrink to nothing Parallel does not already do.
