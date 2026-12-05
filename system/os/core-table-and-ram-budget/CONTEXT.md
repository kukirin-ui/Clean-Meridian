# Core table and RAM budget

Which cores and how much RAM each world may use, read from the device profile.

- Owner: os · product: chat · kind: store
- Status: partial · evidence: INFERRED (repo-search) · access: unknown · isolation: unknown
- Evidence basis: Status estimated from a keyword search of the repository; the behaviour itself was not inspected.
- Technology: JavaScript

## Where it is today

- clean-meridian: apps/chat/web/ports-page.js

Named today without a single file yet: CPU policy. The owner wants it in Core (2026-12-05): one table of cores, RAM and time slots for every endpoint and sandbox (ADR-0017, ADR-0018).

## Inputs

The device profile (cores and their kinds, RAM, swap), the Memory Governor's state (NORMAL/LOW/CRITICAL), the thermal
state, the endpoint roster (ADR-0017) and the sandbox circles (ADR-0018). The owner's rule for tests: cores 6-9.

## Process

One table, not a model table: for every endpoint and every sandbox, which cores it may use, how much RAM it may hold,
and when it may run. A circle starts only when its row fits; a big job (bench, build) takes the whole table for its
time. The owner asks that it live in Core (2026-12-05); today a part of it is in Chat's ports page.

## Outputs

Per endpoint and sandbox: allowed cores (taskset list), RAM limit, a time slot or "wait", and the reason.
