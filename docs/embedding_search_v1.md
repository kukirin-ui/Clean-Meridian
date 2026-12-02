# Embedding search for the card library (hybrid search) v1

Brief for the agent building it. Repo kukirin-ui/Clean-Meridian, branch `300-foundation`. Version stays 3.0.00.
English in files, no README or changelog, commit and push every working step (never hide push errors),
never `rm -rf` in scripts the owner re-runs, no secrets in the repo.

## Goal

Cards are found by keywords only (BM25 with synonyms in `knowledge/pack/knowledge-engine.js`). A question worded
differently from its card misses it. Add meaning-based search with a local embedding model and merge it with the
keyword search (hybrid search, RRF). Everything works exactly as today when the embedding model is absent.

## The model

- File: `~/models/Qwen3-Embedding-0.6B-Q8_0.gguf` (~639 MB, from Qwen/Qwen3-Embedding-0.6B-GGUF). 100+ languages
  (Croatian too), vectors up to 1024 numbers.
- Recognised by `Embedding` in the file name (case-insensitive). It is NOT a chat model:
  - leave it out of the model list's 1/2/3 numbers and out of every pipeline line, the router, Auto-tweak's model
    picker, line2For, meshRoute and the speed prediction (`apps/chat/web/speed-predict.js`);
  - show it in Chat › Models as "Search model (embeddings)" with its own on/off switch, on by default when the file
    exists (owner rule: what helps is on by default).

## Server

- Its own llama-server on port **8085**; the loopback vector-search proxy is **8086**. Ports 8080–8082 are Chat's servers and 8083 is NullCloud's own (docs/ports.json "models"). Never stop 8080/8081
  to start it; never start it in the middle of an answer.
- Flags: `--embedding --pooling last -c 2048 -b 2048 -ub 2048 -t 2 -ngl 0` (CPU, 2 threads, so it does not take the
  GPU from the chat models). Qwen3-Embedding uses last-token pooling. With embeddings the whole input must fit one
  ubatch, so `-ub` equals `-b`. Verify each flag with `llama-server --help` on the phone build and step down on refusal
  the way the main start script does (see the start loop in `apps/chat/web/chat.js`, meshScript).
- Health: `GET /health`. API: `POST /v1/embeddings` with `{"input": ["...", "..."]}` (batches of 32).
- RAM: ~0.7 GB. Start it only when free RAM after the chat models is at least 1 GB; otherwise keep keyword search and
  say so in Models ("Search model not started: not enough free RAM").

## Card vectors (once per pack version)

- Text per card: `title + "\n" + problem + "\n" + first 600 characters of body` (no Instruct prefix for documents).
- Query text: `"Instruct: Given a question, retrieve the library card that answers it\nQuery: " + question`
  (Qwen3-Embedding wants the instruction on the query side only).
- Store in Termux: `~/.meridian/cards-<packhash>.vec`. Format: header JSON line `{"model","dim","n","pack"}`, then one
  line per card `id<TAB>base64(int8 vector)`. L2-normalise first, then int8 with a per-vector scale (store the
  scale). 3553 x 1024 int8 is ~3.6 MB.
- `packhash` = the pack's content hash (`knowledge/pack/pack-stats.json` or a hash of
  `MERIDIAN_KNOWLEDGE_DATA.cards` ids + bodies). A new pack builds new vectors; the old file is kept until the new
  one is complete, then removed by moving it to `~/.meridian/old/` (no `rm -rf`).
- Building runs as one Termux job when the phone is idle (no answer running), shows progress in Models
  ("Indexing cards for search: 1200 / 3553"), resumes where it stopped, and never blocks Chat. Expect a few minutes.

## Search (in `knowledge/pack/knowledge-engine.js`, then rebuild with `python3 knowledge/pack/build_knowledge.py`)

- New optional hook: `MeridianKnowledge.setVectors({ dim, ids, vec(Int8Array), scale(Float32Array), embed(query) -> Promise<Float32Array> })`.
  No vectors set = today's behaviour, byte for byte.
- `forModel` stays synchronous for callers without vectors. Add `forModelAsync(query, modelB, opt)` that:
  1. runs today's keyword `search` (top 10);
  2. embeds the query, cosine against all card vectors (int8 dot product x scales), top 10;
  3. merges by Reciprocal Rank Fusion: `score = sum 1/(60 + rank)`;
  4. keeps today's safety rules for small models: a card that only the vector side found is used only when its
     cosine >= 0.55 (tune on the replay test, never lower than what keeps the wrong-card cases below at NO CARD);
     keyword-only hits keep every current rule (rarest word, coverage, minScore);
  5. then the same output as `forModel` (decomposition, room per card, short form, verified answer).
- Chat's `gatherContext` (`apps/chat/web/chat.js`) calls `forModelAsync` when vectors are ready, else `forModel`.
  Embedding a query must not add more than ~150 ms on the phone; if the server does not answer in 1.5 s, fall back
  to keyword-only for that turn.
- Pin the rebuilt `shared/web/meridian-knowledge.js` in chat, parallel and nullcloud:
  `python3 tools/pins.py pin <app> meridian-knowledge.js` and COMMIT each app's `web/shared.lock.json` (it was missed
  once). `python3 tools/pins.py check` must say `pins ok`.

## Later (not in v1)

Core holding the vectors for every app (Parallel's Diagnose, NullCloud) through MeridianBus. v1 is Chat only.

## Tests (all must pass before every push)

- New `tests/vectorsearchtest.js`: a fake embed function (deterministic vectors) proves: no vectors = identical output
  to `forModel` for the 15 questions in `tests/cardreplaytest.js`; RRF order; a vector-only hit under the cosine floor
  is dropped; the server timeout falls back to keywords; the int8 store round-trips.
- A Chat test that the embedding model never gets a 1/2/3 number, is never picked by meshRoute / line2For / Auto-tweak,
  and gets no speed prediction.
- Existing suites: `node tests/cardreplaytest.js`, `knowledgetest`, `knowledgeapps`, `agenttest`, `coreknowledge`,
  `structuralretrievaltest`, `chatflow`, `pipelinechattest`, `autotunetest`, `speedpredicttest`, `modelnames`
  (Chat's code names no model: put the "Embedding" file-name rule in `apps/chat/web/model-cards.js`).
- Replay with the real model on the phone: the 15 questions plus 10 reworded ones (same meaning, different words)
  must get the right card or NO CARD, never a wrong one. Write the results in the commit message.

## Do not break

Keyword search, the NO CARD rule (models still answer code, maths and facts themselves), decomposition, the pipeline
(line 1 = big model / Parallel's fixer, line 2 = small), adapters (max 4 loaded), Auto-tweak, the calculator, the
language line. Run the whole suite (`tests/run.sh` or every `tests/*.js` and `tests/*.py`) before the final push.
