# llama.cpp sources and builds

The llama.cpp checkouts and builds: the owner's CPU and GPU builds and the family build in ~/.meridian/bin.

- Owner: unknown · product: none · kind: resource
- Status: present · evidence: INFERRED (device-test) · access: unknown · isolation: unknown
- Evidence basis: ~/llama.cpp (1.1 GB, git), ~/llama.cpp-src (1.9 GB, git, build-cpu used by bench20_v2.sh), ~/llb/gpu-src (git) and ~/.meridian/bin/llama-server seen in the owner's phone scan meridian-scan-20261205-170517 (system/os/inventory-to-manifests/src/scan.py).
- Technology: C++, CMake, llama.cpp, Vulkan

## Where it is today

- phone-home: llama.cpp
- phone-home: llama.cpp-src
- phone-home: llb
- phone-home: .meridian/bin
- clean-meridian: system/legacy/legacy-llama-builds/src/.meridian/build/go.sh
- clean-meridian: system/legacy/legacy-llama-builds/src/.meridian/build/run.sh

Which build each endpoint runs is in its pod (~/.meridian/ports/<port>) once the pods are written. A copy of the phone's files is kept in system/legacy/legacy-llama-builds/src (2026-12-05 salvage; nothing runs it, ADR-0001, ADR-0016).

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
