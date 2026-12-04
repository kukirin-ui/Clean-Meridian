# Living Meridian: audit of 3.0.31 and the plan agreed with the owner (2026-12-03)

Meridian is a cloud-free personal AI organism on one phone. Core is the brain and memory, Aurora its voice, the apps its
organs, the pulse its nerves, the Caretaker its metabolism and sleep, the Fixer its immune system, the Trust Ledger its
conscience (what is really true), the adapters its growth. It learns only from proven work. The owner decides; nothing
of his is touched without his tap.

## 1. Audit of 300-foundation at d527122 (3.0.31, versionCode 154)

How it was checked: lint of every shipped JS file and inline script (ESLint), unused functions across all JS/HTML/smali/
Java, duplicate code (jscpd), pyflakes and shellcheck, a secret scan, the whole test suite (`sh tests/run.sh`), and a
manual read of Core's Health, Maintenance, Caretaker, Roster, ModelGate, WorkService, CoreLearnGate and the risky parts of
the apps. Docs compared with the code.

Works: 186 of 190 tests pass locally (3 need ANDROID_JAR, CI runs them; assistanttest only fails under load), CI green,
pins, port table and architecture manifest match the code, no script silently off, no secrets, ModelGate and its circuit
breaker are correct, 1.3 % duplicated JS.

Found (to fix):
1. Me mode: the hold list (ME_HOLD, chat.js) lets destructive commands run without a tap: `\rm`, `/system/bin/rm`,
   `command rm`, `env rm`, `busybox rm`, `python3 -c "shutil.rmtree(...)"`, `: > file`, `cp /dev/null file`,
   `rsync --delete`, `git checkout -- .`, `tar --remove-files`. The setting promises they wait. Me mode runs commands a
   model wrote.
2. Caretaker's jobs (JOB_REST, JOB_DAILY) are not persisted and nothing schedules them on boot: after a restart no upkeep
   and no automatic repair until Core is opened (LearnDaily does it right).
3. Health: repairing one catalogue error (`err:*`) sets `errSeen` for all errors, hiding unrelated, unrepaired ones.
4. Trust Ledger: the Caretaker's `sessions` task is verified as soon as the command is sent; Termux's count is never read.
5. Core's page needs WebGL2 and has no `webglcontextlost` handler: without it there is no menu, Settings, Health or Repair.
6. Aurora's notices run only in Core; the benchmark notice looks for Gaming's `#benchabort`, so it never fires.
7. Roster shows an app that has not checked in for weeks as IDLE "synchronized".
8. Caretaker "Allow once" resets allowFiles to false even if "Always allow" was tapped meanwhile.
9. CoreLearnGate's `URI.create` rejects good sources with a space, `|` or `[ ]` in the URL.
10. Page tests on Core's WebGL page time out under load (assistanttest, earlier mindtest).

