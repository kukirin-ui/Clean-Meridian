# Android Lab

Module id: `android-lab`

Owner: Parallel. This is a workspace module, not an app, not a screen shell, and not a backend.

It stays off until the host calls `MeridianAndroidLab.init`. Loading the script only registers `window.MeridianAndroidLab`.

In 3.0.1.4 (the module stays version `1.11.0`: no version changes in this release) Android Lab gains the **Engineering** pane and its layer, `meridian-android-eng.js` (`window.MeridianAndroidEng`, module `android-eng` 1.0.0, loaded by Parallel after this file). It works on Android project files (device tree, kernel Kconfig and defconfig, Kbuild, Android.bp and Android.mk, init .rc, SELinux .te and contexts, VINTF, AndroidManifest, C, C++, Java, Kotlin, scripts) and runs the pipeline Analyze, Evidence, Plan, Generate, Review diff, Integrate, Build/Test, Diagnose, Repair, Verify, Export on the existing systems only:

- **Analyze and check**: a parser and checker per format (line and column where the tool would name them) and cross-file checks (DT labels through includes, defconfig against Kconfig types, Android.bp modules against init .rc binaries and VINTF fragments, the .rc's seclabel against the policy's domains, file_contexts labels, neverallow within the task). Twelve domain helpers are picked per file with a reason; Parallel's helper switch (`prm.suite`) turns them off.
- **Generate and repair**: only Parallel's Fixer (`MeridianDiag.fixCase`, editable files locked to the task's scope, the helper's constraints and Core's cards in the goal) or the owner's own edit. Every change is a unified diff (Myers) that waits for the owner's approval; sensitive paths (fstab, BoardConfig, init.rc, policy limits, keys, images) need a broad approval; a patch with a secret, outside the scope or too large is refused. Apply is exact (no fuzz), under a lease (one task edits a path at a time); rollback undoes only the Lab's change and never the owner's later edit.
- **Build and test**: only through Repro Lab (`MeridianRepro.capture`, `replay`, `recheck`), so a run is a Repro problem with its Core card `repro-<id>`; the commands come from the plan (dtc through cpp, clang, clang++, javac, xmllint, sh, python3; the kernel's own `make olddefconfig` and object builds with a kernel tree). What cannot run is skipped with its reason (Soong and Make, checkpolicy, host_init_verifier, assemble_vintf, framework Java without android.jar). Device actions (fastboot, flash, dd to a block device, mkfs, wipe, oem unlock, setenforce, reboot to bootloader) are refused before Repro is called.
- **Diagnose**: each run is PASS, FAIL, UNRESOLVED (no answer, a timeout, no exit code), CANCELLED or INFRASTRUCTURE_ERROR (a missing tool, no disk or memory); the tool's error lines are read with file and line (dtc, clang/gcc, ld, javac, kotlinc, Blueprint, xmllint, checkpolicy, Python, sh, make, ninja, Gradle).
- **Repair loop**: bounded (3 attempts, never over 5); it stops on PASS, UNRESOLVED, an environment failure, no progress (the same failure after a change), the owner's Stop, a declined diff, or waits (AWAITING_APPROVAL) when nobody approves.
- **Stages** (for the files as they are; an edit makes the earlier ones stale): GENERATED, REVIEWED, STATIC_CHECKED, HOST_TESTED (a passing run in Repro), BUILD_VERIFIED (a passing build replayed by Repro and passing again), DEVICE_TESTED (only from an imported device record, never from Termux or a model), REGRESSION_VERIFIED (Repro rechecks every passing build). They are not Core trust. A card is offered to Core (`MeridianMind.put`, UNVERIFIED) only after BUILD_VERIFIED; Core decides its trust.
- **Evidence**: `meridian.android-eng.evidence.v1` (`docs/schemas/meridian.android-eng.evidence.v1.schema.json`), masked with meridian-secrets and refused when a secret is left or the sanitizer is missing.

`claimBuild(taskId)` now answers from that ladder; without a task holding BUILD_VERIFIED it still refuses. The Fixer op keeps the Fixer's candidate as a masked unified diff (`patch`) for review; nothing is written. Both modules register in `window.MeridianModules`, and the app's check-in (`meridian-mind.js`, `tlm.app.<app>.mods`) tells Core, which lists them on `tlm.roster` (registered, not healthy). Tests: `tests/androidengtest.js` (Node, the real modules, real Repro Lab with real bash and dtc, real dtc, clang, javac, xmllint and GNU patch when installed) and `tests/labtest.js` (the pane on Parallel's page).

Version `1.11.0` adds the **Repro** pane: Android Lab's controls, progress and results for Repro Lab. Repro Lab (`MeridianRepro`, Parallel) keeps the engine: execution, lifecycle, evidence, replay, recheck, minimize and the proof protocol. The pane calls `MeridianRepro.workflow` for the steps and their prerequisites (Failure and card, Replay, Recheck, Minimize, Proven verification, Evidence, Sanitized export), then one Repro function a step on the same problem id, so the same Core card `repro-<id>`: `replay`, `recheck`, `minimize` (with `stop`), `prove`, `evidenceOf` with `MeridianReproTrain.build`, `MeridianReproTrain.export` (the sanitized `meridian.repro.training.v1` JSONL) and `export` (the package). PASS, FAIL and UNRESOLVED come from `MeridianRepro.stateOf`; REFUSED is a step that did not start (a missing prerequisite or Repro's refusal), ERROR is a failed call (infrastructure, never a FAIL), CANCELLED is the owner's stop. Each step has a watchdog: no answer in time is UNRESOLVED and the page stops waiting (Repro still records a run that finishes). Minimize's Stop is Repro's own stop; for the other steps Stop only stops waiting, and the pane says so. The pane shows "Proven" only when Repro's proof passed, with Core's trust as Core answered it, and never as a device verification. `MeridianAndroidLab.repro` exposes the same calls (`steps`, `workflow`, `run`, `cancel`, `live`, `setWait`).

Version `1.10.5` keeps the same repair gate and the same retrieval labels. A sandbox pass is submitted only through `MeridianLibrary.put`. The Deck knowledge tree reads the pack (`MERIDIAN_KNOWLEDGE_DATA`) through `MeridianCards`, not `lib_cards` and not `learned.c`. `MeridianLearn.save` is not called, and `from` is never `nullcloud:learn`. A stored library id is not a tree card, so the handoff is not knowledge-complete. A stored tier of `verified` stays `VERIFIED`. PATH discovery is unchanged. A new adapter is one entry in the existing tool-to-language map, and only when repair and sandbox already support that language.

## Completion ledger

Implemented and covered by `selfCheck`: case workflow (retrieve, similar case, cross-case mine, contradiction rank, entropy next-check, policy refusal, recheck gate, export, replay), FP-growth, Apriori, BM25, MinHash, Jaccard, information gain, DAG, Tarjan, fingerprints, ddmin, Ochiai when spectra are supplied, evidence bus, event ledger, policy gate, bounded caps, cancellation of a queued analysis.

Partial: code map is a line scan, not an AST. BM25 is in memory, not SQLite FTS5. Information gain uses an explicit equal-outcome assumption, not measured likelihoods. The broker still only inspects or attaches an existing host run. Analysis yields one timer turn; it does not leave the UI thread once it starts.

Blocked: Tree-sitter and SQLite FTS5 are not in this runtime. Forge, Debugger, and Diagnose are not called because those contracts are not wired. Repro is wired since 1.11.0 (the Repro pane). Since the 3.0.1.4 Engineering pane, the Fixer (`MeridianDiag.fixCase`) and Repro are called for builds and Repro for builds; `BUILD_VERIFIED` comes only from its ladder and device verification only from an imported device record.

The page does not replace Diagnose, Debugger, Repro, Forge, or Fixer. It does not add a second runner. Its `replayCase` replays a case's event ledger (no execution) and its `ddmin` reduces in-memory inputs for analysis; running a problem again, rechecking or minimizing it is Repro's and goes through the Repro pane.

## Files added

- `shared/web/modules/android-lab/meridian-android-lab.js`
- `shared/web/modules/android-lab/MODULE.md`
- `shared/web/modules/android-lab/meridian-android-eng.js` (3.0.1.4: the engineering layer)
- `docs/schemas/meridian.android-eng.evidence.v1.schema.json`, `tests/androidengtest.js`, `tests/fixtures/android/` (3.0.1.4)

## Files modified

- `apps/parallel/web/index.html` — script tag, Home tile, Tools tile, `view` `lab`, title, mount and leave; 3.0.1.4: the script tag of `meridian-android-eng.js`.
- `shared/web/shared.json` — Parallel receives the `modules/android-lab/` folder and no other app does.
- `apps/parallel/web/shared.lock.json` — one new pin, `modules/android-lab`.

Fixer's page functions (`jobOpen` and the rest) are not called and not copied.

## Host line

Parallel's page loads the assembled file. Assemble copies the pinned folder next to `index.html`, so the source path is this:

```html
<script src="modules/android-lab/meridian-android-lab.js"></script>
```

The page then calls:

```js
MeridianAndroidLab.init({ mount: engineHost, host: "parallel" });
```

`init` is not run by the script. Loading it only registers `window.MeridianAndroidLab`.

`shared/web/shared.json` copies `modules/android-lab/` into Parallel only. `apps/parallel/web/shared.lock.json` pins that folder. After you apply this patch, commit the new folder before `tools/pins.py check`. The pin is the Git id of that folder, and it is not in Git until that commit.

Open the page from the Home tile or the Tools tile labeled **Android Lab**. The window title is **Android Engineering Engine**. `destroy()` runs when you leave the page. It is not a seventh bottom-nav tab. The dock already has six tabs. Home and Tools open it the same way they open Debugger.

## Contracts used

Called only when a function on `MeridianAndroidLab` runs, and only if the bridge exists. A missing bridge returns an empty string or `{ ok: false }` and does not throw.

| Contract | Use |
|---|---|
| `MeridianData` | `available`, `get`, `put` on namespace `lab.android`, key `doc`. `""` from `get`/`put` means missing or refused. |
| `MeridianRepro` | Repro pane (1.11.0): `list`, `get`, `workflow`, `stateOf`, `cardId`, `replay`, `recheck`, `minimize`, `stop`, `prove`, `evidenceOf`, `export`. Engine operation `repro`: `capture` after approval. |
| `MeridianReproTrain` | Repro pane: `build` (Evidence step, dry), `export` (Sanitized export, `meridian.repro.training.v1`). |
| `MeridianWork` | `available`, `app`, `start("termux", id, {script, stream:true})`, `cancel`. This is the same Core contract Parallel's console uses. `start` is not called for `shell`. `""` means Core did not take the job. |
| `MeridianBus` | `read("tlm.work.<app>", jobId)` for a job result. `log` writes one short `evr.log` line when the user hands a session off. No new port is published. `subscribe` only if the owner sets monitor to AUTOMATIC with `monitor` in scope. |
| `MeridianMind` | `put({ kind: "card", trust: "UNVERIFIED" })` only when the user proposes a card. Core remains the authority. `query` when the user asks for related notes and AI is not OFF. |
| `MeridianRouter` | `route(task, { kind: "plan" })` when the user retrieves cards and AI is not OFF. |
| `MeridianLibrary` | `search` alongside that retrieval, when the object exists. |
| `MeridianWeb` | `has`, `open` for the AOSP and DroidVM reference URLs named in the spec, when the user opens one. |
| `MeridianImport` | `pick` for one evidence file. The callback is restored after that file. |
| `MeridianNet` | `state` read for display. The switch is never changed. |

`localStorage` key `meridian.android-lab.v1` is the copy used when Core is missing. It is written on save, not when the script loads.

Sandbox dispatch goes through `MeridianWork` only. There is no second runner, queue, port, or model server. The Engine broker does not start a command for an inspection or a simulation. A host run is still the sandbox path, and only after the jobs control allows it.

## Engineering session

State order is enforced: `NEW → CONTEXT_READY → PLAN_READY → ACTIVE → REVIEW → VERIFIED | INCONCLUSIVE | FAILED → ARCHIVED`. A jump to `VERIFIED` is refused. `VERIFIED → ACTIVE` requires `scope: "new-investigation"`.

`VERIFIED` is allowed only when a separate `RECHECKED` run passed, and that run id is not already used by another check. Inspection and `SIMULATED` results stay `INCONCLUSIVE`. The investigation session itself claims no `BUILD_VERIFIED` and calls neither Forge, Debugger, Repro, Diagnose nor Fixer; since 3.0.1.4 the Engineering pane (a separate task, above) calls the Fixer and Repro.

A hypothesis without a falsification check is rejected. Confidence is stored and is not a verdict. Contradictory observations are both kept. Confirmed causal rules need evidence ids.

Resource policy: one open run per workspace is enforced here; the 40000-character output cap is the runner's; a job timeout is advisory because the runner has none; memory and CPU limits are not supported and are not displayed as enforced.

`MeridianAndroidLab.selfCheck` covers the state gate, the quiet plan, the broker's refusal to execute, the build-claim refusal, contradiction, and the redacted case bundle. It does not start a Termux job.

## Runner map (from 300-foundation `2eb9ee3`)

Read from `shared/java/port/Work.java` and `WorkService.java`, and from Parallel's `jobOpen` (not called).

| Capability | State | What the code actually does |
|---|---|---|
| Launch command/job | EXISTS | `start("termux", id, json)` returns `ok` or `""`. Async. Result key is the job id. |
| Working directory | PARTIAL | `RUN_COMMAND_WORKDIR` is always the Termux home. The JSON extras Work copies are `url`, `body`, `headers`, `cmd`, `script`, `stream`, `on`. No per-job cwd. |
| Job identity | EXISTS | Caller-supplied id. Lab stores it as `runner_job_id`. |
| stdout/stderr | PARTIAL | `stream:true` merges stderr (`2>&1`). No separate stderr field. |
| Exit status | EXISTS | `code`, and a stream ends with `exit N`. |
| Timeout | PARTIAL | 30s accept if Termux never connects. No runtime timeout. |
| Cancel | PARTIAL | `cancel(id)` is `ok` or `""`. Only a streamed job has a pid. `kill -TERM` is best-effort. State `cancelled` is the confirmation. |
| Output cap | EXISTS | Stream text is tailed at 40000 characters (`[earlier output trimmed]`). |
| Cleanup | MISSING | The runner has no workspace ownership. |
| Permissions | EXISTS | `available()` needs Core and `com.meridian.permission.CORE`. Lab does not grant Termux's permission. |
| Environment allowlist | MISSING | No env extra on this contract. Lab does not forward environment. |
| Fixer compatibility | EXISTS | The console uses this same `start`. This module does not replace it. |

## Sandbox behavior

- Level A: one folder id per workspace, `lab:<id>`, under `.meridian/android-lab/<id>` relative to the Termux home. Level B: the runner above. The UI says this is not a VM.
- `MODEL` never dispatches. `VIRTUAL_ANDROID` and `HYBRID` stay disabled, with no host fallback.
- Tasks are `inspect`, `list`, `read`, a user command that must be acknowledged as not confined, an approved `apply`, or a confirmed `reset`. `jobs` defaults to OFF.
- AUTOMATIC may inspect, list, or read only when that action is in scope. Apply and reset refuse AUTOMATIC.
- A candidate diff is stored, then approved, then applied as a new run. A clean apply is not labeled fixed.
- Reset preview names only that Lab id. The reset script is not accepted as a user command (`rm -rf` stays blocked there).
- Every run keeps its own id. Refresh reads the work port. A Lab budget calls `cancel` and does not claim the process has stopped.
- Interpretation is `INFERRED` and does not change the raw verdict.
- `MeridianAndroidLab.selfCheck` covers the model, the runner map, path refusal, the MODEL dispatch refusal, and the approval gate. It does not start a job.

## Gaps

- Original Smartphone Simulation Lab source is not in 300-foundation (`2eb9ee3`). `apps/parallel/web/meridian-lab.js` is Recipes and Repro (`ParallelLab`). The six categories and 21 components are not named in the spec and are not in the tree. They are not reimplemented. Simulation in this module is the Lab's own deterministic model, labeled `SIMULATED`.
- Cuttlefish, Cuttlefish Hybrid, and AVF are not backends here. `VIRTUAL_ANDROID` and `HYBRID` stay disabled. No Level C isolation backend exists.
- Diagnose, MBD, Diag Bridge, Fixer, Repair, Sandbox, Debugger, Repro, Forge, Recipes, and Trace are not called. Handoff builds a JSON package on the session. Fixer has no stable script API. `jobOpen` stays in the page.
- The runner cannot confine a script. A user command can `cd` away. The module says so and still refuses flash, unlock, partition writes, and `rm -rf` on that path.
- There is no separate stderr, no per-job working directory, no runner timeout, and no environment allowlist. Tool presence is `UNKNOWN` until the job prints it.
- `MeridianAsync` is unused. `run`/`live` execute through the elevation service. This module does not call elevation.
- `MeridianWork.start("shell")` is unused for the same reason.
- `MeridianCloud` is unused. There is no second model server. Helpers are model-free except read-only retrieval through Router, Mind, and Library.
- `MeridianFamily`, `MeridianUpdate`, `MeridianAurora`, `MeridianVoice`, `MeridianDeck`, and `MeridianTheme` are unused. The workspace uses the page's existing theme variables.
- Notifications have no contract here. The control is stored and never sends one.
- L03 retrieval is in-memory BM25 over a caller-supplied corpus, or the existing Router, Mind, and Library when the `ai` control allows it. SQLite FTS5 is not in this runtime. Rank is not truth.
- L06 is a declared profile map plus a line scan of `import`, `require`, and `#include`. It is not Tree-sitter and it is not complete.
- L08 ranks hypotheses with visible factors (support, contradiction, falsification check). That score is not a probability.
- L24 counts item support. A single case is labeled `SINGLE_CASE_INSIGHT`. Nothing is promoted. FP-Growth is not bundled.
- L18, L19, and L20 do not call Forge or Debugger. Since 3.0.1.4 the Engineering pane calls the Fixer and Repro; `BUILD_VERIFIED` is claimed only from its ladder (a build passing twice in Repro). A simulated `PASS` is normalized to `PARTIAL`.
- 3.0.1.4 engineering limits: no AOSP tree or Soong on the phone or the CI box, so Android.bp and Android.mk are parsed and cross-checked, not built; SELinux is checked statement by statement within the task, not compiled with checkpolicy over the whole policy; init .rc is not run through host_init_verifier; VINTF is not assembled; a kernel object or `olddefconfig` needs the kernel tree in the workspace; framework Java needs android.jar. On a phone without root (S26, Exynos) nothing writes a partition, flashes, changes SELinux mode or loads a module: Termux runs are host userland (HOST_TESTED), and DEVICE_TESTED comes only from a record the owner imports.

## Behavior the host should expect

- Profiles are immutable per revision. A change writes a new revision.
- Stale or invalid profiles do not start a session.
- Verdicts are `PASS`, `FAIL`, `WARN`, `UNKNOWN`, `SKIPPED`, `INCONCLUSIVE`.
- Provenance is `SIMULATED`, `HOST_TESTED`, `VIRTUAL_ANDROID_TESTED`, `DEVICE_OBSERVED`, `DEVICE_VERIFIED`, or `INFERRED`.
- A host exit code is not device proof. `DEVICE_VERIFIED` is kept only for an imported record that already contains device identity, a check name, and output. A model result cannot promote it.
- A session can be `COMPLETED` with outcome `INCONCLUSIVE`.
- Automation defaults are `OFF`. `AUTOMATIC` without a scope is refused. `autoFlash` cannot leave `OFF`.
- Repeating a finished scenario does not append a second result.
- Exports redact passwords, tokens, authorization values, and email addresses. Sandbox runs on that session are included and keep their provenance.
