# Boot layer (BIOS)

Starts first: finds every part, checks versions and contracts, runs the POST and says what works, before any app may use the system.

- Owner: os
- Nodes: one folder per part, each with CONTEXT.md and node-manifest.json (system/schema/node-manifest.schema.json)
- Status of every node: system/map.json (python3 tools/sysmap.py)
- Nothing in this area is connected to the apps yet.
