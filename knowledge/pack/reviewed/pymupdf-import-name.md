# PyMuPDF: install/import name (pymupdf vs fitz)
- **Question:** Which package do I install for PyMuPDF and what is the correct import name (pymupdf vs fitz)?
- **Also asked as:** which package do I install for PyMuPDF?; import fitz fails; pymupdf vs fitz import name
- **Answer:** Install the PyPI package `pymupdf` with `pip install --upgrade pymupdf` and import it as `import pymupdf`. `fitz` is only the legacy import name; the PyPI package named `fitz` is unrelated and can break it, so remove it with `pip uninstall fitz` and reinstall with `pip install --force-reinstall pymupdf`.
- **Problem:** `import fitz` fails or behaves oddly / which package do I install for PyMuPDF?
- **Steps:**
  1. pip install --upgrade pymupdf
  2. use `import pymupdf`
  3. `fitz` is the legacy import name; the PyPI package named `fitz` is unrelated and can break it -> pip uninstall fitz && pip install --force-reinstall pymupdf
- **Verify:** UNFILLED (not confirmed yet)
- **Why it works:** The PyPI package named `pymupdf` provides the `pymupdf` module, while `fitz` is the legacy import name; the separate PyPI package `fitz` is unrelated and can break the import, so it must be uninstalled and `pymupdf` reinstalled with `--force-reinstall`.
- **How we know:** Used: https://x.com/termuxSolutions/status/2122821450604204143
- **Sources:** pymupdf.readthedocs.io/en/latest/installation.html; pypi.org/project/fitz, pypi.org/project/PyMuPDF
- **Used:** https://x.com/termuxSolutions/status/2122821450604204143
- **Branch:** 5.6 Termux and Android Linux
