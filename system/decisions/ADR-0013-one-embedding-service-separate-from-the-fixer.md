# ADR-0013: One embedding service for retrieval, separate from the fixer

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

Several parts need semantic search over the cards (similar cards, grouping, a category guess). The fixer also uses the cards, but it reads code, runs the sandbox, compares output with what was expected, writes patches and knows which cards are proven and which are dead.

## Options

One model for everything; an embedding service merged with the fixer; one embedding service and a separate fixer.

## Decision

Core holds the cards (storage). One embedding service does all semantic work: text to vector, similar cards, grouping, a category guess (model on 8085, index on 8086). The fixer stays separate: it asks the embedding service what is similar and decides and acts itself. The embedding service never decides whether a fix passed; similar text is not a working fix.

## Consequences

- Easier: One retrieval service for every app; the fixer's logic stays testable on its own.
- Harder: The fixer depends on the embedding service being up for similarity; without it the fixer works from exact ids.

## Revisit when

If a model appears that can verify fixes itself, which similarity alone cannot.
