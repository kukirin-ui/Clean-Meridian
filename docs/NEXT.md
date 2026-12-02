# What is left after the 3.0.30 work (handoff for the next session)

Read first: `docs/ARCHITECTURE.md` (the owners, Core's read and write APIs, the one Fixer entry point, the port-role map),
`docs/history/notes/3.0.20.md`, `docs/model-port-contract.md`, and this file. The owner signs a release only when everything below is done.

## Rules the owner set (do not break)

- Core is the owner. Knowledge, fixes, cards, results and episodes go to Core:
  - writes: `MeridianLibrary.put`, `MeridianMind.episode`, `MeridianMind.outcome`, `MeridianMind.put`;
  - reads: the mirror, `MeridianMind.search`, `MeridianMind.query`.

  No app keeps its own store; local copies are only caches for drawing the screen.
- One repair path: `MeridianAutoFeed.fixCase` (`apps/parallel/web/meridian-autofeed.js`). Never re-implement its order. The
  helper switch (`MeridianMind.helperOn`) is respected at every step. The model is the optional last step. Every step's
  result, error and evidence is kept (route trace + Core episode).
- Model servers and jobs: one table, `docs/ports.json` "models" (8080 Chat main, 8081 helper, 8082 judge, any size; 8083
  NullCloud's own). Apps send jobs (`MeridianJobs.model`), Core's ModelGate picks the server; seats keep their server (the
  Fixer, its Debugger lines and the models work together), read/write/aurora fail over 8080 -> 8081 -> 8082 -> 8083 and
  then go on without a model. No app names another app's port. A judge never overrides tests; a classifier never writes
  code; a formatter never changes meaning.
- Online models are off until the owner says otherwise (CloudGate.ONLINE_OFF, chat.js ONLINE_OFF).
- Smali stays as it is until the owner and Claude have both seen everything work; a rewrite is a later, separate decision.
- The Fixer's existing tests stay untouched. Add integration tests; never rewrite behaviour to make tests pass.
- No duplicates, no third-party code or licences embedded, no new frameworks. Commits carry no Co-Authored-By line.
- Ask the owner before starting implementation work, but find out yourself what can be found out.
- Reply in English. Give the chained release command with `gh run watch`, and an X post, for a feature release.

## Left to build, in order, each with its gate

1. **Done in the 3.0.30 work: Core ModelGate as the only dispatcher of model calls** (the model table, jobs, health probe,
   circuit breaker, failover for chains, caller identity from a signed PendingIntent, route in `tlm.work.<app>`; gates:
   `ModelGateRouteTest`, `archtest`, `model-port-contract`, `adapterappstest`, `nullcloudroute`). Not checked on a phone yet.
2. **Labs as its own screen** (the shared design system of the Core redesign, mobile first):
   - Workspace: spec, source, the active file, the current task.
   - A live test-run view: compact, no endless log.
   - Drawers: Results (pass/fail, mutation, coverage), Fix (candidates, diff, the Fixer's decisions), Evidence,
     Architecture/context (the repository map from `MeridianCodeEngine.repoMap`).
   - Today Labs (`meridian-labs.js` and the tab files) is one long page.
   - Gate: a page test at 412 px; no horizontal scroll; every drawer opens and closes.
3. **The 11 planned language packs** (`MeridianCodeEngine.contract()`: Scala, Groovy, C#, Swift, Zig, Nim, Dart, Haskell,
   Elixir, Erlang, Crystal; the Termux packages are verified). Perl and PHP are done (3.0.20). For each:
   - a layout in `meridian-codegen.js` `L`;
   - a plan in `meridian-code-engine.js` `LANG` (anchors, strict, edge, coverage or BLOCKED with reason);
   - the Sandbox probe and `LANGS` (`meridian-sandbox.js`, bump `VERSION`);
   - `NAME` and `PKG` in `index.html`;
   - `DEF` for the repository map;
   - the status in `CONTRACT`.

   Also: Fixer templates for Java and Kotlin (`meridian-repair.js`). Kotlin has not been compiled anywhere yet: test it on
   the phone.

   Gate: `tests/codeenginetest.js` contract checks pass, and each language is validated with a real compiler where one exists.
4. **Agentless-style candidates for model repairs** in the Fixer's model lines (narrow from files to functions to lines,
   several candidates, the lint gate, then rank). Inside `meridian-diag-fix.js` / the ladder, never as a second engine.
5. **Stronger maintenance helpers and self-repair.** Done in the 3.0.30 work: no script can be silently off (the build check
   in `tools/assemble.py`, the start watch, check-in `miss`, Core's roster DEGRADED and a Maintenance finding;
   `tests/startwatchtest.js`). Still open:
   - every error a helper meets goes through `fixCase` or the Fixer page;
   - clean-up of what each job leaves behind (Sandbox `run-*`, Labs sessions, dbg folders) is verified, not assumed;
   - self-upgrade only through the signed release path (`tools/update.sh`, `tools/release.sh`), never by patching
     installed files.
6. **Aurora knows the whole suite.** Aurora (`shared/web/meridian-aurora.js`, Core's Auralis) answers from Core: the
   architecture manifest, the capability contract, the route traces and Labs results, through `MeridianMind.search` and
   `MeridianKnowledge`. No separate copy.
   Gate: questions about every manifest entry get correct answers in a test.

## Also open

- NullCloud's Studio understands one sentence without a model (Go: learn / write / scrape / read by its words). Without a model
  each of the reader's 11 functions gives the page's key sentences and a Q&A card instead; what needs a model (a summary in
  its own words, translation, an answer to a question) says so.
- Core's first start: Aurora's greeting can sit over the setup card's buttons (agenttest, setuptest and hubflow mark her as
  met to tap them). The owner decides whether she waits until setup is done.
- Core needs WebGL2 (`hub.js` stops at "WebGL2 is not available on this device"); every other part of Core's page depends on
  that script, including the Settings gear.

## State at handoff

- 3.0.18 is the latest release. 3.0.20 (versionCode 150 in version.properties) and the 3.0.30 work are on `300-foundation`,
  not signed. The 3.0.30 work is a feature release: new version name, notes, website What's new and X post.
- A push runs the lab job's named tests. Every other test runs with `sh tests/run.sh` (locally), or in CI by hand: the build
  workflow's job "suite" (four shards) and `.github/workflows/pagesweep.yml` start only from Actions > Run workflow, because
  they cost Actions minutes. `tests/auralis/run.sh` needs kotlinc and the Kokoro
  voice and runs only on a developer machine.
