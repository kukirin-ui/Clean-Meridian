# Meridian OS layer

Governs the three domains: power states, resource leases, memory pressure, Guardian, Registry, scheduler, event bus, platform guards. Comes last: it is designed when every other part has a place.

- Owner: os
- Nodes: one folder per part, each with CONTEXT.md and node-manifest.json (system/schema/node-manifest.schema.json)
- Status of every node: system/map.json (python3 tools/sysmap.py)
- Nothing in this area is connected to the apps yet.
