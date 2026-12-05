# Model start script for 8080 (~/.meridian/engine/fixer.sh)

The script that starts the model server on 8080 with its build, driver settings, slots and adapters.

- Owner: unknown · product: none · kind: script
- Status: present · evidence: INFERRED (device-test) · access: unknown · isolation: unknown
- Evidence basis: fixer.sh refers to ~/.meridian/bin/llama-server, env, ports/8080, slots, use_build, vk_icd and --port 8080 in the owner's phone scan meridian-scan-20261205-170517 (system/os/inventory-to-manifests/src/scan.py).
- Technology: Bash, llama.cpp, Termux

## Where it is today

- phone-home: .meridian/engine/fixer.sh
- phone-home: .meridian/env
- phone-home: .meridian/slots
- phone-home: .meridian/use_build
- phone-home: .meridian/vk_icd
- clean-meridian: system/legacy/legacy-model-start-8080/src/.meridian/engine/fixer.sh
- clean-meridian: system/legacy/legacy-model-start-8080/src/.meridian/engine/helper.sh
- clean-meridian: system/legacy/legacy-model-start-8080/src/.meridian/engine/judge.sh
- clean-meridian: system/legacy/legacy-model-start-8080/src/.meridian/ports/8080/build.json

Written by Chat's start script (meshScript); the name 'fixer' is the job it was last written for. A copy of the phone's files is kept in system/legacy/legacy-model-start-8080/src (2026-12-05 salvage; nothing runs it, ADR-0001, ADR-0016).

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
