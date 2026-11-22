# K15. A test cannot find text that is on the page
- **Question:** Why does a test fail to find text that is on the page when using innerText?
- **Also asked as:** test fails on text visible in source but innerText can't find it; innerText returns only visible text in closed details; textContent vs innerText in tests
- **Answer:** Use `textContent` when the test is about content, `innerText` when it is about what the user sees; alternatively open the section first. `innerText` follows rendering, so text inside a closed `<details>` or hidden by CSS is left out, while `textContent` follows the document.
- **Problem:** `innerText` returns only what is shown. Text inside a closed `<details>`, or hidden by CSS, is left out.
- **Symptoms:** A test fails on text you can see in the source; it passes once the section is opened.
- **Steps:**
  1. Use `textContent` when the test is about content, `innerText` when it is about what the user sees.
  2. Or open the section first.
- **Verify:** The test finds the text with the section closed.
- **Why it works:** `innerText` follows rendering; `textContent` follows the document.
- **How we know:** Tested: found and fixed in the build workspace only (automated tests), not yet on a phone
- **Tested:** found and fixed in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 8.1 Visual arts and design
