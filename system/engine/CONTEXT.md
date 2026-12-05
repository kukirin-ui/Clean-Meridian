# Engine domain

Owns models and inference: the four port worlds (MoE 8080, GPU 8081, CPU 8082, Search 8085), routing, adapters, builds and the verified configuration base.

- Owner: engine
- Nodes: one folder per part, each with CONTEXT.md and node-manifest.json (system/schema/node-manifest.schema.json)
- Status of every node: system/map.json (python3 tools/sysmap.py)
- Nothing in this area is connected to the apps yet.
