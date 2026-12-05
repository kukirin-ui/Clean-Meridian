# Storage pool

The 75 GB reservation in Termux's private storage and its parcels (sys, cpp, svc, bridges, secure, models, data, logs).

- Owner: os
- Nodes: one folder per part, each with CONTEXT.md and node-manifest.json (system/schema/node-manifest.schema.json)
- Status of every node: system/map.json (python3 tools/sysmap.py)
- Nothing in this area is connected to the apps yet.