Dead or duplicate: Kernel.Unify, Kernel.Detector, Kernel.Ranker (tested, never called); 10 functions never called
(chat.js takeMovedSeat, pillText, benchLine; meridian-fx.js reconcile, sizeOnce; android-lab runsFor, useProfileKey;
Parallel keepEarlierLink; phone-page speedHtml; NullCloud ctxOf); Parallel's copy of cluster-switch.js is never loaded;
port 8087 leftovers in GamePosture and ModelGate; the Deck smali is 78-96 % the same in Chat, Gaming and Parallel (left as
it is by the owner's rule).

Docs: MASTER.md and master.md are near copies that contradict the code (8083 "reserved", NullCloud on 8087, helpers
<= 1.5B); INSTALL.txt is from 2.6.58; NEXT.md's state says 3.0.18 / versionCode 150; 17 old documents sit in docs/
(2.6.45-2.6.58, claude_handoff_v1, competitors, peer-mesh notes); 31 of the owner's files carry Apache-2.0 headers while
LICENSE says all rights reserved (the owner decides).

## 2. Order of work

1. Immunity and honesty: Me mode runs by itself only an allowlist of safe commands, everything else waits for a tap;
   Caretaker persisted and scheduled on boot; Health `errSeen` per error key; the Ledger verifies only what it checked;
   Core page without WebGL2 (plain menu, Settings, Health) and recovery on context loss.
2. Pulse (nerves): one keyed port `tlm.beat`, one key per system: {at, ok, ms, note, err, errAt, off}. Expected cadence
   in docs/ports.json (one table, generated for Java and JS). Written on change or at most every few minutes. A pure,
   tested judge (like Roster.judge): OK, LATE, FAILING, OFF, NEVER. On-demand systems (ModelGate, Reasoner, Episodes,
   search) have no cadence: last result and error only, never "late". Repair only where a real action exists (Caretaker,
   deep check, search, Refresh, LearnDaily, mirror); otherwise Aurora answers from troubleshooting.md. Ledger score: repairs
   that worked, failed, unresolved over 30 days; an UNRESOLVED repair gets a later confirmation when the problem is gone.
   The name MeridianPulse is taken (knowledge growth), hence "beat".
3. Aurora's voice in every app: Core writes what she has to say, every app reads it and says it once.
4. Dreaming: at night, in the Caretaker's rest window, the day's failures are replayed through the Fixer in the sandbox,
   rules are mined (Kernel.Unify), and in the morning Aurora reports what was learned and what died, with Ledger proof.
5. Cleanup (dead code, 8087, the unused copy, docs archive, one MASTER) and the full test.

Each step is checked before the next. Git: 300-foundation only, no Co-Authored-By line, no ship.sh, nothing to main.

## 3. Rules the owner set for learning (do not break)

Rules can die:
- A mined rule is a candidate (sandbox only, no advice) until it is confirmed on a new case, not one it came from.
- Its strength decays: no confirmation on a new case in 30 days halves it; a contradiction weakens it at once; below the
  threshold it is retired (restorable 90 days, then purged). At most 200 active rules: a new one enters only by pushing out
  the weakest.
- Every birth and death is a Ledger record, and the morning report says what died.

Cold but critical tier (rare, severe failures would otherwise be evicted):
- Entry only for irreversible or costly failures (data loss, a phone that does not boot, a bad flash, lost work); Core
  proposes, the owner confirms. At most 50, outside the strength competition.
- Survives without confirmation, but once a month in the rest window it is tested in the sandbox on its source cases for
  both necessity and the job's goal (below). It dies when the test fails or what it applies to no longer exists.

Fix and Risk are two different records from the start, with two different tests:
- Fix claims a cause. It must pass: (a) necessity: remove the fix in the sandbox and the error comes back; (b) the
  negative check: it does not match cases that passed; (c) the goal: the job is still done, not only the error gone. A fix
  that skips the failing step, deletes or skips a test, swallows the error (`|| true`, `set +e`, empty `except`), or
  produces less than the job must produce fails. Fixes go into advice and the Fixer's steps.
- Risk carries only a rate, never a cause ("builds fail 4x more often below 1 GB free RAM, 31 of 40 vs 9 of 41"). No
  negative check. Spoken only with enough cases and an interval that excludes 1, always "more often when", never
  "because". Risks go only to the Detector and the morning report.

The Detector must not cry wolf:
- It alarms only on control measurements: a fixed probe (fixed prompt and token count, fixed search) in the rest window,
  same conditions (charging, idle, screen off, cool, cores 6-9), with temperature, battery, free RAM, versions and model
  hash recorded. A measurement outside the conditions is dropped.
- Only a shift that lasts 3 nights is spoken; first it checks for a known change (update, new model) and names it.
- Two weeks of silent baseline first. If it cannot measure under the same conditions, it says nothing.
- Daily measurements from real work are information only, never an alarm.

Episodes need the denominator (epidemiology, not only immunology):
- Today: the Fixer writes every case (fixed 1, not fixed 0) and the Sandbox every proven program; work that never broke
  is not an episode (only tlm.work and arm counters, folded at night), and conditions (env) are stored only with verified
  episodes.
- To do: conditions with every episode, success and failure; for every job that passes, a small daily count per job kind
  and condition (no content). Dimensions that really vary: job kind, free RAM (3 levels), temperature (3 levels),
  charging, version (this or the previous). Counted one dimension at a time with the job kind; a combination only when it
  has enough cases.

## 4. Core's one page (owner's decisions, 2026-12-03)

- Core's two pages (the pre-menu with the four portals, and the main page with its blocks) become one: the living system
  graph. Reference: the owner's Living System Graph master spec and sketch. The sketch is not the layout to copy: names,
  positions and the number of nodes come from the real systems, and nothing that exists may be left out by accident. The
  organism's table is checked against the code in CI (a system in the code that the table lacks fails the build), and a
  system that exists but never runs is shown as dormant/planned, never as active.
- Three layers, each its own system: the background (deep space and a faint depth graph), the black hole (shader, slow
  accretion disk, Aurora in its centre instead of the Core symbol), the rim (a breathing event horizon and the light the
  hole draws in; the equalizer ring moves only on real events). Top-left title text and the Core symbol between the apps
  are removed (we are in Core).
- Everything on one screen; a tap opens a view designed for that subject, in the same theme.
- A tap on an app first checks it now (installed, same release as Core, checked in, no stop since, every part of its
  page started, its systems' pulse, the link to Core) and reports the result to Core; all green opens the app at once,
  otherwise it says what is wrong with Repair where a real repair exists, and Open anyway (the owner decides).
- Aurora's three faces follow the real state: smile = all good, calm = working, serious = something needs you; her face
  is never still (best: a short seamless loop per expression, crossfaded on a state change; without loops a 2.5D living
  portrait from the stills). Her bubble follows the owner's design (glass, gold rim, lotus, the same three buttons).
- Intro video instead of the logo reveal: screen fit (cover, blurred edges from the video itself), with its music, a sound
  on/off button like a game's and Skip as soon as Core has loaded (not before 2 s), on every cold start (not when coming
  back from another app), re-encoded small; with Motion Off a still frame.

## 5. Step 2 design: the organism table and the pulse

docs/ports.json gets a third table next to "ports" and "models": "organism". tools/genports.py turns it into Core's
Organism.java and the apps' copy in meridian-bus.js, like the other two; CI fails when they are out of date.

Node: id, name, kind (app, service, store, port, model, learning, guard, ui), home (core, chat, gaming, parallel,
nullcloud, termux), runs (always, core-open, charging-idle, daily, weekly, on-demand, dormant), every (ms; 0 for
on-demand), repair (a real action id or null), manual (the troubleshooting answer when there is no action), depends (node
ids), code (the files that prove it exists). Edge: from, to, kind (declared, port), port.

Nothing left out by accident: genports --check also fails when a component in the code is covered by no node: every
Service, JobService and Receiver in the five manifests, every tlm/evr/cmd port owner, every model server and job, every
shared module in shared/web/shared.json. A node whose code is gone fails too. A system that exists but never runs is
"dormant" (Kernel.Unify, Detector, Ranker until step 4), never shown as active.

Pulse: one keyed port tlm.beat, key = node id, value {at, ok, ms, note, err, errAt, off}. Java Beat.mark(...) and
MeridianBus.beat(...) write it only when ok or the error changes, or at most every 10 minutes. Beat.judge(node, beat, now)
is a pure function with a JVM test: OK, LATE, FAILING, OFF (switched off in settings), NEVER, IDLE (on-demand, last
result only, never late), DORMANT. Health adds a finding for LATE and FAILING with the node's repair, or Aurora's answer
from the manual when there is none. The graph on Core's page is drawn from the same table and the same beats.

## Status (2026-12-04, morning)

- Step 1 done, CI green (a2f52d1).
- Step 2 done, CI green (30c8491): the organism (43 nodes, completeness check), tlm.beat / evr.beat, Beat.mark/judge/all,
  Health's pulse findings with real repairs, the repairs' score from the Trust Ledger and the later confirmation of
  UNRESOLVED. CI's unit tests caught one real bug (no repair text for the Caretaker), fixed in 72fca5f.
- Step 3 started (30c8491): Aurora answers about any part from the organism and its pulse without a model, and speaks in
  every app (said once across apps). Still to do: the remaining app nodes' beats (Chat, NullCloud's learning, Aurora).
