# Reranker 8089

Reads a question and each candidate together and orders the candidates; the embedding service on 8090 sends it its shortlist.

- Owner: engine · product: none · kind: endpoint
- Status: planned · evidence: PROPOSED (owner-report) · access: unknown · isolation: unknown
- Evidence basis: The owner's plan (ADR-0017): a reranker on 8089 with only the settings that apply to rerankers; Qwen3-Reranker-0.6B by default.
- Technology: llama.cpp

## Where it is today

- nothing yet

## Inputs

A question and up to a few dozen candidate passages, from the embedding service on 8090.

## Process

llama-server with --reranking --pooling rank and Qwen3-Reranker-0.6B (default; 4B and 8B exist). Only the settings
that apply to rerankers (ADR-0017): its own build preset (shared with 8090), the owner's basics, one verified configuration.
Some GGUF conversions score every document near 0: a known relevant and a known irrelevant pair are checked first.

## Outputs

The candidates in order, each with a score from 0 to 1.
