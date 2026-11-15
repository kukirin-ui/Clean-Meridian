# How to compress and extract archives
- **Kind:** method
- **Branch:** 5.6 Termux and Android Linux
- **Problem:** You want to pack files into a `.tar.gz` or `.zip` archive or extract an archive in Termux.
- **Steps:**
  1. Install archive utilities if needed: `pkg install tar gzip zip unzip`.
  2. Create a compressed `.tar.gz` archive from a folder: `tar -czf backup.tar.gz myfolder/`.
  3. Extract a `.tar.gz` archive into the current directory: `tar -xzf backup.tar.gz`.
  4. Create a `.zip` archive recursively: `zip -r backup.zip myfolder/`.
  5. Extract a `.zip` archive into a clean subfolder: `unzip backup.zip -d extracted/`.
- **Why it works:** `tar` bundles directory trees preserving Unix permissions, `gzip` compresses the stream, and `zip`/`unzip` handle cross-platform Windows/Android archives.
- **Stop when:** `ls -lh` shows the created archive or the extracted files inside `extracted/`.
- **Common mistakes:** Running `zip backup.zip myfolder/` without `-r`, which creates an empty folder entry without its files, or extracting a messy zip without `-d` into your home directory.
- **Sources:** GNU tar Manual, https://www.gnu.org/software/tar/manual/tar.html, 2026; Info-ZIP `unzip(1)` Manual, http://infozip.sourceforge.net/UnZip.html, 2026.
- **As of:** 2026-11
- **Source check:** partly checked on 2026-11-15: 1 of 2 links opened; the rest block automated browsers
- **Area:** termux