- bustest is flaky under load on CI ("Parallel gets NullCloud's plan", 1 of 5 runs, passed on rerun and 6 of 6 here): a
  known race in the test, not a code fault; worth making the test robust.
- CI: plans and handoffs build nothing; a newer push cancels the older run (61c303d).
- Next: step 4 (dreaming: night replay, Fix/Risk, rules that die, control measurements, the denominator), then Core's
  one page (the graph, three layers, Aurora's faces, intro video).

## Status (2026-12-04, evening)
- Core's one page is built (hub-graph.js, hub-hole.js): the stable map of the owner's sketch outside (apps, privilege and
  protection, care and services, ModelGate and the four model ports, the phone's real numbers), every one of the 43
  organism parts on exactly one card; a fibre black hole in the middle with a horizon of light gaps that open on real
  events; each card tied to it by a bundle of fibres that carries light on a real beat; two fingers fly the camera into
  the world inside (learning and knowledge around the Knowledge Tree, turned with a finger), Back or a pinch brings you
  out; the background is Meridian's own committed code, a district per part, lit when it beats. Aurora's face is not on
  the page (the owner's choice); the old four-portal menu, the blocks page and the logo reveal are gone.
- The intro film replaces the logo reveal (hub-startup.js, intro/meridian-intro.mp4): fitted whole, music with a sound
  button, Skip once the page is ready and never before 2 s, every cold start.
- Aurora's window follows the owner's design (pearl glass, gold rim, lotus); the image and attach buttons of the picture
  are left out until she accepts images and files.
- Fixed on the way: bustest's "Parallel gets NullCloud's plan" flake; teachertest (its commands were not reads since the
  Me mode allowlist); the code field reads the committed tree so the pins rule holds (pinstest).
- Verified: the full local run of tests/run.sh (every test passes; pagesweep, the hours-long button sweep, not run) and
  CI green at the push. Not verified: on the phone (fibre cost and heat, pinch in the WebView, the film's music on a cold
  start).
- Still open: beats from Chat, NullCloud learning and Aurora (home "any"); step 4, dreaming; cleanup (dead code, 8087,
  Parallel's cluster-switch copy, docs archive, one MASTER).
