# M31. Diagnose says "No known cause" for everything
- **Problem:** Diagnose was given a command or source code where it expected an error. It works on what a command printed when it failed.
- **Symptoms:** Every result reads "No known cause"; the "fix" only prints your own text back.
- **Steps:**
  1. An error: paste the error text, with the command on the first line after `$ ` if you have it. Or tap Diagnose on the failed command in the Console.
  2. A command: paste it and choose "Run it, then diagnose". Diagnose runs it and works on the real output.
  3. Source code or a config file (Python, JavaScript, C, C++, shell, SQL, JSON, YAML, .env): paste it. It is checked as code with the real tools and a list of known mistakes; nothing is run as a fix.
- **Why it works:** Each kind of input needs a different method: an error is investigated, a command must fail first, code is analysed.
- **Verify:** The header reads PARALLEL DIAGNOSTIC for an error and PARALLEL CODE CHECK for code.
- **Tested:** the wrong use seen on a Galaxy S26, Termux, November 2026; the routing is tested in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
