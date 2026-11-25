# Meridian embedding search: Termux operations

This is the current **manual v1 operational path**. Chat integration for loading the vector sidecar and calling the embedding endpoint is not yet implemented; absent vectors, Chat intentionally remains keyword-only.


## Prerequisites

- `llama-server` in `~/.meridian/bin/` or available on `$PATH`.
- Model file: `~/models/Qwen3-Embedding-0.6B-Q8_0.gguf`.
- Python 3 and `curl` in Termux.
- Meridian source checkout in Termux, because the index builder reads the built `shared/web/meridian-knowledge.js` file.

## Install commands

From the repository root in Termux:


```bash
bash knowledge/pack/scripts/install-embedding-search.sh
```

The installer places the server start/stop scripts and a `meridian-embedding` command under `~/.meridian/bin/`. Existing different scripts are backed up rather than silently overwritten. Add `~/.meridian/bin` to `PATH` if it is not already.

## Commands

```bash
meridian-embedding status
meridian-embedding start
meridian-embedding build
meridian-embedding stop
```

- `start` starts a CPU-only local embedding server on `127.0.0.1:8085`; it refuses low available RAM and does not stop other `llama-server` instances.
- `build` requires the server health endpoint, uses batches up to 32, and resumes from partial progress. A complete index is stored at `~/.meridian/cards-<packhash>.vec` so pack revisions do not overwrite one another.
- `status` shows the local server health and index/progress files.
- `stop` sends `TERM` only to a `llama-server` command line that specifies port 8085.

The model file is not downloaded by the installer. The owner must place it at the path above.


## Limitations

- No automatic model discovery or on/off switch in Chat Models yet.
- No Chat runtime loading of the index, embedding request, RRF merge, or 1.5-second fallback wiring yet.
- No idle scheduling or progress UI in Chat; build is manually invoked.
- No real-device replay with the Qwen model has been run.
- The index builder is a separate Termux job. Do not run it while Chat is answering or the phone is low on memory.

## Chat integration

Chat's **Search model (embeddings)** switch is independent of the 1/2/3 chat model slots. It defaults on and persists locally. With the switch off, Chat stays keyword-only. The Models card exposes manual **Start search services**, **Build / resume index**, **Stop**, and **Refresh status** controls. Starting/building is guarded by Chat's idle state; do not use while an answer or another Termux job is active.


### Endpoints and ownership

- `8085`: llama-server embedding model, CPU only; stop script matches only this port.
- `8086`: Meridian vector-search proxy, loopback only; loads the current pack's index and proxies query embeddings to 8085.
- `8083`: reserved specialist/tool port. `8084`: Model Lab. `8087`: NullCloud standalone model. Neither is used by embedding search.

Chat queries the proxy only when it reports a complete matching index and the embedding server is healthy. The proxy accepts requests only on `127.0.0.1`; its CORS origin is restricted to Meridian's appassets origin. A 1.5-second Chat timeout cancels the request and falls back to keyword retrieval. Semantic-only hits remain subject to the 0.55 cosine floor.

### Manual recovery

1. In Termux, from the repository root, run `bash knowledge/pack/scripts/install-embedding-search.sh` once after updating the repository.
2. In Chat → Tweaks → Models, tap **Refresh status** to check the model file and installer command.
3. If the model is present, **Start search services**. If no matching index exists, **Build / resume index** while the phone is idle.
4. Refresh status. It should report the loaded vector count and dimension. If it is not Ready, Chat continues with keyword search.
5. **Stop** only shuts down the vector proxy and embedding server on their reserved ports.

The index builder is resumable; rerun Build / resume after an interrupted job. The final index is written atomically. Previous pack-specific vector files are not deleted by this workflow.
