# Mirror provider

Hands the Mirror region to the family apps (read-only) and tells them when a section changed.

- Owner: core · product: core · kind: service
- Status: present · evidence: INFERRED (source-inspection) · access: unknown · isolation: unknown
- Evidence basis: MindService hands the region out and FamilyDataProvider answers mind.mirror; the apps read it through the shared Data bridge (mirrorIndex, mirrorSection). Read from the source; not tested on a device.
- Technology: Java, Android

## Where it is today

- clean-meridian: apps/core/android/core/src/main/java/com/meridian/core/mind/MindService.java
- clean-meridian: apps/core/android/core/src/main/java/com/meridian/core/data/FamilyDataProvider.java
- clean-meridian: shared/java/port/com/meridian/port/Data.java

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
