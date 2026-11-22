# How to filter and transform text with grep, sed, and awk
- **Question:** How do I filter and transform text with grep, sed, and awk?
- **Also asked as:** how to filter lines in a log file; how to replace text in a file with sed; how to extract columns from a CSV with awk
- **Answer:** Use `grep -Ein "failed|timeout" app.log` to filter matching lines, `sed 's/http:/https:/g' urls.txt` to substitute text patterns, and `awk -F',' '{print $1, $3}' data.csv` to extract or sum whitespace/delimited columns. Combine them in a pipeline such as `grep "200" access.log | awk '{print $1}' | sort -u`.
- **Problem:** You want to search lines, substitute text patterns, or extract columns from logs and CSVs on the command line.
- **Steps:**
  1. Filter matching lines with `grep`: `grep -Ein "failed|timeout" app.log` (`-E` extended regex, `-i` ignore case, `-n` line numbers).
  2. Find-and-replace text with `sed`: `sed 's/http:/https:/g' urls.txt` (test output first; use `sed -i.bak` only after verifying).
  3. Extract or sum whitespace/delimited columns with `awk`: `awk -F',' '{print $1, $3}' data.csv` (`-F','` sets comma delimiter; `$1` and `$3` print columns 1 and 3).
  4. Combine them in a pipeline: `grep "200" access.log | awk '{print $1}' | sort -u`.
- **Verify:** Stop when the pipeline outputs the exact filtered lines, replacements, or columns needed.
- **Why it works:** `grep` filters lines by regex, `sed` applies stream-editing substitutions line by line, and `awk` splits each line into numbered fields (`$1`, `$2`, ..., `$NF`).
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.9 Cybersecurity (defense-first, authorized offense)
- **Stop when:** The pipeline outputs the exact filtered lines, replacements, or columns needed.
- **Common mistakes:** Using `sed -i` directly without testing on stdout first, or using `awk` without `-F` on comma- or colon-delimited files (default delimiter is whitespace).
- **Sources:** GNU Grep Manual, https://www.gnu.org/software/grep/manual/grep.html, 2026; GNU Awk User's Guide, https://www.gnu.org/software/gawk/manual/gawk.html, 2026.
- **As of:** 2026-11
- **Source check:** not confirmed: the site blocks automated browsers, so the link could not be opened on 2026-11-15 (not known to be dead)
