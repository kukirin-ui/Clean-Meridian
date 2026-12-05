# ADR-0003: Domain ownership: Core, Engine, Phone; an APK is not a domain

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

The five APKs are products; the code inside them belongs to responsibilities that cut across them.

## Options

Own by APK; own by domain; own by language.

## Decision

Every part has one owner domain (Core: state, identity, privilege; Engine: models and inference; Phone: device and Termux; OS governs; shared for contracts and transports) and, separately, the APK it is packaged in (product_app). Apps that use a part are relationships, never co-owners. Unknown is allowed until shown.

## Consequences

- Easier: Clear owners make merging and moving deliberate; consumers never become accidental owners.
- Harder: Some parts sit in one APK but belong to another domain, which looks odd at first.

## Revisit when

If the source shows a responsibility that fits no domain.
