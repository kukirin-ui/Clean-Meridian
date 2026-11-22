# What CORS is and why browsers enforce it
- **Question:** What is CORS and why do browsers block JavaScript from reading responses from another domain?
- **Also asked as:** What is CORS and why does the browser block cross-origin responses?; Why can't my JavaScript read the response from another domain?; CORS error: Access to fetch at ... from origin ... has been blocked by CORS policy
- **Answer:** CORS is a server-controlled opt-in mechanism using HTTP headers, primarily `Access-Control-Allow-Origin`, that lets an API explicitly tell the browser which frontend origins may read its responses. By default, browsers enforce the Same-Origin Policy (SOP), so JavaScript on `https://app.example.com` cannot read responses from a different origin such as `https://api.other.com`; for non-simple requests like `POST` with `application/json` or `Authorization` headers, the browser first sends an `OPTIONS` preflight request to check permissions.
- **Problem:** What CORS (Cross-Origin Resource Sharing) is and why a browser blocks JavaScript from reading responses from another domain.
- **Steps:**
  1. Understand that by default, web browsers enforce the Same-Origin Policy (SOP): JavaScript running on `https://app.example.com` cannot read responses from a different origin (different scheme, domain, or port, such as `https://api.other.com`) so a malicious webpage cannot silently read your logged-in bank or email data.
  2. Recognize that CORS is a server-controlled opt-in mechanism using HTTP headers—primarily `Access-Control-Allow-Origin`—that lets an API explicitly tell the browser which frontend origins may read its responses.
  3. For non-simple requests (such as `POST` with `application/json` or `Authorization` headers), the browser first sends an `OPTIONS` preflight request to check permissions.
  4. Configure `Access-Control-Allow-Origin` on the backend server so the API explicitly allows the frontend origin (e.g., respond with `Access-Control-Allow-Origin: https://ui.example.com` when `https://ui.example.com` calls `https://api.example.com`).
- **Verify:** Is CORS enforced by the web browser or by command-line tools like `curl`? (By the web browser)
- **Why it works:** CORS is enforced only by browsers, not by command-line tools like `curl`, because CORS is a browser-side security mechanism; the `Access-Control-Allow-Origin` header on the server explicitly grants the browser permission for a given frontend origin to read the response.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Example:** When `https://ui.example.com` calls `https://api.example.com`, the API responds with `Access-Control-Allow-Origin: https://ui.example.com` so the browser exposes the JSON response to JavaScript.
- **Common mistakes:** Thinking CORS is a bug in frontend code or trying to fix it with browser extensions instead of configuring `Access-Control-Allow-Origin` on the backend server (tools like `curl` ignore CORS because CORS is enforced only by browsers).
- **Check yourself:** Is CORS enforced by the web browser or by command-line tools like `curl`? (By the web browser)
- **Sources:** MDN Web Docs, "Cross-Origin Resource Sharing (CORS)", https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS, 2026; WHATWG, "Fetch Living Standard — CORS protocol", https://fetch.spec.whatwg.org/#http-cors-protocol, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
