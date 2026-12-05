# MoE world 8080

The MoE port: dense part on the GPU, experts mapped from storage, MoE settings and expert statistics.

- Owner: engine · product: none · kind: endpoint
- Status: partial · evidence: VERIFIED (device-test) · access: unknown · isolation: unknown
- Evidence basis: 8080 answers health ok and runs Qwen3.5-4B with its LoRA adapters (today's master seat), seen in the owner's scan on the S26, 2026-12-05 17:05 (system/os/inventory-to-manifests/src/scan.py, P4). The MoE world itself is still the plan.
- Technology: JavaScript

## Where it is today

- clean-meridian: apps/chat/web/chat.js
- clean-meridian: shared/web/port.js

Plan (ADR-0014): the MoE system. Today (docs/ports.json models): main, "Seat 1, the Master: the MoE or any model, in real RAM; Chat's answers first". The world by kind is the agreed plan, not yet how it runs. 8080: the MoE system; a mini MoE for now (ADR-0017). MiniCPM5-15B-A2.5B (8.5 GB, architecture minicpm5_moe) runs only on a build that knows that architecture (~/llama.cpp-src/build-max; ~/llama.cpp has src/models/minicpm5-moe.cpp). The owner's logs (2026-12-05 salvage): loaded with the experts on the CPU and mmap (minicpm-m.log, listening); failed with load_mode none and Vulkan, 'unable to allocate Vulkan_Host buffer' (minicpm-v.log). So: --cpu-moe, keep mmap, never --load-mode none or --no-mmap for this model. Build note (2026-12-05): Termux clang 21.1.8 crashes (exit 139) on ggml-cpu/arch/arm/repack.cpp with -mcpu=native (+sve+sme on the S26); build with -DGGML_NATIVE=OFF -DGGML_CPU_ARM_ARCH=armv8.6-a+dotprod+i8mm (fallback -DGGML_CPU_REPACK=OFF). Owner's run, 2026-12-05 23:46: MiniCPM5-15B-A2.5B listening on 8080 from ~/llama.cpp/build-moe with --cpu-moe -c 4096 -np 1 -t 4 on cores 6-9 (mmap kept). Owner's run, 2026-12-06 00:05: the first build-moe run crashed (segfault after listening) because the new binary loaded the Termux package's older $PREFIX/lib/libllama-server-impl.so (gdb backtrace); with LD_LIBRARY_PATH=~/llama.cpp/build-moe/bin it stays up and answers (build b286-a105b19, reasoning model: give max_tokens room or turn thinking off). MemAvailable 8.9 GB while answering. 8080's own build must be static (-DBUILD_SHARED_LIBS=OFF), like every port build.

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
