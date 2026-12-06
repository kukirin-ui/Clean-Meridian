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
- Harder: today's 8085 and 8086 keep running until 8090 replaces them.
- Done in Chat 3.0.36: 8089 and 8090 are declared in docs/ports.json (servers and organism nodes) and are ports of their own in
  Chat (Tweaks › Ports, llama.cpp, their windows), each with only its kind's settings, its own build and its own test. Core's
  search still uses 8085/8086; moving it to 8090 is the next step.

## Revisit when

A model is chosen for 8090, or the small 8082 model moves to seat 2.

## Amendment (Chat 3.0.37)

8090 is dropped: it would duplicate 8085. Search by meaning is one system:
- 8085: the embedding (Qwen3-Embedding), started by Core with the search; it makes the vectors.
- 8086: the vector search; it ranks cards by cosine, then asks 8089 to order the best 30.
- 8089: the reranker, woken by 8086 on the first search (`~/.meridian/ports/8089/start.sh`, written by Chat) and stopped after
  its idle minutes (`~/.meridian/ports/8089/idle`, 0 = never). Without it, search falls back to a stricter cosine cut.
Both 8085 and 8089 are closed ports: they run only their own pod's build (or the Termux package when that is the port's
preset) and their own settings; with no build ready they start nothing and say NOBUILD.
