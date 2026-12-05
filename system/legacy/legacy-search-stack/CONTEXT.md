# Installed search stack (~/.meridian search-up.sh and bin)

The installed copies of the repository's search scripts that run 8085 and 8086 today.

- Owner: engine · product: none · kind: service
- Status: present · evidence: VERIFIED (device-test) · access: unknown · isolation: unknown
- Evidence basis: Running in the owner's phone scan meridian-scan-20261205-170517 (system/os/inventory-to-manifests/src/scan.py): search-up.sh (6 h), llama-server with Qwen3-Embedding-0.6B-Q8_0 on 8085 (--embedding --pooling last, 2 threads, CPU) answering ok, and vector-search-server.py on 8086 answering with an empty index.
- Technology: Bash, Python, llama.cpp

## Where it is today

- phone-home: .meridian/search-up.sh
- phone-home: .meridian/search.conf
- phone-home: .meridian/bin/vector-search-server.py
- phone-home: .meridian/bin/build_vectors.py
- phone-home: .meridian/bin/embedding-server.sh
- phone-home: .meridian/bin/start-vector-search-server.sh
- phone-home: .meridian/bin/stop-vector-search-server.sh

Installed from knowledge/pack (install-embedding-search.sh, search-up.sh); the installed copies may be older than the repository's.

## Inputs

To be defined when the whole structure is agreed.

## Process

To be defined when the whole structure is agreed.

## Outputs

To be defined when the whole structure is agreed.
