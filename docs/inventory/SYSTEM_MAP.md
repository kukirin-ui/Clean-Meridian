# Meridian system map (Phase 0 inventory)

Generated 2026-12-05 16:59 by system/os/inventory-to-manifests/src/inventory.py. Read-only map of what exists; nothing was moved.
Domains (core, engine, phone) and dimensions (bridge, data, power, helper, ui) are guesses for the owner to confirm.

## Counts

- bridge names: 18
- bridge registrations: 52
- bridge methods: 489
- services: 14
- shared web files: 43
- boot pieces: 26

## 1. Bridges

### Core (guess)

**HubNative** registered in core
- core (java, apps/core/android/core/src/main/java/com/meridian/hub/HubActivity.java): 17 methods, 11 called, 6 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): coreAction, coreInfo, coreInstalled, coreStatus, pairNotify, releaseRam
  - dimensions: bridge 13, ui 3, power 1

**MeridianCoreLink** registered in chat, gaming, nullcloud, parallel
- chat (smali, apps/chat/android/smali/com/meridian/shell/c.smali): 3 methods, 3 called, 0 never called, called but not on this bridge (the page checks first, or a gap): coreRun, coreState
  - dimensions: data 1, ui 1, bridge 1
- gaming (smali, apps/gaming/android/smali/com/meridian/shell/i.smali): 3 methods, 3 called, 0 never called, called but not on this bridge (the page checks first, or a gap): coreRun, coreState
  - dimensions: data 1, ui 1, bridge 1
- nullcloud (smali, apps/nullcloud/android/smali/com/meridian/nullcloud/b.smali): 3 methods, 3 called, 0 never called, called but not on this bridge (the page checks first, or a gap): coreRun, coreState
  - dimensions: data 1, ui 1, bridge 1
- parallel (smali, apps/parallel/android/smali/com/meridian/shell/c.smali): 5 methods, 5 called, 0 never called
  - dimensions: bridge 2, helper 1, data 1, ui 1

**MeridianData** registered in chat, core, gaming, nullcloud, parallel
- chat (java, shared/java/port/com/meridian/port/Data.java): 23 methods, 11 called, 12 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): add, clear, del, lang, langAsync, lib, list, log, putIf, since, take, watch
  - dimensions: bridge 18, data 5
- core (java, apps/core/android/core/src/main/java/com/meridian/hub/HubData.java): 20 methods, 10 called, 10 never called, called but not on this bridge (the page checks first, or a gap): auralis, auralisListen, auralisResume
  - never called by name (retire candidates, check by hand: a page can call by a computed name): care, constitution, del, health, lang, list, maint, putIf, since, suspend
  - dimensions: bridge 16, data 4
- gaming (java, shared/java/port/com/meridian/port/Data.java): 23 methods, 10 called, 13 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): add, clear, del, lang, langAsync, lib, list, log, mirrorIndex, putIf, since, take, watch
  - dimensions: bridge 18, data 5
- nullcloud (java, shared/java/port/com/meridian/port/Data.java): 23 methods, 11 called, 12 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): add, clear, del, lang, langAsync, lib, list, log, putIf, since, take, watch
  - dimensions: bridge 18, data 5
- parallel (java, shared/java/port/com/meridian/port/Data.java): 23 methods, 11 called, 12 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): add, clear, del, lang, langAsync, lib, list, log, putIf, since, take, watch
  - dimensions: bridge 18, data 5

**MeridianElevate** registered in chat
- chat (smali, apps/chat/android/smali_classes2/com/meridian/shell/CoreElevate.smali): 2 methods, 2 called, 0 never called
  - dimensions: helper 1, bridge 1

**MeridianFamily** registered in chat, gaming, nullcloud, parallel
- chat (smali, apps/chat/android/smali/com/meridian/shell/FamilyPrefs$Link.smali): 2 methods, 2 called, 0 never called
  - dimensions: data 2
- gaming (smali, apps/gaming/android/smali/com/meridian/shell/FamilyPrefs$Link.smali): 2 methods, 2 called, 0 never called
  - dimensions: data 2
- nullcloud (smali, apps/nullcloud/android/smali/com/meridian/nullcloud/FamilyPrefs$Link.smali): 2 methods, 2 called, 0 never called
  - dimensions: data 2
- parallel (smali, apps/parallel/android/smali/com/meridian/shell/FamilyPrefs$Link.smali): 2 methods, 2 called, 0 never called
  - dimensions: data 2

