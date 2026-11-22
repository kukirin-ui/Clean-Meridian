# Measure File Entropy
- **Question:** How can I measure the entropy of a file or message on my phone?
- **Also asked as:** entropy of a file; how to calculate Shannon entropy on Android; file entropy tool
- **Answer:** Use the Parallel terminal (Termux) with `ent file` if the `ent` package is installed via `pkg install ent`; otherwise compute Shannon entropy from the byte histogram with a small Python script. The formula is entropy = -Σ pᵢ log₂ pᵢ over byte frequencies, in bits per byte.
- **Problem:** You want to know how random or predictable a file or message is, e.g. to check password strength, detect steganography, or compare compressed vs. raw data. Symptoms: no built-in tool, or you see a hash but not an entropy value.
- **Steps:**
  1. Open Parallel and run `pkg install ent`.
  2. Measure a file: `ent /path/to/file.bin`.
  3. For a message, pipe it: `echo -n 'secret' | ent -`.
  4. Compute entropy manually: `python3 -c "import sys,collections,math; d=collections.Counter(open(sys.argv[1],'rb').read()); n=len(d); print(-sum(c/n*math.log2(c/n)) for c in d.values())" file.bin`.
  5. Interpret: ~0 bits = fully predictable, 8 bits = fully random (for bytes).
- **Verify:** Run the same file through `ent` and your script; values should match within rounding. A known random file (e.g. `/dev/urandom`) should report close to 8 bits/byte.
- **Why it works:** Shannon entropy quantifies the average uncertainty per byte; counting byte frequencies and applying -Σ p log₂ p yields the value in bits per byte.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Termux documentation, `ent` package (ent - entropy calculator); Shannon entropy, Wikipedia
- **Kind:** fix
- **Branch:** 1.4 Information and systems theory
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11
