# Port rules (generated)

Ports.java and the bus topology, generated from docs/ports.json; PortRules.java checks every port write against its declaration.

- Owner: core · product: core · kind: module
- Status: present · evidence: VERIFIED (source-inspection) · access: unknown · isolation: unknown
- Evidence basis: tools/genports.py writes Ports.java and the bus topology from docs/ports.json (genports.py --check runs in CI); PortRules.java checks writes against the declarations and has its own unit test.
- Technology: Java, Python, Android

## Where it is today

- clean-meridian: apps/core/android/core/src/main/java/com/meridian/core/data/Ports.java
- clean-meridian: apps/core/android/core/src/main/java/com/meridian/core/data/PortRules.java
- clean-meridian: tools/genports.py
- clean-meridian: shared/web/meridian-bus.js

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