**MeridianImport** registered in chat, gaming, nullcloud, parallel
- chat (java, shared/java/port/com/meridian/port/Port.java): 1 methods, 1 called, 0 never called
  - dimensions: bridge 1
- gaming (java, shared/java/port/com/meridian/port/Port.java): 1 methods, 1 called, 0 never called
  - dimensions: bridge 1
- nullcloud (java, shared/java/port/com/meridian/port/Port.java): 1 methods, 1 called, 0 never called
  - dimensions: bridge 1
- parallel (java, shared/java/port/com/meridian/port/Port.java): 1 methods, 1 called, 0 never called
  - dimensions: bridge 1

**MeridianStudio** registered in nullcloud
- nullcloud (java, apps/nullcloud/build-java/com/meridian/nullcloud/NcStudio.java): 8 methods, 8 called, 0 never called
  - dimensions: bridge 6, helper 1, data 1

**MeridianUpdate** registered in chat, gaming, nullcloud, parallel
- chat (java, shared/java/port/com/meridian/port/Update.java): 5 methods, 0 called, 5 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): allowInstalls, check, download, install, versions
  - dimensions: bridge 4, data 1
- gaming (java, shared/java/port/com/meridian/port/Update.java): 5 methods, 0 called, 5 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): allowInstalls, check, download, install, versions
  - dimensions: bridge 4, data 1
- nullcloud (java, shared/java/port/com/meridian/port/Update.java): 5 methods, 0 called, 5 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): allowInstalls, check, download, install, versions
  - dimensions: bridge 4, data 1
- parallel (java, shared/java/port/com/meridian/port/Update.java): 5 methods, 0 called, 5 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): allowInstalls, check, download, install, versions
  - dimensions: bridge 4, data 1

**MeridianWork** registered in chat, core, gaming, nullcloud, parallel
- chat (java, shared/java/port/com/meridian/port/Work.java): 5 methods, 3 called, 2 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): app, lease
  - dimensions: bridge 3, helper 2
- core (java, apps/core/android/core/src/main/java/com/meridian/hub/HubWork.java): 4 methods, 2 called, 2 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): app, cancel
  - dimensions: bridge 2, helper 2
- gaming (java, shared/java/port/com/meridian/port/Work.java): 5 methods, 2 called, 3 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): app, cancel, lease
  - dimensions: bridge 3, helper 2
- nullcloud (java, shared/java/port/com/meridian/port/Work.java): 5 methods, 3 called, 2 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): app, lease
  - dimensions: bridge 3, helper 2
- parallel (java, shared/java/port/com/meridian/port/Work.java): 5 methods, 4 called, 1 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): lease
  - dimensions: bridge 3, helper 2

### Engine (guess)

**MeridianAsync** registered in chat, gaming, parallel
- chat (java, shared/java/coreasync/com/meridian/shell/CoreAsync.java): 3 methods, 1 called, 2 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): live, run
  - dimensions: bridge 2, helper 1
- gaming (java, shared/java/coreasync/com/meridian/shell/CoreAsync.java): 3 methods, 1 called, 2 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): live, run
  - dimensions: bridge 2, helper 1
- parallel (java, shared/java/coreasync/com/meridian/shell/CoreAsync.java): 3 methods, 1 called, 2 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): live, run
  - dimensions: bridge 2, helper 1

**MeridianBrain** registered in chat
- chat (smali, apps/chat/android/smali_classes2/com/meridian/shell/BrainLink.smali): 3 methods, 2 called, 1 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): installed
  - dimensions: bridge 1, ui 1, data 1

**MeridianCloud** registered in chat, gaming, nullcloud, parallel
- chat (java, shared/java/port/com/meridian/port/Cloud.java): 5 methods, 2 called, 3 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): adopt, cancel, start
  - dimensions: bridge 3, helper 2
- gaming (java, shared/java/port/com/meridian/port/Cloud.java): 5 methods, 0 called, 5 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): adopt, cancel, seat, setSeat, start
  - dimensions: bridge 3, helper 2
- nullcloud (java, shared/java/port/com/meridian/port/Cloud.java): 5 methods, 0 called, 5 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): adopt, cancel, seat, setSeat, start
  - dimensions: bridge 3, helper 2
- parallel (java, shared/java/port/com/meridian/port/Cloud.java): 5 methods, 0 called, 5 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): adopt, cancel, seat, setSeat, start
  - dimensions: bridge 3, helper 2

### Phone (guess)

