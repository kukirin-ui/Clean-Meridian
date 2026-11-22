# T03. C/C++ build in Termux: fatal error: 'xxx.h' file not found
- **Question:** How do I fix 'fatal error: 'zlib.h' file not found' when building a C/C++ project in Termux?
- **Also asked as:** clang fatal error: 'openssl/ssl.h' file not found; curl/curl.h file not found Termux; sqlite3.h png.h missing Termux build
- **Answer:** A Termux library header is missing, so clang fails with 'fatal error: 'xxx.h' file not found'. Install the package that ships the header with `pkg install -y zlib` (or openssl, libcurl, libsqlite, libpng ...), then rebuild; for CMake projects delete the build folder first so it finds the new library.
- **Problem:** clang stops because a library header is missing.
- **Symptoms:** `fatal error: 'zlib.h' file not found` (or openssl/ssl.h, curl/curl.h, sqlite3.h, png.h).
- **Steps:**
  1. Find which package ships the header: `pkg search zlib` (Termux has no separate -dev packages; the header comes with the library).
  2. Install it: `pkg install -y zlib` (openssl, libcurl, libsqlite, libpng ...).
  3. Build again. For CMake projects, delete the build folder first so it finds the new library.
- **Verify:** `ls $PREFIX/include/zlib.h` exists and the compile passes that line.
- **Why it works:** Termux packages include their headers in $PREFIX/include, which clang searches by default.
- **How we know:** Not recorded in the card.
- **Sources:** Termux wiki, Building packages; Parallel auto-fix rule (headers mapped to packages).
- **Fixed by:** Meridian Family 2.4.3 (from Parallel's fix rules)
- **Used:** UNFILLED
- **Branch:** 5.6 Termux and Android Linux
