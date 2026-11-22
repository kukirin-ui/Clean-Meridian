# T09. Python: ModuleNotFoundError for cv2, PIL, yaml, sklearn ...
- **Problem:** The import name differs from the package name, so `pip install cv2` fails or installs nothing.
- **Symptoms:** `ModuleNotFoundError: No module named 'cv2'` (or PIL, yaml, sklearn, bs4).
- **Steps:**
  1. Map the import to its package: cv2 → opencv-python (Termux: `pkg install -y opencv-python`), PIL → pillow (`pkg install -y python-pillow`), yaml → pyyaml, sklearn → scikit-learn, bs4 → beautifulsoup4.
  2. Prefer the Termux package when one exists (`pkg search python-NAME`); compiled wheels often fail to build on the phone.
  3. Otherwise `pip install PACKAGE`.
- **Why it works:** pip installs by distribution name; Python imports by module name.
- **Verify:** `python -c "import cv2; print(cv2.__version__)"` prints a version.
- **Sources:** PyPI package pages; Parallel auto-fix rule (pip names, Termux prebuilt wheels); see also R32.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.2 Statistics, probability, and data science
