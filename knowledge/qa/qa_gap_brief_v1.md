# Q&A gap brief v1: four packs for four adapters

You already wrote verified Q&A items for this library with **qa_spec_v2.md**. Follow that spec exactly: same fields, same
source and quote rules, same card, same checks before you hand in a batch. This brief only adds what is different for
these four packs.

Every item in these packs gets one extra field, **"slot"**, which tells the library which adapter it trains:
`"slot": "llm"`, `"slot": "net"`, `"slot": "fixer-shell"` or `"slot": "worker-shell"`.

The library already has items on these subjects. Before writing, read the list for your pack in `knowledge/qa/gap/`
(`existing_llm.txt`, `existing_net.txt`, `existing_fixer-shell.txt`, `existing_worker-shell.txt`) and do **not** ask any
of those questions again, also not in other words. New topics and new angles only.

## Pack 1: llm (400 items)

- **branch:** `5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration`
- **ids:** `5.4-2001` to `5.4-2400`; files `qa_5.4_g01.jsonl` to `qa_5.4_g08.jsonl`, 50 items each.
- **Topics, spread evenly:**
  - llama.cpp: building (CPU, Vulkan, OpenCL, CUDA), llama-cli and llama-server flags, the server API (/completion,
    /v1/chat/completions, /props, /slots, /lora-adapters), prompt cache, slots, grammar and JSON schema.
  - GGUF: what is in the file, metadata, converting from Hugging Face (convert_hf_to_gguf.py), splitting and merging.
  - Quantization: Q4_0, Q4_K_M, Q5_K_M, Q6_K, Q8_0, IQ quants, imatrix, the size and quality trade-off, what bits per
    weight mean, KV-cache quantization (--cache-type-k / -v).
  - Running on phones and small devices: threads and big.LITTLE cores, -ngl GPU offload, flash attention (-fa), context
    size and RAM, mmap and mlock, thermal throttling, Termux specifics.
  - LoRA: what an adapter is, training it (PEFT), converting it (convert_lora_to_gguf.py), loading it (--lora,
    --lora-scaled, --lora-init-without-apply, per-request "lora" scales in llama-server).
  - Sampling: temperature, top_k, top_p, min_p, repetition and frequency penalty, seed, what each does.
  - Chat templates and Jinja (--jinja), tool calling, reasoning or thinking models and how to turn thinking off.
  - Model architecture basics a user meets: parameters, context window, MoE and active parameters (--n-cpu-moe),
    vision models and mmproj files, embeddings and reranking for RAG.
  - Measuring: llama-bench (pp and tg), tokens per second, time to first token, perplexity (llama-perplexity).
- **Sources:** the llama.cpp repository on GitHub (README files, tools/server/README.md, docs/), Hugging Face
  documentation (transformers, PEFT, GGUF pages), the papers behind a method (LoRA, QLoRA, GPTQ, AWQ). Not forums, not blogs
  when the official page says it.
- **Mix per 50:** 20 howto, 12 concept, 8 fact, 4 calc (sizes, bits per weight, memory for a context), 6 trap (common
  misconceptions such as "more threads is always faster" or "Q8_0 is lossless").
