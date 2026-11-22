# M03. Parallel Console: variables, functions or folder lost between runs
- **Question:** Why do variables, functions or folder changes disappear between Parallel Console runs?
- **Also asked as:** variables lost between runs in Meridian Parallel Console; cd not persisting across Parallel Console runs; export, functions or aliases gone in next Run
- **Answer:** Each Parallel Console session keeps its shell state in `~/.meridian/sessions/<id>.sh`, so `cd`, `export`, functions and aliases set in one Run are restored in the next Run when using Parallel 2.4.3 or later. To start over, use Console menu (☰) > Reset shell.
- **Problem:** `cd`, `export`, functions or aliases from one Run are gone in the next Run.
- **Symptoms:** `pwd` prints the home folder again; a variable set before is empty.
- **Steps:**
  1. Use Parallel 2.4.3 or later: each Console session keeps its shell state in `~/.meridian/sessions/<id>.sh`.
  2. Check the folder chip in the Console header; it shows the session's current folder.
  3. Session 2 has its own shell; switch back with the session menu.
  4. To start over: Console menu (☰) > Reset shell.
- **Verify:** Run `x=1; cd /tmp`, then `echo $x; pwd` prints `1` and `/tmp`.
- **Why it works:** Every Run is a new bash started by Termux; the session file is restored before and saved after each run.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/parallel/web/index.html (Console sessions, ~/.meridian/sessions, Reset shell)) on 2026-11-22. Not run on a phone for this check.
- **Sources:** Meridian Family README 2.4.3.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
