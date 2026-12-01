# CI flakes in mindtest and bustest (3.0.15)

Run 46526776303 (ebaccaf3) failed twice in the lab job at mindtest: "Chat's page never
defined ChatMind | the page's main thread did not answer in 10 s". bustest failed the
same way now and then. Both were the test harness meeting a starved CI runner, not a
bug in Chat or the bus.

## mindtest: WebGL drawn on the CPU

- Chat's living background (shared/web/mfx-gl.js) is WebGL2 at up to 120 frames a
  second with bloom. A GitHub runner has no GPU, so Chrome's GPU process draws it with
  SwiftShader on the CPU (`gl=ANGLE ... SwiftShader driver`, `cores=2`).
- Under CPU starvation the GPU process (about 60 % of a core) falls behind. The
  renderer's main thread then sleeps on a futex waiting for it, so `load`, `ChatMind`
  and every `page.evaluate` stop answering. The renderer itself was idle: not an
  observer loop or a script error.
- Local proof with 8 busy loops: old test 3 of 3 stuck (110 s timeout); old test with
  WebGL off 2 of 2 pass in 3 s; old test with reduced motion 2 of 2 pass in 3-4 s.
  Frame rate in the old variant 18 a second against 58 with WebGL off.

Fix (tests/mindtest.js): open Chat with `reducedMotion: "reduce"` like porttest (the
scene is drawn once, still, as on a phone with "Remove animations"), navigate with
`waitUntil: "commit"` and wait for `window.MeridianBoot` (new in Chat, records boot
state, scripts and errors) and `ChatMind` with `waitForFunction(..., { polling: 100 })`.
No assertion changed. Each run logs the GL renderer, cores, frame rate and time to
ChatMind.

## bustest: storage between renderers

The fake Core used localStorage between separate tabs, i.e. separate renderers, where
propagation is asynchronous and lagged for seconds under load (7 of 8 local runs
failed under load). Apps now open from Chat with `window.open` (one browsing context
group, one renderer, synchronous storage), keys are run-scoped, Core writes reach the
pages directly and are logged through `exposeBinding` as evidence, and fixed sleeps
became bounded readiness checks. 24 assertions kept, 1 added (the apps share one
browsing context group).

## Evidence on failure

tests/pwdiag.js saves a Playwright trace, a Chrome trace, console, page errors,
requests, the JS stack and screenshots in `test-artifacts/<test>/`; the build workflow
uploads them as `test-artifacts` when a page test fails. Every page test runs under a
hard 300 s timeout with load, leftover test browsers and /dev/shm logged.

## Measurements (temporary flake-matrix workflow, run 46538260435, 20 runs each; the workflow was removed afterwards)

| Variant | Setup | Passed | Time to ChatMind median / max |
|---|---|---|---|
| A | as before (full motion, WebGL) | not finished: still running after more than 20 minutes when the run was cancelled (the other variants took about 3) | |
| B | reduced motion (chosen) | 20 of 20 | 669 / 1237 ms |
| C | reduced motion, `?nogl` | 20 of 20 | 625 / 688 ms |
| D | `--disable-gpu --disable-software-rasterizer` | 20 of 20 | 670 / 755 ms |
| bustest | new design | 20 of 20 | |

A deliberate failure produced the evidence artifact (artifact 15434068837).
B was chosen: it keeps WebGL in the page (C skips it) and keeps Chrome's defaults
(D changes the browser), and it matches porttest.

The full build run on the same commit (46538260199) was green, with mindtest and bustest each passing 5 more times in its flake check.
