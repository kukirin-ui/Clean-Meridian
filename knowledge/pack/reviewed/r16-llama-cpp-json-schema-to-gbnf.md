# R16. Force valid JSON from tiny models (`--json-schema` → GBNF)
- **Question:** How do I force valid JSON output from a tiny llama.cpp model instead of free-text tool calls?
- **Also asked as:** force valid JSON from llama.cpp tiny model; llama.cpp json schema gbnf; tool call JSON parsing fails small model
- **Answer:** Use `--json-schema` (or the server equivalent) instead of hand-written GBNF: llama.cpp compiles the schema into a GBNF grammar for you, so grammar sampling masks invalid logits and keeps every token inside the schema. Keep the schema tight (enums for actions, short string fields), and pair hard logic with a post-parse validator since GBNF is context-free and cannot enforce variable binding/scope.
- **Problem:** Small models freestyle tool-call / JSON output and break your parser.
- **Symptoms:** Missing braces, wrong keys, or free text where a schema was required.
- **Steps:**
  1. Prefer `--json-schema` (or the server equivalent) over hand-written GBNF. llama.cpp compiles the schema into a GBNF grammar for you.
  2. Keep the schema tight (enums for actions, short string fields).
  3. Benchmark with and without the grammar — constrained sampling can slow some models.
  4. GBNF is context-free: it can enforce syntax (quantifiers, parentheses, arity) but not variable binding/scope. Pair hard logic with a post-parse validator.
- **Verify:** 20 forced tool-call prompts produce parseable JSON every time; compare tok/s with grammar on vs off.
- **Why it works:** Grammar sampling masks invalid logits so every token stays inside the schema. Tiny models become reliable tool callers when the output space is small.
- **How we know:** Proven: termuxSolutions (X Presence) fixed it; used https://x.com/termuxSolutions/status/2117447336213487760 ; https://x.com/termuxSolutions/status/2117422007801528442 ; https://x.com/termuxSolutions/status/2117465885677953284
- **Open:** The card says constrained sampling can slow some models and to benchmark with/without the grammar, but gives no measured tok/s numbers, so the speed tradeoff is not quantified.
- **Sources:** llama.cpp GBNF / grammar docs; llama-server README (`--json-schema`).
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2117447336213487760 ; https://x.com/termuxSolutions/status/2117422007801528442 ; https://x.com/termuxSolutions/status/2117465885677953284
- **Branch:** 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration
