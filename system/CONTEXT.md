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
- crosscut/   logs, tests, CI, signing, build pipeline
- decisions/  architecture decision records (ADR) and the lifecycle words
- unknown/    parts not understood yet, and the open questions
- deprecated/ parts confirmed as no longer used (empty)
- atlas/      generated maps (never edited by hand)

## Rules

- A node folder = CONTEXT.md (what it is, inputs, process, outputs) + node-manifest.json + src/ tests/ config/ output/ when it has them.
- Manifest version 2 (system/schema/node-manifest.schema.json): status (how far it is built) is separate from evidence
  (how sure we are); product_app (the APK) is separate from owner (the domain); access (who may reach it) is separate
  from isolation (where it runs). Every list is closed; unknown is a valid answer. Templates: system/schema/templates/.
- Source paths name their repository (system/repos.json); the five APKs are in system/products.json.
- Generated, never edited by hand: system/map.json and the CONTEXT.md headers (python3 tools/sysmap.py,
  python3 tools/syscontext.py; CI checks both).
- Ideas found while placing parts go to system/IDEAS.md, for later.
