# Knowledge store

Knowledge tree, recipes, library and Aurora's memory, with FTS5 text search.

- Owner: core · product: core · kind: store
- Status: present · evidence: INFERRED (repo-search) · access: unknown · isolation: unknown
- Evidence basis: Status estimated from a keyword search of the repository; the behaviour itself was not inspected.
- Technology: Android, JSON, Java, Python

## Where it is today

- clean-meridian: apps/core/android/core/src/main/java/com/meridian/core/mind/Mind.java
- clean-meridian: system/core/knowledge-store/src/knowledge_inventory.py
- clean-meridian: knowledge/pack/card-index.json

Core holds the cards; the embedding service indexes them; the fixer reads and writes them (ADR-0013). knowledge_inventory.py counts and compares the pack, read-only.

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
