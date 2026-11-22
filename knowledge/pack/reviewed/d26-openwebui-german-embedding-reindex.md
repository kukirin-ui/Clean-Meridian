# D26. Open WebUI German documents: change embeddings and reindex
- **Status: unverified, liked/thanked only**
- **Proposed category:** 05-selfhost-networking; Architect review required before promotion.
- **Problem:** German minutes are poorly retrieved by an English-oriented embedding setup.
- **Symptoms:** Search misses relevant wording even when documents contain it.
- **Steps:**
  1. Manage RAG under Open WebUI Admin Panel > Settings > Documents, not the chat model's Ollama settings.
  2. Pull `bge-m3` in Ollama and select it as the embedding model in Open WebUI.
  3. Re-upload or reindex the documents after switching; the old vectors do not convert automatically.
  4. Test representative German questions against documents with known answers before deploying.
- **Why it works:** Embeddings must match the corpus language; rebuilding the index makes stored vectors consistent with the selected model.
- **Verify:** Known German passages are retrieved for representative queries; compare against the old index.
- **Proof:** The asker thanked the discussion but supplied no measured retrieval result.
- **Sources:**
  - https://xdaforums.com/posts/90782012/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90782012/
- **Branch:** 5.6 Termux and Android Linux
