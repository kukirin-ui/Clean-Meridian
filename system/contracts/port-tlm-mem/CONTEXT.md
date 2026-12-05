# Port tlm.mem

the phone's memory pressure as Core's Memory Governor judges it (MemoryGovernor.kt): NORMAL, LOW or CRITICAL, from /proc/meminfo (ActivityManager when it cannot be read), Core's own memory (PSS) and Android's trim signals, with hysteresis so it does not flap.

- Owner: unknown · product: core · kind: port
- Status: present · evidence: VERIFIED (source-inspection) · access: unknown · isolation: unknown
- Evidence basis: Declared in docs/ports.json (type, declared owner, size limit, schema) and checked by Ports.java and PortRules.java; the declaration is read directly, its runtime use across apps is not tested.
- Technology: JSON

## Where it is today

- clean-meridian: docs/ports.json

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
