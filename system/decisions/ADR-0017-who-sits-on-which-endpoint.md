# ADR-0017: Who sits on which endpoint

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05
- Supersedes: the endpoint lines of ADR-0015 (8089 and 8090 swap; each endpoint gets its model)

## Context

ADR-0015 put embeddings on 8089 and the reranker on 8090 and said nothing about which model sits where. The owner had
left one model out and set the roster again.

## Options

Keep ADR-0015; adopt the owner's roster.

## Decision

- 8080: the MoE system; a mini MoE for now.
- 8081: GPU backend, the owner's build without KleidiAI; Qwen3.5 2B or a newer generation.
- 8082: CPU backend, the owner's build; Qwen3.5 0.8B, or a general Qwen 0.6B (not an embedding model). Open: the owner
  would rather give that small model to seat 2 than crowd the endpoints with models.
- 8083: the basic Termux build; an empty seat.
- 8084, 8085: spare, any model, off until used (ADR-0015 stands for these).
- 8089: the reranker, with only the settings that apply to rerankers.
- 8090: embeddings, with only the embedding settings; the only embedding system, a model of about 0.8B.
- With a very large MoE on seat 1, seat 2 can be a 2B model.

## Consequences

- Easier: each endpoint has one model and one settings set; the semantic pair keeps its own build.
- Harder: today's 8085 and 8086 keep running until 8090 replaces them; docs/ports.json is not changed yet (ADR-0001).

## Revisit when

A model is chosen for 8090, or the small 8082 model moves to seat 2.
