# R16. Force valid JSON from tiny models (`--json-schema` → GBNF)
- **Problem:** Small models freestyle tool-call / JSON output and break your parser.
- **Symptoms:** Missing braces, wrong keys, or free text where a schema was required.
- **Steps:**
  1. Prefer `--json-schema` (or the server equivalent) over hand-written GBNF. llama.cpp compiles the schema into a GBNF grammar for you.
  2. Keep the schema tight (enums for actions, short string fields).
  3. Benchmark with and without the grammar — constrained sampling can slow some models.
  4. GBNF is context-free: it can enforce syntax (quantifiers, parentheses, arity) but not variable binding/scope. Pair hard logic with a post-parse validator.
- **Why it works:** Grammar sampling masks invalid logits so every token stays inside the schema. Tiny models become reliable tool callers when the output space is small.
- **Verify:** 20 forced tool-call prompts produce parseable JSON every time; compare tok/s with grammar on vs off.
- **Sources:** llama.cpp GBNF / grammar docs; llama-server README (`--json-schema`).
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2117447336213487760 ; https://x.com/termuxSolutions/status/2117422007801528442 ; https://x.com/termuxSolutions/status/2117465885677953284
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
