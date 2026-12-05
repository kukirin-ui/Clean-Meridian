# Elevation helper

The small server Core starts as the shell user through app_process, the way Shizuku does.

- Owner: core · product: core · kind: service
- Status: present · evidence: INFERRED (source-inspection) · access: unknown · isolation: unknown
- Evidence basis: HelperStarter's header says it launches ElevationServer as the shell uid through app_process with a random token and a socket name. Read from the source file headers and names; the execution identity and the token check are not tested on a device.
- Technology: Java, Android, ADB

## Where it is today

- clean-meridian: apps/core/android/elevation/src/main/java/com/meridian/core/elevation/server/HelperStarter.java
- clean-meridian: apps/core/android/elevation/src/main/java/com/meridian/core/elevation/server/ElevationServer.java

The source shows a socket name, not a TCP loopback port; the isolation value waits for a device test of the helper's identity.

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
