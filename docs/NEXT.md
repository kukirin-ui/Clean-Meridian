# What is left after 3.0.20 (handoff for the next session)

Read first: `docs/ARCHITECTURE.md` (the owners, Core's read and write APIs, the one Fixer entry point, the port-role map),
`docs/history/notes/3.0.20.md`, and this file. The owner signs a release only when everything below is done.

## Rules the owner set (do not break)

- Core is the owner. Knowledge, fixes, cards, results and episodes go to Core:
  - writes: `MeridianLibrary.put`, `MeridianMind.episode`, `MeridianMind.outcome`, `MeridianMind.put`;
  - reads: the mirror, `MeridianMind.search`, `MeridianMind.query`.

  No app keeps its own store; local copies are only caches for drawing the screen.
- One repair path: `MeridianAutoFeed.fixCase` (`apps/parallel/web/meridian-autofeed.js`). Never re-implement its order. The
  helper switch (`MeridianMind.helperOn`) is respected at every step. The model is the optional last step. Every step's
  result, error and evidence is kept (route trace + Core episode).
- Port roles (`MeridianAdapters.ROLES`, shared): 8080 Chat (Qwen3.5-4B + 14 adapters); 8081 classify/helper and 8082
  format/judge, routed by Core's ModelGate per task; 8083 reserve. No app defines its own map. A judge never overrides
  tests; a classifier never writes code; a formatter never changes meaning.
- The Fixer's existing tests stay untouched. Add integration tests; never rewrite behaviour to make tests pass.
- No duplicates, no third-party code or licences embedded, no new frameworks. Commits carry no Co-Authored-By line.
- Ask the owner before starting implementation work, but find out yourself what can be found out.
- Reply in English. Give the chained release command with `gh run watch`, and an X post, for a feature release.

## Left to build, in order, each with its gate

1. **Core ModelGate as the only dispatcher of model calls.**
   - Today Chat (`apps/chat/web/chat.js` ROLES, `roleCompletion`), Diagnose (`meridian-diag-fix.js` fix lines) and the
     Forge (`askAt`) pick the port themselves from the shared map.
   - Move the choice into Core: `apps/core/.../work/ModelGate.java` + `WorkService` "http" job gets a `job` field
     (classify / helper / format / judge / code ...) and Core picks the port from `ROLES`, checks capability and the helper
     switch, and writes the decision into the route trace.
   - Gate: a test that every app's model request carries a job and none hard-codes 8081/8082.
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
5. **Stronger maintenance helpers and self-repair.**
   - Core's Caretaker / Maintenance (`apps/core/.../mind/Maintenance.java`, `MaintRules.java`, `Caretaker.java`) and the
     app check-in (`MeridianMind.checkIn`, Roster).
   - Every error a helper meets goes through `fixCase` or the Fixer page.
   - Clean-up of what each job leaves behind (Sandbox `run-*`, Labs sessions, dbg folders) is verified, not assumed.
   - Self-upgrade only through the signed release path (`tools/update.sh`, `tools/release.sh`), never by patching
     installed files.
6. **Aurora knows the whole suite.** Aurora (`shared/web/meridian-aurora.js`, Core's Auralis) answers from Core: the
   architecture manifest, the capability contract, the route traces and Labs results, through `MeridianMind.search` and
   `MeridianKnowledge`. No separate copy.
   Gate: questions about every manifest entry get correct answers in a test.

## State at handoff

- 3.0.18 is the latest release. 3.0.20 (versionCode 149) is on `main` and `300-foundation`, not signed yet.
- New tests, in CI: `tests/codeenginetest.js` (71 checks), `tests/fixerroutetest.js` (15) and `tests/archtest.js`.