**MeridianFamilyRun** registered in parallel
- parallel (smali, apps/parallel/android/smali/com/meridian/shell/FamilyRun.smali): 2 methods, 2 called, 0 never called
  - dimensions: bridge 2

**MeridianGames** registered in gaming
- gaming (java, apps/gaming/build-java/com/meridian/shell/GameScan.java): 1 methods, 1 called, 0 never called
  - dimensions: bridge 1

**MeridianNet** registered in chat, gaming, nullcloud, parallel
- chat (java, shared/java/port/com/meridian/port/Net.java): 3 methods, 3 called, 0 never called
  - dimensions: bridge 3
- gaming (java, shared/java/port/com/meridian/port/Net.java): 3 methods, 3 called, 0 never called
  - dimensions: bridge 3
- nullcloud (java, shared/java/port/com/meridian/port/Net.java): 3 methods, 3 called, 0 never called
  - dimensions: bridge 3
- parallel (java, shared/java/port/com/meridian/port/Net.java): 3 methods, 3 called, 0 never called
  - dimensions: bridge 3

**MeridianPhone** registered in chat, gaming, nullcloud, parallel
- chat (smali, apps/chat/android/smali/com/meridian/shell/MainActivity$Deck.smali): 79 methods, 37 called, 42 never called, called but not on this bridge (the page checks first, or a gap): copy, coreElevationState, coreRun
  - never called by name (retire candidates, check by hand: a page can call by a computed name): agentRun, askNet, askNetStart, bond, chatComplete, hfCancel, hfDelete, hfDownload, hfDownloaded, hfInfo, hfOpen, hfSetToken, hfUse, keepAwake, loadPlatforms, localDeleteDownloaded, localDownloadCancel, localDownloadModel, localEngineStatus, localPickModel, localProbeModel, localSetConfig, localUseCore, localUseDownloaded, markLinked, meshConfig, meshSpeak, meshVoiceList, netOnline, networkName, openInTermux, probe, removePath, renamePath, requestBiometricSignature, savePdf, savePlatforms, showKeyboard, signalBars, status, termuxBattery, termuxCheck
  - dimensions: bridge 41, data 19, ui 9, helper 8, power 2
- gaming (smali, apps/gaming/android/smali/com/meridian/shell/MainActivity$Deck.smali): 59 methods, 41 called, 18 never called, called but not on this bridge (the page checks first, or a gap): copy
  - never called by name (retire candidates, check by hand: a page can call by a computed name): adbMarkPaired, adbOpenWireless, adbStatus, askTermuxPermission, bond, coreForceStop, firstConnect, killApps, killTargets, memNow, openAppInfo, openCare, openTermux, openUsageAccess, startJob, termuxCheck, termuxLinked, termuxState
  - dimensions: bridge 30, ui 12, helper 8, data 7, power 2
- nullcloud (smali, apps/nullcloud/android/smali/com/meridian/nullcloud/MainActivity$Bridge.smali): 19 methods, 11 called, 8 never called, called but not on this bridge (the page checks first, or a gap): appId, coreElevationState, coreRun, jobStatus, open, webGet
  - never called by name (retire candidates, check by hand: a page can call by a computed name): hasToken, pickPdf, request, server, setServer, setToken, termux, termuxSettings
  - dimensions: bridge 11, ui 5, data 2, power 1
- parallel (smali, apps/parallel/android/smali/com/meridian/shell/MainActivity$Deck.smali): 49 methods, 33 called, 16 never called, called but not on this bridge (the page checks first, or a gap): coreElevationState, coreRun, webGet
  - never called by name (retire candidates, check by hand: a page can call by a computed name): askNet, askNetStart, loadPlatforms, makeDir, meshConfig, meshReadPage, meshSpeak, meshVoiceList, netEvidence, removePath, renamePath, requestBiometricSignature, savePlatforms, startMeshListen, stopMeshListen, writeFile
  - dimensions: bridge 25, data 10, ui 8, helper 4, power 2

**MeridianWeb** registered in chat, gaming, nullcloud, parallel
- chat (java, shared/java/port/com/meridian/port/Web.java): 2 methods, 2 called, 0 never called
  - dimensions: bridge 1, ui 1
- gaming (java, shared/java/port/com/meridian/port/Web.java): 2 methods, 0 called, 2 never called
  - never called by name (retire candidates, check by hand: a page can call by a computed name): has, open
  - dimensions: bridge 1, ui 1
