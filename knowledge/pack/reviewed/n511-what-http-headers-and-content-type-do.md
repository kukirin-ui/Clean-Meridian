# What HTTP headers and Content-Type do
- **Question:** What HTTP headers and Content-Type do?
- **Also asked as:** What header tells the server the MIME format of the request body?; Why do I get 415 Unsupported Media Type?; How do Content-Type and Accept control data formats?
- **Answer:** HTTP headers are case-insensitive `Name: Value` metadata lines sent before the message body to describe encoding, authentication, caching, and routing. `Content-Type` declares the media type of the body actually being sent (for example `application/json; charset=utf-8`, `text/html`, or `application/x-www-form-urlencoded`), and `Accept` tells the server which response formats the client understands (for example `Accept: application/json`). Sending a JSON string in a `POST` body without `Content-Type: application/json` causes the server to reject it with `415 Unsupported Media Type` or ignore fields.
- **Problem:** What HTTP headers do and how `Content-Type` and `Accept` control data formats between client and server. Sending a JSON string in a `POST` body without `Content-Type: application/json`, causing the server to reject it with `415 Unsupported Media Type` or ignore fields.
- **Symptoms:** Server rejects the request with `415 Unsupported Media Type` or ignores fields when a JSON string is sent in a `POST` body without `Content-Type: application/json`.
- **Steps:**
  1. Send a JSON payload in a `POST` request with `Content-Type: application/json` so the API server parses the body as JSON rather than plain text.
  2. Use `Accept: application/json` to tell the server which response formats the client understands.
  3. Set `Cache-Control` to instruct browsers and proxies how long a response may be cached, and set `User-Agent` to identify the client software.
- **Verify:** Which HTTP header tells the server the MIME format of the request body you are uploading? (`Content-Type`)
- **Why it works:** HTTP headers are case-insensitive `Name: Value` metadata lines sent before the message body to describe encoding, authentication, caching, and routing. `Content-Type` declares the media type of the body actually being sent, so setting `Content-Type: application/json` tells the API server to parse the body as JSON rather than plain text; `Accept` tells the server which response formats the client understands. `Cache-Control` instructs browsers and proxies how long a response may be cached, and `User-Agent` identifies the client software.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Example:** When sending a JSON payload in a `POST` request, setting `Content-Type: application/json` tells the API server to parse the body as JSON rather than plain text.
- **Common mistakes:** Sending a JSON string in a `POST` body without `Content-Type: application/json`, causing the server to reject it with `415 Unsupported Media Type` or ignore fields.
- **Check yourself:** Which HTTP header tells the server the MIME format of the request body you are uploading? (`Content-Type`)
- **Sources:** IETF RFC 9110, "HTTP Semantics — Content Negotiation", https://www.rfc-editor.org/rfc/rfc9110#section-12, 2022; MDN Web Docs, "HTTP headers", https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
