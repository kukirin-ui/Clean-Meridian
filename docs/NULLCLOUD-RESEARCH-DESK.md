# NullCloud Research Desk — implementation contract

Status: first implementation landed on `feat/nullcloud-auto-gaming-intelligence`; Android build, Playwright run, and live search/model validation are still pending.

## Product boundary

NullCloud is a standalone research and publishing workspace. It must remain useful when every LLM server is stopped. The model is optional and is only used for synthesis, explanation, and writing.

## Components

### 1. Model-free Fetcher

- Accepts a natural-language research topic instead of requiring a pasted URL.
- Uses a search-results HTML provider, extracts up to five candidate links, then fetches each page through NullCloud's existing native `NC.fetch` bridge.
- Filters unsafe/non-web URLs, removes duplicate result URLs, extracts readable page text, and keeps title, URL, fetch timestamp, original character count, and truncation state.
- Does not invoke `llmStream` during search, fetch, parsing, deduplication, or storage.
- Current implementation uses DuckDuckGo's HTML results endpoint. Search markup/provider availability must be tested on-device; provider adapters should remain replaceable.
- Stores a bounded local sandbox in app-private WebView local storage (up to five sources, 60,000 stored characters per source, and a 360,000-character serialized budget). It is not a substitute for a future file-backed sandbox.

### 2. Research Studio

- Uses only sources selected by the user.
- Supports the existing 11 action types plus Auto Read and a dedicated blog/article builder.
- Blog helper configures approximate page count (1–8), audience, writing style, focus, tables, and examples.
- Blog generation creates an outline and then writes sections sequentially. Page count is a target (about 450 words/page), not a guarantee of exact printed pagination.
- Outputs retain a numbered source list. The model is instructed not to invent citations or facts.
- Report generation requires the configured reader model; collection and storage do not.

### 3. Core Knowledge Bridge (model-free)

- Explicit user action sends selected source references to `MeridianLearn.save`, then calls `MeridianLearn.sync()`.
- Each selected source is scrubbed for personal data/secrets and split into bounded segments (5,400 characters each) so the existing MeridianLearn card size limits are respected.
- Every segment keeps the original URL, fetch timestamp, source-part position, and an explicit `UNFILLED` evidence grade. It is reference material, never a proven claim.
- When a research report exists, a separate unverified AI-synthesis card is also sent with the selected source URLs. The source segments and generated synthesis remain distinct records.
- The bridge calls the existing `MeridianLearn.sync()` path. Core remains the owner of durable shared learned-card storage; NullCloud does not create a competing database.
- The local research sandbox remains intact and retains the original fetched source text. Core receives bounded, provenance-preserving segments rather than a single 1,200-character teaser.

### 4. Power management

- `Manual only` is the default: no automatic research, background scheduling, or automatic model startup.
- `OFF` blocks new fetch, reader, model startup, model download, and research-generation operations.
- OFF cancels an active model request through the existing Core/LLM cancellation path, cancels a model download where the native bridge supports it, and stops NullCloud's standalone llama-server.
- OFF never stops Chat's shared 8080/8081/8082 servers. Family mode uses the shared model and NullCloud does not own its lifecycle.
- Research sources and reports remain stored locally.
- The current `NC.fetch` bridge has no verified abort method. If OFF is selected during a native page fetch, NullCloud stops its own orchestration and ignores subsequent stages, but the already-started native HTTP request may finish. A future native cancellation API is required for hard network abort.
- Android may retain the app process/WebView in memory after the UI is closed. OFF means no NullCloud-owned model server, active work, scheduled worker, or background polling; it cannot force Android to immediately reclaim the process memory.

## Current implementation files

- `shared/web/nullcloud-research.js` — Fetcher, local sandbox, Research Studio, Core bridge, and OFF policy (pinned by `apps/nullcloud/web/shared.lock.json`).
- `apps/nullcloud/web/index.html` — Research navigation and app-specific config/include.
- `tests/nullcloudtest.js` — fake search provider and coverage for model-free search, Core reference cards, and OFF behavior.

## Acceptance checks still required

1. Run `python3 tools/assemble.py`.
2. Run `node tests/nullcloudtest.js` and resolve all failures.
3. Build the Android APK and install it on-device.
4. Verify DuckDuckGo HTML response, source extraction, redirect handling, and fetch failures on Android.
5. Verify OFF while standalone llama-server is running; verify it does not stop Chat's shared server in Family mode.
6. Verify Core receives the reference cards and that they appear with `UNFILLED`/unverified provenance.
7. Verify the app can reopen the sandbox after process death.
8. Add a native cancellable fetch request before claiming an in-flight HTTP request is physically aborted.
