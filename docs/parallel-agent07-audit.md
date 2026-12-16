# Agent 07 — Parallel Android & Workbench audit

**Audit date:** 2026-12-16  
**Repository:** `kukirin-ui/Clean-Meridian`  
**Audited ref:** `main` at `5cc46d73e4b928b8972b3d9a1280089c6c50ba94` (working branch rechecked after the initial audit)  
**Working branch:** `agent-07/parallel-android-audit`  
**Status:** IMPLEMENTATION PATCHED — pure-Java gate regression passes locally; Android APK build and device validation remain pending.

## Scope and evidence

Inspected the Agent 07 assignment, repository README, master engineering record, suite map, constitution, Parallel Android manifest, Parallel Java source, relevant smali bridge, Parallel web inventory, and bridge/flow test infrastructure.

Files directly inspected:
- `README.md`
- `MASTER.md`
- `docs/SUITE-MAP.md`
- `docs/constitution.json`
- `apps/parallel/android/AndroidManifest.xml`
- `apps/parallel/build-java/com/meridian/shell/NetEvidence.java`
- `apps/parallel/android/smali/com/meridian/shell/MainActivity$Deck.smali`
- `apps/parallel/web/meridian-diag-bridge.js`
- `tests/bridgecheck.py`
- `tests/bridges.js`
- `tests/parallelflow.js`
- `tests/privtest.js`

## Confirmed architecture

- Parallel is an apktool-based Android app, not a standalone Gradle Android module.
- Its native launcher is `com.meridian.shell.MainActivity`.
- Its `MeridianPhone` JavaScript bridge is registered from smali; the `netEvidence()` bridge method delegates to `NetEvidence.poll(Context)`.
- The only Parallel-owned build-time Java file found under `apps/parallel/build-java` is `com/meridian/shell/NetEvidence.java`.
- The current Parallel web surface is extensive and split across multiple JavaScript files, including diagnostics, repair, code generation, labs, debug, trace, sandbox and project tooling.
- Repository-level bridge validation exists in `tests/bridgecheck.py`; a Parallel end-to-end browser flow exists in `tests/parallelflow.js`. These use simulated bridges and do not prove Android-device behavior.
- `tools/build-app.sh parallel` compiles `apps/parallel/build-java/**/*.java` with `javac --release 8` against `ANDROID_JAR`, then runs D8 and inserts the resulting dex into the apktool-built APK. This confirms the correct local native validation path and its required inputs.
- `tests/run.sh` executes JavaScript, Python, CJS and shell tests; it does not compile or execute `tests/java/*.java`. The only file under `tests/java` is `PortParity.java`, which exercises Core port rules and is not a NetEvidence test. Therefore there is currently no automated Java regression test wired into the standard runner for Parallel's network-evidence code.
- The manifest requests INTERNET and ACCESS_NETWORK_STATE, as required by the network evidence implementation. It also declares signature-protected family permissions and a signature-protected Core service permission.

## Findings and risks

### P07-001 — DNS probe worker can outlive its timeout

**Evidence:** `NetEvidence.Part.start()` starts a new daemon thread for DNS resolution. `measure()` waits only up to the shared deadline, then returns a timeout result if the resolver has not finished. Java's blocking `InetAddress.getAllByName()` is not reliably interruptible/cancellable by this code.

**Risk:** A resolver thread that remains blocked can outlive the measurement. Later polls can start further measurements, potentially accumulating stuck daemon threads on a device with persistently broken DNS.

**Fix applied:** Added `SingleFlightGate`, a process-wide atomic gate around the non-cancellable DNS resolver. A timed-out resolver may remain alive, but later measurements do not start another DNS thread until it exits. The TCP probe remains independent, and a busy gate is returned as a completed DNS failure rather than blocking the bridge. Thread-start failures release the gate.

**Validation:** The pure-Java gate regression test was compiled with `javac --release 8` and executed locally on Java 21; it passed. The Android-dependent `NetEvidence.java` compilation and APK assembly have not yet been run because Android SDK `android.jar`, D8, and apktool are not present in the active runtime.

### P07-002 — No Parallel-specific native Java regression test or standard Java test runner was located

The repository has broad JS bridge and Parallel flow tests, but `tests/java` contains only `PortParity.java`. `tests/run.sh` does not compile or execute Java sources. No focused test for `NetEvidence` timeout, cache freshness, concurrent polling, null context, or failure serialization was found.

**Fix applied:** Added `tests/java/NetEvidenceGateTest.java` and wired it into `tests/run.sh` when `javac` and `java` are available. It verifies concurrent callers cannot acquire more than one DNS slot and that the gate can be reacquired after release. The test compiles only the pure-Java helper, avoiding Android framework dependencies.

**Validation:** Executed the same `javac --release 8` + `java` test locally: PASS. Full `tests/run.sh` has not been run against a checkout.

### P07-003 — Context metadata files are absent at expected paths

The paths `apps/parallel/CONTEXT.md` and `apps/parallel/station.json` return 404 on the audited `main` ref. This is a metadata/ownership documentation gap relative to the Agent 07 work plan, not proof that the app itself is absent.

**Disposition:** Reconcile with the authoritative station/ownership registry before creating replacements. Do not invent local metadata or duplicate shared station ownership.

## Checks and limitations

### Executed
- GitHub repository and branch metadata inspection.
- File/directory inventory through the GitHub contents API.
- Direct source inspection of the native manifest, NetEvidence implementation, JavaScript bridge entry point, diagnostics bridge, and test harnesses.
- Local Java 8-target compilation of `SingleFlightGate.java` + `NetEvidenceGateTest.java` using Java 21, followed by test execution: **PASS NetEvidenceGateTest**.

### Not executed
- No full repository test suite, Android-dependent Java compile, Android package assembly, or device test was run. The active container has Java 21, but no repository checkout, Android SDK `android.jar`, D8, or apktool. The available GitHub connection provides repository file/branch operations, not a shell in the user's Termux environment.
- The only mounted file available in the active container is the Agent 07 prompt.
- No Android SDK/NDK or Gradle environment was established in the active container.
- Hosted CI was not triggered, in accordance with the assignment.

## Integration debt for Agent 11

1. Confirm whether Parallel's missing `CONTEXT.md` and `station.json` should be represented in a central registry instead of app-local files.
2. Review the bounded DNS worker gate and run `sh tests/run.sh` plus `sh tools/build-app.sh parallel` with the Android build dependencies before merging.
3. Keep Parallel's native network evidence as evidence only; it must not become a second network policy/authority or bypass Core's permission/arbitration model.

## Final status

**PARTIALLY IMPLEMENTED — VALIDATION PENDING.** The DNS worker accumulation risk is patched and its isolated pure-Java regression test passes. The patch is committed on the dedicated branch. Full repository tests, Android Java compilation, APK assembly, and device behavior remain unverified; do not merge until those checks pass.
