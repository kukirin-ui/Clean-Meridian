# D01. Termux broken after Android 17 update (LD_LIBRARY_PATH in ~/.bashrc)
- **Question:** How do I fix Termux broken after Android 17 update with LD_LIBRARY_PATH in ~/.bashrc?
- **Also asked as:** Termux won't start after Android 17 update; CANNOT LINK EXECUTABLE library not found Termux; export LD_LIBRARY_PATH=/vendor/lib64 Termux broken
- **Answer:** A leftover `export LD_LIBRARY_PATH=/vendor/lib64` line in ~/.bashrc makes the linker pick the wrong libraries, so Termux exits immediately or fails with `CANNOT LINK EXECUTABLE ... library "..." not found`. Remove that line with `sed -i '/LD_LIBRARY_PATH=\/vendor\/lib64/d' .bashrc` (or delete it by hand), then reopen Termux; for OpenCL use `pkg install opencl-vendor-driver ocl-icd clinfo` and never export LD_LIBRARY_PATH globally.
- **Problem:** Termux won't start properly or commands fail after the Android 17 update; the session exits right away, or you get `CANNOT LINK EXECUTABLE ... library "..." not found` errors, usually caused by an `export LD_LIBRARY_PATH=/vendor/lib64` line in ~/.bashrc left over from OpenCL setup.
- **Symptoms:** the session exits right away, or you get `CANNOT LINK EXECUTABLE ... library "..." not found` errors
- **Steps:**
  1. Close all Termux sessions, long-press the Termux icon and tap **Failsafe** (or long-press "New session" in the drawer).
  2. cd /data/data/com.termux/files/home && grep -n LD_LIBRARY_PATH .bashrc
  3. sed -i '/LD_LIBRARY_PATH=\/vendor\/lib64/d' .bashrc (or delete the line by hand), then exit and reopen Termux.
  4. For OpenCL: `pkg install opencl-vendor-driver ocl-icd clinfo`. Don't export LD_LIBRARY_PATH globally. If one tool really needs it, set it for that one command only: `LD_LIBRARY_PATH=/vendor/lib64 clinfo`.
- **Verify:** Termux opens normally, `ls` and `pkg` work, and `echo $LD_LIBRARY_PATH` prints nothing.
- **Why it works:** Termux binaries use DT_RUNPATH; a global LD_LIBRARY_PATH makes the linker pick the wrong libs. Failsafe runs /system/bin/sh, so it skips the broken dotfile.
- **How we know:** Fixed by: XDA bot (termuxSolutions), confirmed by Alen. Used: XDA reply, confirmed by Alen (post link not on file).
- **Sources:** https://wiki.termux.com/wiki/Recover_a_broken_environment , https://github.com/termux/termux-packages/wiki/Termux-execution-environment , https://github.com/termux/termux-packages/blob/master/packages/opencl-vendor-driver/build.sh
- **Fixed by:** XDA bot (termuxSolutions), confirmed by Alen
- **Used:** XDA reply, confirmed by Alen (post link not on file)
- **Branch:** 5.5 Windows configuration and administration
