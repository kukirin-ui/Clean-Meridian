# CORE STABILITY & RENDERER RECOVERY — MERIDIAN MASTER FIX

Status: isolated branch / draft. No merge into main or 300-foundation.

## Incident evidence

Core reported that Android stopped its WebView renderer while the host app remained alive. This is not synonymous with a Java Activity crash. WebView uses a renderer process that may be terminated by the system to reclaim memory or by a renderer crash. The screenshot alone cannot prove the precise cause or that Aurora triggered it.

## Confirmed source-level defect in the existing recovery path

HubNavigation.onRenderProcessGone() used a process-wide static reopened counter and only recreated the Activity while the counter was below two. Once the counter reached two, the callback still returned true but performed no recovery or fallback. Core could remain on a renderer-dead screen that looked frozen. The counter was also not scoped to a time window.

## Patch in this branch

- Replaces the lifetime counter with a rolling 120-second renderer-failure window.
- Automatically recreates Core with a fresh Activity/WebView for the first two renderer terminations in the window.
- Always detaches and destroys the dead WebView instance before recovery.
- After repeated failures, stops automatic recreation and displays a native Safe Mode screen.
- Safe Mode exposes one manual retry and a close action; retry resets the count only on explicit user action.
- Keeps navigation allowlist behavior unchanged.

## Meridian-specific stability principles

1. Core is the shell, WebView is replaceable. Renderer failure must not take the whole Core UI hostage.
2. No endless retry loops. Recovery is bounded and escalates to native Safe Mode.
3. No surprise resource automation. These are reactive protections; they do not change manual CPU/GPU/thermal controls.
4. Aurora onboarding must remain lightweight, avoid eager page/card/tree hydration, and defer tour work until the user chooses.
5. Knowledge Tree must be lazy: load visible nodes, page results, and avoid full-tree DOM materialization.
6. Expensive DOM/data work must be chunked; avoid synchronous bridge calls and long loops.
7. The WebGL scene should have a low-cost path (reduced pixel ratio, fewer effects, limited blur/bloom) and honor motion preferences.
8. Telemetry must separate host and renderer. Record termination reason, time, recovery attempt, WebView provider/version, system memory, host memory where obtainable, and page identifier. Java heap alone is not a renderer-memory measurement.
9. Diagnostics remain local and must not log card contents, prompts, API keys, tokens, or family data.
10. Preserve navigation context in a small state object; avoid large saved-instance bundles.

## Investigation checklist

- Capture timestamped logcat around the incident (Core, WebView/Chromium, ActivityManager/LMK, graphics/GPU).
- Record WebView provider/version from Core Self-test.
- Verify renderer termination callback and didCrash() result.
- Inspect Java crash report separately for stack trace.
- Profile host and renderer native/anonymous RSS and private memory footprint; Java heap is insufficient.
- Reproduce cold launch → Aurora prompt → Show me → navigate → background/foreground → reopen → repeat.
- Compare Aurora disabled and reduced-motion/low-quality scene one variable at a time.
- Audit WebGL resource disposal on menu/module transitions (textures, framebuffers, buffers, shaders/programs).
- Audit timers, RAF, listeners: pause on background/module state and ensure only one loop per scene.
- Audit Aurora startup/notice timers for duplicate intervals or tour loops.
- Audit bridge methods for blocking I/O, waits, or large synchronous return values.

## Validation gate (not run on a physical phone)

- [ ] Build Core module on this branch.
- [ ] Unit test rolling recovery-window policy.
- [ ] Simulate renderer-gone events (crash and system termination).
- [ ] Verify dead WebView is destroyed and never reused.
- [ ] First and second failures within 120 s recreate; third shows native Safe Mode.
- [ ] Verify Safe Mode Retry and Close.
- [ ] Verify retry resets count only by explicit user action.
- [ ] Device test on Galaxy S26: cold/warm launch, Aurora, Knowledge Tree, navigation, background/foreground.
- [ ] Capture before/after host and renderer memory.
- [ ] Run WebGL lifecycle/resource leak test.

## Limits

This patch fixes a confirmed recovery dead-end, not the original cause of renderer termination. It does not add a renderer-unresponsive watchdog or tune WebGL scene load yet. Those require incident logs and profiling.
