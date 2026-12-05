# Questions the inventory must answer

From the Mastered Edition v1.2 list, with what the source already answered on 2026-12-05. An answer moves a record's
evidence only by the rule of ADR-0004.

## Answered from the source (static)

- Where are the typed ports declared? docs/ports.json; Ports.java and the bus topology are generated from it by tools/genports.py; PortRules.java checks writes.
- Their families and size limits? tlm, prm, cmd, evr (and cap.now as tlm); limits only where maxBytes is declared (PORT_MAP.md).
- Where is Mirror allocated and read? Mirror.java (layout, sequence lock, CRC32 per section, 48 MB); MindService and FamilyDataProvider hand it out; apps read it through shared Data.
- Where is the elevation helper launched? HelperStarter.java, through app_process as the shell uid, with a random token and a socket name (not a TCP loopback port).
- How many repositories? One: Clean-Meridian holds all five apps (system/repos.json).
- Which workflow builds the APKs? .github/workflows/build.yml; Core with Gradle, the other four with tools/build-app.sh.

## Open: need a device test

- Do the apps read the Mirror correctly while Core writes (sequence lock and CRC32 at runtime)?
- What identity does the elevation helper really have, is the token refused when wrong, and does it reattach after a restart?
- Does wireless debugging pairing succeed reproducibly?
- Which model endpoints answer on the phone right now (the POST answers part of this)?

## Open: need the owner

- Is any live code outside this repository (for example ~/meridian-sandbox or scripts only in ~/.meridian)?
- Which parts are known to be dead?
- What must never be touched in each app?
- Are the release tools in tools/ still used?
