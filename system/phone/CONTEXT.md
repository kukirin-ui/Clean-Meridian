# Phone domain

Owns device facts and device operations: Termux, ADB, telemetry, thermal policy, diagnostics, drivers. Never model inference.

- Owner: phone
- Nodes: one folder per part, each with CONTEXT.md and node-manifest.json (system/schema/node-manifest.schema.json)
- Status of every node: system/map.json (python3 tools/sysmap.py)
- Nothing in this area is connected to the apps yet.
