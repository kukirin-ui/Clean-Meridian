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

## Answered by the owner and the phone scan (2026-12-05)

- Live code outside this repository: ~/.meridian (engine, live, bin, search; 158 MB, the scripts that start the servers),
  ~/meridian-sandbox (proven cases, debugging), ~/models (17 GB of GGUF models and LoRA adapters). The owner plans to
  remove them once their map is taken.
- Running at the scan: 8080 (Qwen3.5-4B with LoRA adapters, health ok), 8085 (embedding, health ok), 8086 (search index
  answers, index not ready); 8081, 8082 and 8083 are declared and not running.
- Rules for this phase: do not merge; Gaming stays (ADR-0012); do not touch the apps; a keyword scan is never proof that
  something works.

## Open: the old system (system/legacy)

- What writes ~/.meridian/cmd.sh and run.sh: Chat's job bridge, or something else?
- Are the installed search scripts in ~/.meridian/bin the same as knowledge/pack's, or older?
- ~/pack (2.6 GB), ~/hyperframes, ~/meridian-site, ~/cm, ~/go, ~/rel, ~/Meridian-2.6.55-beta: Meridian or not? Answered 2026-12-05 from the trace: ~/pack is the model pack; the rest are sorted in system/legacy/CLEANUP.md.
- Did the autofeed fix in ~/meridian-autofeed-fix reach Parallel's meridian-autofeed.js?
- Should sshd stay on?

## Open: need the owner

- Which parts are known to be dead?
- What must work and what must never be touched in each app?
- Are the release tools in tools/ still used?
