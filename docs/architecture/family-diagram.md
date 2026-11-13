# Meridian family diagram (2.5.1, team/integration @ 7bc5b4e)

Read from the manifests on 2026-11-09. Paths: Core `apps/core/android/core/src/main/AndroidManifest.xml` (C), Chat `apps/chat/apktool-decoded/AndroidManifest.xml` (CH), Gaming `apps/gaming/...` (G), Parallel `apps/parallel/...` (P), NullCloud `apps/nullcloud/...` (N). Bridges: see `knowledge/12-bridges/references/bridge-contract.md`.

```mermaid
flowchart LR
  subgraph CORE["Core com.meridian.core (hub, 3D menu)"]
    ES["ElevationService (AIDL IElevationService)\nexported, perm ELEVATION  C:83"]
    WS["WorkService fgs specialUse\nexported, perm CORE  C:102"]
    FD["provider com.meridian.core.data (MeridianData)\nperm FAMILY_PREFS  C:113"]
    FP["provider com.meridian.core.familyprefs\nperm FAMILY_PREFS  C:93"]
  end
  subgraph CHAT["Chat com.meridian.chat"]
    BR["provider com.meridian.chat.brain\nperm FAMILY_RUN  CH:43"]
    CFP["provider com.meridian.chat.familyprefs  CH:44"]
  end
  subgraph GAM["Gaming com.meridian.shell.gaming"]
    GFP["provider ...gaming.familyprefs  G:63"]
    PWS["ProfileWatchService fgs specialUse  G:59"]
  end
  subgraph PAR["Parallel com.meridian.parallel"]
    FRE["activity-alias FamilyRunEntry\nperm FAMILY_RUN  P:39"]
    PFP["provider ...parallel.familyprefs  P:46"]
  end
  subgraph NUL["NullCloud com.meridian.nullcloud"]
    ASK["provider com.meridian.nullcloud.ask\nperm FAMILY_RUN  N:39"]
    NFP["provider ...nullcloud.familyprefs  N:38"]
  end
  TX["Termux (com.termux RUN_COMMAND)"]
  L80["127.0.0.1:8080 llama-server"]
  L81["127.0.0.1:8081 NullCloud engine"]

  CHAT -- MeridianData/Import/Work bridges --> FD
  GAM --> FD
  PAR --> FD
  NUL --> FD
  CHAT -- CORE --> WS
  GAM -- CORE --> WS
  PAR -- CORE --> WS
  NUL -- CORE --> WS
  CHAT -- ELEVATION, MeridianElevate --> ES
  GAM -- ELEVATION --> ES
  PAR -- uses ELEVATION --> ES
  CHAT -- FAMILY_RUN --> FRE
  CHAT -- FAMILY_RUN --> ASK
  NUL -- FAMILY_RUN --> BR
  WS --> TX
  CHAT --> TX
  GAM --> TX
  PAR --> TX
  CHAT --> L80
  CORE -- hub health --> L80
  CORE -- hub health --> L81
```

Callers verified in code (2026-11-10):
- ElevationService bind (`com.meridian.core.elevation.BIND`): Chat `smali_classes2/com/meridian/shell/CoreElevate.smali:56`, Gaming `smali/com/meridian/shell/g.smali:83`, Parallel `smali/com/meridian/shell/CoreBridge.smali:83`, shared `shared-java/coreasync/com/meridian/shell/CoreAsync.java:53` (Chat, Gaming, Parallel), Core `hub/HubActivity.java:77`.
- `content://com.meridian.nullcloud.ask`: Chat `smali/com/meridian/shell/agent/FamilyTools.smali:18`.
- `content://com.meridian.chat.brain/state`: NullCloud `smali_classes2/com/meridian/nullcloud/NcFamily.smali:34`.
- Core `HubActivity.java:145-146` only checks that chat.brain and nullcloud.ask exist (resolveContentProvider), no query, so it needs no FAMILY_RUN.
- Parallel FamilyRunEntry: no caller found in the smali or shared-java of the other apps (scoped search). The edge in the diagram is permission-implied only.

## Permission matrix (all signature level, no sharedUserId; same family key assumed)

| permission | defined by | used by |
|---|---|---|
| FAMILY_PREFS | C:17, CH:8, G:14, P:8, N:4 | all five |
| CORE | C:23, CH:10, G:51, P:32, N:21 | all five |
| ELEVATION | C:28, G:16 | C:31, CH:14, G:17, P:12 (CH and P do not define it) |
| FAMILY_RUN | CH:12, P:10, N:6 | CH, P, N (Core and Gaming neither define nor use it) |

## Architecture findings (for the fix order)

1. MANIFEST GAP (runtime effect not yet seen on device; device item: install Chat before Core, then `dumpsys package com.meridian.chat | grep ELEVATION`). ELEVATION is defined only by Core and Gaming, but Chat and Parallel bind ElevationService (callers above). Expected effect (Android docs on custom permissions; not yet seen on device): if Chat or Parallel is installed while neither Core nor Gaming is installed, the permission does not exist at install time, so it may stay ungranted until that app is reinstalled. The device item above confirms or refutes this. Fix proposal: Chat and Parallel define it too (same name, signature level). Owner: Smali; Platform & Security reviews.
2. Core and Gaming do not have FAMILY_RUN. Today that is not a bug: Core only checks that the providers exist, and Gaming has no caller of chat.brain, nullcloud.ask or FamilyRunEntry. It only matters once Gaming becomes a command source, so it belongs in the command layer plan (needs Alen), not in a fix now.
3. Loopback ports: 8080 llama-server (Chat `www/chat.js:465`, Parallel/NullCloud `meridian-doctor.js:94`), 8081 NullCloud engine (Core `HubActivity.java:149`, NSC comment `network_security_config.xml:4`). NSC allows cleartext to 127.0.0.1/localhost only (R-001).
4. Five familyprefs providers (one per app) plus Core's. Data & Migration owns which one is canonical; Architect rule: MeridianData (`com.meridian.core.data`) is the only shared data store, per-app familyprefs hold only that app's prefs.