- **time_sensitive:** flags and defaults change between llama.cpp versions. Mark those items true, give as_of, and keep
  them under 20% here (this pack is allowed more than the spec's 10%).

## Pack 2: net (300 items)

- **branch:** `5.7 Computer networking`
- **ids:** `5.7-2001` to `5.7-2300`; files `qa_5.7_g01.jsonl` to `qa_5.7_g06.jsonl`.
- **Topics, spread evenly:**
  - IP addressing and subnetting (IPv4, CIDR, IPv6 basics), NAT, DHCP, ARP.
  - DNS: records (A, AAAA, CNAME, MX, TXT), resolution, TTL, DNS over HTTPS and TLS, Android Private DNS.
  - TCP and UDP, ports, the three-way handshake, MTU and fragmentation.
  - HTTP(S): methods, status codes, headers, caching, cookies, CORS, HTTP/2 and HTTP/3, REST APIs, WebSockets.
  - TLS and certificates: chains, expiry, self-signed, SNI, HSTS.
  - Tools, on Linux and Termux where possible: ping, traceroute, dig and nslookup, curl, nc, ss and netstat, ip, iperf3,
    nmap (on your own network only).
  - Wi-Fi: bands and channels, WPA2 and WPA3, interference, roaming; routers, firewalls, port forwarding, UPnP.
  - VPNs: WireGuard, OpenVPN, split tunnelling, Tailscale-style mesh; SSH tunnels and port forwarding (-L, -R, -D).
  - Troubleshooting stories: "connected but no internet", slow DNS, MTU black holes, captive portals.
- **Sources:** RFCs (rfc-editor.org), IETF, MDN Web Docs for HTTP, man pages (man7.org), vendor documentation (WireGuard,
  OpenSSH, curl), Android developer and support pages for Android-specific items.
- **Mix per 50:** 18 howto, 12 concept, 10 fact, 4 calc (subnets, hosts per prefix, bandwidth and time), 6 trap.

## Pack 3: fixer-shell (400 items): a command failed, why, and the fix

- **branch:** `5.6 Termux and Android Linux` (use `5.5 Windows configuration and administration` for PowerShell and cmd
  items, at most 15% of the pack)
- **ids:** `5.6-3001` to `5.6-3400`; files `qa_5.6_fx01.jsonl` to `qa_5.6_fx08.jsonl`.
- **Every question shows a real failure:** the command that was run and the **exact error text** it printed, in
  backticks, the way a user pastes it. Example:
  `` pkg install python fails with `E: Unable to locate package python`. What is wrong? ``
- **answer:** first why it failed (the cause), then the fix, in one to three sentences.
- **card.steps:** the fix as exact commands, one per step. **card.verify:** a command whose output shows the fix worked,
  and what that output looks like.
- **kind:** mostly `howto` (the fix) and `trap` (the user's guess about the cause is wrong); a few `concept` (why this
  error exists). No calc.
- **Topics, spread evenly:** pkg and apt errors (mirrors, hash sums, locked dpkg, held packages), pip and Python
  (externally-managed environments, wheels that need compiling, missing headers), npm and node (EACCES, ERESOLVE, node-gyp),
  git (auth, rejected pushes, safe.directory, line endings), compilers and make (missing headers, wrong arch, linker errors),
  permissions (storage, noexec on /sdcard, chmod), Android process limits (phantom process killer, signal 9), ssh and sshd
  in Termux, proot and proot-distro, termux-api, environment variables and PATH, shebangs and CRLF, disk full and inode
  errors, adb from Termux.
- **Sources:** the Termux wiki and the termux-packages GitHub (issues and wiki), Debian and Ubuntu manuals, man pages, the
  official documentation of the tool (pip, npm, git, OpenSSH, GCC and Clang). An issue thread is acceptable when it holds
  the fix from a maintainer; quote the maintainer's words.
- **Every command must be correct for Termux** (no sudo, Termux paths under $PREFIX) unless the question names another
  platform.

## Pack 4: worker-shell (300 items): do a task with commands and check it

- **branch:** `5.6 Termux and Android Linux` (at most 15% PowerShell items under 5.5)
- **ids:** `5.6-4001` to `5.6-4300`; files `qa_5.6_wk01.jsonl` to `qa_5.6_wk06.jsonl`.
- **Every question is a task** a user wants done, for example "Back up my ~/projects folder to the SD card as a dated
  tar.gz and check the archive."
- **kind:** `howto` only.
- **card.steps:** the commands, in order, one per step, exact and copy-pasteable. **card.verify:** a command that checks
  the result and what it must print. The verify step is required; an item without a real check fails.
- **answer:** one to three sentences that say what the commands do and how you know it worked.
- **Topics, spread evenly:** files and archives (find, tar, zip, rsync), text processing (grep, sed, awk, jq), scheduling
  and background jobs (cron with termux-services, nohup, tmux), services (sshd, a small web server), downloads and
  checksums (curl, wget, sha256sum), git workflows, Python and Node project setup, building from source, networking tasks
  (check a port, find your IP, test DNS), storage and cleanup (du, df, finding big files), termux-api tasks (battery,
  notifications, clipboard), scripting (a safe bash script with set -euo pipefail, arguments and a usage line).
- **Sources:** as in pack 3.

## Delivery and checks

- Hand in files named as above, each 50 items of JSON Lines, nothing outside the JSON.
- Run the spec's checks (section 7) on every batch. In addition:
  1. "slot" is present and matches the pack.
  2. The question is not in the existing list for the pack, not even reworded.
  3. Pack 3: the question has the exact error text in backticks; the answer starts with the cause.
  4. Pack 4: kind is howto, steps are commands, verify is a real check.
- The files then go through the same checks as before: the quote is looked up on the page (`tools/qa_review.py verify`),
  and the structure, duplicates and answer keys are checked by `tools/qa_gap_check.py`. Items that fail are returned with
  the reason.
