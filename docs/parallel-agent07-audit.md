# Agent 07 — Parallel Android & Workbench audit

**Audit date:** 2026-12-16  
**Repository:** `kukirin-ui/Clean-Meridian`  
**Audited ref:** `main` at `5cc46d73e4b928b8972b3d9a1280089c6c50ba94` (working branch rechecked after the initial audit)  
**Working branch:** `agent-07/parallel-android-audit`  
**Status:** BLOCKED — implementation and source audit checkpoint committed; full repository and Android validation are blocked by the unavailable local checkout/toolchain/device.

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

**Fix applied:** Added `tests/java/NetEvidenceGateTest.java` and wired it into `tests/run.sh` when `javac` and `java` are available. It verifies concurrent callers cannot acquire more than one DNS slot and that the gate can be reacquired after release. The test compiles only the pure-Java helper, avoiding Android framework dependencies. The Java check runs during the full suite or when `NetEvidenceGateTest` is explicitly selected; unrelated single-test runs are not affected.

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
- `sh -n` on the changed Java-test runner fragment: **PASS** (the complete repository runner was not available locally).

### Not executed
- No full repository test suite, Android-dependent Java compile, Android package assembly, or device test was run. The active container has Java 21, but no repository checkout, Android SDK `android.jar`, D8, or apktool. The available GitHub connection provides repository file/branch operations, not a shell in the user's Termux environment.
- The only mounted file available in the active container is the Agent 07 prompt.
- No Android SDK/NDK or Gradle environment was established in the active container.
- Hosted CI was not triggered, in accordance with the assignment.

## Integration debt for Agent 11

1. Confirm whether Parallel's missing `CONTEXT.md` and `station.json` should be represented in a central registry instead of app-local files.
2. Review the bounded DNS worker gate and run `sh tests/run.sh` plus `sh tools/build-app.sh parallel` with the Android build dependencies before merging.
3. Keep Parallel's native network evidence as evidence only; it must not become a second network policy/authority or bypass Core's permission/arbitration model.

## Android bridge and action mapping

The native shell and bridge were traced from the app entry point through the JavaScript interface and the relevant shared guards.

### WebView registration and navigation boundary

- MainActivity.onCreate creates the WebView, enables JavaScript and DOM storage, enables local asset file access, and disables content access.
- It loads only file:///android_asset/www/index.html as the initial document.
- It registers MeridianPhone (MainActivity$Deck), MeridianCoreLink, MeridianFamily, and MeridianFamilyRun. Port.attach and CoreAsync.attach register the shared port/import and asynchronous Core bridge surfaces.
- The WebViewClient delegates navigation to shared NavGuard.override(WebView, WebResourceRequest). That shared policy keeps valid app assets in the WebView, blocks other schemes, and only opens external HTTPS/mailto navigations from a main-frame user gesture. The Parallel MeridianPhone.open bridge additionally applies the shared URL/package gate and a native host allow-list before launching a browser or app.
- This is a source-level trace; no runtime navigation or bridge injection test on Android was possible here.

### Parallel-owned MeridianPhone actions

