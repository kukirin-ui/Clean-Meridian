# T11. Permission denied running a script from /sdcard or ~/storage
- **Problem:** A script or binary in shared storage will not execute even with chmod.
- **Symptoms:** `bash: /sdcard/run.sh: Permission denied`; chmod +x has no effect.
- **Steps:**
  1. Shared storage is mounted without execute rights on Android; this cannot be changed without root.
  2. Run scripts through the shell instead: `bash /sdcard/run.sh`.
  3. For binaries, copy them into Termux home first: `cp /sdcard/tool ~/ && chmod +x ~/tool && ~/tool`.
- **Why it works:** Android mounts shared storage noexec; Termux home is app storage where execute is allowed.
- **Verify:** `bash /sdcard/run.sh` runs, or `~/tool --version` prints.
- **Sources:** Android storage documentation; Termux wiki, Internal and external storage; Parallel auto-fix rule.
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
