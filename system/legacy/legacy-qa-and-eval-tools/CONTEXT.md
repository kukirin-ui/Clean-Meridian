# QA kits and evaluation scripts

The owner's test and evaluation scripts: QA kit, model duel, bench, leak check, Core diagnostics, MiniCPM evaluation.

- Owner: unknown · product: none · kind: tool
- Status: present · evidence: INFERRED (device-test) · access: unknown · isolation: unknown
- Evidence basis: qa_kit_v1-v3 (alias qa in ~/.bashrc runs qa_kit_v3/qa_kit.sh), duel20_v1.py (-> 127.0.0.1:8080 and knowledge/qa/train), bench20_v2.sh (-> llama.cpp-src build-cpu llama-bench), leak_check_v1/v2.py, core_diag_v1.sh, ~/minicpm-eval seen in the owner's phone scan meridian-scan-20261205-170517 (system/os/inventory-to-manifests/src/scan.py).
- Technology: Bash, Python

## Where it is today

- phone-home: qa_kit_v3
- phone-home: duel20_v1.py
- phone-home: bench20_v2.sh
- phone-home: leak_check_v2.py
- phone-home: core_diag_v1.sh
- phone-home: minicpm-eval
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/qa_kit_v3/qa_kit.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/bench20_v2.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/core_diag_v1.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/duel20_v1.py
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/leak_check_v1.py
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/leak_check_v2.py
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/archive/cpu-ab.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/archive/fa_sweep.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/archive/gpu-ab.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/archive/llama-max.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/archive/minicpm-api.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/archive/minicpm-api2.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/archive/real_tools_test.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/archive/tool_pick_test.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/scripts/getmodels.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/scripts/mon.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/scripts/t31342.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/scripts/watch.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/storage/downloads/tidy-termux.sh
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/storage/downloads/meridian-connections.py
- clean-meridian: system/legacy/legacy-qa-and-eval-tools/src/storage/downloads/knowledge-inventory.py

A copy of the phone's files is kept in system/legacy/legacy-qa-and-eval-tools/src (2026-12-05 salvage; nothing runs it, ADR-0001, ADR-0016).

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