| Action group | Exposed methods | Native behavior / boundary |
|---|---|---|
| Identity and read-only device/network evidence | appId, appInstalled, version, status, probe, sysRead, batteryTemp, signalBars, networkName, netEvidence | Package/version and device readings; netEvidence delegates to the asynchronous NetEvidence.poll(Context) worker. |
| Termux connection and command lifecycle | bond, askTermuxPermission, firstConnect, termuxCheck, termuxLinked, openTermux, openInTermux, startJob, jobStatus, cancelJob, keepAwake, termuxBattery | Requires Termux installation/setup and Android's com.termux.permission.RUN_COMMAND permission for command delivery. startJob rejects NUL and commands over 100,000 characters, checks Termux setup and busy state, then delegates to the existing Termux command service; that dispatch path checks RUN_COMMAND permission before sending and surfaces the permission prompt/failure. openInTermux uses the same command validation and writes a temporary command script for an explicit handoff. |
| Termux-home file operations | entries, readFile, writeFile, makeDir, removePath, renamePath | Each path is normalized by the native home-path guard: only $HOME / descendants or the canonical Termux home are accepted; .., NUL, and newline are rejected; shell arguments are quoted. Root-home deletion and rename are refused. Text reads are bounded to 200 KB and binary files are not edited. |
| User-facing utilities and navigation | clip, copy, haptic, hideKeyboard, showKeyboard, open, openApp, openDeviceSettings | Clipboard, haptics, keyboard, and guarded external navigation/app launch. |
| Platform registry and protected credentials | loadPlatforms, savePlatforms, requestBiometricSignature | Platform data is stored in app-private api-platforms.bin, encrypted with AES-GCM and a device Keystore key; biometric signature is dispatched through the Android activity flow. |
| Mesh / media / export | meshConfig, meshReadPage, meshSpeak, meshVoiceList, startMeshListen, stopMeshListen, savePdf | Parallel-owned UI integration points for its existing mesh/media and PDF flows; no duplicate Core knowledge or model engine is introduced by this patch. |
| Legacy online request entry points | askNet, askNetStart | Native network request helpers remain in the legacy bridge surface. The current meridian-cloud.js explicitly labels FamilyCloud.ask as the replacement for native askNet and routes the request through MeridianCloud.start (Chat's CloudGate bridge); the inspected index.html and cloud module contain no direct askNet call. A full tests/bridgecheck.py --dead inventory was not executed, so askNet/askNetStart should be treated as apparently superseded, not formally proven dead. |

### Manifest and protected family entry points

- Parallel requests INTERNET, ACCESS_NETWORK_STATE, ACCESS_WIFI_STATE, RECORD_AUDIO, USE_BIOMETRIC, and com.termux.permission.RUN_COMMAND.
- FamilyRunEntry is exported but protected by the signature-level com.meridian.permission.FAMILY_RUN permission.
- FamilyPrefs is an exported provider with signature-level read/write permissions.
- com.meridian.port.Lease is exported behind the signature-level com.meridian.permission.CORE permission.
- These manifest and smali declarations were inspected, not exercised on a device.

### Architecture / ownership findings

- docs/ARCHITECTURE.md identifies Core as the owner of shared knowledge, shared fixes/results/episodes, and model routing. Parallel's Fixer/Workbench code is a caller of the shared repair route, not a second shared execution or model-routing owner.
- system/atlas/OWNERSHIP_MAP.md is generated from system/*/*/node-manifest.json. It contains no Parallel app/domain node. The expected apps/parallel/CONTEXT.md and apps/parallel/station.json are also absent from the audited ref. This is a real ownership metadata gap; do not invent app-local files or edit the generated map by hand.
- Shared NavGuard, Core/Termux bridge contracts, port services, Fixer, and work runner were inspected as dependencies only; no shared module was changed by Agent 07.

## Additional integration debt for Agent 11

4. Decide the authoritative metadata location for Parallel ownership. Current evidence: no apps/parallel/CONTEXT.md, no apps/parallel/station.json, and no Parallel app node in the generated system/atlas/OWNERSHIP_MAP.md.
5. Run tests/bridgecheck.py --dead locally and confirm whether the apparently superseded askNet / askNetStart methods have any dynamic callers; meridian-cloud.js now routes FamilyCloud.ask through MeridianCloud.start (Chat's CloudGate). Do not route model work around Core's ModelGate.
6. Keep command consent at the Parallel UI's explicit Run / open-in-Termux interaction and preserve Android Termux permission/setup checks. The native startJob guard validates command size and NUL, but does not itself render a confirmation dialog; its trust boundary therefore also depends on the packaged local WebView assets and the existing user-facing command flow.

## Archive and environment evidence

- The assignment names a .tar archive in the project called Gazda. A search of the current conversation and accessible Library surfaces did not return that archive, so it could not be inspected or compared with Git in this run.
- The GitHub-connected repository branch is available for source inspection and writes, but the active runtime has no local repository checkout. Therefore shell-based full-suite execution and Android APK assembly cannot be honestly reported as run here.

## Final status

**BLOCKED.** The DNS worker accumulation risk is patched, the isolated pure-Java regression test passes, and the Parallel bridge/ownership source audit is documented on the dedicated branch. The full repository test suite, Android-dependent Java compilation, APK assembly, and device behavior remain unverified because the active environment has no local checkout, Android SDK android.jar, D8, apktool, or attached Android device. The named Gazda archive was not available in accessible file surfaces. Do not merge until the missing validation is completed.
