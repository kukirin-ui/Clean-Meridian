# Meridian system skeleton

Every part the system needs has one folder here, in the area that owns it. This is a map, not a running system:
nothing under system/ is connected to the five apps yet, and no part has a workflow until the whole structure is agreed.

## Layout

- bios/       boot, discovery, POST
- os/         System Manager, POWER, Guardian, Registry, scheduler, bus (designed last)
- core/       state, memory, Aurora, storage authority, secrets, elevation
- engine/     port worlds, routing, adapters, builds, verified configurations
- phone/      Termux, ADB, telemetry, thermal, diagnostics, drivers
- contracts/  os.*, core.*, engine.*, phone.*
- bridges/    WebView, app-to-Core, Core-to-Termux, model HTTP
- pool/       the 75 GB storage pool and its parcels
- ui/         the shell, app manifests, map view, POST screen
- crosscut/   logs, tests, CI, signing, decision records

## Rules

- A node folder = CONTEXT.md (what it is, inputs, process, outputs) + node-manifest.json + src/ tests/ config/ output/ when it has them.
- system/map.json is generated: python3 tools/sysmap.py (CI runs --check).
- Ideas found while placing parts go to system/IDEAS.md, for later.
