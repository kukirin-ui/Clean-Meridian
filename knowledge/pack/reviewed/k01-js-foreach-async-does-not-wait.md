# K01. JavaScript: forEach with an async callback returns too early
- **Problem:** `array.forEach(async ...)` starts every callback and does not wait for any of them. The function goes on, and returns, before the awaits inside have finished.
- **Symptoms:** A function returns an empty array or zero although the loop "pushes" results; data appears later.
- **Steps:**
  1. Run them one after another: `for (const id of ids) { await work(id); }`.
  2. Or all at once and wait for all: `await Promise.all(ids.map(async id => work(id)));`.
- **Why it works:** `forEach` ignores the promise each async callback returns; `for...of` with `await` and `Promise.all` do not.
- **Verify:** Log the result right after the loop: it has the items.
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** MDN: Array.prototype.forEach, Promise.all
- **Branch:** 5.3 Full-stack application engineering
