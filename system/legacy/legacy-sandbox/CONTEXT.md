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
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/sandbox/run.sh
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0001.js
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0003.js
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0004.js
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0018.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0019.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0020.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0021.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0023.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0024.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0025.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0026.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0027.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0028.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0030.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0031.py
- clean-meridian: system/legacy/legacy-sandbox/src/.meridian/check/PH-0032.py

The fixer's evidence; carry it into the knowledge store before anything is removed (ADR-0013). A copy of the phone's files is kept in system/legacy/legacy-sandbox/src (2026-12-05 salvage; nothing runs it, ADR-0001, ADR-0016).

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
