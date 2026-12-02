# Meridian Family architecture (3.0.40)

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
model-table | "models" | docs/ports.json | tools/genports.py -> ModelRoles.java (Core), MeridianBus.models() (apps)
model-jobs | MeridianJobs | shared/web/meridian-jobs.js | Code on request, Forge, Recipes, Diagnose, Aurora, NullCloud
model-roles | ROLES | shared/web/meridian-adapters.js | a view of the table for screens (Chat, Diagnose, Forge)
start-watch | START_WATCH | tools/assemble.py | every page: scripts that did not start -> check-in "miss" -> Core's roster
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
manual-cards | MANUAL | apps/core/android/core/src/main/java/com/meridian/core/mind/Refresh.java | docs/manual -> Core's Mind on every update
manual-read | manualFor | shared/web/meridian-aurora.js | Aurora's answers (with and without a model)
```

## Ports and models

One table, `docs/ports.json` "models", is the only place a model server and a model job are declared. `tools/genports.py`
writes Core's `ModelRoles.java` and the apps' copy (`MeridianBus.models()`). An app sends a job (`MeridianJobs.model`,
Core's WorkService "http" job with `{job, path}`), never a port; Core's ModelGate picks the server and writes the route
(job, port, every server tried and why) into `tlm.work.<app>`.

| Port | Owner | Name | Size |
|---|---|---|---|
| 8080 | Chat | main (with its adapters) | any |
| 8081 | Chat | helper: classify and help | any |
| 8082 | Chat | judge: format and judge | any |
| 8083 | NullCloud | NullCloud's own, normally empty | any |

| Job | Kind | Servers |
|---|---|---|
| chat, fix | seat | 8080 |
| helper, classify | seat | 8081 |
| judge, format | seat | 8082 |
| read, write, aurora | chain | 8080 -> 8081 -> 8082 -> 8083 |

A seat gets its one server: when it is down the job gets no model and the caller goes on without one; when it is busy
another app's job waits for it as before (Chat's own never waits), so the Fixer's lines, the Forge and Recipes keep their
models. A chain takes the first server that is up and free; busy, loading and failed servers are skipped (a failed one for
60 s, then one test request: the circuit breaker), and a server that dies before answering passes the job to the next.
No server left: the job ends `no-model: why`, and NullCloud reads without a model and sends its card to Core to check.
Core reads the sender from a PendingIntent Android signs ("who"); only the app that runs a model server may name its
address. Model outputs never override mandatory tests or validation.

Online models are off (the owner, 3.0.30): Chat's CloudGate refuses every family app (`ONLINE_OFF`), and Chat's own turns,
teacher and Online choice stop at `ONLINE_OFF` in chat.js. Keys and provider settings are kept.

## No part silently off

`tools/assemble.py` stops the build when a shipped script is loaded by nothing or a `<script src>` has no file (scripts
loaded later are declared in LAZY with their loader, copies kept on purpose in KEPT with the reason). The start watch
(`meridian-start.js`, before every other script file) writes down every script that is not found or stops while the page
starts; the check-in sends it as `miss`, Core's roster shows the app DEGRADED with the files named and Maintenance says
which part is off. `tests/startwatchtest.js` checks all three.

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

## Aurora's manual

`docs/manual/*.md` (the suite, each app, troubleshooting) and `docs/SUITE-INVENTORY.txt` (every page and control, from the
crawl) become `docs/manual/manual.json` through `tools/manual.py`: one card per section and per page. Core ships it next to
the release history and `Refresh` puts each card into its Mind on every update (kind ctx, owner aurora, trust SOURCE, ids
`meridian-man-*`; unchanged cards are not written again, removed ones are retired). Aurora asks Core's Mind at each question:
about Meridian the manual comes before the family's cards and the release notes, the best two sections go to the model, and
with no model she says the manual's own sentences. `tests/manualtest.js` checks that manual.json matches its sources, that
every finding in `Maintenance.java` and every rule and repair in `MaintRules.java` has an answer in `troubleshooting.md`, and
that every section of Core's Settings is described. The inventory is written by `tools/audit/crawl.js`; run it again when a
page or control changes, then `tools/manual.py`.

## Not yet in 3.0.30

Built in 3.0.30: the model table and Core's routing of every model job (above), NullCloud on 8083 and without a model (Q&A
cards Core checks), online models off, the start watch, every test of the repository runnable in one command (`sh tests/run.sh`; in CI by hand). Not built yet: the separate
Labs screen and the 11 planned language packs (docs/NEXT.md).
