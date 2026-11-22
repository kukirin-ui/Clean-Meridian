# M03. Parallel Console: variables, functions or folder lost between runs
- **Problem:** `cd`, `export`, functions or aliases from one Run are gone in the next Run.
- **Symptoms:** `pwd` prints the home folder again; a variable set before is empty.
- **Steps:**
  1. Use Parallel 2.4.3 or later: each Console session keeps its shell state in `~/.meridian/sessions/<id>.sh`.
  2. Check the folder chip in the Console header; it shows the session's current folder.
  3. Session 2 has its own shell; switch back with the session menu.
  4. To start over: Console menu (☰) > Reset shell.
- **Why it works:** Every Run is a new bash started by Termux; the session file is restored before and saved after each run.
- **Verify:** Run `x=1; cd /tmp`, then `echo $x; pwd` prints `1` and `/tmp`.
- **Sources:** Meridian Family README 2.4.3.
- **Fixed by:** Meridian Family 2.4.3 build notes
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
