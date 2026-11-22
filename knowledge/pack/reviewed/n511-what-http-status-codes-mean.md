# What HTTP status codes mean
- **Question:** What do HTTP status codes 2xx, 3xx, 4xx, and 5xx mean and how do I diagnose common response codes?
- **Also asked as:** What does HTTP status code 401 mean?; What does 403 Forbidden mean vs 401?; How do I diagnose HTTP response codes?
- **Answer:** HTTP status codes are grouped by their first digit: 2xx Success (200 OK, 201 Created, 204 No Content), 3xx Redirection (301 Moved Permanently, 302 Found, 304 Not Modified), 4xx Client Error (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests), and 5xx Server Error (500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable). A 401 means you need valid credentials, while a 403 means the server knows who you are but denies access to that resource; retrying 400 or 404 without fixing the request will not help.
- **Problem:** What 2xx, 3xx, 4xx, and 5xx HTTP status codes mean and how to diagnose common response codes.
- **Steps:**
  1. Every HTTP response begins with a three-digit status code grouped by its first digit.
  2. Read the first digit to determine the class: `2xx` (Success) means the request succeeded (`200 OK`, `201 Created`, `204 No Content`).
  3. Read the first digit to determine the class: `3xx` (Redirection) tells the client to look elsewhere (`301 Moved Permanently`, `302 Found`, `304 Not Modified`).
  4. Read the first digit to determine the class: `4xx` (Client Error) means the client sent an invalid, unauthorized, or missing request (`400 Bad Request`, `401 Unauthorized`—missing/invalid login, `403 Forbidden`—authenticated but lacks permission, `404 Not Found`, `429 Too Many Requests`).
  5. Read the first digit to determine the class: `5xx` (Server Error) means the server failed to fulfill a valid request (`500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`).
  6. For a `401`, provide valid credentials; for a `403`, the server knows who you are but denies access to that resource.
  7. Do not retry `400` or `404` client errors without fixing the request.
- **Verify:** Which status code class (`2xx`, `3xx`, `4xx`, or `5xx`) indicates that the fault lies on the server side rather than the client's request? (`5xx`)
- **Why it works:** Every HTTP response begins with a three-digit status code grouped by its first digit, and the class of that first digit determines whether the fault lies with the client's request or the server's fulfillment.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Example:** Receiving `401` means you need valid credentials, whereas `403` means the server knows who you are but denies access to that resource.
- **Common mistakes:** Confusing `401 Unauthorized` (authentication required) with `403 Forbidden` (authorization denied), or retrying `400`/`404` client errors without fixing the request.
- **Check yourself:** Which status code class (`2xx`, `3xx`, `4xx`, or `5xx`) indicates that the fault lies on the server side rather than the client's request? (`5xx`)
- **Sources:** IETF RFC 9110, "HTTP Semantics — Status Codes", https://www.rfc-editor.org/rfc/rfc9110#section-15, 2022; MDN Web Docs, "HTTP response status codes", https://developer.mozilla.org/en-US/docs/Web/HTTP/Status, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
