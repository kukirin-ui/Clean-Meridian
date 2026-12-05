# ADR-0010: The storage pool: 75 GB in Termux's private storage, by hand only

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

Models, builds and system data were scattered over the home folder and shared storage.

## Options

No pool; a pool in shared storage; a pool in Termux's private storage.

## Decision

One pool of 75 GB at ~/.meridian-x with eight parcels (sys 0.5, cpp 8, svc 1, bridges 0.5, secure 0.5, models 50, data 4, logs 1 GB). pool.sh only plans by default; folders and the reservation are made only when the owner runs them.

## Consequences

- Easier: One clean place, owner-only, out of reach of other apps.
- Harder: Uninstalling Termux deletes it, so the map, sys and secure parcels need a backup copy.

## Revisit when

If the phone's free space changes a lot.