- nullcloud (java, shared/java/port/com/meridian/port/Web.java): 2 methods, 2 called, 0 never called
  - dimensions: bridge 1, ui 1
- parallel (java, shared/java/port/com/meridian/port/Web.java): 2 methods, 2 called, 0 never called
  - dimensions: bridge 1, ui 1

**NC** registered in nullcloud
- nullcloud (smali, apps/nullcloud/android/smali_classes2/com/meridian/nullcloud/NcBridge.smali): 19 methods, 17 called, 2 never called, called but not on this bridge (the page checks first, or a gap): openUrl, version
  - never called by name (retire candidates, check by hand: a page can call by a computed name): brain, getPref
  - dimensions: bridge 11, helper 3, data 3, ui 2

## 2. Method names on more than one bridge (merge candidates)

- auralis: HubNative, MeridianData
- available: MeridianData, MeridianWork
- cancel: MeridianCloud, MeridianStudio, MeridianWork
- clear: MeridianData, MeridianStudio
- clip: MeridianPhone, NC
- copy: HubNative, MeridianPhone
- coreRun: MeridianCoreLink, MeridianPhone
- download: MeridianUpdate, NC
- get: MeridianData, MeridianFamily, MeridianStudio
- haptic: HubNative, MeridianPhone
- health: MeridianData, NC
- installed: MeridianBrain, NC
- open: MeridianCoreLink, MeridianPhone, MeridianWeb
- openApp: MeridianPhone, NC
- pickPdf: MeridianPhone, NC
- probe: MeridianNet, MeridianPhone
- put: MeridianBrain, MeridianData, MeridianFamily
- run: MeridianAsync, MeridianElevate
- start: MeridianCloud, MeridianWork
- state: MeridianAsync, MeridianCoreLink, MeridianElevate, MeridianNet
- termux: MeridianPhone, NC

## 3. Services

- parallel: com.meridian.port.Lease exported=true
- chat: com.meridian.port.Lease exported=true
- nullcloud: com.meridian.nullcloud.NcRadar exported=false
- nullcloud: com.meridian.port.Lease exported=true
- gaming: com.meridian.shell.ProfileWatchService exported=false
- gaming: com.meridian.shell.GameBubbleService exported=false
- gaming: com.meridian.port.Lease exported=true
- core: com.meridian.core.elevation.ElevationService exported=true
- core: com.meridian.core.work.WorkService exported=true
- core: com.meridian.core.work.CoreVpn exported=false
- core: com.meridian.core.mind.Caretaker exported=false
- core: com.meridian.core.mind.MindService exported=true
- core: com.meridian.core.auralis.AuralisService exported=false
- core: com.meridian.hub.LearnDaily exported=false

## 4. Shared web files

