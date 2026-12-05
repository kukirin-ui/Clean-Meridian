# Live sampling loop (~/.meridian/live)

A loop that samples the running engine (live readings, autotune) through the start script.

- Owner: unknown · product: none · kind: script
- Status: present · evidence: INFERRED (device-test) · access: unknown · isolation: unknown
- Evidence basis: go.sh, run.sh and samp.sh changed today 10:35; run.sh refers to the engine, fixer.sh, llama-server and autotune.err in the owner's phone scan meridian-scan-20261205-170517 (system/os/inventory-to-manifests/src/scan.py).
- Technology: Bash, Termux

## Where it is today

- phone-home: .meridian/live/go.sh
- phone-home: .meridian/live/run.sh
- phone-home: .meridian/live/samp.sh
- clean-meridian: system/legacy/legacy-live-loop/src/.meridian/live/go.sh
- clean-meridian: system/legacy/legacy-live-loop/src/.meridian/live/run.sh
- clean-meridian: system/legacy/legacy-live-loop/src/.meridian/live/samp.sh

Purpose read from file names and references only. A copy of the phone's files is kept in system/legacy/legacy-live-loop/src (2026-12-05 salvage; nothing runs it, ADR-0001, ADR-0016).

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
