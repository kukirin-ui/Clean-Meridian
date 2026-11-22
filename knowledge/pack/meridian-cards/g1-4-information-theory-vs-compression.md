# Information Theory vs Compression
- **Question:** What is the difference between information theory and data compression?
- **Also asked as:** How is information theory related to compression?; What is the difference between information and data compression?; Does information theory explain why compression works?
- **Answer:** Information theory is the mathematical study of information as a quantity, defined by Shannon; data compression is the practical application that removes redundancy to represent data using fewer bits. Information theory gives the limits (entropy, rate-distortion), while compression implements codes that approach those limits.
- **Problem:** Users conflate the two: they think compression is just 'removing data' or that any lossless scheme is optimal. Symptoms include expecting a compressor to beat the entropy bound, or assuming compression preserves meaning.
- **Steps:**
  1. Define information as a quantity: the entropy H(X) of a source is the average number of bits per symbol needed to describe it.
  2. Note that compression cannot beat H(X) on average for a faithful representation; this is the source coding theorem (Shannon's source coding theorem).
  3. Recognize rate-distortion theory generalizes this to allow lossy compression, quantified by R(D).
  4. Map practical codes to the theory: Huffman and arithmetic coding approach the entropy bound; DEFLATE, Zstandard and LZ77 use dictionary methods plus entropy coding.
  5. Separate the concepts: information theory states what is achievable; compression is an algorithm that tries to achieve it.
- **Verify:** Check that a compressor's output size is at or above the source entropy in bits per symbol, and that no lossless compressor can reliably compress already-random data (it expands it).
- **Why it works:** The source coding theorem proves the entropy bound is achievable in the limit, so compression is the realization of information-theoretic limits.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Shannon, A Mathematical Theory of Communication
- **Kind:** reference
- **Branch:** 1.4 Information and systems theory
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
