# Agent 07 — Parallel Android & Workbench audit

**Audit date:** 2026-12-16  
**Repository:** `kukirin-ui/Clean-Meridian`  
**Audited ref:** `main` at `5cc46d73e4b928b8972b3d9a1280089c6c50ba94` (working branch rechecked after the initial audit)  
**Working branch:** `agent-07/parallel-android-audit`  
**Status:** BLOCKED — source audit started; implementation and local verification not completed.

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

**Disposition:** Confirmed code-level risk; no patch applied because this environment cannot compile or run the Android Java target or its regression tests. Recommended repair is a single bounded DNS worker (or equivalent single-flight mechanism) so repeated timeouts cannot create an unbounded number of resolver threads. Preserve the current asynchronous bridge contract and timeout reporting.

### P07-002 — No Parallel-specific native Java regression test or standard Java test runner was located

The repository has broad JS bridge and Parallel flow tests, but `tests/java` contains only `PortParity.java`. `tests/run.sh` does not compile or execute Java sources. No focused test for `NetEvidence` timeout, cache freshness, concurrent polling, null context, or failure serialization was found.

**Disposition:** Add a focused test seam and an explicit Java test invocation to the local test workflow. Keep Android production dependencies out of shared code. The app's production Java compile path is `tools/build-app.sh parallel` and requires `ANDROID_JAR`, `D8`, `APKTOOL`, Java and `javac`.

### P07-003 — Context metadata files are absent at expected paths

The paths `apps/parallel/CONTEXT.md` and `apps/parallel/station.json` return 404 on the audited `main` ref. This is a metadata/ownership documentation gap relative to the Agent 07 work plan, not proof that the app itself is absent.

**Disposition:** Reconcile with the authoritative station/ownership registry before creating replacements. Do not invent local metadata or duplicate shared station ownership.

## Checks and limitations

### Executed
- GitHub repository and branch metadata inspection.
- File/directory inventory through the GitHub contents API.
- Direct source inspection of the native manifest, NetEvidence implementation, JavaScript bridge entry point, diagnostics bridge, and test harnesses.

### Not executed
- No local `git status`, `git diff`, build, Java test, JS test, Android package assembly, or device test was run. The available GitHub connection provides repository file/branch operations, not a local shell in the user's 6 GB / 30 GB build environment; the active container has no checkout and no Android toolchain. The `Gazda` archive is also not mounted in this session.
- The active container has no Clean-Meridian checkout and no supplied `Gazda` archive mounted; the only mounted file is the Agent 07 prompt.
- No Android SDK/NDK or Gradle environment was established in the active container.
- Hosted CI was not triggered, in accordance with the assignment.

## Integration debt for Agent 11

1. Confirm whether Parallel's missing `CONTEXT.md` and `station.json` should be represented in a central registry instead of app-local files.
2. Review the proposed bounded DNS worker change before merging.
3. Keep Parallel's native network evidence as evidence only; it must not become a second network policy/authority or bypass Core's permission/arbitration model.

## Final status

**BLOCKED.** A focused source audit has been committed on a dedicated branch. No application source was changed, no test is claimed as passing, and no device behavior is claimed as verified. Completion requires an executable local checkout with the Android build/test dependencies and the supplied archive for reference.
