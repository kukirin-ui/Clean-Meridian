# Shannon Entropy Defined
- **Question:** What is Shannon entropy, and how is it calculated?
- **Also asked as:** What is entropy in information theory?; How do you calculate entropy?; What is the formula for Shannon entropy?
- **Answer:** Shannon entropy is the average amount of information (or uncertainty) in a random variable, measured in bits when probabilities are in base 2. For a discrete variable with outcomes x having probabilities p(x), it is H(X) = -Σ p(x) log2 p(x).
- **Problem:** A user wants to quantify how uncertain or how much information a message carries, or to compare the randomness of different distributions.
- **Steps:**
  1. Identify the possible outcomes and their probabilities p(x).
  2. For each outcome, compute p(x) log2 p(x); treat p(x)=0 as contributing 0.
  3. Negate and sum all those terms: H(X) = -Σ p(x) log2 p(x).
  4. For a uniform distribution over n outcomes, H = log2 n bits.
  5. Example: a biased coin with p(heads)=0.9, p(tails)=0.1 gives H = -(0.9 log2 0.9 + 0.1 log2 0.1) ≈ 0.469 bits.
  6. Common mistake: using natural log or log10 without converting; log2 gives bits, ln gives nats.
  7. Verify: H is always between 0 and log2 n, and equals log2 n only for a uniform distribution.
- **Verify:** Recompute by hand for a small distribution, or check that H=0 for a certain outcome and H=log2 n for uniform outcomes.
- **Why it works:** The formula sums the weighted uncertainty of each outcome; log2 makes the unit bits, and the negative sign makes entropy positive.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Information Theory, Inference, and Learning Algorithms by David MacKay
- **Kind:** reference
- **Branch:** 1.4 Information and systems theory
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
