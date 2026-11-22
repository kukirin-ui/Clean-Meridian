# K08. C and C++: strcpy into a fixed buffer overflows it
- **Question:** How do I fix a strcpy buffer overflow in C or C++?
- **Also asked as:** strcpy buffer overflow; insecure strcpy clang warning; stack smashing detected strcpy
- **Answer:** strcpy copies the source until its null terminator without checking the destination size, so long input overwrites memory after the buffer and can crash the program or trigger "stack smashing detected". Fix it by limiting the copy to the destination size with `snprintf(buf, sizeof buf, "%s", src);`, or use `std::string` in C++; the same applies to `strcat`, `sprintf` and `gets`.
- **Problem:** `strcpy` copies until the end of the source, whatever the size of the destination. Longer input overwrites the memory after the buffer.
- **Symptoms:** A crash with long input; "stack smashing detected"; clang's analyzer: "Call to function 'strcpy' is insecure".
- **Steps:**
  1. Limit the copy: `snprintf(buf, sizeof buf, "%s", src);`.
  2. In C++ use `std::string`.
  3. The same applies to `strcat`, `sprintf` and `gets`.
- **Verify:** `clang --analyze -Xclang -analyzer-checker=security.insecureAPI.strcpy file.c` reports nothing; long input no longer crashes.
- **Why it works:** A copy that knows the destination size cannot write past it.
- **How we know:** Tested: the analyzer run on this exact case in the build workspace only (automated tests), not yet on a phone. Sources: CWE-120; clang static analyzer documentation.
- **Open:** The card says the clang analyzer run was tested only in the build workspace and not yet on a phone, so phone-specific verification is not recorded.
- **Tested:** the analyzer run on this exact case in the build workspace only (automated tests), not yet on a phone
- **Sources:** CWE-120; clang static analyzer documentation
- **Branch:** 5.1 Computer and information sciences
