# Core audit, 3.0.1.4 (Stage 1 of the Core master)

Scope: Meridian Core's helpers, maintenance, Aurora, knowledge, gates, trust, evidence and learning, as they are in
`300-foundation` at b3b6a465 and after the Stage 1 commits. Retro Lab is out of scope (it does not exist yet; Stage 2).
Evidence labels: IMPLEMENTED (code, a caller, and a test that runs in CI), PARTIAL, UI-ONLY, DOCUMENTED-ONLY,
NOT-CONNECTED (code exists, nothing calls it or nothing ships it), MISSING, UNVERIFIED (code and caller, no test).
Nothing here was run on a phone: every result is from the JVM tests, node tests on the shipped files and CI.

## 1. Ownership and connection matrix

| Part | Owner (one) | Where | Who calls it | Status before | Status after |
|---|---|---|---|---|---|
| Knowledge store (doc, FTS5, kv) | Core | mind/Mind.java (one SQLite DB) | every app via FamilyDataProvider `mind.*` | IMPLEMENTED | IMPLEMENTED |
| Trust Ledger | Core | Mind.ledger, `ledger` table | Mind, Library, Maintenance, CoreLearnGate | IMPLEMENTED | IMPLEMENTED, now also recovery and roster events |
| Trust ladder UNVERIFIED<INFERRED<SOURCE<OBSERVED<VERIFIED | Core | Kernel.Trust, Mind.put caps app writes at SOURCE | Mind.put / query / mirror | PARTIAL (learned cards bypassed it, see R1) | IMPLEMENTED |
| Learned cards (`learned.c`) | Core stores, apps author | Library.gateLearn, meridian-learn.js | chat, parallel, nullcloud, core (Aurora) | PARTIAL (no secret gate, retry loop) | IMPLEMENTED |
| Core Learn Gate (2 domains for NullCloud) | Core | CoreLearnGate.java | Library.gateLearn | UNVERIFIED (no test) | IMPLEMENTED (CoreLearnGateTest) |
| Secret gate | Core (Java) + each app (JS) | Secrets.java, meridian-secrets.js (same 16 rules) | gateLearn, MeridianLearn.save/sync | MISSING on the learn path | IMPLEMENTED, parity tested |
| Fix library | Core | data/LibStore, LibCards | lib.put from chat/parallel/nullcloud | IMPLEMENTED | IMPLEMENTED (trust policy, see R6) |
| Per-app helpers (Reasoner, Concierge, Technician, Tuner, Librarian, Translator) | each app, switched by Core | Suite.java, prm.suite | apps read prm.suite | IMPLEMENTED | IMPLEMENTED, and each app now reports the switch it applies |
| "Basic Maintainer" registry | Core | did not exist | none | MISSING | IMPLEMENTED as Roster (Core judge) + check-in (meridian-mind.js) |
| tlm.app.{app} check-in | each app writes, Core reads | mshell.js only | nothing (mshell.js ships to no app) | NOT-CONNECTED | IMPLEMENTED via meridian-mind.js |
| Maintenance (findings, repairs) | Core | Maintenance.java, MaintRules | hub UI, auto() | PARTIAL (repairs said "repaired" without a recheck) | IMPLEMENTED with recovery outcomes |
| Caretaker (rest-window upkeep) | Core | Caretaker.java (JobService) | JobScheduler | IMPLEMENTED (device behaviour UNVERIFIED here) | unchanged |
| Health / Survival Mode | Core | Health.java, tlm.health | Mind writes, apps read | IMPLEMENTED | unchanged |
| Renderer recovery | Core hub | HubNavigation | WebView onRenderProcessGone | IMPLEMENTED, policy untested, no ledger | IMPLEMENTED (Recovery.Window tested, ledgered) |
| Aurora (assistant in Core) | Core page | meridian-aurora.js | Core hub | IMPLEMENTED | "remember that" now masked by the shared save |
| Port bus and topology | Core (docs/ports.json generated) | genports.py, Ports.java, meridian-bus.js | all apps | IMPLEMENTED | plus topology fingerprint |
| Episodes, Constitution, Reasoner, Mirror | Core | mind/*.java | Mind | IMPLEMENTED | Mirror trust label fixed (R1) |
| Android Lab | shared module | shared/web/modules/android-lab | Parallel | IMPLEMENTED (out of scope) | unchanged |
| Retro Lab | none | none | none | MISSING | Stage 2: it is Android Lab (no module of that name); see android-lab-engineering-3.0.1.4.md |

No second store, trust system, maintenance engine or learner was added: the roster lives in Maintenance and publishes
through the existing port bus; recovery outcomes go to the existing Trust Ledger; the secret rules are the same list
as the existing meridian-secrets.js.

## 2. System flow

    app page (chat/parallel/gaming/nullcloud)
      meridian-mind.js  --pub tlm.app.<app> {at, topo, active, helper}-->  FamilyDataProvider.port()
                                                                              PortRules (owner + schema)
                                                                              Maintenance.roster()  (ROSTER_LOCK)
                                                                                PackageManager versions, crash log, prm.suite
                                                                                Roster.judge() per app
                                                                                ledger "roster.status" on change
                                                                                pub tlm.roster (only when changed)
      meridian-mind.js  <--get tlm.roster-- (MeridianMind.roster())
      meridian-learn.js --save: MeridianSecrets mask--> localStorage --sync putIf learned.c--> Library.gateLearn
                                                                              Secrets.scanValues (held, ledgered)
                                                                              CoreLearnGate (nullcloud: 2 domains)
                                                                              kv learned.c in the Mind DB
      Mind.query / mirror: learned card trust = CardRules.learnedTrust(tier)  (SOURCE at most)
    Core hub
      Maintenance.look() -> findings (incl. "roster:<app>" for STALE) -> repair(id) -> Recovery.of(...) -> outcome + ledger
      HubNavigation renderer gone -> Recovery.Window(120 s, 2) -> RECREATE | SAFE_MODE -> ledger recovery.renderer

## 3. Dependency and failure propagation

| Fails | Effect before | Effect now |
|---|---|---|
| Core not installed | apps silently had no check-in path | check-in answers DISCONNECTED; roster() is null; app keeps working |
| Core refuses a learned card | card stayed dirty, re-sent every sync, one ledger row each time | card kept with `held` reason, not re-sent until it changes |
| meridian-secrets.js missing from a page | learned text saved raw | save returns null (fail closed), sync skips |
| check-in refused (schema/owner) | n/a | logged in the page console, reported as refused |
| roster publish refused | n/a | Log.w, verdicts still ledgered |
| Maintenance repair throws | swallowed in places | INFRASTRUCTURE_ERROR, ledgered, Log.w |
| auto() repair loop error | swallowed | logged |
| renderer dies 3 times in 120 s | Safe Mode, nothing recorded | same policy, each step ledgered (UNRESOLVED / BLOCKED) |
| app updated, not opened since | looked "connected" (ever checked in) | REGISTERED until it checks in again |
| app on an older shared copy (other ports) | invisible | STALE (topo differs), finding "roster:<app>" |

## 4. Lifecycle (one app as seen by Core)

MISSING (not installed) -> REGISTERED (installed, no check-in since its last update) -> STALE (versionCode differs from
Core, topology fingerprint differs or missing, or the helper switch it applies differs from prm.suite) -> DEGRADED (a
crash after its last check-in) -> ACTIVE (in front, check-in under 2 minutes old) -> IDLE (in the back or older).
SYNCHRONIZED is `synced: true`: not STALE and not missing/registered. DISCONNECTED is the app's own view (no Core).
Recovery outcomes: PASS, FAIL, UNRESOLVED (action started, no recheck yet), CANCELLED, BLOCKED (needs approval or
over the daily auto limit), INFRASTRUCTURE_ERROR. A repair is PASS only when the finding is gone on recheck.
Comparable open-source patterns: Kubernetes node heartbeats (a Lease whose renewTime the control plane reads to judge
availability, kubernetes.io/docs/concepts/architecture/leases) for the check-in plus Core-side judgement, and Erlang/OTP
supervisor restart intensity (at most `intensity` restarts in `period` seconds, then escalate,
erlang.org/doc/system/sup_princ.html) for Recovery.Window. Only the ideas were used, no code.

## 5. Knowledge flow

Owner or model -> MeridianLearn.save (mask every text field, count masked, fail closed) -> local card -> sync (mask again
for older cards) -> Library.gateLearn (Secrets.scanValues, then CoreLearnGate for nullcloud) -> learned.c in the Mind DB
-> Mind.query and the mirror show it as SOURCE ("checked by its app") or UNVERIFIED. Only Core's own evidence
(proof.verify, observed outcomes) gives OBSERVED or VERIFIED. PROVEN is never turned into VERIFIED automatically.

## 6. Gate map

| Gate | Where | Decides | Test |
|---|---|---|---|
| Port owner + schema | PortRules.validate, meridian-bus check | who may write a port, shape | porttest, portparity, coreinfratest |
| Trust cap on put | Mind.put | apps write SOURCE at most | no host test (Mind needs Android SQLite): UNVERIFIED |
| Learned trust | CardRules.learnedTrust | app "verified" -> SOURCE | CardRulesTest |
| Secret gate (Core) | Library.gateLearn + Secrets | refuse cards holding secrets | SecretsTest |
| Secret mask (app) | MeridianLearn.save/sync | mask before keep and push | coreinfratest, learnsync |
| Core Learn Gate | CoreLearnGate | nullcloud: 2 registrable domains, sensitive words | CoreLearnGateTest |
| Health write gate | Kernel.Health.writeAllowed | Survival Mode limits writes | KernelTest, healthtest |
| Repair approval | Maintenance.repair | byCore outside autoAllowed -> BLOCKED; 3 auto per day | RecoveryTest (outcome rules) |
| Renderer recovery | Recovery.Window | 2 recreates in 120 s, then Safe Mode | RecoveryTest |
| Helper switch | prm.suite | helper off: skip and say so | helperstest |

## 7. Risk-ranked gaps

| # | Risk | Finding | Label before | Done |
|---|---|---|---|---|
| R1 | high | Learned card with app-written tier "verified" answered as VERIFIED in Mind.query and in the mirror index | trust bypass | fixed: SOURCE (CardRules.learnedTrust), both places |
| R2 | high | Learned cards saved and synced without secret masking (Aurora "remember that ..." included) | MISSING | fixed in JS (mask, fail closed) and Java (refuse, ledger kinds only) |
| R3 | high | No registry of which app is connected, on which version and topology; tlm.app.* never written | MISSING / NOT-CONNECTED | Roster + check-in + tlm.roster |
| R4 | medium | Core refusal made learn sync retry forever | defect | held, not retried until changed |
| R5 | medium | Repairs reported success without a recheck; exceptions swallowed | PARTIAL | Recovery outcomes, ledger, logging |
| R6 | medium | Fix library: lib.put with tier "verified" and source "user" or "diagnose" is shown VERIFIED; both fields are written by the app | PARTIAL | not changed (deliberate, tested policy; needs the owner's decision) |
| R7 | medium | Most node tests ran only on a developer box | PARTIAL | now in CI (lab job) |
| R8 | low | mshell.js ships to no app and hardcodes v "2.5.0" | NOT-CONNECTED | left as is, documented; check-in moved to meridian-mind.js |
| R9 | low | agenttest fails at the Aurora dialog covering a button (same on b3b6a465) | pre-existing | not in CI, not changed |
| R10 | low | Nothing here verified on a phone (S26 Exynos) | UNVERIFIED | needs a device run |