- core-link.js (91 lines): chat, gaming, parallel
- core-telemetry.js (32 lines): chat, gaming, parallel, nullcloud
- mclock.js (120 lines): core
- meridian-adapters.js (102 lines): chat, nullcloud, parallel
- meridian-aurora.js (829 lines): chat, gaming, parallel, nullcloud, core
- meridian-bus.js (156 lines): not listed in shared.json (included by #include or unused)
- meridian-cards.js (298 lines): chat, parallel, nullcloud, core
- meridian-deck.js (1800 lines): chat, gaming, parallel, nullcloud, core
- meridian-doctor.js (554 lines): chat, parallel, nullcloud
- meridian-fx.js (752 lines): not listed in shared.json (included by #include or unused)
- meridian-icons.js (2 lines): chat, gaming, parallel, nullcloud, core
- meridian-jobs.js (81 lines): chat, gaming, parallel, nullcloud
- meridian-knowledge.js (643 lines): chat, parallel, nullcloud, core
- meridian-lang.js (77 lines): chat, nullcloud
- meridian-learn.js (551 lines): chat, parallel, nullcloud, core
- meridian-library.js (174 lines): chat, parallel, nullcloud
- meridian-links.js (57 lines): chat, nullcloud, parallel
- meridian-mem.js (102 lines): chat, gaming, parallel, nullcloud, core
- meridian-mind.js (232 lines): chat, parallel, nullcloud, gaming
- meridian-net.js (82 lines): core
- meridian-openai-contract.js (26 lines): chat
- meridian-peer-mesh-state.js (43 lines): not listed in shared.json (included by #include or unused)
- meridian-priv.js (112 lines): not listed in shared.json (included by #include or unused)
- meridian-pulse.js (235 lines): chat, gaming, parallel, nullcloud, core
- meridian-report.js (144 lines): core
- meridian-router.js (527 lines): chat, parallel, nullcloud
- meridian-sandbox-run.js (132 lines): chat, parallel
- meridian-schema-runtime.js (43 lines): chat, gaming, parallel, nullcloud, core
- meridian-secrets.js (98 lines): parallel, chat, nullcloud, core
- meridian-theme.js (450 lines): chat, gaming, parallel, nullcloud, core
- meridian-tools.js (70 lines): chat
- meridian-voice-studio.js (383 lines): chat, gaming, parallel, nullcloud, core
- meridian-voice.js (118 lines): chat, gaming, parallel, nullcloud, core
- meridian-watch.js (236 lines): core
- mfx-design.js (225 lines): not listed in shared.json (included by #include or unused)
- mfx-gl.js (436 lines): core
- mfx-sound.js (191 lines): chat, gaming, parallel, nullcloud, core
- motion.js (77 lines): core
- mshell.js (469 lines): not listed in shared.json (included by #include or unused)
- one-tree.js (4 lines): chat, parallel
- port.js (83 lines): not listed in shared.json (included by #include or unused)
- skill-cards.js (3 lines): chat, parallel
- skill-trees.js (2 lines): chat, parallel

## 5. Model ports and jobs

- 8080 main: Seat 1, the Master: the MoE or any model, in real RAM; Chat's answers first
- 8081 helper: Seat 2, the worker and backup (any model, with its adapters): the Fixer, code, Doctor and Labs; answers Chat when Seat 1 is down or busy
- 8082 judge: Chat's third server: format and judge; any size
- 8083 nullcloud: NullCloud's own model, last in NullCloud's order; normally empty
- job aurora (chain 8080,8081,8082,8083): Aurora's open questions
- job chat (chain 8080,8081): Chat's answers, Model Lab: Seat 1, else Seat 2 (the backup)
- job classify (seat 8081): Chat's classifier (advisory, 2.5 s)
- job fix (chain 8081,8080): the Fixer's line 1, Code on request, the Forge's build: Seat 2 (the worker, with its adapters), else Seat 1
- job format (seat 8082): Chat's formatter (only when a format is asked for)
- job helper (seat 8081): the Fixer's line 2, Recipes' undo
- job judge (seat 8082): the Fixer's line 3, the Forge's plan review, Recipes' review
- job read (chain 8080,8081,8082,8083): NullCloud: answers, summaries and card drafts from pages
- job write (chain 8080,8081,8082,8083): NullCloud: blog, book and other long writing

## 6. Boot pieces (what a BIOS can gather instead of rewriting)

- apps/chat/web/ports-page.js (215 lines)
- apps/core/android/core/src/main/java/app/meridian/core/family/FamilyLink.java (52 lines)
- apps/core/android/core/src/main/java/app/meridian/core/state/LinkMachine.java (126 lines)
- apps/core/android/core/src/main/java/app/meridian/core/state/LinkSnapshot.java (48 lines)
- apps/core/android/core/src/main/java/app/meridian/core/ui/screens/SetupScreen.kt (290 lines)
- apps/core/android/core/src/main/java/com/meridian/core/data/PortRules.java (207 lines)
- apps/core/android/core/src/main/java/com/meridian/core/data/Ports.java (53 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/Beat.java (127 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/Caretaker.java (460 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/Health.java (75 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/LearnExport.java (193 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/MaintRules.java (67 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/Maintenance.java (715 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/Recovery.java (67 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/Refresh.java (247 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/RefreshReceiver.java (29 lines)
- apps/core/android/core/src/main/java/com/meridian/core/mind/Roster.java (124 lines)
- apps/core/android/core/src/main/java/com/meridian/core/setup/MeridianSetup.kt (260 lines)
- apps/core/android/core/src/main/java/com/meridian/hub/HubRecovery.java (125 lines)
- apps/core/web/hub-health.js (101 lines)
- apps/core/web/hub-setup.js (82 lines)
- shared/web/core-link.js (91 lines)
- shared/web/meridian-links.js (57 lines)
- shared/web/meridian-report.js (144 lines)
- shared/web/meridian-watch.js (236 lines)
- shared/web/port.js (83 lines)

## Next

- Confirm or change each domain guess.
- Mark each item: keep, merge, move, rewrite, retire, investigate.
- The BIOS draft starts from section 6 and the Core bridges in section 1.
