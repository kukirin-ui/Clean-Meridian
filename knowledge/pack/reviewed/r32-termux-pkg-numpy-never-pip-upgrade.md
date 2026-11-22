# R32. Termux: never `pip install --upgrade pip` / never compile numpy
- **Problem:** Fresh Termux Python env burns 40+ minutes on build errors after `pip install --upgrade pip` or `pip install numpy`.
- **Symptoms:** pip tries to compile numpy from source; wheels missing; clang/fortran errors; pip itself breaks.
- **Steps:**
  1. Do **not** run `pip install --upgrade pip`.
  2. Install binary packages from Termux: `pkg install python-pip python-numpy python-psutil` (add other `python-*` pkgs the same way).
  3. Only use pip for pure-Python packages that have no `pkg` equivalent.
- **Why it works:** Termux ships prebuilt Python extension packages matched to its ABI; forcing pip to compile skips those and hits missing headers/toolchains.
- **Verify:** `python -c "import numpy; print(numpy.__version__)"` works immediately after `pkg install`.
- **Sources:** Termux wiki — Python; termux-packages `python-numpy`
- **Fixed by:** termuxSolutions (X Presence)
- **Used:** https://x.com/termuxSolutions/status/2109914338823668037
- **Branch:** 5.6 Termux and Android Linux
