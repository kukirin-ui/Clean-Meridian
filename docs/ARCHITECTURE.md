# Meridian Family architecture (3.0.20)

Core is the owner. Knowledge, fixes, lessons, results and episodes are written to Core and read from Core; every app reaches
Core through its bridges (`window.MeridianData`, the ports of `MeridianBus`) and reads Core's hot knowledge from the mirror.
No app keeps its own knowledge store or its own model routing. `tests/archtest.js` checks this file's manifest against the code
in CI: a manifest entry that no longer matches the code fails the build.

## Manifest

<!-- manifest: one line each, "kind | name | where | used by"; archtest.js checks every "where" exists and contains "name" -->
```manifest
core-write | put: put | shared/web/meridian-library.js | autofeed, codegen, android-gen, library
core-write | MeridianMind.episode | shared/web/meridian-mind.js | autofeed fixCase, sandbox, codegen, labs-engine
core-write | MeridianMind.outcome | shared/web/meridian-mind.js | labs-engine, labs-knowledge, forge, codegen
core-write | MeridianMind.put | shared/web/meridian-mind.js | forge, cards
core-read | MeridianMind.search | shared/web/meridian-mind.js | every app
core-read | MeridianMind.episodes | shared/web/meridian-mind.js | codegen reuse
core-read | examples: function | shared/web/meridian-mind.js | codegen
core-read | mirrorSection | shared/web/meridian-mind.js | knowledge engine, mind
core-read | MeridianLibrary.search | shared/web/meridian-library.js | autofeed knowledge
core-store | LibStore | apps/core/android/core/src/main/java/com/meridian/core/data/LibStore.java | every card (ICM policy)
core-store | SECTIONS | apps/core/android/core/src/main/java/com/meridian/core/mind/Mirror.java | the mirror's sections
model-routing | ModelGate | apps/core/android/core/src/main/java/com/meridian/core/work/ModelGate.java | every app's model request
model-roles | ROLES | shared/web/meridian-adapters.js | Chat, Diagnose, Forge, codegen
model-adapters | SLOTS | shared/web/meridian-adapters.js | codegen, sandbox, autofeed
helper-switch | helperOn | shared/web/meridian-mind.js | autofeed (every ladder step)
fixer-entry | fixCase | apps/parallel/web/meridian-autofeed.js | Fixer, Code on request, Forge (through codegen), Labs
fixer-templates | function repair | apps/parallel/web/meridian-repair.js | fixCase (locked files respected)
fixer-models | function fixCase | apps/parallel/web/meridian-diag-fix.js | fixCase's model lines
sandbox-verify | function verify | apps/parallel/web/meridian-sandbox.js | fixCase, templates (pass "exit" for tests)
code-engine | MeridianCodeEngine | apps/parallel/web/meridian-code-engine.js | codegen stages
code-mutation | function mutationScore | apps/parallel/web/meridian-code-engine.js | codegen mutation stage
code-repomap | function repoMap | apps/parallel/web/meridian-code-engine.js | codegen prompts (parts, big programs)
code-languages | var CONTRACT | apps/parallel/web/meridian-code-engine.js | Code on request, docs, codeenginetest
labs-store | toCore | apps/parallel/web/meridian-labs-engine.js | Labs runs -> Core
labs-tree | labs-tree | apps/parallel/web/meridian-labs-knowledge.js | Labs findings -> Core
```

## Ports and models

| Port | Owner | Role | Jobs (Core picks one per task) |
|---|---|---|---|
| 8080 | Chat | primary | Qwen3.5-4B with the 14 LoRA adapters: code, chat, shell, Android, debugging, cards, fixes |
| 8081 | Core ModelGate | auxiliary | classify, helper |
| 8082 | Core ModelGate | structured | format, judge |
| 8083 | Core | reserve | its existing fallback contract |

`MeridianAdapters.ROLES` (shared/web/meridian-adapters.js) is the one map. A job a port is not listed for is never sent to it.
Model outputs never override mandatory tests or validation.

## The repair route (one for every caller)

`MeridianAutoFeed.fixCase(case)`: Core's proven cards and lessons -> the templates (MeridianRepair, locked files never
changed) -> the debugger -> Core's Reasoner -> the model lines in Core's order (Diagnose; empty seats skipped). With Parallel's
helper off in Core, the templates, debugger and Reasoner are skipped and the route says so. Every call returns a route trace
(input hash, mirror version, helper switch, seats, steps) and writes it to Core as an episode. Code on request calls it for
the first candidate of every repair; the Forge reaches it through Code on request; the Fixer's own cases run the same ladder.
Labs' Build tab works on Android files that are checked, not run: it keeps Android Lab's loop, which uses Diagnose.

## Labs storage

Labs writes every run to Core (an episode in the "android" slot, an outcome of the "labs" learner per decided test) and every
knowledge-tree finding (the "labs-tree" learner). Its localStorage copies are only the screen's cache for drawing.

## Not yet in 3.0.20

Built in 3.0.20 besides the above: mutation testing, draft ranking (tests, static checks, spec examples, agreement last), the
repository map, Java and Kotlin, and Perl and PHP, the Language Capability Contract (11 more languages listed as planned with their Termux
packages). Not built yet: the separate Labs screen, Core ModelGate as the dispatcher of every model call (callers still pick
the port, from the one shared role map), and the 11 planned language packs.
