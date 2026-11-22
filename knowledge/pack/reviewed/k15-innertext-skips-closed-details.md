# K15. A test cannot find text that is on the page
- **Problem:** `innerText` returns only what is shown. Text inside a closed `<details>`, or hidden by CSS, is left out.
- **Symptoms:** A test fails on text you can see in the source; it passes once the section is opened.
- **Steps:**
  1. Use `textContent` when the test is about content, `innerText` when it is about what the user sees.
  2. Or open the section first.
- **Why it works:** `innerText` follows rendering; `textContent` follows the document.
- **Verify:** The test finds the text with the section closed.
- **Tested:** found and fixed in the build workspace only (automated tests), not yet on a phone
- **Sources:** Meridian Family build sessions, October to November 2026
- **Branch:** 8.1 Visual arts and design
