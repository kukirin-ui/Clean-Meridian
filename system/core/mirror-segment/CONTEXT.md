# Mirror shared segment

Core's hot knowledge (cards, fixes, lessons and more) in one shared memory region that every family app maps read-only.

- Owner: core · product: core · kind: shared-segment
- Status: present · evidence: VERIFIED (source-inspection) · access: unknown · isolation: unknown
- Evidence basis: Mirror.java declares the layout: magic MRD3, a sequence lock (even stable, odd writing), 16 section entries with a CRC32 each, 48 MB of address space, mapped read-only by every app. Runtime behaviour across apps is not tested on a device.
- Technology: Java, Android, POSIX-SHM

## Where it is today

- clean-meridian: apps/core/android/core/src/main/java/com/meridian/core/mind/Mirror.java

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
