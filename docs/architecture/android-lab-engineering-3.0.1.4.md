# Android Lab engineering (3.0.1.4, "Retro Lab" master, Stage 2)

Audit and design record for Android Lab's Engineering pane (3.0.1.4; the module stays 1.11.0, no version changes) and its engineering layer `shared/web/modules/android-lab/meridian-android-eng.js`
(module `android-eng` 1.0.0). Branch `300-foundation`, audited at `87f61f5e`.

## Naming

There is no module, file, port, string or navigation entry called "Retro Lab" in the tree (searched: source, docs, ports, tests,
Parallel's page). The master's "Retro Lab" is Android Lab (`android-lab`, Parallel's Lab, opened from Home and Tools as "Android
Lab"), which already holds the Repro pane. "Repro Lab" is a different, existing component (`MeridianRepro`, Parallel): the
engine Android Lab calls. The name and navigation stay Android Lab; the engineering capability is a new pane ("Engineering") and
a layer of that module, not a new app.

## Lab capability matrix

Labels: IMPLEMENTED, PARTIAL, UI-ONLY, DOCUMENTED-ONLY, NOT-CONNECTED, MISSING, UNVERIFIED. "Before" is `87f61f5e`; "After" is this work (the module version stays 1.11.0).

| Capability | Owner and interface | Before | After | Evidence and tests |
|---|---|---|---|---|
| Recognize Android artifact kinds | android-eng `classify` | MISSING (generic line scan, `languageProfiles` lexical only) | IMPLEMENTED (DTS/DTSI/DTSO, Kconfig, defconfig and fragments, Kbuild, Android.bp, Android.mk, product .mk, init .rc, .te, contexts, VINTF, manifest, C/C++, Java, Kotlin, shell, Python, JSON, YAML, Gradle, patch) | androidengtest 2 |
| Domain helpers | android-eng `helpers`, `route`; switch `prm.suite helpers.parallel` | DOCUMENTED-ONLY (`domainCatalog` names-only, confidence unknown) | IMPLEMENTED as tool and check profiles (12), routed per file with reasons, off with the helper switch | androidengtest 1, 2, 12 |
| Static checks | android-eng `check`, `checkOne` | MISSING | IMPLEMENTED for the formats above; PARTIAL against the real tools (see limits) | androidengtest 3, 6 (parity with dtc, clang, javac, xmllint) |
| Cross-file integration | android-eng `integrate` | MISSING | IMPLEMENTED within the task's files | androidengtest 4 |
| Code generation and repair | Parallel Fixer `MeridianDiag.fixCase` | NOT-CONNECTED (engine op kept file paths only) | IMPLEMENTED: Android context, scope-locked `editable`, cards in the goal; the op keeps the candidate as a masked diff | androidengtest 12, 14 (stand-in Fixer; the real one needs a model slot) |
| Reviewable diffs | android-eng `diff` (Myers) | PARTIAL (sandbox candidates: approve then apply in Termux) | IMPLEMENTED: unified diff, exact apply, reverse, GNU patch compatible | androidengtest 8 (GNU patch and diff -u parity) |
| Scope, approval, rollback, leases | android-eng `tasks`, `leases` | PARTIAL (sandbox approval gate) | IMPLEMENTED | androidengtest 9, 10 |
| Build and test runs | Repro Lab `capture`, `replay`, `recheck` (Termux job on the phone) | PARTIAL (Repro pane on existing problems; engine op `repro` capture after approval) | IMPLEMENTED: plans per file, runs only through Repro, one Repro problem and card a run | androidengtest 11, 13, 14 (real Repro, bash, dtc) |
| Result classification | android-eng `classifyRun`, Repro `stateOf` | PARTIAL (Repro PASS/FAIL/UNRESOLVED) | IMPLEMENTED: plus CANCELLED, INFRASTRUCTURE_ERROR and tool error lines with file and line | androidengtest 6, 7 |
| Bounded repair loop | android-eng `tasks.loop` | MISSING | IMPLEMENTED (3, max 5; no progress; environment; timeout; cancel; approval) | androidengtest 13, 14 |
| Engineering stages | android-eng ladder; Android Lab `claimBuild` | MISSING (`claimBuild` always refused) | IMPLEMENTED; `claimBuild(taskId)` from the ladder | androidengtest 11, 14; labtest |
| Knowledge and cards | Core `MeridianMind.query`, `put` | PARTIAL (user-proposed UNVERIFIED cards) | IMPLEMENTED: masked query by subsystem, kind, signature, revision; UNVERIFIED candidate only after BUILD_VERIFIED | androidengtest 14 (stand-in Core); Core's gates unchanged |
| Evidence | android-eng `evidence`, schema `meridian.android-eng.evidence.v1` | PARTIAL (case bundle, Repro evidence) | IMPLEMENTED, masked, fail-closed | androidengtest 14 (jsonschema), 15 |
| Core registration | `meridian-mind.js` check-in `tlm.app.<app>.mods`, Core `Roster.modules`, `tlm.roster` | MISSING (Core knew apps, not modules) | IMPLEMENTED (registered, not healthy) | coreinfratest 2, RosterTest |
| Device verification | imported record only | IMPLEMENTED (DEVICE_VERIFIED for an imported record) | IMPLEMENTED (DEVICE_TESTED for an imported device record, after BUILD_VERIFIED) | androidengtest 11, 14; no device run in this work |
| Forge | `MeridianForge` | NOT-CONNECTED | NOT-CONNECTED, on purpose: Forge makes a new product from a sentence; its builds use the same Termux runner Repro uses | none |
| Debugger | `MeridianDebug` (pdb, node inspect, lldb, gdb sessions) | NOT-CONNECTED | NOT-CONNECTED: no Android target (no adb, no device debugger without root); a run's file and line are shown instead | none |
| Emulator or virtual device | none | MISSING | MISSING (VIRTUAL_ANDROID and HYBRID stay disabled) | none |

## Integration map

Owner taps in the Engineering pane (Android Lab, Parallel) → `MeridianAndroidEng`:
- Analyze: `classify`, `check`, `integrate` (in page, no execution).
- Knowledge: `MeridianMind.query` (Core) with masked terms → cards with Core's trust, strongest first.
- Generate or repair: `MeridianDiag.fixCase` (Parallel's Fixer, its model routing, audit and repair gates) → a diff, GENERATED.
- Review: owner approval (fingerprint bound; broad for sensitive paths) → REVIEWED → exact apply under a lease → static checks → STATIC_CHECKED.
- Build and test: `MeridianRepro.capture` (Repro Lab: its runner, lifecycle, evidence, Survival Mode gates, card `repro-<id>` in Core) → `classifyRun` → HOST_TESTED.
- Verify: `MeridianRepro.replay` → BUILD_VERIFIED; `MeridianRepro.recheck` → REGRESSION_VERIFIED; imported device record → DEVICE_TESTED.
- Record: evidence export (masked); card candidate `aeng-<task>` through `MeridianMind.put` (UNVERIFIED; Core's CardRules cap app trust).
- Registry: `window.MeridianModules` → check-in `tlm.app.parallel.mods` → Core Roster → `tlm.roster.apps.parallel.mods`.

## Workspace safety map

- Reads: only the files the owner gives the task (at most 40 files, 400 000 characters). Nothing on the phone is read by the layer.
- Writes: the layer's own copy in page storage (`meridian.android-eng.v1`, at most 30 tasks). Repro Lab writes its problem folder in Termux's home (its own rules). The owner's tree is changed only by handing the change to an Android Lab workspace (`toWorkspace`, then Android Lab's own approve and apply).
- Patching: unified diff, exact context, no fuzz; scope enforced (paths, `..`, sensitive paths need broad approval, at most 600 changed lines, no secret).
- Preservation: an owner edit is its own diff; rollback undoes only the Lab's last change and refuses (USER_CHANGED) when the file changed since.
- Concurrency: path leases (30 minutes) so two tasks do not edit one path.
- Device: fastboot, flash, heimdall, odin, dd to a device, mkfs, wipe, partitioning, oem or flashing unlock, setenforce, reboot to bootloader, recovery, download or EDL, and `/dev/block/` are refused before Repro is called, plus Android Lab's own block list, sudo, su and deleting the home folder.

## Runner matrix

| Runner | Exists | Used by the engineering layer | Notes |
|---|---|---|---|
| Termux job (Core `MeridianWork`, Repro Lab's runner) | yes | yes, through Repro | userland, no root; dtc, clang, make, openjdk and python are Termux packages the owner installs; a missing one is INFRASTRUCTURE_ERROR |
| Repro Lab's Sandbox | yes | through Repro's own proof, not called directly | |
| Host / CI (GitHub Actions ubuntu-24.04) | yes | the tests run the same Repro code on a real bash with real tools | not a phone |
| Emulator, Cuttlefish, AVF | no | no | VIRTUAL_ANDROID and HYBRID stay disabled |
| Android device (adb, root) | no runner | no | DEVICE_TESTED only from an imported record |
| Remote build host | no | no | an AOSP or kernel build needs one; the plan says so |

## Gap and risk list (after this work)

- MISSING: Soong or Make builds (no AOSP tree), checkpolicy over a whole policy, host_init_verifier, assemble_vintf, kernel builds without a kernel tree, framework Java without android.jar, Kotlin on CI (kotlinc not installed), Gradle builds.
- PARTIAL: the static checks are parsers written for this layer, compared with the real tools on the fixtures (dtc, clang, javac, xmllint); C, C++ and Java checks are lexical, so the real compiler is needed for semantics; DTS duplicate properties are reported on the second occurrence (dtc names the first).
- PARTIAL: Core knows the modules a page registers (`mods`), not each task's state; task state stays in the page and in Repro's problems and cards.
- NOT-CONNECTED: Forge and Debugger (reasons above).
- UNVERIFIED on a phone: the pane and Repro runs in Termux on the S26 were not run in this work; the same code ran in Chrome (labtest) and in Node with a real bash.
- Risk: the Fixer needs a model slot; without one it answers unchanged and the loop stops (UNRESOLVED), it does not invent a change.

## Plan (executed)

1. Engineering layer with parsers, checks, routing, leases, diffs, tasks, ladder, loop, evidence (done).
2. Wire Android Lab: pane, Fixer op diff, `claimBuild` from the ladder, domain catalog from the helpers; the module version stays 1.11.0 (done).
3. Core registration of modules through the check-in and Roster (done).
4. Evidence schema, fixtures, tests with real tools, CI job steps, documentation (done).
