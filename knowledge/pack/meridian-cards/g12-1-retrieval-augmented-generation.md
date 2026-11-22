# Retrieval-augmented generation
- **Question:** What is retrieval-augmented generation and why does it matter for local models on a phone?
- **Also asked as:** What is RAG and how does it work?; Why use retrieval-augmented generation?; How does RAG help on-device models?
- **Answer:** Retrieval-augmented generation (RAG) is a technique where a language model first retrieves relevant documents or passages from a knowledge source, then feeds those passages into the model together with the user's question so the answer is grounded in real, up-to-date information. For local models on a phone it matters because it lets a small model answer questions about files, notes, or recent data without needing a large model or an internet connection, since the retrieval step runs locally (for example with a vector store or a file index) and only the retrieved context is passed to the model.
- **Problem:** A local model gives generic or outdated answers, or cannot answer questions about personal files, recent notes, or documents stored on the device. Symptoms: answers that are vague, repetitive, or missing facts that are actually on the phone; the model refusing or guessing instead of citing sources.
- **Steps:**
  1. Install or prepare a local vector store or index tool (for example a lightweight embedding index or a file-based retrieval service).
  2. Embed the documents you want the model to use and store their vectors locally.
  3. When a question arrives, retrieve the top-k passages most similar to the question using the local index.
  4. Pass the retrieved passages plus the question to the local language model as context, and ask it to answer using only that context.
  5. Cite or quote the retrieved passages so the answer is traceable to the source.
- **Verify:** Ask a question whose answer is known to be in a specific file or note, then check whether the model's answer matches that source and cites it; also confirm the model does not invent facts absent from the retrieved passages.
- **Why it works:** Retrieval supplies current, specific evidence that the local model would otherwise lack, so the generation step produces answers grounded in the device's own data rather than relying on the model's frozen training weights.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Lewis et al., 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', NeurIPS 2020
- **Kind:** reference
- **Branch:** 12.1 Emerging and frontier fields
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
