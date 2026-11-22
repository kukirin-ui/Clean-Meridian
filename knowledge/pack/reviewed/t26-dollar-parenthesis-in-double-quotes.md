# T26. echo of a line with $(NAME) writes nothing or runs a command
- **Question:** Why does echo of a line with $(NAME) write nothing or run a command?
- **Also asked as:** echo of a line with $(NAME) writes nothing or runs a command; Makefile line with $(CONFIG_X) destroyed before it reaches the file; command not found for a name that was meant as text
- **Answer:** Inside double quotes the shell replaces $(...) with the output of that command, so a Makefile line such as `dtb-$(CONFIG_X) += file.dtb` is destroyed before it reaches the file. Use single quotes for text that must stay as written: `echo 'dtb-$(CONFIG_ARCH_MSM8996) += g0335d.dtb' >> Makefile`.
- **Problem:** Inside double quotes the shell replaces $(...) with the output of that command. A Makefile line such as `dtb-$(CONFIG_X) += file.dtb` is destroyed before it reaches the file.
- **Symptoms:** The line in the file is missing its $(...) part; "command not found" for a name that was meant as text.
- **Steps:**
  1. Use single quotes for text that must stay as written: `echo 'dtb-$(CONFIG_ARCH_MSM8996) += g0335d.dtb' >> Makefile`.
  2. Check the file: `tail -n 1 Makefile`.
- **Verify:** `tail -n 1 FILE` shows the line exactly as typed.
- **Why it works:** Single quotes switch off every replacement; double quotes only switch off word splitting.
- **How we know:** Tested: found and fixed while building a kernel in the build workspace only (automated tests), not yet on a phone
- **Tested:** found and fixed while building a kernel in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
