# K08. C and C++: strcpy into a fixed buffer overflows it
- **Problem:** `strcpy` copies until the end of the source, whatever the size of the destination. Longer input overwrites the memory after the buffer.
- **Symptoms:** A crash with long input; "stack smashing detected"; clang's analyzer: "Call to function 'strcpy' is insecure".
- **Steps:**
  1. Limit the copy: `snprintf(buf, sizeof buf, "%s", src);`.
  2. In C++ use `std::string`.
  3. The same applies to `strcat`, `sprintf` and `gets`.
- **Why it works:** A copy that knows the destination size cannot write past it.
- **Verify:** `clang --analyze -Xclang -analyzer-checker=security.insecureAPI.strcpy file.c` reports nothing; long input no longer crashes.
- **Tested:** the analyzer run on this exact case in the build workspace only (automated tests), not yet on a phone
- **Sources:** CWE-120; clang static analyzer documentation
- **Branch:** 5.1 Computer and information sciences
