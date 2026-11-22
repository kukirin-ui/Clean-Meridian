# How pipes and redirection work in Linux
- **Question:** How do pipes and redirection work in Linux?
- **Also asked as:** how do pipes and redirection work in Linux; what does | > >> < 2>&1 do; how do I redirect stdout and stderr to a file
- **Answer:** Every Linux process opens three standard file descriptors: 0 (stdin) for input, 1 (stdout) for normal output, and 2 (stderr) for diagnostic errors. A pipe (cmd1 | cmd2) connects cmd1's stdout directly into cmd2's stdin in memory without temporary files. Redirection sends streams to files: > file overwrites file with stdout, >> file appends stdout to file, < file reads stdin from file, 2> err.log saves stderr, and > all.log 2>&1 merges both stdout and stderr into all.log.
- **Problem:** How |, >, >>, <, and 2>&1 connect command input, standard output, and error streams.
- **Steps:**
  1. Recall that every Linux process opens three standard file descriptors: 0 (stdin) for input, 1 (stdout) for normal output, and 2 (stderr) for diagnostic errors.
  2. Use a pipe to connect cmd1's stdout directly into cmd2's stdin in memory without temporary files: cmd1 | cmd2.
  3. Use redirection to send streams to files: > file overwrites file with stdout, >> file appends stdout to file, < file reads stdin from file, 2> err.log saves stderr, and > all.log 2>&1 merges both stdout and stderr into all.log.
  4. Example: grep -i "error" /var/log/syslog | sort | uniq -c > summary.txt filters error lines, sorts them, counts duplicates, and writes the result to summary.txt.
- **Verify:** Which redirection operator appends standard output to a file without overwriting existing contents? (>>)
- **Why it works:** The pipe connects cmd1's stdout directly into cmd2's stdin in memory without temporary files, and redirection sends streams to files as described by the file descriptors 0, 1, and 2.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
- **Example:** `grep -i "error" /var/log/syslog | sort | uniq -c > summary.txt` filters error lines, sorts them, counts duplicates, and writes the result to `summary.txt`.
- **Common mistakes:** Writing `cat file.txt > file.txt` to filter a file in place—the shell truncates `file.txt` to 0 bytes before `cat` even reads it.
- **Check yourself:** Which redirection operator appends standard output to a file without overwriting existing contents? (`>>`)
- **Sources:** GNU Bash Reference Manual, "Redirections" and "Pipelines", https://www.gnu.org/software/bash/manual/bash.html#Redirections, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
