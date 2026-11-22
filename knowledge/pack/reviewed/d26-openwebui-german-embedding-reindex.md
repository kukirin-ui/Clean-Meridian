# D26. Open WebUI German documents: change embeddings and reindex
- **Question:** How do I change the embeddings and reindex German documents in Open WebUI?
- **Also asked as:** Open WebUI German documents change embeddings reindex; bge-m3 Ollama Open WebUI embedding model; German minutes poorly retrieved English embedding setup
- **Answer:** German minutes are poorly retrieved because the embedding model is English-oriented; pull `bge-m3` in Ollama, select it as the embedding model in Open WebUI under Admin Panel > Settings > Documents, then re-upload or reindex the documents since old vectors do not convert automatically.
- **Problem:** German minutes are poorly retrieved by an English-oriented embedding setup; search misses relevant wording even when documents contain it.
- **Symptoms:** Search misses relevant wording even when documents contain it.
- **Steps:**
  1. Manage RAG under Open WebUI Admin Panel > Settings > Documents, not the chat model's Ollama settings.
  2. Pull `bge-m3` in Ollama and select it as the embedding model in Open WebUI.
  3. Re-upload or reindex the documents after switching; the old vectors do not convert automatically.
  4. Test representative German questions against documents with known answers before deploying.
- **Verify:** Known German passages are retrieved for representative queries; compare against the old index.
- **Why it works:** Embeddings must match the corpus language; rebuilding the index makes stored vectors consistent with the selected model.
- **How we know:** Not recorded in the card.
- **Open:** The card has no measured retrieval result, so it is unverified. The card does not state the exact command to pull `bge-m3` in Ollama.
- **Proposed category:** 05-selfhost-networking; Architect review required before promotion.
- **Proof:** The asker thanked the discussion but supplied no measured retrieval result.
- **Sources:**
  - https://xdaforums.com/posts/90782012/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90782012/
- **Branch:** 5.6 Termux and Android Linux
