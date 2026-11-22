# How HTTP requests and responses work
- **Question:** How do HTTP requests and responses work, and what do GET, POST, PUT, PATCH, and DELETE do?
- **Also asked as:** What do GET, POST, PUT, PATCH, DELETE do?; Which HTTP method does a partial update?; How do HTTP requests and responses work?
- **Answer:** HTTP is a stateless request-response protocol: a client sends a request containing a method, target path, headers, and an optional body, and the server returns a status code, response headers, and an optional body. Use GET to retrieve a resource without modifying server state (safe and idempotent), POST to create a new resource or submit data for processing, PUT to replace an entire existing resource at a known URL, PATCH to apply a partial update to specific fields, and DELETE to remove a resource. For example, sending GET /users/42 reads user 42, while PATCH /users/42 with JSON {"role": "editor"} updates only the role field.
- **Problem:** How an HTTP client and server exchange messages and what the core HTTP methods (GET, POST, PUT, PATCH, DELETE) do.
- **Steps:**
  1. Recall that HTTP is a stateless request-response protocol.
  2. Send a request containing a method, target path, headers, and an optional body.
  3. Receive a response containing a status code, response headers, and an optional body.
  4. Use GET to retrieve a resource without modifying server state; it must be safe and idempotent.
  5. Use POST to create a new resource or submit data for processing.
  6. Use PUT to replace an entire existing resource at a known URL.
  7. Use PATCH to apply a partial update to specific fields.
  8. Use DELETE to remove a resource.
  9. Avoid sending sensitive data or state-changing actions inside GET query strings, which browsers, crawlers, and caches can prefetch or replay automatically.
  10. Send GET /users/42 to read user 42, and PATCH /users/42 with JSON {"role": "editor"} to update only the role field.
- **Why it works:** HTTP is defined as a stateless request-response protocol, so each client message carries a method, path, headers, and optional body, and each server reply carries a status code, response headers, and optional body; the method semantics (GET safe/idempotent retrieval, POST creation/processing, PUT full replacement, PATCH partial update, DELETE removal) follow directly from that request-response structure.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Example:** Sending `GET /users/42` reads user 42, while `PATCH /users/42` with JSON `{"role": "editor"}` updates only the `role` field.
- **Common mistakes:** Sending sensitive data or state-changing actions inside `GET` query strings, which browsers, crawlers, and caches can prefetch or replay automatically.
- **Check yourself:** Which HTTP method applies a partial modification to an existing resource rather than replacing the whole resource? (`PATCH`)
- **Sources:** IETF RFC 9110, "HTTP Semantics", https://www.rfc-editor.org/rfc/rfc9110, 2022; MDN Web Docs, "HTTP request methods", https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
