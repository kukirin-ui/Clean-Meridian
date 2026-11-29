# Meridian Master Learning Gate — NullCloud → Core → Knowledge Tree

**Status:** Draft implementation on `nullcloud-corroborated-card-gate`. Do not merge without review and tests.

## Purpose
Protect the shared Knowledge Tree with a defense-in-depth promotion pipeline. NullCloud is the researcher and candidate builder; Core is the final authority. Agreement between sources is evidence, not proof of truth.

## Flow
1. **Capture SOURCE** — fetched material and original URLs are retained as source documents. A single source never becomes a NullCloud learned card.
2. **NullCloud pre-gate** — checks the minimum corroboration signal and builds a candidate. This is an early filter, not authoritative.
3. **Core final gate** — intercepts writes to Core-owned `learned.c` for cards tagged `from: nullcloud:learn`, across `put`, `add`, and `putif` write paths. It parses the candidate itself and derives domains from the supplied URLs; caller-supplied domain counts/context are not trusted.
4. **Decision** — malformed/underspecified candidates, cards with fewer than two distinct registrable domains, or obvious secret/PII-pattern matches are held/rejected. Accepted candidates remain source-supported and explicitly **not VERIFIED**.
5. **Trust Ledger** — Core logs the gate decision, reason, independent-domain count and reminder that corroboration is not verification.
6. **Deduplication/indexing** — accepted cards continue through existing shared learned-card storage, fingerprint merge, FTS indexing and mirror notification; existing non-NullCloud learned cards remain compatible.

## Gate contract (ICM)
NullCloud research candidate requires:
- `title`
- `intent`
- `context`
- `method`
- `sources` array containing URLs

The current Core gate validates those fields and source URL provenance. It does **not yet require the 3 Q&A pairs** as distinct structured fields, because the current candidate builder has not been upgraded to generate that format. That is the next compatible enhancement.

## Source independence
Core normalizes URLs and collapses common subdomain forms to a registrable-domain approximation. This is a conservative starter, not a full Public Suffix List implementation. It cannot detect shared ownership, syndicated/copy-pasted text, or source dependence across organizations. Treat domains as independent only at this level until stronger provenance checks are added.

## Recommended next Meridian-aligned safeguards
- **Q&A completeness:** card shape should add exactly three question/answer pairs generated from the research, plus a clear `How it works` explanation and practical `Method`. Validate all six Q&A fields are non-empty before promotion.
- **Evidence-aware status:** retain source URLs, fetched timestamp, claim/source mapping, and a content fingerprint; never convert SOURCE corroboration to VERIFIED automatically.
- **Cross-source claim matching:** require evidence that each source supports the same claim, not merely that all URLs appeared in one scrape.
- **Domain trust/ownership:** public-suffix-aware domain normalization, known publisher ownership groups, syndication/copy detection.
- **Regression fixtures:** single URL, same-domain subdomains, duplicate URL, two distinct registrable domains, malformed URL, secret/PII patterns, missing ICM fields, duplicate candidate, legacy card, and each write path (`put`, `add`, `putif`).
- **Fail closed for research cards:** if Core is unavailable or validation fails, keep the source/candidate at the app side; do not silently save.
- **Reviewability:** gate refusal reason is surfaced to the app and logged. Preserve candidate for retry, not deletion.

## Scope / test status
Changes on the draft PR branch only; no merge. Android build, JVM tests, integration tests and device validation are not run yet. The registrable-domain logic is intentionally lightweight and needs tests/upgrade before claiming production-grade independence.
