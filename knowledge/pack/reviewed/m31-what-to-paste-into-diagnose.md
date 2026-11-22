# M31. Diagnose says "No known cause" for everything
- **Question:** Why does Diagnose say "No known cause" for everything and how do I diagnose a command or code in Termux?
- **Also asked as:** Diagnose says No known cause; Diagnose only prints my own text back; Diagnose no known cause for command
- **Answer:** Diagnose only works on real failures: paste the error text (command on the first line after `$ ` if you have it), or tap Diagnose on the failed command in the Console. For a command, paste it and choose "Run it, then diagnose" so Diagnose runs it and works on the real output. For source code or a config file (Python, JavaScript, C, C++, shell, SQL, JSON, YAML, .env), paste it and it is checked as code with real tools and a list of known mistakes; nothing is run as a fix.
- **Problem:** Diagnose was given a command or source code where it expected an error. It works on what a command printed when it failed. Every result reads "No known cause"; the "fix" only prints your own text back.
- **Symptoms:** Every result reads "No known cause"; the "fix" only prints your own text back.
- **Steps:**
  1. An error: paste the error text, with the command on the first line after `$ ` if you have it. Or tap Diagnose on the failed command in the Console.
  2. A command: paste it and choose "Run it, then diagnose". Diagnose runs it and works on the real output.
  3. Source code or a config file (Python, JavaScript, C, C++, shell, SQL, JSON, YAML, .env): paste it. It is checked as code with the real tools and a list of known mistakes; nothing is run as a fix.
- **Verify:** The header reads PARALLEL DIAGNOSTIC for an error and PARALLEL CODE CHECK for code.
- **Why it works:** Each kind of input needs a different method: an error is investigated, a command must fail first, code is analysed.
- **How we know:** Checked claim by claim against the Meridian 3.0.00 source at commit e8e01a9 (apps/parallel/web/index.html (Diagnose)) on 2026-11-22. Not run on a phone for this check.
- **Open:** The card says the routing is tested in the build workspace only (automated tests), not yet on a phone, so phone behaviour is not confirmed. The card does not say what to do if the command still prints 'No known cause' after running it first.
- **Tested:** the wrong use seen on a Galaxy S26, Termux, November 2026; the routing is tested in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 5.6 Termux and Android Linux
