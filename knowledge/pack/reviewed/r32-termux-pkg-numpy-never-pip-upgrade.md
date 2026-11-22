# R32. Termux: never `pip install --upgrade pip` / never compile numpy
- **Question:** Why does Termux Python burn 40+ minutes on build errors after `pip install --upgrade pip` or `pip install numpy`?
- **Also asked as:** pip install --upgrade pip breaks Termux; pip install numpy compile error Termux; Termux numpy build error 40 minutes
- **Answer:** Do not run `pip install --upgrade pip` and do not let pip compile numpy. Install prebuilt Termux packages with `pkg install python-pip python-numpy python-psutil` (add other `python-*` pkgs the same way), and only use pip for pure-Python packages that have no `pkg` equivalent.
- **Problem:** Fresh Termux Python env burns 40+ minutes on build errors after `pip install --upgrade pip` or `pip install numpy`.
- **Symptoms:** pip tries to compile numpy from source; wheels missing; clang/fortran errors; pip itself breaks.
- **Steps:**
  1. Do **not** run `pip install --upgrade pip`.
  2. Install binary packages from Termux: `pkg install python-pip python-numpy python-psutil` (add other `python-*` pkgs the same way).
  3. Only use pip for pure-Python packages that have no `pkg` equivalent.
- **Verify:** `python -c "import numpy; print(numpy.__version__)"` works immediately after `pkg install`.
- **Why it works:** Termux ships prebuilt Python extension packages matched to its ABI; forcing pip to compile skips those and hits missing headers/toolchains.
- **How we know:** Fixed by: termuxSolutions (X Presence); Used: https://x.com/termuxSolutions/status/2109914338823668037
- **Sources:** Termux wiki — Python; termux-packages `python-numpy`
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2109914338823668037
- **Branch:** 5.6 Termux and Android Linux
