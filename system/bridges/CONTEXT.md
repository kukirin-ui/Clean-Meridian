# Bridges

Transports only: WebView, app-to-Core, Core-to-Termux, model HTTP. Business logic never lives in a bridge.

- Owner: shared
- Nodes: one folder per part, each with CONTEXT.md and node-manifest.json (system/schema/node-manifest.schema.json)
- Status of every node: system/map.json (python3 tools/sysmap.py)
- Nothing in this area is connected to the apps yet.
