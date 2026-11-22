# K01. JavaScript: forEach with an async callback returns too early
- **Question:** forEach with an async callback returns too early?
- **Also asked as:** forEach async callback doesn't wait; array.forEach async returns before completion; forEach promise not awaited
- **Answer:** Use a for...of loop with await, or Promise.all over the mapped async work: `for (const id of ids) { await work(id); }` or `await Promise.all(ids.map(async id => work(id)));`. `forEach` ignores the promise each async callback returns, so it does not wait.
- **Problem:** `array.forEach(async ...)` starts every callback and does not wait for any of them. The function goes on, and returns, before the awaits inside have finished.
- **Symptoms:** A function returns an empty array or zero although the loop "pushes" results; data appears later.
- **Steps:**
  1. Run them one after another: `for (const id of ids) { await work(id); }`.
  2. Or all at once and wait for all: `await Promise.all(ids.map(async id => work(id)));`.
- **Verify:** Log the result right after the loop: it has the items.
- **Why it works:** `forEach` ignores the promise each async callback returns; `for...of` with `await` and `Promise.all` do not.
- **How we know:** Tested: recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Tested:** recognised by the code check in the build workspace only (automated tests), not yet on a phone
- **Sources:** MDN: Array.prototype.forEach, Promise.all
- **Branch:** 5.3 Full-stack application engineering
