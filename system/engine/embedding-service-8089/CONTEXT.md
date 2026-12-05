# Embedding service 8089

One service for all semantic work: text to vector, similar cards, grouping and a category guess; the fixer asks it, never the other way round.

- Owner: engine · product: none · kind: endpoint
- Status: planned · evidence: PROPOSED (owner-report) · access: unknown · isolation: unknown
- Evidence basis: The owner's plan (ADR-0013, ADR-0015): one embedding workflow on 8089 that replaces 8085 and 8086; Qwen3-Embedding-0.6B by default.
- Technology: llama.cpp

## Where it is today

- nothing yet

## Inputs

Text: a user's question, a knowledge card, a document cut into passages, an error description, a part's name.

## Process

One semantic service with separate inner parts, each testable and replaceable (the owner's Semantic Engine note,
2026-12-05). Planned interface, not implemented:

- embed(text) -> vector: one agreed model and configuration (today Qwen3-Embedding-0.6B-Q8_0 on 8085).
- upsert(id, vector, metadata) and search(vector, filters, topK) -> candidates: the vector index (today 8086).
- similarity(a, b) -> score; cluster(items) -> groups; classify(text, category prototypes) -> candidates.
- rerank(query, candidates): passed to the reranker on 8090 (Qwen3-Reranker-0.6B by default, ADR-0015); an
  embedding model alone is not a reranker. The benchmark measures retrieval with and without it.
- retrieve(query, filters, topK) -> context: text and vector search merged, for a generating model.

Rules: the index is not a model; a classification never changes a card without its own rule and the owner's approval;
the fixer asks this service what is similar and decides itself (ADR-0013).

## Outputs

Vectors, ranked candidates with scores, groups, category suggestions with a confidence, retrieved context.

## Before choosing a model

Benchmark on real Meridian cards: queries per card with their relevant cards marked, Recall@K, Precision@K and MRR,
load time, RAM after load, time per text, batch throughput, embedding dimension, battery and heat; in Croatian,
English and mixed, with short queries, long cards, same words with different meaning. Candidates: 0.6B (start), 4B
(compare), 8B (only if a benchmark justifies it on the phone).
