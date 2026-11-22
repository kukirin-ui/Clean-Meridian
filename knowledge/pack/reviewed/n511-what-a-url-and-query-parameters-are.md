# What a URL and query parameters are
- **Question:** What a URL and query parameters are?
- **Also asked as:** What does each part of a URL mean?; How do query parameters work?; What is a URL and query parameters?
- **Answer:** A URL is `scheme://host:port/path?query#fragment`: the scheme (e.g. `https`) sets the protocol, the host (e.g. `api.example.com`) names the server, the path (e.g. `/v1/cards`) identifies the resource, the query string (e.g. `?branch=5.7&limit=10`, starting with `?` and joined by `&`) passes key-value options, and the fragment (e.g. `#sources`, after `#`) is handled locally by the browser and never sent to the server. Characters not allowed in a URL, such as spaces, must be percent-encoded (such as `%20`).
- **Problem:** What each part of a URL (Uniform Resource Locator) means and how query parameters pass key-value options to a web server.
- **Steps:**
  1. Read the URL structure `scheme://host:port/path?query#fragment`.
  2. Identify the scheme (e.g. `https`) as the protocol.
  3. Identify the host (e.g. `api.example.com`) as the server name.
  4. Identify the path (e.g. `/v1/cards`) as the resource.
  5. Identify the query string (e.g. `?branch=5.7&limit=10`, starting with `?` and joined by `&`) as key-value options.
  6. Identify the fragment (e.g. `#sources`, after `#`) as handled locally by the browser and never sent to the server.
  7. Percent-encode characters not allowed in a URL, such as spaces, as `%20`.
- **Verify:** Which part of a URL starting with `#` is never sent over the network to the HTTP server? (The fragment)
- **Why it works:** The fragment is handled locally by the browser and is never sent to the server, while the query string is sent to the server as key-value options.
- **How we know:** Not recorded in the card.
- **Kind:** reference
- **Branch:** 5.11 Web, HTTP, and REST APIs
- **Example:** In `https://example.com/search?q=dns+cache&page=2#top`, the path is `/search`, the query keys are `q` and `page`, and `#top` stays in the browser.
- **Common mistakes:** Leaving unencoded spaces or `&` inside parameter values, or placing secrets in URL query parameters where web server access logs and browser history record them.
- **Check yourself:** Which part of a URL starting with `#` is never sent over the network to the HTTP server? (The fragment)
- **Sources:** IETF RFC 3986, "Uniform Resource Identifier (URI): Generic Syntax", https://www.rfc-editor.org/rfc/rfc3986, 2005; MDN Web Docs, "What is a URL?", https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL, 2026.
- **As of:** 2026-11
- **Source check:** links opened in a browser on 2026-11-15 and no mismatch with the card was found; the card was not fact-checked line by line
