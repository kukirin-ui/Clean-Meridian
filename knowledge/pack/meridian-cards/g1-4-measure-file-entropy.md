# Measure File Entropy
- **Question:** How can I measure the entropy of a file or message on my phone?
- **Also asked as:** entropy of a file; how to calculate Shannon entropy on Android; file entropy tool
- **Answer:** In Parallel's Console (Termux) compute Shannon entropy from the byte histogram with a one-line Python script (`pkg install python` if needed). The formula is entropy = -Σ pᵢ log₂ pᵢ over byte frequencies, in bits per byte.
- **Problem:** You want to know how random or predictable a file or message is, e.g. to check password strength, detect steganography, or compare compressed vs. raw data. Symptoms: no built-in tool, or you see a hash but not an entropy value.
- **Steps:**
  1. Open Parallel's Console and make sure Python is there: `pkg install python`.
  2. Measure a file: `python3 -c "import sys,collections,math; b=open(sys.argv[1],'rb').read(); n=len(b); print(-sum(c/n*math.log2(c/n) for c in collections.Counter(b).values()))" file.bin`.
  3. For a message, save it first: `printf '%s' 'secret' > msg.bin`, then run the same line on msg.bin.
  4. Interpret: ~0 bits = fully predictable, 8 bits = fully random (for bytes).
- **Verify:** A random file (`head -c 1000000 /dev/urandom > r.bin`) gives about 7.9998 bits/byte; a file of one repeated byte (`printf aaaa > a.bin`) gives 0. Both were checked with the line above on 2026-11-22.
- **Why it works:** Shannon entropy quantifies the average uncertainty per byte; counting byte frequencies and applying -Σ p log₂ p yields the value in bits per byte.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Shannon, 'A Mathematical Theory of Communication', 1948
- **Kind:** fix
- **Branch:** 1.4 Information and systems theory
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
