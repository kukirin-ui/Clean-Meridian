# How to download a file with curl or wget
- **Question:** How do I download a file with curl or wget in Termux?
- **Also asked as:** download file with curl in Termux; download file with wget on Android; curl -fSL -o archive.zip not working
- **Answer:** Install curl or wget with `pkg install curl` or `pkg install wget`, then download with `curl -fSL -o archive.zip "https://example.com/archive.zip"` (or `wget -O archive.zip "https://example.com/archive.zip"`). The `-L` flag makes curl follow HTTP 301/302 redirects, `-f` prevents saving HTTP 404/500 error pages as files, and `-o` sets the output filename.
- **Problem:** You want to download a file from an HTTP or HTTPS URL directly into Termux.
- **Steps:**
  1. Install `curl` or `wget`: `pkg install curl` or `pkg install wget`.
  2. Download with `curl`, following redirects and failing visibly on HTTP errors: `curl -fSL -o archive.zip "https://example.com/archive.zip"`.
  3. Or download with `wget`: `wget -O archive.zip "https://example.com/archive.zip"`.
  4. Verify that the downloaded file is valid and not an HTML error page by checking `file archive.zip` and `ls -lh archive.zip`.
- **Verify:** `curl` or `wget` exits with status 0 and `file` confirms the expected file format.
- **Why it works:** `-L` tells `curl` to follow HTTP 301/302 redirects (used by GitHub releases and CDNs), `-f` prevents saving HTTP 404/500 error pages as files, and `-o` sets the output filename.
- **How we know:** Not recorded in the card.
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Stop when:** `curl` or `wget` exits with status 0 and `file` confirms the expected file format.
- **Common mistakes:** Omitting `-L` in `curl`, which saves a tiny 0-byte or redirect stub instead of the actual release file.
- **Sources:** curl Documentation, `curl(1)` man page, https://curl.se/docs/manpage.html, 2026; GNU Wget Manual, https://www.gnu.org/software/wget/manual/wget.html, 2026.
- **As of:** 2026-11
- **Source check:** partly checked on 2026-11-15: 1 of 2 links opened; the rest block automated browsers
