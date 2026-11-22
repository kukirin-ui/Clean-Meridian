# How rate limiting and exponential backoff work
- **Question:** How do API rate limits (429 Too Many Requests) work and how do clients retry transient failures safely with exponential backoff and jitter?
- **Also asked as:** How do I handle 429 Too Many Requests in my API client?; What is exponential backoff with jitter?; Why does my API client fail with 429 Too Many Requests?
- **Answer:** APIs enforce rate limits (e.g., 60 requests per minute) and reject over-quota requests with `429 Too Many Requests`, often with a `Retry-After` header giving the seconds to wait. Retry with exponential backoff and jitter: double the wait after each failed attempt (1 s, 2 s, 4 s, 8 s... up to a maximum cap) and add a random jitter offset so clients do not retry in lockstep. Only retry idempotent or transient errors (`429`, `502`, `503`, `504`); never retry `400` or `401`.
- **Problem:** API rate limits (`429 Too Many Requests`) cause rejections; retrying immediately in a tight loop worsens outages.
- **Steps:**
  1. Understand that APIs enforce rate limits (such as 60 requests per minute) to prevent overload and abuse.
  2. When you exceed the quota, the server rejects requests with `429 Too Many Requests` and often includes a `Retry-After` header stating how many seconds to wait.
  3. Do not retry immediately in a tight loop; this worsens outages.
  4. Use exponential backoff with jitter: double the wait delay after each failed attempt (`1 s, 2 s, 4 s, 8 s...` up to a maximum cap) and add a random jitter offset so thousands of clients do not retry at the exact same millisecond.
  5. Only retry idempotent or transient errors (`429`, `502`, `503`, `504`); never retry `400` or `401`.
  6. If an API returns `429` with `Retry-After: 5`, sleep 5 seconds before retrying.
  7. If no `Retry-After` header is present, wait a random time between 0 and `min(cap, 2^attempt)` seconds (full jitter).
- **Verify:** Which HTTP response header tells a client how many seconds to wait after a `429 Too Many Requests` response? (`Retry-After`)
- **Why it works:** Exponential backoff with jitter reduces collision of retries across many clients, and the `Retry-After` header lets the client honor the server's suggested wait time instead of guessing.
- **How we know:** Not recorded in the card.
- **Open:** The card gives no maximum cap value for the backoff, only 'up to a maximum cap'. The card gives no concrete maximum attempt cap, only warns against retrying infinitely.
- **Kind:** reference
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Example:** If an API returns `429` with `Retry-After: 5`, sleep 5 seconds before retrying; if no `Retry-After` header is present, wait a random time between 0 and `min(cap, 2^attempt)` seconds (full jitter).
- **Common mistakes:** Retrying infinitely without a maximum attempt cap, or retrying `400 Bad Request` / `403 Forbidden` responses that will never succeed unchanged.
- **Check yourself:** Which HTTP response header tells a client how many seconds to wait after a `429 Too Many Requests` response? (`Retry-After`)
- **Sources:** IETF RFC 6585, "Additional HTTP Status Codes (429 Too Many Requests)", https://www.rfc-editor.org/rfc/rfc6585, 2012; AWS Architecture Blog, "Exponential Backoff And Jitter", https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/, 2015.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
