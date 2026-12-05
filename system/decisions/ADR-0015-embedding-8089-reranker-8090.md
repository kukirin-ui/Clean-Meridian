# ADR-0015: Embedding on 8089, reranker on 8090, spare endpoints off by default

- Status: ACCEPTED, the endpoint lines SUPERSEDED by ADR-0017 (the owner, 2026-12-05)
- Date: 2026-12-05
- Supersedes: the 8084 line of ADR-0014

## Context

ADR-0014 put all embedding work on 8084. A reranker is now wanted too, and the owner keeps the low numbers for
endpoints that take any model.

## Options

Embedding and reranker on 8084 and 8085; both on new endpoints of their own.

## Decision

- 8089: embeddings, the one workflow of ADR-0013 (replaces today's 8085 embedding model and 8086 index).
  Default model Qwen3-Embedding-0.6B.
- 8090: the reranker. Default model Qwen3-Reranker-0.6B, while Meridian's own program cannot do this work.
- Both follow the same settings rules as every other model, with one build preset of their own for the pair.
- 8082 holds a model. 8083, 8084 and 8085 take any model and stay off until the owner uses them. 8083 keeps the CPU
  (Termux package) backend, so a model already in use, such as the Qwen 4B, can be loaded there for comparison
  without another build.
- Every endpoint can be turned on and off, removed and added.

## Consequences

- Easier: the semantic pair has its own build and numbers; the spare endpoints stay free.
- Harder: 8085 and 8086 keep running until 8089 replaces them; docs/ports.json is not changed yet (ADR-0001).

## Revisit when

8089 replaces 8085 and 8086, or Meridian's own program can do the reranking.
