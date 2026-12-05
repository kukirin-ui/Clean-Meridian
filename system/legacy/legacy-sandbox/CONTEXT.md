# Sandbox runner and cases (~/meridian-sandbox, ~/.meridian/sandbox)

Generated bug cases the fixer proved (broken, fixed, clean, case.json) in C, C++, Python and JavaScript, and debug runs.

- Owner: unknown · product: none · kind: store
- Status: present · evidence: INFERRED (device-test) · access: unknown · isolation: unknown
- Evidence basis: ~/meridian-sandbox/gen/proven holds broken / fixed / clean cases with case.json (at least 123 listed, the list was capped), dbg holds debug runs; ~/.meridian/sandbox/run.sh refers to it; seen in the owner's phone scan meridian-scan-20261205-170517 (system/os/inventory-to-manifests/src/scan.py).
- Technology: Bash, Python, JavaScript, JSON

## Where it is today

- phone-home: meridian-sandbox/gen/proven
- phone-home: meridian-sandbox/dbg
- phone-home: .meridian/sandbox/run.sh

The fixer's evidence; carry it into the knowledge store before anything is removed (ADR-0013).

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
