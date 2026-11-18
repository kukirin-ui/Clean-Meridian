# Competitor Study & Architectural Decisions (Meridian 2.6.34)

This document summarizes how established automated program repair (APR) and agentic coding systems work, what ideas Meridian 2.6.34 adopts for its deterministic on-device loop, and what was intentionally skipped to preserve zero-model capability, low RAM footprint, and strict per-case time budgets.

---

## 1. Getafix (Meta)
- **What it does:** Mines recurring bug-fix patterns from historical human commits by computing anti-unifications (abstracting concrete identifiers and literals into structural templates) over AST diffs, then ranks candidate patches by past fix frequency.
- **What Meridian took:**
  - **AST/structural anti-unification** for deterministic fix-pattern mining from proven Core cards.
  - **Identifier and literal abstraction** (`<VAR>`, `<STR>`, `<NUM>`, `<PATH>`) so structurally identical fixes match regardless of local variable names.
  - **Hierarchical/frequency-informed template ranking** paired with Beta-Bernoulli confidence scoring.
- **What Meridian skipped and why:**
  - Full-repository offline batch mining over thousands of historical git commits. Meridian runs incrementally on-device using only verified Core cards to stay fast and lightweight.

## 2. SapFix (Meta)
- **What it does:** Combines template-based fixes (powered by Getafix patterns), mutation-based fixes, and LLM/search-based generation in an end-to-end automated repair pipeline, validating every candidate in CI before proposing a patch.
- **What Meridian took:**
  - **Template-first triage:** Trying fast, deterministic mined templates before escalating to heavier search or LLM seats.
  - **Mandatory Sandbox verification** before accepting any candidate patch or promoting a mined rule to Core.
- **What Meridian skipped and why:**
  - Heavy cloud CI farms, parallel speculative build runners, and automated pull-request bots—Meridian runs locally in a single serial execution queue on consumer hardware.

## 3. Phoenix (Amazon)
- **What it does:** Automated repair system for static analysis and runtime issues that pairs pattern-driven repair rules with contextual code localization and automated test/build validation.
- **What Meridian took:**
  - **Context-scoped patch application:** Extracting the faulty line plus surrounding structural context to constrain where a template applies.
  - **Strict regression gating:** Ensuring a proposed fix resolves the target failure without breaking existing passing checks.
- **What Meridian skipped and why:**
  - Enterprise telemetry pipelines and server-side rule orchestration, which violate Meridian's offline, self-contained design.

## 4. GenProg
- **What it does:** Uses genetic programming (crossover and mutation on ASTs) guided by a weighted test suite (Ochiai/Tarantula spectrum-based fault localization) to evolve patches until all tests pass.
- **What Meridian took:**
  - **Spectrum-Based Fault Localization (SBFL):** Using Ochiai suspiciousness scoring across passing and failing tests to pinpoint the most likely faulty lines before attempting fixes.
  - **Graceful single-test fallback:** Falling back cleanly to stack-trace/error-line targeting when only one failing test exists.
- **What Meridian skipped and why:**
  - Multi-generation evolutionary populations and random AST crossover—evaluating hundreds of mutated variants exceeds mobile CPU and per-case time budgets.

## 5. Prophet
- **What it does:** Generates a space of candidate patches from parameterized repair schemas and uses a learned log-linear probabilistic model over code features to rank the most plausible fixes first.
- **What Meridian took:**
  - **Feature-based candidate re-ranking:** Scoring and ordering candidate templates and retrieved Core cards using structural and contextual similarity features (TF-IDF + BM25 + normalized tokens) so the highest-probability fix runs first within the time budget.
- **What Meridian skipped and why:**
  - Offline supervised training on large external C/C++ benchmark corpora; Meridian adapts online from local Core outcomes via Beta-Bernoulli updates.

## 6. AlphaCode (Best-of-N Sampling)
- **What it does:** Generates a massive pool of candidate programs (thousands to millions) from an LLM, filters them using execution against public tests, and clusters remaining candidates by behavioral output to pick the most consistent solution.
- **What Meridian took:**
  - **Execution-filtered candidate selection & behavioral clustering:** Validating candidates in the Sandbox and grouping similar proven fixes into clusters for pattern mining.
- **What Meridian skipped and why:**
  - Large-scale Best-of-N sampling. Generating dozens or hundreds of LLM completions is impossible on-device due to thermal limits, RAM constraints, and strict per-case time budgets.

## 7. SWE-agent
- **What it does:** Wraps an LLM in a custom Agent-Computer Interface (ACI) with specialized file viewer, search, and linter-guarded edit commands so the model can iteratively navigate repositories, inspect errors, and test patches.
- **What Meridian took:**
  - **Structured, constrained edit & diagnostic loop:** Feeding concise error context, faulty lines, and the top-3 similar proven fixes from Core to seats 1–3, plus passing prior seat attempts forward when escalating.
  - **Grammar-constrained decoding** to guarantee valid, parseable edits without wasted tokens.
- **What Meridian skipped and why:**
  - Unbounded multi-turn autonomous shell exploration—Meridian enforces a strict seat ladder (`1 -> 2 -> 3`), early stop, and a hard per-case time budget, while remaining 100% functional even when zero LLM seats are configured.
