# How API keys and Bearer tokens authenticate requests
- **Question:** How do API keys and Bearer tokens authenticate HTTP API requests, and how should they be stored safely?
- **Also asked as:** Which HTTP header carries a Bearer token?; How do I send an API key or Bearer token with curl?; Why is embedding API keys in mobile apps or browser code a problem?
- **Answer:** Send credentials in headers over HTTPS on every request: use `X-API-Key` with the key for an API key, or `Authorization: Bearer <token>` for OAuth 2.0/JWT Bearer tokens. Never hardcode API keys or tokens in client-side JavaScript, mobile apps, or Git; load them from a secret manager (environment variables only when no better option exists, because they can leak into logs and crash dumps), and avoid query strings like `?api_key=...` because logs expose them.
- **Problem:** How API keys, OAuth Bearer tokens, and JWTs authenticate HTTP API requests and how to store them safely.
- **Steps:**
  1. Send the API key in a custom header such as `X-API-Key` followed by the key.
  2. Send a Bearer token in the standard header `Authorization: Bearer <token>`.
  3. Use `curl -H "Authorization: Bearer $API_TOKEN" https://api.example.com/v1/profile` as an example command.
  4. Never hardcode API keys or tokens in client-side frontend JavaScript or commit them to Git repositories.
  5. Load credentials from a secret manager instead; use environment variables only when no better option exists, because they can leak into logs and crash dumps.
  6. Avoid passing tokens in query strings such as `?api_key=...` where logs expose them.
- **Why it works:** HTTP is stateless, so APIs verify caller identity on every request using credentials sent in headers over HTTPS; the `Authorization: Bearer <token>` header is the standard way to present an OAuth 2.0 or JWT Bearer token, and keeping secrets out of client-side code and Git prevents extraction and exposure in logs.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Example:** `curl -H "Authorization: Bearer $API_TOKEN" https://api.example.com/v1/profile` authenticates the request without putting the token in the URL.
- **Common mistakes:** Embedding secret API keys in mobile apps or browser code (anyone can extract them) or passing tokens in query strings (`?api_key=...`) where logs expose them.
- **Check yourself:** Which standard HTTP header carries an OAuth or JWT Bearer token? (`Authorization: Bearer <token>`)
- **Sources:** IETF RFC 6750, "The OAuth 2.0 Authorization Framework: Bearer Token Usage", https://www.rfc-editor.org/rfc/rfc6750, 2012; OWASP, "REST Security Cheat Sheet", https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
